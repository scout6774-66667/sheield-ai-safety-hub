"""
Controlled Production Promotion Workflow for Safety Risk Model.
Enforces:
- Minimum real-world holdout support: >= 25 Critical, >= 20 per High/Moderate/Low
- Mandatory governance columns & spatial/event group_id disjointness (no synthetic leakage)
- Stratified 1,000-iteration bootstrap 95% confidence intervals (fixed seed=42)
- Both point estimate AND lower 95% CI bound must meet Critical recall >= 0.70 and Macro F1 >= 0.75
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import f1_score, recall_score

REPO_ROOT = Path(__file__).resolve().parent.parent
REGISTRY_PATH = REPO_ROOT / "backend" / "ml" / "models" / "model_registry.json"
METRICS_PATH = REPO_ROOT / "backend" / "ml" / "models" / "metrics.json"

MIN_CRITICAL_SUPPORT = 25
MIN_OTHER_CLASS_SUPPORT = 20
REQUIRED_CRITICAL_RECALL = 0.70
REQUIRED_MACRO_F1 = 0.75
REQUIRED_GOVERNANCE_COLS = {
    "observation_id",
    "group_id",
    "evidence_source",
    "review_status",
    "reviewer_id",
}
REQUIRED_CLASSES = ("Critical", "High", "Moderate", "Low")


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def stratified_bootstrap_ci(
    y_true: List[str],
    y_pred: List[str],
    n_iterations: int = 1000,
    seed: int = 42,
) -> Dict[str, Any]:
    rng = np.random.default_rng(seed)
    y_t = np.array(y_true)
    y_p = np.array(y_pred)

    class_indices = {cls: np.where(y_t == cls)[0] for cls in np.unique(y_t)}
    crit_recalls: List[float] = []
    macro_f1s: List[float] = []

    for _ in range(n_iterations):
        sampled_idx = np.concatenate(
            [rng.choice(idxs, size=len(idxs), replace=True) for idxs in class_indices.values()]
        )
        yt_s = y_t[sampled_idx]
        yp_s = y_p[sampled_idx]
        crit_recalls.append(
            float(recall_score(yt_s, yp_s, labels=["Critical"], average="macro", zero_division=0))
        )
        macro_f1s.append(float(f1_score(yt_s, yp_s, average="macro", zero_division=0)))

    return {
        "iterations": n_iterations,
        "seed": seed,
        "critical_recall_ci_95": [
            round(float(np.percentile(crit_recalls, 2.5)), 4),
            round(float(np.percentile(crit_recalls, 97.5)), 4),
        ],
        "macro_f1_ci_95": [
            round(float(np.percentile(macro_f1s, 2.5)), 4),
            round(float(np.percentile(macro_f1s, 97.5)), 4),
        ],
    }


def evaluate_holdout_dataframe(
    df: pd.DataFrame,
    model: Any,
    feature_cols: List[str],
    training_group_ids: set[str] | None = None,
    critical_threshold: float | None = None,
) -> Tuple[bool, Dict[str, Any]]:
    missing_gov = sorted(REQUIRED_GOVERNANCE_COLS - set(df.columns))
    missing_feat = sorted(c for c in feature_cols if c not in df.columns)
    if missing_gov or missing_feat or "risk_category" not in df.columns:
        return False, {
            "status": "INVALID_HOLDOUT_SCHEMA",
            "missing_governance_columns": missing_gov,
            "missing_feature_columns": missing_feat,
            "missing_target": "risk_category" not in df.columns,
        }

    # Reject synthetic or rule-engine rows
    bad_sources = df["evidence_source"].astype(str).str.lower().str.contains("synthetic|rule_based|generated")
    if bool(bad_sources.any()):
        return False, {
            "status": "REJECTED_SYNTHETIC_LEAKAGE",
            "invalid_rows": int(bad_sources.sum()),
        }

    # Spatial/event group_id disjointness check
    holdout_groups = set(df["group_id"].astype(str).str.strip())
    if training_group_ids and (holdout_groups & training_group_ids):
        return False, {
            "status": "SPATIAL_EVENT_LEAKAGE",
            "overlapping_group_count": len(holdout_groups & training_group_ids),
        }

    # Support floor checks
    counts = df["risk_category"].astype(str).value_counts().to_dict()
    under_support = {}
    for cls in REQUIRED_CLASSES:
        req = MIN_CRITICAL_SUPPORT if cls == "Critical" else MIN_OTHER_CLASS_SUPPORT
        if counts.get(cls, 0) < req:
            under_support[cls] = {"observed": int(counts.get(cls, 0)), "required": req}
    if under_support:
        return False, {
            "status": "INSUFFICIENT_CLASS_SUPPORT",
            "underrepresented_classes": under_support,
        }

    X_hold = df[feature_cols]
    y_true = df["risk_category"].astype(str).tolist()

    if critical_threshold is not None and hasattr(model, "predict_proba"):
        probs = model.predict_proba(X_hold)
        classes = list(model.classes_)
        crit_idx = classes.index("Critical") if "Critical" in classes else -1
        y_pred = []
        for row_p in probs:
            if crit_idx != -1 and float(row_p[crit_idx]) >= critical_threshold:
                y_pred.append("Critical")
            else:
                y_pred.append(str(classes[int(np.argmax(row_p))]))
    else:
        y_pred = [str(p) for p in model.predict(X_hold)]

    macro_f1 = float(f1_score(y_true, y_pred, average="macro", zero_division=0))
    crit_recall = float(recall_score(y_true, y_pred, labels=["Critical"], average="macro", zero_division=0))
    ci = stratified_bootstrap_ci(y_true, y_pred, n_iterations=1000, seed=42)

    crit_lo = ci["critical_recall_ci_95"][0]
    f1_lo = ci["macro_f1_ci_95"][0]

    point_pass = crit_recall >= REQUIRED_CRITICAL_RECALL and macro_f1 >= REQUIRED_MACRO_F1
    ci_pass = crit_lo >= REQUIRED_CRITICAL_RECALL and f1_lo >= REQUIRED_MACRO_F1

    if not point_pass:
        status = "PROMOTION_REJECTED_BELOW_THRESHOLD"
    elif not ci_pass:
        status = "LOW_STATISTICAL_POWER"
    else:
        status = "ELIGIBLE_FOR_PROMOTION"

    return (point_pass and ci_pass), {
        "status": status,
        "support_by_class": {k: int(v) for k, v in counts.items()},
        "critical_recall": round(crit_recall, 4),
        "macro_f1": round(macro_f1, 4),
        **ci,
        "thresholds": {
            "critical_recall": REQUIRED_CRITICAL_RECALL,
            "macro_f1": REQUIRED_MACRO_F1,
        },
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Promote Safety Risk Model to PRODUCTION_APPROVED")
    parser.add_argument(
        "--holdout-csv",
        type=Path,
        default=REPO_ROOT / "backend" / "data" / "processed" / "real_world_risk_holdout.csv",
    )
    parser.add_argument("--reviewer", type=str, required=True)
    parser.add_argument("--approver", type=str, required=True)
    args = parser.parse_args()

    if not args.holdout_csv.exists():
        print(f"[BLOCKED] Real-world holdout CSV not found: {args.holdout_csv}", file=sys.stderr)
        return 2

    if not REGISTRY_PATH.exists():
        print(f"[ERROR] Registry not found: {REGISTRY_PATH}", file=sys.stderr)
        return 2

    reg = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    entry = reg["models"]["safety_risk_ensemble"]
    artifact_path = REPO_ROOT / entry["artifact_path"]
    if not artifact_path.exists():
        print(f"[ERROR] Artifact missing: {artifact_path}", file=sys.stderr)
        return 2

    if sha256_file(artifact_path) != entry.get("artifact_sha256"):
        print("[ERROR] Artifact SHA-256 mismatch against model_registry.json.", file=sys.stderr)
        return 2

    bundle = joblib.load(artifact_path)
    df = pd.read_csv(args.holdout_csv)

    training_groups: set[str] = set()
    if METRICS_PATH.exists():
        m = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
        training_groups = set(m.get("training_group_ids") or [])

    crit_thresh = (bundle.get("decision_thresholds") or {}).get("Critical")
    passed, report = evaluate_holdout_dataframe(
        df,
        bundle["model"],
        bundle["feature_columns"],
        training_group_ids=training_groups,
        critical_threshold=crit_thresh,
    )

    if not passed:
        print(json.dumps(report, indent=2), file=sys.stderr)
        return 2

    entry["real_world_validated"] = True
    entry["holdout_dataset_sha256"] = sha256_file(args.holdout_csv)
    entry["evaluation_report_sha256"] = sha256_file(METRICS_PATH) if METRICS_PATH.exists() else None
    entry["bootstrap_evaluation"] = report
    entry["reviewer_identity"] = args.reviewer
    entry["approval_identity"] = args.approver
    entry["approval_timestamp"] = datetime.now(timezone.utc).isoformat()
    entry["lifecycle_state"] = "PRODUCTION_APPROVED"

    REGISTRY_PATH.write_text(json.dumps(reg, indent=2), encoding="utf-8")
    print(json.dumps({"status": "PRODUCTION_APPROVED", **report}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
