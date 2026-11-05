# Android Permissions Matrix

This document catalogs every permission declared in `mobile-android/app/src/main/AndroidManifest.xml`, detailing its purpose, runtime status, and production requirements.

---

## Permissions Matrix

| Permission                                  | Category  | Declared | Runtime Prompt Required | Purpose in SHEield AI                                  | Production Notes                  |
| ------------------------------------------- | --------- | -------- | ----------------------- | ------------------------------------------------------ | --------------------------------- |
| `android.permission.INTERNET`               | Normal    | Yes      | No                      | Allows client-server RPCs and map tile downloads       | Granted automatically by OS       |
| `android.permission.ACCESS_FINE_LOCATION`   | Dangerous | Yes      | Yes                     | High-accuracy GPS positioning for SOS and journeys     | Required for geofencing & routing |
| `android.permission.ACCESS_COARSE_LOCATION` | Dangerous | Yes      | Yes                     | Cell-tower/Wi-Fi positioning for general hazard lookup | Battery-efficient fallback        |
| `android.permission.CAMERA`                 | Dangerous | Yes      | Yes                     | Capturing number plates for OCR & incident evidence    | Requires runtime permission flow  |
| `android.permission.RECORD_AUDIO`           | Dangerous | Yes      | Yes                     | Voice assistant hotword detection & emergency audio    | Requires user consent modal       |
| `android.permission.VIBRATE`                | Normal    | Yes      | No                      | Haptic confirmation for silent SOS alarms              | Granted automatically             |
| `android.permission.SEND_SMS`               | Dangerous | Yes      | Yes                     | Offline emergency SMS broadcasts to trusted contacts   | Critical for no-data contingency  |
| `android.permission.CALL_PHONE`             | Dangerous | Yes      | Yes                     | Direct one-touch calling to local emergency dispatch   | Requires explicit user intent     |

---

## Runtime Permission Workflow

Dangerous permissions require explicit runtime approval on Android 6.0+ (API 23+):

```text
User initiates Action (e.g. Scan Plate / Trigger Offline SMS)
                        │
                        ▼
Check Permission Status (ContextCompat.checkSelfPermission)
                        │
                        ├──── Granted ────────► Execute Hardware Action
                        │
                        └──── Not Granted ────► Launch Permission Dialog (ActivityCompat.requestPermissions)
                                                     │
                                                     ├──── User Approves ──► Execute
                                                     └──── User Denies ────► Show Graceful Fallback
```

---

## Cross References

- [Android Application Guide](android.md)
- [Offline Architecture](offline-architecture.md)
- [Security Architecture](../architecture/security-architecture.md)
