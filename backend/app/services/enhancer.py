import base64
import io
from typing import Tuple
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

from ..models import EnhancementOptions, EnhancementStepRecord


def _image_to_png_data_url(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    b64 = base64.b64encode(buf.getvalue()).decode('ascii')
    return f'data:image/png;base64,{b64}'


def _apply_tiled_clahe_gray(
    gray_u8: np.ndarray, clip_limit: float = 2.0, grid_size: int = 8
) -> np.ndarray:
    """
    Deterministic tile-based Contrast Limited Adaptive Histogram Equalization (CLAHE)
    with bilinear interpolation between tile CDFs. Zero generative synthesis.
    """
    h, w = gray_u8.shape
    if h < 16 or w < 16:
        return gray_u8.copy()

    gy = min(grid_size, max(2, h // 16))
    gx = min(grid_size, max(2, w // 16))

    tile_h = h / gy
    tile_w = w / gx

    # Compute clipped & redistributed CDF lookup table for each tile
    cdfs = np.zeros((gy, gx, 256), dtype=np.float64)

    for ty in range(gy):
        y0 = int(round(ty * tile_h))
        y1 = int(round((ty + 1) * tile_h))
        for tx in range(gx):
            x0 = int(round(tx * tile_w))
            x1 = int(round((tx + 1) * tile_w))
            tile = gray_u8[y0:y1, x0:x1]
            n_pix = tile.size
            if n_pix == 0:
                cdfs[ty, tx] = np.arange(256, dtype=np.float64)
                continue

            hist = np.bincount(tile.ravel(), minlength=256).astype(np.float64)
            clip_val = max(1.0, clip_limit * (n_pix / 256.0))
            excess = np.maximum(hist - clip_val, 0.0).sum()
            hist = np.minimum(hist, clip_val)
            hist += excess / 256.0

            cdf = np.cumsum(hist)
            cdf_min = cdf[cdf > 0].min() if np.any(cdf > 0) else 0.0
            denom = max(cdf[-1] - cdf_min, 1.0)
            cdfs[ty, tx] = np.clip((cdf - cdf_min) / denom * 255.0, 0.0, 255.0)

    # Bilinear interpolation across tile centers
    ys = np.arange(h, dtype=np.float64)
    xs = np.arange(w, dtype=np.float64)

    fy = (ys + 0.5) / tile_h - 0.5
    fx = (xs + 0.5) / tile_w - 0.5

    y_idx0 = np.clip(np.floor(fy).astype(np.int32), 0, gy - 1)
    y_idx1 = np.clip(y_idx0 + 1, 0, gy - 1)
    wy = np.clip(fy - y_idx0, 0.0, 1.0)[:, None]

    x_idx0 = np.clip(np.floor(fx).astype(np.int32), 0, gx - 1)
    x_idx1 = np.clip(x_idx0 + 1, 0, gx - 1)
    wx = np.clip(fx - x_idx0, 0.0, 1.0)[None, :]

    yy0 = y_idx0[:, None]
    yy1 = y_idx1[:, None]
    xx0 = x_idx0[None, :]
    xx1 = x_idx1[None, :]

    v00 = cdfs[yy0, xx0, gray_u8]
    v01 = cdfs[yy0, xx1, gray_u8]
    v10 = cdfs[yy1, xx0, gray_u8]
    v11 = cdfs[yy1, xx1, gray_u8]

    top = v00 * (1.0 - wx) + v01 * wx
    bottom = v10 * (1.0 - wx) + v11 * wx
    out = top * (1.0 - wy) + bottom * wy
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def apply_safe_enhancements(
    original_img: Image.Image,
    options: EnhancementOptions,
) -> Tuple[str, str, int, int, list[EnhancementStepRecord]]:
    """
    Create a separate enhanced preview copy using strictly deterministic pixel operations.
    Original image object and raw bytes are never modified.
    """
    orig_preview = original_img.convert('RGB') if original_img.mode not in ('L', 'RGB') else original_img.copy()
    orig_data_url = _image_to_png_data_url(orig_preview)

    # Work on a fresh grayscale luminance float copy
    work_arr = np.asarray(original_img.convert('L'), dtype=np.float64).copy()
    steps: list[EnhancementStepRecord] = []

    # 1. Denoising (safe spatial smoothing only — no generative hallucination)
    if options.denoise_level == 'light':
        work_arr = gaussian_filter(work_arr, sigma=0.75)
        steps.append(
            EnhancementStepRecord(
                step='Spatial Denoising',
                applied=True,
                status='Applied (Light Gaussian smoothing)',
                parameters='sigma=0.75',
            )
        )
    elif options.denoise_level == 'moderate':
        work_arr = gaussian_filter(work_arr, sigma=1.2)
        steps.append(
            EnhancementStepRecord(
                step='Spatial Denoising',
                applied=True,
                status='Applied (Moderate Gaussian smoothing)',
                parameters='sigma=1.20',
            )
        )
    else:
        steps.append(
            EnhancementStepRecord(
                step='Spatial Denoising',
                applied=False,
                status='Skipped (User set to Off)',
                parameters='off',
            )
        )

    # 2. CLAHE contrast enhancement
    if options.apply_clahe:
        u8_in = np.clip(np.round(work_arr), 0, 255).astype(np.uint8)
        u8_out = _apply_tiled_clahe_gray(u8_in, clip_limit=options.clahe_clip_limit, grid_size=8)
        work_arr = u8_out.astype(np.float64)
        steps.append(
            EnhancementStepRecord(
                step='CLAHE Contrast Enhancement',
                applied=True,
                status='Applied (8×8 tile-limited equalization)',
                parameters=f'clip_limit={options.clahe_clip_limit:.2f}',
            )
        )
    else:
        steps.append(
            EnhancementStepRecord(
                step='CLAHE Contrast Enhancement',
                applied=False,
                status='Skipped',
                parameters='disabled',
            )
        )

    # 3. Brightness adjustment
    if options.brightness_offset != 0:
        work_arr = np.clip(work_arr + float(options.brightness_offset), 0.0, 255.0)
        steps.append(
            EnhancementStepRecord(
                step='Brightness Adjustment',
                applied=True,
                status='Applied (Linear luminance offset)',
                parameters=f'offset={options.brightness_offset:+d}',
            )
        )
    else:
        steps.append(
            EnhancementStepRecord(
                step='Brightness Adjustment',
                applied=False,
                status='Unchanged',
                parameters='offset=0',
            )
        )

    enhanced_img = Image.fromarray(np.clip(np.round(work_arr), 0, 255).astype(np.uint8), mode='L')

    # 4. Appropriate non-destructive resizing on derived preview copy only
    orig_w, orig_h = enhanced_img.size
    max_dim = max(orig_w, orig_h)
    if options.target_max_dimension is not None and max_dim > options.target_max_dimension:
        scale = options.target_max_dimension / float(max_dim)
        new_w = max(1, int(round(orig_w * scale)))
        new_h = max(1, int(round(orig_h * scale)))
        enhanced_img = enhanced_img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        steps.append(
            EnhancementStepRecord(
                step='Non-Destructive Preview Resize',
                applied=True,
                status=f'Resized preview copy ({orig_w}×{orig_h} → {new_w}×{new_h}); original untouched',
                parameters=f'max_dim={options.target_max_dimension}px (Lanczos)',
            )
        )
    else:
        new_w, new_h = orig_w, orig_h
        steps.append(
            EnhancementStepRecord(
                step='Non-Destructive Preview Resize',
                applied=False,
                status=f'Kept native dimensions ({orig_w}×{orig_h})',
                parameters='native',
            )
        )

    enhanced_data_url = _image_to_png_data_url(enhanced_img)
    return orig_data_url, enhanced_data_url, new_w, new_h, steps
