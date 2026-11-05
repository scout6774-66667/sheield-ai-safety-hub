# Android Build & Release Guide

This document explains how to build, sign, and generate APK / AAB artifacts for the native Android application in `mobile-android/`.

---

## Build Prerequisites

- **JDK**: Java Development Kit 17 (or Java 21)
- **Android SDK**: Build Tools 34.0.0, Platform SDK 34
- **Gradle**: 8.x with Gradle Kotlin DSL

---

## Generating Build Artifacts

### 1. Build Debug APK

```bash
cd mobile-android
./gradlew assembleDebug
```

Output: `app/build/outputs/apk/debug/app-debug.apk`

### 2. Build Release APK / App Bundle (AAB)

```bash
cd mobile-android
# Generate APK
./gradlew assembleRelease

# Generate Android App Bundle for Google Play Store
./gradlew bundleRelease
```

Output: `app/build/outputs/bundle/release/app-release.aab`

---

## Release Signing Configuration

Configure signing keys via environment variables before building release packages (`mobile-android/app/build.gradle.kts`):

```bash
export KEYSTORE_PASSWORD="your_secure_keystore_password"
export KEY_ALIAS="sheieldkey"
export KEY_PASSWORD="your_secure_key_password"
```

---

## Cross References

- [Android Application Guide](../mobile/android.md)
- [Android Permissions Guide](../mobile/permissions.md)
- [Production Checklist](production-checklist.md)
