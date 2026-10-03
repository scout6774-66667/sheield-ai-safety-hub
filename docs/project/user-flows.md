# System User Flows

This document visualizes key workflows using ASCII sequence and flow diagrams.

---

## 1. Onboarding & Account Creation Flow

```text
Visitor arrives at Landing Page (/)
                 │
                 ▼
Clicks "Get Started" or "Sign Up" (/signup)
                 │
                 ▼
Fills Form (Name, Email, Phone, Password, Emergency Contact)
                 │
                 ▼
Validation & PBKDF2 Password Hashing
                 │
                 ▼
Create Account & Issue JWT Session Cookie
                 │
                 ▼
Redirect to Safety Hub Dashboard (/dashboard)
```

---

## 2. Safe Route Navigation & Journey Flow

```text
User opens Route Planner
            │
            ▼
Enter Origin & Destination
            │
            ▼
Evaluate Route Alternatives against Safety Risk Score
            │
            ▼
Select Recommended Safe Route
            │
            ▼
Start Active Journey (Logged in `Journey` Table)
            │
            ▼
Guardian Checks Route Progress & Check-Ins
            │
            ▼
Arrive at Destination -> Complete Journey
```

---

## 3. Pre-Ride Verification Flow

```text
User Books Ride (Uber / Taxi / Rapido)
                 │
                 ▼
Open Ride Verification Panel
                 │
                 ▼
Scan Plate or Enter Registration Number
                 │
                 ▼
Validate Registration Format & Booking Match
                 │
                 ├──── Valid & Safe ────► Show Green Safe Score -> Board Vehicle
                 │
                 └──── Mismatch ────────► Show Hazard Warning -> Do Not Board
                 │
                 ▼
Persist Record in Database (`RideVerification` Table)
```

---

## Cross References

- [Requirements Specification](requirements.md)
- [System Use Cases](use-cases.md)
- [Implementation Status](implementation-status.md)
