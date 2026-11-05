# AI Route Scoring Methodology

This document defines the mathematical methodology and routing pipeline for evaluating alternative transit polylines.

---

## Route Evaluation Pipeline

```text
Destination Input
       │
       ▼
Routing Engine (Extract polyline candidate paths: P1, P2, P3)
       │
       ▼
Discretize Polylines into 100-meter Segments
       │
       ▼
Compute Segment Risk Scores (R_seg) for Each Step
       │
       ▼
Aggregate Route Safety Score: Score = 100 * (1 - Weighted_Avg(R_seg))
       │
       ▼
Sort Routes by Composite Index: (Safety Score vs. Transit Duration)
       │
       ▼
Recommend Optimal Safe Route
```

---

## Route Scoring Heuristics

Given a path $P$ composed of $n$ segments, the overall Route Safety Score $S_{route} \in [0, 100]$ is computed as:

$$S_{route} = \max\left(0, 100 \cdot \left(1 - \frac{1}{\sum l_i} \sum_{i=1}^{n} l_i \cdot R_{seg, i}\right) - P_{hazard}\right)$$

Where:

- $l_i$ is the length of segment $i$.
- $R_{seg, i}$ is the segment risk score.
- $P_{hazard}$ is an additional penalty deducted if an active High-Risk report is within 50m of the polyline.

---

## Cross References

- [Risk Analysis Engine](risk-analysis.md)
- [AI Safe Route Feature](../features/ai-safe-route.md)
- [Database Journeys Reference](../database/journeys.md)
