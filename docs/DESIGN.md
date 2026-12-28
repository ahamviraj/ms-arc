# ZYRON Community — Design System (`DESIGN.md`)

**Last Updated:** 2026-12-27

> Design system for **ZYRON Community** (`zyron-web/`), combining a Swiss Neo-Brutalist grid with the **ZYRON Forge Hackathon-First Bento** architecture across `/`, `/forge`, and `/onboard`.

---

## 1. Visual Identity & Aesthetic Direction

- **Style:** Swiss Neo-Brutalist + Hacker/Builder Zine (bold `2px` borders, hard `0`-blur offset shadows, crisp Bento cards, zero corporate fluff).
- **Core Brand Motif:** Theme-aware `ZYRON` & Squad emblems (`BrandLogo` switching `/brand/light/{name}.png` and `/brand/dark/{name}.png` for `zyron`, `zyron-arc`, `zyron-astra`, `zyron-x`, `zyron-nexus`, `zyron-general`, `zyron-hackathon`, `core-terminal`) alongside `/assets/zyron-forge-banner.png`, `/assets/scar-ai-logo.png`, `/assets/grok-build-logo.png`, and `/assets/clean_ms-arc-avatar.png`.
- **Anti-Slop Principles (`unslop`):**
  - No blurred-glass top pills or glowing neon blobs.
  - Concrete, specific community copy (*"Solo & Duo • FREE"*, *"Beginner-first research & build hackathon"*, *"Ms. Arc runs onboarding, counting, levels & extra roles"*).
  - Crisp Lucide SVG icons (`lucide-react`) and brand artwork instead of emoji clutter inside UI buttons or headers.

---

## 2. Typography

Loaded in `zyron-web/src/app/layout.tsx` via `next/font/google`:

| Role | Font Family | Weights | CSS Variable | Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Headings** | `Bricolage_Grotesque` | Default variable weights (`700`, `800` classes) | `--font-display` | Applied to `h1, h2, h3, h4, .font-display`; `letter-spacing: -0.03em` |
| **Body / UI** | `IBM_Plex_Sans` | `400`, `500`, `600`, `700` | `--font-sans` | Crisp tabular readability for schedules, rubrics, forms, and long-form copy |

### Type Scale Highlights
- **Takeover Hero H1 (`/`):** `clamp(2.5rem, 7vw, 5rem)`, `font-extrabold`, `uppercase`, `leading-[0.9]`, `tracking-tighter`.
- **Subpage H1 (`/forge`, `/onboard`):** `text-3xl sm:text-5xl`, `font-extrabold`, `uppercase`.
- **Section H2:** `text-2xl sm:text-3xl`, `font-extrabold`.
- **Eyebrow Labels:** `text-xs font-extrabold uppercase tracking-widest`.

---

## 3. Surface, Border & Shadow Primitives

Defined in `zyron-web/src/app/globals.css`. Light Mode sets `--border`, `--shadow`, and `--shadow-hover` to `#0f172a`; Dark Mode (`[data-theme="dark"]`) sets `--border: #334155`, `--shadow: #000000`, and `--shadow-hover: #7c3aed`.

| Class | Border | Resting Shadow | Hover Behavior |
| :--- | :--- | :--- | :--- |
| `.swiss-card` | `2px solid var(--border)` (`bg: var(--panel)`) | `5px 5px 0 var(--shadow)` | `translateY(-4px) rotate(-0.35deg)` + `8px 8px 0 var(--shadow-hover)` |
| `.swiss-tile` | `2px solid var(--border)` | none | `translateY(-3px) rotate(-0.5deg)` + `4px 4px 0 var(--shadow-hover)` |
| `.swiss-btn` | `2px solid var(--border)` | `3px 3px 0 var(--shadow)` | `translate(-2px, -2px)` + `5px 5px 0 var(--shadow-hover)` |

Global interaction rules in `globals.css`:
- `button:hover:not(:disabled)` → `translateY(-2px)`
- `button:active:not(:disabled)` → `translateY(1px)`
- `tbody tr:hover` → `background-color: var(--panel-alt)`
- Primary transition curve: `0.16s–0.22s cubic-bezier(0.22, 1, 0.36, 1)` (with `border-color 0.22s ease` on `.swiss-card`).

---

## 4. Hackathon-First Bento Architecture & Routes

### Global Shell (`WorkspaceShell` & `CommandPalette`)
- **Sticky Header (`src/components/WorkspaceShell.tsx`):** `BrandLogo` (`zyron`) + `ZYRON` wordmark; desktop links (`ZYRON Forge`, `Problem Statements`, `Squads`, `Prizes`) + `More` dropdown (`Forge Registration`, `Manual Onboarding`, `Terminal Onboarding`, `WhatsApp Community`, `FAQ & Rules`); utility controls (`⌘K` Quick Jump `CommandPalette`, SFX mute toggle, Light/Dark theme toggle, `Join Discord` CTA, and mobile drawer).
- **Footer:** 3-column grid featuring ZYRON summary, `Maintained by Viraj ↗` + `Managed by Core` badges, Quick Links (`/forge`, `/onboard`, external Terminal Onboarding), and Contact (`ahamviraj@gmail.com`, `+91 9410829603`, Discord & WhatsApp buttons).

