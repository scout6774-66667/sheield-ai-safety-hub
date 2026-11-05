# Browser Mobile Simulator

This document details the interactive browser-based mobile simulator implemented in `src/routes/mobile.tsx`.

---

## Purpose

The browser mobile simulator provides an interactive demonstration environment where users, reviewers, and evaluators can experience the mobile application workflows directly inside a web browser without needing a physical Android device or emulator.

---

## Architecture & Interactive Controls

The simulator renders a responsive mobile device frame containing complete navigational workflows:

```text
                                  +-------------------+
                                  |  Top Status Bar   | (Carrier, Time, Battery)
                                  +-------------------+
                                  |                   |
                                  |   Active Mobile   |
                                  |    Screen View    |
                                  |                   |
                                  +-------------------+
                                  | Bottom Navigation | (Home, Routes, SOS, Profile)
                                  +-------------------+
```

---

## Simulated Screen Modules

1. **Onboarding & Splash**: Animated welcome screen with feature walk-through slides.
2. **Mobile Dashboard**: Primary safety hub displaying live safety score (92%), emergency call shortcuts, and recent alerts.
3. **Safe Route Navigator**: Origin/destination input, route risk evaluation, and step-by-step turn guidance.
4. **Journey Guardian**: Active trip tracker with deviation alerts and safety check-in countdowns.
5. **Ride Verifier**: Interactive license plate scanner interface with safety score results.
6. **Emergency SOS**: Panic button with 3-second abort countdown and emergency contact broadcast indicators.
7. **Safe Zone Finder**: Interactive categorized list of nearby police stations, hospitals, and verified shelters.
8. **Incident Logger**: Report submission interface with incident category selectors.
9. **Voice Assistant**: Hands-free voice trigger simulator with speech recognition animation.
10. **Mobile Profile**: Trusted contact list, blood group/medical tags, and emergency preferences.

---

## Quick Navigation Drawer

For rapid evaluation, the simulator includes a slide-out drawer providing 1-click jumps directly to any simulated screen state.

---

## Cross References

- [Native Android Application](android.md)
- [Mobile Navigation Graph](navigation.md)
- [Web Architecture Overview](../architecture/web-architecture.md)
