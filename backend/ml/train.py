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
    confusion_matrix
)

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

    # 3. Model Architecture: Calibrated Ensemble of Random Forest and Gradient Boosting
    rf = RandomForestClassifier(
        n_estimators=100,
        max_depth=8,
        min_samples_split=4,
        min_samples_leaf=2,
        class_weight="balanced",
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

    # 4. Stratified 5-Fold Cross-Validation on Training Data
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(rf, X_train, y_train, cv=cv, scoring="f1_weighted")
    logger.info(f"5-Fold Cross Validation F1-Score: Mean = {cv_scores.mean():.4f} (± {cv_scores.std():.4f})")

    # 5. Fit Ensemble on Full Training Split
    ensemble.fit(X_train, y_train)
    rf.fit(X_train, y_train)  # Fitted for direct feature importance extraction

    # 6. Evaluate on Unseen Hold-out Test Data
    y_pred = ensemble.predict(X_test)
    y_prob = ensemble.predict_proba(X_test)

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
        "version": MODEL_VERSION,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "training_samples": len(X_train),
        "test_samples": len(X_test)
    }
    joblib.dump(artifact_payload, MODEL_ARTIFACT_PATH)
    logger.info(f"Model artifact saved to {MODEL_ARTIFACT_PATH}")

    # 9. Save Evaluation Metrics
    metrics_payload = {
        "model_version": MODEL_VERSION,
        "algorithm": "VotingClassifier (RandomForest + GradientBoosting)",
        "trained_at": datetime.now(timezone.utc).isoformat(),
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
        "feature_importances": feature_imp_map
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
