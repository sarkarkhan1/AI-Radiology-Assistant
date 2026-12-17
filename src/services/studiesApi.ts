import { RADIOLOGY_IMAGES } from '../data/platformData';
import type { ModalityId } from '../types/radiology';
import type {
  DemoStudiesResponse,
  DemoStudyRecord,
} from '../types/studies';

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? '';

export const LOCAL_FALLBACK_STUDIES: DemoStudyRecord[] = [
  {
    study_id: 'DEMO-XR-104',
    demo_case_label: 'Demo Case A • Wrist',
    modality: 'xray',
    modality_label: 'X-ray',
    title: RADIOLOGY_IMAGES.wristXray.title,
    view_label: RADIOLOGY_IMAGES.wristXray.viewLabel,
    image_path: RADIOLOGY_IMAGES.wristXray.src,
    review_status: 'Priority Review',
    time_label: 'Demo Entry • 09:24',
    reference_note:
      'NIH MedPix teaching reference (MPX2663) illustrating distal radial and carpal anatomy. Displayed for viewer testing only — not a live AI fracture prediction.',
    attribution: RADIOLOGY_IMAGES.wristXray.attribution,
    source_id: RADIOLOGY_IMAGES.wristXray.sourceId,
    source_url: RADIOLOGY_IMAGES.wristXray.sourceUrl,
    is_demo_record: true,
    ai_model_connected: false,
    roi_concept_box: {
      label: 'Conceptual ROI Frame (Not AI)',
      top_pct: 34,
      left_pct: 33,
      width_pct: 30,
      height_pct: 24,
    },
  },
  {
    study_id: 'DEMO-XR-108',
    demo_case_label: 'Demo Case B • Thorax',
    modality: 'xray',
    modality_label: 'X-ray',
    title: RADIOLOGY_IMAGES.chestXray.title,
    view_label: RADIOLOGY_IMAGES.chestXray.viewLabel,
    image_path: RADIOLOGY_IMAGES.chestXray.src,
    review_status: 'Pending',
    time_label: 'Demo Entry • 08:45',
    reference_note:
      'NIH MedPix thoracic reference (MPX1271) showing lung fields, ribs, clavicles, and mediastinum. Displayed for interface demonstration only.',
    attribution: RADIOLOGY_IMAGES.chestXray.attribution,
    source_id: RADIOLOGY_IMAGES.chestXray.sourceId,
    source_url: RADIOLOGY_IMAGES.chestXray.sourceUrl,
    is_demo_record: true,
    ai_model_connected: false,
    roi_concept_box: null,
  },
  {
    study_id: 'DEMO-CT-201',
    demo_case_label: 'Demo Case C • Chest CT',
    modality: 'ct',
    modality_label: 'CT',
    title: RADIOLOGY_IMAGES.thoraxCt.title,
    view_label: RADIOLOGY_IMAGES.thoraxCt.viewLabel,
    image_path: RADIOLOGY_IMAGES.thoraxCt.src,
    review_status: 'Priority Review',
    time_label: 'Demo Entry • 08:10',
    reference_note:
      'NIH MedPix axial thoracic CT reference (MPX1957). Future CT models will be developed and validated independently of 2D radiography.',
    attribution: RADIOLOGY_IMAGES.thoraxCt.attribution,
    source_id: RADIOLOGY_IMAGES.thoraxCt.sourceId,
    source_url: RADIOLOGY_IMAGES.thoraxCt.sourceUrl,
    is_demo_record: true,
    ai_model_connected: false,
    roi_concept_box: null,
  },
  {
    study_id: 'DEMO-MR-305',
    demo_case_label: 'Demo Case D • Neuro MRI',
    modality: 'mri',
    modality_label: 'MRI',
    title: RADIOLOGY_IMAGES.brainMri.title,
    view_label: RADIOLOGY_IMAGES.brainMri.viewLabel,
    image_path: RADIOLOGY_IMAGES.brainMri.src,
    review_status: 'Reviewed',
    time_label: 'Demo Entry • 07:35',
    reference_note:
      'NIH MedPix neuro MRI reference (MPX1595) demonstrating cortical sulci, corpus callosum, and cerebellar anatomy. No live MRI model is connected.',
    attribution: RADIOLOGY_IMAGES.brainMri.attribution,
    source_id: RADIOLOGY_IMAGES.brainMri.sourceId,
    source_url: RADIOLOGY_IMAGES.brainMri.sourceUrl,
    is_demo_record: true,
    ai_model_connected: false,
    roi_concept_box: null,
  },
  {
    study_id: 'DEMO-MG-402',
    demo_case_label: 'Demo Case E • Breast Screening',
    modality: 'mammography',
    modality_label: 'Mammography',
    title: RADIOLOGY_IMAGES.mammogramMlo.title,
    view_label: RADIOLOGY_IMAGES.mammogramMlo.viewLabel,
    image_path: RADIOLOGY_IMAGES.mammogramMlo.src,
    review_status: 'Pending',
    time_label: 'Demo Entry • 06:50',
    reference_note:
      'NIH MedPix digital mammography reference (MPX2172). Proposed screening support remains under research and requires separate clinical evaluation.',
    attribution: RADIOLOGY_IMAGES.mammogramMlo.attribution,
    source_id: RADIOLOGY_IMAGES.mammogramMlo.sourceId,
    source_url: RADIOLOGY_IMAGES.mammogramMlo.sourceUrl,
    is_demo_record: true,
    ai_model_connected: false,
    roi_concept_box: null,
  },
  {
    study_id: 'DEMO-US-509',
    demo_case_label: 'Demo Case F • Sonography',
    modality: 'ultrasound',
    modality_label: 'Ultrasound',
    title: RADIOLOGY_IMAGES.ultrasoundNeck.title,
    view_label: RADIOLOGY_IMAGES.ultrasoundNeck.viewLabel,
    image_path: RADIOLOGY_IMAGES.ultrasoundNeck.src,
    review_status: 'Reviewed',
    time_label: 'Demo Entry • Yesterday',
    reference_note:
      'NIH MedPix ultrasound reference (MPX2044). Ultrasound is an exploratory future research area with no active model.',
    attribution: RADIOLOGY_IMAGES.ultrasoundNeck.attribution,
    source_id: RADIOLOGY_IMAGES.ultrasoundNeck.sourceId,
    source_url: RADIOLOGY_IMAGES.ultrasoundNeck.sourceUrl,
    is_demo_record: true,
    ai_model_connected: false,
    roi_concept_box: null,
  },
];

