# Mobile Navigation Architecture

This document documents the screen navigation graphs and transition controllers for both the native Android app and the browser-based mobile simulator.

---

## Native Android Navigation Graph

The native Android app uses Jetpack Navigation Compose with a centralized `NavHost` defined in `MainActivity.kt`:

```text
                               +----------------+
                               |  Splash Screen |
                               +----------------+
                                       │
                                       ▼
                             +--------------------+
                             |  Onboarding Screen |
                             +--------------------+
                                       │
                                       ▼
                               +----------------+
                               |  Login Screen  |
                               +----------------+
                                       │
                                       ▼
                            +----------------------+
                            |   Dashboard Screen   |
                            +----------------------+
                                       │
         +-------------+---------------+---------------+-------------+
         │             │               │               │             │
         ▼             ▼               ▼               ▼             ▼
   +-----------+ +------------+ +--------------+ +-----------+ +-----------+
   | SOSScreen | | Safe Route | | RideVerifier | |  Reports  | |  Profile  |
   +-----------+ +------------+ +--------------+ +-----------+ +-----------+
```

---

## Route Constants (`Destinations`)

```kotlin
object Destinations {
    const val SPLASH = "splash"
    const val ONBOARDING = "onboarding"
    const val LOGIN = "login"
    const val DASHBOARD = "dashboard"
    const val SOS = "sos"
    const val SAFE_ROUTE = "safe_route"
    const val RIDE_VERIFICATION = "ride_verification"
    const val REPORTS = "reports"
    const val PROFILE = "profile"
}
```

---

## Browser Simulator Screen State Machine

In `src/routes/mobile.tsx`, navigation is managed via local React state (`activeScreen`):

```typescript
type MobileScreen =
  | "onboarding"
  | "dashboard"
  | "safe_route"
  | "guardian"
  | "map"
  | "alerts"
  | "intelligence"
  | "ride_verify"
  | "sos"
  | "safe_zones"
  | "incident_report"
  | "voice_assistant"
  | "community"
  | "notifications"
  | "profile";
```

Transitions occur smoothly via Framer Motion slide-in animations when the user interacts with the bottom navigation bar or the slide-out simulator drawer.

---

## Cross References

- [Android Native Guide](android.md)
- [Browser Mobile Simulator](browser-mobile.md)
- [Android Permissions](permissions.md)
