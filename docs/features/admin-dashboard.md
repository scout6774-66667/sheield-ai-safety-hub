# Admin & Government Dashboard

## Purpose

The Admin & Government Dashboard provides institutional operators, university security officers, and municipal authorities with high-level analytics, incident density heatmaps, and response telemetry.

## User Problem

Campus security teams and civic administrators lack real-time visibility into micro-level safety trends, unlit transit corridors, and active student SOS alerts, impeding rapid emergency dispatch and preventative infrastructure allocation.

## User Flow

```text
Authorized Security Administrator logs into Admin Portal
                           │
                           ▼
View Live Operational Metrics:
  - Active Users Protected
  - Active Journeys in Transit
  - Unresolved SOS Alerts
  - 24-Hour Incident Volume
                           │
                           ▼
Analyze Incident Geographic Heatmaps & Crime Categories
                           │
                           ▼
Coordinate Dispatch / Flag High-Risk Zones for Security Patrols
```

## Current Implementation

- **Status**: Implemented (Analytics Visualizers) / Prototype (Authority Dispatch Integration).
- **Location**: `src/routes/dashboard.tsx` (Charts, metrics cards, safety score widgets powered by Recharts).
- **Functionality**: Renders real-time statistics (e.g., 92% Safety Score, 10K+ Women Protected, active journey breakdowns, and recent incident logs).

## Architecture

```text
System Event Feeds (Reports, Journeys, SOS Logs)
                       │
                       ▼
Aggregation & Statistical Processing
  ├── Time-Series Aggregations (Daily / Weekly Incidents)
  ├── Category Distributions (Harassment, Lighting, Stalking)
  └── Response Time Telemetry
                       │
                       ▼
Recharts Data Visualization Engine
                       │
                       ▼
Admin UI Metric Cards & Interactive Heatmaps
```

## Data Used

- Aggregated counts across `User`, `Journey`, `Report`, and `RideVerification` tables.
- Geospatial coordinate clusters.

## Security Considerations

- Role-Based Access Control (RBAC): Admin views must enforce strict multi-factor authentication (MFA) and administrative role flags.
- Anonymization: Individual user identities must remain masked on aggregate analytical views to protect personal privacy.

## Limitations

- Production integration with police Computer-Aided Dispatch (CAD) systems requires specialized protocol adapters (e.g., APCO / NENA standards).

## Production Implementation

- Fine-grained RBAC roles (`SUPER_ADMIN`, `CAMPUS_SECURITY`, `ANALYST`) in Prisma schema.
- Export pipelines for municipal safety reports (PDF/CSV summaries).

## Future Enhancements

- Predictive resource allocation algorithms suggesting optimal campus escort patrol routes during high-risk hours.

---

## Cross References

- [Web Application Architecture](../architecture/web-architecture.md)
- [Database Schema Reference](../database/schema-overview.md)
- [Community Safety Network](community-safety.md)
