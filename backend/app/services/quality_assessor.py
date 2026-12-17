import hashlib
import io
from typing import Tuple
import numpy as np
from PIL import Image
from scipy.ndimage import convolve

from ..models import (
    ModalityType,
    OriginalMetadata,
    QualityIssue,
    QualityMetrics,
    SuitabilityStatus,
)

# Modality-oriented minimum research preview resolution thresholds (shorter or bounding side).
# NOTE: These are engineering heuristics, not clinically validated regulatory cutoffs.
MODALITY_MIN_DIMENSION: dict[ModalityType, int] = {
    'xray': 480,
    'ct': 256,
    'mri': 256,
    'mammography': 512,
    'ultrasound': 300,
}

LAPLACIAN_KERNEL = np.array(
    [[0.0, 1.0, 0.0], [1.0, -4.0, 1.0], [0.0, 1.0, 0.0]],
    dtype=np.float64,
)

# Immerkær 3x3 zero-mean noise estimation operator (sum of abs = 12, L2 norm = sqrt(36) = 6)
IMMERKAER_KERNEL = np.array(
    [[1.0, -2.0, 1.0], [-2.0, 4.0, -2.0], [1.0, -2.0, 1.0]],
    dtype=np.float64,
)


def decode_image_preserve_original(
    raw_bytes: bytes, filename: str, mime_type: str
) -> Tuple[Image.Image, np.ndarray, OriginalMetadata]:
    """Decode uploaded image into normalized luminance array without altering raw_bytes."""
    sha256 = hashlib.sha256(raw_bytes).hexdigest()
    img = Image.open(io.BytesIO(raw_bytes))
    img.load()

    exif_present = bool(img.info.get('exif'))
    orig_format = img.format
    orig_mode = img.mode
    width, height = img.size

    # Normalize to float64 grayscale [0, 255] for consistent deterministic quality metrics
    if orig_mode in ('I;16', 'I', 'F'):
        arr = np.asarray(img, dtype=np.float64)
        arr_min, arr_max = float(arr.min()), float(arr.max())
        if arr_max > arr_min:
            gray = (arr - arr_min) / (arr_max - arr_min) * 255.0
        else:
            gray = np.zeros_like(arr, dtype=np.float64)
        channels = 1
    else:
        rgb_or_l = img.convert('L')
        gray = np.asarray(rgb_or_l, dtype=np.float64)
        channels = len(img.getbands())

    metadata = OriginalMetadata(
        filename=filename,
        mime_type=mime_type or 'application/octet-stream',
        file_size_bytes=len(raw_bytes),
        sha256=sha256,
        width=width,
        height=height,
        color_mode=orig_mode,
        channels=channels,
        format=orig_format,
        exif_present=exif_present,
        original_preserved=True,
        dicom_status='Standard raster image; DICOM header parsing is a future pydicom placeholder.',
    )
    return img, gray, metadata


