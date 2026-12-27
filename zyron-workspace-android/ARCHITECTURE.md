# Zyron Workspace (Android) — Architecture Specification

> Flutter (Dart) Material 3 + Swiss Neo-Brutalist staff companion app (`com.zyron.workspace`) for **ZYRON Community**.
> Visual tokens strictly match `docs/COLORS.md` and `docs/DESIGN.md`. Data models strictly match the live Supabase Postgres schema.

---

## 1. Goals & Requirements

### Functional Requirements
1. **Authentication (`features/auth`)**: Supabase Auth email/password (`signInWithPassword`), persistent session across restarts, silent token refresh, explicit sign-out, client-side validation, and inline Swiss error banner.
2. **Tabbed Submissions Feed (`features/submissions`)**:
   - **Tab 1 — Hackathon Duos** (`public.zyron_hackathon_registrations`)
   - **Tab 2 — Community Onboarding** (`public.zyron_onboarding_applications`)
   - Pull-to-refresh, cursor/range pagination, debounced search, Problem Statement filter (`All`, `PS 01`, `PS 02`, `PS 03`, `Custom PS`) on Duos, Track filter (`All`, `Tech`, `Non-Tech`) & Squad filter (`All`, `Zyron Arc`, `Zyron Astra`, `Zyron X`, `Zyron Nexus`, `Chill & Socialize`) on Onboarding.
3. **Submission Detail Sheet / Screen**: Responsive modal bottom sheet (`DraggableScrollableSheet`) on phones with expand-to-full-screen option on compact screens / side-detail pane on tablets. Shows full member, academic, intro, track/squad, and portfolio/GitHub data with one-tap copy email/phone and scheme-validated external URL launch.
4. **Light / Dark Swiss Theme Toggle**: Persisted under key `zyron-theme` (parity with `zyron-web`), defaulting to Light (`#FAF9F6`) with Obsidian Dark (`#090B10`), swapping theme-aware brand assets (`assets/brand/light/` vs `assets/brand/dark/`).

### Non-Functional Requirements
- **API Coverage**: Android 8.1–10 (`legacy` flavor, API 27–29) and Android 11–15+ (`modern` flavor, API 30–35). See [FLAVORS.md](./FLAVORS.md).
- **Performance**: 60 fps list scrolling, lazy `ListView.builder` with stable `ValueKey(id)`, bundled fonts (no runtime font fetch stalls on older TLS/slow networks), debounced search (300 ms).
- **Security**: Zero hardcoded secrets, zero `service_role` keys, encrypted session persistence, strict URI scheme allowlist (`http`/`https`) for user-submitted portfolio URLs, plain `Text` rendering only (never HTML), RLS least-privilege hardening.
- **Accessibility**: Minimum `48x48dp` tap targets, WCAG AA contrast pairings locked per `docs/COLORS.md`, semantic labels on icon buttons/copy actions, honors `MediaQuery.disableAnimationsOf(context)`.

---

## 2. Directory Structure

```text
zyron-workspace-android/
├── android/                           # Native Gradle flavors & manifests (see FLAVORS.md)
├── lib/
│   ├── main.dart                      # Bootstrap: bindings, flavor, env check, Supabase init, ProviderScope
│   ├── app.dart                       # MaterialApp, ThemeMode, AnimatedTheme, AuthGate
│   ├── core/
│   │   ├── config/                    # app_env.dart, flavor_config.dart
│   │   ├── errors/                    # app_failure.dart
│   │   ├── supabase/                  # secure_session_storage.dart, error_mapper, tables
│   │   ├── theme/                     # swiss_colors.dart, swiss_theme.dart, swiss_typography.dart, theme_controller.dart
│   │   └── utils/                     # clipboard_helper, date_formatter, debouncer, url_helper, validators
│   ├── features/
│   │   ├── auth/                      # auth_repository, auth_controller, login_screen
│   │   └── submissions/               # dtos, repository, domain models, filters, feed & detail sheet
│   └── widgets/                       # swiss_card, swiss_button, swiss_badge, swiss_text_field, zyron_wordmark
├── test/
├── dart_defines.example.json
└── pubspec.yaml
```

---

## 3. Verified Supabase Data Models & Security

- **`zyron_hackathon_registrations`**: `id (uuid)`, `created_at (timestamptz)`, `team_name (text)`, `problem_statement (text)`, `member1_name..member1_grade (text)`, `member1_age (int4, nullable)`, `member1_gender (text, nullable)`, `member1_portfolio (text, nullable)`, `member2_*`, `idea (text, nullable)`.
- **`zyron_onboarding_applications`**: `id (uuid)`, `created_at (timestamptz)`, `discord (text)`, `name (text)`, `age (text)`, `city (text)`, `email (text)`, `mobile (text)`, `college (text)`, `course (text)`, `stream (text)`, `hobbies (text)`, `note (text)`, `track (text)`, `team (text)`, `why_join (text, nullable)`, `team_job (text, nullable)`.
- **Security Hardening**: Disable public email signup in Supabase Auth or scope RLS `SELECT` policies to `app_metadata.role = 'admin'`; store `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` only in `--dart-define-from-file=dart_defines.json` (gitignored); persist sessions in `flutter_secure_storage` (`encryptedSharedPreferences: true, resetOnError: true`) with `android:allowBackup="false"`.
