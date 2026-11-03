<p align="center">
  <img src="src/assets/logo.png" alt="SHEield AI project logo" width="150" />
</p>

<h1 align="center">SHEield AI</h1>

<p align="center"><strong>A personal safety platform for women</strong></p>
<p align="center">Safety awareness · Community reporting · Emergency workflows</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#implementation-status">Feature Status</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#contributing">Contributing</a>
</p>

> **Development status:** Active prototype. Database-backed features coexist with demonstration interfaces and planned integrations. The application is not a monitored emergency service, and an SOS record does not establish that a contact or emergency responder has received an alert.

## Overview

SHEield AI explores how personal profiles, community observations, location context, and emergency workflows can work together in a women's safety application. Its long-term goal is to support informed travel decisions, discreet requests for help, and better access to local safety information.

The repository contains a full-stack web application, a browser-based mobile experience, and a native Android UI prototype. PostgreSQL and Prisma provide persistence for user profiles, community reports, notifications, journeys, and ride-verification records.

The name reflects the project's AI-assisted safety vision. Validated predictive risk models, live OCR, continuous journey monitoring, and automated emergency delivery remain development goals; the current interface should not be interpreted as evidence that those services are operational.

## Contents

- [Overview](#overview)
- [Problem and approach](#problem-and-approach)
- [Implementation status](#implementation-status)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Development commands](#development-commands)
- [Android application](#android-application)
- [Project organization](#project-organization)
- [Data model](#data-model)
- [Security and privacy](#security-and-privacy)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Maintainer and acknowledgments](#maintainer-and-acknowledgments)

## Problem and approach

Personal safety decisions often depend on information scattered across navigation tools, local news, messaging groups, and emergency contacts. During distress, finding the right information or contacting someone can become difficult.

SHEield AI brings these concerns into one product concept:

| Area | Intended purpose |
| --- | --- |
| Safety Intelligence | Present available community observations and environmental context with clear source limitations. |
| Safe Route | Explore route choices informed by documented safety factors alongside distance and travel time. |
| Journey Guardian | Support check-ins and, eventually, consent-based journey monitoring. |
| Ride Verification | Compare vehicle details with expected booking information and retain a verification history. |
| Silent SOS | Provide discreet activation and a traceable emergency-event workflow. |
| Community | Enable structured reporting, discussion, and moderated local awareness. |
| Safety Profile | Keep trusted contacts, medical information, and preferences in one place. |

## Implementation status

The distinctions below describe the source reviewed for this documentation. They do not certify a deployed environment or successful end-to-end delivery.

| Capability | Current state | Scope and limitations |
| --- | --- | --- |
| Email/password authentication | Implemented; hardening required | Registration, login, logout, signed JWT cookies, and password hashing exist. Recovery and account-linking flows require security fixes. |
| Firebase authentication | Integrated in source | Google and phone authentication depend on valid Firebase configuration. Server verification and linking require hardening. |
| Profile management | Database-backed | Personal details, addresses, trusted contacts, medical information, notification preferences, and privacy settings. |
| Dashboard | Mixed implementation | Loads persisted records alongside demonstration content and placeholder actions. |
| Community reports | Database-backed | Submission, confirmations, disputes, flags, and moderation handlers exist. Counter consistency and concurrency need improvement. |
| Safety Intelligence | Partially integrated | Queries community reports, supports optional GPS detection, and polls for updates. A validated historical safety baseline is not connected. |
| Weather | Optional integration | Server-side OpenWeather requests use configured credentials. Provider failures must not be presented as current conditions. |
| Maps and routing | Prototype / partial | Safety Intelligence embeds OpenStreetMap; other map controls include demonstrations. Incident overlays and risk-aware routing are incomplete. |
| SOS activation | Local event logging | Writes an incident and in-app notification. Contact delivery and emergency dispatch are not established by the current handler. |
| Ride verification | Demonstration with persistence | Uses predetermined booking details and simulated OCR; saves resulting records. It does not validate a vehicle against an official registry. |
| Journey Guardian | Prototype | Journey records and interface concepts exist. Continuous GPS monitoring and automated deviation detection are pending. |
| Safe zones and voice assistant | Prototype | Interfaces demonstrate intended workflows; production location and speech integrations are pending. |
| Browser mobile experience | Demonstration | Interactive screen flows primarily use local state and scripted behavior. |
| Native Android application | UI prototype | Compose screens and navigation exist; authenticated backend workflows and device integrations are incomplete. |
| Women-only chat and Safety News | Planned | Membership review, private conversations, and sourced news are proposed extensions, not documented here as shipped features. |
| Institutional analytics | Planned | Operational dashboards require validated data, authorization, and production services. |

**Demonstration data:** Some existing read handlers create sample contacts, journeys, reports, notifications, or ride history when records are empty. Treat these as fixtures, not real incidents or user activity. Removing automatic production seeding is a priority.

## Architecture

The connected web path uses TanStack Start server functions for application operations and Prisma for PostgreSQL access. The Android project and browser mobile demonstration are separate presentation prototypes; they do not yet establish a complete shared backend integration.

```mermaid
flowchart TD
    Web["Web application"] --> Server["TanStack Start server functions"]
    Server --> Auth["JWT sessions and Firebase verification"]
    Server --> ORM["Prisma data access"]
    ORM --> DB[("PostgreSQL")]
    Server --> Weather["OpenWeather: optional"]
    Web --> Map["OpenStreetMap embed"]
```

External data availability and successful database writes are separate concerns. In particular, writing an SOS event does not imply outbound notification delivery, and storing a ride result does not imply independent vehicle verification.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Web framework | React 19, TypeScript, TanStack Start, TanStack Router |
| Data fetching | TanStack Query |
| Styling and UI | Tailwind CSS 4, shadcn/ui and Radix UI primitives |
| Forms and validation | React Hook Form, Zod |
| Animation and charts | Motion, Recharts |
| Existing application icons | Lucide React |
| Server and build | TanStack Start server functions, Nitro, Vite |
| Persistence | PostgreSQL, Prisma 6 |
| Authentication | Firebase, jose, HTTP-only cookies, Web Crypto |
| Android | Kotlin, Jetpack Compose, Material 3, Navigation Compose |
| Code quality | ESLint, Prettier, TypeScript |

See [package.json](package.json) and the committed lockfile for dependency versions. This README uses the repository's existing logo; it adds no generated icons or decorative icon sets.

## Getting started

### Prerequisites

- A recent Node.js 22 release compatible with the pinned dependencies; Node.js 22.12 or newer is a suitable starting point for Vite 8.
- npm.
- A PostgreSQL database and permission to create the development schema.
- Firebase project configuration to exercise Google or phone sign-in.
- Android Studio and SDK 34 if working on the Android prototype.

### 1. Clone and install

Repository access is required if the project is private.

```bash
git clone https://github.com/sohamghosh1762-max/sheield-ai-safety-hub.git
cd sheield-ai-safety-hub
npm ci
```

### 2. Configure the environment

```bash
cp .env.example .env
```

Set `DATABASE_URL` and a unique, high-entropy `JWT_SECRET`. Configure Firebase and optional weather credentials as described below. Never commit the populated `.env` file.

### 3. Prepare a development database

```bash
npx prisma generate
npx prisma db push
```

`prisma generate` builds the client. `prisma db push` synchronizes the schema with the selected database; it does **not** create a versioned migration history. Use a disposable development database for this workflow. Review schema changes and establish reviewed migrations before production deployment.

### 4. Start the web application

```bash
npm run dev
```

Open the URL printed by Vite. Use the reported port rather than assuming a fixed port.

## Environment configuration

The repository's [.env.example](.env.example) is the configuration template.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma. |
| `JWT_SECRET` | Server-side signing secret; configure explicitly and never rely on a source-code fallback. |
| `VITE_FIREBASE_API_KEY` | Firebase web application configuration. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase authentication domain. |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project identifier for the web client. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket configuration. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender identifier. |
| `VITE_FIREBASE_APP_ID` | Firebase web application identifier. |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase measurement configuration, when used. |
| `FIREBASE_PROJECT_ID` | Firebase project identifier on the server. |
| `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | Server-side service-account configuration. |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Alternative service-account JSON or Base64 configuration supported by the source. |
| `OPENWEATHER_API_KEY` | Optional server-side credential for current weather conditions. |

`VITE_*` values can be included in browser bundles. Never place database credentials, JWT secrets, Firebase private keys, or server-only provider secrets in those variables. Firebase web configuration does not replace backend token verification or access controls.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Build the production application. |
| `npm run build:dev` | Build using development mode. |
| `npm run preview` | Preview the build locally. |
| `npx tsc --noEmit` | Run TypeScript checks separately. |
| `npm run lint` | Run ESLint. |
| `npm run format` | Format files with Prettier; modifies source files. |

The build script runs Vite; it is not a substitute for a separate TypeScript check. An automated test suite and CI checks remain priorities. Build and runtime success are not asserted by this document.

## Android application

The [mobile-android](mobile-android/) directory contains the native Compose prototype.

1. Open `mobile-android/` in Android Studio.
2. Install Android SDK Platform 34 and use the JDK required by the project's Gradle configuration.
3. Sync the Gradle project.
4. Select an emulator or device running Android API 24 or later.
5. Build and run the `app` configuration after resolving project resource and dependency requirements.

The declared target/compile SDK is 34 and the minimum SDK is 24. Manifest permissions express intended capabilities; they do not prove that runtime permission handling, camera processing, SMS delivery, or background tracking is implemented. Release signing and referenced launcher resources need review before distributing an APK.

## Project organization

| Path | Responsibility |
| --- | --- |
| `src/assets/` | Existing project logo, imagery, and illustrations. |
| `src/components/landing/` | Landing-page sections and navigation. |
| `src/components/dashboard/` | Community, ride verification, and Safety Intelligence views. |
| `src/components/ui/` | Shared UI primitives. |
| `src/routes/` | File-based web routes, layouts, and page components. |
| `src/lib/auth.server.ts` | Application authentication and session functions. |
| `src/lib/firebase-admin.server.ts` | Server-side Firebase token verification. |
| `src/lib/dashboard.server.ts` | Dashboard queries, SOS logging, and ride history. |
| `src/lib/community.server.ts` | Community reports and moderation operations. |
| `src/lib/safety-intelligence.server.ts` | Nearby-report queries and optional weather retrieval. |
| `src/lib/profile.server.ts` | Profile and preference mutations. |
| `src/lib/db.ts` | Prisma client access. |
| `src/generated/prisma/` | Generated Prisma client files. |
| `prisma/schema.prisma` | Database schema. |
| `mobile-android/` | Native Android UI prototype and Gradle configuration. |
| `public/` | Static assets. |
| `docs/` | Architecture, feature, API, and deployment documentation. |
| `.env.example` | Environment-variable template. |

Key web routes include `/`, `/login`, `/signup`, `/forgot-password`, `/dashboard`, `/profile`, and `/mobile`. Community and Safety Intelligence are dashboard views in the reviewed implementation.

## Data model

The authoritative model definitions are in [prisma/schema.prisma](prisma/schema.prisma).

| Model | Responsibility |
| --- | --- |
| `User` | Identity, profile fields, contacts, medical details, role, and preferences. |
| `LoginHistory` | Login-history records; some current metadata is placeholder text. |
| `PasswordReset` | Recovery tokens and expiration records. |
| `Session` | Session-shaped storage model; application authentication currently uses signed JWT cookies. |
| `Journey` | Persisted origin, destination, duration, distance, risk label, and status. |
| `Report` | Legacy dashboard and SOS incident records. |
| `Notification` | Persisted in-app notices. |
| `UserPreference` | Dashboard safety and location-sharing toggles. |
| `RideVerification` | Stored ride comparison results and history. |
| `CommunityReport` | Categorized community observations with location, severity, status, and counters. |
| `CommunityVerification` | Per-user report confirmations. |
| `CommunityDispute` | Per-user disputes. |
| `CommunityFlag` | Content flagged for moderation. |

A stored score or status is an application field, not evidence of a validated prediction or a guaranteed outcome. Community observations require source context and review.

## Security and privacy

The source includes JWT verification, HTTP-only session cookies, server functions, and Zod validation. These are foundations, not a production security certification. Validation also does not replace authorization or output filtering.

Priority hardening work identified during source review:

- Stop returning password-reset tokens to unauthenticated requesters; use secure, single-use recovery delivered through a verified channel.
- Link Firebase accounts only through verified identity claims and an ownership-verification process; remove unsigned development-token acceptance.
- Require a configured JWT signing secret and use a unique salt per password rather than the current fixed salt.
- Return explicitly selected client-safe fields, excluding password hashes and private identity attributes.
- Add session revocation, rate limiting, and tests for ownership and role checks.
- Correct community confirmation/dispute counters and concurrent updates.
- Replace demonstration fixtures and success messages with actual data and delivery outcomes.
- Review sensitive-data retention, encryption, permissions, consent, and incident-report privacy before deployment.

Do not commit credentials, private keys, personal medical data, exact location histories, or identifying incident details. Report security concerns privately to the maintainer rather than opening a public issue containing sensitive information.

## Roadmap

- [ ] Harden authentication, recovery, response filtering, and authorization.
- [ ] Remove automatic demo seeding and provide clear empty/error states.
- [ ] Add reviewed migrations, automated tests, and CI build/type/lint checks.
- [ ] Implement SOS contact delivery with retries, delivery status, and escalation rules.
- [ ] Integrate interactive maps, incident overlays, and documented geographic datasets.
- [ ] Develop and evaluate a reproducible safety-scoring methodology before displaying predictive claims.
- [ ] Add consent-based journey telemetry and device-side background monitoring.
- [ ] Replace simulated OCR with camera capture and measured plate-recognition performance.
- [ ] Build reviewed women-only membership, moderated chat, and privacy-preserving groups.
- [ ] Add sourced Safety News with publication dates, corrections, and moderation.
- [ ] Connect the Android client to authenticated backend workflows and prepare release signing.
- [ ] Develop role-based institutional analytics using appropriately anonymized data.

## Contributing

Contributions should address a defined problem and include verification proportional to the change.

1. Obtain repository access and read [AGENTS.md](AGENTS.md).
2. Create a feature branch from the current main branch.
3. Keep changes focused and document schema or configuration changes.
4. Run the applicable build, TypeScript, and lint checks; include meaningful tests for security-sensitive behavior.
5. Open a pull request explaining the resulting behavior, verification performed, and remaining limitations.

This repository is connected to Lovable. Follow its repository instructions and avoid rewriting published Git history.

## License

The supplied draft mentions MIT licensing, but a license grant must be established by the repository's actual license file and the rights holder. Do not assume MIT or other reuse permissions until the maintainer confirms and includes the applicable license.

## Maintainer and acknowledgments

**Repository maintainer:** [Soham Ghosh](https://github.com/sohamghosh1762-max)

**Repository:** [sohamghosh1762-max/sheield-ai-safety-hub](https://github.com/sohamghosh1762-max/sheield-ai-safety-hub)

Thanks to the contributors and maintainers of the open-source frameworks and libraries used in this project. The existing SHEield AI branding is retained as a project asset; no new logo or AI-generated icons are introduced in this README.