def assess_image_quality(
    gray: np.ndarray, modality: ModalityType
) -> Tuple[QualityMetrics, list[QualityIssue], SuitabilityStatus, str, str]:
    """Compute real deterministic pixel metrics and flag image quality problems."""
    height, width = gray.shape
    min_dim_req = MODALITY_MIN_DIMENSION[modality]
    min_side = min(width, height)

    # 1. Blur assessment via 2D Laplacian variance (computed on standardized <=512px scale for cross-resolution comparability)
    lap = convolve(gray, LAPLACIAN_KERNEL, mode='reflect')
    blur_var = float(np.var(lap))

    # 2. Noise estimation via Immerkær 3x3 operator + robust MAD on foreground pixels
    # (Excludes uniform black/white radiograph collimation borders from pulling median to 0)
    noise_resp = convolve(gray, IMMERKAER_KERNEL, mode='reflect')
    fg_mask = (gray > 4.0) & (gray < 251.0)
    fg_resp = np.abs(noise_resp[fg_mask]) if np.any(fg_mask) else np.abs(noise_resp).ravel()
    mad = float(np.median(fg_resp)) if fg_resp.size else 0.0
    # Scale factor for Gaussian noise: sigma = mad / (0.6745 * 6)
    noise_sigma = float((mad / 0.6745) / 6.0)

    # 3. Contrast & dynamic range
    p01, p99 = np.percentile(gray, [1.0, 99.0])
    dynamic_range = float(p99 - p01)
    rms_contrast = float(np.std(gray) / 255.0)
    mean_lum = float(np.mean(gray))

    # 4. Clipping percentages
    total_pixels = float(gray.size) if gray.size else 1.0
    clipped_low = float(np.sum(gray <= 2.0) / total_pixels * 100.0)
    clipped_high = float(np.sum(gray >= 253.0) / total_pixels * 100.0)

    metrics = QualityMetrics(
        width=width,
        height=height,
        min_recommended_dimension=min_dim_req,
        blur_laplacian_variance=round(blur_var, 2),
        noise_sigma_estimate=round(noise_sigma, 2),
        rms_contrast=round(rms_contrast, 4),
        dynamic_range_p99_p01=round(dynamic_range, 1),
        clipped_low_percent=round(clipped_low, 2),
        clipped_high_percent=round(clipped_high, 2),
        mean_luminance=round(mean_lum, 1),
    )

    issues: list[QualityIssue] = []

    # Check near-uniform / blank / corrupted frame
    if dynamic_range < 12.0 or rms_contrast < 0.025:
        issues.append(
            QualityIssue(
                code='near_uniform_frame',
                severity='critical',
                title='Near-Uniform or Blank Image Frame',
                detail=f'Dynamic range (p99–p01) is only {dynamic_range:.1f} intensity levels, indicating a blank, corrupted, or severely washed-out frame.',
            )
        )

    # Check resolution
    if min_side < 160:
        issues.append(
            QualityIssue(
                code='critically_low_resolution',
                severity='critical',
                title='Critically Low Resolution',
                detail=f'Minimum dimension is {min_side}px (below 160px hard floor and {min_dim_req}px {modality.upper()} guidance). Fine anatomical detail cannot be preserved.',
            )
        )
    elif min_side < min_dim_req:
        issues.append(
            QualityIssue(
                code='low_resolution',
                severity='warning',
                title='Resolution Below Modality Guidance',
                detail=f'Image dimensions ({width}×{height}px) fall below the {min_dim_req}px minimum reference threshold for {modality.upper()} preview.',
            )
        )

    # Check blur
    if blur_var < 25.0:
        issues.append(
            QualityIssue(
                code='severe_blur',
                severity='critical',
                title='Severe Motion or Focus Blur',
                detail=f'Laplacian edge variance is {blur_var:.1f} (< 25.0). Structural boundaries appear overly smoothed for reliable inspection.',
            )
        )
    elif blur_var < 60.0:
        issues.append(
            QualityIssue(
                code='moderate_blur',
                severity='warning',
                title='Reduced Edge Sharpness / Soft Focus',
                detail=f'Laplacian edge variance is {blur_var:.1f} (< 60.0). Fine trabecular or tissue edges may appear softened.',
            )
        )

    # Check noise
    if noise_sigma > 14.0:
        issues.append(
            QualityIssue(
                code='high_noise',
                severity='critical',
                title='High Pixel Noise Level',
                detail=f'Estimated high-frequency noise σ = {noise_sigma:.2f} (> 14.0). Heavy grain or quantum mottle may obscure subtle findings.',
            )
        )
    elif noise_sigma > 7.5:
        issues.append(
            QualityIssue(
                code='elevated_noise',
                severity='warning',
                title='Moderate Noise Present',
                detail=f'Estimated noise σ = {noise_sigma:.2f} (> 7.5). Light spatial denoising may improve visual readability.',
            )
        )

    # Check low contrast
    if dynamic_range >= 12.0 and (dynamic_range < 75.0 or rms_contrast < 0.09):
        issues.append(
            QualityIssue(
                code='low_contrast',
                severity='warning',
                title='Compressed Dynamic Range / Low Contrast',
                detail=f'Intensity spread (p99–p01 = {dynamic_range:.1f}, RMS contrast = {rms_contrast:.3f}) is narrow. Mild CLAHE contrast normalization may assist visibility.',
            )
        )

    # Check excessive highlight clipping (excluding intentional collimation margins)
    if clipped_high > 35.0:
        issues.append(
            QualityIssue(
                code='highlight_clipping',
                severity='warning',
                title='Elevated Highlight Saturation',
                detail=f'{clipped_high:.1f}% of pixels are near peak white (>= 253), risking loss of bright-tissue detail.',
            )
        )

    critical_count = sum(1 for i in issues if i.severity == 'critical')
    warning_count = sum(1 for i in issues if i.severity == 'warning')

    if critical_count > 0:
        suitability: SuitabilityStatus = 'unsuitable_for_analysis'
        label = 'Unsuitable for Reliable Analysis'
        summary = (
            'Critical image quality deficiencies were detected. This image is flagged as unsuitable for reliable assessment; enhancement cannot recover missing anatomical detail.'
        )
    elif warning_count > 0:
        suitability = 'borderline_review_recommended'
        label = 'Borderline — Manual Review Recommended'
        summary = (
            'One or more quality warnings were identified. Inspect the unmodified original alongside any non-destructive enhanced preview before further review.'
        )
    else:
        suitability = 'suitable_for_research_preview'
        label = 'Suitable for Research Preview'
        summary = (
            'Resolution, sharpness, noise, and contrast fall within heuristic preview bounds. Note: these are engineering checks only, not clinical validation.'
        )

    return metrics, issues, suitability, label, summary
