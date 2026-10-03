# Data Privacy Architecture

This document outlines the privacy controls, data retention policies, and user consent switches implemented in **SHEield AI**.

---

## User Privacy Switches (`User` Model)

The database schema provides granular privacy controls configurable in the user profile:

```prisma
// Privacy Settings
priv_location_sharing    Boolean @default(true) // Controls whether live location is transmitted
priv_trusted_contacts    Boolean @default(true) // Authorizes emergency contact data sharing
priv_journey_history     Boolean @default(true) // Retains historical trip logs
priv_anonymous_reports   Boolean @default(true) // Strips identity when filing community reports
priv_profile_visibility  Boolean @default(true) // Dictates visibility to verified safe community members
```

---

## Data Minimization & Retention

1. **Medical Records**: Blood group, allergies, and emergency medical notes are accessible exclusively during an active SOS state.
2. **Account Deletion**: Executing `deleteUserAccount` triggers an atomic cascading delete across all associated tables (`User`, `Journey`, `Report`, `Notification`, `UserPreference`, `RideVerification`, `LoginHistory`), leaving no orphaned personal data in PostgreSQL.

---

## Cross References

- [Location Privacy](location-privacy.md)
- [Emergency Data Protection](emergency-data.md)
- [Profile Server Functions](../backend/server-functions.md)
