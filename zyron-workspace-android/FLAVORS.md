# Zyron Workspace (Android) — Flavors & Compatibility Guide

> Defines the dual Android `productFlavors` (`legacy` and `modern`) on flavor dimension `"api"`, manifest merging rules, edge-to-edge & predictive back setup, compatibility guardrails, and build commands.

---

## 1. Flavor Matrix

| Property | `legacy` | `modern` |
| :--- | :--- | :--- |
| **Flavor Dimension** | `api` | `api` |
| **Android Versions** | Android 8.1 – 10 | Android 11 – 15+ |
| **`minSdk`** | `27` | `30` |
| **`targetSdk`** | `29` | `35` |
| **`compileSdk`** | `35` (shared module level) | `35` (shared module level) |
| **`applicationId`** | `com.zyron.workspace` | `com.zyron.workspace` |
| **`resValue` `app_name`** | `Zyron Workspace (8.1-10)` | `Zyron Workspace` |
| **Edge-to-Edge** | Explicit system bar colors + `SafeArea` | Enforced edge-to-edge + transparent bars + `SafeArea` |
| **Predictive Back** | Not applicable (API 33+) | Enabled (`enableOnBackInvokedCallback="true"` + `PopScope`) |
| **Primary Distribution** | Direct sideload APK for Android 8.1–10 | Android 11–15+ devices & Play Store track |

---

## 2. Build & Run Commands

```bash
# Debug
flutter run --flavor legacy --dart-define-from-file=dart_defines.json
flutter run --flavor modern --dart-define-from-file=dart_defines.json

# Release APKs
flutter build apk --release --flavor legacy --dart-define-from-file=dart_defines.json
flutter build apk --release --flavor modern --dart-define-from-file=dart_defines.json

# Play Store App Bundle (modern only)
flutter build appbundle --release --flavor modern --dart-define-from-file=dart_defines.json
```
