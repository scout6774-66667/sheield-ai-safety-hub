# Android Native Application Architecture

This document describes the structure, UI implementation, component hierarchy, and build setup of the native Android application located in `mobile-android/`.

---

## Technical Specifications

- **Language**: Kotlin `v1.9.24` / Kotlin Compiler Extension `1.5.14`
- **UI Framework**: Jetpack Compose with Material Design 3
- **Navigation**: Jetpack Navigation Compose (`androidx.navigation:navigation-compose`)
- **Target SDK**: API 34 (Android 14)
- **Minimum SDK**: API 24 (Android 7.0 Nougat)
- **Build System**: Gradle Kotlin DSL (`build.gradle.kts`)
- **Package Namespace**: `com.sheield.ai`

---

## Directory Structure

```text
mobile-android/
├── app/
│   ├── src/main/
│   │   ├── java/com/sheield/ai/
│   │   │   ├── MainActivity.kt         # Entry activity and NavHost controller
│   │   │   ├── ui/
│   │   │   │   ├── screens/
│   │   │   │   │   └── Screens.kt      # Compose screen implementations
│   │   │   │   └── theme/
│   │   │   │       ├── Color.kt        # Material 3 Color definitions
│   │   │   │       ├── Theme.kt        # MaterialTheme wrapper
│   │   │   │       └── Type.kt         # Typography configurations
│   │   ├── AndroidManifest.xml         # App configuration & permissions
│   │   └── res/                        # Resources (drawables, strings, mipmaps)
│   └── build.gradle.kts                # App dependencies and build configs
├── build.gradle.kts                    # Root build script
├── settings.gradle.kts                 # Project repositories and settings
└── build-apk.ps1                       # Build script helper
```

---

## Navigation Graph & Activity Lifecycle

The application operates as a Single-Activity architecture using `MainActivity.kt` with Navigation Compose:

```text
                                  +--------------+
                                  | SplashScreen |
                                  +--------------+
                                         │
                                         ▼
                               +------------------+
                               | OnboardingScreen |
                               +------------------+
                                         │
                                         ▼
                                  +-------------+
                                  | LoginScreen |
                                  +-------------+
                                         │
                                         ▼
                              +--------------------+
                              |  DashboardScreen   |
                              +--------------------+
                                         │
            +-------------+--------------+--------------+-------------+
            │             │              │              │             │
            ▼             ▼              ▼              ▼             ▼
      +-----------+ +-----------+ +-------------+ +-----------+ +-----------+
      | SOSScreen | | RouteScr. | | RideVerify. | | ReportScr | | ProfileSc |
      +-----------+ +-----------+ +-------------+ +-----------+ +-----------+
```

### Destination Routes (`Destinations`)

- `SPLASH`: Brand introduction with animated entrance.
- `ONBOARDING`: Feature overview carousel for first-time users.
- `LOGIN`: Mobile sign-in and credential verification interface.
- `DASHBOARD`: Central mobile safety dashboard with quick action triggers.
- `SOS`: Emergency activation screen with panic countdown.
- `SAFE_ROUTE`: Route search with safety index comparison.
- `RIDE_VERIFICATION`: Number plate and driver validation UI.
- `REPORTS`: Incident feed and community alert logger.
- `PROFILE`: Emergency contacts, medical profile, and notification settings.

---

## Android Manifest & Permissions

The `AndroidManifest.xml` specifies permissions necessary for safety functionality:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.sheield.ai">
    <!-- Network Access -->
    <uses-permission android:name="android.permission.INTERNET" />

    <!-- Spatial & Geofencing -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

    <!-- Optical Plate & Incident Media Capture -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />

    <!-- Haptic Alerts & Emergency Channels -->
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.SEND_SMS" />
    <uses-permission android:name="android.permission.CALL_PHONE" />
</manifest>
```

---

## Current Status vs. Production Roadmap

- **Implemented**: Jetpack Compose UI layout, Material 3 theming, full navigation flow, simulated SOS triggers, and verification screens.
- **Prototype**: Plate OCR and voice assistant screens operate on simulated test datasets.
- **Planned**: Background location foreground service, native camera Google ML Kit OCR integration, SMS broadcast dispatch on cellular modems.

---

## Cross References

- [Mobile Navigation Reference](../mobile/navigation.md)
- [Android Permissions Guide](../mobile/permissions.md)
- [Android Build Guide](../deployment/android-build.md)
