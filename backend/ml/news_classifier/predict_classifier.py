"""
SHEield AI - Genuine ML News Classifier Inference Endpoint (Stage 4)
Loads trained scikit-learn artifact (news_relevance_model.joblib), executes inference,
and returns validated JSON predictions for relevance and incident categories.
"""

import os
import sys
import json
import time
import warnings

# Suppress serialization/version warnings on stdout
warnings.filterwarnings("ignore")

CURRENT_FILE = os.path.abspath(__file__)
NEWS_CLASSIFIER_DIR = os.path.dirname(CURRENT_FILE)
ML_DIR = os.path.dirname(NEWS_CLASSIFIER_DIR)
if ML_DIR not in sys.path:
    sys.path.insert(0, ML_DIR)

from config import get_ml_config

_ML_CONFIG = get_ml_config()
MODELS_DIR = str(_ML_CONFIG.models_dir)
MODEL_PATH = str(_ML_CONFIG.news_model_path)

MAX_TEXT_LENGTH = _ML_CONFIG.news_max_text_length
ABSTENTION_THRESHOLD = _ML_CONFIG.news_abstention_threshold


def load_model():
    if not os.path.exists(MODEL_PATH):
        return None
    try:
        import joblib
        return joblib.load(MODEL_PATH)
    except Exception as e:
        sys.stderr.write(f"Error loading model artifact: {e}\n")
        return None


def predict(input_data: dict, artifact: dict) -> dict:
    t0 = time.perf_counter()
    title = str(input_data.get("title", ""))[:MAX_TEXT_LENGTH]
    summary = str(input_data.get("summary", ""))[:MAX_TEXT_LENGTH]
    content = str(input_data.get("content", ""))[:MAX_TEXT_LENGTH]

    combined_text = f"{title}\n{summary}\n{content}".strip()

    # Guard: Text length
    if len(combined_text) < _ML_CONFIG.news_min_text_length:
        return {
            "primaryLabel": "INSUFFICIENT_INFO",
            "classProbabilities": {
                "RELEVANT_INCIDENT": 0.05,
                "HISTORICAL_CASE": 0.05,
                "POLICY_LEGAL": 0.05,
                "GENERAL_ADVICE": 0.05,
                "STATISTICS_REPORT": 0.05,
                "UNRELATED": 0.05,
                "INSUFFICIENT_INFO": 0.70,
            },
            "predictedCategories": [],
            "calibratedConfidence": 0.70,
            "isAbstained": True,
            "abstentionReason": "Article text length is insufficient for reliable machine learning classification",
            "modelVersion": artifact.get("version", "v2.0.0-sklearn-calibrated"),
            "inferenceLatencyMs": round((time.perf_counter() - t0) * 1000, 2),
            "is_genuine_ml": False,
            "inferenceTimestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }

    vectorizer = artifact["vectorizer"]
    model = artifact["model"]
    category_model = artifact.get("category_model")
    category_classes = artifact.get("category_classes", [])
    version = artifact.get("version", "v2.0.0-sklearn-calibrated")

    # Feature transformation
    X = vectorizer.transform([combined_text])

    # 1. Relevance prediction & probabilities
    pred_label = str(model.predict(X)[0])
    class_probs = {}

    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(X)[0]
        classes = getattr(model, "classes_", [])
        for c, p in zip(classes, probs):
            class_probs[str(c)] = round(float(p), 4)
    else:
        # Fallback if uncalibrated decision function
        class_probs[pred_label] = 1.0

    # Margin-aware confidence calibration across 7 discrete classes
    sorted_probs = sorted(class_probs.values(), reverse=True)
    top_p = sorted_probs[0] if sorted_probs else 0.5
    second_p = sorted_probs[1] if len(sorted_probs) > 1 else 0.0
    margin = top_p - second_p

    # For 7 classes (base prior 1/7 = 0.143):
    # Confidence scales with top probability plus discrimination margin over runner-up class
    calibrated_conf = round(float(min(0.95, top_p + (margin * 0.8))), 3)
    is_abstained = bool(top_p < 0.25 or margin < 0.08 or calibrated_conf < ABSTENTION_THRESHOLD)
    abstention_reason = (
        f"Calibrated prediction confidence ({calibrated_conf:.2f}) falls below abstention threshold ({ABSTENTION_THRESHOLD})"
        if is_abstained
        else None
    )

    # 2. Multi-label category prediction
    predicted_cats = []
    if category_model is not None and category_classes:
        try:
            if hasattr(category_model, "predict_proba"):
                cat_probs = category_model.predict_proba(X)[0]
                for cat_name, prob in zip(category_classes, cat_probs):
                    p_val = float(prob)
                    if p_val >= 0.25:
                        predicted_cats.append({"category": cat_name, "probability": round(p_val, 3)})
            else:
                cat_preds = category_model.predict(X)[0]
                for cat_name, pred_val in zip(category_classes, cat_preds):
                    if pred_val == 1:
                        predicted_cats.append({"category": cat_name, "probability": 0.85})
        except Exception:
            pass

    predicted_cats.sort(key=lambda x: x["probability"], reverse=True)

    latency_ms = round((time.perf_counter() - t0) * 1000, 2)

    return {
        "primaryLabel": pred_label,
        "classProbabilities": class_probs,
        "predictedCategories": predicted_cats,
        "calibratedConfidence": round(calibrated_conf, 3),
        "isAbstained": is_abstained,
        "abstentionReason": abstention_reason,
        "modelVersion": version,
        "inferenceLatencyMs": latency_ms,
        "is_genuine_ml": True,
        "inferenceTimestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }


def main():
    if len(sys.argv) > 1:
        raw_input = sys.argv[1]
    else:
        raw_input = sys.stdin.read()

    try:
        data = json.loads(raw_input)
    except Exception as e:
        sys.stderr.write(f"Invalid JSON input: {e}\n")
        print(json.dumps({"error": "INVALID_JSON_INPUT", "message": str(e)}))
        sys.exit(1)

    artifact = load_model()
    if artifact is None:
        sys.stderr.write("Model artifact not found at: " + MODEL_PATH + "\n")
        print(json.dumps({"error": "MODEL_NOT_FOUND", "message": f"Artifact not found at {MODEL_PATH}"}))
        sys.exit(2)

    result = predict(data, artifact)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
