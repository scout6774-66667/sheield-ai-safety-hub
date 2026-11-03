# Silent SOS

## Purpose

Silent SOS provides discreet emergency signaling mechanisms that allow users to request help and broadcast emergency notifications without drawing the attention of potential assailants.

## User Problem

In threatening situations (e.g., harassment inside a vehicle or stalking), unlocking a phone, opening an app, and holding an alarm button is dangerous. Users need discreet, covert methods to signal for help immediately.

## User Flow

```text
User executes Discreet Trigger (Quick UI button / Hardware shortcut / Gesture)
                               │
                               ▼
Silent SOS Triggered (Haptic confirmation without loud audible alarm)
                               │
                               ▼
Server registers High-Priority Incident Report in PostgreSQL
                               │
                               ▼
Emit In-App Notification & Broadcast Alert Payload to Emergency Contacts
                               │
                               ▼
Activate Emergency State (Snapshot ambient telemetry, coordinates, and timestamp)
```

## Current Implementation

- **Status**: Implemented (Server & Data Layer) / Prototype (Discreet Hardware Triggers).
- **Location**: `src/lib/dashboard.server.ts` (`triggerSosAlert`), `src/routes/dashboard.tsx`, and `mobile-android/app/src/main/java/com/sheield/ai/ui/screens/Screens.kt`.
- **Functionality**: Creates a high-risk `Report` and an unread `Notification` entry in the database upon triggering.

## Architecture

```text
Trigger Source
  ├── Dashboard Web Button
  ├── Mobile App Screen Trigger
  └── Planned Hardware Shortcut (Triple Power Button / Wearable Gesture)
            │
            ▼
triggerSosAlert Server Function
            │
            ▼
PostgreSQL Database Write
  ├── Insert into Report (risk_level: "High Risk", title: "Emergency SOS Triggered")
  └── Insert into Notification (title: "SOS Triggered")
            │
            ▼
Notification Dispatch Worker (Dispatches emergency SMS & Webhooks)
```

## Data Used

- User ID and active session.
- Current approximate location.
- Emergency contact numbers in `User.emergency_contacts`.

## Security Considerations

- Prevent accidental trigger spam through a 3-second cancellation countdown window where appropriate.
- Protect emergency dispatch logs from unauthorized tampering.

## Limitations

- Native cellular SMS and automated voice dispatch gateways (e.g., Twilio/AWS SNS) are currently simulated at the database level.

## Production Implementation

- Integration with SMS gateways (Twilio / Sinch) to broadcast instant SMS containing GPS maps to all verified emergency contacts.
- Direct integration with Public Safety Answering Points (PSAP / 911 / 112) for authorized regional jurisdictions.

## Future Enhancements

- Covert background audio recording during active SOS state for legal evidence collection.
- Wearable smartwatch companion app with heart-rate spike emergency triggers.

---

## Cross References

- [Journey Guardian](journey-guardian.md)
- [Emergency Data Security](../security/emergency-data.md)
- [Emergency Server Function API](../api/emergency.md)
