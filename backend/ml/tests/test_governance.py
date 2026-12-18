import importlib.util
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent


def _load_module(name: str, file_path: Path):
    spec = importlib.util.spec_from_file_location(name, str(file_path))
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(mod)
    return mod


class TestGovernanceAndMetrics(unittest.TestCase):
    def test_centralized_dataset_thresholds(self):
        sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))
        import config

        self.assertGreaterEqual(config.MIN_TRAIN_PER_CLASS, 15)
        self.assertGreaterEqual(config.MIN_EVAL_PER_CLASS, 5)
        self.assertEqual(config.SUPPORTED_LANGUAGES, ("en", "hi", "bn"))

    def test_cohens_kappa_computation(self):
        sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))
        adj = _load_module("adjudicate_news_annotations", REPO_ROOT / "scripts" / "adjudicate_news_annotations.py")

        perfect = [("RELEVANT_INCIDENT", "RELEVANT_INCIDENT"), ("UNRELATED", "UNRELATED")] * 5
        self.assertEqual(adj.compute_cohens_kappa(perfect), 1.0)
        self.assertIsNone(adj.compute_cohens_kappa([("UNRELATED", "UNRELATED")]))

    def test_plate_ocr_decoupled_metrics(self):
        sys.modules.pop("config", None)
        sys.path.insert(0, str(REPO_ROOT / "services" / "plate_ocr"))
        eb = _load_module("eval_benchmark", REPO_ROOT / "services" / "plate_ocr" / "eval_benchmark.py")

        self.assertEqual(eb.compute_cer("WB06AB1234", "WB06AB1234"), 0.0)
        self.assertGreater(eb.compute_cer("WB06AB1235", "WB06AB1234"), 0.0)
        self.assertEqual(eb.compute_iou([0, 0, 10, 10], [0, 0, 10, 10]), 1.0)
        self.assertEqual(eb.compute_iou([0, 0, 10, 10], [20, 20, 30, 30]), 0.0)


if __name__ == "__main__":
    unittest.main()
