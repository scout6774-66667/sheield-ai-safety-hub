# Notifications API Reference

This document details notification data structures and server query handlers.

---

## 1. `getDashboardData` (Notifications Segment)

- **Purpose**: Fetches system, security, and journey alerts for the active user.
- **Method**: `GET`
- **Authentication**: Required
- **Response Schema**:
  ```typescript
  {
    notifications: Array<{
      id: string;
      user_id: string;
      title: string;
      message: string;
      read: boolean;
      created_at: string;
    }>;
  }
  ```

---

## Cross References

- [API Overview](overview.md)
- [Backend Notifications Architecture](../backend/notifications.md)
- [Database Notifications Reference](../database/notifications.md)
