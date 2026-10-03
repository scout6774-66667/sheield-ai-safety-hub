# Database Schema Overview

This document provides a comprehensive overview of the PostgreSQL relational schema managed by Prisma ORM in `prisma/schema.prisma`.

---

## Entity Relationship Diagram (ASCII)

```text
+---------------------+           +------------------------+
|        User         | 1 ───── * |      LoginHistory      |
+---------------------+           +------------------------+
| id [PK]             |           | id [PK]                |
| email (Unique)      |           | user_id [FK]           |
| phone (Unique)      |           | ip_address, device     |
| password_hash       |           | login_time             |
| safety_score        |           +------------------------+
| username (Unique)   |
| emergency_contacts  |           +------------------------+
| medical_*           | 1 ───── * |        Journey         |
| notif_* / priv_*    |           +------------------------+
| membership          |           | id [PK]                |
+---------------------+           | user_id [FK]           |
           │                      | from_name, to_name     |
           │ 1                    | duration, distance     |
           ├────────────────────* | risk_level, status     |
           │                      +------------------------+
           │ 1
           ├────────────────────* +------------------------+
           │                      |         Report         |
           │ 1                    +------------------------+
           │                      | id [PK]                |
           ├────────────────────* | user_id [FK]           |
           │                      | title, location        |
           │ 1                    | risk_level             |
           │                      +------------------------+
           ├────────────────────1
           │                      +------------------------+
           │                      |     UserPreference     |
           │                      +------------------------+
           │                      | id [PK], user_id [FK]  |
           │                      | risk_alerts, etc.      |
           │ 1                    +------------------------+
           │
           └────────────────────* +------------------------+
                                  |    RideVerification    |
                                  +------------------------+
                                  | id [PK], user_id [FK]  |
                                  | vehicle_number, score  |
                                  +------------------------+
```

---

## Schema Models Summary

1. **[Users Table](users.md)**: Accounts, profiles, contact lists, medical information, and privacy settings.
2. **[Journeys Table](journeys.md)**: Tracked journeys, transit distance, duration, and risk classifications.
3. **[Reports Table](reports.md)**: User and community-submitted incident records.
4. **[Notifications Table](notifications.md)**: System alerts and emergency broadcast logs.
5. **[Ride Verification Table](ride-verification.md)**: Vehicle number plate scans and safety audit trails.

---

## Cross References

- [Backend Database Guide](../backend/database.md)
- [Prisma Schema Reference](../backend/prisma-schema.md)
- [Database Deployment Guide](../deployment/database-deployment.md)
