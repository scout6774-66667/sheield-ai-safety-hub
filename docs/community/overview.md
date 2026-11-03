# SHEield AI Community Safety Network

## Executive Summary

The **Community Safety Network** is an integral safety intelligence layer within the SHEield AI ecosystem. It empowers verified community members to collaboratively share, verify, dispute, and review hyper-local, location-based safety information in real time.

> **Crucial Distinction:** The Community Safety Network is **NOT** a social media platform, social network, or public forum. It is a structured, crowd-sourced **safety intelligence layer** designed to crowdsource situational awareness, increase vigilance for commuters, and feed real-world safety data into SHEield AI's proactive protective systems.

---

## Purpose & Problem Statement

### The Problem

Traditional emergency response systems and navigation tools often lack immediate, hyper-local situational awareness. Commuters frequently encounter micro-level hazards—such as malfunctioning street lighting along pedestrian paths, isolated transport stands, suspicious loitering in poorly lit alleys, or sidewalk obstructions—that do not rise to the level of official police dispatches but severely impact personal safety, particularly for women and vulnerable commuters.

### The Solution

The Community Safety Network bridges this gap by enabling authenticated users to report and validate real-time environmental hazards. Through decentralised community confirmations, transparent dispute mechanisms, administrative moderation, and recency-decay algorithms, SHEield AI maintains a trustworthy, live map and dynamic safety score of surrounding urban sectors.

---

## Role in the SHEield AI Ecosystem

The Community Safety Network interfaces directly with other SHEield AI modules:

- **Safety Intelligence**: Ingests confirmed incident reports to refine risk factors for routing algorithms.
- **Safe Route & Journey Guardian**: Evaluates nearby high-risk community reports to provide active deviation alerts and safer path suggestions.
- **SOS Emergency**: Feeds critical severity alerts into the emergency dispatch and monitoring loop.
- **Safe Zones**: Highlights confirmed 24/7 safe havens and police assistance booths verified by the community.

```mermaid
flowchart TD
    subgraph Users & Roles
        U[Authenticated Commuter]
        A[Platform Administrator / Moderator]
    end

    subgraph Community Safety Network
        CR[Community Safety Reports]
        V[Community Verifications]
        D[Disputes & Flags]
        SS[Dynamic Area Safety Score]
        SM[Community Safety Map]
    end

    subgraph SHEield AI Core
        SR[Safe Route Engine]
        JG[Journey Guardian]
        SI[Safety Intelligence Core]
        SOS[SOS Emergency System]
    end

    U -->|Submit / Confirm / Dispute| CR
    U -->|Browse & Filter| SM
    A -->|Review / Approve / Resolve| CR
    CR -->|Aggregated Signals| SS
    CR -->|Hazard Markers| SM
    SS & CR --> SI
    SI --> SR & JG & SOS
```

---

## User & Administrator Capabilities

### Authenticated Users Can:

1. **Browse & Filter Nearby Reports**: Discover verified safety issues and safe havens by category, status, and severity.
2. **Submit Geotagged Safety Reports**: File reports with accurate location tags, categories, severity ratings, descriptions, and optional evidence URLs.
3. **Verify Existing Reports**: Confirm reports they witness personally (strictly enforced at one verification per user to prevent vote manipulation).
4. **Dispute Inaccurate Reports**: Flag outdated or inaccurate reports, initiating automated moderation escalation.
5. **Flag Inappropriate Content**: Report spam, false claims, harassment, or privacy violations.
6. **Track Personal Impact**: View real-time database-backed contribution metrics (reports submitted, reports verified, helpful confirmations, and community members protected).
7. **Delete Owned Reports**: Manage and remove their own pending or non-critical submissions.

### Administrators & Moderators Can:

1. **Review Pending & High-Risk Reports**: Assess submissions flagged by community members or elevated due to high severity.
2. **Execute Status Transitions**: Transition reports between `PENDING`, `UNDER_REVIEW`, `VERIFIED`, `RESOLVED`, and `REJECTED`.
3. **Audit & Sanitize Content**: Inspect reported evidence and delete malicious or privacy-violating submissions.
4. **Notify Report Authors**: Trigger automated database-persisted notifications regarding moderation outcomes.

---

## Core Capabilities Summary

| Capability                 | Technical Description                                                 | Primary Value                                                  |
| :------------------------- | :-------------------------------------------------------------------- | :------------------------------------------------------------- |
| **Location-Based Reports** | Geotagged coordinates with reverse-geocoded landmarks                 | Immediate situational awareness for nearby commuters           |
| **Community Verification** | Unique 1-per-user confirmations with auto-promotion at threshold      | Crowd-validated hazard confirmation without central bottleneck |
| **Dispute Mechanism**      | Unique 1-per-user dispute submission with review triggers             | Rapid identification and suppression of obsolete/false reports |
| **Content Flagging**       | Structured abuse reporting (`False Info`, `Spam`, `Harassment`, etc.) | Protection against bad-faith actors and platform abuse         |
| **Interactive Safety Map** | Geolocation-scaled SVG visualizer with category filtering             | Instant spatial comprehension of danger and safe zones         |
| **Area Safety Score**      | Real-time mathematical scoring with recency decay                     | Objective, dynamic assessment of local urban safety levels     |
| **Privacy Safeguards**     | Strict exclusion of personal PII (email, phone, exact address)        | Anonymity and safety protection for reporting users            |

---

## Documentation Index

Explore the comprehensive documentation for the SHEield AI Community Safety Network:

- [Architecture & Technical Flow](./architecture.md)
- [Feature Specifications](./features.md)
- [Database Schema & Prisma Models](./database.md)
- [Server Functions & API Reference](./api.md)
- [Authentication, Authorization & Security](./authentication-and-security.md)
- [Moderation Workflow & Governance](./moderation.md)
- [Dynamic Area Safety Scoring](./safety-scoring.md)
- [Frontend Architecture & UI Design](./frontend.md)
- [End-to-End User Flows](./user-flows.md)
- [Testing & Quality Assurance](./testing.md)
- [Production Deployment & Database Migrations](./deployment.md)
