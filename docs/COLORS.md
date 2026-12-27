# ZYRON Community — Color System (`COLORS.md`)

**Last Updated:** 2026-12-27

> Derived directly from `zyron-web/src/app/globals.css`, `zyron-web/src/app/page.tsx`, `zyron-web/src/app/forge/page.tsx`, `zyron-web/src/app/onboard/page.tsx`, `zyron-web/src/components/BrandLogo.tsx`, `zyron-web/src/components/ForgeCountdown.tsx`, `zyron-web/src/data/zyron.ts`, and `zyron-web/public/cursors/*.svg`.

---

## 1. Core CSS Custom Properties

Both themes use solid, high-contrast surfaces with **zero glassmorphism** and **zero gradient text**. Core Bento primitives (`.swiss-card`, `.swiss-tile`, `.swiss-btn`) and `ForgeCountdown` consume `var(--border)`, `var(--shadow)`, and `var(--shadow-hover)` so Light Mode stays pure ink (`#0f172a`) while Dark Mode shifts to slate borders (`#334155`), pure black resting shadows (`#000000`), and violet hover shadows (`#7c3aed`).

### Light Mode (`:root` — Default)

| Token | Hex | Role & Usage |
| :--- | :--- | :--- |
| `--bg` | `#faf9f6` | Warm paper page canvas & inverse text on `--ink` fills |
| `--panel` | `#ffffff` | Card, modal, header/footer panel, and neutral button surface |
| `--panel-alt` | `#f1efe9` | Secondary surfaces, rubric/prize rows, countdown slots, table row hover |
| `--ink` | `#0f172a` | Primary typography, primary CTA fills, ticker bar, inner structural borders |
| `--border` | `#0f172a` | `2px` structural borders on `.swiss-card`, `.swiss-tile`, `.swiss-btn`, and `ForgeCountdown` |
| `--shadow` | `#0f172a` | Resting hard offset shadow on `.swiss-card`, `.swiss-tile`, `.swiss-btn`, and `ForgeCountdown` |
| `--shadow-hover` | `#0f172a` | Hover hard offset shadow on `.swiss-card`, `.swiss-tile`, and `.swiss-btn` |
| `--muted` | `#475569` | Secondary descriptions, metadata, captions |
| `--purple` | `#6d28d9` | Primary brand accent, active highlights, scroll progress bar |
| `--emerald` | `#10b981` | Positive status, action badges, WhatsApp / Find a Teammate CTA |
| `--orange` | `#f97316` | High-energy event highlights, `MIN AGE 16` / finale / pre-open badges |

### Dark Mode (`[data-theme="dark"]`)

| Token | Hex | Role & Usage |
| :--- | :--- | :--- |
| `--bg` | `#090b10` | Deep obsidian canvas |
| `--panel` | `#111520` | Elevated charcoal card, modal, and button surface |
| `--panel-alt` | `#181e2e` | Secondary surface, countdown slots, rubric/prize rows, table row hover |
| `--ink` | `#f4f4f5` | Crisp zinc-white typography, inverse fills, inner dividers, inputs |
| `--border` | `#334155` | Clean slate `2px` structural borders on `.swiss-card`, `.swiss-tile`, `.swiss-btn` (avoids harsh white boxes) |
| `--shadow` | `#000000` | Deep solid resting offset shadow |
| `--shadow-hover` | `#7c3aed` | Violet hard offset shadow on `.swiss-card`, `.swiss-tile`, and `.swiss-btn` hover |
| `--muted` | `#94a3b8` | Secondary descriptions, metadata, captions |
| `--purple` | `#8b5cf6` | Brightened violet accent for dark surfaces |
| `--emerald` | `#34d399` | Brightened emerald accent for dark surfaces |
| `--orange` | `#fb923c` | Brightened orange accent for dark surfaces |

### Border & Shadow Token Split (`--border` / `--shadow` vs `--ink`)

- **Component Shells (`var(--border)`, `var(--shadow)`, `var(--shadow-hover)`):** `.swiss-card`, `.swiss-tile`, `.swiss-btn`, `ForgeCountdown` cards/slots, and the Hero mandatory WhatsApp notice.
- **Inner Dividers, Badges & Form Controls (`var(--ink)`):** Sticky header/footer dividers, `border-t-2`/`border-b-2` section dividers, badge borders, form `<input>`/`<select>`/`<textarea>` borders, `RegistrationCountdownStrip`, and `CommandPalette` inner dividers.
- **Theme Persistence:** Stored in `localStorage` under `zyron-theme` (`"light"` default, `"dark"` sets `data-theme="dark"` on `<html>`).

---

## 2. Semantic Contrast Pairings & Interactive Highlights

