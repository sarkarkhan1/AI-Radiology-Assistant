import json
from pathlib import Path
from typing import Optional

from ..models import DemoStudyRecord, DemoWorklistStats, ModalityType

DATA_FILE = Path(__file__).resolve().parent.parent / 'data' / 'reference_studies.json'


def load_demo_studies(modality: Optional[ModalityType] = None) -> list[DemoStudyRecord]:
    raw_items = json.loads(DATA_FILE.read_text(encoding='utf-8'))
    records = [DemoStudyRecord(**item) for item in raw_items]
    if modality is not None:
        return [r for r in records if r.modality == modality]
    return records


def compute_demo_stats() -> DemoWorklistStats:
    records = load_demo_studies()
    pending_count = sum(1 for r in records if r.review_status == 'Pending')
    priority_count = sum(1 for r in records if r.review_status == 'Priority Review')
    reviewed_count = sum(1 for r in records if r.review_status == 'Reviewed')
    modalities = sorted({r.modality for r in records})
    return DemoWorklistStats(
        is_fictional_demo_stats=True,
        ai_model_connected=False,
        total_demo_studies=len(records),
        pending_review_count=pending_count,
        priority_attention_count=priority_count,
        reviewed_count=reviewed_count,
        modalities_covered=modalities,
        notice=(
            'Fictional demo worklist statistics derived from open-access NIH MedPix reference '
            'studies. Not real hospital volume or clinical AI metrics.'
        ),
    )
