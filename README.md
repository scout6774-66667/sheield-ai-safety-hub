<p align="center">
  <img src="src/assets/logo.png" alt="SHEield AI Logo" width="160" />
</p>

# SHEield AI

SHEield AI is a web-based personal safety platform and community intelligence ecosystem built to assist women and commuters with situational risk awareness, route evaluation, journey tracking, and emergency coordination. Rather than relying solely on reactive distress triggers, the platform combines environmental safety indicators, verified community incident reports, pre-boarding vehicle verification, and women-only discussion circles into a unified workflow.

The platform assists with safety awareness, route assessment, and emergency communications. It does not predict criminal behavior with certainty, guarantee personal safety, or replace emergency dispatch agencies (such as national police or emergency helplines). In life-threatening situations, users should immediately contact local emergency services directly.

[![CI](https://github.com/sohamghosh1762-max/sheield-ai-safety-hub/actions/workflows/ci.yml/badge.svg)](https://github.com/sohamghosh1762-max/sheield-ai-safety-hub/actions/workflows/ci.yml)

---

## Current Implementation Status

The table below outlines the implementation state of each system module based on the repository source code:

| Module                        | Implemented Capability                                                                                                        | Current Limitation                                                                                                             |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| **Authentication & Sessions** | Email/password authentication, Firebase client integration, token verification, separate admin authentication, password reset | SMS OTP requires live Firebase phone provider configuration; demo admin ID is explicitly blocked from JWT creation             |
| **Safety Intelligence Hub**   | Real-time multi-factor scoring (lighting, transit proximity, crowd density, weather), day/night temporal multipliers          | Relies on available external provider telemetry; missing feeds dynamically renormalize scoring weights                         |
| **Safe Route Planning**       | Dynamic OSRM route geometry fetching, alternative route comparison, point-to-segment Haversine incident matching              | OSRM public demo server rate limits apply; absence of recorded incidents does not prove a route is safe                        |
| **Nearby Insights**           | Search radius slider (1 km to 10 km), localized incident aggregation, safety facility lookup                                  | Facilities and incidents reflect database records within the selected radius; empty results indicate no indexed records        |
| **Journey Guardian**          | Scheduled check-in intervals, departure/destination monitoring, corridor deviation alerts, simulated battery tracking         | Operates within the browser session; does not run as a persistent native background daemon when the tab is closed              |
| **Silent SOS**                | Immediate distress alert dispatch, AES-GCM encrypted incident audit trail, emergency contact notification payload             | Automated external SMS dispatch requires third-party SMS gateway credentials (e.g. Twilio)                                     |
| **Ride Verification**         | Client-side OCR detection and Indian vehicle plate regex parsing (`DL01AB1234`), match comparison against booking records     | Optical recognition operates in-browser via Tesseract.js heuristics; performance depends on device camera clarity and lighting |
| **Her Community**             | Women-only discussion feed, circles, direct messaging, read receipts, anonymous posting toggle, report flagging               | Photo uploads require cloud object storage credentials; private signed URLs are disabled when unconfigured                     |
| **Safety News Portal**        | Ingestion from verified RSS/Atom feeds, contextual relevance filtering, entity extraction, moderator review panel             | External API providers (NewsAPI, GNews) require optional API keys; unconfigured keys fall back to RSS feeds                    |
| **Newsletter Subscription**   | Double opt-in registration, 24-hour expiring confirmation tokens, secure one-click unsubscribe, resend rate limiting          | If no email provider (Resend/SendGrid) is configured, subscriptions record as pending without sending outbound messages        |
| **Machine Learning**          | Random Forest / Gradient Boosting voting ensemble (`safety_risk_model.joblib`), Python subprocess inference bridge            | XGBoost regression pipeline is disabled for production inference due to limited empirical sample size ($N=5$)                  |
| **Mobile Simulator**          | Interactive in-browser responsive view (`/mobile`) with tab navigation and state persistence                                  | Operates as a web simulation; not an installed native binary                                                                   |
| **Native Android App**        | Kotlin and Jetpack Compose mobile application project located in `mobile-android/`                                            | Operates as an offline UI prototype; no active backend networking client configured                                            |

---

## Main Features

### Situational Safety Intelligence

- Calculates multi-factor safety scores (0–100 scale) based on historical municipal crime benchmarks, environmental conditions, lighting, and verified local reports.
- Automatically renormalizes weight distributions when specific external telemetry feeds are unavailable, preventing speculative or biased scoring.
- Incorporates night-time temporal risk multipliers to adjust recommendations after sunset.

### Route Analysis and Incident Corridor Matching

- Queries OSRM for driving, walking, and transit route geometries with multiple alternative corridors.
- Runs geographical point-to-segment Haversine matching against reviewed safety incidents within parameterized buffer zones (500 meters to 1,000 meters).
- Labels routes with categorical indicators such as _Safest Route_, _Well-Lit Corridor_, or _High Caution_.
- Provides transparent error handling when external routing engines are unreachable, avoiding synthetic route fabrication.

### Community Protection and Safe Haven Discovery

- Indexed database of public safety infrastructure, including 24/7 police kiosks, verified safe havens, transit hubs, and hospitals.
- Radius-based Nearby Insights component enabling users to inspect neighborhood incidents and infrastructure across 1 km to 10 km corridors.

### Emergency Response and Journey Tracking

- Single-tap Silent SOS workflow generating an encrypted audit trail with location timestamps.
- Journey Guardian check-in scheduler alerting users when designated commute windows or route bounds are exceeded.
- Pre-ride vehicle plate verification checking captured imagery against booked registration numbers.

### Curated Women-Only Discussion Circles (Her Community)

- Server-enforced community circles, discussions, and real-time chat with membership validation.
- EXIF GPS metadata stripping for all uploaded imagery before permanent persistence.
- Granular profile privacy options supporting pseudonymous posting.

### Double Opt-In Safety Newsletter

- Dedicated newsletter subscription on the homepage with client- and server-side email validation.
- Secure token generation with a 24-hour expiration window.
- Dedicated confirmation (`/newsletter/confirm`) and one-click unsubscribe (`/newsletter/unsubscribe`) endpoints.
- Rate-limiting rules preventing brute-force subscription attempts and confirmation flooding.

---

## System Architecture

The following diagram represents the architecture of SHEield AI as implemented in the repository:

```mermaid
flowchart TD
  subgraph Client["Client Tier (Web Browser)"]
    UI["React 19 SPA (TanStack Router & Query)"]
    LeafletMap["Interactive Leaflet Map (GIS Coordinates)"]
    ClientOCR["Client-Side OCR & RegEx (Vehicle Verification)"]
    IntroController["Cinematic Intro & Storage State Machine"]
  end

  subgraph Server["Server Tier (Nitro / Node.js Runtime)"]
    ServerFn["TanStack Start Server Functions"]
    AuthManager["Session & Role Guard (User & Admin JWT Separation)"]
    ScoringEngine["Contextual Risk Engine (Deterministic Scoring)"]
    IncidentMatcher["Route Incident Matcher (Haversine Corridor)"]
    NewsPipeline["Safety News Ingest & Extraction Pipeline"]
    EmailService["Email Dispatch (Resend / SendGrid API)"]
  end

  subgraph Storage["Data & Object Tier"]
    PrismaClient["Prisma ORM 6.19"]
    PostgreSQL[("PostgreSQL Database")]
    CloudStorage[("Cloud Object Storage (Firebase / GCS Signed URLs)")]
  end

  subgraph External["External Services & APIs"]
    OSRM["OSRM Routing Engine (project-osrm.org)"]
    Nominatim["OpenStreetMap Nominatim / Geocoding"]
    WeatherAPI["Open-Meteo / Weather API"]
    NewsFeeds["Verified Publisher RSS / Atom Feeds"]
  end

  subgraph ML["Machine Learning Subsystem"]
    PythonRuntime["Python 3.11 Subprocess (predict.py)"]
    EnsembleModel["RandomForest + GradientBoosting Model"]
    XGBoostGovernance["XGBoost Pipeline (Model Inference Disabled)"]
  end

  UI -->|HTTP / JSON RPC| ServerFn
  LeafletMap <--> UI
  ClientOCR <--> UI
  IntroController <--> UI

  ServerFn --> AuthManager
  ServerFn --> ScoringEngine
  ServerFn --> IncidentMatcher
  ServerFn --> NewsPipeline
  ServerFn --> EmailService

  AuthManager --> PrismaClient
  IncidentMatcher --> PrismaClient
  NewsPipeline --> PrismaClient
  PrismaClient --> PostgreSQL

  ServerFn -->|Private Signed URLs| CloudStorage

  IncidentMatcher -->|Route Queries| OSRM
  NewsPipeline -->|Geocoding| Nominatim
  ScoringEngine -->|Live Weather| WeatherAPI
  NewsPipeline -->|Ingest| NewsFeeds

  ScoringEngine -.->|Optional Subprocess| PythonRuntime
  PythonRuntime --> EnsembleModel
  PythonRuntime -.->|Audited Fallback| XGBoostGovernance
```

---

## Route Intelligence Flow

This diagram illustrates how a user request progresses from endpoint selection to comparative route scoring and map presentation:

```mermaid
flowchart TD
  Start["User Selects Departure & Destination"] --> ValidateInput{"Valid Coordinates / Known Locality?"}
  ValidateInput -->|No| InvalidEndpoint["Return Validation Error"]
  ValidateInput -->|Yes| RequestOSRM["Query OSRM Routing Engine (Full Geometry & Alternatives)"]

  RequestOSRM --> OSRMResponse{"OSRM Route Returned?"}
  OSRMResponse -->|Error / Timeout / NoRoute| UnavailableBranch["Return Status: Unavailable (No Fabricated Routes)"]

  OSRMResponse -->|Success| ExtractGeometry["Extract Polyline Corridors & Waypoints"]
  ExtractGeometry --> QueryIncidents["Query Database for Eligible Reviewed Incidents"]

  QueryIncidents --> IncidentCorridorMatch["Point-to-Segment Haversine Matching (500m / 1000m Buffer)"]
  IncidentCorridorMatch --> EvaluateFactors["Evaluate Environmental Factors (Lighting, Transit Hubs, Safe Havens)"]

  EvaluateFactors --> CompareAlternatives["Compute Risk Weights & Comparative Scores"]
  CompareAlternatives --> AssignBadges["Assign Categorical Badges (Safest, Well-Lit, High Caution)"]

  AssignBadges --> RenderMap["Render Route Geometry & Comparative Cards on Leaflet Map"]
  RenderMap --> CautionDisclaimer["Display Notice: Absence of Recorded Incidents Does Not Prove Safety"]
```

> **Safety Notice**: An absence of mapped incident records along a specific corridor indicates only that no matching incidents are present in the current database. It does not establish that the area is free from hazards.

---

## Technology Stack

### Frontend Application

- **Framework**: React 19 (`19.2.x`)
- **Routing & Server Architecture**: TanStack Start (`1.168.x`) with TanStack Router (`1.170.x`)
- **State & Server Cache**: TanStack Query (`5.101.x`)
- **Styling**: Tailwind CSS 4 (`@tailwindcss/vite 4.2.x`)
- **Component Primitives**: Radix UI
- **Mapping**: Leaflet (`1.9.x`) with React Leaflet (`5.0.x`) and CARTO basemaps
- **Motion & Visuals**: Framer Motion / Motion for React (`12.38.x`)
- **Icons & Notifications**: Lucide React (`0.475.x`), Sonner (`2.0.x`)

### Backend Runtime & Database

- **Runtime Environment**: Nitro server runtime on Node.js 22+ (supported `>=22.12.0`)
- **Database**: PostgreSQL
- **ORM & Migrations**: Prisma ORM 6.19 (`@prisma/client`, `prisma`)
- **Validation**: Zod 3.24 (`zod`)
- **Security & Cryptography**: Native Node.js `crypto` (AES-256-GCM, HMAC-SHA256), `jose` (JWT)

### Machine Learning & Analytics Subsystem

- **Runtime**: Python 3.11+
- **Libraries**: Scikit-Learn 1.6, Pandas 2.2, NumPy 2.2, Joblib 1.4
- **Online Inference**: Node.js subprocess invocation (`predict.py`) with automatic fallback to deterministic rule index
- **Model Storage**: Joblib serialization (`safety_risk_model.joblib`, `news_relevance_model.joblib`)

### External Service Providers

- **Routing**: Open Source Routing Machine (OSRM)
- **Geocoding**: OpenStreetMap Nominatim (default), LocationIQ (supported alternative)
- **Atmospheric Data**: Open-Meteo, OpenWeatherMap
- **Cloud Storage & Auth**: Firebase Web Client SDK, Firebase Admin SDK, Google Cloud Storage
- **Email Delivery**: Resend API, SendGrid API

---

## Datasets and Machine Learning

The table below documents the datasets, benchmarks, and machine learning components present in the repository:

| Dataset / Source                   | Purpose                                                        | Provenance / Location                                                          | Status                                      | Limitations                                                                                                                |
| :--------------------------------- | :------------------------------------------------------------- | :----------------------------------------------------------------------------- | :------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------- |
| `ncrb_urban_safety_benchmark.csv`  | Administrative crime baseline for metropolitan centers         | `backend/data/datasets/crime_records/` (NCRB Crime in India 2021-2022 reports) | Empirical baseline ($N=15$ rows, 10 cities) | Limited longitudinal count ($N=15$, 5 paired district-years); insufficient for complex multi-parameter regression training |
| `contextual_commute_incidents.csv` | Initial ensemble model training and feature baseline           | `backend/data/datasets/historical_safety/` (Generated via `dataset_loader.py`) | Synthetic benchmark (1,200 rows)            | Synthetic distributions; does not represent ground-truth real-world incident observations                                  |
| `master_ml_features.csv`           | Feature matrix for pipeline validation                         | `backend/data/processed/`                                                      | Processed artifact                          | Derived from synthetic foundational commute incidents                                                                      |
| News Annotation Dataset            | Evaluation split for news classification and entity extraction | `backend/data/news_annotations.json`, `news_relevance_dataset.json`            | Evaluation split                            | Gold test split is limited in size; uncalibrated baseline                                                                  |
| Vehicle Number-Plate Images        | Vehicle registration verification training                     | Stored externally; excluded from repository Git history                        | External reference                          | In-browser regex and OCR heuristic matching; raw image weights are not committed to Git                                    |

### Model Architecture and Audit Status

1. **Safety Risk Ensemble Model (`safety_risk_model.joblib`)**:
   - **Algorithm**: `VotingClassifier` combining `RandomForestClassifier` and `GradientBoostingClassifier`.
   - **Training Origin**: 1,200 synthetic commute incident rows (960 train / 240 test split, 14 engineered features).
   - **Synthetic Evaluation Metrics**: Accuracy: 83.75%, Weighted Precision: 83.08%, Weighted Recall: 83.75%, Weighted F1: 83.12%, 5-fold cross-validation F1 mean: 84.88% (std: 0.0357).
   - **Scope Notice**: Metrics reflect synthetic validation scenarios and must not be interpreted as real-world crime prediction accuracy.

2. **XGBoost Pipeline Governance (`xgboost_audit_report.json`)**:
   - **Task**: District-Level Annual Violent Crime Rate Regression.
   - **Production Status**: **`MODEL_INFERENCE_DISABLED`**.
   - **Audit Finding**: Longitudinal observations from official NCRB data totaled only $N=5$ paired district-years across consecutive reporting periods, falling well below the minimum governance threshold of 100 records required to prevent overfitting. Production safety scoring falls back strictly to the verified deterministic rule-based index.

3. **News Classifier (`news_relevance_model.joblib`)**:
   - **Algorithm**: TF-IDF vectorizer paired with a linear classification baseline for safety bulletin relevance filtering.
   - **Current State**: Uncalibrated baseline; operational news filtering relies primarily on rule-based multilingual keyword heuristics.

4. **Vehicle License Plate Recognition**:
   - Operates in-browser using Tesseract.js optical character recognition and regex pattern extraction against standard Indian registration plate formats.
   - Large raw image datasets and heavy model checkpoints are not stored in Git history.

---

## Local Setup

### Prerequisites

- **Node.js**: Version 22.12.0 or higher
- **npm**: Version 11 or higher
- **Python**: Version 3.11 or higher (optional; required only if running local Python ML inference)
- **PostgreSQL**: Local instance or remote database URL

### Installation Steps

1. **Clone the repository**:

   ```bash
   git clone https://github.com/sohamghosh1762-max/sheield-ai-safety-hub.git
   cd sheield-ai-safety-hub
   ```

2. **Install Node.js dependencies**:

   ```bash
   npm ci
   ```

3. **Configure Python virtual environment (Optional for local ML)**:

   ```bash
   python -m venv .venv
   source .venv/bin/activate
   pip install --upgrade pip
   pip install -r backend/ml/requirements.txt
   ```

4. **Configure environment variables**:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your PostgreSQL database credentials and a 32-character `JWT_SECRET`.

5. **Generate Prisma Client**:

   ```bash
   npx prisma generate
   ```

6. **Apply database schema (Non-destructive)**:

   ```bash
   npx prisma migrate deploy
   ```

   _For an isolated local development database without existing migrations, run:_

   ```bash
   npx prisma db push
   ```

7. **Start the development server**:
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:3000`.

---

## Environment Configuration

The following table lists all environment variables referenced across the codebase:

| Variable                            | Purpose                                                                           | Required / Optional | Scope           |
| :---------------------------------- | :-------------------------------------------------------------------------------- | :------------------ | :-------------- |
| `DATABASE_URL`                      | PostgreSQL connection string                                                      | Required            | Server          |
| `JWT_SECRET`                        | Secret key for signing and verifying user and admin session tokens (min 32 chars) | Required            | Server          |
| `ENCRYPTION_SECRET`                 | 32-character AES-GCM encryption key for sensitive database columns                | Required            | Server          |
| `PYTHON_BIN` / `PYTHON_PATH`        | Path to Python interpreter for subprocess inference                               | Optional            | Server          |
| `VITE_FIREBASE_API_KEY`             | Firebase Web Client API key                                                       | Optional            | Client (Public) |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase Web Client authentication domain                                         | Optional            | Client (Public) |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project identifier                                                       | Optional            | Client (Public) |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Firebase storage bucket name                                                      | Optional            | Client (Public) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase cloud messaging sender identifier                                        | Optional            | Client (Public) |
| `VITE_FIREBASE_APP_ID`              | Firebase web application identifier                                               | Optional            | Client (Public) |
| `VITE_FIREBASE_MEASUREMENT_ID`      | Google Analytics measurement identifier                                           | Optional            | Client (Public) |
| `FIREBASE_PROJECT_ID`               | Server-side Firebase Admin project identifier                                     | Optional            | Server          |
| `FIREBASE_CLIENT_EMAIL`             | Firebase service account client email                                             | Optional            | Server          |
| `FIREBASE_PRIVATE_KEY`              | Firebase service account private key                                              | Optional            | Server          |
| `FIREBASE_SERVICE_ACCOUNT_KEY`      | Raw JSON or Base64 string of service account key                                  | Optional            | Server          |
| `OPENWEATHER_API_KEY`               | API key for live atmospheric observations                                         | Optional            | Server          |
| `NEWS_API_KEY`                      | NewsAPI.org key for national safety bulletins                                     | Optional            | Server          |
| `GNEWS_API_KEY`                     | GNews.io key for regional safety articles                                         | Optional            | Server          |
| `VITE_CARTO_BASEMAP_API_KEY`        | CARTO basemap tile access key                                                     | Optional            | Client (Public) |
| `GEOCODING_PROVIDER`                | Geocoding service (`nominatim`, `locationiq`, or `custom`)                        | Optional            | Server          |
| `GEOCODING_API_KEY`                 | API key for commercial geocoding providers                                        | Optional            | Server          |
| `GEOCODING_ENDPOINT`                | Custom geocoding endpoint URL override                                            | Optional            | Server          |
| `RESEND_API_KEY`                    | Resend API key for double opt-in email delivery                                   | Optional            | Server          |
| `SENDGRID_API_KEY`                  | SendGrid API key for double opt-in email delivery                                 | Optional            | Server          |
| `EMAIL_FROM`                        | Verified sender address for newsletter dispatches                                 | Optional            | Server          |
| `APP_BASE_URL`                      | Application base URL used in email confirmation links                             | Optional            | Server          |

> **Security Note**: Variables prefixed with `VITE_` are embedded into client JavaScript bundles and are publicly inspectable. Never store private database passwords, encryption keys, or administrative credentials in `VITE_` variables.

---

## Development and Validation

The project provides npm scripts for code quality, testing, and production builds:

| Command               | Action                                                                      |
| :-------------------- | :-------------------------------------------------------------------------- |
| `npm run dev`         | Starts the local Vite development server with hot module replacement        |
| `npm run build`       | Compiles the client bundle and generates the Nitro server production output |
| `npm run preview`     | Serves the production build locally for verification                        |
| `npm run lint`        | Runs ESLint across the codebase                                             |
| `npm run format`      | Formats all supported files using Prettier                                  |
| `npm test`            | Runs the automated test suite (`node scripts/run-tests.mjs`)                |
| `npx tsc --noEmit`    | Performs TypeScript static type checking                                    |
| `npx prisma generate` | Regenerates the Prisma Client matching `prisma/schema.prisma`               |

---

## Deployment

### Server Architecture and Nitro Runtime

SHEield AI compiles into a full-stack Nitro server bundle located in `.output/server/`. It can be hosted on Node.js container environments (Docker, AWS ECS, Google Cloud Run) or supported serverless platforms.

### Runtime Considerations

- **Python Subprocess Execution**: Online machine learning inference via `predict.py` executes as a child process. Standard container environments (e.g. Linux Docker containers with Python installed) support this workflow. Minimalist edge runtimes (such as Cloudflare Workers) do not support Python subprocess execution; on such platforms, the application automatically uses its built-in rule-based evaluation fallback.
- **Database Migrations**: In production environments, apply migrations using `npx prisma migrate deploy` prior to launching the container. Do not use `npx prisma db push --force-reset` in production as it destroys existing data.
- **Media Storage**: Cloud object storage requires server credentials (`FIREBASE_SERVICE_ACCOUNT_KEY` or `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY`). When absent, the application gracefully disables photo uploads and informs the user rather than failing silently.

---

## Security and Privacy

- **Session Separation**: User authentication (`sheield_session`) and administrator authentication (`sheield_admin_session`) use separate, isolated cookies. Administrator session claims are not accepted by standard user endpoints, and vice versa.
- **Role-Based Access Control**: Server functions enforce `USER`, `MODERATOR`, and `ADMIN` permission checks on all mutation handlers.
- **Server-Side Request Forgery (SSRF) Protection**: External URL fetchers validate requested domains and IP addresses against an SSRF guard, blocking loopback addresses (`127.0.0.1`, `localhost`), cloud metadata endpoints (`169.254.169.254`), private RFC1918 networks (`10.0.0.0/8`, `192.168.0.0/16`, `172.16.0.0/12`), and non-HTTP protocols.
- **Media Access Privacy**: Uploaded community images are stored in private cloud buckets and accessed exclusively through short-lived signed URLs (15-minute expiration). EXIF GPS metadata is stripped prior to storage.
- **Envelope Encryption**: Sensitive profile attributes and emergency SOS audit trails use AES-256-GCM authenticated encryption.
- **Responsible Disclosure**: To report a security vulnerability, contact `privacy@sheield.ai`. Do not publish credentials, private keys, or reproduction exploits on public forums.

---

## Known Limitations and Roadmap

### Current Limitations

- **Vehicle License Plate Recognition**: Relies on client-side Tesseract.js optical recognition and regular expressions. Glare, extreme angles, or non-standard fonts can affect recognition accuracy.
- **Emergency Notifications**: External SMS and phone dispatch require third-party gateway credentials; without an active provider, alerts are recorded to the database audit trail and displayed in-app.
- **Machine Learning Scope**: The XGBoost regression model is held in an audited disabled state due to limited longitudinal ground-truth records ($N=5$). Risk scoring operates via verified deterministic weighting and the Random Forest baseline.
- **Background Tracking**: The web application cannot maintain continuous location tracking when the browser tab is terminated or backgrounded by mobile OS power management.

### Roadmap

- Transition native Android prototype (`mobile-android/`) into a connected production client with background location services.
- Expand verified empirical NCRB dataset coverage across multi-year municipal compendiums (2018–2024) to satisfy ML governance criteria.
- Integrate Web Push Notifications and WebRTC emergency audio streaming for active journeys.

---

## Screenshots

The repository includes visual brand assets and mockups:

| Asset             | Path                          | Description                     |
| :---------------- | :---------------------------- | :------------------------------ |
| **Project Logo**  | `src/assets/logo.png`         | Official SHEield AI brand mark  |
| **Mobile Mockup** | `src/assets/phone-mockup.png` | Mobile view presentation mockup |

To add screenshots of running application views, capture PNG files from your local environment and place them in `docs/images/` using relative markdown links:

```markdown
![Dashboard View](docs/images/dashboard-preview.png)
```

---

## Contributing, Credits, and License

### Contributing

This repository is connected to Lovable. Contributors must avoid rewriting published Git history (rebasing, squashing pushed commits, or force-pushing), as this disrupts synchronization. All commits should maintain a working build state.

### License

No licence file is currently provided. All rights are reserved by the repository owners unless explicitly stated otherwise.
