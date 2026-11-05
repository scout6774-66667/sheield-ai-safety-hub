# AI & Safety Intelligence Architecture

This document provides a technical overview of the AI and analytical intelligence architecture in **SHEield AI**, clearly distinguishing current prototype models from planned production systems.

---

## Intelligence Layer Architecture

```text
Safety Data Sources
     │
     ├──── Historical Incident Reports (`Report` Table)
     ├──── Community Alerts & Hazard Logs
     ├──── Environmental Factors (Simulated Lighting & Time-of-Day)
     ├──── Safe Zone Geofence Densities
     └──── User Verified Travel Logs (`Journey` Table)
     │
     ▼
Risk Analysis & Scoring Engine
     │
     ▼
Composite Safety Index (0 - 100 Scale)
     │
     ▼
Application Outputs:
  ├── Safe Route Selection & Hazard Warnings
  ├── Proactive Check-In Prompts
  └── Vehicle Safety Ratings
```

---

## Classification of AI Capabilities

| Capability              | Current State in Repository                 | Planned Production Architecture                                |
| ----------------------- | ------------------------------------------- | -------------------------------------------------------------- |
| Route Risk Scoring      | Heuristic Prototype (Rule-based evaluation) | Multimodal Graph Neural Network (GNN) on live GIS data         |
| Ride Verification OCR   | Simulated Workflow & Matching Logic         | On-device Google ML Kit Optical Character Recognition          |
| Incident Classification | Category Tagging & Database Storage         | NLP Intent & Urgency Classifier (e.g., BERT / DistilBERT)      |
| Voice Assistant         | Simulated Intent Event Handlers             | On-device Vosk / Whisper wake-word and intent pipeline         |
| Community Aggregation   | Relational PostgreSQL Queries               | Spatial Clustering (DBSCAN) and temporal risk decay algorithms |

---

## Cross References

- [Risk Analysis Engine](risk-analysis.md)
- [Route Scoring Methodology](route-scoring.md)
- [OCR Architecture](ocr.md)
- [Incident Intelligence](incident-intelligence.md)
- [Voice Intelligence](voice-intelligence.md)
