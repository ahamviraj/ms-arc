# Privacy Policy — Ms. Arc

**Last Updated:** December 3, 2026  
**Developer:** Viraj (`@ahamviraj`)  
**Repository:** https://github.com/ahamviraj/ms-arc

This Privacy Policy explains what data **Ms. Arc** ("the Bot") collects, how it is used, and how you can request its removal.

---

## 1. Data We Collect
Ms. Arc only collects the minimum data needed to run server features:
- **Discord Identifiers:** User IDs, usernames/display names, and role/channel IDs.
- **Onboarding & Team Applications:** Information you voluntarily submit in the `#get-started` onboarding wizard (name, age, city, college/school, course/stream, hobbies, short note, and optional team application answers), which is posted to `#🧾・introduction` and/or `#squad-requests`.
- **Activity & Game State:** Message counts, voice-channel minutes, reaction counts, XP/levels (`levels`), sequential counting state (`counting_state`), rules acceptance status (`rules_accepted`), and pending team request IDs (`pending_requests`).
- **Chat & Media Context:** Recent messages and attached images/GIFs sent in designated AI chat channels (`#general` and `#staff-chat`) are processed in memory so Ms. Arc can reply contextually.

## 2. Third-Party Services
- **Google Gemini API:** Messages and images in designated AI chat channels are sent to the Google Gemini API to generate responses.
- **MongoDB Atlas:** Persistent bot state (levels, counting state, rules acceptance, and pending request IDs) is stored in a MongoDB Atlas database.
- **Tenor:** Search queries for reaction GIFs may be sent to Tenor when Ms. Arc attaches a meme.

## 3. Data Sharing
We do **not** sell, rent, or trade your personal data to third parties. Data is only processed by the infrastructure providers listed above to operate the Bot.

## 4. Data Retention & Deletion
- Activity and onboarding state are retained while the Bot operates in the server.
- Temporary in-memory chat history is not permanently stored in the database and clears on bot restart.
- **Requesting Deletion:** You can request deletion of your stored XP/level data, rules acceptance record, or introduction/application posts at any time by opening a ticket in `#tickets` on **ZYRON** or contacting `@ahamviraj` via [GitHub](https://github.com/ahamviraj/ms-arc).

## 5. Children's Privacy
Ms. Arc is intended only for users who meet Discord's minimum age requirement (13+, or higher where required by local law).
