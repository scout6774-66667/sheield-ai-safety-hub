# Location Privacy & Telemetry Protection

This document outlines how geographical coordinates and location telemetry are handled with strict privacy safeguards.

---

## Location Telemetry Lifecycle

```text
GPS Location Acquired on Device (Lat, Long)
                 │
                 ▼
Check User Setting (priv_location_sharing === true)
                 │
                 ├──── Sharing Disabled ────► Location masked to city level
                 │
                 └──── Sharing Enabled ─────► Transmit via Encrypted Channel (TLS 1.3)
                                                   │
                                                   ▼
                       Active Journey / SOS Context Processing Only
                                                   │
                                                   ▼
                             Discard Ephemeral Path Telemetry on Trip Close
```

---

## Key Location Safeguards

1. **Explicit User Consent**: Continuous location streaming is active only during an explicitly initiated journey or active SOS trigger.
2. **Ephemeral Waypoint Storage**: Real-time GPS stream coordinates are not stored permanently in the database; only the summary origin, destination, distance, and completion status are retained in the `Journey` table.
3. **Fuzzy Anonymization for Community Reports**: Public incident reports display approximate street/sector names rather than exact apartment or residential coordinates.

---

## Cross References

- [Data Privacy Guide](data-privacy.md)
- [Journey Guardian Feature](../features/journey-guardian.md)
- [Android Permissions](../mobile/permissions.md)
