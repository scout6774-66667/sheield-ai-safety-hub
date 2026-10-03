# Emergency & SOS API Reference

This document details the emergency alert dispatch functions in `src/lib/dashboard.server.ts`.

---

## 1. `triggerSosAlert`

- **Purpose**: Activates an emergency SOS panic event, persists a high-risk report, and emits an active notification.
- **Method**: `POST`
- **Authentication**: Required
- **Input**: None (User identity derived from session cookie)
- **Database Effects**:
  1. Creates a record in `Report` (`title: "Emergency SOS Triggered"`, `risk_level: "High Risk"`).
  2. Creates a record in `Notification` (`title: "SOS Triggered"`).
- **Response**:
  ```json
  {
    "success": true,
    "report": {
      "id": "uuid",
      "user_id": "user-uuid",
      "title": "Emergency SOS Triggered",
      "location": "Current Location (Kolkata)",
      "risk_level": "High Risk",
      "created_at": "timestamp"
    }
  }
  ```

---

## Cross References

- [API Overview](overview.md)
- [Silent SOS Feature](../features/silent-sos.md)
- [Emergency Data Security](../security/emergency-data.md)
