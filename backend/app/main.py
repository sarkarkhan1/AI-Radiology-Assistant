import mimetypes
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .models import (
    DemoStudiesResponse,
    DemoStudyRecord,
    DemoWorklistStats,
    DenoiseLevel,
    EnhancementOptions,
    GeminiAnalysisResponse,
    GeminiStatusResponse,
    ModalityType,
    QualityAssessmentResponse,
)
from .services.enhancer import apply_safe_enhancements
from .services.gemini_service import analyze_medical_image_with_gemini, get_gemini_status
from .services.placeholders import get_implementation_status
from .services.quality_assessor import (
    assess_image_quality,
    decode_image_preserve_original,
)
from .services.study_repository import compute_demo_stats, load_demo_studies

app = FastAPI(
    title='AI Radiology Assistant — Image Quality & Enhancement Service',
    description=(
        'Standalone pre-analysis medical image quality assessment and deterministic '
        'enhancement API. Separate from diagnostic AI models.'
    ),
    version='0.1.0',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5174',
        'http://localhost:4173',
    ],
    allow_methods=['GET', 'POST'],
    allow_headers=['*'],
)


@app.get('/health')
def health_check():
    gemini = get_gemini_status()
    return {
        'status': 'ok',
        'module': 'medical-image-quality-and-enhancement',
        'diagnostic_ai_active': gemini.configured,
        'gemini_model': gemini.model if gemini.configured else None,
        'generative_super_resolution': False,
    }


@app.get('/api/v1/analyze/status', response_model=GeminiStatusResponse)
def analyze_status():
    return get_gemini_status()


@app.post('/api/v1/analyze/image', response_model=GeminiAnalysisResponse)
async def analyze_image_endpoint(
    file: Optional[UploadFile] = File(None),
    study_id: Optional[str] = Form(None),
    modality: ModalityType = Form('xray'),
    clinical_question: Optional[str] = Form(None),
):
    raw_bytes: bytes = b''
    mime_type = 'image/png'
    filename = 'scan.png'
    target_modality: ModalityType = modality

    if file is not None:
        filename = file.filename or 'uploaded-scan.png'
        if filename.lower().endswith('.dcm') or (file.content_type or '').lower() == 'application/dicom':
            raise HTTPException(
                status_code=422,
                detail='DICOM (.dcm) binary parsing is a planned placeholder. Upload PNG, JPEG, or WebP for Gemini Vision observation.',
            )
        raw_bytes = await file.read()
        mime_type = file.content_type or mimetypes.guess_type(filename)[0] or 'image/png'
    elif study_id:
        matched = next((s for s in load_demo_studies() if s.study_id == study_id), None)
        if matched is None:
            raise HTTPException(status_code=404, detail=f'Demo study {study_id} not found.')
        rel_path = matched.image_path.lstrip('/')
        project_root = Path(__file__).resolve().parent.parent.parent
        img_file = project_root / 'public' / rel_path
        if not img_file.exists():
            raise HTTPException(status_code=404, detail=f'Reference image file for {study_id} not found on disk.')
        raw_bytes = img_file.read_bytes()
        filename = img_file.name
        mime_type = mimetypes.guess_type(img_file.name)[0] or 'image/png'
        target_modality = matched.modality
    else:
        raise HTTPException(status_code=400, detail='Provide either an uploaded image file or a demo study_id.')

    if not raw_bytes:
        raise HTTPException(status_code=400, detail='Image payload is empty.')
    if len(raw_bytes) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail='File exceeds 25 MB safety limit.')

    try:
        return await analyze_medical_image_with_gemini(
            image_bytes=raw_bytes,
            mime_type=mime_type,
            modality=target_modality,
            filename=filename,
            clinical_question=clinical_question,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.get('/api/v1/quality/capabilities')
def list_capabilities():
    return {
        'is_clinically_validated': False,
        'generative_super_resolution': False,
        'capabilities': [item.model_dump() for item in get_implementation_status()],
    }


@app.get('/api/v1/studies', response_model=DemoStudiesResponse)
def get_demo_studies(modality: Optional[ModalityType] = None):
    return DemoStudiesResponse(
        is_fictional_demo_dataset=True,
        ai_model_connected=False,
        studies=load_demo_studies(modality),
        stats=compute_demo_stats(),
    )


@app.get('/api/v1/studies/stats', response_model=DemoWorklistStats)
def get_demo_study_stats():
    return compute_demo_stats()


@app.get('/api/v1/studies/{study_id}', response_model=DemoStudyRecord)
def get_demo_study_by_id(study_id: str):
    for record in load_demo_studies():
        if record.study_id == study_id:
            return record
    raise HTTPException(status_code=404, detail=f'Demo study {study_id} not found.')


@app.post('/api/v1/quality/assess-and-enhance', response_model=QualityAssessmentResponse)
async def assess_and_enhance_image(
    file: UploadFile = File(...),
    modality: ModalityType = Form('xray'),
    denoise_level: DenoiseLevel = Form('light'),
    apply_clahe: bool = Form(True),
    clahe_clip_limit: float = Form(2.0),
    brightness_offset: int = Form(0),
    target_max_dimension: Optional[int] = Form(None),
):
    filename = file.filename or 'uploaded-image'
    if filename.lower().endswith('.dcm') or (file.content_type or '').lower() == 'application/dicom':
        raise HTTPException(
            status_code=422,
            detail=(
                'DICOM (.dcm) binary ingestion is a planned pydicom placeholder in this phase. '
                'Please upload a de-identified PNG, JPEG, or WebP raster scan for live quality assessment.'
            ),
        )

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail='Uploaded file is empty.')

    if len(raw_bytes) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail='File exceeds 25 MB safety limit.')

    try:
        pil_img, gray, metadata = decode_image_preserve_original(
            raw_bytes, filename, file.content_type or 'application/octet-stream'
        )
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f'Could not decode uploaded image as a supported raster format: {exc}',
        ) from exc

    options = EnhancementOptions(
        denoise_level=denoise_level,
        apply_clahe=apply_clahe,
        clahe_clip_limit=max(1.0, min(4.0, clahe_clip_limit)),
        brightness_offset=max(-40, min(40, brightness_offset)),
        target_max_dimension=target_max_dimension,
    )

    metrics, issues, suitability, label, summary = assess_image_quality(gray, modality)
    orig_url, enh_url, enh_w, enh_h, steps = apply_safe_enhancements(pil_img, options)

    enhancement_status = (
        'Enhancement preview generated on a separate copy; original image and metadata preserved. '
        'Note: Warning — image rated unsuitable for reliable analysis; enhancement cannot restore lost detail.'
        if suitability == 'unsuitable_for_analysis'
        else 'Deterministic enhancement preview generated on a separate copy; original image and metadata preserved.'
    )

    return QualityAssessmentResponse(
        engine='FastAPI Python Backend (NumPy / SciPy / Pillow)',
        modality=modality,
        suitability=suitability,
        suitability_label=label,
        suitability_summary=summary,
        is_clinically_validated=False,
        diagnostic_model_invoked=False,
        original_metadata=metadata,
        metrics=metrics,
        issues=issues,
        enhancement_status=enhancement_status,
        enhancement_steps=steps,
        original_preview_data_url=orig_url,
        enhanced_preview_data_url=enh_url,
        enhanced_width=enh_w,
        enhanced_height=enh_h,
        placeholders=get_implementation_status(),
    )
