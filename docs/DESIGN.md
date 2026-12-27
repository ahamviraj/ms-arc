# ZYRON Community — Design System (`DESIGN.md`)

> Design system for **ZYRON Community** (`zyron-web/`), combining a Swiss Neo-Brutalist grid with an original **Builder Zine & Hackathon-First Bento** architecture.

---

## 1. Visual Identity & Aesthetic Direction

- **Style:** Swiss Neo-Brutalist + Hacker/Builder Zine (bold `2px` borders, hard offset shadows, crisp Bento cards, zero corporate NGO fluff).
- **Core Brand Motif:** Original **ZYRON** slanted `Z` / Squad emblems (`Arc` crescent, `Astra` 4-point star, `X`, `Nexus` 4-node diamond) paired with a **tilted orbital ring + 45° diagonal slash** (`brand-assets/`).
- **Anti-Slop Principles (`unslop`):**
  - No generic SaaS blurred-glass top pills or glowing neon blobs.
  - No AI-buzzword copy (*"ecosystem"*, *"seamless"*, *"unlock potential"*). Use concrete, specific community language (*"Duo-only 12-hour buildathon"*, *"4 active squads"*, *"Ms. Arc Discord companion"*).
  - No emoji clutter inside UI buttons or table headers—reserve icons for Lucide SVG strokes (`1.75px`–`2px`) or brand artwork.

---

## 2. Typography

Loaded via Google Fonts (`next/font/google` or `<link>` in static HTML):

| Role | Font Family | Weights | CSS Variable | Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Headings** | `Bricolage Grotesque` | `700`, `800` | `--font-display` | `letter-spacing: -0.03em`; uppercase hero poster titles with `leading-[0.9]` |
| **Body / UI** | `IBM Plex Sans` | `400`, `500`, `600`, `700` | `--font-sans` | Crisp tabular readability for tables, forms, and long-form copy |

### Type Scale Highlights
- **Takeover Hero H1:** `clamp(2.5rem, 7vw, 5rem)`, `font-extrabold`, `uppercase`, `leading-[0.9]`, `tracking-tighter`.
- **Subpage H1 (`/forge`, `/onboard`):** `text-3xl sm:text-5xl`, `font-extrabold`, `uppercase`.
- **Section H2:** `text-2xl sm:text-3xl`, `font-extrabold`.
- **Eyebrow Labels:** `text-xs font-extrabold uppercase tracking-widest`.

---

## 3. Surface, Border & Shadow Primitives

From `zyron-web/src/app/globals.css`:

| Class | Border | Shadow | Hover Behavior |
| :--- | :--- | :--- | :--- |
| `.swiss-card` | `2px solid var(--border)` | `5px 5px 0 var(--shadow)` | `translateY(-4px) rotate(-0.35deg)` + `8px 8px 0 var(--shadow-hover)` |
| `.swiss-tile` | `2px solid var(--border)` | none (or `2px`) | `translateY(-3px) rotate(-0.5deg)` + `4px 4px 0 var(--shadow-hover)` |
| `.swiss-btn` | `2px solid var(--border)` | `3px 3px 0 var(--shadow)` | `translate(-2px, -2px)` + `5px 5px 0 var(--shadow-hover)` |

Global button press physics:
- `button:hover:not(:disabled)` → `translateY(-2px)`
- `button:active:not(:disabled)` → `translateY(1px)`
- `transition: 0.16s–0.22s cubic-bezier(0.22, 1, 0.36, 1)`

---

## 4. Motion & Scroll Choreography

1. **Primary Easing Curve:** `cubic-bezier(0.22, 1, 0.36, 1)` across CSS and Framer Motion.
2. **Scroll Progress Bar:** `fixed top-0 left-0 right-0 z-[60] h-1 origin-left bg-[var(--purple)]` driven by scroll progress (`stiffness: 220, damping: 28`).
3. **Scroll Reveal (`ScrollReveal`):**
   - `up`: `opacity: 0, y: 24` → `opacity: 1, y: 0`
   - `left`: `opacity: 0, x: -28` → `opacity: 1, x: 0`
   - `right`: `opacity: 0, x: 28` → `opacity: 1, x: 0`
   - `open`: `opacity: 0, scaleY: 0.92, y: 14` (`transformOrigin: top center`) → `1`
   - Duration: `0.4s`, triggers once (`viewport={{ once: true, amount: 0.08 }}`).
4. **Infinite Marquee Ticker (`.animate-swiss-ticker`):**
   - `20s linear infinite` horizontal translate `0` → `-50%` over duplicated content.
5. **Interactive ZYRON Components:**
   - `RegistrationCountdownStrip` / `useRegistrationCountdown`: Live registration window timer (`Dec 27, 10:00 AM → Dec 28, 10:00 AM IST`) powering the hero card and `/forge` 10:00 AM gate.
   - `ForgeCountdown`: Live IST countdown to Ideathon / Buildathon end.
   - `ProblemStatementExplorer`: Interactive tab switcher for `PS 01–04` with research hints, build ideas, and starter stacks.
6. **Reduced Motion:**
   - `@media (prefers-reduced-motion: reduce)` disables `.animate-swiss-ticker` and `.paper-plane-track` animations.

---

## 5. Custom Origami Cursor System

Active only on fine-pointer desktop devices (`@media (hover: hover) and (pointer: fine)`):
- **Default (`html, body`):** Origami Paper Plane SVG (`hotspot 2 2`)
- **Interactive (`a, button, [role="button"], select, label[for], input[type="range"], input[type="checkbox"], .cursor-pointer`):** Gloved Pointing Hand SVG (`hotspot 6 3`)
- **Text Input (`input[type="text"], input[type="email"], input[type="password"], input[type="search"], textarea`):** Paper-Folded I-Beam SVG (`hotspot 16 16`)

---

## 6. Web Audio UI SFX Engine (`src/lib/sfx.ts`)

Zero external audio files; synthesized via `AudioContext` and toggleable (`localStorage` key `zyron-sfx`, header mute button):
- **Click (`playClick`):** Triangle oscillator `520Hz → 760Hz` over `40ms`, gain `0.06 → 0.001` (`60ms` total).
- **Hover (`playHover`):** Sine oscillator at `880Hz`, throttled to `80ms` cooldown, gain `0.015 → 0.001` (`25ms`).
- **Preload:** Warmed with a 1-sample silent buffer + pointer/key unlock listener.

---

## 7. Accessibility & Mobile Ergonomics

- `overflow-x: clip` on `html, body` (never `overflow-x: hidden`, so `position: sticky` header works).
- `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent` on interactive controls.
- Horizontal filter tabs use `overflow-x-auto no-scrollbar` on mobile and `flex-wrap` on desktop.
- Responsive directory tables hide secondary columns (`hidden sm:table-cell`, `hidden md:table-cell`) and show compact metadata beneath the primary title on small screens.
