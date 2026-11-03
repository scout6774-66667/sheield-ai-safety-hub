# AI Safe Route Planner

## Purpose

The AI Safe Route Planner evaluates transit routes based on dynamic safety criteria rather than solely calculating the shortest physical distance or estimated travel time.

## User Problem

Standard commercial navigation applications optimize for speed and traffic conditions. When walking or commuting after dark, women often encounter routes with poor street lighting, deserted alleys, or documented crime hotspots. Users lack tools that prioritize personal safety in route recommendations.

## User Flow

```text
User enters Origin & Destination
               │
               ▼
Retrieve Route Candidates (Polyline Alternatives)
               │
               ▼
Evaluate Environmental & Historical Risk Factors
               │
               ▼
Compute Composite Safety Score for Each Path
               │
               ▼
Display Ranked Routes with Hazard Warnings & Safe Zone Waypoints
               │
               ▼
User selects Preferred Safe Route and starts Journey
```

## Current Implementation

- **Status**: Prototype / Demonstration.
- **Location**: `src/components/landing/Sections.tsx`, `src/routes/mobile.tsx`, and `mobile-android/app/src/main/java/com/sheield/ai/ui/screens/Screens.kt`.
- **Functionality**: Provides interactive route cards comparing time vs. safety score (e.g., "Main Street Route - 96% Safe" vs. "Shortcut Alley - 64% Safe") with risk indicators.

## Architecture

```text
Destination Input
       │
       ▼
Routing Engine (Candidate Polylines)
       │
       ▼
Risk Analysis Engine
  ├── Historical Crime / Incident Density
  ├── Street Lighting Indices
  ├── Safe Zone Proximity (Police / Hospitals)
  └── Crowd / Foot-Traffic Heuristics
       │
       ▼
Safety Score Normalization & Path Selection
```

## Data Used

- Origin and destination coordinates.
- Community safety report frequencies (`Report` model).
- Simulated street illumination and safe zone waypoints.

## Security Considerations

- Route queries must remain confidential to prevent location tracking by unauthorized third parties.
- Telemetry data must be discarded after trip completion unless explicitly saved to user journey history.

## Limitations

- The current implementation uses static demonstration route scenarios rather than live GIS and commercial turn-by-turn navigation APIs.

## Production Implementation

- Integration with Mapbox Directions API or Google Routes API with customized waypoint avoidance.
- Spatial indexing (PostGIS) to query municipal crime and lighting open datasets within route bounding boxes.

## Future Enhancements

- Real-time route recalculation when incident alerts occur along an active journey.
- Dynamic crowd-density estimation using anonymized pedestrian telemetry.

---

## Cross References

- [Journey Guardian](journey-guardian.md)
- [AI Route Scoring Methodology](../ai/route-scoring.md)
- [Database Journeys Reference](../database/journeys.md)
