# ZYRON Community — Layout & Component Blueprint (`LAYOUT_AND_COMPONENTS.md`)

> Maps `interactUp-reimagine`'s section flow and interactive components onto **ZYRON Community's** content, assets, and existing live pages.

---

## 1. Existing ZYRON Pages & Assets to Wire Into the Mainpage

- **Live Registration & Hackathon Pages:**
  - [manual_onboarding.html](file:///C:/Users/testt/Desktop/ms-arc-bot/manual_onboarding.html) — Community Manual Onboarding Form
  - [terminal_onboarding.html](file:///C:/Users/testt/Desktop/ms-arc-bot/terminal_onboarding.html) — Terminal-Style Onboarding Form
  - [hackathon_register.html](file:///C:/Users/testt/Desktop/ms-arc-bot/hackathon_register.html) — ZYRON Forge Hackathon Registration Portal
  - [ZYRON_HACKATHON.md](file:///C:/Users/testt/Desktop/ms-arc-bot/ZYRON_HACKATHON.md) & [ZYRON_FORGE_HANDBOOK.pdf](file:///C:/Users/testt/Desktop/ms-arc-bot/ZYRON_FORGE_HANDBOOK.pdf)
- **Visual Assets (`assets/zyron/`):**
  - Brand Icon: `assets/zyron/zyron.png` (and `zyron-minimal.png`, `zyron-terminal.png`)
  - Community Banner: `assets/zyron/zyron-community-banner.png`
  - Hackathon Banner: `assets/zyron/zyron-forge-banner.png`
  - Squad Avatars: `assets/zyron/zyron-arc.png`, `zyron-astra.png`, `zyron-nexus.png`, `zyron-x.png`
  - Bot Avatar: `assets/clean_ms-arc-avatar.png`
  - Sponsor Logo: `assets/zyron/scar-ai-logo.png`, `assets/zyron/grok-build-logo.png`
- **External Links:**
  - Discord Invite: `https://discord.gg/munkTwrcjf`
  - WhatsApp Community: `https://chat.whatsapp.com/CE1RmwJeab30NpzOb7tkmk`
  - Contact Email: `ahamviraj@gmail.com` | Phone/WhatsApp: `+91 9410829603`

---

## 2. Page Section Order (Matching `interactUp-reimagine`)

### 1) Sticky Header (`WorkspaceShell` pattern)
- **Left:** ZYRON icon (`28x28`, `border-2 border-[var(--ink)] rounded`) + `ZYRON` wordmark (`RON` in `var(--purple)`).
- **Center Desktop Nav (`lg:flex`):** 4 pill links (`Stage`, `Squads`, `ZYRON Forge`, `Onboarding`) + `More` dropdown (`Terminal Form`, `Hackathon Handbook`, `Discord Server`, `WhatsApp Group`).
- **Right Utility Cluster:**
  - `⌘K` Quick Jump Command Palette button
  - SFX Mute/Unmute toggle (`Volume2` / `VolumeX`)
  - Light/Dark Theme toggle (`Sun` / `Moon`)
  - Primary CTA button (`Join Discord` or `Apply Now` in `var(--purple)` / `var(--emerald)`)
  - Mobile Hamburger (`Menu` / `X`) opening animated drawer.

### 2) Kinetic Swiss Poster Hero (`grid lg:grid-cols-12`)
- **Left (`lg:col-span-7`):** Oversized uppercase display title:
  `ZYRON` (with `RON` in `var(--purple)`) / `BUILDER STAGE`
- **Right (`lg:col-span-5`):** `.swiss-card` framed `aspect-video` banner (`assets/zyron/zyron-community-banner.png`).
- **Sub-bar (`border-t-2 border-[var(--ink)] pt-5`):**
  - Left: Crisp 2-line community description (Indian students, builders, designers & gamers shipping projects, competing in hackathons, and hanging out with Ms. Arc).
  - Right: 2 `.swiss-btn` CTAs — `Register for ZYRON Forge` (`bg-[var(--ink)] text-[var(--bg)]`) and `Manual Onboarding` (`bg-[var(--panel)]`).

### 3) Three Tilted Festival Stage-Pass Cards (`md:grid-cols-3`)
- **Pass 01 (`bg-[var(--purple)] text-white md:-rotate-2`):** `PASS 01 • HACKATHON` — **ZYRON Forge** (Dec 28 · 12-Hour Duo Buildathon · Ideathon 12–3 PM, Buildathon 4–11:59 PM).
- **Pass 02 (`bg-[var(--emerald)] text-slate-950 md:rotate-1`):** `PASS 02 • SQUADS` — **4 Core Squads** (Arc, Astra, X, and Nexus — pick your track and ship with peers).
- **Pass 03 (`bg-[var(--orange)] text-slate-950 md:-rotate-1`):** `PASS 03 • AI & CHILL` — **Ms. Arc & Rooms** (24/7 Discord AI companion, counting & leveling, music & watch-together rooms).

### 4) Marquee Ticker Strip
- Full-bleed inverted bar (`bg-[var(--ink)] text-[var(--bg)] border-y-2 border-[var(--ink)]`):
  `4 ACTIVE SQUADS ✦ ZYRON FORGE DEC 28 ✦ DUO-ONLY BUILDATHON ✦ MS. ARC AI COMPANION ✦ 100% STUDENT-LED ✦`

### 5) Interactive Program & Squad Directory Table (`.swiss-card`)
- Filter pills (`All`, `Squads`, `Hackathons`, `Bot & Rooms`, `Onboarding`) with horizontal mobile scroll.
- Clean 4-column table (`Program / Squad`, `Audience`, `Format`, `Action` button linking to the relevant form, Discord, or handbook).

### 6) Squads Showcase Grid (4 Cards)
- Replaces Committee/Cities grid with the 4 ZYRON Squads (`Zyron Arc`, `Zyron Astra`, `Zyron X`, `Zyron Nexus`) using their custom avatars from `assets/zyron/` inside `.swiss-card` tiles with role tags and join links.

### 7) Dark Ink Contrast Band (`bg-[#0f172a] text-[#faf9f6] shadow-[6px_6px_0_var(--purple)]`)
- Highlights **ZYRON Forge — Beginner Research & Build Hackathon** (Organized by ZYRON Community | Sponsored by Scar AI) with direct links to `hackathon_register.html` and `ZYRON_FORGE_HANDBOOK.pdf`.

### 8) Live Events + FAQ Accordion + Footer
- **Live Events / Schedule Strip:** Ideathon (`12:00 PM ~ 03:00 PM`), Buildathon (`04:00 PM ~ 11:59 PM`), Finale (`To Be Announced`).
- **Category-Filtered FAQ Accordion:** Questions for Students, School Builders (Class 8th–12th), First-Year Coders, and Sponsors.
- **Command Palette (`⌘K`):** Keyboard-accessible quick jump to all pages, forms, Discord, WhatsApp, and theme/SFX toggles.
- **Footer:** ZYRON mark, quick links, contact (`ahamviraj@gmail.com`, `+91 9410829603`), and social/community links.
