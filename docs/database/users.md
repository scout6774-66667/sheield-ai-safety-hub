# Database: Users Entity

This document details the schema, columns, constraints, and relationships for the `User` model.

---

## Model Schema (`User`)

| Field                      | Type     | Attributes                 | Description                                 |
| -------------------------- | -------- | -------------------------- | ------------------------------------------- |
| `id`                       | String   | `@id @default(uuid())`     | Primary key unique identifier               |
| `full_name`                | String   | Required                   | User's full display name                    |
| `email`                    | String   | `@unique`                  | Verified email address for authentication   |
| `phone`                    | String   | `@unique`                  | Verified phone number for emergency contact |
| `password_hash`            | String   | Required                   | PBKDF2-SHA256 derived password hash         |
| `emergency_contact_name`   | String?  | Nullable                   | Primary emergency contact name              |
| `emergency_contact_number` | String?  | Nullable                   | Primary emergency contact phone number      |
| `profile_image`            | String?  | Nullable                   | Profile avatar URL or data URI              |
| `safety_score`             | Int      | `@default(92)`             | Calculated user safety rating               |
| `username`                 | String?  | `@unique`                  | Custom handle                               |
| `dob`                      | String?  | Nullable                   | Date of birth                               |
| `gender`                   | String?  | Nullable                   | Gender identity                             |
| `address_location`         | String?  | Nullable                   | Street address                              |
| `address_city`             | String?  | Nullable                   | City                                        |
| `address_state`            | String?  | Nullable                   | State / Province                            |
| `address_country`          | String?  | Nullable                   | Country                                     |
| `address_pincode`          | String?  | Nullable                   | Postal code                                 |
| `emergency_contacts`       | Json?    | Nullable                   | JSON array of structured contact objects    |
| `medical_blood_group`      | String?  | Nullable                   | Blood group (e.g., O+, A-)                  |
| `medical_allergies`        | String?  | Nullable                   | Documented allergies                        |
| `medical_conditions`       | String?  | Nullable                   | Documented medical conditions               |
| `medical_notes`            | String?  | Nullable                   | Special emergency instructions              |
| `membership`               | String   | `@default("Premium User")` | Membership tier status                      |
| `created_at`               | DateTime | `@default(now())`          | Account creation timestamp                  |
| `updated_at`               | DateTime | `@updatedAt`               | Last modification timestamp                 |

---

## Relationships

- `login_histories`: 1-to-many relationship with `LoginHistory` (`onDelete: Cascade`)
- `journeys`: 1-to-many relationship with `Journey` (`onDelete: Cascade`)
- `reports`: 1-to-many relationship with `Report` (`onDelete: Cascade`)
- `notifications`: 1-to-many relationship with `Notification` (`onDelete: Cascade`)
- `preferences`: 1-to-1 relationship with `UserPreference` (`onDelete: Cascade`)
- `ride_verifications`: 1-to-many relationship with `RideVerification` (`onDelete: Cascade`)

---

## Cross References

- [Schema Overview](schema-overview.md)
- [Users API Reference](../api/users.md)
- [Prisma Schema Reference](../backend/prisma-schema.md)
