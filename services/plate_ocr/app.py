"""
FastAPI Microservice for Isolated Pipeline B (YOLO11n Plate Detection + PaddleOCR).
- Separate /health (liveness) and /ready (weights + SHA-256 + YOLO + PaddleOCR)
- Constant-time API key authentication (mandatory in production)
- Pre-buffer Content-Length payload limit, rate limiting, and bounded concurrency
"""

from __future__ import annotations

import asyncio
import hmac
import os
import time
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from concurrent.futures.process import BrokenProcessPool
from typing import Dict, List, Optional

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from config import get_plate_ocr_config
from pipeline import get_detector, get_ocr, get_weights_sha256, predict_plates

cfg = get_plate_ocr_config()
ENV_MODE = os.getenv("PLATE_OCR_ENV", os.getenv("NODE_ENV", "development")).strip().lower()
API_KEY = os.getenv("PLATE_OCR_API_KEY", "").strip()
EXPECTED_SHA256 = os.getenv("YOLO_WEIGHTS_SHA256", "").strip().lower()
MAX_PAYLOAD_CHARS = int(os.getenv("PLATE_OCR_MAX_PAYLOAD_BYTES", str(10 * 1024 * 1024)))
MAX_CONCURRENCY = int(os.getenv("PLATE_OCR_MAX_CONCURRENCY", "2"))
INFERENCE_TIMEOUT_SEC = float(os.getenv("PLATE_OCR_TIMEOUT_SEC", "15.0"))
RATE_LIMIT_MAX = int(os.getenv("PLATE_OCR_RATE_LIMIT_MAX", "30"))
RATE_LIMIT_WINDOW_SEC = 60.0

if ENV_MODE == "production" and not API_KEY:
    raise RuntimeError("PLATE_OCR_API_KEY is mandatory when PLATE_OCR_ENV=production.")

_INFERENCE_SEM = asyncio.Semaphore(MAX_CONCURRENCY)
_RATE_BUCKETS: Dict[str, List[float]] = defaultdict(list)
_EXECUTOR: Optional[ProcessPoolExecutor] = None

app = FastAPI(title="SHEield AI Plate Detection & OCR Service", version="1.2.0")


class PredictRequest(BaseModel):
    image: str = Field(..., min_length=16, max_length=MAX_PAYLOAD_CHARS)


@app.middleware("http")
async def reject_oversized_content_length(request: Request, call_next):
    cl = request.headers.get("content-length")
    if cl and cl.isdigit() and int(cl) > MAX_PAYLOAD_CHARS + 1024:
        return JSONResponse(
            status_code=413,
            content={"error": "PAYLOAD_TOO_LARGE", "message": f"Content-Length exceeds {MAX_PAYLOAD_CHARS} bytes."},
        )
    # Also guard chunked transfer-encoded bodies without Content-Length
    if request.method in ("POST", "PUT") and not cl:
        total = 0
        chunks: List[bytes] = []
        async for chunk in request.stream():
            total += len(chunk)
            if total > MAX_PAYLOAD_CHARS + 1024:
                return JSONResponse(
                    status_code=413,
                    content={"error": "PAYLOAD_TOO_LARGE", "message": f"Request body exceeds {MAX_PAYLOAD_CHARS} bytes."},
                )
            chunks.append(chunk)
        body = b"".join(chunks)
        request._body = body
    return await call_next(request)


def _get_executor() -> ProcessPoolExecutor:
    global _EXECUTOR
    if _EXECUTOR is None:
        _EXECUTOR = ProcessPoolExecutor(max_workers=MAX_CONCURRENCY)
    return _EXECUTOR


def _verify_auth(authorization: Optional[str], x_api_key: Optional[str]) -> None:
    if not API_KEY:
        return
    bearer = ""
    if authorization and authorization.lower().startswith("bearer "):
        bearer = authorization[7:].strip()
    provided = (x_api_key.strip() if x_api_key else bearer) or ""
    if not provided or not hmac.compare_digest(provided.encode("utf-8"), API_KEY.encode("utf-8")):
        raise HTTPException(
            status_code=401,
            detail={"error": "UNAUTHORIZED", "message": "Invalid or missing PLATE_OCR_API_KEY."},
        )


