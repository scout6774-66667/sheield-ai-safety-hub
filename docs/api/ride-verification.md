# Ride Verification API Reference

This document details the ride verification server functions implemented in `src/lib/dashboard.server.ts`.

---

## 1. `saveRideVerification`

- **Purpose**: Persists a vehicle plate verification log and safety rating.
- **Method**: `POST`
- **Authentication**: Required
- **Input Payload**:
  ```typescript
  {
    vehicle_number: string;
    driver_name: string;
    ride_provider: string;
    verification_status: string;
    safety_score: number;
    pickup_location?: string;
    destination?: string;
  }
  ```
- **Validation**: Zod schema validation on all inputs.
- **Database Effect**: Creates a record in `RideVerification`.
- **Response**: `{ success: true, verification: RideVerification }`

---

## 2. `getRideVerifications`

- **Purpose**: Retrieves all past verification records for the active user.
- **Method**: `GET`
- **Authentication**: Required
- **Response**: `{ verifications: RideVerification[] }`

---

## Cross References

- [API Overview](overview.md)
- [Ride Verification Feature](../features/ride-verification.md)
- [Database Ride Verification Reference](../database/ride-verification.md)
