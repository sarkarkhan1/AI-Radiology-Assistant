import type { ModalityId } from '../types/radiology';
import type {
  EnhancementOptions,
  EnhancementStepRecord,
  ImplementationStatusItem,
  QualityAssessmentResult,
  QualityIssue,
  SuitabilityStatus,
} from '../types/imageQuality';

const MODALITY_MIN_DIMENSION: Record<ModalityId, number> = {
  xray: 480,
  ct: 256,
  mri: 256,
  mammography: 512,
  ultrasound: 300,
};

export const IMPLEMENTATION_STATUS_MATRIX: ImplementationStatusItem[] = [
  {
    name: 'Resolution, Blur, Noise & Contrast Assessment',
    status: 'implemented',
    detail:
      'Real 2D Laplacian variance, Immerkær MAD noise sigma, dynamic range, and clipping checks on uploaded pixels.',
  },
  {
    name: 'Deterministic CLAHE, Denoising, Brightness & Preview Resize',
    status: 'implemented',
    detail:
      'Non-generative pixel processing on a separate derived copy; original file bytes and metadata are preserved.',
  },
  {
    name: 'Original File & SHA-256 Metadata Preservation',
    status: 'implemented',
    detail:
      'Computes SHA-256 integrity digest and image header metadata without overwriting the uploaded image.',
  },
  {
    name: 'DICOM (.dcm) Metadata & 12/16-bit Window/Level Parser',
    status: 'placeholder',
    detail:
      'Placeholder interface for future pydicom / SimpleITK ingestion of hospital DICOM PixelData and modality tags.',
  },
  {
    name: 'Clinically Validated Modality Thresholds',
    status: 'placeholder',
    detail:
      'Current thresholds are engineering heuristics only; modality-specific clinical validation is pending.',
  },
  {
    name: 'Institutional PACS Storage & Audit Persistence',
    status: 'placeholder',
    detail:
      'Stateless session processing only; persistent encrypted study archival belongs to the future authenticated portal.',
  },
  {
    name: 'Downstream Diagnostic AI Inference',
    status: 'placeholder',
    detail:
      'Intentionally separated; this quality module never invokes diagnostic AI models or renders clinical diagnoses.',
  },
];

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return 'sha256-unavailable-in-insecure-context';
}

function loadBitmapFromFile(file: File): Promise<{
  image: HTMLImageElement;
  objectUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ image: img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unsupported or corrupted raster image file.'));
    };
    img.src = objectUrl;
  });
}

function extractGrayscaleLuminance(rgba: Uint8ClampedArray, totalPixels: number): Float64Array {
  const gray = new Float64Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    const idx = i * 4;
    gray[i] = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
  }
  return gray;
}

function idxReflect(v: number, max: number): number {
  if (max <= 1) return 0;
  if (v < 0) return -v;
  if (v >= max) return 2 * max - v - 2;
  return v;
}

function computeBlurAndNoise(
  gray: Float64Array,
  width: number,
  height: number,
): { blurVariance: number; noiseSigma: number } {
  const n = width * height;
  let lapSum = 0;
  let lapSqSum = 0;
  const fgNoiseList: number[] = [];

  for (let y = 0; y < height; y++) {
    const ym = idxReflect(y - 1, height) * width;
    const y0 = y * width;
    const yp = idxReflect(y + 1, height) * width;

    for (let x = 0; x < width; x++) {
      const xm = idxReflect(x - 1, width);
      const xp = idxReflect(x + 1, width);

      const c = gray[y0 + x];
      const top = gray[ym + x];
      const bot = gray[yp + x];
      const left = gray[y0 + xm];
      const right = gray[y0 + xp];
      const tl = gray[ym + xm];
      const tr = gray[ym + xp];
      const bl = gray[yp + xm];
      const br = gray[yp + xp];

      // 2D Laplacian [0,1,0; 1,-4,1; 0,1,0]
      const lap = top + bot + left + right - 4 * c;
      lapSum += lap;
      lapSqSum += lap * lap;

      // Immerkær 3x3 high-pass noise kernel on foreground anatomical pixels
      if (c > 4 && c < 251) {
        const imm = tl - 2 * top + tr - 2 * left + 4 * c - 2 * right + bl - 2 * bot + br;
        fgNoiseList.push(Math.abs(imm));
      }
    }
  }

  const lapMean = lapSum / Math.max(n, 1);
  const blurVariance = Math.max(0, lapSqSum / Math.max(n, 1) - lapMean * lapMean);

  fgNoiseList.sort((a, b) => a - b);
  const medianAbs = fgNoiseList.length > 0 ? fgNoiseList[Math.floor(fgNoiseList.length / 2)] : 0;
  const noiseSigma = medianAbs / (0.6745 * 6.0);

  return { blurVariance, noiseSigma };
}

