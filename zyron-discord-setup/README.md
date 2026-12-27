# ZYRON Discord Server & BABU Bot

All files for managing your **ZYRON** Discord server and **BABU** maintenance bot.

## Files
- [setup_zyron.py](setup_zyron.py) — Idempotent server setup script (adds `@Announcement Pings`, `#squad-requests`, and removes duplicate default `Text Channels` / `Voice Channels`).
- [babu_bot.py](babu_bot.py) — **BABU** maintenance bot (persistent `#get-roles` squad selector, 1-squad-at-a-time swap, `#squad-requests` Approve/Deny queue, and `#get-roles` result pings).
- [zyron_config.py](zyron_config.py) — Shared squad definitions and `.env` loader.
- [ONBOARDING_GUIDE.md](ONBOARDING_GUIDE.md) — Step-by-step guide to enable Community Mode & Native Discord Onboarding.
- [.env](.env) — Stores `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`, and `DISCORD_INVITE_URL`.
- [requirements.txt](requirements.txt) — Python dependencies (`discord.py>=2.3.0`).

## 1. Install Dependencies
```powershell
python -m pip install -r requirements.txt
```

## 2. Update Server Structure
Run once to create `@Announcement Pings`, `#squad-requests`, and clean up the duplicate default channels:
```powershell
python setup_zyron.py
```

## 3. Run BABU
```powershell
python babu_bot.py
```
BABU will automatically post the **ZYRON Squad Selection** panel in `#get-roles` on startup (and Admins can also run `/post-roles-panel` anytime).

> **Important:** Make sure BABU's bot role is positioned **above** the squad roles (`Zyron Arc` .. `Zyron Nexus`) and `@Member` in **Server Settings → Roles** so it has permission to assign/swap them!
