# Community Safety Network

## Purpose

The Community Safety Network aggregates crowd-sourced safety intelligence and verified reports to build a live, decentralized safety map that warns users of emergent neighborhood hazards.

## User Problem

Isolated individuals rarely know about localized risks that occurred minutes or hours earlier on a particular block (e.g., street light failures, stalking reports, or sudden gatherings).

## User Flow

```text
Individual Community Reports Submitted
                 │
                 ▼
Verification & Deduplication Pipeline
                 │
                 ▼
Geographic Aggregation & Cluster Risk Scoring
                 │
                 ▼
Broadcast Local Safety Notifications to Nearby Users
                 │
                 ▼
Update Live Community Feed & Risk Map Layer
```

## Current Implementation

- **Status**: Implemented (Data Store) / Prototype (Live Moderation Pipeline).
- **Location**: `src/lib/dashboard.server.ts` (`Report` model queries) and `src/routes/dashboard.tsx`.
- **Functionality**: Serves recent community security alerts (e.g., "Active security report in Salt Lake Sector V", "Suspicious Activity 1.1 km away") with distance and time tags.

## Architecture

```text
Raw Incident Reports
          │
          ▼
Moderation & Trust Filter
  ├── User Trust Score Weighting
  ├── Temporal Decay (Old reports fade in risk weighting)
  └── Spatial Deduplication (Merging nearby identical reports)
          │
          ▼
PostgreSQL Database (`Report` Table)
          │
          ▼
Safety Intelligence Broadcast Engine
```

## Data Used

- `Report` records with location, timestamp, distance, and risk rating.
- User notification preferences (`User.notif_community_updates`).

## Security Considerations

- Malicious Reporting: Prevent bad actors from submitting fraudulent reports to defame specific neighborhoods or businesses.
- Privacy Protection: Scrub personal reporter identities unless explicitly published as verified community guardians.

## Limitations

- Automated moderation and geographic clustering algorithms currently use baseline database sorting heuristics.

## Production Implementation

- Geographic clustering using PostGIS `ST_ClusterDBSCAN` to automatically group related incident markers.
- Community voting / verification mechanics ("Did you experience this hazard too?").

## Future Enhancements

- Designated "Community Guardian" badges for verified volunteers, neighbourhood watch coordinators, and campus safety wardens.

---

## Cross References

- [Incident Reporting](incident-reporting.md)
- [Incident Intelligence](../ai/incident-intelligence.md)
- [Admin Dashboard](admin-dashboard.md)
