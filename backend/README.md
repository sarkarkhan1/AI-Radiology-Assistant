# Medical Image Quality Assessment & Enhancement Backend

This directory provides the standalone FastAPI service for **pre-analysis medical image quality assessment and deterministic enhancement**. It is intentionally separated from any future diagnostic AI models.

## Implemented vs. Placeholder Functions

### Implemented (Deterministic Processing)
- **Original Image & Metadata Preservation** (`app/services/quality_assessor.py`): Computes SHA-256 hash and extracts raster header metadata without ever overwriting original bytes.
- **Resolution, Blur, Noise & Contrast Assessment** (`app/services/quality_assessor.py`):
  - Resolution check against modality-oriented minimum dimensions.
  - 2D Laplacian variance blur/sharpness measurement.
  - Immerkær 3×3 high-pass MAD noise standard deviation (`sigma`) estimate.
  - Percentile dynamic range, RMS contrast, and shadow/highlight clipping checks.
  - Deterministic suitability classification (`suitable_for_research_preview`, `borderline_review_recommended`, `unsuitable_for_analysis`).
- **Safe Non-Generative Image Enhancement** (`app/services/enhancer.py`):
  - Edge-preserving / Gaussian denoising (zero generative super-resolution).
  - Tile-based Contrast Limited Adaptive Histogram Equalization (CLAHE) with bilinear interpolation.
  - Safe linear brightness adjustment.
  - Aspect-ratio-preserving preview resizing on a derived copy only.

### Placeholders (Planned Future Phases)
- **DICOM Header & Window/Level Parser** (`app/services/placeholders.py`): Requires `pydicom` / `SimpleITK` integration and hospital modality profile calibration.
- **Clinically Validated Thresholds** (`app/services/placeholders.py`): Current thresholds are research heuristics, not clinically validated diagnostic cutoffs.
- **PACS & Audit Database Storage** (`app/services/placeholders.py`): Persistent encrypted study storage and immutable institutional audit logs belong to the future authenticated clinical platform.
- **Downstream Diagnostic AI Routing** (`app/services/placeholders.py`): Intentionally excluded from this module.

## Run Locally

```bash
cd backend
python -m uvicorn app.main:app --reload --port 8001
```

## Run Tests

```bash
cd backend
python -m unittest discover -s tests -v
```
