# Software Requirements Specification (SRS)

This document formalizes the functional and non-functional requirements for the **SHEield AI** platform.

---

## 1. Problem Statement & Objectives

Traditional safety applications rely exclusively on reactive SOS buttons, offering zero preventative risk intelligence, no vehicle plate verification before boarding rides, and no automated journey tracking when a user is incapacitated. SHEield AI provides an integrated, proactive ecosystem.

---

## 2. User Roles

1. **End User**: Women and community members using web and mobile interfaces for safe routing, journey tracking, ride verification, and emergency dispatch.
2. **Emergency Contact**: Individuals designated by users to receive SOS alerts and tracking data.
3. **Safety Administrator**: Campus security personnel and municipal safety officials analyzing aggregate safety metrics and incident heatmaps.

---

## 3. Functional Requirements

- **FR-1 (Auth)**: The system shall support secure registration, login, session issuance, and password recovery.
- **FR-2 (Profiles)**: Users shall manage emergency contacts, medical records, notification switches, and privacy settings.
- **FR-3 (Safe Routing)**: The system shall present route alternatives scored against composite risk criteria.
- **FR-4 (Journey Guardian)**: The system shall track active journey duration, distance, and status.
- **FR-5 (Ride Verification)**: The system shall validate vehicle plates and compute safety ratings.
- **FR-6 (Silent SOS)**: The system shall support rapid emergency triggering and audit logging.
- **FR-7 (Incident Reporting)**: Users shall log categorized safety hazards into a centralized database.
- **FR-8 (Administration)**: Administrators shall access real-time charts, metrics, and incident distribution trends.

---

## 4. Non-Functional Requirements

- **NFR-1 (Security)**: Passwords must be hashed using PBKDF2 (100k rounds) or Argon2id; session tokens must be stored in HTTP-only cookies.
- **NFR-2 (Performance)**: Server function response time must remain under 300ms for standard database queries under nominal load.
- **NFR-3 (Privacy)**: Ephemeral GPS telemetry must be discarded upon journey completion.
- **NFR-4 (Reliability)**: Local emergency caches must remain functional offline on native Android.

---

## Cross References

- [Use Cases](use-cases.md)
- [User Flows](user-flows.md)
- [Implementation Status](implementation-status.md)
