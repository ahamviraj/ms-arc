# Ms. Arc

Discord bot for **ZYRON**, made by **Viraj** (`@ahamviraj`).

- **Manual Onboarding Form (GitHub Pages):** https://ahamviraj.github.io/ms-arc/

## Bot Description (327 / 400 chars)
> Meet Ms. Arc — your techy, friendly & slightly flirty Indian teen AI companion for ZYRON, made by Viraj! She chats in #general, welcomes & bids farewell to members, runs counting games, handles support tickets, guides #get-started onboarding, reacts/replies to messages, and reminds everyone about upcoming events & hackathons.

## Tags
`AI Chatbot` · `Community` · `Onboarding` · `Tickets` · `Fun & Games`

## Planned Capabilities
- Arrival & departure announcements
- Dedicated `#counting` game
- AI chatbot in `#general` (Indian teen, female, tech enthusiast, friendly & slightly flirty)
- Support tickets
- `#get-started` interactive onboarding
- Event & hackathon reminders in `#announcements`
- Message reactions & replies

## Repository Structure

```text
ms-arc-bot/
├── zyron-web/              # Next.js 15 + TypeScript + Tailwind v4 community site (Vercel Root Directory)
│   ├── src/app/            # Routes: / (ZYRON Forge Bento), /forge (Duo Registration), /onboard (Onboarding)
│   └── public/             # Brand SVGs, origami cursors, and hackathon assets
├── brand-assets/           # Swiss Neo-Brutalist SVGs (icon, logo, title, banner, squad badges, cursors)
├── hackathon/              # ZYRON Forge docs, WhatsApp announcement, PDFs (Handbook & Admin Deck), and kit zip
├── docs/                   # Design specs (COLORS.md, DESIGN.md, LAYOUT_AND_COMPONENTS.md), legal & deploy docs
├── assets/                 # Community & bot PNG/SVG/ICO assets
├── zyron-discord-setup/    # Server bootstrap & setup scripts
├── ms_arc_bot.py           # 24/7 Discord AI companion & onboarding/hackathon API backend
├── Dockerfile              # Container build for Render / Railway deployment
└── *.html                  # Legacy static GitHub Pages forms (including terminal_onboarding.html)
```
