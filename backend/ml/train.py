"""
SHEield AI - Machine Learning Model Training & Evaluation Pipeline
Trains an ensemble Random Forest & Gradient Boosting Classifier on real datasets,
computes stratified validation metrics, and serializes versioned model artifacts.
"""

import os
import json
import logging
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timezone
from typing import Dict, Any

from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
    precision_recall_curve,
)
from sklearn.utils.class_weight import compute_sample_weight

from dataset_loader import load_and_preprocess_master, FEATURE_COLUMNS, TARGET_COLUMN, BASE_DIR

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("MLTraining")

MODEL_DIR = os.path.join(BASE_DIR, "ml", "models")
MODEL_ARTIFACT_PATH = os.path.join(MODEL_DIR, "safety_risk_model.joblib")
METRICS_PATH = os.path.join(MODEL_DIR, "metrics.json")
FEATURE_IMPORTANCE_PATH = os.path.join(MODEL_DIR, "feature_importance.json")

MODEL_VERSION = "v1.0.0-rf-ensemble"


def train_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    logger.info("Initiating SHEield AI model training pipeline...")

    # 1. Load Preprocessed Datasets
    df, meta_info = load_and_preprocess_master()
    logger.info(f"Loaded master training matrix with {len(df)} samples across {len(FEATURE_COLUMNS)} features.")

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    # Map classes to ensure consistent ordering
    classes = ["Low", "Moderate", "High", "Critical"]

    # 2. Train / Test Split (80/20 Stratified to prevent data leakage and preserve class distribution)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # 3. Cost-Sensitive Ensemble (upweighting Critical recall)
    class_weights_map = {"Low": 1.0, "Moderate": 1.2, "High": 2.0, "Critical": 4.0}
    rf = RandomForestClassifier(
        n_estimators=100,
        max_depth=8,
        min_samples_split=4,
        min_samples_leaf=2,
        class_weight=class_weights_map,
        random_state=42,
        n_jobs=1
    )

    gb = GradientBoostingClassifier(
        n_estimators=80,
        learning_rate=0.08,
        max_depth=4,
        random_state=42
    )

    ensemble = VotingClassifier(
        estimators=[("rf", rf), ("gb", gb)],
        voting="soft"
    )

    # Internal validation split (strictly inside X_train) for Critical threshold calibration
    X_tr_sub, X_val_sub, y_tr_sub, y_val_sub = train_test_split(
        X_train, y_train, test_size=0.2, random_state=42, stratify=y_train
    )
    sw_sub = compute_sample_weight(class_weight=class_weights_map, y=y_tr_sub)
    ensemble.fit(X_tr_sub, y_tr_sub, sample_weight=sw_sub)

    calibrated_thresholds = {}
    val_probs = ensemble.predict_proba(X_val_sub)
    ens_classes = list(ensemble.classes_)
    if "Critical" in ens_classes:
        crit_idx = ens_classes.index("Critical")
        y_val_bin = (y_val_sub == "Critical").astype(int)
        precisions, recalls, thresholds = precision_recall_curve(y_val_bin, val_probs[:, crit_idx])
        best_thresh = 0.5
        best_f2 = -1.0
        for p, r, t in zip(precisions[:-1], recalls[:-1], thresholds):
            if r >= 0.75 and p >= 0.35:
                f2 = (5 * p * r) / (4 * p + r) if (4 * p + r) > 0 else 0.0
                if f2 > best_f2:
                    best_f2 = f2
                    best_thresh = float(t)
        calibrated_thresholds["Critical"] = round(best_thresh, 4)

    # 4. Stratified 5-Fold Cross-Validation on Training Data (evaluating the full ensemble)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(ensemble, X_train, y_train, cv=cv, scoring="f1_weighted")
    logger.info(f"5-Fold Cross Validation F1-Score: Mean = {cv_scores.mean():.4f} (± {cv_scores.std():.4f})")

    # 5. Fit Ensemble on Full Training Split with cost-sensitive sample weights
    full_sw = compute_sample_weight(class_weight=class_weights_map, y=y_train)
    ensemble.fit(X_train, y_train, sample_weight=full_sw)
    rf.fit(X_train, y_train, sample_weight=full_sw)  # Fitted with same weights for feature importance

    # 6. Evaluate on Unseen Hold-out Test Data (applying calibrated Critical threshold to match predict.py)
    y_prob = ensemble.predict_proba(X_test)
    ensemble_classes = list(ensemble.classes_)
    crit_idx = ensemble_classes.index("Critical") if "Critical" in ensemble_classes else None
    crit_thresh = calibrated_thresholds.get("Critical")
    raw_pred = ensemble.predict(X_test)
    if crit_idx is not None and crit_thresh is not None:
        y_pred = np.where(y_prob[:, crit_idx] >= float(crit_thresh), "Critical", raw_pred)
    else:
        y_pred = raw_pred

    acc = float(accuracy_score(y_test, y_pred))
    prec_macro = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
    prec_weighted = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
    rec_macro = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
    rec_weighted = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
    f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
    f1_weighted = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))

    report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
    conf_matrix = confusion_matrix(y_test, y_pred, labels=classes).tolist()

    # 7. Extract Feature Importances from RF Estimator
    importances = rf.feature_importances_
    feature_imp_map = {
        col: float(imp) for col, imp in sorted(zip(FEATURE_COLUMNS, importances), key=lambda x: x[1], reverse=True)
    }

    # 8. Save Model Artifact
    artifact_payload = {
        "model": ensemble,
        "rf_estimator": rf,
        "feature_columns": FEATURE_COLUMNS,
        "classes": list(ensemble.classes_),
        "decision_thresholds": calibrated_thresholds,
        "version": MODEL_VERSION,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "training_samples": len(X_train),
        "test_samples": len(X_test)
    }
    joblib.dump(artifact_payload, MODEL_ARTIFACT_PATH)
    logger.info(f"Model artifact saved to {MODEL_ARTIFACT_PATH}")

    # Check optional real-world holdout dataset (never claim production readiness on synthetic data or < 100 rows)
    real_holdout_path = os.path.join(BASE_DIR, "data", "processed", "real_world_risk_holdout.csv")
    real_holdout_rows = 0
    if os.path.exists(real_holdout_path):
        try:
            real_holdout_rows = len(pd.read_csv(real_holdout_path))
        except Exception:
            real_holdout_rows = 0
    real_world_validated = real_holdout_rows >= 100

    # 9. Save Evaluation Metrics
    metrics_payload = {
        "model_version": MODEL_VERSION,
        "algorithm": "VotingClassifier (RandomForest + GradientBoosting)",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "real_world_validated": real_world_validated,
        "is_production_ready": False,
        "validation_limitation": (
            "Trained and evaluated on synthetic contextual_commute_incidents.csv (Critical class support=8, recall=0.375); "
            "no real-world labeled commute risk holdout dataset exists on disk."
            if not real_world_validated
            else "Evaluated on real_world_risk_holdout.csv."
        ),
        "dataset_statistics": {
            "total_samples": len(df),
            "train_samples": len(X_train),
            "test_samples": len(X_test),
            "feature_count": len(FEATURE_COLUMNS),
            "class_distribution": df[TARGET_COLUMN].value_counts().to_dict()
        },
        "evaluation_metrics": {
            "accuracy": round(acc, 4),
            "precision_macro": round(prec_macro, 4),
            "precision_weighted": round(prec_weighted, 4),
            "recall_macro": round(rec_macro, 4),
            "recall_weighted": round(rec_weighted, 4),
            "f1_macro": round(f1_macro, 4),
            "f1_weighted": round(f1_weighted, 4),
            "cv_f1_mean": round(float(cv_scores.mean()), 4),
            "cv_f1_std": round(float(cv_scores.std()), 4)
        },
        "classification_report": report,
        "confusion_matrix": {
            "classes": classes,
            "matrix": conf_matrix
        },
        "feature_importances": feature_imp_map,
        "decision_thresholds": calibrated_thresholds,
        "training_group_ids": sorted(list(set(df["group_id"].astype(str)))) if "group_id" in df.columns else []
    }

    with open(METRICS_PATH, "w") as f:
        json.dump(metrics_payload, f, indent=2)

    with open(FEATURE_IMPORTANCE_PATH, "w") as f:
        json.dump(feature_imp_map, f, indent=2)

    logger.info(f"Metrics saved to {METRICS_PATH}")
    logger.info(f"Model accuracy: {acc * 100:.2f}%, Weighted F1: {f1_weighted:.4f}")
    return metrics_payload


if __name__ == "__main__":
    train_model()
