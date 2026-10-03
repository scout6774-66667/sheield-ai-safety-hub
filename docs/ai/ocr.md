# Optical Character Recognition (OCR) Architecture

This document details the optical character recognition pipeline designed for vehicle license plate scanning in **SHEield AI**.

---

## Computer Vision Pipeline

```text
Camera Preview Frame Capture
            │
            ▼
Image Preprocessing (Grayscale Conversion, Contrast Enhancement)
            │
            ▼
License Plate Bounding Box Detection (Object Localization)
            │
            ▼
Character Segmentation & Text Recognition (OCR Engine)
            │
            ▼
Text Normalization (Regex Filtering: e.g. ^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$)
            │
            ▼
Cross-Check with Booking Details & Calculate Safety Rating
```

---

## Implementation Status

- **Current Prototype**: The application uses interactive manual entry and simulated plate scanning workflows to test verification status checks and database audit logging (`src/lib/dashboard.server.ts`).
- **Production Target**: On-device integration with Google ML Kit Text Recognition (`com.google.android.gms:play-services-mlkit-text-recognition`) for real-time camera stream parsing at 30 FPS without cloud latency.

---

## Cross References

- [Ride Verification Feature](../features/ride-verification.md)
- [Ride Verification API Reference](../api/ride-verification.md)
- [Database Ride Verification Reference](../database/ride-verification.md)