function computeHistogramStats(gray: Float64Array): {
  p01: number;
  p99: number;
  rmsContrast: number;
  meanLum: number;
  clippedLowPct: number;
  clippedHighPct: number;
} {
  const n = gray.length || 1;
  const hist = new Uint32Array(256);
  let sum = 0;
  let sumSq = 0;
  let lowCount = 0;
  let highCount = 0;

  for (let i = 0; i < gray.length; i++) {
    const val = gray[i];
    sum += val;
    sumSq += val * val;
    const bin = Math.max(0, Math.min(255, Math.round(val)));
    hist[bin]++;
    if (val <= 2.0) lowCount++;
    if (val >= 253.0) highCount++;
  }

  const meanLum = sum / n;
  const variance = Math.max(0, sumSq / n - meanLum * meanLum);
  const rmsContrast = Math.sqrt(variance) / 255.0;

  const target01 = Math.floor(0.01 * n);
  const target99 = Math.floor(0.99 * n);
  let cum = 0;
  let p01 = 0;
  let p99 = 255;
  let found01 = false;

  for (let b = 0; b < 256; b++) {
    cum += hist[b];
    if (!found01 && cum >= target01) {
      p01 = b;
      found01 = true;
    }
    if (cum >= target99) {
      p99 = b;
      break;
    }
  }

  return {
    p01,
    p99,
    rmsContrast,
    meanLum,
    clippedLowPct: (lowCount / n) * 100,
    clippedHighPct: (highCount / n) * 100,
  };
}

function applyGaussianDenoise(
  gray: Float64Array,
  width: number,
  height: number,
  sigma: number,
): Float64Array {
  const radius = Math.max(1, Math.ceil(sigma * 2.5));
  const kernelSize = radius * 2 + 1;
  const kernel = new Float64Array(kernelSize);
  let kSum = 0;
  for (let i = -radius; i <= radius; i++) {
    const val = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel[i + radius] = val;
    kSum += val;
  }
  for (let i = 0; i < kernelSize; i++) kernel[i] /= kSum;

  const temp = new Float64Array(width * height);
  const out = new Float64Array(width * height);

  // Horizontal pass
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        acc += gray[row + idxReflect(x + k, width)] * kernel[k + radius];
      }
      temp[row + x] = acc;
    }
  }

  // Vertical pass
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        acc += temp[idxReflect(y + k, height) * width + x] * kernel[k + radius];
      }
      out[row + x] = acc;
    }
  }
  return out;
}

