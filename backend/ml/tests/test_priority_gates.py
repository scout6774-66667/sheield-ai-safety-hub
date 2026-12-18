import importlib.util
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pandas as pd

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent


def _load_mod(name: str, rel_path: str):
    sys.modules.pop("config", None)
    spec = importlib.util.spec_from_file_location(name, str(REPO_ROOT / rel_path))
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


class TestPriorityGates(unittest.TestCase):
    def test_promote_risk_support_and_bootstrap_ci_rejection(self):
        sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))
        from dataset_loader import FEATURE_COLUMNS

        prm = _load_mod("promote_risk_model", "scripts/promote_risk_model.py")

        # 1. Insufficient Critical support (< 25) must reject
        rows = []
        for cls, n in [("Critical", 10), ("High", 20), ("Moderate", 20), ("Low", 20)]:
            for i in range(n):
                r = {c: 1.0 for c in FEATURE_COLUMNS}
                r.update(
                    {
                        "risk_category": cls,
                        "observation_id": f"{cls}-{i}",
                        "group_id": f"grp-{cls}-{i}",
                        "evidence_source": "ncrb_verified_field_log",
                        "review_status": "REVIEWED",
                        "reviewer_id": "rev-1",
                    }
                )
                rows.append(r)
        df_small = pd.DataFrame(rows)

        class DummyModel:
            classes_ = np.array(["Critical", "High", "Moderate", "Low"])

            def predict(self, X):
                return np.array(["Critical"] * len(X))

        passed, rep = prm.evaluate_holdout_dataframe(df_small, DummyModel(), FEATURE_COLUMNS)
        self.assertFalse(passed)
        self.assertEqual(rep["status"], "INSUFFICIENT_CLASS_SUPPORT")

        # 2. Exactly 25 Critical with 72% recall -> point estimate >= 0.70, but lower 95% CI < 0.70 -> LOW_STATISTICAL_POWER
        rows2 = []
        for cls, n in [("Critical", 25), ("High", 20), ("Moderate", 20), ("Low", 20)]:
            for i in range(n):
                r = {c: 1.0 for c in FEATURE_COLUMNS}
                r.update(
                    {
                        "risk_category": cls,
                        "observation_id": f"{cls}-{i}",
                        "group_id": f"grp-{cls}-{i}",
                        "evidence_source": "ncrb_verified_field_log",
                        "review_status": "REVIEWED",
                        "reviewer_id": "rev-1",
                    }
                )
                rows2.append(r)
        df_25 = pd.DataFrame(rows2)

        class BorderlineModel:
            classes_ = np.array(["Critical", "High", "Moderate", "Low"])

            def predict(self, X):
                # First 18 Critical -> Critical (18/25 = 0.72), remaining 7 Critical -> High; others exact
                preds = ["Critical"] * 18 + ["High"] * 7 + ["High"] * 20 + ["Moderate"] * 20 + ["Low"] * 20
                return np.array(preds[: len(X)])

        passed2, rep2 = prm.evaluate_holdout_dataframe(df_25, BorderlineModel(), FEATURE_COLUMNS)
        self.assertFalse(passed2)
        self.assertEqual(rep2["status"], "LOW_STATISTICAL_POWER")
        self.assertGreaterEqual(rep2["critical_recall"], 0.70)
        self.assertLess(rep2["critical_recall_ci_95"][0], 0.70)

    def test_indian_rto_normalization_and_coco_rejection(self):
        import ast

        pipe_src = (REPO_ROOT / "services" / "plate_ocr" / "pipeline.py").read_text(encoding="utf-8")
        tree = ast.parse(pipe_src)
        wanted_funcs = {"validate_plate_detector_checkpoint", "_fix_alpha", "_fix_digit", "normalize_indian_plate"}
        wanted_assigns = {"STANDARD_RTO_RE", "BH_SERIES_RE"}
        selected = []
        for node in tree.body:
            if isinstance(node, ast.Assign) and any(
                isinstance(t, ast.Name) and t.id in wanted_assigns for t in node.targets
            ):
                selected.append(node)
            elif isinstance(node, ast.FunctionDef) and node.name in wanted_funcs:
                selected.append(node)
        mod_ast = ast.Module(body=selected, type_ignores=[])
        ns: dict = {"re": __import__("re"), "Any": object, "Tuple": tuple}
        exec(compile(mod_ast, "pipeline.py", "exec"), ns)

        norm_std, valid_std, fmt_std = ns["normalize_indian_plate"]("IND WB06AB1234")
        self.assertEqual(norm_std, "WB06AB1234")
        self.assertTrue(valid_std)
        self.assertEqual(fmt_std, "STANDARD_RTO")

        norm_bh, valid_bh, fmt_bh = ns["normalize_indian_plate"]("22BH1234AB")
        self.assertEqual(norm_bh, "22BH1234AB")
        self.assertTrue(valid_bh)
        self.assertEqual(fmt_bh, "BH_SERIES")

        # Generic 80-class COCO checkpoint must be rejected
        coco_names = {i: ("person" if i == 0 else f"coco_{i}") for i in range(80)}
        with self.assertRaises(ValueError):
            ns["validate_plate_detector_checkpoint"](SimpleNamespace(names=coco_names))


if __name__ == "__main__":
    unittest.main()
