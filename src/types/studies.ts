import type { ModalityId } from './radiology';
import type { QualityAssessmentResult } from './imageQuality';
import type { GeminiAnalysisResponse } from '../services/analyzeApi';

export type DemoReviewStatus = 'Pending' | 'Priority Review' | 'Reviewed';

export interface RoiConceptBox {
  label: string;
  top_pct: number;
  left_pct: number;
  width_pct: number;
  height_pct: number;
}

export interface DemoStudyRecord {
  study_id: string;
  demo_case_label: string;
  modality: ModalityId;
  modality_label: string;
  title: string;
  view_label: string;
  image_path: string;
  review_status: DemoReviewStatus;
  time_label: string;
  reference_note: string;
  attribution: string;
  source_id: string;
  source_url: string;
  is_demo_record: boolean;
  ai_model_connected: boolean;
  roi_concept_box: RoiConceptBox | null;
  uploaded_quality?: QualityAssessmentResult;
  uploaded_file?: File;
  gemini_analysis?: GeminiAnalysisResponse;
}

export interface DemoWorklistStats {
  is_fictional_demo_stats: boolean;
  ai_model_connected: boolean;
  total_demo_studies: number;
  pending_review_count: number;
  priority_attention_count: number;
  reviewed_count: number;
  modalities_covered: ModalityId[];
  notice: string;
}

export interface DemoStudiesResponse {
  is_fictional_demo_dataset: boolean;
  ai_model_connected: boolean;
  studies: DemoStudyRecord[];
  stats: DemoWorklistStats;
  source_mode?: 'FastAPI Backend Connected' | 'Local Reference Fallback';
}