export async function fetchDemoStudies(
  modality?: ModalityId,
): Promise<DemoStudiesResponse> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 2500);

  try {
    const query = modality ? `?modality=${encodeURIComponent(modality)}` : '';
    const resp = await fetch(`${API_BASE}/api/v1/studies${query}`, {
      signal: controller.signal,
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const payload = (await resp.json()) as DemoStudiesResponse;
    return { ...payload, source_mode: 'FastAPI Backend Connected' };
  } catch {
    const filtered = modality
      ? LOCAL_FALLBACK_STUDIES.filter((s) => s.modality === modality)
      : LOCAL_FALLBACK_STUDIES;
    return {
      is_fictional_demo_dataset: true,
      ai_model_connected: false,
      studies: filtered,
      stats: {
        is_fictional_demo_stats: true,
        ai_model_connected: false,
        total_demo_studies: LOCAL_FALLBACK_STUDIES.length,
        pending_review_count: LOCAL_FALLBACK_STUDIES.filter(
          (s) => s.review_status === 'Pending',
        ).length,
        priority_attention_count: LOCAL_FALLBACK_STUDIES.filter(
          (s) => s.review_status === 'Priority Review',
        ).length,
        reviewed_count: LOCAL_FALLBACK_STUDIES.filter(
          (s) => s.review_status === 'Reviewed',
        ).length,
        modalities_covered: ['xray', 'ct', 'mri', 'mammography', 'ultrasound'],
        notice:
          'Fictional demo worklist statistics derived from open-access NIH MedPix reference studies. Not real hospital volume or clinical AI metrics.',
      },
      source_mode: 'Local Reference Fallback',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
