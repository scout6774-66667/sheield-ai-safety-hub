# SHEield AI

**AI-Powered Personal Safety and Emergency Response Platform**

SHEield AI is a comprehensive women's safety ecosystem designed to bridge the gap between reactive emergency alarms and proactive personal security. Moving beyond the limitations of a standalone SOS button, SHEield AI combines predictive risk analysis, safety-aware route guidance, journey monitoring, pre-ride vehicle verification, incident reporting, community safety intelligence, and administrative analytics into a single unified platform.

The project encompasses a full-stack web application with server-side rendering, an interactive browser-based mobile simulator, a native Android application built with Jetpack Compose, a relational PostgreSQL data store managed via Prisma ORM, and secure authentication with granular safety profiles.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Our Approach](#our-approach)
- [Key Capabilities](#key-capabilities)
- [How SHEield AI Works](#how-sheield-ai-works)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Platform Modules](#platform-modules)
  - [Web Application](#web-application)
  - [Native Android Application](#native-android-application)
- [Database Schema & Data Model](#database-schema--data-model)
- [Authentication & Security Architecture](#authentication--security-architecture)
- [Safety Workflows](#safety-workflows)
- [Current Implementation Status](#current-implementation-status)
- [Installation & Local Setup](#installation--local-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Applications](#running-the-applications)
- [Project Structure](#project-structure)
- [Security Considerations](#security-considerations)
- [Engineering Limitations](#engineering-limitations)
- [Development Roadmap](#development-roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Authors & Acknowledgments](#authors--acknowledgments)

---

## Problem Statement

Most personal safety solutions remain strictly reactive: they require the user to manually unlock a phone, find an application, and hold a button during an ongoing emergency. In critical moments, this workflow is often impractical or dangerous.

Furthermore, traditional navigation systems prioritize travel duration and distance over environmental safety factors such as street lighting, crowd density, local crime patterns, or verified incident history. Women navigating unfamiliar areas often lack actionable safety intelligence, reliable vehicle verification methods before boarding cabs, or automated systems that detect route deviations when they cannot physically reach their device.

---

## Our Approach

SHEield AI tackles personal security through a multi-layered, preventative approach:

1. **Preventative Intelligence**: Providing risk-weighted route planning that evaluates route safety metrics alongside transit time.
2. **Proactive Monitoring**: Establishing automated journey tracking that monitors progress and flags unexplained deviations or stops.
3. **Pre-Ride Verification**: Allowing instant license plate and driver verification before entering transit vehicles.
4. **Discreet Emergency Triggers**: Enabling quick, low-profile SOS activation workflows.
5. **Community-Driven Awareness**: Aggregating verified local incident reports into actionable security alerts.
6. **Unified Management**: Giving users full ownership of emergency contacts, medical records, privacy controls, and journey history.

---

## Key Capabilities

### 1. AI Safe Route Planner
Recommends transit paths based on composite safety evaluations rather than solely minimizing travel time. The planned risk model incorporates historical incident reports, street lighting conditions, foot traffic density, verified safe zones, and crowd-sourced safety flags.

*Note: The current repository includes the routing interface and mock risk-evaluation heuristics. Full production deployment requires integration with commercial mapping APIs (e.g., Mapbox/Google Maps Directions) and localized crime/lighting GIS data.*

### 2. Journey Guardian
A dedicated journey tracking module designed to monitor active trips from start to destination. The guardian evaluates expected arrival times, detects significant route deviations, tracks prolonged stationary stops, and issues periodic safety check-ins to confirm user well-being.

*Note: The repository implements the journey state management and database tracking. Continuous background GPS streaming and automated deviation trigger webhooks represent next-stage production services.*

### 3. Silent SOS
A fast-action emergency dispatch workflow designed for discreet activation. The concept supports multiple trigger vectors, including quick UI triggers, simulated hardware power-button sequences, emergency gesture detection, and paired wearable inputs. Activating SOS logs an emergency event, notifies trusted emergency contacts, and registers an incident in the safety hub.

### 4. Ride Verification & OCR Simulation
Allows users to verify vehicle registration plates and driver details before boarding rideshares or taxis. The system checks input details against expected booking records, calculates a composite vehicle safety score, alerts the user to vehicle mismatches, and saves the verification log to the user's audit trail.

*Note: The current prototype demonstrates the verification workflow and simulated optical character recognition (OCR). Production deployment requires optical camera pipelines (e.g., Google ML Kit) and official transport database verification APIs.*

### 5. Safe Zone Finder
Locates nearby emergency infrastructure and designated safe locations, including 24/7 police stations, public hospitals, licensed pharmacies, women's shelters, and verified commercial safe havens.

### 6. AI Incident Reporting
Enables structured reporting of suspicious activity, harassment, route hazards, poor lighting, and security concerns. Incident records store title, categorization, geographical coordinates, timestamps, and severity levels to contribute to localized safety intelligence.

### 7. Voice Emergency Assistant
A voice-activated safety interface concept designed for hands-free emergency signaling, instant location broadcasts, and navigation help during situations where physical screen interaction is compromised.

### 8. Community Safety Network
Aggregates crowd-sourced safety reports and local incident alerts to create an up-to-date neighborhood risk overview. Reports undergo severity scoring to warn community members about emergent hazards in their immediate vicinity.

### 9. Admin & Analytical Dashboard
Provides operational visibility into safety metrics, emergency response logs, active journey statuses, incident category distributions, and geographical risk trends for institutional safety teams or campus administrators.

---

## How SHEield AI Works

```text
+-------------------------------------------------------------------------------+
|                                USER TOUCHPOINTS                               |
|   Web Platform (TanStack / React)   |   Native Android App (Jetpack Compose)  |
+-------------------------------------+-----------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------------------+
|                              APPLICATION LAYER                                |
|   - Route Risk Evaluation           - Ride Verification Workflow              |
|   - Journey State Engine            - SOS Event Dispatch                      |
|   - Incident Ingestion              - User Profile & Emergency Store          |
+-------------------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------------------+
|                            SERVER FUNCTION HANDLERS                           |
|   - TanStack Start Server Functions                                           |
|   - Session & JWT Validation (Jose / Web Crypto)                              |
|   - Data Validation & Sanitization (Zod Schemas)                              |
+-------------------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------------------+
|                            DATA & PERSISTENCE LAYER                           |
|   - Prisma ORM 6.x                                                            |
|   - PostgreSQL Relational Database                                            |
+-------------------------------------------------------------------------------+
```

---

## System Architecture

```text
                           SHEield AI Platform
                                    |
             +----------------------+----------------------+
             |                                             |
    Web Application                               Native Android App
(React 19 / TanStack Start)                      (Kotlin / Jetpack Compose)
             |                                             |
             +----------------------+----------------------+
                                    |
                              HTTP / JSON
                                    |
                                    v
                       TanStack Start Server Layer
                                    |
            +-----------------------+-----------------------+
            |                       |                       |
     Authentication            Safety Engine           Data Access
     (JWT + PBKDF2)          (SOS / Journeys)         (Prisma Client)
            |                       |                       |
            +-----------------------+-----------------------+
                                    |
                                    v
                         PostgreSQL Database
  (Users, Sessions, Journeys, Reports, RideVerifications, Preferences)
```

---

## Technology Stack

### Web Frontend & Full-Stack Core
- **Framework**: React 19.2, TanStack Start 1.168 (SSR & Server Functions)
- **Routing**: TanStack Router 1.170 (Type-safe file-based routing)
- **State & Data Fetching**: TanStack Query 5.101
- **Styling & Design System**: Tailwind CSS 4.x, shadcn/ui (Radix UI primitives)
- **Animations**: Motion 12.x (Framer Motion)
- **Forms & Validation**: React Hook Form 7.71, Zod 3.24
- **Data Visualization**: Recharts 2.15
- **Icons**: Lucide React

### Backend & Persistence
- **Runtime / Server**: TanStack Start Server Functions, Nitro SSR engine
- **Database**: PostgreSQL
- **ORM**: Prisma Client 6.19
- **Authentication**: Stateless JSON Web Tokens (`jose` HS256), Cookie-based sessions
- **Cryptography**: Web Crypto API (PBKDF2-SHA256 password hashing with salt)

### Android Native Application
- **Language**: Kotlin
- **UI Toolkit**: Jetpack Compose with Material Design 3
- **Navigation**: Jetpack Navigation Compose
- **Target SDK**: Android SDK 34 (Android 14)
- **Minimum SDK**: Android SDK 24 (Android 7.0)
- **Architecture**: Single-Activity Compose application (`MainActivity.kt`)

### Tooling & Code Quality
- **Build System**: Vite 8.x
- **Linter & Formatter**: ESLint 9.x, Prettier 3.x, TypeScript 5.8
- **Android Build**: Gradle Kotlin DSL (`build.gradle.kts`)

---

## Platform Modules

### Web Application
The web client serves both end users and administrative coordinators. It provides:
- **Landing Page (`src/routes/index.tsx`)**: Product overview, interactive feature breakdown, statistics counter, and embedded video presentation.
- **Authentication Hub (`src/routes/login.tsx`, `src/routes/signup.tsx`, `src/routes/forgot-password.tsx`)**: User registration, credential validation, emergency contact setup, and password recovery.
- **Safety Hub Dashboard (`src/routes/dashboard.tsx`)**: Real-time safety status score, one-click SOS dispatcher, active journeys feed, recent community incident logs, vehicle verification panel, and safety preference toggles.
- **User Safety Profile (`src/routes/profile.tsx`)**: Profile management covering address details, multiple trusted emergency contacts, medical information (blood group, allergies, conditions), notification preferences, privacy switches, and security login logs.
- **Mobile Experience Simulator (`src/routes/mobile.tsx`)**: A fully interactive, in-browser mobile phone simulator showcasing the responsive mobile UI, screen transitions, and simulation tools.

### Native Android Application
Located in the `mobile-android/` directory, the Android project delivers a dedicated native mobile experience:
- Structured onboarding and authentication flow.
- Native Compose bottom-sheet and navigation components.
- Dedicated screens for SOS emergency triggering, safe route lookup, ride verification, community incident feeds, and profile management.
- Pre-configured permissions for location services, camera access (for OCR), and telephony/SMS integration.

---

## Database Schema & Data Model

The persistence layer uses a normalized relational PostgreSQL schema managed by Prisma:

```text
+------------------+         +----------------------+
|       User       | 1 --- * |     LoginHistory     |
+------------------+         +----------------------+
| id (UUID) [PK]   |
| email (Unique)   |         +----------------------+
| phone (Unique)   | 1 --- * |       Journey        |
| password_hash    |         +----------------------+
| safety_score     |
| username         |         +----------------------+
| address_*        | 1 --- * |        Report        |
| emergency_cont.. |         +----------------------+
| medical_*        |
| notif_* / priv_* |         +----------------------+
| membership       | 1 --- * |     Notification     |
+------------------+         +----------------------+
         |
         | 1                 +----------------------+
         +-----------------1 |    UserPreference    |
         |                   +----------------------+
         | 1
         +-----------------* +----------------------+
                             |   RideVerification   |
                             +----------------------+
```

### Key Models (`prisma/schema.prisma`)
- `User`: Central identity record holding profile credentials, safety score, medical info, notification settings, and privacy preferences.
- `Session`: Token-backed user sessions with expiration tracking.
- `LoginHistory`: Audit log capturing IP addresses, browser agents, devices, and timestamps.
- `Journey`: Tracks route segments, origins, destinations, distance, duration, risk classification, and completion status.
- `Report`: Community and personal safety incidents with severity rankings, locations, and time markers.
- `Notification`: In-app safety notices, security alerts, and system broadcasts.
- `UserPreference`: Toggle settings for real-time risk alerts, silent guardian mode, and live location sharing.
- `RideVerification`: Audit trail of checked vehicle numbers, drivers, ride providers, safety scores, and verification results.

---

## Authentication & Security Architecture

```text
User Submits Credentials
          |
          v
Zod Schema Validation (Input Sanitization)
          |
          v
Password Verification (Web Crypto PBKDF2 with SHA-256 & Salt)
          |
          v
Generate Signed JWT (jose - HS256, 7-Day Expiry)
          |
          v
Set HTTP-Only Secure Cookie ("sheield_session")
          |
          v
Authorized Access to Dashboard & Profile Server Functions
```

1. **Password Security**: Passwords are never stored in plaintext. They are hashed using the Web Crypto API utilizing PBKDF2 with 100,000 iterations of SHA-256 and a dedicated salt.
2. **Session Integrity**: Authenticated requests rely on signed JWTs stored in secure, HTTP-only session cookies (`sheield_session`).
3. **Route Protection**: Server-side route handlers extract and verify the session JWT before resolving user data or executing database operations.
4. **Input Sanitization**: All incoming payloads are strictly validated using Zod schemas on both client and server boundaries.

---

## Safety Workflows

```text
User Actions & Safety Pathways
 |
 +---> Route Planning ---------> Risk Analysis Engine --------> Safer Route Selected
 |
 +---> Journey Guardian -------> Periodic Check-In Monitoring -> Alert on Route Deviation
 |
 +---> Ride Verification ------> Vehicle / Plate Verification -> Safety Score & Match Result
 |
 +---> Incident Report --------> Database Ingestion -----------> Community Alert Broadcast
 |
 +---> Emergency SOS Trigger --> Event Logging + Dispatch -----> Contact & Dispatch Alert
```

---

## Current Implementation Status

To ensure complete technical transparency, the table below delineates genuinely implemented code from prototype demonstrations and planned production infrastructure:

| Capability | Status | Implementation Details |
|---|---|---|
| User Authentication | Implemented | JWT cookie sessions, PBKDF2 password hashing, registration, login, logout. |
| User Safety Profile | Implemented | Full CRUD for personal details, medical data, contacts JSON, privacy controls. |
| Emergency Contacts Management | Implemented | Multi-contact storage with relationship, priority, and phone attributes. |
| Dashboard Interface | Implemented | Safety score cards, journey feeds, incident logs, quick-action panels. |
| Database Layer | Implemented | PostgreSQL via Prisma ORM 6.x with auto-seeding for initial data. |
| Ride Verification UI & Store | Implemented (Workflow) | UI check, database verification logging, and score generation. |
| Camera OCR for License Plates | Prototype | Interface workflow with simulated text recognition pipeline. |
| AI Safe Route Calculation | Prototype | Demonstration routing interface with composite risk-scoring logic. |
| Journey Deviation Monitoring | Prototype | Active trip session tracking; continuous background GPS worker pending. |
| Silent SOS Trigger | Implemented (Local) | Database incident logging, notification emission, and UI emergency states. |
| Production Emergency Dispatch | Planned | Integration with telecommunications gateway (Twilio/SMS) and PSAP APIs. |
| Safe Zone Locator | Prototype | Safe zone category indexing; production Google Places/OSM API pending. |
| Voice Emergency Assistant | Prototype | Concept UI and voice trigger event workflow; speech model integration pending. |
| Community Incident Aggregator | Implemented (Database) | Incident ingestion, severity ranking, and database persistence. |
| Android Native Client | Prototype | Jetpack Compose app structure with screens for onboarding, SOS, and rides. |

---

## Screenshots

> Screenshot assets can be placed in `docs/screenshots/` for repository presentation.

| Safety Hub Dashboard | Ride Verification |
|---|---|
| `docs/screenshots/dashboard.png` | `docs/screenshots/ride-verification.png` |

| Safe Route Planner | Mobile Experience Simulator |
|---|---|
| `docs/screenshots/safe-route.png` | `docs/screenshots/mobile-simulator.png` |

---

## Installation & Local Setup

### Prerequisites
- **Node.js**: `v20.x` or higher (Node 22 LTS recommended)
- **Package Manager**: `npm` (or `bun` / `pnpm`)
- **Database**: PostgreSQL 14+ instance running locally or via a cloud provider (e.g., Supabase, Neon, AWS RDS)
- **Android Studio** (Optional, for native mobile development): Hedgehog | 2023.1.1+ with Android SDK 34

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/sheield-ai-safety-hub.git
cd sheield-ai-safety-hub
```

### 2. Install Dependencies
```bash
npm install
```

---

## Environment Configuration

Create a `.env` file in the project root based on the configuration below:

```env
# Database Configuration (PostgreSQL)
DATABASE_URL="postgresql://username:password@localhost:5432/sheield_safety_db?schema=public"

# Authentication Secrets
JWT_SECRET="your-secure-random-jwt-secret-key-min-32-chars"

# Optional External API Keys (Future Integration)
# OPENWEATHER_API_KEY="your_openweather_key"
```

> **Important**: Never commit real database credentials or secret keys to version control. Keep `.env` included in `.gitignore`.

---

## Running the Applications

### 1. Database Setup (Prisma)
Generate the Prisma Client and run migrations against your PostgreSQL instance:

```bash
# Generate Prisma Client types
npx prisma generate

# Apply migrations / sync database schema
npx prisma db push
```

### 2. Start the Full-Stack Web Application
```bash
npm run dev
```
The application will be accessible at `http://localhost:3000` (or the port indicated in your console output).

### 3. Build for Production
```bash
# Typecheck and build SSR production bundle
npm run build

# Preview production build locally
npm run preview
```

### 4. Code Quality Checks
```bash
# Run ESLint
npm run lint

# Format codebase with Prettier
npm run format
```

---

## Running the Android Application

1. Open **Android Studio**.
2. Select **File > Open** and choose the `mobile-android/` directory.
3. Allow Gradle to sync dependencies defined in `settings.gradle.kts` and `app/build.gradle.kts`.
4. Ensure the Android SDK Platform 34 is installed via **Tools > SDK Manager**.
5. Select a connected physical device with USB debugging enabled or launch an Android Virtual Device (AVD running API 24+).
6. Click **Run > Run 'app'** (`Shift + F10`).

---

## Project Structure

```text
sheield-ai-safety-hub/
├── .github/                     # Continuous integration workflows (optional)
├── mobile-android/              # Native Android application
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── java/com/sheield/ai/
│   │   │   │   ├── MainActivity.kt         # Android entry activity & navigation host
│   │   │   │   ├── ui/screens/Screens.kt   # Jetpack Compose screen definitions
│   │   │   │   └── ui/theme/               # Color, Typography, and Theme setup
│   │   │   ├── AndroidManifest.xml         # Android manifest and permissions
│   │   │   └── res/                        # App drawables, mipmaps, and values
│   │   └── build.gradle.kts                # App-level Gradle build script
│   ├── build.gradle.kts                    # Root Gradle configuration
│   └── settings.gradle.kts                 # Gradle project and plugin repository settings
├── prisma/
│   └── schema.prisma            # Relational database models and connection specs
├── public/                      # Static assets, icons, video assets, and metadata
├── src/
│   ├── assets/                  # Images, branding graphics, and illustration assets
│   ├── components/              # Modular UI components
│   │   ├── landing/             # Hero, Navbar, Sections, Feature showcases
│   │   └── ui/                  # shadcn / Radix UI component library
│   ├── generated/               # Generated Prisma Client outputs
│   ├── hooks/                   # Custom React hooks (counters, viewport, state)
│   ├── lib/                     # Server functions and shared utilities
│   │   ├── auth-schemas.ts      # Zod validation schemas for auth payloads
│   │   ├── auth.server.ts       # JWT signing, PBKDF2 hashing, session helpers
│   │   ├── dashboard.server.ts  # Dashboard queries, SOS triggers, ride verifications
│   │   ├── db.ts                # Prisma client singleton instance
│   │   ├── profile.server.ts    # Profile mutation and query server handlers
│   │   └── utils.ts             # Tailwind CSS class merger utility
│   ├── routes/                  # TanStack Router file-based route tree
│   │   ├── __root.tsx           # Application root layout and head definitions
│   │   ├── index.tsx            # Main landing page
│   │   ├── dashboard.tsx        # Safety Hub Dashboard
│   │   ├── profile.tsx          # User Profile and Emergency Configuration
│   │   ├── mobile.tsx           # Browser-based interactive mobile simulator
│   │   ├── login.tsx            # User sign-in interface
│   │   ├── signup.tsx           # User registration flow
│   │   ├── forgot-password.tsx  # Account recovery workflow
│   │   ├── about.tsx            # About SHEield AI page
│   │   └── features.tsx         # Comprehensive feature index
│   ├── router.tsx               # TanStack Router instantiation
│   ├── server.ts                # SSR server entry point
│   ├── start.ts                 # TanStack Start framework initialization
│   └── styles.css               # Global CSS rules, theme variables, animations
├── package.json                 # Node dependencies and execution scripts
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite bundler, plugins, and SSR configuration
└── README.md                    # Project documentation
```

---

## Security Considerations

Safety platforms handle sensitive personal and location data. Security hardening is an essential step before production deployment:

- **Credential Hashing**: User passwords utilize PBKDF2-SHA256 with distinct salt derivations. Production deployments should transition to Argon2id or bcrypt with cost scaling.
- **Session Tokens**: JWTs are signed using HS256 with 7-day lifespans and delivered over secure HTTP-only cookies to mitigate XSS exposure.
- **Sensitive Data Storage**: Emergency contact details, medical conditions, and address information require strict column-level database encryption at rest.
- **Location Privacy**: GPS telemetry data must be ephemeral, masked, and transmitted exclusively over HTTPS/WSS with explicit user consent.
- **Access Authorization**: Server functions must validate ownership on every entity mutation (e.g., ensuring a user can only alter their own profile or journey records).
- **Mobile Sandboxing**: The Android application adheres to the principle of least privilege, requesting runtime permissions for location and camera only when explicitly invoked.

---

## Engineering Limitations

As an active innovation prototype, several real-world requirements remain to be connected for production readiness:

1. **Mapping Infrastructure**: Real-time turn-by-turn routing with dynamic street risk weighting requires dedicated integration with GIS mapping providers and real-time transit data.
2. **Emergency Gateway Integration**: The current SOS system logs events to the database and alerts active sessions; true production deployment requires integration with telecommunications SMS gateways (e.g., Twilio/AWS SNS) and Emergency Services IP Networks (NG911/PSAP dispatch).
3. **Hardware-Level OCR**: Plate scanning currently operates on prototype matching workflows; live mobile scanning requires an on-device computer vision pipeline such as Google ML Kit Text Recognition.
4. **Continuous Background Telemetry**: Journey deviation detection requires an Android Foreground Service managing high-accuracy GPS polling with power-efficient geofencing.

---

## Development Roadmap

```text
+--------------------------------------------------------------------------------+
| Phase 1: Foundation (Completed)                                                |
| - TanStack Start web architecture, PostgreSQL schema, JWT session auth,        |
|   interactive dashboard, profile management, and Android Compose prototype.    |
+--------------------------------------------------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| Phase 2: Live Spatial Intelligence                                             |
| - Commercial map SDK integration (Mapbox / Google Maps).                       |
| - GIS lighting and incident dataset integration for dynamic safe routing.       |
+--------------------------------------------------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| Phase 3: Telecommunications & Dispatch                                         |
| - Direct SMS & voice call escalation via cellular networks.                    |
| - Automated trusted contact broadcast with live tracking link.                 |
+--------------------------------------------------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| Phase 4: Mobile Computer Vision & Sensors                                      |
| - On-device ML Kit OCR for real-time license plate detection.                  |
| - Accelerometer-assisted fall and impact detection algorithms.                 |
+--------------------------------------------------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| Phase 5: Municipal & Institutional Portal                                      |
| - Secure jurisdictional dashboard for campus security and emergency teams.     |
| - Anonymized aggregate risk heatmaps and response telemetry metrics.           |
+--------------------------------------------------------------------------------+
```

---

## Contributing

Contributions from the developer and safety engineering community are welcome. To contribute:

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/improved-risk-model
   ```
3. Commit your changes with clear, descriptive commit messages:
   ```bash
   git commit -m "feat: add route danger score heuristic calculation"
   ```
4. Push your branch to your fork:
   ```bash
   git push origin feature/improved-risk-model
   ```
5. Open a Pull Request detailing the problem solved, testing steps taken, and architectural impact.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for complete details.

---

## Authors & Acknowledgments

- **SHEield AI Engineering Team** — System design, full-stack web implementation, and Android architecture.
- Developed as an open innovation prototype for intelligent women's safety technology.
