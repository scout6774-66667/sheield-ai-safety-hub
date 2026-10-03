# System Use Cases

This document formalizes core user interactions using standard software engineering use-case specifications.

---

## Use Case 1: Trigger Silent Emergency SOS

- **Use Case ID**: `UC-SOS-01`
- **Actor**: Authenticated User
- **Preconditions**: User is logged in with active session cookie.
- **Trigger**: User presses SOS button on web dashboard or mobile client.
- **Main Flow**:
  1. Client sends POST request to `triggerSosAlert` server function.
  2. Server verifies session JWT and extracts `userId`.
  3. Server creates High-Risk entry in `Report` table.
  4. Server creates alert entry in `Notification` table.
  5. Client displays visual alert confirmation and initiates contact broadcast state.
- **Alternative Flow**: Network unavailable -> Android app switches to offline SMS fallback.
- **Expected Result**: Emergency event is permanently recorded and broadcasted.

---

## Use Case 2: Verify Ride Vehicle & Driver

- **Use Case ID**: `UC-RIDE-01`
- **Actor**: Authenticated User
- **Preconditions**: User has booked a transit vehicle.
- **Trigger**: User enters plate number or scans plate via camera.
- **Main Flow**:
  1. User inputs vehicle number (e.g., `WB06AB1234`), driver name, and provider.
  2. System evaluates plate syntax and cross-checks booking records.
  3. System calculates composite safety score (e.g., 95/100).
  4. Client calls `saveRideVerification` server function to persist record.
  5. UI displays green verification badge and logs entry in user history.
- **Alternative Flow**: Plate mismatch detected -> UI shows prominent red warning ("Do Not Board").
- **Expected Result**: Verification logged and user advised on boarding safety.

---

## Use Case 3: Update Trusted Emergency Contacts

- **Use Case ID**: `UC-PROF-01`
- **Actor**: Authenticated User
- **Trigger**: User edits emergency contacts in Profile.
- **Main Flow**:
  1. User adds/modifies contact details (Name, Relationship, Phone Number).
  2. Zod validates array length (1 to 5 contacts) and phone formats.
  3. Client calls `updateEmergencyContacts` server function.
  4. Server updates `emergency_contacts` JSON column and legacy primary contact fields in `User` table.
  5. UI displays success toast and updates dashboard indicators.
- **Expected Result**: Emergency contact list synchronized across all alert dispatchers.

---

## Cross References

- [Requirements Specification](requirements.md)
- [User Flows](user-flows.md)
- [Implementation Status](implementation-status.md)
