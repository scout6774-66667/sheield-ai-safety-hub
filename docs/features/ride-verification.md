# Ride Verification & OCR

## Purpose

Ride Verification empowers users to verify vehicles, drivers, and ride-hailing details before boarding, mitigating risks of entering unverified vehicles or impostor taxis.

## User Problem

Passengers waiting for cabs or rideshares late at night frequently encounter fake drivers, plate mismatches, or difficulty cross-checking registration numbers in dark environments, creating severe safety risks.

## User Flow

```text
User initiates Ride Verification
             │
             ▼
Input Vehicle Registration (Manual Entry or Camera Optical Scan)
             │
             ▼
System Normalizes License Plate (Removes spaces, formats characters)
             │
             ▼
Cross-Check with Expected Booking Details / Transport Registry
             │
             ▼
Evaluate Vehicle Safety Score & Match Status
             │
             ├──── Matched & Safe ────► Display Green Verification Badge
             │
             └──── Mismatch / Flag ───► Display Warning Alert & "Do Not Board"
             │
             ▼
Persist Record to Ride Verification History in Database
```

## Current Implementation

- **Status**: Implemented (Data Model & Server) / Prototype (OCR Workflow).
- **Location**: `src/lib/dashboard.server.ts` (`saveRideVerification`, `getRideVerifications`), `src/routes/dashboard.tsx`, and `mobile-android/app/src/main/java/com/sheield/ai/ui/screens/Screens.kt`.
- **Functionality**: Users can verify vehicle numbers (e.g., `WB06AB1234`), driver names, providers (Uber, Rapido, Taxi), calculate safety scores (e.g., 95/100), and view their verification history.

## Architecture

```text
Vehicle Input (Text or Image Frame)
            │
            ▼
Plate Preprocessing & Character Recognition
            │
            ▼
Verification Logic Engine
  ├── Driver / Provider Confirmation
  ├── Vehicle Registration Format Validator
  └── Safety Score Calculator (0-100)
            │
            ▼
saveRideVerification Server Function
            │
            ▼
PostgreSQL Database (`RideVerification` Table)
```

## Data Used

- `RideVerification` attributes: `vehicle_number`, `driver_name`, `ride_provider`, `verification_status`, `safety_score`, `pickup_location`, `destination`.
- Authenticated `User` ID.

## Security Considerations

- Ensure license plate queries do not leak passenger pickup coordinates.
- Prevent arbitrary SQL or script injection in vehicle number strings via Zod sanitization.

## Limitations

- On-device real-time camera OCR recognition is currently simulated in the web and Android prototype interfaces.

## Production Implementation

- Google ML Kit Text Recognition on Android for instant on-device camera license plate OCR.
- Integration with official regional transport databases (e.g., VAHAN API) to verify vehicle fitness and ownership legitimacy.

## Future Enhancements

- Automatic facial cross-verification of the driver against official rideshare profile photos.
- Automated sharing of verified ride details with trusted contacts as soon as verification succeeds.

---

## Cross References

- [AI OCR Methodology](../ai/ocr.md)
- [Ride Verification API Reference](../api/ride-verification.md)
- [Database Ride Verification Reference](../database/ride-verification.md)
