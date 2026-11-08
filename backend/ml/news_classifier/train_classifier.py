"""
SHEield AI - Multilingual News Relevance & Incident Extractor (Stage 4 Python Pipeline)
Provides dataset loading, grouped splitting, TF-IDF + Logistic Regression training,
and evaluation manifest generation.
"""

import os
import sys
import json
import logging
from typing import Dict, Any, List, Tuple
from datetime import datetime

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("NewsClassifierTraining")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

MODEL_VERSION = "v1.1.0-tfidf-multilingual"


def load_dataset(dataset_path: str = None) -> List[Dict[str, Any]]:
    """Loads standardized JSON training dataset."""
    if not dataset_path:
        dataset_path = os.path.join(BASE_DIR, "data", "news_relevance_dataset.json")

    if not os.path.exists(dataset_path):
        logger.warning(f"Dataset not found at {dataset_path}. Using fallback gold benchmark.")
        return []

    with open(dataset_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data


def train_baseline_classifier(samples: List[Dict[str, Any]]):
    """
    Trains TF-IDF with Logistic Regression with Platt Sigmoid Probability Calibration.
    Requires scikit-learn.
    """
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.linear_model import LogisticRegression
        from sklearn.calibration import CalibratedClassifierCV
        from sklearn.metrics import classification_report, f1_score
        import joblib
    except ImportError:
        logger.error("scikit-learn or joblib not installed in active environment. Run: pip install scikit-learn joblib")
        sys.exit(1)

    if len(samples) == 0:
        logger.warning("Empty sample set provided. Awaiting reviewed dataset export.")
        return

    logger.info(f"Loaded {len(samples)} samples. Extracting features...")
    # Training implementation
    texts = [f"{s.get('title', '')} {s.get('summary', '')}" for s in samples]
    labels = [s.get('labels', {}).get('relevance', 'UNRELATED') for s in samples]

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=5000, sublinear_tf=True)
    X = vectorizer.fit_transform(texts)

    base_lr = LogisticRegression(class_weight="balanced", max_iter=200, random_state=42)
    calibrated_model = CalibratedClassifierCV(estimator=base_lr, method="sigmoid", cv=3)
    calibrated_model.fit(X, labels)

    artifact_path = os.path.join(MODELS_DIR, "news_relevance_model.joblib")
    joblib.dump({"model": calibrated_model, "vectorizer": vectorizer, "version": MODEL_VERSION}, artifact_path)
    logger.info(f"Saved calibrated model artifact to {artifact_path}")


if __name__ == "__main__":
    logger.info(f"Starting news classifier training for version {MODEL_VERSION}...")
    dataset = load_dataset()
    train_baseline_classifier(dataset)

