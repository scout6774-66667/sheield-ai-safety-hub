# API & Server Functions Architecture

This document catalogs the Remote Procedure Call (RPC) server functions powering the **SHEield AI** platform.

---

## Server Function Invocation Model

SHEield AI utilizes type-safe **TanStack Start Server Functions** (`createServerFn`) rather than legacy loose REST endpoints. Functions are called seamlessly from client components:

```typescript
// Example Client Invocation
import { triggerSosAlert } from "@/lib/dashboard.server";

async function handleSosClick() {
  const result = await triggerSosAlert();
  console.log("SOS Dispatched:", result.report);
}
```

---

## Endpoint Catalog

| Domain    | Function Name             | Method | Auth Required | Description                                            |
| --------- | ------------------------- | ------ | ------------- | ------------------------------------------------------ |
| Auth      | `registerUser`            | POST   | No            | Registers new user and issues session cookie           |
| Auth      | `loginUser`               | POST   | No            | Validates credentials and issues session cookie        |
| Auth      | `logoutUser`              | POST   | Yes           | Destroys active session cookie                         |
| Auth      | `getCurrentUser`          | GET    | Yes           | Returns active user profile or null                    |
| Auth      | `requestPasswordReset`    | POST   | No            | Generates recovery token for email                     |
| Auth      | `resetPasswordWithToken`  | POST   | No            | Resets password with valid token                       |
| Dashboard | `getDashboardData`        | GET    | Yes           | Retrieves safety statistics, journeys, and alerts      |
| Dashboard | `updateUserPreferences`   | POST   | Yes           | Updates real-time monitoring preference flags          |
| Emergency | `triggerSosAlert`         | POST   | Yes           | Creates high-risk emergency record and broadcast alert |
| Ride      | `saveRideVerification`    | POST   | Yes           | Saves vehicle plate check to user history              |
| Ride      | `getRideVerifications`    | GET    | Yes           | Retrieves vehicle verification audit trail             |
| Profile   | `updatePersonalDetails`   | POST   | Yes           | Updates name, email, phone, and username               |
| Profile   | `updateAddressDetails`    | POST   | Yes           | Updates geographic address fields                      |
| Profile   | `updateEmergencyContacts` | POST   | Yes           | Updates JSON array of trusted contacts                 |
| Profile   | `updateMedicalInfo`       | POST   | Yes           | Updates blood group, allergies, and health notes       |
| Profile   | `changeUserPassword`      | POST   | Yes           | Hashes and saves updated password                      |
| Profile   | `deleteUserAccount`       | POST   | Yes           | Cascades account deletion and clears session           |

---

## Cross References

- [Authentication API](authentication.md)
- [Users API](users.md)
- [Journeys API](journeys.md)
- [Reports API](reports.md)
- [Ride Verification API](ride-verification.md)
- [Notifications API](notifications.md)
- [Emergency API](emergency.md)
