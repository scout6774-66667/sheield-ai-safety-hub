# Reports & Incidents API Reference

This document details the incident reporting functions in `src/lib/dashboard.server.ts`.

---

## 1. `getDashboardData` (Reports Segment)

- **Purpose**: Fetches recent incident reports in the user's vicinity.
- **Method**: `GET`
- **Authentication**: Required
- **Response Schema**:
  ```typescript
  {
    reports: Array<{
      id: string;
      user_id: string;
      title: string;
      location: string;
      time_ago: string;
      distance_away: string;
      risk_level: string;     // "High Risk" | "Important" | "Moderate"
      created_at: string;
    }>;
  }
  ```

---

## Cross References

- [API Overview](overview.md)
- [AI Incident Reporting](../features/incident-reporting.md)
- [Database Reports Reference](../database/reports.md)