def _check_rate_limit(client_ip: str) -> None:
    now = time.time()
    cutoff = now - RATE_LIMIT_WINDOW_SEC
    bucket = [ts for ts in _RATE_BUCKETS[client_ip] if ts > cutoff]
    if len(bucket) >= RATE_LIMIT_MAX:
        _RATE_BUCKETS[client_ip] = bucket
        raise HTTPException(
            status_code=429,
            detail={"error": "RATE_LIMIT_EXCEEDED", "message": "Too many requests; retry later."},
        )
    bucket.append(now)
    _RATE_BUCKETS[client_ip] = bucket


@app.get("/health")
def health() -> dict:
    """Process liveness probe only."""
    return {"service_status": "UP", "status": "ALIVE", "version": "1.2.0"}


@app.get("/ready")
def ready() -> JSONResponse:
    """Deep readiness probe: weights, SHA-256, YOLO init, and PaddleOCR init."""
    weights_available = cfg.yolo_weights_path.exists()
    actual_sha256 = get_weights_sha256(cfg.yolo_weights_path)
    checksum_verified = True
    errors: List[str] = []

    if not weights_available:
        errors.append(f"Missing YOLO weights at {cfg.yolo_weights_path}")
        checksum_verified = False
    elif EXPECTED_SHA256 and (actual_sha256 or "").lower() != EXPECTED_SHA256:
        errors.append("YOLO weights SHA-256 mismatch against YOLO_WEIGHTS_SHA256.")
        checksum_verified = False

    yolo_loaded = False
    ocr_loaded = False
    if weights_available and checksum_verified:
        try:
            get_detector(cfg.yolo_weights_path)
            yolo_loaded = True
        except Exception as exc:
            errors.append(f"YOLO init failed: {exc}")

    try:
        get_ocr()
        ocr_loaded = True
    except Exception as exc:
        errors.append(f"PaddleOCR init failed: {exc}")

    if yolo_loaded and ocr_loaded and checksum_verified:
        status = "READY"
        http_code = 200
    elif not weights_available:
        status = "DEGRADED_MISSING_WEIGHTS"
        http_code = 503
    elif not checksum_verified:
        status = "DEGRADED_CHECKSUM_MISMATCH"
        http_code = 503
    else:
        status = "DEGRADED_MODEL_LOAD_FAILED"
        http_code = 503

    return JSONResponse(
        status_code=http_code,
        content={
            "service_status": "UP",
            "status": status,
            "auth_enabled": bool(API_KEY),
            "max_concurrency": MAX_CONCURRENCY,
            "weights_available": weights_available,
            "checksum_verified": checksum_verified,
            "yolo_weights_sha256": actual_sha256,
            "yolo_loaded": yolo_loaded,
            "ocr_loaded": ocr_loaded,
            "errors": errors,
        },
    )


@app.post("/predict")
async def predict(
    req: PredictRequest,
    request: Request,
    authorization: Optional[str] = Header(default=None),
    x_api_key: Optional[str] = Header(default=None),
) -> dict:
    _verify_auth(authorization, x_api_key)
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    if not cfg.yolo_weights_path.exists():
        raise HTTPException(
            status_code=503,
            detail={
                "error": "DEGRADED_MISSING_WEIGHTS",
                "message": f"YOLO weights not found at {cfg.yolo_weights_path}",
            },
        )

    if _INFERENCE_SEM.locked():
        raise HTTPException(
            status_code=429,
            detail={"error": "CONCURRENCY_LIMIT", "message": "Plate OCR worker busy; retry shortly."},
        )

    async with _INFERENCE_SEM:
        loop = asyncio.get_running_loop()
        try:
            return await asyncio.wait_for(
                loop.run_in_executor(_get_executor(), predict_plates, req.image),
                timeout=INFERENCE_TIMEOUT_SEC,
            )
        except BrokenProcessPool as exc:
            global _EXECUTOR
            _EXECUTOR = None
            raise HTTPException(
                status_code=503,
                detail={"error": "WORKER_POOL_CRASHED", "message": "Inference worker crashed and pool was reset."},
            ) from exc
        except asyncio.TimeoutError as exc:
            raise HTTPException(
                status_code=504,
                detail={"error": "INFERENCE_TIMEOUT", "message": f"Exceeded {INFERENCE_TIMEOUT_SEC}s limit."},
            ) from exc
        except ValueError as exc:
            raise HTTPException(
                status_code=400,
                detail={"error": "INVALID_IMAGE_INPUT", "message": str(exc)},
            ) from exc
        except Exception as exc:
            raise HTTPException(
                status_code=500,
                detail={"error": "INFERENCE_FAILED", "message": str(exc)},
            ) from exc
