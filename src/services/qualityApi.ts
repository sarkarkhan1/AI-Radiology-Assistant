import type { ModalityId } from '../types/radiology';
import type {
  EnhancementOptions,
  QualityAssessmentResult,
} from '../types/imageQuality';
import { runBrowserQualityAssessment } from './imageQualityEngine';

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? '';

export async function assessAndEnhanceMedicalImage(
  file: File,
  modality: ModalityId,
  options: EnhancementOptions,
): Promise<QualityAssessmentResult> {
  if (
    file.name.toLowerCase().endsWith('.dcm') ||
    file.type.toLowerCase() === 'application/dicom'
  ) {
    throw new Error(
      'DICOM (.dcm) binary ingestion is a planned pydicom placeholder in this phase. Please upload a de-identified PNG, JPEG, or WebP scan for live assessment.',
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('modality', modality);
  formData.append('denoise_level', options.denoise_level);
  formData.append('apply_clahe', String(options.apply_clahe));
  formData.append('clahe_clip_limit', String(options.clahe_clip_limit));
  formData.append('brightness_offset', String(options.brightness_offset));
  if (options.target_max_dimension !== null) {
    formData.append('target_max_dimension', String(options.target_max_dimension));
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch(
      `${API_BASE}/api/v1/quality/assess-and-enhance`,
      {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      let detail = `Backend returned HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as { detail?: string };
        if (errJson.detail) detail = errJson.detail;
      } catch {
        // Ignore JSON parse errors on error bodies
      }
      throw new Error(detail);
    }

    return (await response.json()) as QualityAssessmentResult;
  } catch (err) {
    // Only fall back to browser engine on network/timeout errors when backend is offline
    if (err instanceof Error && err.message.includes('DICOM')) {
      throw err;
    }
    return runBrowserQualityAssessment(file, modality, options);
  } finally {
    window.clearTimeout(timeout);
  }
}
