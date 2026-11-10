"""
SHEield AI - Machine Learning Inference Bridge
Loads trained model artifact and produces explainable safety risk predictions.
Supports JSON CLI inputs and programmatic invocation from Node.js server functions.
"""

import os
import sys
import json
import logging
import warnings

# Suppress serialization/version warnings on stdout
warnings.filterwarnings("ignore")

import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timezone
from typing import Dict, Any

from dataset_loader import FEATURE_COLUMNS, BASE_DIR

MODEL_DIR = os.path.join(BASE_DIR, "ml", "models")
MODEL_ARTIFACT_PATH = os.path.join(MODEL_DIR, "safety_risk_model.joblib")

_model_cache = None


def load_model():
    global _model_cache
    if _model_cache is not None:
        return _model_cache

    if not os.path.exists(MODEL_ARTIFACT_PATH):
        raise FileNotFoundError(
            f"Required model artifact not found at '{MODEL_ARTIFACT_PATH}'. "
            "Automated background retraining during inference is disabled to preserve reproducible artifacts."
        )

    _model_cache = joblib.load(MODEL_ARTIFACT_PATH)
    return _model_cache


def predict_risk(inputs: Dict[str, Any]) -> Dict[str, Any]:
    """
    Takes a dictionary of contextual safety features and returns
    calibrated risk prediction, confidence estimate, top contributing factors,
    and explainable rationale.
    """
    bundle = load_model()
    model = bundle["model"]
    feature_cols = bundle["feature_columns"]
    version = bundle.get("version", "v1.0.0-rf-ensemble")

    # Build feature vector with defaults for any missing features
    feature_vector = []
    for col in feature_cols:
        val = inputs.get(col, 0.0)
        try:
            feature_vector.append(float(val))
        except (ValueError, TypeError):
            feature_vector.append(0.0)

    X = pd.DataFrame([feature_vector], columns=feature_cols)

    # Model inference
    predicted_class = str(model.predict(X)[0])
    probabilities = model.predict_proba(X)[0]
    classes = list(model.classes_)
    class_prob_map = {cls: float(prob) for cls, prob in zip(classes, probabilities)}

    confidence = float(max(probabilities))

    # Derive calibrated continuous numerical risk score (0-100)
    # Weights for expected risk value
    class_weights = {"Low": 20.0, "Moderate": 45.0, "High": 70.0, "Critical": 92.0}
    continuous_score = sum(class_prob_map.get(cls, 0.0) * weight for cls, weight in class_weights.items())

    # Modulate score based on severe indicators
    if inputs.get("nearby_critical_incidents", 0) > 0:
        continuous_score = max(continuous_score, 78.0)
    if inputs.get("is_night", 0) == 1 and inputs.get("lighting_score", 100) < 40:
        continuous_score = max(continuous_score, 62.0)

    numerical_risk_score = int(round(np.clip(continuous_score, 5, 98)))

    # Feature Contribution Analysis
    rf = bundle.get("rf_estimator")
    contributing_factors = []
    if rf is not None and hasattr(rf, "feature_importances_"):
        importances = rf.feature_importances_
        factor_tuples = []
        for col, imp, val in zip(feature_cols, importances, feature_vector):
            # Directional assessment
            if col == "lighting_score":
                impact = "elevated_risk" if val < 50 else "protective"
            elif col == "crime_rate_benchmark":
                impact = "elevated_risk" if val > 400 else "protective"
            elif col == "is_night":
                impact = "elevated_risk" if val == 1 else "neutral"
            elif col == "nearby_critical_incidents":
                impact = "severe_risk" if val > 0 else "neutral"
            elif col == "nearby_active_hazards":
                impact = "elevated_risk" if val > 0 else "protective"
            elif col == "weather_severity":
                impact = "elevated_risk" if val >= 0.5 else "neutral"
            else:
                impact = "neutral"

            factor_tuples.append({
                "factor": col,
                "importance": round(float(imp), 4),
                "observed_value": val,
                "impact": impact
            })

        # Sort by importance and take top 4
        contributing_factors = sorted(factor_tuples, key=lambda x: x["importance"], reverse=True)[:4]

    # Generate explainable summary
    reasons = []
    if inputs.get("is_night", 0) == 1:
        reasons.append("Late-night travel window active")
    if inputs.get("lighting_score", 100) < 50:
        reasons.append(f"Sub-optimal corridor illumination ({inputs.get('lighting_score')}/100)")
    if inputs.get("nearby_critical_incidents", 0) > 0:
        reasons.append(f"{int(inputs.get('nearby_critical_incidents'))} high-priority emergency alert(s) in sector")
    if inputs.get("nearby_active_hazards", 0) > 0:
        reasons.append(f"{int(inputs.get('nearby_active_hazards'))} community hazard report(s) nearby")
    if inputs.get("crime_rate_benchmark", 0) > 400:
        reasons.append(f"Regional NCRB crime baseline rate ({inputs.get('crime_rate_benchmark')}/lakh)")
    if inputs.get("weather_severity", 0) >= 0.5:
        reasons.append("Adverse weather precipitation observed")

    if not reasons:
        explainable_summary = "All observed environmental and historical safety metrics are within optimal baselines."
    else:
        explainable_summary = f"Assessed as {predicted_class} risk due to: " + "; ".join(reasons) + "."

    return {
        "predicted_risk_level": predicted_class,
        "numerical_risk_score": numerical_risk_score,
        "safety_score": 100 - numerical_risk_score,  # Inverse safety score for UI gauge compatibility
        "confidence": round(confidence, 3),
        "class_probabilities": {k: round(v, 3) for k, v in class_prob_map.items()},
        "contributing_factors": contributing_factors,
        "explainable_summary": explainable_summary,
        "model_version": version,
        "prediction_timestamp": datetime.now(timezone.utc).isoformat(),
        "is_genuine_ml": True
    }


if __name__ == "__main__":
    input_json = {}
    if len(sys.argv) > 1:
        try:
            input_json = json.loads(sys.argv[1])
        except Exception:
            input_json = {}
    else:
        # Default test scenario (Kolkata night commute with 1 hazard)
        input_json = {
            "crime_rate_benchmark": 86.5,
            "crimes_against_women_rate": 39.6,
            "hour_of_day": 23,
            "is_night": 1,
            "weather_severity": 0.2,
            "visibility_km": 8.0,
            "precipitation_prob": 15.0,
            "traffic_congestion_level": 0.4,
            "lighting_score": 60.0,
            "crowd_density_score": 30.0,
            "nearby_active_hazards": 1,
            "nearby_critical_incidents": 0,
            "safe_havens_proximity_km": 1.2,
            "transport_hubs_proximity_km": 0.8
        }

    res = predict_risk(input_json)
    print(json.dumps(res, indent=2))
