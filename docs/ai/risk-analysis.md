# Safety Risk Analysis Engine

This document outlines the theoretical model, scoring heuristics, and risk calculation algorithms planned for the safety evaluation engine in **SHEield AI**.

---

## Risk Evaluation Model

The risk analysis engine is designed to evaluate geographical corridors and assign a composite **Segment Risk Score ($R_{seg}$)** between 0.0 (Extremely Safe) and 1.0 (Critical Hazard).

$$R_{seg} = w_1 \cdot I_{density} + w_2 \cdot (1 - L_{illum}) + w_3 \cdot C_{temporal} + w_4 \cdot (1 - S_{proximity})$$

### Risk Weights and Parameters:

1. **$I_{density}$ (Incident Density)** ($w_1 = 0.35$): Normalized count of verified safety reports (`Report` table) within a 250m radius of the corridor segment.
2. **$L_{illum}$ (Lighting Index)** ($w_2 = 0.25$): Street illumination level (0.0 for unlit alleys, 1.0 for continuously lit arterial roads).
3. **$C_{temporal}$ (Temporal Risk Multiplier)** ($w_3 = 0.20$): Time-of-day factor increasing during late-night hours (22:00 to 05:00).
4. **$S_{proximity}$ (Safe Zone Proximity)** ($w_4 = 0.20$): Distance factor to the nearest open emergency hospital or 24/7 police station.

---

## Current vs. Production Status

- **Current Repository**: Operates on simulated scenario scores (e.g., 96% Safe for main roads vs. 64% for dark alleys) to validate UI behavior, component rendering, and user workflows.
- **Production Roadmap**: Implementation of spatial PostGIS queries against municipal open data portals and real-time community report clusters.

---

## Cross References

- [Route Scoring Methodology](route-scoring.md)
- [AI Safe Route Feature](../features/ai-safe-route.md)
- [Incident Intelligence](incident-intelligence.md)
