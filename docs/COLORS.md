# ZYRON Community — Color System (`COLORS.md`)

> Derived directly from `interactUp-reimagine/src/app/globals.css`, `src/app/page.tsx`, and `src/components/HomeShowcaseSections.tsx`, adapted for the **ZYRON Community** mainpage.

---

## 1. Core CSS Custom Properties

Both themes use solid, high-contrast surfaces with **zero glassmorphism** and **zero gradient text**. Borders use `var(--border)` and hard offset shadows use `var(--shadow)` / `var(--shadow-hover)`.

### Light Mode (`:root` — Default)

| Token | Hex | Role & Usage |
| :--- | :--- | :--- |
| `--bg` | `#faf9f6` | Warm paper page canvas & inverse text on `--ink` fills |
| `--panel` | `#ffffff` | Card, table, modal, and button surface |
| `--panel-alt` | `#f1efe9` | Secondary surfaces, subtle fills, rubric rows |
| `--ink` | `#0f172a` | Primary typography & primary CTA fill |
| `--border` | `#0f172a` | `2px` structural borders |
| `--shadow` | `#0f172a` | Resting hard offset shadow |
| `--shadow-hover` | `#0f172a` | Hover hard offset shadow |
| `--muted` | `#475569` | Secondary descriptions, metadata, captions |
| `--purple` | `#6d28d9` | Primary brand accent, active highlights, scroll progress bar |
| `--emerald` | `#10b981` | Positive status, action badges, WhatsApp / Find Teammate CTA |
| `--orange` | `#f97316` | High-energy event highlights, age/deadline badges |

### Dark Mode (`[data-theme="dark"]`)

| Token | Hex | Role & Usage |
| :--- | :--- | :--- |
| `--bg` | `#090b10` | Deep obsidian canvas |
| `--panel` | `#111520` | Elevated charcoal card, modal, and button surface |
| `--panel-alt` | `#181e2e` | Secondary surface & subtle step fills |
| `--ink` | `#f4f4f5` | Crisp zinc-white typography |
| `--border` | `#334155` | Clean slate structural borders (avoids harsh white boxes) |
| `--shadow` | `#000000` | Deep solid resting offset shadow |
| `--shadow-hover` | `#7c3aed` | Violet hard offset shadow on card/button hover |
| `--muted` | `#94a3b8` | Secondary descriptions, metadata, captions |
| `--purple` | `#8b5cf6` | Brightened violet accent for dark surfaces |
| `--emerald` | `#34d399` | Brightened emerald accent for dark surfaces |
| `--orange` | `#fb923c` | Brightened orange accent for dark surfaces |

---

## 2. Hard-Coded Contrast Pairings

Certain high-impact sections intentionally lock to dark ink regardless of theme:

- **Dark Contrast Band (Growth / Community Promise):**
  - Background: `#0f172a`
  - Text: `#faf9f6`
  - Border: `2px solid var(--ink)`
  - Offset Shadow: `6px 6px 0 var(--purple)`
  - Badge: `#10b981` background with `#020617` (`slate-950`) text
  - Button: `#faf9f6` background with `#0f172a` text
- **Colored Stage-Pass Cards & Event Cards:**
  - `var(--purple)` background → `#ffffff` (`text-white`)
  - `var(--emerald)` background → `#020617` (`text-slate-950`)
  - `var(--orange)` background → `#020617` (`text-slate-950`)
- **Ticker Strip:**
  - Background: `var(--ink)`
  - Text: `var(--bg)`
  - Top/Bottom Borders: `2px solid var(--ink)`

---

## 3. ZYRON Squad Color Mapping

| Squad / Track | Accent Token | Card Text Ink | Meaning |
| :--- | :--- | :--- | :--- |
| **Zyron Arc** (Core Builders & Innovators) | `var(--purple)` | `#ffffff` | Primary engineering & hackathon track |
| **Zyron Astra** (Tech, Design & Creative) | `var(--emerald)` | `#020617` | UI/UX, creative tech & open collaboration |
| **Zyron X** (Gaming & Experimental) | `var(--orange)` | `#020617` | Competitive gaming, bots & experimental builds |
| **Zyron Nexus** (Events, Networking & Chill) | `var(--panel)` + `var(--ink)` | `var(--ink)` | Community mixers, voice rooms & chill |

---

## 4. Cursor SVG Palette

Defined in `public/cursors/*.svg`:

- **Primary Fill:** `#FFFFFF`
- **Paper-Fold Shade 1:** `#B8CCE4`
- **Paper-Fold Shade 2:** `#8FAFD6`
- **Stroke:** `#0B0F19` (`1.6px`–`2px`, `stroke-linejoin="round"`)

---

## 5. Strict Color Rules

1. **No `background-clip: text` gradients** on headlines or logos. Use solid `var(--ink)` with a single `var(--purple)` accent span (e.g., `ZY<span>RON</span>`).
2. **No translucent blurred glass** (`backdrop-blur-*`) on navbars or cards. Surfaces are opaque (`var(--bg)`, `var(--panel)`, `var(--panel-alt)`).
3. **Borders are always `2px solid var(--border)`** with matching hard-offset shadows (`var(--shadow)` resting, `var(--shadow-hover)` on hover, `0` blur).
4. **Smooth theme transition:** `body` transitions `background-color 0.2s ease, color 0.2s ease`.
