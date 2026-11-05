# Database: Reports Entity

This document details the schema, columns, and constraints for the `Report` model in `prisma/schema.prisma`.

---

## Model Schema (`Report`)

| Field           | Type     | Attributes             | Description                                                 |
| --------------- | -------- | ---------------------- | ----------------------------------------------------------- |
| `id`            | String   | `@id @default(uuid())` | Primary key unique identifier                               |
| `user_id`       | String   | Foreign Key            | References `User.id` (`onDelete: Cascade`)                  |
| `title`         | String   | Required               | Incident summary (e.g., "Suspicious Activity")              |
| `location`      | String   | Required               | Approximate sector or street location                       |
| `time_ago`      | String   | Required               | Relative time indicator (e.g., "Just now", "4 hours ago")   |
| `distance_away` | String   | Required               | Relative distance indicator (e.g., "1.1 km away")           |
| `risk_level`    | String   | Required               | Severity rating: `"High Risk"`, `"Important"`, `"Moderate"` |
| `created_at`    | DateTime | `@default(now())`      | Creation timestamp                                          |

---

## Cross References

- [Schema Overview](schema-overview.md)
- [AI Incident Reporting Feature](../features/incident-reporting.md)
- [Reports API Reference](../api/reports.md)
