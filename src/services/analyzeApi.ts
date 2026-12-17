import type { ModalityId } from '../types/radiology';

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? '';

export interface GeminiStatusResponse {
  configured: boolean;
  model: string;
  provider: string;
  mode: string;
}

export interface GeminiAnalysisResponse {
  provider: string;
  model: string;
  modality: ModalityId;
  filename: string;
  is_confirmed_diagnosis: boolean;
  modality_and_region: string;
  what_is_shown: string;
  key_observations: string;
  what_it_means: string;
  recommended_next_steps: string;
  disclaimer: string;
}

export async function fetchGeminiStatus(): Promise<GeminiStatusResponse> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3000);
  try {
    const resp = await fetch(`${API_BASE}/api/v1/analyze/status`, {
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return (await resp.json()) as GeminiStatusResponse;
  } catch {
    return {
      configured: false,
      model: 'offline',
      provider: 'Google Gemini Vision API',
      mode: 'Backend unreachable',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function analyzeScanWithGemini(params: {
  file?: File;
  studyId?: string;
  modality: ModalityId;
  clinicalQuestion?: string;
}): Promise<GeminiAnalysisResponse> {
  const formData = new FormData();
  formData.append('modality', params.modality);
  if (params.file) {
    formData.append('file', params.file);
  } else if (params.studyId) {
    formData.append('study_id', params.studyId);
  }
  if (params.clinicalQuestion && params.clinicalQuestion.trim()) {
    formData.append('clinical_question', params.clinicalQuestion.trim());
  }

  let resp: Response;
  try {
    resp = await fetch(`${API_BASE}/api/v1/analyze/image`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'Cannot connect to the FastAPI backend on port 8001. Please start the backend server (python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8001) and try again.',
    );
  }

  if (!resp.ok) {
    let detail = `Gemini analysis request failed (HTTP ${resp.status})`;
    try {
      const errJson = (await resp.json()) as { detail?: string };
      if (errJson.detail) detail = errJson.detail;
    } catch {
      // Ignore parse errors
    }
    throw new Error(detail);
  }

  return (await resp.json()) as GeminiAnalysisResponse;
}