function applyTiledClahe(
  grayU8: Uint8Array,
  width: number,
  height: number,
  clipLimit: number,
  gridSize = 8,
): Uint8Array {
  if (width < 16 || height < 16) return grayU8.slice();

  const gx = Math.min(gridSize, Math.max(2, Math.floor(width / 16)));
  const gy = Math.min(gridSize, Math.max(2, Math.floor(height / 16)));
  const tileW = width / gx;
  const tileH = height / gy;

  const cdfs = new Float64Array(gy * gx * 256);

  for (let ty = 0; ty < gy; ty++) {
    const y0 = Math.round(ty * tileH);
    const y1 = Math.round((ty + 1) * tileH);
    for (let tx = 0; tx < gx; tx++) {
      const x0 = Math.round(tx * tileW);
      const x1 = Math.round((tx + 1) * tileW);
      const nPix = Math.max(1, (y1 - y0) * (x1 - x0));

      const hist = new Float64Array(256);
      for (let y = y0; y < y1; y++) {
        const row = y * width;
        for (let x = x0; x < x1; x++) {
          hist[grayU8[row + x]]++;
        }
      }

      const clipVal = Math.max(1, clipLimit * (nPix / 256));
      let excess = 0;
      for (let b = 0; b < 256; b++) {
        if (hist[b] > clipVal) {
          excess += hist[b] - clipVal;
          hist[b] = clipVal;
        }
      }
      const redist = excess / 256;
      for (let b = 0; b < 256; b++) hist[b] += redist;

      let cum = 0;
      let cdfMin = -1;
      const offset = (ty * gx + tx) * 256;
      for (let b = 0; b < 256; b++) {
        cum += hist[b];
        if (cdfMin < 0 && cum > 0) cdfMin = cum;
        cdfs[offset + b] = cum;
      }
      const denom = Math.max(cum - Math.max(0, cdfMin), 1);
      for (let b = 0; b < 256; b++) {
        cdfs[offset + b] = Math.max(0, Math.min(255, ((cdfs[offset + b] - Math.max(0, cdfMin)) / denom) * 255));
      }
    }
  }

  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const fy = (y + 0.5) / tileH - 0.5;
    const y0 = Math.max(0, Math.min(gy - 1, Math.floor(fy)));
    const y1 = Math.max(0, Math.min(gy - 1, y0 + 1));
    const wy = Math.max(0, Math.min(1, fy - y0));

    for (let x = 0; x < width; x++) {
      const fx = (x + 0.5) / tileW - 0.5;
      const x0 = Math.max(0, Math.min(gx - 1, Math.floor(fx)));
      const x1 = Math.max(0, Math.min(gx - 1, x0 + 1));
      const wx = Math.max(0, Math.min(1, fx - x0));

      const p = grayU8[y * width + x];
      const v00 = cdfs[(y0 * gx + x0) * 256 + p];
      const v01 = cdfs[(y0 * gx + x1) * 256 + p];
      const v10 = cdfs[(y1 * gx + x0) * 256 + p];
      const v11 = cdfs[(y1 * gx + x1) * 256 + p];

      const top = v00 * (1 - wx) + v01 * wx;
      const bot = v10 * (1 - wx) + v11 * wx;
      out[y * width + x] = Math.max(0, Math.min(255, Math.round(top * (1 - wy) + bot * wy)));
    }
  }
  return out;
}

