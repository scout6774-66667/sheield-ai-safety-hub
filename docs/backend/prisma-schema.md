# Prisma Schema Reference

This document provides complete documentation of the data models defined in `prisma/schema.prisma`.

---

## Model Summary

| Model              | Purpose                                                                    | Relationships                                                                                            |
| ------------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `User`             | Core identity, safety score, medical info, notification & privacy settings | 1-to-many with Journey, Report, Notification, LoginHistory, RideVerification; 1-to-1 with UserPreference |
| `Session`          | Database token session record                                              | Linked to User ID                                                                                        |
| `LoginHistory`     | Audit trail of login IPs, devices, and timestamps                          | Belongs to `User`                                                                                        |
| `PasswordReset`    | Temporary tokens for password recovery                                     | Independent table with expiration                                                                        |
| `Journey`          | Tracked trips, distances, durations, and safety risk levels                | Belongs to `User`                                                                                        |
| `Report`           | Personal and community incident safety reports                             | Belongs to `User`                                                                                        |
| `Notification`     | System and emergency alerts delivered to users                             | Belongs to `User`                                                                                        |
| `UserPreference`   | Feature toggles (risk alerts, silent guardian, location sharing)           | Belongs to `User` (1-to-1)                                                                               |
| `RideVerification` | Vehicle plate verification audit logs and safety ratings                   | Belongs to `User`                                                                                        |

---

## Detailed Model Definitions

### 1. `User`

```prisma
model User {
  id                       String            @id @default(uuid())
  full_name                String
  email                    String            @unique
  phone                    String            @unique
  password_hash            String
  emergency_contact_name   String?
  emergency_contact_number String?
  profile_image            String?
  safety_score             Int               @default(92)
  created_at               DateTime          @default(now())
  updated_at               DateTime          @updatedAt

  // Profile Details
  username                 String?           @unique
  dob                      String?
  gender                   String?

  // Address Details
  address_location         String?
  address_city             String?
  address_state            String?
  address_country          String?
  address_pincode          String?

  // JSON Array of Trusted Contacts
  emergency_contacts       Json?

  // Medical Information
  medical_blood_group      String?
  medical_allergies        String?
  medical_conditions       String?
  medical_notes            String?

  // Notification Preferences
  notif_journey_alerts     Boolean           @default(true)
  notif_emergency_notifs   Boolean           @default(true)
  notif_community_updates  Boolean           @default(true)
  notif_email_notifications Boolean          @default(true)
  notif_sms_alerts         Boolean           @default(true)
  notif_push_notifications Boolean           @default(true)

  // Privacy Settings
  priv_location_sharing    Boolean           @default(true)
  priv_trusted_contacts    Boolean           @default(true)
  priv_journey_history     Boolean           @default(true)
  priv_anonymous_reports   Boolean           @default(true)
  priv_profile_visibility  Boolean           @default(true)

  // Membership & Security
  membership               String            @default("Premium User")
  last_password_change     DateTime?         @default(now())

  // Relations
  login_histories          LoginHistory[]
  journeys                 Journey[]
  reports                  Report[]
  notifications            Notification[]
  preferences              UserPreference?
  ride_verifications       RideVerification[]
}
```

### 2. `Journey`

```prisma
model Journey {
  id         String   @id @default(uuid())
  user_id    String
  from_name  String
  to_name    String
  duration   Int      // In minutes
  distance   Float    // In km
  risk_level String   // Safe, Moderate, High Risk
  status     String   // Active, Completed
  created_at DateTime @default(now())
  user       User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
}
```

### 3. `Report`

```prisma
model Report {
  id            String   @id @default(uuid())
  user_id       String
  title         String
  location      String
  time_ago      String
  distance_away String
  risk_level    String   // High Risk, Important, Moderate
  created_at    DateTime @default(now())
  user          User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
}
```

### 4. `RideVerification`

```prisma
model RideVerification {
  id                  String   @id @default(uuid())
  user_id             String
  vehicle_number      String
  driver_name         String
  ride_provider       String
  verification_status String
  safety_score        Int
  verification_time   DateTime @default(now())
  pickup_location     String?
  destination         String?
  created_at          DateTime @default(now())
  user                User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
}
```

---

## Cross References

- [Database Infrastructure](database.md)
- [Server Functions Reference](server-functions.md)
- [Database Schema Reference](../database/schema-overview.md)
