# Zyron Workspace (Android) — UI/UX Specification (`UI_UX.md`)

> Strictly derived from `docs/DESIGN.md` and `docs/COLORS.md` so **Zyron Workspace** (`com.zyron.workspace`) looks **1:1 identical** to the `zyron-web` Next.js website.

---

## 1. Visual Parity Rules (Website 1:1)

1. **Zero Glassmorphism & Zero Gradient Text:** Every surface is opaque (`#FAF9F6` / `#FFFFFF` / `#F1EFE9` in Light; `#090B10` / `#111520` / `#181E2E` in Dark). Wordmarks render `ZY` in `c.ink` and `RON` in `c.purple` — never gradient shaders.
2. **2dp Solid Structural Borders + 0-Blur Offset Shadows:**
   - **Cards (`SwissCard`):** `2dp` `c.border`, `16dp` radius, `Offset(5, 5)` shadow (`0` blur), shifting to `Offset(8, 8)` with `c.shadowHover` when pressed/focused.
   - **Buttons (`SwissButton`):** `2dp` `c.border`, `8dp` radius, `Offset(3, 3)` shadow, depressing `translate(2, 2)` with `Offset(1, 1)` on tap (`160ms`, `Cubic(0.22, 1.0, 0.36, 1.0)`).
   - **Badges (`SwissBadge`):** `2dp` `c.ink` / `c.border`, `6dp` radius, uppercase `10sp–11sp` ExtraBold tracking.
3. **Typography (`Bricolage Grotesque` + `IBM Plex Sans`):**
   - Headlines / Team Names / Wordmark: `Bricolage Grotesque` Bold/ExtraBold, `-0.03em` letter spacing.
   - Body / Metadata / Counts: `IBM Plex Sans` Regular/Medium/SemiBold/Bold with `tabularFigures()`.

---

## 2. Screen Blueprints

### Screen 1: Login (`LoginScreen`)
- **Top Bar:** Sticky `WorkspaceHeader` with ZYRON Z-Prism icon tile (`28x28`, `2dp` border), `ZYRON` wordmark, and `ThemeToggleButton` (`Sun` / `Moon`).
- **Poster Hero Card:**
  - Eyebrow badge: `STAFF WORKSPACE • AUTH REQUIRED` (`c.purple` fill, white text)
  - Oversized title: `ZYRON WORKSPACE` (`RON` in `c.purple`)
  - Subtitle: `Sign in with your ZYRON admin email & password to inspect live Forge Duo registrations and Community Onboarding submissions.`
- **Login Form Card (`SwissCard`):**
  - `Email` (`SwissTextField`, `2dp` border, `c.bg` fill, purple focus border)
  - `Password` (`SwissTextField` with visibility toggle)
  - Inline `SwissErrorBanner` if credentials fail
  - Full-width `SwissButton` (`c.ink` bg, `c.bg` text): `Sign In to Workspace →`
- **Footer Badge:** `Maintained by Viraj` · `Managed by Core`

### Screen 2: Tabbed Submissions Feed (`SubmissionsFeedScreen`)
- **Top App Bar (`WorkspaceHeader`):** `ZYRON` mark + `ThemeToggleButton` + `Sign Out` `SwissButton`.
- **Inverted Ticker / Summary Strip:** Full-bleed `c.ink` bar with `c.bg` uppercase text showing live counts (`X FORGE DUOS ✦ Y ONBOARDING APPS ✦ FLAVOR: MODERN/LEGACY`).
- **2-Tab Bar (`SwissTabBar`):**
  - Tab 1: `Forge Duos` (with live count pill)
  - Tab 2: `Onboarding` (with live count pill)
- **Search & Filter Rail:**
  - `SwissTextField` search bar (`Search team, name, email, school, city...`)
  - Horizontal `no-scrollbar` filter chips (`All`, `PS 01`, `PS 02`, `PS 03`, `Custom PS` on Tab 1; `All`, `Tech`, `Non-Tech`, `Zyron Arc`, `Zyron Astra`, `Zyron X`, `Zyron Nexus` on Tab 2).
- **Cards (`SwissCard`):**
  - **Hackathon Duo Card:** Team name (`Bricolage Grotesque`), PS badge (`PS 01`/`PS 02`/`PS 03`/`CUSTOM PS` in locked contrast color), Member 1 & Member 2 summary lines (`Name · Age · Grade · School`), timestamp in IST.
  - **Onboarding Card:** Applicant name, Squad badge (`Arc` purple, `Astra` emerald, `X` orange, `Nexus` panel), Track pill (`Tech` / `Non-Tech`), College & City, Discord handle (`Not provided` muted pill if missing).

### Screen 3: Submission Detail Sheet (`SubmissionDetailSheet`)
- **`DraggableScrollableSheet`** with `2dp` top border, solid `c.panel` surface, and `SwissBadge` drag handle.
- Displays full structured sections in `c.panelAlt` `2dp`-bordered blocks (matching `/onboard` Review cards & `/forge` Summary):
  - **Hackathon Duo:** Team & PS Brief, Member 1 card, Member 2 card, Idea/Note block.
  - **Onboarding:** Basic Info, Contact, Academics & Hobbies, Track & Squad (`Why Join` & `Role Offered` when squad != Chill), Intro Note.
- **Quick Actions (`DetailActionRow`):** One-tap `Copy Email`, `Copy Phone`, and `Open Portfolio / GitHub` (`http`/`https` validated).
