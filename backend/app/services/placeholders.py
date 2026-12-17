from ..models import ImplementationStatusItem


def get_implementation_status() -> list[ImplementationStatusItem]:
    """
    Explicitly distinguishes implemented deterministic functions from planned placeholders.
    """
    return [
        ImplementationStatusItem(
            name='Resolution, Blur, Noise & Contrast Assessment',
            status='implemented',
            detail='Real 2D Laplacian variance, Immerkær MAD noise sigma, dynamic range, and clipping checks on uploaded pixels.',
        ),
        ImplementationStatusItem(
            name='Deterministic CLAHE, Denoising, Brightness & Preview Resize',
            status='implemented',
            detail='Non-generative pixel processing on a separate derived copy; original file bytes and metadata are preserved.',
        ),
        ImplementationStatusItem(
            name='Original File & SHA-256 Metadata Preservation',
            status='implemented',
            detail='Computes SHA-256 integrity digest and raster header metadata without overwriting the uploaded image.',
        ),
        ImplementationStatusItem(
            name='DICOM (.dcm) Metadata & 12/16-bit Window/Level Parser',
            status='placeholder',
            detail='Placeholder interface for future pydicom / SimpleITK ingestion of hospital DICOM PixelData and modality tags.',
        ),
        ImplementationStatusItem(
            name='Clinically Validated Modality Thresholds',
            status='placeholder',
            detail='Current thresholds are engineering heuristics only; modality-specific clinical validation is pending.',
        ),
        ImplementationStatusItem(
            name='Institutional PACS Storage & Audit Persistence',
            status='placeholder',
            detail='Stateless session processing only; persistent encrypted study archival belongs to the future authenticated portal.',
        ),
        ImplementationStatusItem(
            name='Downstream Diagnostic AI Inference',
            status='placeholder',
            detail='Intentionally separated; this quality module never invokes diagnostic AI models or renders clinical diagnoses.',
        ),
    ]
