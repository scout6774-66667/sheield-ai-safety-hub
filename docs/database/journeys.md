# Database: Journeys Entity

This document details the schema, columns, and constraints for the `Journey` model in `prisma/schema.prisma`.

---

## Model Schema (`Journey`)

| Field        | Type     | Attributes             | Description                                              |
| ------------ | -------- | ---------------------- | -------------------------------------------------------- |
| `id`         | String   | `@id @default(uuid())` | Primary key unique identifier                            |
| `user_id`    | String   | Foreign Key            | References `User.id` (`onDelete: Cascade`)               |
| `from_name`  | String   | Required               | Origin location name                                     |
| `to_name`    | String   | Required               | Destination location name                                |
| `duration`   | Int      | Required               | Estimated/actual duration in minutes                     |
| `distance`   | Float    | Required               | Travel distance in kilometers                            |
| `risk_level` | String   | Required               | Safety evaluation: `"Safe"`, `"Moderate"`, `"High Risk"` |
| `status`     | String   | Required               | State: `"Active"`, `"Completed"`                         |
| `created_at` | DateTime | `@default(now())`      | Journey creation timestamp                               |

---

## Cross References

- [Schema Overview](schema-overview.md)
- [Journey Guardian Feature](../features/journey-guardian.md)
- [Journeys API Reference](../api/journeys.md)
