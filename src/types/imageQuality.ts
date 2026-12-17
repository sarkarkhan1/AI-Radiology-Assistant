import type { ModalityId } from './radiology';

export type SuitabilityStatus =
  | 'suitable_for_research_preview'
  | 'borderline_review_recommended'
  | 'unsuitable_for_analysis';

export type DenoiseLevel = 'off' | 'light' | 'moderate';

export interface OriginalMetadata {
  filename: string;
  mime_type: string;
  file_size_bytes: number;
  sha256: string;
  width: number;
  height: number;
  color_mode: string;
  channels: number;
  format?: string | null;
  exif_present: boolean;
  original_preserved: boolean;
  dicom_status: string;
}

export interface QualityMetrics {
  width: number;
  height: number;
  min_recommended_dimension: number;
  blur_laplacian_variance: number;
  noise_sigma_estimate: number;
  rms_contrast: number;
  dynamic_range_p99_p01: number;
  clipped_low_percent: number;
  clipped_high_percent: number;
  mean_luminance: number;
}

export interface QualityIssue {
  code: string;
  severity: 'warning' | 'critical';
  title: string;
  detail: string;
}

export interface EnhancementOptions {
  denoise_level: DenoiseLevel;
  apply_clahe: boolean;
  clahe_clip_limit: number;
  brightness_offset: number;
  target_max_dimension: number | null;
}

export interface EnhancementStepRecord {
  step: string;
  applied: boolean;
  status: string;
  parameters: string;
}

export interface ImplementationStatusItem {
  name: string;
  status: 'implemented' | 'placeholder';
  detail: string;
}

export interface QualityAssessmentResult {
  engine: string;
  modality: ModalityId;
  suitability: SuitabilityStatus;
  suitability_label: string;
  suitability_summary: string;
  is_clinically_validated: boolean;
  diagnostic_model_invoked: boolean;
  original_metadata: OriginalMetadata;
  metrics: QualityMetrics;
  issues: QualityIssue[];
  enhancement_status: string;
  enhancement_steps: EnhancementStepRecord[];
  original_preview_data_url: string;
  enhanced_preview_data_url: string;
  enhanced_width: number;
  enhanced_height: number;
  placeholders: ImplementationStatusItem[];
}
