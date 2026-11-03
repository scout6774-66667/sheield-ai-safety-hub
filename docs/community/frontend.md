# Community Safety Network — Frontend Architecture & UI Design

## 1. Overview & Visual Design System

The Community user interface is implemented in [`src/components/dashboard/CommunityView.tsx`](file:///Users/sohamghosh/sheield-ai-safety-hub/src/components/dashboard/CommunityView.tsx) and mounted in [`src/routes/dashboard.tsx`](file:///Users/sohamghosh/sheield-ai-safety-hub/src/routes/dashboard.tsx).

The design strictly adheres to the established **SHEield AI design tokens**:

- **Backgrounds:** Warm cream (`bg-[#FAF7F2]`), pristine white cards with subtle border strokes (`border-[#EDE5D8]`).
- **Typography:** Deep plum (`text-[#2A1526]`), muted mauve (`text-[#6E5968]`), and elegant font hierarchies.
- **Accents:** Soft rose pink (`#E892A2`, `#F4B8C5`), royal plum buttons (`bg-[#2A1526] hover:bg-[#3D2038]`).
- **Status Indicators:**
  - Emergency / Critical: Coral & Rose Red (`bg-rose-50 text-rose-700 border-rose-200`)
  - Safe / Verified: Emerald & Mint Green (`bg-emerald-50 text-emerald-700 border-emerald-200`)
  - Caution / Review: Amber & Sunburst Gold (`bg-amber-50 text-amber-700 border-amber-200`)

---

## 2. Component Structure & Sections

```mermaid
flowchart TD
    Dashboard[src/routes/dashboard.tsx]
    CommunityView[CommunityView.tsx]

    subgraph Header & Controls
        Header[Header & 'Report a Safety Issue' Action]
        KPIs[4 KPI Metric Cards]
        Filters[Category Filter Pills & Real-Time Search]
    end

    subgraph Interactive Visualizer
        Map[Interactive SVG Community Safety Map]
        MarkerPopup[Selected Marker Detail Card]
    end

    subgraph Live Intelligence Feed
        Cards[Community Report Cards]
        Actions[Confirm / Dispute / Flag / Delete Buttons]
    end

    subgraph Side Intelligence Panels
        ScoreCard[Area Safety Score Card & Recency Breakdown]
        Contribution[Personal Impact Metrics & People Helped]
        Guidelines[Community Safety Guidelines & Emergency Hotline]
    end

    subgraph Modals
        ReportModal[Create Report Modal]
        FlagModal[Report Content / Flagging Modal]
    end

    Dashboard --> CommunityView
    CommunityView --> Header
    CommunityView --> KPIs
    CommunityView --> Filters
    CommunityView --> Map --> MarkerPopup
    CommunityView --> Cards --> Actions
    CommunityView --> ScoreCard
    CommunityView --> Contribution
    CommunityView --> Guidelines
    CommunityView --> ReportModal
    CommunityView --> FlagModal
```

---

## 3. Detailed UI Sections

### 1. High-Level KPI Summary Cards

Four primary indicator cards displaying live aggregates fetched from the PostgreSQL database:

- **Nearby Reports:** Total active reports within the commuter's sector.
- **Verified Reports:** Submissions confirmed by $\ge 5$ community members or administrators.
- **Active Alerts:** Count of `HIGH` or `CRITICAL` severity hazards requiring immediate caution.
- **Community Impact:** Total estimated commuters protected across the platform.

### 2. Category Filter Bar & Live Search

- **Filter Pills:** Horizontal scrollable badges for `ALL`, `Poor Lighting`, `Suspicious Activity`, `Harassment`, `Unsafe Road`, `Transport Issue`, `Safe Haven`, and more.
- **Search Input:** Real-time query box with instant text filtering on titles, descriptions, and landmark names.

### 3. Interactive Community Safety Map

- Scaled SVG map component rendering real-time incident pins and safe zones.
- Interactive click selection displaying full details in an overlay badge.
- Viewport toggle tabs to filter map layers (`ALL`, `SAFE`, `CAUTION`, `HIGH RISK`, `FACILITIES`).

### 4. Community Incident Cards

Each report card features:

- Severity & Category badge with icon.
- Location landmark and human-readable time-ago timestamp (`"5 min ago"`, `"2h ago"`).
- Detailed issue description with commuter advice.
- Verification count with interactive **Confirm** button (optimistic UI).
- Dispute indicator with feedback trigger.
- Overflow menu for **Flag Content** and **Delete Report** (if owner/admin).

### 5. Area Safety Status & Personal Impact Panels

- Displays the dynamic Area Safety Score percentage with meter bar.
- Shows user's real contribution metrics (Reports submitted, Reports verified, Helpful confirmations, People protected).
- Reusable Emergency SOS button invoking the platform-wide SOS trigger.

---

## 4. Preservation of Dashboard Sidebar

The integration in `src/routes/dashboard.tsx` seamlessly renders `CommunityView` when the `activeTab === "Community"`.

- **Sidebar Integrity:** The desktop and mobile sidebars remain intact without altering layout, scaling, or cropping.
- **Artwork Preservation:** The 614 × 2048 illustration remains properly bottom-anchored and proportional across all tab transitions.
