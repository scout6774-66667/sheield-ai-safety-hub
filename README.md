<p align="center">
  <img src="src/assets/logo.png" alt="SHEield AI Logo" width="180" />
</p>

# SHEield AI

**Personal Safety Platform & Community Intelligence Ecosystem**

SHEield AI is a comprehensive women's personal safety platform designed to bridge the gap between reactive emergency alarms and proactive situational security. Rather than relying solely on a conventional panic button triggered during an active crisis, SHEield AI unifies risk-weighted travel intelligence, journey tracking, pre-boarding vehicle verification, crowdsourced incident reporting, trusted contact coordination, and server-enforced, women-only community circles into a single accessible platform.

> **Important Safety Notice**: SHEield AI provides software-assisted information sharing, risk awareness heuristics, and emergency coordination workflows. It **does not guarantee physical safety**, predict criminal actions with absolute certainty, or replace official public safety and emergency dispatch services (such as police, medical, or municipal emergency hotlines). In immediate life-threatening emergencies, users must always contact local emergency services directly whenever feasible.

### Development Status

SHEield AI is an **active engineering prototype and open technology demonstration**:

- **Full-Stack Web Application**: Fully operational full-stack web platform built on React 19, TanStack Start, Nitro server runtime, Tailwind CSS 4, and PostgreSQL via Prisma ORM. Server functions enforce authentication, session cookies, database transactions, and data sanitization.
- **Browser-Based Mobile Simulator**: An interactive in-browser demonstration (`/mobile`) modeling responsive mobile views, screen transitions, and client-side device simulations.
- **Native Android Application**: An independent Kotlin and Jetpack Compose mobile project (`mobile-android/`) demonstrating native UI layouts and design system implementations; it operates currently as an offline UI prototype with no active network client configured.
- **AI & Algorithmic Capabilities**: Risk-scoring features operate on transparent deterministic algorithms, multi-factor weighting heuristics, and historical crime baselines. The repository **does not contain proprietary trained machine learning models, inference runtimes, or production computer vision pipelines**; advanced predictive machine learning remains a development roadmap goal.

---

## Table of Contents

