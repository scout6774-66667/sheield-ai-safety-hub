# Development Roadmap

This document outlines the multi-phase engineering roadmap for evolving **SHEield AI** into a production-ready safety ecosystem.

---

## Roadmap Phases

```text
Phase 1: Foundation (Completed)
  ├── Full-stack TanStack Start web architecture & SSR
  ├── PostgreSQL schema & Prisma ORM integration
  ├── JWT cookie authentication & PBKDF2 password derivation
  ├── Safety Hub Dashboard, Profile management, and Android Compose prototype
  └── Interactive browser-based mobile simulator
        │
        ▼
Phase 2: Live Spatial & Mapping Intelligence
  ├── Mapbox / Google Maps SDK integration for turn-by-turn routing
  ├── Municipal crime and street lighting GIS open-data ingestion
  └── PostGIS spatial indexing for dynamic corridor risk evaluations
        │
        ▼
Phase 3: Telecommunications & Multi-Channel Dispatch
  ├── Twilio / AWS SNS gateway integration for direct emergency SMS
  ├── Encrypted live tracking web links for trusted contacts
  └── Automated voice call emergency escalation
        │
        ▼
Phase 4: Mobile Computer Vision & Sensor Pipelines
  ├── On-device Google ML Kit OCR for real-time license plate detection
  ├── Android Foreground Service for continuous journey GPS tracking
  └── Accelerometer impact and fall detection algorithms
        │
        ▼
Phase 5: Offline Resilience & Mesh Networking
  ├── On-device SQLite / Room database caching with WorkManager sync
  ├── Bluetooth Low Energy (BLE) / Wi-Fi Direct emergency beaconing
  └── Cellular SMS-only fallback mode
        │
        ▼
Phase 6: Municipal & Enterprise Operations
  ├── Role-based access control (RBAC) for campus security administrators
  ├── Computer-Aided Dispatch (CAD) protocol adapters for 911 / 112
  └── Anonymized regional crime heatmap reporting tools
```

---

## Cross References

- [Implementation Status](implementation-status.md)
- [Technical Limitations](limitations.md)
- [System Architecture Overview](../architecture/overview.md)
