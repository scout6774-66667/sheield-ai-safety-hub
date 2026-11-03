# Community Safety Network — Dynamic Area Safety Scoring

## 1. Concept & Intended Use

The **SHEield AI Community Safety Score** is a real-time, dynamic safety indicator calculated server-side to help commuters gauge recent environmental safety trends in their current vicinity.

> **CRITICAL DISCLAIMER:**
> The Community Safety Score is a **heuristic, community-derived safety indicator**. It is **NOT** a scientifically validated predictive crime model, nor does it guarantee absolute safety in any geographic area. It must be interpreted responsibly alongside personal vigilance and official public safety advisories.

---

## 2. Dynamic Scoring Algorithm

The safety score is evaluated dynamically on every community query in [`src/lib/community.server.ts`](file:///Users/sohamghosh/sheield-ai-safety-hub/src/lib/community.server.ts). It balances positive signals (verified safe zones, resolved issues, community confirmations) against risk signals (high-severity alerts, unverified reports, recent disputes).

```mermaid
flowchart TD
    Base[Base Safety Score: 95]

    Sub1["- 5 × High / Critical Severity Reports"]
    Sub2["- 2 × (Total Reports - Verified Reports)"]
    Add1["+ 3 × Resolved Incidents"]

    Clamp["Bounded Clamping: Math.max(65, Math.min(98, score))"]

    Base --> Sub1
    Sub1 --> Sub2
    Sub2 --> Add1
    Add1 --> Clamp

    Clamp --> Classify{Score Evaluation}
    Classify -->|Score >= 80| Good[GOOD: Safe for Solo Commuting]
    Classify -->|70 <= Score < 80| Mod[MODERATE: Exercise Standard Vigilance]
    Classify -->|Score < 70| Alert[HIGH ALERT: Active Hazards Detected]
```

---

## 3. Mathematical Formula

```typescript
// 1. Extract category counts
const totalReports = reports.length;
const highRiskCount = reports.filter(
  (r) => r.severity === "HIGH" || r.severity === "CRITICAL",
).length;
const verifiedCount = reports.filter(
  (r) => r.status === "VERIFIED" || r.status === "RESOLVED",
).length;
const resolvedCount = reports.filter((r) => r.status === "RESOLVED").length;

// 2. Compute dynamic penalty and boost values
let calculatedScore =
  95 - highRiskCount * 5 - Math.max(0, totalReports - verifiedCount) * 2 + resolvedCount * 3;

// 3. Bound score to prevent artificial extremes
calculatedScore = Math.max(65, Math.min(98, calculatedScore));
```

---

## 4. Recency & Time-Decay Dynamics

1. **Active Incidents vs. Historical Data:** Query filters prioritize active, recent reports (`created_at: desc`).
2. **Resolution Bonus:** When hazards are resolved, they transition from active penalties into positive score stabilizers (`+3` boost).
3. **Bounded Range:** By keeping the score bounded between `65%` and `98%`, the algorithm avoids creating unnecessary panic while accurately reflecting elevated caution when multiple severe reports concentrate in a local corridor.

---

## 5. Commuter Safety Status Levels

| Status Badge   | Score Range |   Color Token   | Interpretation                                                                     |
| :------------- | :---------: | :-------------: | :--------------------------------------------------------------------------------- |
| **GOOD**       |  $80 - 98$  | Emerald / Green | Well-lit routes, active safe havens, few or no active severe alerts.               |
| **MODERATE**   |  $70 - 79$  | Amber / Orange  | Minor transit disruptions or street light outages reported; stick to main avenues. |
| **HIGH ALERT** |  $65 - 69$  |   Coral / Red   | Multiple high-severity or unverified hazards reported in the immediate vicinity.   |