- **Accent Badges & Action Buttons:**
  - `var(--purple)` background → `#ffffff` (`text-white`): `DEC 28 • 12-HOUR BUILDATHON`, `ABOUT ZYRON COMMUNITY`, `ROUND 1 • DEC 28` (`Ideathon`), `PS 01`, `Zyron Arc`, `WINNER` (`1ST PLACE`), `Enter ZYRON Discord`, and judging rubric point pills.
  - `var(--emerald)` background → `#020617` (`text-slate-950`): `DUO ONLY • ₹100 / TEAM`, `Find a Teammate`, `OFFICIAL SPONSOR`, `ROUND 2 • DEC 28` (`Buildathon`), `PS 02`, `Zyron Astra`, `1ST RUNNER-UP` (`2ND PLACE`), `Lock Your PS →`, `RegistrationCountdownStrip` (`open` phase), and `/onboard` Submit CTA.
  - `var(--orange)` background → `#020617` (`text-slate-950`): `MIN AGE 16`, `ROUND 3 • FINALISTS` (`Finale & Judging`), `PS 03`, `Zyron X`, `2ND RUNNER-UP` (`3RD PLACE`), `RegistrationCountdownStrip` (`before` phase), and `/forge` pre-open gate badge.
  - `var(--ink)` background → `var(--bg)` text: primary CTAs (`Register Your Duo →`, `Lock Your Spot →`, `Terminal Form`, `/forge` submit), `WEBINAR • DEC 28` badge, `PS 04`, active tabs (`ProblemStatementExplorer`, `FAQ`, `/forge` PS selector, `/onboard` step & track buttons), and `RegistrationCountdownStrip` (`closed` phase).
- **Marquee Ticker Strip:**
  - Background: `var(--ink)` | Text: `var(--bg)` | Top & Bottom Borders: `2px solid var(--ink)`.
- **Tinted Callouts, Active Selection Shadows & Overlays:**
  - Hero mandatory WhatsApp notice: `bg-[var(--emerald)]/15` with `border-2 border-[var(--border)]`.
  - `/onboard` fallback human check: `bg-[var(--orange)]/20` with `border-2 border-[var(--ink)]`.
  - Active selector offset shadows: `shadow-[3px_3px_0_var(--purple)]` (`ProblemStatementExplorer` tabs, `/onboard` steps & tracks), `shadow-[4px_4px_0_var(--purple)]` (`/forge` PS cards), `shadow-[4px_4px_0_var(--emerald)]` (`/onboard` squad cards), and `shadow-[5px_5px_0_var(--ink)]` (`WorkspaceShell` `More` menu).
  - Validation errors: `text-red-600`; `CommandPalette` backdrop: `bg-black/55`.

---

## 3. ZYRON Squads & Theme-Aware Brand Assets

| Squad | Tag | Accent Class | Card Text Ink | Focus |
| :--- | :--- | :--- | :--- | :--- |
| **Zyron Arc** | `CORE BUILDERS` | `bg-[var(--purple)]` | `#ffffff` | Engineering & Systems (full-stack prototypes, AI tooling, CLI utilities) |
| **Zyron Astra** | `TECH & DESIGN` | `bg-[var(--emerald)]` | `#020617` | UI/UX & Creative Tech (product design, motion interfaces, brand systems) |
| **Zyron X** | `GAMING & LABS` | `bg-[var(--orange)]` | `#020617` | Competitive & Experimental (esports nights, Discord bot experiments) |
| **Zyron Nexus** | `EVENTS & CHILL` | `bg-[var(--panel)]` | `var(--ink)` | Networking & Community (watch-together rooms, music lounges, matchmaking) |

`BrandLogo` (`zyron-web/src/components/BrandLogo.tsx`) automatically swaps `/brand/light/{name}.png` and `/brand/dark/{name}.png` based on the active theme for `zyron`, `zyron-arc`, `zyron-astra`, `zyron-x`, `zyron-nexus`, `zyron-general`, `zyron-hackathon`, and `core-terminal`.

---

## 4. Cursor SVG Palette

Defined in `zyron-web/public/cursors/*.svg`:

- **Base Fill:** `#FAF9F6` (`normal.svg`, `select.svg`, `input.svg`)
- **Accent Fill:** `#6D28D9` (`normal.svg` pointer fold, `input.svg` I-beam core) and `#10B981` (`select.svg` hand cuff)
- **Stroke:** `#0F172A` (`2px` outer stroke with `stroke-linejoin="round"`, `1.6px`–`1.8px` inner detail lines)

---

## 5. Strict Color Rules

1. **No `background-clip: text` gradients** on headlines or logos. Use solid `var(--ink)` with a single `var(--purple)` accent span (e.g., `ZY<span>RON</span>`).
2. **No translucent blurred glass** (`backdrop-blur-*`) on navbars or cards. Surfaces are opaque (`var(--bg)`, `var(--panel)`, `var(--panel-alt)`).
3. **Borders are always `2px solid`** (`var(--border)` on `.swiss-card`, `.swiss-tile`, `.swiss-btn`, and `ForgeCountdown`; `var(--ink)` on inner structural dividers and form controls) with hard `0`-blur offset shadows (`var(--shadow)` resting, `var(--shadow-hover)` on hover).
4. **Smooth theme transition:** `body` transitions `background-color 0.2s ease, color 0.2s ease`.