- [1. Branded Project Introduction](#1-branded-project-introduction)
- [2. Detailed Project Overview](#2-detailed-project-overview)
- [3. Problem Statement](#3-problem-statement)
- [4. Objectives and Scope](#4-objectives-and-scope)
- [5. User Roles and Permissions](#5-user-roles-and-permissions)
- [6. Major Module Breakdown](#6-major-module-breakdown)
  - [6.1 Authentication and Account Access](#61-authentication-and-account-access)
  - [6.2 Safety Dashboard (Home)](#62-safety-dashboard-home)
  - [6.3 Safety Intelligence Hub](#63-safety-intelligence-hub)
  - [6.4 AI Safe Route Planner](#64-ai-safe-route-planner)
  - [6.5 Journey Guardian](#65-journey-guardian)
  - [6.6 Silent SOS Emergency Workflow](#66-silent-sos-emergency-workflow)
  - [6.7 Ride Verification and OCR Workflow](#67-ride-verification-and-ocr-workflow)
  - [6.8 Safe Zone Finder](#68-safe-zone-finder)
  - [6.9 Incident Reporting (Legacy Dashboard Reports)](#69-incident-reporting-legacy-dashboard-reports)
  - [6.10 Community Safety Network](#610-community-safety-network)
  - [6.11 Her Community: Women-Only Network and Chat](#611-her-community-women-only-network-and-chat)
  - [6.12 Safety News Portal](#612-safety-news-portal)
  - [6.13 Voice Emergency Assistant](#613-voice-emergency-assistant)
  - [6.14 User Safety Profile and Emergency Preferences](#614-user-safety-profile-and-emergency-preferences)
  - [6.15 Administrative and Moderation Workflows](#615-administrative-and-moderation-workflows)
  - [6.16 Browser-Based Mobile Simulator](#616-browser-based-mobile-simulator)
  - [6.17 Native Android Application](#617-native-android-application)
- [7. Implementation-Status Matrix](#7-implementation-status-matrix)
- [8. System Architecture](#8-system-architecture)
- [9. Important Data Flows](#9-important-data-flows)
- [10. Technology Stack](#10-technology-stack)
- [11. Project Directory Structure](#11-project-directory-structure)
- [12. Database Design and Schema Reference](#12-database-design-and-schema-reference)
- [13. Installation and Local Setup](#13-installation-and-local-setup)
- [14. Environment Variables Configuration](#14-environment-variables-configuration)
- [15. Development and Verification Commands](#15-development-and-verification-commands)
- [16. Android Application Setup](#16-android-application-setup)
- [17. Deployment Considerations](#17-deployment-considerations)
- [18. Security and Privacy Architecture](#18-security-and-privacy-architecture)
- [19. Known Technical Limitations](#19-known-technical-limitations)
- [20. Engineering Roadmap](#20-engineering-roadmap)
- [21. Static Visual Assets](#21-static-visual-assets)
- [22. Contributing Guidelines](#22-contributing-guidelines)
- [23. License and Credits](#23-license-and-credits)

---

## 1. Branded Project Introduction

Women navigating urban environments frequently confront safety challenges alone: poorly lit streets, isolated transit stops, unverified ride-hail vehicles, and a lack of timely information regarding localized security concerns. When distress arises, physical barriers, social anxiety, or immediate danger often make placing a phone call impossible.

SHEield AI addresses this reality by integrating personal safety tools into daily routines. Built with a responsive, modern web application and an accessible design language, the platform offers proactive insights before travel commences, monitoring during the trip, verification before stepping into transit vehicles, and an emergency activation mechanism when immediate assistance is required.

---

## 2. Detailed Project Overview

### Motivation

Traditional safety systems operate reactively: they wait for a crime or emergency to occur before alerting responders. In contrast, preventative safety focuses on situational awareness—informing individuals about environmental factors (such as street lighting, crowd density, transit options, and historical safety records) before they embark on a journey.

### Target Audience

- **Daily Commuters & Shift Workers**: Individuals travelling late at night or navigating poorly lit urban corridors.
- **Students & Campus Residents**: Young women travelling across university campuses and surrounding residential areas.
- **Solo Travelers & Relocating Professionals**: Individuals entering unfamiliar neighborhoods seeking verified safe havens and community advice.
- **Trusted Circle & Guardians**: Family members and designated contacts who require reassurance and timely notifications during emergencies.
- **Community Safety Moderators**: Trusted community members and coordinators responsible for curating incident reports, maintaining safe discussion circles, and upholding guidelines.

### Unified Safety Workflow Ecosystem

SHEield AI connects four functional layers:

1. **Personal Safety Profiles**: Secure storage for emergency contacts, medical notes, blood group, allergies, address details, and granular privacy controls.
2. **Local Observations & Intelligence**: Integration of historical municipal crime statistics, open-source environmental weather conditions, and member-verified community reports.
3. **Travel & Transit Workflows**: Pre-ride license plate verification against booking records and structured safe route comparison.
4. **Emergency Escalation**: Single-tap SOS event creation, audit trail generation, and in-app emergency alert dispatching.

### Multi-Platform Structure and Backend Connectivity

| Platform Layer          | Technology Base                                 | Backend Connection Status    | Primary Role                                                                                               |
| ----------------------- | ----------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Web Application**     | React 19, TanStack Start, Nitro, Tailwind CSS 4 | **Connected (Live)**         | Complete desktop/tablet/mobile web platform communicating directly with PostgreSQL via server functions.   |
| **Mobile Simulator**    | React 19, Motion, Lucide React (`/mobile`)      | **Client Simulation**        | Browser-rendered phone mockup for demonstrating mobile responsive layouts and UI interactions.             |
| **Android Application** | Kotlin, Jetpack Compose, Material Design 3      | **Disconnected (Prototype)** | Standalone native Android client structure; UI screens are implemented with local mock states.             |
| **Data & Persistence**  | PostgreSQL, Prisma ORM 6.x                      | **Connected (Live)**         | Normalized relational persistence with foreign keys, cascading deletions, unique constraints, and indexes. |

### The Scope of "AI" in SHEield AI

The term "AI" in SHEield AI represents the **long-term design vision and current heuristic scoring engine**, rather than deployed deep neural networks:

- **What is Implemented**: Transparent, deterministic mathematical scoring algorithms (`calculateContextualSafetyScore`) combining historical crime baselines, open-source weather observations, localized community reports, and temporal multipliers (e.g., night-time travel risk adjustments).
- **What is Planned**: Integration with computer vision models for automated camera license plate recognition (OCR), machine learning route optimization, and natural language threat classification for community posts.

---

## 3. Problem Statement

SHEield AI addresses several critical vulnerabilities in personal security and urban navigation:

1. **Fragmented Safety Information**: Incident reports, municipal safety advisories, lighting assessments, and transit alerts reside in separate, disconnected platforms, making comprehensive trip evaluation difficult.
2. **Delayed and Unverified Local Updates**: Traditional news and social media channels frequently report incidents hours or days after they occur, lacking location-specific tags and community verification.
3. **Emergency Activation Friction**: In moments of physical distress or coercion, unlocking a device, navigating to a dialer, or placing a voice call is often dangerous or unfeasible.
4. **Transit & Vehicle Uncertainty**: Commuters boarding rideshares or taxis face the risk of vehicle spoofing, incorrect driver dispatch, or fake license plates without a quick comparison tool.
5. **Lack of Safe, Moderated Community Havens**: Public social platforms often expose women seeking advice to harassment, doxxing, or unsolicited contact, necessitating a privacy-first, moderated environment.
6. **Privacy vs. Safety Paradox**: Users hesitate to adopt safety platforms when forced to disclose exact real-time GPS locations, home addresses, or government identification documents publicly.

---

## 4. Objectives and Scope

### Immediate Engineering Objectives (Current Prototype)

- Centralize personal safety preferences, trusted contacts, and emergency profiles in a secure, relational database.
- Provide a responsive Safety Dashboard summarizing user status, active journeys, and localized safety observations.
- Build an evidence-based Safety Intelligence scoring engine that weights multiple factors and explicitly displays data quality and missing inputs.
- Implement a pre-ride vehicle verification tool comparing user-entered license plates against expected ride-hail booking records.
- Implement a verified, women-only community space ("Her Community") with server-enforced membership status (`PENDING`, `APPROVED`, etc.), moderated discussion circles, and authenticated group chat.
- Ingest and display verified safety news articles while protecting the server against Server-Side Request Forgery (SSRF) when parsing external URLs.
- Provide an emergency SOS logging mechanism that persists emergency events and in-app alerts within PostgreSQL.

### Long-Term Objectives (Future Scope)

- Integrate telecommunication gateways (e.g., Twilio, AWS SNS) to deliver direct cellular SMS and automated voice calls to emergency contacts.
- Integrate Next-Generation 911 / Public Safety Answering Point (PSAP) APIs for authorized law enforcement dispatch.
- Deploy native camera optical character recognition (OCR) using on-device machine learning (e.g., Google ML Kit).
- Establish real-time background GPS tracking with continuous geofence monitoring and automated route deviation alarms.
- Train predictive spatio-temporal machine learning models on validated municipal open datasets to project dynamic risk scores.

---

## 5. User Roles and Permissions

SHEield AI enforces access controls across database models and server functions:

```
Unauthenticated Visitor
   └── Landing Page, Sign Up, Login, Forgot Password
         │
         ▼
Authenticated User (role = "USER")
   ├── Dashboard, Safety Intelligence, Ride Verification, Safe Zones
   ├── Profile Management, Emergency Contacts, Medical Preferences
   ├── Silent SOS Trigger (Logs DB Event & Notification)
   ├── Community Incident Reporting (Create, Verify, Dispute, Flag)
   └── Apply for "Her Community" Membership
         │
         ▼
Her Community Member (CommunityMemberProfile.status = "APPROVED")
   ├── Browse Women-Only Circles & Posts
   ├── Post Discussions, Safety Reports, and News Shares
   ├── Join Circles & Participate in Persistent Group Chat
   └── Support, Comment, Bookmark, and Follow Members
         │
         ▼
Community Moderator (is_moderator = true / role = "MODERATOR")
   ├── Review & Approve/Reject/Suspend Membership Applications
   ├── Moderate Community Posts (Pin, Unpin, Remove)
   ├── Delete Abusive Chat Messages
   ├── Review Content Reports & Update Community Safety Report Statuses
   └── Ingest and Publish Sourced Safety News Articles
         │
         ▼
Administrator (role = "ADMIN")
   └── Complete System Access & Database Administrative Management
```

### Detailed Permission Matrix

| Capability                               | Unauthenticated | User (`USER`) | Pending Member | Approved Member | Moderator | Admin  |
| ---------------------------------------- | :-------------: | :-----------: | :------------: | :-------------: | :-------: | :----: |
| View Landing & Auth Pages                |       Yes       |      Yes      |      Yes       |       Yes       |    Yes    |  Yes   |
| View Safety Dashboard & Intelligence     |       No        |      Yes      |      Yes       |       Yes       |    Yes    |  Yes   |
| Trigger Silent SOS                       |       No        |      Yes      |      Yes       |       Yes       |    Yes    |  Yes   |
| Submit / Verify Community Safety Reports |       No        |      Yes      |      Yes       |       Yes       |    Yes    |  Yes   |
| Apply for Her Community Membership       |       No        |      Yes      |  View Status   |     Active      |  Active   | Active |
| Read Her Community Posts & Circles       |       No        |      No       |       No       |       Yes       |    Yes    |  Yes   |
| Send Chat Messages in Circle Rooms       |       No        |      No       |       No       |       Yes       |    Yes    |  Yes   |
| Review Membership Applications           |       No        |      No       |       No       |       No        |    Yes    |  Yes   |
| Pin / Remove Community Posts             |       No        |      No       |       No       |       No        |    Yes    |  Yes   |
| Publish Sourced Safety News              |       No        |      No       |       No       |       No        |    Yes    |  Yes   |

_Note: Role fields exist on `User.role` and `CommunityMemberProfile.is_moderator`. Server functions systematically verify cookie sessions and membership status before resolving queries or executing mutations._

---

## 6. Major Module Breakdown

### 6.1 Authentication and Account Access

- **Purpose**: Authenticate users, manage active sessions, protect private health and safety records, and link identity providers.
- **User Interaction**: Registration form, login form, Firebase Google sign-in button, Firebase phone OTP verification modal, and password recovery interface.
- **Inputs**: Email, password, phone number, full name, Firebase ID tokens, and password reset tokens.
- **Processing**:
  - Validates inputs via Zod schemas (`registerSchema`, `loginSchema`).
  - Hashes passwords using Web Crypto PBKDF2 (100,000 iterations of SHA-256 with static salt `sheield-ai-safety-salt-2026`).
  - Verifies Firebase ID tokens server-side using the Firebase Admin SDK (`verifyFirebaseIdToken`).
  - Issues signed JSON Web Tokens (JWT) using `jose` with HS256 algorithm and 7-day expiration.
  - Sets an `HttpOnly`, `SameSite=Lax`, `Secure` session cookie named `sheield_session`.
- **Stored Data**: `User` table, `Session` table, `LoginHistory` table (IP, device, browser, timestamp), and `PasswordReset` table.
- **Output**: Authenticated session cookie, user identity profile, and redirection to the Safety Dashboard.
- **Status**: **Implemented**.
- **Limitations**: Password hashing utilizes a static salt rather than per-user salting or modern memory-hard functions (e.g., Argon2id). Password reset generates a token in PostgreSQL but does not dispatch external emails because no SMTP provider is integrated.

### 6.2 Safety Dashboard (Home)

- **Purpose**: Serve as the operational hub summarizing personal safety status, active trips, recent incident alerts, and quick emergency actions.
- **User Interaction**: Metric cards, active journey table, safety alert cards, quick-toggle safety preferences, and one-click SOS button.
- **Inputs**: Authenticated user session cookie.
- **Processing**: Calls `getDashboardData` server function. Reads user preferences, journeys, reports, and notification relations from PostgreSQL. Automatically seeds default demonstration preferences, emergency contact ("Mom"), example journeys, and sample reports if the database tables for that user are completely empty.
- **Stored Data**: Reads from `User`, `Journey`, `Report`, `Notification`, and `UserPreference`.
- **Output**: Rendered dashboard panels with personal safety score, emergency contact counts, recent activity feeds, and active journey lists.
- **Status**: **Implemented (with Auto-Seeding)**.
- **Limitations**: Displays auto-seeded baseline records if no real records exist for that user. Realtime updates rely on user navigation or page reloads rather than persistent WebSocket connections.

### 6.3 Safety Intelligence Hub

- **Purpose**: Provide a contextual, evidence-based safety assessment of an area combining historical crime data, open environmental observations, and localized community reports.
- **User Interaction**: Search input for city/area name, "Use My Location" GPS button, distance radius filter pills (5 km, 10 km, 15 km), factor weight breakdown tabs, and dynamic Leaflet GIS map.
- **Inputs**: Latitude, longitude, area name, and filter radius.
- **Processing**:
  - Validates coordinates with Zod (`safetyQueryInputSchema`).
  - Queries `HistoricalCrimeRecord` table for metropolitan/district crime rates and baseline safety indices.
  - Queries `CommunityReport` table for reports within the radius, calculating true Haversine distance and severity counts.
  - Fetches live environmental weather from the free, open-source Open-Meteo API (temperature, precipitation, weather code, visibility).
  - Executes `calculateContextualSafetyScore` in `src/lib/safety-scoring-engine.ts`: dynamically adjusts factor weights if data sources are missing, applies temporal night risk penalties (between 20:00 and 05:00), and flags data quality as `available`, `partial`, or `unavailable`.
- **Stored Data**: Reads `HistoricalCrimeRecord` and `CommunityReport`; can cache snapshots in `SafetyAssessmentSnapshot`.
- **Output**: Area safety score (0–100), composite confidence level, factor contribution charts, Leaflet map markers, and actionable safety advisories.
- **Status**: **Implemented**.
- **Limitations**: Traffic congestion data is marked as unavailable because commercial traffic sensor APIs are not configured. Historical crime data is benchmarked from reference municipal statistics rather than a real-time police CAD feed.

### 6.4 AI Safe Route Planner

- **Purpose**: Compare prospective transit paths between two locations based on composite environmental safety factors rather than travel time alone.
- **User Interaction**: Origin and destination input fields, route comparison cards, and interactive map preview.
- **Inputs**: Origin text, destination text, travel mode (Walking, Transit, Driving).
- **Processing**: Demonstrates route risk evaluation logic (`planSaferRouteWithContext`) incorporating lighting, verified incident reports, transit hub proximity, and safe haven waypoints. Generates structured route options with calculated risk badges ("Recommended - Well Lit", "Faster - Moderate Risk").
- **Stored Data**: Writes completed route selections to the `Journey` table.
- **Output**: Side-by-side comparison cards showing duration, distance, risk level, lighting score, and waypoint highlights.
- **Status**: **Prototype & Heuristic Engine**.
- **Limitations**: Does not connect to live turn-by-turn commercial navigation engines (e.g., Mapbox Directions or Google Directions API). Map routing lines and alternative routes utilize curated waypoint coordinates rather than real-time dynamic traffic routing.

### 6.5 Journey Guardian

- **Purpose**: Monitor active user trips, record start/end times, and establish a framework for safety check-ins and deviation alerts.
- **User Interaction**: View active journeys list, mark journey as completed, and view journey risk classification.
- **Inputs**: Journey origin, destination, estimated duration, distance, and risk rating.
- **Processing**: Stores trip segments in the `Journey` table. Evaluates trip status (`Active`, `Completed`).
- **Stored Data**: `Journey` table (linked to `User.id`).
- **Output**: Visual trip card with origin-destination breadcrumbs, duration counters, and completion controls.
- **Status**: **Partially Connected (Database Tracking)**.
- **Limitations**: Lacks a persistent background GPS tracking worker, automated geofence deviation detection, and automated scheduled SMS escalation if an arrival check-in is missed.

### 6.6 Silent SOS Emergency Workflow

- **Purpose**: Enable rapid, low-friction emergency alerting from the dashboard or navigation header.
- **User Interaction**: One-click "SOS Emergency" button or red emergency trigger card with immediate confirmation modal.
- **Inputs**: User click event and authenticated session cookie.
- **Processing**:
  - Invokes `triggerSosAlert` server function.
  - Verifies JWT authentication.
  - Creates a critical record in the `Report` table (`title: "Emergency SOS Triggered"`, `risk_level: "High Risk"`).
  - Creates an unread emergency notification in the `Notification` table.
- **Stored Data**: `Report` and `Notification` tables in PostgreSQL.
- **Output**: Success confirmation response, creation of database audit records, and UI visual emergency state.
- **Status**: **Implemented (Local Persistence)**.
- **Limitations**: **The handler writes records to PostgreSQL only.** It does NOT send SMS messages via cellular gateways, trigger automated telephony calls, or dispatch emergency services. External delivery gateways are not integrated into the prototype.

### 6.7 Ride Verification and OCR Workflow

- **Purpose**: Verify ride-hail vehicle license plates and driver credentials before boarding to prevent entering unverified or fraudulent vehicles.
- **User Interaction**: Manual vehicle license plate input, "Scan Plate with Camera" simulated OCR button, scenario toggle ("Match" vs "Mismatch"), and verification history tab.
- **Inputs**: Vehicle license plate string, driver name, provider name, and optional pickup/destination locations.
- **Processing**:
  - Compares the entered or scanned plate against expected booking data (`bookedRide: WB06AB1234`).
  - Simulates camera scanning via timed UI steps (`setTimeout` camera active 2.0s -> AI OCR processing 2.5s) returning the plate string based on the selected demo scenario.
  - Calculates a composite verification score (e.g., 98/100 for verified match; 32/100 for mismatch).
  - Persists the result via `saveRideVerification` server function.
- **Stored Data**: `RideVerification` table (vehicle number, driver name, ride provider, status, safety score, timestamp, user ID).
- **Output**: Match/Mismatch alert banner, vehicle safety checklist (model, color, driver rating), and verification history table.
- **Status**: **Implemented Workflow (Simulated OCR)**.
- **Limitations**: OCR scanning is a client-side timer simulation rather than a live on-device camera computer vision pipeline. The expected booking is a predefined in-memory object rather than an authenticated OAuth connection to commercial ride-hailing APIs (Uber, Ola, Lyft). A plate match confirms identity consistency with booking data, not absolute passenger safety.

### 6.8 Safe Zone Finder

- **Purpose**: Index and display nearby verified emergency infrastructure and designated safe havens.
- **User Interaction**: Safe haven category list, filter pills (Police Stations, Hospitals, 24/7 Pharmacies, Transit Hubs), and map markers.
- **Inputs**: User selected city/area coordinates.
- **Processing**: Filters and displays curated safe haven facilities (e.g., Kolkata Police Headquarters, Apollo Gleneagles Hospital, Park Street Metro Station) with distance and contact numbers.
- **Stored Data**: Displayed from curated geographical datasets and community-verified safe haven reports.
- **Output**: Facility cards with address, emergency phone number, distance, and direct dial action.
- **Status**: **Demonstration Interface**.
- **Limitations**: Operates on curated reference locations. Does not currently query live Google Places or OpenStreetMap Overpass APIs for worldwide dynamic safe haven discovery.

### 6.9 Incident Reporting (Legacy Dashboard Reports)

- **Purpose**: Allow individual users to record personal safety concerns and route hazards directly from the main dashboard.
- **User Interaction**: Quick incident modal or report form.
- **Inputs**: Title, location string, approximate distance, and risk severity (`High Risk`, `Important`, `Moderate`).
- **Processing**: Persists records directly to the `Report` table associated with the user's ID.
- **Stored Data**: `Report` table.
- **Output**: Recent Reports list on the main dashboard.
- **Status**: **Implemented**.
- **Limitations**: Legacy reports are stored with pre-formatted relative strings (`time_ago`, `distance_away`) rather than raw coordinates and ISO timestamps. Modern incident reporting is handled by the Community Safety Network.

### 6.10 Community Safety Network

- **Purpose**: Crowd-sourced neighborhood incident reporting system where community members report hazards and collectively verify or dispute them.
- **User Interaction**: "Community Safety" tab with report feed, category filter badges, incident submission modal, and "Verify" / "Dispute" / "Flag" buttons.
- **Inputs**: Category (`POOR_LIGHTING`, `SUSPICIOUS_ACTIVITY`, `HARASSMENT`, `UNSAFE_ROAD`, etc.), title, description, location name, coordinates, and optional evidence URL.
- **Processing**:
  - Validates submission and persists to `CommunityReport` table with default `PENDING` status.
  - Users can confirm observations (creates `CommunityVerification`, increments `verification_count`).
  - Users can dispute observations with a reason (creates `CommunityDispute`, increments `dispute_count`).
  - Users can flag inappropriate content (creates `CommunityFlag`).
  - Authors can delete their own reports; moderators can update report statuses (`VERIFIED`, `RESOLVED`, `REJECTED`).
- **Stored Data**: `CommunityReport`, `CommunityVerification`, `CommunityDispute`, `CommunityFlag` tables.
- **Output**: Crowd-verified safety incident feed with verification badges and Leaflet map pins.
- **Status**: **Implemented**.
- **Limitations**: Verification and dispute counters are currently updated via transactional increments; high-concurrency race condition protections (e.g., Redis distributed locks) are not yet integrated.

### 6.11 Her Community: Women-Only Network and Chat

- **Purpose**: Provide a protected, server-enforced, women-only community space for local connection, peer support, safety discussions, and moderated circle chat.
- **User Interaction**:
  - Dedicated dashboard view (`HerCommunityView`) matching the warm ivory and deep plum reference design.
  - 4 Navigation Tabs: **Community Feed**, **Chat Rooms**, **My Groups**, and **Saved**.
  - Left Column: "Your circles" card with real member and unread counts, and "LIVE CHAT" recent message preview.
  - Center Column: Post Composer (Discussion, Safety Report, Share News), feed filter pills (All posts, Following, Nearby), and post cards with Support reactions, real comment drawer, and bookmarks.
  - Right Column: Sourced Safety News preview card and "Your privacy matters" card.
  - Membership Application Modal, Guidelines Modal, and Moderator Review Drawer.
- **Inputs**: Membership application answers (display name, purpose, pledge), post content, comments, reactions, and chat messages.
- **Processing**:
  - Enforces 5-state membership workflow (`NOT_APPLIED`, `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED`).
  - Server functions verify `APPROVED` status before returning private posts, circles, or chat history.
  - Chat rooms utilize authenticated 4-second polling with message length validation (1–1000 characters) and rate limiting (maximum 10 messages per minute).
  - Support reactions are strictly unique per-user via `CommunityPostReaction` unique constraints.
  - Public author payloads return only safe display fields (`displayName`, `avatarUrl`, `isModerator`).
- **Stored Data**: `CommunityMemberProfile`, `CommunityGroup`, `CommunityGroupMember`, `CommunityPost`, `CommunityPostComment`, `CommunityPostReaction`, `CommunityPostBookmark`, `CommunityFollow`, `CommunityChatMessage`, `CommunityChatReadState`, `CommunityBlock`, and `CommunityContentReport`.
- **Output**: Private community feed, interactive group chat rooms, bookmark collections, and moderator application queues.
- **Status**: **Implemented**.
- **Limitations**: Real-time chat operates via authenticated short polling rather than WebSockets. Membership approval relies on moderator manual review; automated gender verification is intentionally excluded to prevent intrusive document uploads or unreliable facial analysis.

### 6.12 Safety News Portal

- **Purpose**: Curate and distribute verified women's safety briefings, legal rights updates, transit advisories, and policy announcements.
- **User Interaction**:
  - Right sidebar preview card on the community page with publisher name, published time, and external source link.
  - Full-page Safety News hub (`/safety-news` and `SafetyNewsTabView`) with category filters, keyword search, bookmarks, and pagination.
  - Moderator article creation drawer with automated URL metadata ingestion.
- **Inputs**: External article URL, title, summary, publisher name, location tag, and category.
- **Processing**:
  - Fetches URL Open Graph metadata through a dedicated SSRF-safe utility (`src/lib/ssrf.ts`) that strictly prohibits private IPv4/IPv6 ranges, loopback addresses, cloud metadata endpoints, enforces 5-second timeouts, and caps response payloads at 100 KB.
  - Persists reviewed articles with status `PUBLISHED`.
  - Supports user bookmarks in `SafetyNewsBookmark`.
- **Stored Data**: `SafetyNewsArticle` and `SafetyNewsBookmark` tables.
- **Output**: Verified news articles with content warnings, publication timestamps, and external source links.
- **Status**: **Implemented**.
- **Limitations**: Articles are ingested through moderator curation and RSS/URL metadata parsing; an automated real-time multi-agency wire service aggregator is not currently connected.

### 6.13 Voice Emergency Assistant

- **Purpose**: Provide a hands-free voice interface concept for triggering emergency actions, reading safety alerts, or navigating without touch interaction.
- **User Interaction**: "Voice Assistant" card on the dashboard with animated microphone state, trigger phrases ("Help Me", "Safe Route Home", "Verify Cab"), and speech simulation log.
- **Inputs**: Audio input simulation clicks and voice trigger commands.
- **Processing**: Simulates voice recognition workflows and outputs structured text responses.
- **Stored Data**: None.
- **Output**: Visual transcript of simulated voice dialogue and synthesized responses.
- **Status**: **UI Prototype & Concept Demonstration**.
- **Limitations**: Does not connect to live Web Speech API, server-side speech-to-text models (Whisper), or on-device audio keyword spotters. It does not perform autonomous emergency calling.

### 6.14 User Safety Profile and Emergency Preferences

- **Purpose**: Allow users to manage identity, address details, medical information, multi-contact emergency lists, notification preferences, and privacy toggles.
- **User Interaction**: Tabbed profile management page (`/profile`) covering Personal Details, Address, Emergency Contacts, Medical Information, Security, Notifications, and Privacy.
- **Inputs**: Full name, username, phone, date of birth, blood group, allergies, medical conditions, emergency contacts JSON array, notification flags, and privacy flags.
- **Processing**: Validates inputs via Zod and executes transactional updates in `src/lib/profile.server.ts`. Verifies old password with PBKDF2 before applying password updates.
- **Stored Data**: `User` table columns and `emergency_contacts` JSON field.
- **Output**: Updated profile settings and confirmation toasts.
- **Status**: **Implemented**.
- **Limitations**: Medical data and address fields are stored as standard database strings; column-level field encryption at rest is recommended for production environments.

### 6.15 Administrative and Moderation Workflows

- **Purpose**: Enable designated moderators and administrators to uphold community safety, review membership applications, remove harmful content, and resolve incident disputes.
- **User Interaction**:
  - Community Moderator Review Drawer (`CommunityModeratorModal`) for approving or rejecting membership requests.
  - Post moderation controls (Pin post, Remove post).
  - Incident report status updater (`updateCommunityReportStatus`).
  - Report / Block modal (`CommunityBlockReportModal`) logging entries to `CommunityContentReport`.
- **Inputs**: Moderator user session, application IDs, post IDs, and moderation decision notes.
- **Processing**: Verifies `is_moderator = true` or `role IN ('MODERATOR', 'ADMIN')` before applying status changes in PostgreSQL.
- **Stored Data**: `CommunityMemberProfile`, `CommunityPost`, `CommunityContentReport`, and `CommunityReport`.
- **Output**: Instant status updates, application approval/rejection, and removal of offending records.
- **Status**: **Implemented (Moderator Controls)**.
- **Limitations**: Moderation is embedded within context-sensitive modal drawers and server functions rather than an independent enterprise multi-tenant administrative portal.

### 6.16 Browser-Based Mobile Simulator

- **Purpose**: Demonstrate responsive mobile workflows, bottom-sheet navigations, and smartphone touch interactions within a desktop browser.
- **User Interaction**: Interactive phone bezel at `/mobile` with functional navigation bar, screen drawer, simulated battery/Wi-Fi status bar, and switchable mobile screens.
- **Inputs**: Touch/click events on mobile UI elements.
- **Processing**: Manages screen state using local React state (`ScreenType`). Demonstrates mobile layouts for splash, onboarding, login, dashboard, SOS, safe route, and profile.
- **Stored Data**: Local component state.
- **Output**: Responsive visual presentation of mobile user journeys.
- **Status**: **Interactive UI Demonstration**.
- **Limitations**: Operates with client-side demonstration data. It does not interface with native device hardware (GPS chips, accelerometers, cellular radios).

### 6.17 Native Android Application

- **Purpose**: Deliver a native mobile implementation of SHEield AI using modern Android standards.
- **User Interaction**: Single-Activity Jetpack Compose application (`MainActivity.kt`) with splash screen, onboarding pager, login, dashboard, safe route, guardian, ride verification, and emergency SOS screens (`Screens.kt`).
- **Inputs**: Touch interactions, text inputs, and navigation transitions.
- **Processing**: Renders Material Design 3 components, manages navigation state with `NavHost`, and applies brand typography and color palettes (`Theme.kt`, `Color.kt`). Declares Android permissions for `INTERNET`, `ACCESS_FINE_LOCATION`, `CAMERA`, `RECORD_AUDIO`, `SEND_SMS`, and `CALL_PHONE` in `AndroidManifest.xml`.
- **Stored Data**: In-memory UI state.
- **Output**: Rendered Android application screens.
- **Status**: **Offline UI Prototype**.
- **Limitations**: **The Android application is currently an offline UI prototype.** It contains no HTTP networking dependencies (e.g., Retrofit, Ktor, OkHttp) and does not connect to the PostgreSQL backend. Hardware integrations (camera OCR, GPS foreground services, direct SMS dispatch) are declared in the manifest but not implemented in code.

---

## 7. Implementation-Status Matrix

| Module                                       | Status                     | Working Behavior                                                                                     | Main Technical Gap                                                                                     |
| -------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Authentication (Email/Password)**          | **Implemented**            | PBKDF2 hashing, JWT signing, `HttpOnly` session cookies, registration, login, logout.                | Static salt used; no Argon2id; password reset token logged/stored without SMTP delivery.               |
| **Authentication (Firebase Google & Phone)** | **Implemented**            | Client SDK integration, Admin SDK ID token verification, PostgreSQL user account linking.            | Requires active Firebase project credentials in environment.                                           |
| **Safety Dashboard (Home)**                  | **Implemented**            | Displays safety score, user emergency contacts, active journeys, and alerts.                         | Employs automatic demo seeding when user tables are empty; updates are pull-based.                     |
| **Safety Intelligence Hub**                  | **Implemented**            | Haversine radius filtering, historical crime context, live Open-Meteo weather, and score breakdown.  | Traffic data unavailable; historical crime data uses benchmark records rather than live police CAD.    |
| **AI Safe Route Planner**                    | **Prototype**              | Interactive route comparison UI with composite risk heuristics and lighting evaluation.              | No live commercial routing SDK (Mapbox/Google Directions); routes use fixed waypoints.                 |
| **Journey Guardian**                         | **Partially Connected**    | Database persistence for trips (`Journey` table), status toggling, and distance/duration display.    | No background GPS streaming worker or automated geofence deviation detection.                          |
| **Silent SOS Emergency**                     | **Implemented (Local)**    | One-click emergency trigger creating high-risk database records and in-app notifications.            | **No external dispatch.** No cellular SMS, automated telephony calls, or 911/PSAP gateway integration. |
| **Ride Verification & OCR**                  | **Implemented (Workflow)** | Manual plate entry, booking comparison, database verification logging, and audit history.            | OCR is a timed UI simulation; booking records are in-memory rather than ride-hail OAuth APIs.          |
| **Safe Zone Finder**                         | **Demonstration**          | Curated directory of emergency facilities (police, hospitals, metro) with direct dial actions.       | Static reference dataset; no dynamic OpenStreetMap Overpass or Google Places API integration.          |
| **Incident Reporting (Dashboard)**           | **Implemented**            | User incident logging with category and risk levels persisted to PostgreSQL `Report` table.          | Uses pre-formatted relative strings (`time_ago`) rather than raw timestamps and coordinates.           |
| **Community Safety Network**                 | **Implemented**            | Crowd incident reporting, community verifications, disputes, flags, and moderator status reviews.    | Concurrency handling relies on basic transactional increments without distributed locks.               |
| **Her Community (Women-Only)**               | **Implemented**            | Server-enforced membership (`PENDING`, `APPROVED`), circles, feed, comments, support, and bookmarks. | Realtime messaging uses 4-second short polling rather than WebSockets.                                 |
| **Safety News Portal**                       | **Implemented**            | Full `/safety-news` hub, category filters, bookmarks, and SSRF-safe URL metadata extraction.         | Ingestion is moderator-driven; no automated national news agency wire feed.                            |
| **Voice Emergency Assistant**                | **Prototype**              | Interactive concept UI demonstrating voice commands and synthesized conversational safety checks.    | No live Web Speech API, speech-to-text models (Whisper), or automated voice triggers.                  |
| **User Safety Profile**                      | **Implemented**            | Granular CRUD for address, medical info, multiple emergency contacts, privacy, and notifications.    | Medical and address fields lack column-level encryption at rest.                                       |
| **Administrative & Moderation**              | **Implemented**            | Contextual review drawers for membership applications, post pinning/removal, and dispute handling.   | Embedded in user modals; no separate enterprise administrative dashboard.                              |
| **Browser Mobile Simulator**                 | **Demonstration**          | Complete interactive smartphone frame (`/mobile`) modeling mobile navigation and screen transitions. | In-browser mock state; does not connect to native smartphone hardware.                                 |
| **Native Android Application**               | **Prototype**              | Jetpack Compose app (`mobile-android/`) with 18 screens, Material Design 3, and theme setup.         | **Completely offline.** No HTTP network client configured; does not connect to backend.                |

---

## 8. System Architecture

SHEield AI employs a modern full-stack web architecture with server-side rendering, type-safe API boundaries, and relational database persistence:

```
+---------------------------------------------------------------------------------------+
|                                    CLIENT TOUCHPOINTS                                 |
|                                                                                       |
|   +-------------------------------------+   +-------------------------------------+   |
|   |         Web Client (Browser)        |   |      Browser Mobile Simulator       |   |
|   |  - React 19 / TanStack Router       |   |  - Route: /mobile                   |   |
|   |  - Tailwind CSS 4 / Radix UI        |   |  - In-browser touch simulation      |   |
|   |  - Leaflet GIS Interactive Maps     |   |  - Local presentation state         |   |
|   +------------------+------------------+   +-------------------------------------+   |
|                      |                                                                |
|                      | HTTP / JSON (Cookies: sheield_session)                         |
|                      v                                                                |
|   +-------------------------------------------------------------------------------+   |
|   |                        TanStack Start / Nitro Server Layer                    |   |
|   |                                                                               |   |
|   |   +------------------------+  +------------------------+  +---------------+   |   |
|   |   |      Auth & Session    |  |   Validation Layer     |  |   SSRF Safe   |   |   |
|   |   |  - JWT Verify (jose)   |  |  - Zod Schemas         |  |   Metadata    |   |   |
|   |   |  - PBKDF2 Web Crypto   |  |  - Sanitized Payloads  |  |   Fetcher     |   |   |
|   |   +-----------+------------+  +-----------+------------+  +-------+-------+   |   |
|   |               |                           |                       |           |   |
|   |               +---------------------------+-----------------------+           |   |
|   |                                           |                                   |   |
|   |                                           v                                   |   |
|   |                           TanStack Start Server Functions                     |   |
|   |                 (auth, dashboard, profile, community, safety-intel)           |   |
|   +-------------------------------------------+-----------------------------------+   |
|                                               |                                       |
|                                               v                                       |
|   +-------------------------------------------------------------------------------+   |
|   |                         Data Access Layer (Prisma ORM 6.x)                    |   |
|   +-------------------------------------------+-----------------------------------+   |
|                                               |                                       |
|                                               v                                       |
|   +-------------------------------------------------------------------------------+   |
|   |                          PostgreSQL Relational Database                       |   |
|   |    (Users, Sessions, Journeys, Reports, Rides, Community, News, Profiles)     |   |
|   +-------------------------------------------------------------------------------+   |
|                                                                                       |
|   EXTERNAL SERVICES (Connected):                                                      |
|   - Open-Meteo API (Free, keyless live weather observations)                          |
|   - Firebase Admin SDK (Server-side Google & Phone token validation)                  |
|                                                                                       |
|   STANDALONE CLIENT (Disconnected Prototype):                                         |
|   - Native Android App (mobile-android/ - Kotlin, Jetpack Compose UI Prototype)       |
+---------------------------------------------------------------------------------------+
```

### Architectural Highlights

1. **Server-Side Rendering (SSR)**: Handled by TanStack Start on top of the Nitro engine, enabling rapid initial page loads and secure server function execution.
2. **Type-Safe File-Based Routing**: Powered by TanStack Router (`src/routes/`), guaranteeing end-to-end type safety between URL parameters, search params, and loaders.
3. **Unified Server Functions**: All API interactions use `createServerFn({ method: "GET" | "POST" })`. Client code calls server functions directly like asynchronous TypeScript functions without maintaining manual REST route strings.
4. **Isolated Client Environment**: Server-only packages (`@tanstack/react-start/server`, `jose`, `firebase-admin`, `@prisma/client`) are strictly separated from client bundles to prevent secret leakage and bundler errors.

---

## 9. Important Data Flows

### 1. User Registration & Session Initialization

```
Client (SignupForm)
  │  1. Submits full_name, email, phone, password
  ▼
auth.server.ts (registerUser)
  │  2. Validates payload using Zod (registerSchema)
  │  3. Checks database for existing email or phone
  │  4. Hashes password with PBKDF2-SHA256 (100,000 iterations)
  │  5. Creates User record in PostgreSQL via Prisma
  │  6. Generates signed JWT (jose HS256, 7d expiry)
  │  7. Sets HTTP-Only cookie ("sheield_session")
  ▼
Client
     Receives success confirmation; redirects to /dashboard
```

### 2. Dashboard Loading & Auto-Seeding Lifecycle

```
Client (/dashboard)
  │  1. Calls getDashboardData()
  ▼
dashboard.server.ts
  │  2. Extracts sheield_session cookie; verifies JWT
  │  3. Queries User with preferences, journeys, reports, and notifications
  │  4. Auto-Seed Check: If user relations are empty, inserts default
  │     preferences, sample journeys, and starter safety reports
  ▼
Client
     Renders personalized safety dashboard panels with real metrics
```

### 3. Safety Intelligence & Contextual Scoring Engine

```
Client (SafetyIntelligenceView)
  │  1. Requests safety context with lat, lng, and areaName
  ▼
safety-intelligence.server.ts (getSafetyIntelligenceData)
  │  2. Queries HistoricalCrimeRecord table for municipal crime baselines
  │  3. Queries CommunityReport table within radius (computes Haversine distance)
  │  4. Fetches live environmental weather from Open-Meteo API
  │  5. Executes calculateContextualSafetyScore():
  │     - Renormalizes weights if any data source is unavailable
  │     - Applies night-time temporal multiplier (20:00–05:00)
  │     - Determines data quality availability (available, partial, unavailable)
  ▼
Client
     Renders Leaflet map markers, factor contribution charts, and advisory cards
```

### 4. Silent SOS Trigger & Emergency Record Logging

```
Client (SOS Emergency Button)
  │  1. Dispatches triggerSosAlert()
  ▼
dashboard.server.ts
  │  2. Verifies session JWT from cookie
  │  3. Creates Report in PostgreSQL (title: "Emergency SOS Triggered", risk: "High Risk")
  │  4. Creates Notification in PostgreSQL (title: "SOS Triggered", read: false)
  ▼
Client
     Displays active emergency confirmation modal and updates notifications
```

### 5. Her Community Group Chat & Polling Pipeline

```
Client (CommunityChatRoomsView)
  │  1. Initiates 4-second authenticated polling cycle: getGroupChatMessages(groupId)
  ▼
her-community.server.ts
  │  2. Validates session JWT
  │  3. Enforces membership: verifies user is an APPROVED member and belongs to group
  │  4. Fetches ordered messages from CommunityChatMessage with cursor pagination
  ▼
Client
     Renders message bubbles; updates unread counters via sendGroupChatMessage()
```

---

## 10. Technology Stack

| Layer / Domain                | Technology                     | Declared Version / Family   | Purpose                                                  |
| ----------------------------- | ------------------------------ | --------------------------- | -------------------------------------------------------- |
| **Web Framework**             | React                          | `^19.2.0`                   | UI component rendering and virtual DOM reconciliation    |
| **Full-Stack Meta-Framework** | TanStack Start                 | `^1.168.26`                 | Server-side rendering (SSR) and server functions         |
| **File-Based Routing**        | TanStack Router                | `^1.170.16`                 | Type-safe client-side and server routing                 |
| **Asynchronous State**        | TanStack Query                 | `^5.101.1`                  | Server state management and caching                      |
| **Database & ORM**            | Prisma Client / CLI            | `^6.19.3`                   | Schema definition, type generation, and PostgreSQL ORM   |
| **Relational Database**       | PostgreSQL                     | `14+` (Neon Serverless)     | Relational persistence with foreign keys and indexes     |
| **Styling & Design System**   | Tailwind CSS                   | `^4.2.1`                    | Utility-first CSS engine and responsive styling          |
| **UI Component Primitives**   | Radix UI / shadcn              | Diverse (`^1.1`–`^2.2`)     | Accessible primitives (Dialog, Dropdown, Tabs, Slider)   |
| **GIS & Mapping**             | Leaflet / React-Leaflet        | `^1.9.4` / `^5.0.0`         | Interactive map rendering and custom coordinate markers  |
| **Animations**                | Motion (Framer Motion)         | `^12.42.2`                  | Page transitions, spring animations, and drawer effects  |
| **Form Validation**           | React Hook Form / Zod          | `^7.71.2` / `^3.24.2`       | Form state management and runtime schema validation      |
| **Authentication & Tokens**   | Jose                           | `^6.2.3`                    | Stateless JWT generation and verification                |
| **Password Cryptography**     | Web Crypto API                 | Native Runtime              | PBKDF2-SHA256 password hashing (100,000 iterations)      |
| **Identity Federation**       | Firebase / Firebase Admin      | `^12.19.0` / `^14.5.0`      | Google OAuth and Phone OTP authentication                |
| **Data Visualization**        | Recharts                       | `^2.15.4`                   | Responsive SVG charts for factor weight breakdowns       |
| **UI Iconography**            | Lucide React                   | `^0.575.0`                  | Lightweight SVG icons across web and mobile views        |
| **Android Language**          | Kotlin                         | `1.9.x` / JVM 1.8           | Native Android development language                      |
| **Android UI Toolkit**        | Jetpack Compose                | Material 3 BOM              | Declarative native Android UI screens                    |
| **Build Tooling (Web)**       | Vite / Nitro                   | `^8.0.16` / `3.0.x-beta`    | Development server, bundler, and production SSR packager |
| **Code Quality**              | ESLint / Prettier / TypeScript | `^9.32` / `^3.7` / `^5.8.3` | Linting, automated formatting, and strict type checking  |

---

## 11. Project Directory Structure

```
sheield-ai-safety-hub/
├── .env.example                     # Environment template defining required variables
├── AGENTS.md                        # Lovable synchronization and git workflow guidelines
├── package.json                     # Node project configuration, scripts, and dependencies
├── tsconfig.json                    # TypeScript compiler configuration (strict mode)
├── vite.config.ts                   # Vite bundler configuration with TanStack Start plugin
├── eslint.config.js                 # ESLint flat configuration for TypeScript and React
├── docs/                            # Comprehensive architectural and feature documentation
├── mobile-android/                  # Standalone Native Android Project
│   ├── app/
│   │   ├── build.gradle.kts         # App-level build configuration (compileSdk 34, minSdk 24)
│   │   └── src/main/
│   │       ├── AndroidManifest.xml  # Manifest with declared safety permissions
│   │       └── java/com/sheield/ai/ # Kotlin source root
│   │           ├── MainActivity.kt  # Entry Activity and Navigation Host
│   │           └── ui/              # Compose screens, colors, and Material 3 theme
│   ├── build.gradle.kts             # Root Gradle build script
│   └── settings.gradle.kts          # Gradle repositories and project settings
├── prisma/
│   └── schema.prisma                # Relational schema (28 models and enums)
├── public/                          # Static public assets (favicon.png, video demos)
└── src/
    ├── assets/                      # Bundled image assets (logo.png, illustrations)
    ├── components/                  # Modular React UI components
    │   ├── auth/                    # PhoneAuthDialog, SocialAuthButtons
    │   ├── community/               # Her Community views, cards, modals, and composers
    │   ├── dashboard/               # Safety Dashboard panels, RideVerification, Intelligence
    │   ├── landing/                 # Hero, Navbar, Sections, Feature showcases
    │   └── ui/                      # Radix UI / shadcn primitives (button, dialog, input)
    ├── generated/
    │   └── prisma/                  # Generated Prisma Client runtime artifacts
    ├── lib/                         # Server functions, utilities, and scoring engines
    │   ├── __tests__/               # Node test runner unit and integration tests
    │   ├── auth.server.ts           # Authentication server functions, PBKDF2, JWT
    │   ├── community.server.ts      # Community Safety Network server operations
    │   ├── dashboard.server.ts      # Dashboard data queries, SOS alert, ride verification
    │   ├── db.ts                    # Prisma Client singleton
    │   ├── firebase.ts              # Firebase Client SDK initialization
    │   ├── firebase-admin.server.ts # Firebase Admin SDK token verification
    │   ├── her-community.server.ts  # Her Community membership, circles, posts, and chat
    │   ├── profile.server.ts        # Profile CRUD, emergency contacts, medical notes
    │   ├── safety-intelligence.server.ts # Safety Intelligence orchestrator
    │   ├── safety-scoring-engine.ts # Contextual safety scoring and weight calculations
    │   ├── safety-weather.ts        # Open-Meteo environmental weather integration
    │   ├── safety-routing.ts        # Route risk evaluation and waypoint planning
    │   └── ssrf.ts                  # SSRF-safe URL validator and metadata extractor
    ├── routes/                      # TanStack Router file-based route definitions
    │   ├── __root.tsx               # Root layout, head tags, and global toast providers
    │   ├── index.tsx                # Main landing page
    │   ├── dashboard.tsx            # Safety Dashboard and Her Community master view
    │   ├── mobile.tsx               # Browser-based interactive mobile simulator
    │   ├── profile.tsx              # User safety profile management
    │   ├── safety-news.tsx          # Standalone Safety News portal
    │   ├── login.tsx                # Email, Google, and Phone login interface
    │   ├── signup.tsx               # User registration interface
    │   └── forgot-password.tsx      # Password recovery workflow
    ├── router.tsx                   # TanStack Router instantiation
    └── styles.css                   # Global Tailwind CSS 4 stylesheets and design tokens
```

---

## 12. Database Design and Schema Reference

The database is managed via Prisma ORM targeting PostgreSQL. The schema defines 28 models and enums with strict foreign key constraints, indexes, and cascading deletions:

```
               +---------------------------------------+
               |                 User                  |
               |---------------------------------------|
               | id (UUID) [PK]                        |
               | email (Unique, indexed)               |
               | phone (Unique, indexed)               |
               | password_hash                         |
               | full_name, emergency_contact_*        |
               | address_*, medical_*, notif_*, priv_* |
               | role ("USER", "MODERATOR", "ADMIN")   |
               +-------------------+-------------------+
                                   |
         +-------------------------+-------------------------+
         | 1                       | 1                       | 1
         v *                       v *                       v *
+------------------+      +------------------+      +------------------+
|     Journey      |      |      Report      |      | RideVerification |
|------------------|      |------------------|      |------------------|
| id [PK]          |      | id [PK]          |      | id [PK]          |
| user_id [FK]     |      | user_id [FK]     |      | user_id [FK]     |
| from_name        |      | title, location  |      | vehicle_number   |
| to_name          |      | risk_level       |      | driver_name      |
| duration, dist   |      | distance_away    |      | safety_score     |
| risk_level       |      +------------------+      | status           |
+------------------+                                +------------------+
         |
         | 1 (Community Relations)
         +-------------------------------------------------------------+
         | 1                       | 1                       | 1       | 1
         v 1                       v *                       v *       v *
+------------------+      +------------------+      +-------------+ +--------------------+
| CommunityMember  |      |  CommunityGroup  |      |CommunityPost| |CommunityChatMessage|
|     Profile      |      |  (Circle/Group)  |      |-------------| |--------------------|
|------------------|      |------------------|      |id [PK]      | |id [PK]             |
| id [PK]          |      | id [PK]          |      |user_id [FK] | |group_id [FK]       |
| user_id [FK, UQ] |      | name, slug [UQ]  |      |group_id [FK]| |sender_id [FK]      |
| status (ENUM)    |      | created_by [FK]  |      |post_type    | |content (1-1000)    |
| display_name     |      +--------+---------+      |content      | |status ("ACTIVE")   |
| is_moderator     |               | 1              |verification | +--------------------+
+------------------+               v *              +------+------+
                          +------------------+             | 1
                          |CommunityGroupMem |             +-------------+
                          |------------------|             | 1           | 1
                          | group_id [FK]    |             v *           v *
                          | user_id [FK]     |      +-------------+ +-------------+
                          +------------------+      | PostComment | |PostReaction |
                                                    +-------------+ +-------------+
```

### Key Models and Relationships

- **`User`**: Root identity record storing credentials, contact info, notification preferences, and privacy flags. Deleting a user cascades to all related entities.
- **`CommunityMemberProfile`**: One-to-one relation with `User`. Stores women-only membership status (`NOT_APPLIED`, `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED`), pseudonym display name, and moderator status.
- **`CommunityReport`**: Crowd-sourced safety reports with geographical coordinates, severity (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`), and status. Relates to `CommunityVerification`, `CommunityDispute`, and `CommunityFlag`.
- **`CommunityGroup` & `CommunityGroupMember`**: Safety circles (e.g., "Kolkata Women", "Safe Commute") with membership roles (`MEMBER`, `MODERATOR`, `ADMIN`).
- **`CommunityPost`**: Multimodal posts (`DISCUSSION`, `SAFETY_REPORT`, `NEWS_SHARE`) supporting pinned status, unique reactions (`CommunityPostReaction`), comments (`CommunityPostComment`), and bookmarks (`CommunityPostBookmark`).
- **`CommunityChatMessage` & `CommunityChatReadState`**: Persistent room messaging with unread tracking per user.
- **`SafetyNewsArticle` & `SafetyNewsBookmark`**: Sourced safety articles categorized by topic (`BRIEFING`, `LEGAL_RIGHTS`, `TRANSIT`, `ADVISORY`, `POLICY`) with publisher attribution.
- **`HistoricalCrimeRecord`**: Jurisdictional crime statistics indexed by district and year for baseline safety scoring.

---

## 13. Installation and Local Setup

### Prerequisites

- **Node.js**: `v20.x` or `v22.x` (Node 22 LTS recommended)
- **Package Manager**: `npm` (version 10+)
- **PostgreSQL**: Version 14 or higher running locally or via a cloud database provider (e.g., Neon, Supabase, AWS RDS)

### 1. Clone the Repository

```bash
git clone https://github.com/sohamghosh1762-max/sheield-ai-safety-hub.git
cd sheield-ai-safety-hub
```

### 2. Install Project Dependencies

Install exact dependencies utilizing the committed `package-lock.json`:

```bash
npm install
```

### 3. Configure Environment Variables

Copy the environment template and populate your local credentials:

```bash
cp .env.example .env
```

Open `.env` in an editor and set your PostgreSQL connection string and a secure random JWT secret:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/sheield_safety_db?schema=public"
JWT_SECRET="replace_with_a_high_entropy_random_string_min_32_characters"
```

### 4. Generate Prisma Client

Generate the type-safe Prisma client mapped to the project output directory (`src/generated/prisma`):

```bash
npx prisma generate
```

### 5. Synchronize Database Schema

Push the schema definitions directly to your development PostgreSQL instance:

```bash
npx prisma db push
```

> **Note on Schema Synchronization**: `npx prisma db push` synchronizes the schema state directly against the database without generating migration files. This is intended for rapid development. For production staging with formal migration tracking, use `npx prisma migrate dev`.

### 6. Start the Development Server

```bash
npm run dev
```

The application will start with hot module reloading. Open your browser and navigate to the local URL indicated in the console (typically `http://localhost:3000` or `http://localhost:5173`).

---

## 14. Environment Variables Configuration

| Variable                            | Description                                                               | Requirement  | Environment Scope |
| ----------------------------------- | ------------------------------------------------------------------------- | ------------ | ----------------- |
| `DATABASE_URL`                      | PostgreSQL connection URI with credentials and schema.                    | **Required** | Server-only       |
| `JWT_SECRET`                        | Secret key for signing and verifying HS256 session tokens (min 32 chars). | **Required** | Server-only       |
| `VITE_FIREBASE_API_KEY`             | Firebase Web Client API key for Google and Phone authentication.          | Optional     | Browser-exposed   |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase Web Auth domain (e.g., `project.firebaseapp.com`).               | Optional     | Browser-exposed   |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase Project identifier for web client SDK.                           | Optional     | Browser-exposed   |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Firebase Cloud Storage bucket identifier.                                 | Optional     | Browser-exposed   |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Cloud Messaging sender ID.                                       | Optional     | Browser-exposed   |
| `VITE_FIREBASE_APP_ID`              | Firebase Web Application identifier.                                      | Optional     | Browser-exposed   |
| `FIREBASE_PROJECT_ID`               | Firebase Project ID for server-side Admin SDK verification.               | Optional     | Server-only       |
| `FIREBASE_CLIENT_EMAIL`             | Service account client email for Firebase Admin SDK.                      | Optional     | Server-only       |
| `FIREBASE_PRIVATE_KEY`              | Service account private key string for Firebase Admin SDK.                | Optional     | Server-only       |
| `FIREBASE_SERVICE_ACCOUNT_KEY`      | Raw JSON or Base64 string of service account credentials.                 | Optional     | Server-only       |
| `OPENWEATHER_API_KEY`               | Commercial OpenWeather API key (fallback provider).                       | Optional     | Server-only       |

_Security Rule: Never commit `.env` containing live secrets. Variables prefixed with `VITE_` are injected into client-side bundles; all other variables remain restricted to server runtimes._

---

## 15. Development and Verification Commands

The following commands are configured in `package.json` for code quality, testing, and production builds:

| Command               | Action Performed                                                                        |   Modifies Files?    |
| --------------------- | --------------------------------------------------------------------------------------- | :------------------: |
| `npm run dev`         | Starts Vite development server with SSR support and live reload.                        |          No          |
| `npm test`            | Executes native Node.js test runner against test files in `src/**/__tests__/*.test.ts`. |          No          |
| `npx tsc --noEmit`    | Executes TypeScript type-checking across the entire codebase.                           |          No          |
| `npm run lint`        | Runs ESLint to verify code quality and coding conventions.                              |          No          |
| `npm run format`      | Formats all source files with Prettier according to `.prettierrc`.                      |       **Yes**        |
| `npm run build`       | Builds client assets and packages the Nitro production server bundle.                   | **Yes** (`.output/`) |
| `npm run preview`     | Previews the compiled production build locally.                                         |          No          |
| `npx prisma generate` | Regenerates Prisma Client TypeScript definitions in `src/generated/prisma`.             |       **Yes**        |
| `npx prisma db push`  | Applies schema changes in `schema.prisma` directly to the connected database.           |  **Yes** (Database)  |
| `npx prisma studio`   | Launches local web GUI for inspecting and querying PostgreSQL records.                  |          No          |

---

## 16. Android Application Setup

The native mobile client is located in the `mobile-android/` directory:

### Prerequisites

- **Android Studio**: Android Studio Hedgehog (2023.1.1) or Ladybug (2024.2.1+)
- **Java Development Kit (JDK)**: JDK 17 or JDK 21 (configured in Android Studio under _Settings > Build, Execution, Deployment > Build Tools > Gradle > Gradle JDK_)
- **Android SDK**: Android API Level 34 (Android 14) platform and build-tools installed via SDK Manager

### Build Configurations

- **Compile SDK**: `34`
- **Target SDK**: `34`
- **Minimum SDK**: `24` (Android 7.0 Nougat)
- **Application ID**: `com.sheield.ai`

### Step-by-Step Setup

1. Launch **Android Studio**.
2. Select **File > Open...** and navigate to `sheield-ai-safety-hub/mobile-android`.
3. Allow Gradle to synchronize dependencies defined in `settings.gradle.kts` and `app/build.gradle.kts`.
4. Ensure the Compose Compiler extension aligns with the configured Kotlin version.
5. Create or start an Android Virtual Device (AVD) running API 24 or higher.
6. Click **Run > Run 'app'** (`Shift + F10`) to compile and install the application.

> **Technical Note on Android State**: The Android application is structured as a **Jetpack Compose UI prototype**. It implements 18 individual screens and navigation transitions, but does not yet contain an HTTP client (Retrofit/Ktor) or backend synchronization logic.

---

## 17. Deployment Considerations

When deploying SHEield AI to cloud hosting environments (e.g., Cloudflare Workers, AWS, Vercel, Node.js Docker containers):

1. **Nitro SSR Runtime**: The application compiles to a Nitro server output (`.output/server`). Configure the target deployment preset in `vite.config.ts` if targeting specific serverless runtimes.
2. **Database Connection Pooling**: PostgreSQL instances (e.g., Neon or Supabase) require connection pooling (PgBouncer) when handling concurrent serverless requests to avoid exhausting database connection limits.
3. **Build Step Prisma Generation**: Deployment pipelines must execute `npx prisma generate` prior to `vite build` so that TypeScript types and runtime clients are available to the bundler.
4. **Cookie Security in Production**: In production, ensure the application is served strictly over HTTPS. The session cookie (`sheield_session`) enforces `Secure` and `SameSite=Lax`.
5. **Environment Variable Injection**: Ensure `DATABASE_URL` and `JWT_SECRET` are securely injected into the hosting provider's secret management vault.

---

## 18. Security and Privacy Architecture

Personal safety applications require stringent security standards. SHEield AI implements several defensive controls:

1. **Stateless JWT Sessions**: Session tokens are signed using `jose` with HS256, carrying user IDs and 7-day expiration timestamps. Cookies are marked `HttpOnly` to eliminate client-side JavaScript access (XSS defense).
2. **Web Crypto Password Hashing**: Passwords undergo PBKDF2 key derivation with 100,000 iterations of SHA-256 before database insertion. Passwords are never stored or logged in plaintext.
3. **SSRF Mitigation**: When fetching metadata from user-shared news URLs, `src/lib/ssrf.ts` inspects target IP addresses and hostnames. It blocks private CIDRs (`10.0.0.0/8`, `127.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`), prevents local network access, enforces 5-second timeouts, and rejects response bodies exceeding 100 KB.
4. **Public Data Sanitization**: Community queries select explicit public fields (`displayName`, `avatarUrl`, `isModerator`, `joinedAt`). Sensitive attributes—including email addresses, phone numbers, exact residential addresses, password hashes, and medical notes—are strictly excluded from public responses.
5. **Location Masking**: Community safety reports store approximate neighborhood coordinates and location names rather than high-precision real-time GPS telemetry, protecting user location privacy.
6. **Moderation Queue & Abuse Prevention**: Users can report offending posts, comments, and messages. Chat messages are constrained to 1,000 characters and rate-limited to 10 messages per minute.

---

## 19. Known Technical Limitations

To maintain engineering transparency, the following limitations are documented:

1. **SOS Dispatch Boundary**: Triggering the Silent SOS creates records in the `Report` and `Notification` database tables. It does **not** dispatch SMS text messages, place automated phone calls, or alert police/PSAP agencies.
2. **Legacy Dashboard Auto-Seeding**: If a newly registered user loads `/dashboard` with an empty account, the server function auto-populates example preferences, starter journeys, and default contacts.
3. **Simulated OCR Pipeline**: The Ride Verification camera scanner utilizes timed UI simulation steps rather than an on-device computer vision pipeline.
4. **Static Route Alternatives**: Safe Route suggestions use curated path options with evaluated environmental risk factors rather than dynamic turn-by-turn routing from commercial mapping engines.
5. **Short-Polling Chat Transport**: Her Community group chat updates every 4 seconds via authenticated short polling rather than bidirectional WebSockets.
6. **Disconnected Android Client**: The Android Compose client is an offline prototype and does not exchange data with the PostgreSQL backend.

---

## 20. Engineering Roadmap

### Phase 1: Security & Correctness Hardening

- [ ] Upgrade password hashing from PBKDF2 with static salt to Argon2id with per-user salt derivations.
- [ ] Implement SMTP email transport (e.g., Resend, SendGrid) for functional password recovery links.
- [ ] Add Redis-backed token bucket rate limiting to authentication and SOS trigger endpoints.

### Phase 2: Telecommunications & Real-World SOS Dispatch

- [ ] Integrate cellular SMS gateway (Twilio / AWS SNS) to deliver real-time emergency text messages to trusted contacts.
- [ ] Generate time-limited, signed emergency tracking web links for trusted contacts.
- [ ] Establish webhook architectures for Next-Generation 911 (NG911) / PSAP dispatch integration.

### Phase 3: Spatial Intelligence & Mapping

- [ ] Integrate commercial mapping APIs (Mapbox Directions / Google Maps API) for live turn-by-turn safe routing.
- [ ] Ingest municipal street lighting datasets and OpenStreetMap pedestrian infrastructure layers.
- [ ] Replace static safe haven lists with live OpenStreetMap Overpass queries.

### Phase 4: Mobile & Sensor Integration

- [ ] Integrate Google ML Kit Text Recognition on Android for real-time camera license plate OCR.
- [ ] Implement Android Foreground Service for continuous GPS journey tracking and geofence deviation detection.
- [ ] Connect the Android mobile client to the backend server functions via Retrofit/Ktor.

### Phase 5: Machine Learning & Community Scalability

- [ ] Upgrade Her Community chat transport from short polling to real-time WebSockets.
- [ ] Train spatio-temporal risk prediction models on validated municipal open crime archives.
- [ ] Deploy automated text classification models for flagging harassment in community feeds.

---

## 21. Static Visual Assets

The repository contains static visual assets used across landing and mobile views:

- **Project Logo**: Located at `src/assets/logo.png`.
- **Hero Graphic**: Located at `src/assets/hero-woman.jpg`.
- **Mobile Smartphone Mockup**: Located at `src/assets/phone-mockup.png`.
- **About Illustrations**: Located at `src/assets/about-visual.png` and `src/assets/about-illustration.png`.
- **Sidebar Graphic**: Located at `src/assets/sidebar_image.jpg`.

---

## 22. Contributing Guidelines

We welcome contributions from safety advocates, software engineers, and researchers.

### Contribution Process

1. **Fork the Repository**: Create an independent fork of `sheield-ai-safety-hub`.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/enhanced-ssrf-validator
   ```
3. **Commit Your Changes**: Follow clear, conventional commit messages:
   ```bash
   git commit -m "feat(security): add IPv6 validation to SSRF utility"
   ```
4. **Verify Quality**: Run all test suites and compiler checks before submitting:
   ```bash
   npm test
   npx tsc --noEmit
   npm run lint
   ```
5. **Open a Pull Request**: Submit your pull request to the `main` branch with a clear description of changes and verification steps.

### Lovable Synchronization Rules (`AGENTS.md`)

> **Important**: This repository is connected to Lovable. Never rewrite published git history (`git push --force`, rebasing, or amending already-pushed commits). All pushed commits sync back to Lovable and must leave the branch in a compiling, fully working state.

---

## 23. License and Credits

### License

Licensing has **not been specified** for this repository. All rights are reserved by the repository owner (`sohamghosh1762-max`). Unauthorized commercial distribution or publication is restricted.

### Maintainer and Credits

- **Lead Developer & System Architect**: [sohamghosh1762-max](https://github.com/sohamghosh1762-max)
- **Frameworks & Open-Source Libraries**: Developed with React, TanStack Start, Tailwind CSS, Prisma ORM, and the Android Open Source Project.
