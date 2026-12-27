# ZYRON Community — Design System (`DESIGN.md`)

> Blueprint extracted from `interactUp-reimagine` (`src/app/layout.tsx`, `src/app/globals.css`, `src/components/*`, `REDESIGN_PLAN.md`) and tailored for the **ZYRON Community** mainpage.

---

## 1. Visual Identity & Aesthetic Direction

- **Style:** Kinetic Swiss Poster Grid + Neo-Brutalist Tactile UI.
- **Core Metaphor:** Folded paper planes, physical festival stage passes, crisp directory tables, and high-contrast ink-on-paper cards.
- **Anti-Slop Principles (`unslop`):**
  - No generic SaaS blurred-glass top pills or glowing neon blobs.
  - No AI-buzzword copy (*"ecosystem"*, *"seamless"*, *"unlock potential"*). Use concrete, specific community language (*"Duo-only 12-hour hackathons"*, *"4 active squads"*, *"Ms. Arc Discord companion"*).
  - No emoji clutter inside UI buttons or table headers—reserve icons for Lucide SVG strokes (`1.75px`–`2px`) or brand artwork.

---

## 2. Typography

Loaded via Google Fonts (`next/font/google` or `<link>` in static HTML):

| Role | Font Family | Weights | CSS Variable | Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Headings** | `Bricolage Grotesque` | `700`, `800` | `--font-display` | `letter-spacing: -0.03em`; uppercase hero poster titles with `leading-[0.9]` |
| **Body / UI** | `IBM Plex Sans` | `400`, `500`, `600`, `700` | `--font-sans` | Crisp tabular readability for tables, forms, and long-form copy |

### Type Scale Highlights
- **Poster Hero H1:** `clamp(2.4rem, 10.5vw, 6.4rem)`, `font-extrabold`, `uppercase`, `leading-[0.9]`, `tracking-tighter`.
- **Section H2:** `text-2xl sm:text-3xl` (or `sm:text-4xl` in contrast bands), `font-extrabold`.
- **Eyebrow Labels:** `text-xs font-extrabold uppercase tracking-widest`.
- **Table Headers:** `text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]`.

---

## 3. Surface, Border & Shadow Primitives

From `src/app/globals.css`:

| Class | Border | Shadow | Hover Behavior |
| :--- | :--- | :--- | :--- |
| `.swiss-card` | `2px solid var(--ink)` | `5px 5px 0 var(--ink)` | `translateY(-4px) rotate(-0.35deg)` + `8px 8px 0 var(--ink)` |
| `.swiss-tile` | `2px solid var(--ink)` | none (or `2px`) | `translateY(-3px) rotate(-0.5deg)` + `4px 4px 0 var(--ink)` |
| `.swiss-btn` | `2px solid var(--ink)` | `3px 3px 0 var(--ink)` | `translate(-2px, -2px)` + `5px 5px 0 var(--ink)` |
| **Pass Cards** | `2px solid var(--ink)` | `6px 6px 0 var(--ink)` | `md:-rotate-2` / `md:rotate-1` resting; `hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[10px_10px_0_var(--ink)]` |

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
5. **Startup Loader (`StartupLoader`):**
   - Optional 1.5s–2.0s modal card showing an origami paper plane following a dashed SVG Bezier path (`M 18 68 Q 140 12 240 48 T 376 18`) with a **Skip** button.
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
