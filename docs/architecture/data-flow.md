# Data Flow Architecture

This document tracks the end-to-end data lifecycle across critical user interactions in **SHEield AI**, illustrating how requests flow through client validation, server handlers, cryptography, and database persistence.

---

## 1. User Registration & Session Initialization

```text
User Form Submission (full_name, email, phone, password, emergency_contact)
                              │
                              ▼
Client-Side Zod Validation (registerSchema in auth-schemas.ts)
                              │
                              ▼
registerUser Server Function (RPC POST)
                              │
                              ▼
Server-Side Sanitization & Duplicate Check (db.user.findUnique)
                              │
                              ▼
Password Hashing (Web Crypto PBKDF2-SHA256, 100k iterations + salt)
                              │
                              ▼
Database Insert (db.user.create)
                              │
                              ▼
Sign JWT Session Token (jose HS256, 7-day expiration)
                              │
                              ▼
Set HTTP-Only Cookie ("sheield_session") & Redirect to /dashboard
```

---

## 2. Emergency SOS Dispatch Flow

```text
User Presses SOS Button (Web Dashboard / Mobile Simulator / Android App)
                              │
                              ▼
triggerSosAlert Server Function (RPC POST)
                              │
                              ▼
Validate Active Session Token (verifyJWT)
                              │
                              ▼
Create High-Risk Report Entry in DB (db.report.create)
  - user_id: Authorized User ID
  - title: "Emergency SOS Triggered"
  - risk_level: "High Risk"
                              │
                              ▼
Create Notification Record (db.notification.create)
  - message: "SOS Alert logged and broadcasted to emergency contacts."
                              │
                              ▼
Update Client State (Render visual alert & dispatch confirmation)
```

---

## 3. Ride Verification Flow

```text
User Inputs Vehicle Number / Driver Details or Captures Camera Image
                              │
                              ▼
Plate Normalization & Match Check (Compare with booking details)
                              │
                              ▼
Calculate Safety Score (Vehicle age, provider rating, mismatch check)
                              │
                              ▼
saveRideVerification Server Function (RPC POST)
                              │
                              ▼
Validate Payload with Zod (vehicle_number, driver_name, provider, score)
                              │
                              ▼
Persist Record to Database (db.rideVerification.create)
                              │
                              ▼
Append to Verification Audit History on Dashboard
```

---

## 4. User Profile & Emergency Contact Mutation Flow

```text
User Edits Trusted Contacts / Medical Notes in Profile
                              │
                              ▼
Validate Schema (Max 5 contacts, valid phone numbers, required names)
                              │
                              ▼
updateEmergencyContacts / updateMedicalInfo Server Function
                              │
                              ▼
Extract Authorized User ID from Session Cookie
                              │
                              ▼
Execute Database Update (db.user.update)
  - Store structured JSON array in emergency_contacts field
  - Synchronize legacy single-contact fields for backward compatibility
                              │
                              ▼
Return Updated Profile Object to Client Interface
```

---

## Cross References

- [System Architecture Overview](overview.md)
- [Backend Architecture](backend-architecture.md)
- [Security Architecture](security-architecture.md)
- [API Reference](../api/overview.md)
