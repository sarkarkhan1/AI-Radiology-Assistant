from typing import Literal, Optional
from pydantic import BaseModel, Field

ModalityType = Literal['xray', 'ct', 'mri', 'mammography', 'ultrasound']
SuitabilityStatus = Literal[
    'suitable_for_research_preview',
    'borderline_review_recommended',
    'unsuitable_for_analysis',
]
DenoiseLevel = Literal['off', 'light', 'moderate']


class OriginalMetadata(BaseModel):
    filename: str
    mime_type: str
    file_size_bytes: int
    sha256: str
    width: int
    height: int
    color_mode: str
    channels: int
    format: Optional[str] = None
    exif_present: bool = False
    original_preserved: bool = True
    dicom_status: str


class QualityMetrics(BaseModel):
    width: int
    height: int
    min_recommended_dimension: int
    blur_laplacian_variance: float
    noise_sigma_estimate: float
    rms_contrast: float
    dynamic_range_p99_p01: float
    clipped_low_percent: float
    clipped_high_percent: float
    mean_luminance: float


class QualityIssue(BaseModel):
    code: str
    severity: Literal['warning', 'critical']
    title: str
    detail: str


class EnhancementOptions(BaseModel):
    denoise_level: DenoiseLevel = 'light'
    apply_clahe: bool = True
    clahe_clip_limit: float = Field(default=2.0, ge=1.0, le=4.0)
    brightness_offset: int = Field(default=0, ge=-40, le=40)
    target_max_dimension: Optional[int] = Field(default=None, ge=256, le=2048)


class EnhancementStepRecord(BaseModel):
    step: str
    applied: bool
    status: str
    parameters: str


class ImplementationStatusItem(BaseModel):
    name: str
    status: Literal['implemented', 'placeholder']
    detail: str


class QualityAssessmentResponse(BaseModel):
    engine: str
    modality: ModalityType
    suitability: SuitabilityStatus
    suitability_label: str
    suitability_summary: str
    is_clinically_validated: bool = False
    diagnostic_model_invoked: bool = False
    original_metadata: OriginalMetadata
    metrics: QualityMetrics
    issues: list[QualityIssue]
    enhancement_status: str
    enhancement_steps: list[EnhancementStepRecord]
    original_preview_data_url: str
    enhanced_preview_data_url: str
    enhanced_width: int
    enhanced_height: int
    placeholders: list[ImplementationStatusItem]


ReviewStatusType = Literal['Pending', 'Priority Review', 'Reviewed']


class RoiConceptBox(BaseModel):
    label: str
    top_pct: float
    left_pct: float
    width_pct: float
    height_pct: float


class DemoStudyRecord(BaseModel):
    study_id: str
    demo_case_label: str
    modality: ModalityType
    modality_label: str
    title: str
    view_label: str
    image_path: str
    review_status: ReviewStatusType
    time_label: str
    reference_note: str
    attribution: str
    source_id: str
    source_url: str
    is_demo_record: bool = True
    ai_model_connected: bool = False
    roi_concept_box: Optional[RoiConceptBox] = None


class DemoWorklistStats(BaseModel):
    is_fictional_demo_stats: bool = True
    ai_model_connected: bool = False
    total_demo_studies: int
    pending_review_count: int
    priority_attention_count: int
    reviewed_count: int
    modalities_covered: list[ModalityType]
    notice: str


class DemoStudiesResponse(BaseModel):
    is_fictional_demo_dataset: bool = True
    ai_model_connected: bool = False
    studies: list[DemoStudyRecord]
    stats: DemoWorklistStats


class GeminiStatusResponse(BaseModel):
    configured: bool
    model: str
    provider: str
    mode: str


class GeminiAnalysisResponse(BaseModel):
    provider: str
    model: str
    modality: ModalityType
    filename: str
    is_confirmed_diagnosis: bool = False
    modality_and_region: str
    what_is_shown: str
    key_observations: str
    what_it_means: str
    recommended_next_steps: str
    disclaimer: str
