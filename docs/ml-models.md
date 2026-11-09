# SHEield AI - Machine Learning Models & Artifact Distribution

## 1. News Relevance & Incident Classifier

- **Model Architecture**: Multilingual Rule-Based Heuristic Classifier (en, hi, bn) with uncalibrated heuristic scoring (0 - 1).
- **Current Version**: `v1.1.0-multilingual-rules`
- **Abstention Policy**: Requires score $\ge 0.58$ and at least one detected incident category. Truncated texts (<40 chars) automatically trigger `INSUFFICIENT_INFO`.
- **Training Pipeline**: `backend/ml/news_classifier/train_classifier.py` provides group-aware splitting by `incidentEntityId` and train-only vectorizer fitting.
- **Production ML Transition**: When at least 50 administrator-reviewed incidents are verified, scikit-learn Logistic Regression with Platt Sigmoid Calibration can be generated.

## 2. Safety Risk Assessment Model

- **Artifact**: `backend/ml/models/safety_risk_model.joblib`
- **Inference Script**: `backend/ml/predict.py`
- **Fallback**: Calibrated statistical regression fallback (`src/lib/ml-service.server.ts`) operates autonomously when Python runtime is unavailable in edge or minimal container environments.
- **Model Distribution Strategy**:
  - Small tabular and linear model weights ($<20$ MB) can be distributed with build releases or pulled from Cloud Storage / S3 at deployment startup.
  - Large binary weights ($>50$ MB) must be loaded from external object storage (`gs://sheield-ai-models/`) rather than committed to source control.