export async function runBrowserQualityAssessment(
  file: File,
  modality: ModalityId,
  options: EnhancementOptions,
): Promise<QualityAssessmentResult> {
  const rawBuffer = await file.arrayBuffer();
  const sha256 = await computeSha256Hex(rawBuffer);
  const { image, objectUrl } = await loadBitmapFromFile(file);

  try {
    const width = image.naturalWidth;
    const height = image.naturalHeight;

    const origCanvas = document.createElement('canvas');
    origCanvas.width = width;
    origCanvas.height = height;
    const origCtx = origCanvas.getContext('2d');
    if (!origCtx) throw new Error('Canvas 2D context unavailable.');
    origCtx.drawImage(image, 0, 0);

    const originalDataUrl = origCanvas.toDataURL('image/png');
    const imgData = origCtx.getImageData(0, 0, width, height);
    const gray = extractGrayscaleLuminance(imgData.data, width * height);

    const { blurVariance, noiseSigma } = computeBlurAndNoise(gray, width, height);
    const stats = computeHistogramStats(gray);
    const dynamicRange = stats.p99 - stats.p01;
    const minDimReq = MODALITY_MIN_DIMENSION[modality];
    const minSide = Math.min(width, height);

    const issues: QualityIssue[] = [];

    if (dynamicRange < 12.0 || stats.rmsContrast < 0.025) {
      issues.push({
        code: 'near_uniform_frame',
        severity: 'critical',
        title: 'Near-Uniform or Blank Image Frame',
        detail: `Dynamic range (p99–p01) is only ${dynamicRange.toFixed(1)} intensity levels, indicating a blank, corrupted, or severely washed-out frame.`,
      });
    }

    if (minSide < 160) {
      issues.push({
        code: 'critically_low_resolution',
        severity: 'critical',
        title: 'Critically Low Resolution',
        detail: `Minimum dimension is ${minSide}px (below 160px hard floor and ${minDimReq}px ${modality.toUpperCase()} guidance). Fine anatomical detail cannot be preserved.`,
      });
    } else if (minSide < minDimReq) {
      issues.push({
        code: 'low_resolution',
        severity: 'warning',
        title: 'Resolution Below Modality Guidance',
        detail: `Image dimensions (${width}×${height}px) fall below the ${minDimReq}px minimum reference threshold for ${modality.toUpperCase()} preview.`,
      });
    }

    if (blurVariance < 25.0) {
      issues.push({
        code: 'severe_blur',
        severity: 'critical',
        title: 'Severe Motion or Focus Blur',
        detail: `Laplacian edge variance is ${blurVariance.toFixed(1)} (< 25.0). Structural boundaries appear overly smoothed for reliable inspection.`,
      });
    } else if (blurVariance < 60.0) {
      issues.push({
        code: 'moderate_blur',
        severity: 'warning',
        title: 'Reduced Edge Sharpness / Soft Focus',
        detail: `Laplacian edge variance is ${blurVariance.toFixed(1)} (< 60.0). Fine trabecular or tissue edges may appear softened.`,
      });
    }

    if (noiseSigma > 14.0) {
      issues.push({
        code: 'high_noise',
        severity: 'critical',
        title: 'High Pixel Noise Level',
        detail: `Estimated high-frequency noise σ = ${noiseSigma.toFixed(2)} (> 14.0). Heavy grain or quantum mottle may obscure subtle findings.`,
      });
    } else if (noiseSigma > 7.5) {
      issues.push({
        code: 'elevated_noise',
        severity: 'warning',
        title: 'Moderate Noise Present',
        detail: `Estimated noise σ = ${noiseSigma.toFixed(2)} (> 7.5). Light spatial denoising may improve visual readability.`,
      });
    }

    if (dynamicRange >= 12.0 && (dynamicRange < 75.0 || stats.rmsContrast < 0.09)) {
      issues.push({
        code: 'low_contrast',
        severity: 'warning',
        title: 'Compressed Dynamic Range / Low Contrast',
        detail: `Intensity spread (p99–p01 = ${dynamicRange.toFixed(1)}, RMS contrast = ${stats.rmsContrast.toFixed(3)}) is narrow. Mild CLAHE contrast normalization may assist visibility.`,
      });
    }

    if (stats.clippedHighPct > 35.0) {
      issues.push({
        code: 'highlight_clipping',
        severity: 'warning',
        title: 'Elevated Highlight Saturation',
        detail: `${stats.clippedHighPct.toFixed(1)}% of pixels are near peak white (>= 253), risking loss of bright-tissue detail.`,
      });
    }

    const criticalCount = issues.filter((i) => i.severity === 'critical').length;
    const warningCount = issues.filter((i) => i.severity === 'warning').length;

    let suitability: SuitabilityStatus = 'suitable_for_research_preview';
    let suitabilityLabel = 'Suitable for Research Preview';
    let suitabilitySummary =
      'Resolution, sharpness, noise, and contrast fall within heuristic preview bounds. Note: these are engineering checks only, not clinical validation.';

    if (criticalCount > 0) {
      suitability = 'unsuitable_for_analysis';
      suitabilityLabel = 'Unsuitable for Reliable Analysis';
      suitabilitySummary =
        'Critical image quality deficiencies were detected. This image is flagged as unsuitable for reliable assessment; enhancement cannot recover missing anatomical detail.';
    } else if (warningCount > 0) {
      suitability = 'borderline_review_recommended';
      suitabilityLabel = 'Borderline — Manual Review Recommended';
      suitabilitySummary =
        'One or more quality warnings were identified. Inspect the unmodified original alongside any non-destructive enhanced preview before further review.';
    }

    // Deterministic Enhancement on a SEPARATE derived pixel buffer
    let work = gray.slice();
    const steps: EnhancementStepRecord[] = [];

    if (options.denoise_level === 'light') {
      work = applyGaussianDenoise(work, width, height, 0.75);
      steps.push({
        step: 'Spatial Denoising',
        applied: true,
        status: 'Applied (Light Gaussian smoothing)',
        parameters: 'sigma=0.75',
      });
    } else if (options.denoise_level === 'moderate') {
      work = applyGaussianDenoise(work, width, height, 1.2);
      steps.push({
        step: 'Spatial Denoising',
        applied: true,
        status: 'Applied (Moderate Gaussian smoothing)',
        parameters: 'sigma=1.20',
      });
    } else {
      steps.push({
        step: 'Spatial Denoising',
        applied: false,
        status: 'Skipped (User set to Off)',
        parameters: 'off',
      });
    }

    let u8 = new Uint8Array(width * height);
    for (let i = 0; i < work.length; i++) {
      u8[i] = Math.max(0, Math.min(255, Math.round(work[i])));
    }

    if (options.apply_clahe) {
      u8 = applyTiledClahe(u8, width, height, options.clahe_clip_limit, 8);
      steps.push({
        step: 'CLAHE Contrast Enhancement',
        applied: true,
        status: 'Applied (8×8 tile-limited equalization)',
        parameters: `clip_limit=${options.clahe_clip_limit.toFixed(2)}`,
      });
    } else {
      steps.push({
        step: 'CLAHE Contrast Enhancement',
        applied: false,
        status: 'Skipped',
        parameters: 'disabled',
      });
    }

    if (options.brightness_offset !== 0) {
      for (let i = 0; i < u8.length; i++) {
        u8[i] = Math.max(0, Math.min(255, u8[i] + options.brightness_offset));
      }
      steps.push({
        step: 'Brightness Adjustment',
        applied: true,
        status: 'Applied (Linear luminance offset)',
        parameters: `offset=${options.brightness_offset > 0 ? '+' : ''}${options.brightness_offset}`,
      });
    } else {
      steps.push({
        step: 'Brightness Adjustment',
        applied: false,
        status: 'Unchanged',
        parameters: 'offset=0',
      });
    }

    // Render enhanced grayscale image to a separate canvas
    const enhBaseCanvas = document.createElement('canvas');
    enhBaseCanvas.width = width;
    enhBaseCanvas.height = height;
    const enhBaseCtx = enhBaseCanvas.getContext('2d');
    if (!enhBaseCtx) throw new Error('Canvas 2D context unavailable.');
    const enhImgData = enhBaseCtx.createImageData(width, height);
    for (let i = 0; i < u8.length; i++) {
      const v = u8[i];
      const idx = i * 4;
      enhImgData.data[idx] = v;
      enhImgData.data[idx + 1] = v;
      enhImgData.data[idx + 2] = v;
      enhImgData.data[idx + 3] = 255;
    }
    enhBaseCtx.putImageData(enhImgData, 0, 0);

    // Optional non-destructive preview resize
    let enhW = width;
    let enhH = height;
    let finalEnhancedCanvas = enhBaseCanvas;
    const maxDim = Math.max(width, height);

    if (options.target_max_dimension !== null && maxDim > options.target_max_dimension) {
      const scale = options.target_max_dimension / maxDim;
      enhW = Math.max(1, Math.round(width * scale));
      enhH = Math.max(1, Math.round(height * scale));
      const resizedCanvas = document.createElement('canvas');
      resizedCanvas.width = enhW;
      resizedCanvas.height = enhH;
      const rCtx = resizedCanvas.getContext('2d');
      if (rCtx) {
        rCtx.imageSmoothingEnabled = true;
        rCtx.imageSmoothingQuality = 'high';
        rCtx.drawImage(enhBaseCanvas, 0, 0, enhW, enhH);
        finalEnhancedCanvas = resizedCanvas;
      }
      steps.push({
        step: 'Non-Destructive Preview Resize',
        applied: true,
        status: `Resized preview copy (${width}×${height} → ${enhW}×${enhH}); original untouched`,
        parameters: `max_dim=${options.target_max_dimension}px`,
      });
    } else {
      steps.push({
        step: 'Non-Destructive Preview Resize',
        applied: false,
        status: `Kept native dimensions (${width}×${height})`,
        parameters: 'native',
      });
    }

    const enhancedDataUrl = finalEnhancedCanvas.toDataURL('image/png');
    const enhancementStatus =
      suitability === 'unsuitable_for_analysis'
        ? 'Enhancement preview generated on a separate copy; original image and metadata preserved. Warning: image rated unsuitable for reliable analysis.'
        : 'Deterministic enhancement preview generated on a separate copy; original image and metadata preserved.';

    return {
      engine: 'Browser Deterministic Canvas Engine (Local Fallback)',
      modality,
      suitability,
      suitability_label: suitabilityLabel,
      suitability_summary: suitabilitySummary,
      is_clinically_validated: false,
      diagnostic_model_invoked: false,
      original_metadata: {
        filename: file.name,
        mime_type: file.type || 'image/png',
        file_size_bytes: file.size,
        sha256,
        width,
        height,
        color_mode: 'RGBA/Raster',
        channels: 4,
        format: file.type.split('/')[1]?.toUpperCase() || 'RASTER',
        exif_present: false,
        original_preserved: true,
        dicom_status:
          'Standard raster image; DICOM header parsing is a future pydicom placeholder.',
      },
      metrics: {
        width,
        height,
        min_recommended_dimension: minDimReq,
        blur_laplacian_variance: Number(blurVariance.toFixed(2)),
        noise_sigma_estimate: Number(noiseSigma.toFixed(2)),
        rms_contrast: Number(stats.rmsContrast.toFixed(4)),
        dynamic_range_p99_p01: Number(dynamicRange.toFixed(1)),
        clipped_low_percent: Number(stats.clippedLowPct.toFixed(2)),
        clipped_high_percent: Number(stats.clippedHighPct.toFixed(2)),
        mean_luminance: Number(stats.meanLum.toFixed(1)),
      },
      issues,
      enhancement_status: enhancementStatus,
      enhancement_steps: steps,
      original_preview_data_url: originalDataUrl,
      enhanced_preview_data_url: enhancedDataUrl,
      enhanced_width: enhW,
      enhanced_height: enhH,
      placeholders: IMPLEMENTATION_STATUS_MATRIX,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Generates a genuinely degraded (low-res + motion-blurred + compressed contrast)
 * test image file from an existing image URL so reviewers can verify that the
 * quality gate accurately flags unsuitable inputs instead of pretending they pass.
 */
export async function buildUnsuitableDegradedSampleFile(sourceUrl: string): Promise<File> {
  const resp = await fetch(sourceUrl);
  const blob = await resp.blob();
  const tempUrl = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = tempUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');

    ctx.filter = 'blur(4px) contrast(30%) brightness(120%)';
    ctx.drawImage(img, 0, 0, 128, 128);

    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (!outBlob) throw new Error('Failed to create degraded test sample.');

    return new File([outBlob], 'degraded-lowres-blurred-test.png', {
      type: 'image/png',
    });
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}
