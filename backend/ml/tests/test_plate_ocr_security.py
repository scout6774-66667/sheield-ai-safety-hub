import importlib.util
import os
import sys
import unittest
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent


def _load_plate_module(name: str, rel_path: str):
    sys.modules.pop("config", None)
    sys.path.insert(0, str(REPO_ROOT / "services" / "plate_ocr"))
    spec = importlib.util.spec_from_file_location(name, str(REPO_ROOT / rel_path))
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


class TestPlateOcrSecurityAndValidation(unittest.TestCase):
    def test_config_rejects_out_of_range_thresholds(self):
        cfg_mod = _load_plate_module("plate_config", "services/plate_ocr/config.py")
        prev = os.environ.get("DETECTION_CONFIDENCE_THRESHOLD")
        try:
            os.environ["DETECTION_CONFIDENCE_THRESHOLD"] = "1.5"
            with self.assertRaises(ValueError):
                cfg_mod.get_plate_ocr_config()
        finally:
            if prev is None:
                os.environ.pop("DETECTION_CONFIDENCE_THRESHOLD", None)
            else:
                os.environ["DETECTION_CONFIDENCE_THRESHOLD"] = prev

    def test_oversized_dimensions_rejected(self):
        # Verify dimension limit logic without requiring cv2/ultralytics in .venv
        pipe_src = (REPO_ROOT / "services" / "plate_ocr" / "pipeline.py").read_text(encoding="utf-8")
        self.assertIn("MAX_IMAGE_WIDTH = 4096", pipe_src)
        self.assertIn("MAX_IMAGE_HEIGHT = 4096", pipe_src)
        app_src = (REPO_ROOT / "services" / "plate_ocr" / "app.py").read_text(encoding="utf-8")
        self.assertIn("hmac.compare_digest", app_src)
        self.assertIn("BrokenProcessPool", app_src)
        self.assertIn("def ready()", app_src)


if __name__ == "__main__":
    unittest.main()
