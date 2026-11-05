# Offline Emergency Mode

## Purpose

Offline Emergency Mode ensures critical safety functions remain operational even when cellular data or Wi-Fi connectivity is degraded, unavailable, or jammed.

## User Problem

Emergencies frequently happen in underground parking structures, remote transit corridors, or during network outages where standard cloud-dependent safety applications completely fail.

## User Flow

```text
Device detects Internet Loss or Offline Mode Triggered
                         │
                         ▼
Switch to Local On-Device Safety Mode
                         │
                         ├──── Local Storage of Evidence & Timestamped Coordinates
                         │
                         ├──── Access Pre-cached Offline Map & Safe Zones
                         │
                         └──── SMS Fallback for Emergency Broadcast
                                      │
                                      ▼
                        Format Encrypted SMS Payload:
                "EMERGENCY SOS: User [Name] at [GPS Lat, Long]"
                                      │
                                      ▼
             Send via Cellular Baseband (No Data Plan Required)
```

## Current Implementation

- **Status**: Planned / Concept Architecture (Browser simulation in `src/routes/mobile.tsx`).
- **Location**: `docs/mobile/offline-architecture.md` and concept documentation.
- **Functionality**: Demonstrates the fallback workflow and offline contingency states.

## Architecture

```text
                     Internet State Monitor
                               │
            +------------------+------------------+
            │                                     │
   [Online Available]                      [Offline / No Data]
            │                                     │
     Cloud Sync RPCs                       Local Room SQLite Cache
                                                  │
                                                  ▼
                                         Cellular SMS Gateway
                                       (Android SmsManager API)
```

## Data Used

- Pre-cached local emergency contact numbers.
- Cached geographic safe zone centroids.
- Raw GPS coordinates acquired from on-device GNSS hardware.

## Security Considerations

- Ensure offline emergency cache on device is encrypted (Android EncryptedSharedPreferences).
- Sanitize SMS payloads to avoid exceeding standard 160-character cellular limits.

## Limitations

- Web browsers cannot directly send native cellular SMS messages; full offline capability requires native Android deployment with telephony permissions.

## Production Implementation

- Android `SmsManager` integration with `SEND_SMS` runtime permission.
- Local SQLite / Room persistence for buffering incident reports until connectivity is restored.

## Future Enhancements

- Mesh networking using Bluetooth Low Energy (BLE) or Wi-Fi Direct to broadcast SOS beacons to nearby peer devices.

---

## Cross References

- [Mobile Offline Architecture](../mobile/offline-architecture.md)
- [Android Permissions](../mobile/permissions.md)
- [Silent SOS](silent-sos.md)
