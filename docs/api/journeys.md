# Journeys API Reference

This document details the journey management and monitoring functions in `src/lib/dashboard.server.ts`.

---

## 1. `getDashboardData` (Journey Segment)

- **Purpose**: Retrieves all journeys associated with the authenticated user, ordered chronologically.
- **Method**: `GET`
- **Authentication**: Required
- **Response Schema**:
  ```typescript
  {
    journeys: Array<{
      id: string;
      user_id: string;
      from_name: string;
      to_name: string;
      duration: number;       // Minutes
      distance: number;       // Kilometers
      risk_level: string;     // "Safe" | "Moderate" | "High Risk"
      status: string;         // "Active" | "Completed"
      created_at: string;
    }>;
  }
  ```

---

## Cross References

- [API Overview](overview.md)
- [Journey Guardian Feature](../features/journey-guardian.md)
- [Database Journeys Reference](../database/journeys.md)
