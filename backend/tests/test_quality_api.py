import io
import os
import sys
import unittest
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.main import (  # noqa: E402
    analyze_status,
    get_demo_studies,
    get_demo_study_by_id,
    get_demo_study_stats,
    health_check,
    list_capabilities,
)
from app.models import EnhancementOptions  # noqa: E402
from app.services.enhancer import apply_safe_enhancements  # noqa: E402
from app.services.quality_assessor import (  # noqa: E402
    assess_image_quality,
    decode_image_preserve_original,
)


def _make_png_bytes(arr_u8: np.ndarray) -> bytes:
    img = Image.fromarray(arr_u8, mode='L')
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


class QualityModuleTests(unittest.TestCase):
    def test_health_and_capabilities(self):
        health = health_check()
        self.assertEqual(health['status'], 'ok')
        self.assertIsInstance(health['diagnostic_ai_active'], bool)
        self.assertFalse(health['generative_super_resolution'])

        g_status = analyze_status()
        self.assertEqual(g_status.provider, 'Google Gemini Vision API')
        self.assertIsInstance(g_status.configured, bool)

        cap = list_capabilities()
        self.assertFalse(cap['is_clinically_validated'])
        statuses = {c['status'] for c in cap['capabilities']}
        self.assertEqual(statuses, {'implemented', 'placeholder'})

    def test_high_contrast_sharp_image_suitable_and_original_preserved(self):
        y, x = np.indices((512, 512))
        pattern = (((x // 16 + y // 16) % 2) * 180 + 30).astype(np.uint8)
        raw = _make_png_bytes(pattern)

        img, gray, meta = decode_image_preserve_original(raw, 'test_xray.png', 'image/png')
        metrics, issues, suit, _, _ = assess_image_quality(gray, 'xray')
        _, _, enh_w, enh_h, steps = apply_safe_enhancements(
            img,
            EnhancementOptions(
                denoise_level='light',
                apply_clahe=True,
                clahe_clip_limit=2.0,
                brightness_offset=5,
                target_max_dimension=256,
            ),
        )

        self.assertTrue(meta.original_preserved)
        self.assertEqual(meta.width, 512)
        self.assertEqual(meta.height, 512)
        self.assertEqual(metrics.width, 512)
        self.assertEqual(enh_w, 256)
        self.assertEqual(enh_h, 256)
        self.assertEqual(suit, 'suitable_for_research_preview')
        self.assertEqual(issues, [])
        self.assertEqual(len(steps), 4)

    def test_blank_low_res_image_flagged_unsuitable(self):
        blank = np.full((96, 96), 120, dtype=np.uint8)
        raw = _make_png_bytes(blank)

        _, gray, _ = decode_image_preserve_original(raw, 'blank.png', 'image/png')
        _, issues, suit, _, _ = assess_image_quality(gray, 'ct')

        self.assertEqual(suit, 'unsuitable_for_analysis')
        codes = {issue.code for issue in issues}
        self.assertIn('near_uniform_frame', codes)
        self.assertIn('critically_low_resolution', codes)

    def test_clahe_preserves_dimensions_and_does_not_mutate_original(self):
        rng = np.random.default_rng(42)
        low_contrast = rng.integers(95, 135, size=(320, 320), dtype=np.uint8)
        raw = _make_png_bytes(low_contrast)
        raw_copy = bytes(raw)

        img, gray, meta = decode_image_preserve_original(raw, 'low_contrast.png', 'image/png')
        _, _, suit, _, _ = assess_image_quality(gray, 'mri')
        _, _, enh_w, enh_h, _ = apply_safe_enhancements(
            img, EnhancementOptions(denoise_level='off', apply_clahe=True, clahe_clip_limit=2.2)
        )

        self.assertEqual(raw, raw_copy)
        self.assertTrue(meta.original_preserved)
        self.assertEqual(enh_w, 320)
        self.assertEqual(enh_h, 320)
        self.assertIn(suit, {'borderline_review_recommended', 'unsuitable_for_analysis'})

    def test_demo_study_repository_and_stats(self):
        all_resp = get_demo_studies()
        self.assertTrue(all_resp.is_fictional_demo_dataset)
        self.assertFalse(all_resp.ai_model_connected)
        self.assertEqual(len(all_resp.studies), 6)

        xray_resp = get_demo_studies(modality='xray')
        self.assertEqual(len(xray_resp.studies), 2)

        stats = get_demo_study_stats()
        self.assertTrue(stats.is_fictional_demo_stats)
        self.assertEqual(stats.total_demo_studies, 6)

        single = get_demo_study_by_id('DEMO-XR-104')
        self.assertEqual(single.source_id, 'MPX2663')
        self.assertTrue(single.is_demo_record)
        self.assertFalse(single.ai_model_connected)


if __name__ == '__main__':
    unittest.main()
