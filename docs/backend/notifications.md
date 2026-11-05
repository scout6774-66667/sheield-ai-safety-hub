# In-App Notifications Architecture

This document describes the notification subsystem, database event models, delivery states, and planned multi-channel alerting pathways in **SHEield AI**.

---

## Notification Pipeline

Notifications inform users of security events, system status changes, route updates, and community hazards:

```text
Safety Event Trigger (e.g. SOS Activated / Security Report Created)
                                │
                                ▼
Create Notification Record in PostgreSQL (Notification Table)
  ├── user_id: Recipient Identifier
  ├── title: Alert Category
  ├── message: Alert Summary Text
  ├── read: false (Default unread status)
  └── created_at: Timestamp
                                │
                                ▼
Delivered to User Dashboard & Notification Drawer
```

---

## Database Schema (`Notification`)

```prisma
model Notification {
  id         String   @id @default(uuid())
  user_id    String
  title      String
  message    String
  read       Boolean  @default(false)
  created_at DateTime @default(now())
  user       User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
}
```

---

## Notification Types

1. **Emergency SOS Alerts**: Triggered during active panic alarms and sent to emergency contacts.
2. **Community Security Alerts**: Broadcasted when an incident report is logged in the user's geographic sector.
3. **Journey Status Alerts**: Journey start, check-in prompts, and destination arrival notices.
4. **System & Profile Alerts**: Password change confirmations, contact linkage verifications, and onboarding milestone notices.

---

## Current Status vs. Multi-Channel Roadmap

| Channel                   | Current Status | Notes                                                    |
| ------------------------- | -------------- | -------------------------------------------------------- |
| In-App Dashboard Feed     | Implemented    | Database-backed unread/read state in `dashboard.tsx`     |
| Toast Popups              | Implemented    | Client-side dynamic toasts using `sonner`                |
| SMS Emergency Broadcast   | Planned        | Requires integration with Twilio / AWS SNS               |
| Mobile Push Notifications | Planned        | Requires Firebase Cloud Messaging (FCM) on Android       |
| Transactional Email       | Planned        | Requires SMTP / Resend integration for password recovery |

---

## Cross References

- [Silent SOS Feature](../features/silent-sos.md)
- [Server Functions Reference](server-functions.md)
- [Database Notifications Reference](../database/notifications.md)
