"""Shared configuration and helpers for Ms. Arc and ZYRON."""

import os
from pathlib import Path

import discord

SQUADS = [
    ("Zyron Arc", "zyron-arc", discord.Color.from_rgb(212, 175, 55)),
    ("Zyron Astra", "zyron-astra", discord.Color.teal()),
    ("Zyron X", "zyron-x", discord.Color.dark_red()),
    ("Zyron Nexus", "zyron-nexus", discord.Color.dark_purple()),
]

REMOVED_ROLES = [
    "Vyom Arc",
    "Personalization",
    "Zyron Nyro",
    "Zyron Alpha",
    "Zyron Vybe",
    "NYRO",
    "Team Alpha",
    "VYBE",
]

TRACK_ROLES = [
    ("Tech", "tech", "💻", "Tech & coding enthusiast", discord.Color.blue()),
    ("Non-Tech", "non-tech", "🎨", "Design, gaming, community & non-tech", discord.Color.orange()),
]

OPT_IN_ROLES = [
    ("Fun & Games", "fun-and-games", "🎮", "Unlock OwO, Counting, Tree, Mudae & more", discord.Color.gold()),
    ("Music & Stream", "music-and-stream", "🎵", "Unlock Music Along & Watch Together", discord.Color.teal()),
    ("Announcement Pings", "announcement-pings", "🔔", "Get pinged for ZYRON events & hackathons", discord.Color.blurple()),
]

COLOR_ROLES = [
    ("Crimson Red", "crimson-red", "❤️", discord.Color.from_rgb(231, 76, 60)),
    ("Electric Blue", "electric-blue", "💙", discord.Color.from_rgb(52, 152, 219)),
    ("Royal Purple", "royal-purple", "💜", discord.Color.from_rgb(155, 89, 182)),
    ("Solar Gold", "solar-gold", "💛", discord.Color.from_rgb(241, 196, 15)),
    ("Cyber Cyan", "cyber-cyan", "🩵", discord.Color.from_rgb(26, 188, 156)),
    ("Neon Pink", "neon-pink", "🩷", "discord.Color.from_rgb(233, 30, 99)" if False else discord.Color.from_rgb(233, 30, 99)),
    ("Emerald Green", "emerald-green", "💚", discord.Color.from_rgb(46, 204, 113)),
]

BASE_ROLE = ("Member", discord.Color.green())
DEADCHAT_ROLE = "deadchat"
COUNTING_CHANNEL_ID = 1577709597978927134
GENERAL_CHANNEL_ID = 1577709542635085874
STAFF_CHAT_CHANNEL_ID = 1577709640702103723

SQUAD_BY_SLUG = {slug: (name, color) for name, slug, color in SQUADS}
SQUAD_NAMES = [name for name, _, _ in SQUADS]
TRACK_BY_SLUG = {slug: (name, emoji, desc, color) for name, slug, emoji, desc, color in TRACK_ROLES}
TRACK_NAMES = [name for name, _, _, _, _ in TRACK_ROLES]
OPT_IN_BY_SLUG = {slug: (name, emoji, desc, color) for name, slug, emoji, desc, color in OPT_IN_ROLES}
COLOR_BY_SLUG = {slug: (name, emoji, color) for name, slug, emoji, color in COLOR_ROLES}
COLOR_NAMES = [name for name, _, _, _ in COLOR_ROLES]


def load_dotenv_file(env_path: Path | None = None) -> None:
    """Load .env from ms-arc-bot or ../zyron-discord-setup/.env if unset."""
    here = Path(__file__).resolve().parent
    candidates = [env_path] if env_path else [here / ".env", here.parent / "zyron-discord-setup" / ".env"]
    for target in candidates:
        if not target or not target.exists():
            continue
        for raw_line in target.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip())
        break
