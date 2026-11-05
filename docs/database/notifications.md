# Database: Notifications Entity

This document details the schema, columns, and constraints for the `Notification` model in `prisma/schema.prisma`.

---

## Model Schema (`Notification`)

| Field        | Type     | Attributes             | Description                                |
| ------------ | -------- | ---------------------- | ------------------------------------------ |
| `id`         | String   | `@id @default(uuid())` | Primary key unique identifier              |
| `user_id`    | String   | Foreign Key            | References `User.id` (`onDelete: Cascade`) |
| `title`      | String   | Required               | Notification category header               |
| `message`    | String   | Required               | Alert message content                      |
| `read`       | Boolean  | `@default(false)`      | Read/unread state                          |
| `created_at` | DateTime | `@default(now())`      | Alert delivery timestamp                   |

---

## Cross References

- [Schema Overview](schema-overview.md)
- [Backend Notifications Architecture](../backend/notifications.md)
- [Notifications API Reference](../api/notifications.md)