### Mainpage (`/`, `src/app/page.tsx`) — ZYRON Forge Hackathon-First Bento (`space-y-12`)
1. **Takeover Hero (`#forge-hero`, `lg:grid-cols-12`):**
   - Left (`lg:col-span-7`): `.swiss-card` with event badges (`JAN 9, 2027 • 12-HOUR BUILDATHON`, `SOLO & DUO • FREE`, `MIN AGE 14+`), `ZYRON FORGE` display title, Scar AI sponsor pitch, `RegistrationCountdownStrip`, mandatory WhatsApp Community `[General]` & `Jan 9, 2027 (11:00 AM) Google Meet QnA` notice, and 3 CTAs (`Register Now →` → `/forge`, `Find a Teammate`, `Explore Tracks`).
   - Right (`lg:col-span-5`): `.swiss-card` banner (`/assets/zyron-forge-banner.png`), `ForgeCountdown`, and clickable `Sponsored by Scar AI` `.swiss-tile` lockup (`50% AI Screen → Human Finalists`).
2. **Marquee Ticker Strip:** Full-bleed inverted bar (`border-y-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]`) highlighting Ideathon, Buildathon, Duo Only, 4 ZYRON Squads, and Ms. Arc Discord Bot.
3. **About & Sponsor Bento (`#about`, `lg:grid-cols-12`):** `ABOUT ZYRON COMMUNITY` (`lg:col-span-7`) paired with clickable `OFFICIAL SPONSOR` Scar AI card (`lg:col-span-5`).
4. **Interactive Problem Statement Explorer (`#problems`):** `ProblemStatementExplorer` switching between `PS 01–04` with domain, problem brief, starter stack pills, Round 1 research hints, and Round 2 build ideas.
5. **3-Round Hackathon Format (`#schedule`, `md:grid-cols-2 lg:grid-cols-4`):** Renders `FORGE_SCHEDULE` cards (`Live QnA & Briefing` 11:00 AM ~ 12:00 PM IST, `Ideathon` 12:00 PM ~ 03:00 PM IST, `Buildathon` 04:00 PM ~ 11:59 PM IST, `Finale & Judging` To Be Announced).
6. **Judging Criteria & Prizes Bento (`#prizes`, `lg:grid-cols-12`):** Left (`lg:col-span-6`) shows the 100-point rubric + `+5` bonus (`JUDGING_CRITERIA`) and 3-tier `Judgement & Screening Panel` (`JUDGEMENT_PANELS`); Right (`lg:col-span-6`) shows `FORGE_PRIZES` (`Winner`, `1st Runner-Up`, `2nd Runner-Up`) with `/assets/grok-build-logo.png` and Certificate of Participation callout.
7. **Community Bento (`#squads`):** 4-column `SQUADS` grid (`Zyron Arc`, `Zyron Astra`, `Zyron X`, `Zyron Nexus` with theme-aware `BrandLogo`), `Manual Onboarding` (`/onboard`) & `Terminal Form` header CTAs, plus the full-width `Ms. Arc` 24/7 Discord Companion strip (`/assets/clean_ms-arc-avatar.png`).
8. **Rules & FAQ Accordion (`#faq`):** Category-filtered (`All`, `ZYRON Forge`, `Community`) accordion with rotating `Plus` indicator.

### Dedicated Routes
- **`/forge` (`src/app/forge/page.tsx`):** Duo-only ZYRON Forge registration portal. Uses `useRegistrationCountdown` to gate access (`before` pre-open countdown until `Dec 27, 12:00 PM IST`, `open` window through `Dec 28, 10:00 AM IST`, and `closed` state afterward). Captures Team Name, `PS 01–03` or `Custom PS`, Member 1 & Member 2 details (enforcing age `14+`, distinct emails, and required portfolio URL for `Beginner Freelancer (Just Started)`), optional note, honeypot (`website`) + `form_started_at`, and human CAPTCHA (`ms-arc.onrender.com/api/captcha` with SHA-256 fallback list) before submitting to `ms-arc.onrender.com/api/hackathon-register` and Supabase `zyron_hackathon_registrations`, returning a copyable registration summary.
- **`/onboard` (`src/app/onboard/page.tsx`):** 6-step (`Start`, `About You`, `Contact`, `Academics`, `Track & Squad`, `Review`) Community Onboarding wizard. Supports `Tech` / `Non-Tech` tracks, 4 ZYRON squads + `Just here to chill & socialize` (with `BrandLogo` badges), honeypot (`website`), and a WebCrypto SHA-256 Proof-of-Work challenge (`ms-arc.onrender.com/api/challenge` with arithmetic fallback) before dual-submitting to Supabase `zyron_onboarding_applications` and `ms-arc.onrender.com/api/manual-onboarding`.
- *(External link)* **Terminal Onboarding:** Linked via `ZYRON_LINKS.terminalOnboarding` (`https://ahamviraj.github.io/ms-arc/terminal_onboarding.html`).

