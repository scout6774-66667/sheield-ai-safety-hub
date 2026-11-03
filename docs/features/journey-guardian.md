# Journey Guardian

## Purpose

Journey Guardian provides automated trip monitoring, evaluating user travel progress, detecting unexpected route deviations or prolonged delays, and prompting for safety check-ins.

## User Problem

During late-night commutes or rideshare trips, passengers may fall asleep, lose cellular connectivity, or experience vehicle diversion. Without an automated guardian system, emergency contacts remain unaware of dangerous deviations until hours after an incident occurs.

## User Flow

```text
User starts Active Journey
             │
             ▼
Guardian records Start Time, Route Bounds, and Expected ETA
             │
             ▼
Continuous / Periodic Check-in Loop
             │
             ├──── On Route & On Schedule ────► Maintain Monitoring
             │
             ├──── Deviation / Stop Detected ──► Trigger Prompt: "Are you safe?"
             │                                       │
             │                                       ├──── User confirms ──► Resume
             │                                       └──── No response ────► Auto-escalate SOS
             ▼
User arrives at Destination ──► Log Completed Journey
```

## Current Implementation

- **Status**: Implemented (Data & State Tracking) / Prototype (Background Telemetry).
- **Location**: `src/lib/dashboard.server.ts` (`Journey` model operations) and `src/routes/dashboard.tsx`.
- **Functionality**: Stores active and completed journey histories, distances, risk categories, and duration metrics.

## Architecture

```text
Client Geolocation Updates
            │
            ▼
Guardian State Machine
  ├── Geofence Corridor Check (Is user within 150m of route polyline?)
  ├── Velocity & Stop Check (Is user stationary in an unverified zone > 5 mins?)
  └── ETA Timer Monitor (Has trip exceeded estimated duration by > 20%?)
            │
            ▼
Escalation Trigger (Prompt user -> Notify Emergency Contacts)
```

## Data Used

- `Journey` records (`from_name`, `to_name`, `duration`, `distance`, `risk_level`, `status`).
- User emergency contacts stored in `User.emergency_contacts`.

## Security Considerations

- Live journey coordinates must only be accessible to the authenticated user and designated trusted contacts during an active trip.
- Encryption in transit (TLS 1.3) for telemetry streams.

## Limitations

- Continuous real-time GPS telemetry polling requires an Android background foreground service, which is represented conceptually in the current prototype.

## Production Implementation

- Android Foreground Service with `ACCESS_FINE_LOCATION` and `ACCESS_BACKGROUND_LOCATION`.
- WebSocket or MQTT streaming connection for real-time telemetry ingestion.

## Future Enhancements

- Live tracking link sharing for trusted emergency contacts via encrypted web URLs.
- Automated battery-level warnings sent to emergency contacts if the user's device drops below 10% during a journey.

---

## Cross References

- [AI Safe Route Planner](ai-safe-route.md)
- [Silent SOS](silent-sos.md)
- [Database Journeys Reference](../database/journeys.md)
