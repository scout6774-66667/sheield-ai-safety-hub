"""
Persistent NDJSON stdio worker for Pipeline A (News Relevance Classifier).
Loads model artifact once at startup, routes all diagnostics to stderr,
and reserves stdout strictly for single-line NDJSON protocol frames.
"""

from __future__ import annotations

import json
import os
import sys
import time
import traceback
from pathlib import Path

CURRENT_DIR = Path(__file__).resolve().parent
if str(CURRENT_DIR) not in sys.path:
    sys.path.insert(0, str(CURRENT_DIR))

MAX_REQUEST_BYTES = int(os.getenv("NEWS_WORKER_MAX_LINE_BYTES", str(256 * 1024)))


def _emit(frame: dict) -> None:
    sys.stdout.write(json.dumps(frame, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def main() -> int:
    t0 = time.perf_counter()
    override_model_path = os.getenv("NEWS_MODEL_PATH_OVERRIDE", "").strip()

    try:
        import joblib
        from predict_classifier import MODEL_PATH, predict

        target_path = Path(override_model_path) if override_model_path else Path(MODEL_PATH)
        if not target_path.exists():
            sys.stderr.write(f"[news_worker] Model artifact not found at: {target_path}\n")
            _emit(
                {
                    "type": "ready",
                    "status": "MODEL_NOT_FOUND",
                    "model_version": None,
                    "load_ms": round((time.perf_counter() - t0) * 1000.0, 2),
                }
            )
            return 2

        artifact = joblib.load(target_path)
        load_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        _emit(
            {
                "type": "ready",
                "status": "READY",
                "model_version": artifact.get("version", "v2.0.0-sklearn-calibrated"),
                "load_ms": load_ms,
            }
        )
    except Exception as exc:
        sys.stderr.write(f"[news_worker] Fatal startup error: {exc}\n{traceback.format_exc()}\n")
        _emit({"type": "ready", "status": "STARTUP_ERROR", "error": str(exc)})
        return 1

    for raw_line in sys.stdin:
        if len(raw_line.encode("utf-8", errors="ignore")) > MAX_REQUEST_BYTES:
            _emit(
                {
                    "type": "error",
                    "request_id": None,
                    "error_code": "REQUEST_TOO_LARGE",
                    "message": f"Request line exceeds {MAX_REQUEST_BYTES} bytes.",
                }
            )
            continue

        line = raw_line.strip()
        if not line:
            continue

        req_id = None
        try:
            frame = json.loads(line)
            if not isinstance(frame, dict):
                raise ValueError("Protocol frame must be a JSON object.")
            req_id = frame.get("request_id")
            msg_type = frame.get("type")

            if msg_type == "ping":
                _emit({"type": "pong", "request_id": req_id})
                continue

            if msg_type != "predict":
                _emit(
                    {
                        "type": "error",
                        "request_id": req_id,
                        "error_code": "UNSUPPORTED_TYPE",
                        "message": f"Unsupported frame type: {msg_type!r}",
                    }
                )
                continue

            payload = frame.get("payload")
            if not isinstance(payload, dict):
                raise ValueError("Predict frame requires an object 'payload'.")

            prediction = predict(payload, artifact)
            _emit(
                {
                    "type": "result",
                    "request_id": req_id,
                    "status": "success",
                    "prediction": prediction,
                }
            )
        except json.JSONDecodeError as exc:
            _emit(
                {
                    "type": "error",
                    "request_id": req_id,
                    "error_code": "INVALID_JSON",
                    "message": str(exc),
                }
            )
        except Exception as exc:
            sys.stderr.write(f"[news_worker] Inference error for {req_id}: {exc}\n")
            _emit(
                {
                    "type": "error",
                    "request_id": req_id,
                    "error_code": "INFERENCE_ERROR",
                    "message": str(exc),
                }
            )

    return 0


if __name__ == "__main__":
    sys.exit(main())