---

## 5. Motion & Scroll Choreography

1. **Primary Easing Curve:** `cubic-bezier(0.22, 1, 0.36, 1)` across CSS and Framer Motion.
2. **Page Transition (`src/components/PageTransition.tsx`):** Keyed by `usePathname()`, animates `opacity: 0, y: 16, rotate: -0.35` → `opacity: 1, y: 0, rotate: 0` (`0.34s`, `transformOrigin: "top left"`).
3. **Scroll Progress Bar (`src/components/ScrollProgressBar.tsx`):** `fixed top-0 left-0 right-0 z-[60] h-1 origin-left bg-[var(--purple)]` driven by `useScroll()` + `useSpring` (`stiffness: 220, damping: 28, restDelta: 0.001`).
4. **Scroll Reveal (`src/components/ScrollReveal.tsx`):**
   - `up`: `opacity: 0, y: 24` → `opacity: 1, y: 0`
   - `left`: `opacity: 0, x: -28` → `opacity: 1, x: 0`
   - `right`: `opacity: 0, x: 28` → `opacity: 1, x: 0`
   - `open`: `opacity: 0, scaleY: 0.92, y: 14` (`transformOrigin: "top center"`) → `1`
   - Duration: `0.4s`, triggers once (`viewport={{ once: true, amount: 0.08 }}`).
5. **Infinite Marquee Ticker (`.animate-swiss-ticker`):** `20s linear infinite` horizontal translate `0` → `-50%`.
6. **Live Timers & Interactive Widgets:**
   - `RegistrationCountdownStrip` / `useRegistrationCountdown`: Live IST registration window timer (`Dec 31, 2026, 12:00 AM → Jan 9, 2027, 10:00 AM IST`) used in the hero card and `/forge` gate.
   - `ForgeCountdown`: Live IST milestone countdown (`Applications Start/Close`, `Live Webinar`, `Ideathon`, `Buildathon`, `Judgement & Finale • TBA`).
   - `ProblemStatementExplorer`: Interactive tab switcher for `PS 01–04`.
7. **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables `.animate-swiss-ticker` and `.paper-plane-track` animations.

---

## 6. Custom Origami Cursor System

Active only on fine-pointer desktop devices (`@media (hover: hover) and (pointer: fine)`):
- **Default (`html, body`):** `/cursors/normal.svg` — ZYRON Folded Pointer (`hotspot 2 2`)
- **Interactive (`a, button, [role="button"], select, label[for], input[type="range"], input[type="checkbox"], .cursor-pointer`):** `/cursors/select.svg` — Tactile Pointing Hand (`hotspot 6 3`)
- **Text Input (`input[type="text"], input[type="email"], input[type="password"], input[type="search"], textarea`):** `/cursors/input.svg` — Neo-Brutalist I-Beam (`hotspot 16 16`)

---

## 7. Web Audio UI SFX Engine (`src/lib/sfx.ts`)

Zero external audio files; synthesized via `AudioContext`, toggleable (`localStorage` key `zyron-sfx`, header mute button, and `CommandPalette`), and wired globally in `ThemeProvider`:
- **Click (`playClick`):** Fires on `button, a, [role='button']`; triangle oscillator `520Hz → 760Hz` over `40ms`, gain `0.06 → 0.001` (`60ms` total).
- **Hover (`playHover`):** Fires on `.swiss-card, .swiss-btn, .swiss-tile`; sine oscillator at `880Hz`, throttled to `80ms` cooldown, gain `0.015 → 0.001` (`25ms`).
- **Preload (`preloadSfx`):** Warmed with a 1-sample silent buffer + `pointerdown` / `keydown` unlock listeners.

---

## 8. Accessibility & Mobile Ergonomics

- `overflow-x: clip` on `html, body` (preserving `position: sticky` on the header).
- `touch-action: manipulation` on `a, button, [role="button"], select, input, textarea` and `-webkit-tap-highlight-color: transparent` on `body`.
- Horizontal tab rails (`ProblemStatementExplorer` tabs, `/onboard` step pills) use `overflow-x-auto no-scrollbar` on mobile.
- Responsive mobile hamburger drawer in `WorkspaceShell` (`max-h-[calc(100dvh-56px)]`) exposes navigation links, Theme toggle, and SFX toggle below `lg`.
