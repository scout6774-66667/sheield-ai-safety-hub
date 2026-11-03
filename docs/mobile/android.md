# Android Native Application Guide

This document provides a technical guide to the native Android application located in `mobile-android/`.

---

## Technical Specifications

- **Package Namespace**: `com.sheield.ai`
- **Application ID**: `com.sheield.ai` (Debug suffix: `.debug`)
- **Version Code**: `1`
- **Version Name**: `1.0.0`
- **Minimum SDK**: `24` (Android 7.0)
- **Target / Compile SDK**: `34` (Android 14)
- **UI Framework**: Jetpack Compose with Material Design 3

---

## Gradle Configuration (`mobile-android/app/build.gradle.kts`)

```kotlin
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.jetbrains.kotlin.android)
    alias(libs.plugins.compose.compiler)
}

android {
    namespace = "com.sheield.ai"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.sheield.ai"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
        vectorDrawables.useSupportLibrary = true
    }

    buildFeatures {
        compose = true
    }

    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.14"
    }
}
```

---

## Screen Implementation Architecture (`Screens.kt`)

All Compose screens are declared in `com.sheield.ai.ui.screens.Screens.kt` with unified styling and theme constants:

- **SplashScreen**: Animated brand icon with auto-transition to onboarding.
- **OnboardingScreen**: Multi-page introduction explaining AI safe routes, ride verification, and SOS alarms.
- **LoginScreen**: Input fields for email and password with error validation states.
- **DashboardScreen**: Primary mobile screen featuring safety scores, quick-action cards, and active journey summaries.
- **SOSScreen**: High-contrast panic alarm interface with visual pulsating emergency rings.
- **SafeRouteScreen**: Destination lookup with safety comparison cards.
- **RideVerificationScreen**: Number plate entry and validation badge display.
- **ReportsScreen**: Community safety incident logger and incident feed.
- **ProfileScreen**: Emergency contacts, medical profile, and notification settings.

---

## Current Status & Next Steps

| Component               | Status      | Next Engineering Step                                    |
| ----------------------- | ----------- | -------------------------------------------------------- |
| Compose UI & Navigation | Implemented | Add shared viewmodels for state persistence              |
| Theming & Design System | Implemented | Add dynamic dark/light mode switching                    |
| Camera OCR Pipeline     | Prototype   | Integrate Google ML Kit Text Recognition                 |
| Geolocation Tracking    | Prototype   | Integrate FusedLocationProviderClient Foreground Service |
| SMS Emergency Fallback  | Prototype   | Integrate Android `SmsManager` with runtime permissions  |

---

## Cross References

- [Android Architecture Overview](../architecture/android-architecture.md)
- [Android Permissions Guide](permissions.md)
- [Android Build & Signing](../deployment/android-build.md)
