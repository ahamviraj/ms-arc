"""Shared configuration and helpers for ZYRON Discord setup and BABU bot."""

import os
from pathlib import Path

import discord

SQUADS = [
    ("Zyron Arc", "zyron-arc", discord.Color.from_rgb(212, 175, 55)),
    ("Zyron Astra", "zyron-astra", discord.Color.teal()),
    ("Zyron X", "zyron-x", discord.Color.dark_red()),
    ("Zyron Nexus", "zyron-nexus", discord.Color.dark_purple()),
]

REMOVED_SQUADS = [
    ("Zyron Nyro", "zyron-nyro"),
    ("Zyron Alpha", "zyron-alpha"),
    ("Zyron Vybe", "zyron-vybe"),
    ("NYRO", "nyro"),
    ("Team Alpha", "team-alpha"),
    ("VYBE", "vybe"),
]

OPT_IN_ROLES = [
    ("Announcement Pings", "announcement-pings", "🔔", "Get pinged for ZYRON announcements", discord.Color.blurple()),
    ("Personalization", "personalization", "🎨", "Unlock introduction, profile colors & levels", discord.Color.magenta()),
    ("Fun & Games", "fun-and-games", "🎮", "Unlock OwO, Counting, Tree, Mudae & more", discord.Color.gold()),
    ("Music & Stream", "music-and-stream", "🎵", "Unlock Music Along & Watch Together", discord.Color.teal()),
]

COLOR_ROLES = [
    ("Crimson Red", "crimson-red", "❤️", discord.Color.from_rgb(231, 76, 60)),
    ("Electric Blue", "electric-blue", "💙", discord.Color.from_rgb(52, 152, 219)),
    ("Royal Purple", "royal-purple", "💜", discord.Color.from_rgb(155, 89, 182)),
    ("Solar Gold", "solar-gold", "💛", discord.Color.from_rgb(241, 196, 15)),
    ("Cyber Cyan", "cyber-cyan", "🩵", discord.Color.from_rgb(26, 188, 156)),
    ("Neon Pink", "neon-pink", "🩷", discord.Color.from_rgb(233, 30, 99)),
    ("Emerald Green", "emerald-green", "💚", discord.Color.from_rgb(46, 204, 113)),
]

BASE_ROLE = ("Member", discord.Color.green())

SQUAD_BY_SLUG = {slug: (name, color) for name, slug, color in SQUADS}
SQUAD_NAMES = [name for name, _, _ in SQUADS]
OPT_IN_BY_SLUG = {slug: (name, emoji, desc, color) for name, slug, emoji, desc, color in OPT_IN_ROLES}
COLOR_BY_SLUG = {slug: (name, emoji, color) for name, slug, emoji, color in COLOR_ROLES}
COLOR_NAMES = [name for name, _, _, _ in COLOR_ROLES]


def load_dotenv_file(env_path: Path | None = None) -> None:
    """Load simple KEY=VALUE pairs from a .env file into os.environ if unset."""
    target = env_path or Path(__file__).resolve().parent / ".env"
    if not target.exists():
        return
    for raw_line in target.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())
