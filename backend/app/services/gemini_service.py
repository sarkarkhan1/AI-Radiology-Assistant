import base64
import json
import os
from pathlib import Path
from typing import Optional
import httpx

from ..models import GeminiAnalysisResponse, GeminiStatusResponse, ModalityType

ENV_FILE = Path(__file__).resolve().parent.parent.parent / '.env'


def _load_env_config() -> tuple[str, str]:
    api_key = os.environ.get('GEMINI_API_KEY', '').strip()
    model = os.environ.get('GEMINI_MODEL', '').strip()

    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding='utf-8').splitlines():
            stripped = line.strip()
            if not stripped or stripped.startswith('#') or '=' not in stripped:
                continue
            k, v = stripped.split('=', 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k == 'GEMINI_API_KEY' and not api_key:
                api_key = v
            elif k == 'GEMINI_MODEL' and not model:
                model = v

    if not model:
        model = 'gemini-3.5-flash-lite'
    return api_key, model


def get_gemini_status() -> GeminiStatusResponse:
    api_key, model = _load_env_config()
    configured = bool(api_key and api_key != 'your_gemini_api_key_here')
    return GeminiStatusResponse(
        configured=configured,
        model=model,
        provider='Google Gemini Vision API',
        mode='Preliminary Research & Educational Observation (Non-Diagnostic)',
    )


async def analyze_medical_image_with_gemini(
    image_bytes: bytes,
    mime_type: str,
    modality: ModalityType,
    filename: str,
    clinical_question: Optional[str] = None,
) -> GeminiAnalysisResponse:
    api_key, model = _load_env_config()
    if not api_key or api_key == 'your_gemini_api_key_here':
        raise RuntimeError(
            'GEMINI_API_KEY is not configured on the backend. Add it to backend/.env.'
        )

    b64_image = base64.b64encode(image_bytes).decode('ascii')
    safe_mime = mime_type if mime_type.startswith('image/') else 'image/png'

    user_note = f' User question: {clinical_question.strip()}' if clinical_question and clinical_question.strip() else ''

    system_prompt = (
        'You are an AI radiology research assistant supporting educational and preliminary medical image inspection. '
        'Analyze ONLY what is actually visible in the provided image. Never invent findings or patient details. '
        'If the image is unclear, low quality, or not a medical scan, state that honestly. '
        'Always communicate uncertainty appropriately and make clear that final interpretation requires a qualified radiologist. '
        'Return a JSON object with these exact string fields: '
        '"modality_and_region" (identify the apparent imaging modality, view, and anatomical region), '
        '"what_is_shown" (clear description of visible anatomical structures and overall image appearance), '
        '"key_observations" (notable visual patterns, potential fracture lines, bone alignment, opacities, or normal-appearing landmarks observed in the image — state clearly if no obvious abnormality is seen or if evaluation is limited), '
        '"what_it_means" (plain-language explanation of what those visual observations mean medically and why clinical correlation is needed), '
        '"recommended_next_steps" (practical next steps for qualified professional review and follow-up imaging if needed).'
    )

    user_prompt = (
        f'Selected modality context: {modality.upper()}. Filename: {filename}.{user_note}\n'
        'Examine this medical image carefully. Explain clearly: (1) what is shown in this X-ray/scan, '
        '(2) any notable or potentially abnormal areas such as suspected fracture lines, joint misalignment, or opacities if visible, '
        'and (3) what those findings mean in clear language.'
    )

    payload = {
        'systemInstruction': {'parts': [{'text': system_prompt}]},
        'contents': [
            {
                'parts': [
                    {'text': user_prompt},
                    {'inline_data': {'mime_type': safe_mime, 'data': b64_image}},
                ]
            }
        ],
        'generationConfig': {
            'temperature': 0.2,
            'responseMimeType': 'application/json',
        },
    }

    candidate_models = []
    for m in (model, 'gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'):
        if m and m not in candidate_models:
            candidate_models.append(m)

    used_model = model
    resp = None
    last_detail = 'Gemini API request failed.'

    async with httpx.AsyncClient(timeout=45.0) as client:
        for candidate in candidate_models:
            url = f'https://generativelanguage.googleapis.com/v1beta/models/{candidate}:generateContent'
            attempt = await client.post(url, params={'key': api_key}, json=payload)
            if attempt.status_code == 200:
                resp = attempt
                used_model = candidate
                break
            last_detail = attempt.text[:300]
            try:
                err_json = attempt.json()
                last_detail = err_json.get('error', {}).get('message', last_detail)
            except Exception:
                pass
            # Retry next fallback model only on transient demand/availability codes
            if attempt.status_code not in (404, 429, 500, 503):
                raise RuntimeError(f'Gemini API returned HTTP {attempt.status_code}: {last_detail}')

    if resp is None:
        raise RuntimeError(f'Gemini API temporarily unavailable across fallback models: {last_detail}')

    data = resp.json()
    candidates = data.get('candidates') or []
    if not candidates:
        raise RuntimeError('Gemini API returned no analysis candidates for this image.')

    parts = candidates[0].get('content', {}).get('parts', [])
    raw_text = ''.join(p.get('text', '') for p in parts if isinstance(p, dict)).strip()
    if not raw_text:
        raise RuntimeError('Gemini API returned an empty response.')

    try:
        parsed = json.loads(raw_text)
    except json.JSONDecodeError:
        parsed = {
            'modality_and_region': f'{modality.upper()} Study',
            'what_is_shown': raw_text,
            'key_observations': 'See detailed observation above.',
            'what_it_means': 'Requires correlation with patient symptoms and qualified radiologist review.',
            'recommended_next_steps': 'Consult a board-certified radiologist or treating clinician for formal interpretation.',
        }

    return GeminiAnalysisResponse(
        provider='Google Gemini Vision API',
        model=used_model,
        modality=modality,
        filename=filename,
        is_confirmed_diagnosis=False,
        modality_and_region=str(parsed.get('modality_and_region', f'{modality.upper()} Scan')),
        what_is_shown=str(parsed.get('what_is_shown', '')),
        key_observations=str(parsed.get('key_observations', '')),
        what_it_means=str(parsed.get('what_it_means', '')),
        recommended_next_steps=str(parsed.get('recommended_next_steps', '')),
        disclaimer=(
            'AI-assisted preliminary observation via Gemini Vision for research and educational support only. '
            'This is NOT a confirmed medical diagnosis and does not replace a qualified radiologist. AI assists. Radiologists decide.'
        ),
    )
