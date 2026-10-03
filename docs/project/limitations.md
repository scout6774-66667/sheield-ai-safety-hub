# Technical Limitations & Constraints

This document provides a transparent overview of current prototype limitations and outlines the engineering requirements for production readiness.

---

## Technical Limitations Analysis

1. **Mapping & Live GIS Integration**: The safe route planner and safe zone finder currently operate on prototype scenario data and rule-based heuristics. Production deployment requires integration with commercial mapping APIs (Mapbox / Google Maps) and municipal GIS crime/lighting layers.
2. **On-Device Optical Recognition (OCR)**: Ride verification workflows demonstrate the syntax validation, scoring, and database audit trail; real-time camera scanning requires integrating Google ML Kit on native Android.
3. **Telecommunications SMS Gateway**: SOS events currently persist directly to PostgreSQL and trigger in-app alerts; broadcasting physical SMS and phone calls to trusted contacts requires integration with a cellular SMS API (Twilio / AWS SNS).
4. **Continuous Background Geolocation**: Background trip deviation monitoring on mobile requires an Android Foreground Service with battery-optimized geofencing.
5. **Speech Recognition Pipeline**: Hands-free voice assistance currently operates on simulated speech trigger states; production requires an on-device Vosk / Whisper wake-word model.

---

## Path from Prototype to Production

These constraints represent natural engineering milestones along the transition from a functional software prototype to an enterprise-grade emergency response platform.

---

## Cross References

- [Development Roadmap](roadmap.md)
- [Implementation Status](implementation-status.md)
- [Production Hardening Checklist](../security/production-hardening.md)
