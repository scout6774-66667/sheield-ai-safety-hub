# Incident Intelligence & Aggregation

This document details how raw safety incident reports are processed, clustered, and transformed into neighborhood risk intelligence.

---

## Intelligence Processing Flow

```text
Raw Incident Reports Ingested (`Report` Table)
                      │
                      ▼
Deduplication & Clustering (Spatial Distance < 50m, Time Delta < 3 hrs)
                      │
                      ▼
Temporal Risk Decay Function: Risk(t) = Initial_Risk * e^(-λ * t)
                      │
                      ▼
Update Sector Safety Level in GIS Layer
                      │
                      ▼
Trigger Area Alert Broadcasts to Active Users Nearby
```

---

## Moderation & Fraud Mitigation

To prevent false alarm manipulation or harassment through fake incident reports:

1. **User Reputation Weighting**: Reports submitted by accounts with verified phone numbers and higher safety longevity carry higher initial weighting.
2. **Community Corroboration**: Markers are flagged as "Unverified" until verified by at least two nearby community members.
3. **Temporal Decay**: Hazards automatically decay in severity score over 24-48 hours unless corroborated by ongoing reports.

---

## Cross References

- [AI Incident Reporting Feature](../features/incident-reporting.md)
- [Community Safety Feature](../features/community-safety.md)
- [Database Reports Reference](../database/reports.md)
