# Database: Ride Verification Entity

This document details the schema, columns, and constraints for the `RideVerification` model in `prisma/schema.prisma`.

---

## Model Schema (`RideVerification`)

| Field                 | Type     | Attributes             | Description                                               |
| --------------------- | -------- | ---------------------- | --------------------------------------------------------- |
| `id`                  | String   | `@id @default(uuid())` | Primary key unique identifier                             |
| `user_id`             | String   | Foreign Key            | References `User.id` (`onDelete: Cascade`)                |
| `vehicle_number`      | String   | Required               | Normalized vehicle registration plate                     |
| `driver_name`         | String   | Required               | Driver full name                                          |
| `ride_provider`       | String   | Required               | Provider service (e.g., "Uber", "Rapido", "Taxi")         |
| `verification_status` | String   | Required               | Status (e.g., "Verified", "Completed Safely", "Mismatch") |
| `safety_score`        | Int      | Required               | Calculated vehicle safety rating (0-100)                  |
| `verification_time`   | DateTime | `@default(now())`      | Verification timestamp                                    |
| `pickup_location`     | String?  | Nullable               | Origin location                                           |
| `destination`         | String?  | Nullable               | Destination location                                      |
| `created_at`          | DateTime | `@default(now())`      | Record insertion timestamp                                |

---

## Cross References

- [Schema Overview](schema-overview.md)
- [Ride Verification Feature](../features/ride-verification.md)
- [Ride Verification API Reference](../api/ride-verification.md)
