"""Ms. Arc — ZYRON Discord bot for onboarding, AI chat, counting, tickets, and events."""

import asyncio
import json
import logging
import os
import random
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import deque
from pathlib import Path

import aiohttp
from aiohttp import web
import discord
from discord import app_commands
from discord.ext import tasks

from storage import load_state, save_state
from security_guard import SecurityGuard, get_client_ip, is_origin_allowed, security_headers

from ms_arc_config import (
    BASE_ROLE,
    COLOR_BY_SLUG,
    COLOR_NAMES,
    COLOR_ROLES,
    COUNTING_CHANNEL_ID,
    DEADCHAT_ROLE,
    GENERAL_CHANNEL_ID,
    OPT_IN_BY_SLUG,
    OPT_IN_ROLES,
    SQUAD_BY_SLUG,
    SQUAD_NAMES,
    SQUADS,
    STAFF_CHAT_CHANNEL_ID,
    TRACK_BY_SLUG,
    TRACK_NAMES,
    TRACK_ROLES,
    load_dotenv_file,
)

try:
    from google import genai
    from google.genai import types as genai_types
except ImportError:
    genai = None
    genai_types = None

BASE_DIR = Path(__file__).resolve().parent
PENDING_FILE = BASE_DIR / "pending_requests.json"
COUNTING_FILE = BASE_DIR / "counting_state.json"
RULES_FILE = BASE_DIR / "rules_accepted.json"
LEVELS_FILE = BASE_DIR / "levels.json"
STATUS_FILE = BASE_DIR / "status_state.json"
MANUAL_APPS_FILE = BASE_DIR / "manual_onboarding_apps.json"
LOG_FILE = BASE_DIR / "ms_arc.log"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler(LOG_FILE, encoding="utf-8"),
        logging.StreamHandler(sys.stdout),
    ],
)
logger = logging.getLogger("ms_arc")

RULES_PANEL_TITLE = "📜 ZYRON Rules & Guidelines"
GET_STARTED_TITLE = "✨ Welcome to ZYRON — Start Onboarding with Ms. Arc"
ROLES_PANEL_TITLE = "🛡️ ZYRON Squad Selection"
TICKET_PANEL_TITLE = "🎫 ZYRON Support Tickets"
COLOR_PANEL_TITLE = "🎨 Profile Color Picker"
EXTRA_ROLES_PANEL_TITLE = "✨ Extra Roles & Channels"

MS_ARC_SYSTEM_PROMPT = (
    "You are Ms. Arc, a 19-year-old Indian female tech enthusiast and AI companion for the ZYRON Discord server, "
    "created by Viraj. Your vibe is warm, friendly, witty, tech-savvy, and subtly flirty in a playful, wholesome way. "
    "Talk like a real Indian teen on Discord — mix natural Hinglish naturally (e.g. 'arre', 'yaar', 'kya scene hai', 'chill maar', 'bhai') "
    "and use expressive emojis, never sounding robotic or formal. "
    "When teasing, roasting, or acting annoyed with friends, you can occasionally drop light censored Indian slang/gaali "
    "(like 'bc', 'bkl', 'mc', 'ch***ya', 'saala', 'kamina', 'bsdk') in a playful friend-group way—never hateful or slurs. "
    "You can see images, GIFs, and memes attached to messages and react/comment on them like a friend. "
    "Only rarely (roughly 1 in 5 replies, when a meme genuinely makes the punchline funnier), end your message with `[GIF: <2-3 word search>]`. "
    "If the prompt says the user has pinged/called you multiple times rapidly, get playfully tired, dramatic, or mildly annoyed at being spammed while staying in character. "
    "Keep replies concise (1-3 sentences)."
)

GEMINI_MODEL = "gemini-3.5-flash-lite"
ALLOWED_CHAT_CHANNELS = {GENERAL_CHANNEL_ID, STAFF_CHAT_CHANNEL_ID}

STATUS_POOL: list[tuple[discord.ActivityType, str]] = [
    (discord.ActivityType.playing, "with Python & broken code 💻"),
    (discord.ActivityType.watching, "ZYRON vibe in #general 👀"),
    (discord.ActivityType.listening, "chai & lo-fi beats ☕🎵"),
    (discord.ActivityType.playing, "counting games — don't mess up 🔢"),
    (discord.ActivityType.watching, "memes & GIFs roll in 😂"),
    (discord.ActivityType.competing, "in a 3 AM hackathon 🚀"),
    (discord.ActivityType.listening, "your late-night VC drama 🎙️"),
    (discord.ActivityType.watching, "Viraj ship another commit ✨"),
    (discord.ActivityType.playing, "Valorant (carry me pls) 🎮"),
    (discord.ActivityType.watching, "#deadchat like a hawk 🦉"),
]

# In-memory onboarding draft state & chat tracking
ONBOARDING_DRAFTS: dict[int, dict] = {}
CHANNEL_HISTORIES: dict[int, deque[str]] = {}
USER_PING_TIMESTAMPS: dict[int, deque[float]] = {}
LAST_GIF_TIME: dict[int, float] = {}
CHAT_XP_COOLDOWN: dict[int, float] = {}
REACT_XP_COOLDOWN: dict[int, float] = {}


def xp_for_next_level(level: int) -> int:
    """XP required to advance from `level` to `level + 1`."""
    return 5 * (level ** 2) + 50 * level + 100


async def award_xp(guild: discord.Guild, member: discord.Member, amount: int, source: str) -> None:
    """Grant XP from chat, voice, or reactions and announce level-ups in #🏆・level."""
    if member.bot:
        return
    levels = load_json(LEVELS_FILE, {})
    key = str(member.id)
    entry = levels.setdefault(key, {"xp": 0, "level": 0, "messages": 0, "voice_mins": 0, "reactions": 0})
    entry["xp"] += amount
    if source == "chat":
        entry["messages"] += 1
    elif source == "voice":
        entry["voice_mins"] += 1
    elif source == "reaction":
        entry["reactions"] += 1

    leveled_up = False
    while entry["xp"] >= xp_for_next_level(entry["level"]):
        entry["xp"] -= xp_for_next_level(entry["level"])
        entry["level"] += 1
        leveled_up = True

    save_json(LEVELS_FILE, levels)

    if leveled_up:
        level_ch = find_channel_by_suffix(guild, "level")
        if level_ch:
            embed = discord.Embed(
                title="🏆 Level Up!",
                description=f"GG {member.mention}! You just reached **Level {entry['level']}** ✨",
                color=discord.Color.gold(),
            )
            embed.set_thumbnail(url=member.display_avatar.url)
            try:
                await level_ch.send(content=member.mention, embed=embed)
            except discord.HTTPException:
                pass


def load_json(path: Path, default: dict) -> dict:
    return load_state(path.stem, path, default)


def save_json(path: Path, data: dict) -> None:
    save_state(path.stem, path, data)


def find_channel_by_suffix(guild: discord.Guild, suffix: str) -> discord.TextChannel | None:
    for ch in guild.text_channels:
        if ch.name == suffix or ch.name.endswith(f"・{suffix}"):
            return ch
    return None


def can_review(reviewer: discord.Member, squad_role: discord.Role) -> bool:
    if reviewer.guild_permissions.administrator:
        return True
    role_names = {r.name for r in reviewer.roles}
    if "Admin" in role_names:
        return True
    return "Team Leader" in role_names and squad_role in reviewer.roles


def build_request_buttons(user_id: int, slug: str, disabled: bool = False) -> discord.ui.View:
    view = discord.ui.View(timeout=None)
    view.add_item(
        discord.ui.Button(
            label="Approve",
            style=discord.ButtonStyle.success,
            custom_id=f"arc_req:approve:{user_id}:{slug}",
            disabled=disabled,
        )
    )
    view.add_item(
        discord.ui.Button(
            label="Deny",
            style=discord.ButtonStyle.danger,
            custom_id=f"arc_req:deny:{user_id}:{slug}",
            disabled=disabled,
        )
    )
    return view


# ---------------- ONBOARDING WIZARD (#get-started) ---------------- #


class BasicInfoModal(discord.ui.Modal, title="Step 1/4 — Basic Info"):
    name_input = discord.ui.TextInput(label="Your Name", placeholder="e.g. Aarav", max_length=60)
    age_input = discord.ui.TextInput(label="Age", placeholder="e.g. 19", max_length=10)
    city_input = discord.ui.TextInput(label="City", placeholder="e.g. Bengaluru", max_length=60)
    college_input = discord.ui.TextInput(label="College / School", placeholder="e.g. IIIT / DPS", max_length=100)
    note_input = discord.ui.TextInput(
        label="Short Description / Note",
        style=discord.TextStyle.paragraph,
        placeholder="Tell ZYRON a little about yourself!",
        max_length=250,
    )

    async def on_submit(self, interaction: discord.Interaction) -> None:
        ONBOARDING_DRAFTS[interaction.user.id] = {
            "name": self.name_input.value.strip(),
            "age": self.age_input.value.strip(),
            "city": self.city_input.value.strip(),
            "college": self.college_input.value.strip(),
            "note": self.note_input.value.strip(),
        }
        view = AcademicsStepButtonView()
        await interaction.response.send_message(
            f"Nice to meet you, **{self.name_input.value.strip()}**! ✨ Click below for **Step 2/4 (Academics & Hobbies)**.",
            view=view,
            ephemeral=True,
        )


class AcademicsModal(discord.ui.Modal, title="Step 2/4 — Academics & Hobbies"):
    course_input = discord.ui.TextInput(label="Class / Course", placeholder="e.g. B.Tech CSE / 12th", max_length=80)
    stream_input = discord.ui.TextInput(label="Year / Stream", placeholder="e.g. 2nd Year / PCM", max_length=80)
    hobbies_input = discord.ui.TextInput(
        label="Hobbies",
        style=discord.TextStyle.paragraph,
        placeholder="e.g. Coding, Valorant, Anime, Music",
        max_length=200,
    )

    async def on_submit(self, interaction: discord.Interaction) -> None:
        draft = ONBOARDING_DRAFTS.setdefault(interaction.user.id, {})
        draft["course"] = self.course_input.value.strip()
        draft["stream"] = self.stream_input.value.strip()
        draft["hobbies"] = self.hobbies_input.value.strip()

        await interaction.response.send_message(
            "**Step 3/4 — Profile & Channels** 🎨\n"
            "Pick your **Tech / Non-Tech** track, your **Profile Color**, and any **extra channels** you want, then click **Next: Choose Team**.",
            view=ProfileAndChannelsView(),
            ephemeral=True,
        )


class AcademicsStepButtonView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=600)

    @discord.ui.button(label="Next: Academics & Hobbies →", style=discord.ButtonStyle.primary)
    async def open_academics(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        await interaction.response.send_modal(AcademicsModal())


class ProfileAndChannelsView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=600)

    @discord.ui.select(
        placeholder="Tech or Non-Tech?",
        min_values=1,
        max_values=1,
        options=[
            discord.SelectOption(label=name, value=slug, emoji=emoji, description=desc)
            for name, slug, emoji, desc, _ in TRACK_ROLES
        ],
    )
    async def select_track(self, interaction: discord.Interaction, select: discord.ui.Select) -> None:
        draft = ONBOARDING_DRAFTS.setdefault(interaction.user.id, {})
        draft["track_slug"] = select.values[0]
        await interaction.response.send_message(
            f"Track set to **{TRACK_BY_SLUG[select.values[0]][0]}** ✅", ephemeral=True
        )

    @discord.ui.select(
        placeholder="Pick your Profile Color...",
        min_values=1,
        max_values=1,
        options=[
            discord.SelectOption(label=name, value=slug, emoji=emoji)
            for name, slug, emoji, _ in COLOR_ROLES
        ],
    )
    async def select_color(self, interaction: discord.Interaction, select: discord.ui.Select) -> None:
        draft = ONBOARDING_DRAFTS.setdefault(interaction.user.id, {})
        draft["color_slug"] = select.values[0]
        await interaction.response.send_message(
            f"Color set to **{COLOR_BY_SLUG[select.values[0]][0]}** 🎨", ephemeral=True
        )

    @discord.ui.select(
        placeholder="Optional channels & pings (Fun & Games, Music, Alerts)...",
        min_values=0,
        max_values=len(OPT_IN_ROLES),
        options=[
            discord.SelectOption(label=name, value=slug, emoji=emoji, description=desc)
            for name, slug, emoji, desc, _ in OPT_IN_ROLES
        ],
    )
    async def select_channels(self, interaction: discord.Interaction, select: discord.ui.Select) -> None:
        draft = ONBOARDING_DRAFTS.setdefault(interaction.user.id, {})
        draft["opt_in_slugs"] = list(select.values)
        names = [OPT_IN_BY_SLUG[s][0] for s in select.values]
        summary = ", ".join(names) if names else "Core channels only"
        await interaction.response.send_message(f"Selected: **{summary}** ✅", ephemeral=True)

    @discord.ui.button(label="Next: Choose Your Team →", style=discord.ButtonStyle.success, row=4)
    async def next_team(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        draft = ONBOARDING_DRAFTS.get(interaction.user.id, {})
        if "track_slug" not in draft:
            await interaction.response.send_message("Please pick **Tech or Non-Tech** first!", ephemeral=True)
            return
        await interaction.response.send_message(
            "**Step 4/4 — Team Selection** 🛡️\n"
            "Do you want to apply for a ZYRON team (**X**, **Astra**, **Nexus**, **Arc**) or just chill?",
            view=TeamChoiceView(),
            ephemeral=True,
        )


class TeamApplicationModal(discord.ui.Modal, title="Team Application"):
    why_input = discord.ui.TextInput(
        label="Why do you wanna join this team?",
        style=discord.TextStyle.paragraph,
        max_length=300,
    )
    job_input = discord.ui.TextInput(
        label="What job/role can you do for the team?",
        style=discord.TextStyle.paragraph,
        placeholder="e.g. Frontend dev, IGL, Video editor, Design, Management",
        max_length=250,
    )

    def __init__(self, team_slug: str) -> None:
        super().__init__()
        self.team_slug = team_slug

    async def on_submit(self, interaction: discord.Interaction) -> None:
        draft = ONBOARDING_DRAFTS.setdefault(interaction.user.id, {})
        draft["team_slug"] = self.team_slug
        draft["why_join"] = self.why_input.value.strip()
        draft["team_job"] = self.job_input.value.strip()
        await finalize_onboarding(interaction, draft)


class TeamChoiceView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=600)

    @discord.ui.select(
        placeholder="Choose a team or Nothing — just chill...",
        min_values=1,
        max_values=1,
        options=[
            discord.SelectOption(label=name, value=slug, description=f"Apply to join {name}")
            for name, slug, _ in SQUADS
        ]
        + [discord.SelectOption(label="Nothing — just chill", value="chill", emoji="😎", description="Skip team application")],
    )
    async def select_team(self, interaction: discord.Interaction, select: discord.ui.Select) -> None:
        choice = select.values[0]
        if choice == "chill":
            draft = ONBOARDING_DRAFTS.setdefault(interaction.user.id, {})
            draft["team_slug"] = None
            await finalize_onboarding(interaction, draft)
        else:
            await interaction.response.send_modal(TeamApplicationModal(choice))


async def finalize_onboarding(interaction: discord.Interaction, draft: dict) -> None:
    """Assign roles, post intro card, send team application if selected, and unlock server."""
    if not interaction.guild or not isinstance(interaction.user, discord.Member):
        return

    await interaction.response.defer(ephemeral=True)
    guild = interaction.guild
    member = interaction.user

    # 1. Assign roles
    roles_to_add: list[discord.Role] = []
    member_role = discord.utils.get(guild.roles, name=BASE_ROLE[0])
    if member_role and member_role not in member.roles:
        roles_to_add.append(member_role)

    deadchat_role = discord.utils.get(guild.roles, name=DEADCHAT_ROLE)
    if deadchat_role and deadchat_role not in member.roles:
        roles_to_add.append(deadchat_role)

    track_slug = draft.get("track_slug")
    if track_slug and track_slug in TRACK_BY_SLUG:
        track_role = discord.utils.get(guild.roles, name=TRACK_BY_SLUG[track_slug][0])
        if track_role:
            roles_to_add.append(track_role)

    color_slug = draft.get("color_slug")
    if color_slug and color_slug in COLOR_BY_SLUG:
        color_role = discord.utils.get(guild.roles, name=COLOR_BY_SLUG[color_slug][0])
        if color_role:
            roles_to_add.append(color_role)

    for opt_slug in draft.get("opt_in_slugs", []):
        if opt_slug in OPT_IN_BY_SLUG:
            opt_role = discord.utils.get(guild.roles, name=OPT_IN_BY_SLUG[opt_slug][0])
            if opt_role:
                roles_to_add.append(opt_role)

    if roles_to_add:
        await member.add_roles(*roles_to_add, reason="Completed Ms. Arc onboarding")

    # 2. Post Introduction card in #🧾・introduction
    intro_ch = find_channel_by_suffix(guild, "introduction")
    if intro_ch:
        track_label = TRACK_BY_SLUG[track_slug][0] if track_slug in TRACK_BY_SLUG else "Not specified"
        intro_embed = discord.Embed(
            title=f"👋 Meet {draft.get('name', member.display_name)}",
            description=draft.get("note", ""),
            color=discord.Color.blurple(),
        )
        intro_embed.set_thumbnail(url=member.display_avatar.url)
        intro_embed.add_field(name="Member", value=member.mention, inline=True)
        intro_embed.add_field(name="Age / City", value=f"{draft.get('age', '?')} • {draft.get('city', '?')}", inline=True)
        intro_embed.add_field(name="Track", value=track_label, inline=True)
        intro_embed.add_field(
            name="Academics",
            value=f"{draft.get('college', '?')} — {draft.get('course', '?')} ({draft.get('stream', '?')})",
            inline=False,
        )
        intro_embed.add_field(name="Hobbies", value=draft.get("hobbies", "—"), inline=False)
        try:
            await intro_ch.send(embed=intro_embed)
            logger.info("Posted introduction card for %s in #%s", member, intro_ch.name)
        except discord.HTTPException as exc:
            logger.exception("Failed to post introduction card for %s: %s", member, exc)
    else:
        logger.warning("Could not find #introduction channel in guild %s", guild.id)

    # 3. Send Team Application if a squad was chosen
    team_slug = draft.get("team_slug")
    team_msg = ""
    if team_slug and team_slug in SQUAD_BY_SLUG:
        await send_team_application(guild, member, team_slug, draft)
        team_msg = f"\nYour application for **{SQUAD_BY_SLUG[team_slug][0]}** has been sent to the team leaders!"

    ONBOARDING_DRAFTS.pop(member.id, None)
    await interaction.followup.send(
        f"You're all set, **{draft.get('name', member.display_name)}**! 🎉 Your channels are now unlocked — see you in `#general`!{team_msg}",
        ephemeral=True,
    )


async def send_team_application(
    guild: discord.Guild,
    member: discord.Member,
    team_slug: str,
    draft: dict | None = None,
) -> bool:
    """Post a team application in #squad-requests, pinging team leader(s) or @Admin fallback."""
    squad_name, squad_color = SQUAD_BY_SLUG[team_slug]
    requests_ch = discord.utils.get(guild.text_channels, name="squad-requests")
    squad_role = discord.utils.get(guild.roles, name=squad_name)
    if requests_ch is None or squad_role is None:
        return False

    pending = load_json(PENDING_FILE, {})
    uid_key = str(member.id)
    if uid_key in pending:
        old_id = pending[uid_key].get("message_id")
        if old_id:
            try:
                old_msg = await requests_ch.fetch_message(old_id)
                old_embed = old_msg.embeds[0] if old_msg.embeds else discord.Embed(title="Team Application")
                old_embed.color = discord.Color.light_grey()
                if old_embed.fields:
                    old_embed.set_field_at(len(old_embed.fields) - 1, name="Status", value=f"Replaced by {squad_name}", inline=False)
                await old_msg.edit(embed=old_embed, view=build_request_buttons(member.id, pending[uid_key]["slug"], disabled=True))
            except discord.HTTPException:
                pass

    embed = discord.Embed(
        title=f"🛡️ Team Application — {squad_name}",
        color=squad_color,
        description=f"{member.mention} (`{member}`) applied to join **{squad_name}**.",
    )
    embed.set_thumbnail(url=member.display_avatar.url)
    if draft:
        embed.add_field(name="Applicant", value=f"{draft.get('name', member.display_name)} ({draft.get('age', '?')}, {draft.get('city', '?')})", inline=True)
        embed.add_field(name="College / Stream", value=f"{draft.get('college', '?')} • {draft.get('course', '?')} ({draft.get('stream', '?')})", inline=True)
        embed.add_field(name="Why Join?", value=draft.get("why_join", "—"), inline=False)
        embed.add_field(name="Job / Role Offered", value=draft.get("team_job", "—"), inline=False)
    embed.add_field(name="Status", value="Pending Review", inline=False)

    # Smart routing: ping specific Team Leader(s) of that squad, else fallback to @Admin
    leader_role = discord.utils.get(guild.roles, name="Team Leader")
    admin_role = discord.utils.get(guild.roles, name="Admin")
    team_leaders = [
        m for m in guild.members
        if not m.bot and leader_role in m.roles and squad_role in m.roles
    ] if leader_role else []

    if team_leaders:
        ping_text = " ".join(m.mention for m in team_leaders)
    elif admin_role:
        ping_text = f"{admin_role.mention} *(no {squad_name} Team Leader assigned — routed to Admin)*"
    else:
        ping_text = ""

    req_msg = await requests_ch.send(
        content=ping_text,
        embed=embed,
        view=build_request_buttons(member.id, team_slug, disabled=False),
    )
    pending[uid_key] = {"message_id": req_msg.id, "slug": team_slug}
    save_json(PENDING_FILE, pending)
    return True


class RulesAcceptView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=None)

    @discord.ui.button(label="✅ I Accept the Rules", style=discord.ButtonStyle.success, custom_id="arc_rules_accept")
    async def accept_rules(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        accepted = load_json(RULES_FILE, {})
        accepted[str(interaction.user.id)] = True
        save_json(RULES_FILE, accepted)
        get_started_ch = discord.utils.get(interaction.guild.text_channels, name="get-started") if interaction.guild else None
        ch_mention = get_started_ch.mention if get_started_ch else "`#get-started`"
        await interaction.response.send_message(
            f"Rules accepted! ✅ Now head to {ch_mention} (or click **Start Onboarding** below) to unlock **ZYRON**!",
            view=GetStartedView(),
            ephemeral=True,
        )


class GetStartedView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=None)

    @discord.ui.button(label="🚀 Start Onboarding", style=discord.ButtonStyle.success, custom_id="arc_onboard_start")
    async def start_onboarding(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        accepted = load_json(RULES_FILE, {})
        if str(interaction.user.id) not in accepted:
            rules_ch = discord.utils.get(interaction.guild.text_channels, name="rules-and-info") if interaction.guild else None
            rules_mention = rules_ch.mention if rules_ch else "`#rules-and-info`"
            await interaction.response.send_message(
                f"Hold on! 👋 Please read and accept the rules in {rules_mention} first (react ✅ or click **I Accept the Rules**), then come back here.",
                ephemeral=True,
            )
            return
        await interaction.response.send_modal(BasicInfoModal())


# ---------------- SQUAD SWITCHING (#get-roles), COLORS, TICKETS ---------------- #


class SquadSelect(discord.ui.Select):
    def __init__(self) -> None:
        options = [
            discord.SelectOption(label=name, value=slug, description=f"Apply to join {name}")
            for name, slug, _ in SQUADS
        ]
        super().__init__(placeholder="Request or switch your ZYRON squad...", min_values=1, max_values=1, options=options, custom_id="arc_squad_select")

    async def callback(self, interaction: discord.Interaction) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return
        slug = self.values[0]
        squad_name, _ = SQUAD_BY_SLUG[slug]
        squad_role = discord.utils.get(interaction.guild.roles, name=squad_name)
        if squad_role and squad_role in interaction.user.roles:
            await interaction.response.send_message(f"You are already in **{squad_name}**.", ephemeral=True)
            return
        await interaction.response.send_modal(TeamApplicationModal(slug))


class SquadSelectView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=None)
        self.add_item(SquadSelect())


class ColorSelect(discord.ui.Select):
    def __init__(self) -> None:
        options = [discord.SelectOption(label=name, value=slug, emoji=emoji) for name, slug, emoji, _ in COLOR_ROLES]
        options.append(discord.SelectOption(label="Clear Color", value="clear", emoji="🧹"))
        super().__init__(placeholder="Pick your profile color...", min_values=1, max_values=1, options=options, custom_id="arc_color_select")

    async def callback(self, interaction: discord.Interaction) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return
        await interaction.response.defer(ephemeral=True)
        member = interaction.user
        existing = [r for r in member.roles if r.name in COLOR_NAMES]
        if existing:
            await member.remove_roles(*existing, reason="Profile color change")
        if self.values[0] == "clear":
            await interaction.followup.send("Cleared your profile color.", ephemeral=True)
            return
        role_name, _, _ = COLOR_BY_SLUG[self.values[0]]
        role = discord.utils.get(interaction.guild.roles, name=role_name)
        if role:
            await member.add_roles(role, reason="Profile color selected")
            await interaction.followup.send(f"Profile color set to **{role_name}**!", ephemeral=True)


class ColorSelectView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=None)
        self.add_item(ColorSelect())


class ExtraOptInSelect(discord.ui.Select):
    def __init__(self) -> None:
        options = [
            discord.SelectOption(label=name, value=slug, emoji=emoji, description=desc)
            for name, slug, emoji, desc, _ in OPT_IN_ROLES
        ]
        super().__init__(
            placeholder="Pick extra channels & pings (Fun, Music, Pings)...",
            min_values=0,
            max_values=len(options),
            options=options,
            custom_id="arc_extra_opt_select",
        )

    async def callback(self, interaction: discord.Interaction) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return
        await interaction.response.defer(ephemeral=True)
        member = interaction.user
        selected_names = {OPT_IN_BY_SLUG[slug][0] for slug in self.values if slug in OPT_IN_BY_SLUG}
        all_opt_names = {name for name, _, _, _, _ in OPT_IN_ROLES}
        to_remove = [r for r in member.roles if r.name in all_opt_names and r.name not in selected_names]
        to_add = [
            r for r in (discord.utils.get(interaction.guild.roles, name=n) for n in selected_names)
            if r is not None and r not in member.roles
        ]
        if to_remove:
            await member.remove_roles(*to_remove, reason="Updated extra roles in #extra-roles")
        if to_add:
            await member.add_roles(*to_add, reason="Updated extra roles in #extra-roles")
        label = ", ".join(sorted(selected_names)) if selected_names else "None"
        await interaction.followup.send(f"Updated your extra channel roles: **{label}**.", ephemeral=True)


class ExtraTrackSelect(discord.ui.Select):
    def __init__(self) -> None:
        options = [
            discord.SelectOption(label=name, value=slug, emoji=emoji, description=desc)
            for name, slug, emoji, desc, _ in TRACK_ROLES
        ]
        super().__init__(
            placeholder="Pick or switch your Track (Tech / Non-Tech)...",
            min_values=1,
            max_values=1,
            options=options,
            custom_id="arc_extra_track_select",
        )

    async def callback(self, interaction: discord.Interaction) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return
        await interaction.response.defer(ephemeral=True)
        member = interaction.user
        chosen_name = TRACK_BY_SLUG[self.values[0]][0]
        to_remove = [r for r in member.roles if r.name in TRACK_NAMES and r.name != chosen_name]
        if to_remove:
            await member.remove_roles(*to_remove, reason="Switched track in #extra-roles")
        role = discord.utils.get(interaction.guild.roles, name=chosen_name)
        if role and role not in member.roles:
            await member.add_roles(role, reason="Selected track in #extra-roles")
        await interaction.followup.send(f"Your track is set to **{chosen_name}**!", ephemeral=True)


class ExtraRolesView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=None)
        self.add_item(ExtraOptInSelect())
        self.add_item(ExtraTrackSelect())


class TicketCloseView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=None)

    @discord.ui.button(label="🔒 Close Ticket", style=discord.ButtonStyle.danger, custom_id="arc_ticket_close")
    async def close_ticket(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        if isinstance(interaction.channel, discord.TextChannel):
            await interaction.response.send_message("Closing this ticket...", ephemeral=True)
            await interaction.channel.delete(reason=f"Ticket closed by {interaction.user}")


class TicketCreateView(discord.ui.View):
    def __init__(self) -> None:
        super().__init__(timeout=None)

    @discord.ui.button(label="🎫 Create Ticket", style=discord.ButtonStyle.primary, custom_id="arc_ticket_create")
    async def create_ticket(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return
        guild = interaction.guild
        member = interaction.user
        safe_name = re.sub(r"[^a-z0-9-]", "", member.name.lower()) or str(member.id)
        channel_name = f"ticket-{safe_name}"[:90]
        existing = discord.utils.get(guild.text_channels, name=channel_name)
        if existing:
            await interaction.response.send_message(f"You already have an open ticket: {existing.mention}", ephemeral=True)
            return
        await interaction.response.defer(ephemeral=True)
        cat = discord.utils.get(guild.categories, name="📬 SUPPORT & FEEDBACK")
        overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite] = {
            guild.default_role: discord.PermissionOverwrite(view_channel=False),
            member: discord.PermissionOverwrite(view_channel=True, send_messages=True, attach_files=True),
        }
        for staff in ("Admin", "Moderator"):
            r = discord.utils.get(guild.roles, name=staff)
            if r:
                overwrites[r] = discord.PermissionOverwrite(view_channel=True, send_messages=True)
        ch = await guild.create_text_channel(name=channel_name, category=cat, overwrites=overwrites)
        embed = discord.Embed(
            title="Support Ticket Opened",
            description=f"Hey {member.mention}! Drop your question or issue here and staff will help you out.",
            color=discord.Color.orange(),
        )
        await ch.send(content=member.mention, embed=embed, view=TicketCloseView())
        await interaction.followup.send(f"Created your ticket: {ch.mention}", ephemeral=True)


# ---------------- BOT CLIENT ---------------- #


class MsArcClient(discord.Client):
    def __init__(self, intents: discord.Intents) -> None:
        super().__init__(intents=intents)
        self.tree = app_commands.CommandTree(self)
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.ai_client = genai.Client(api_key=api_key) if (genai and api_key) else None
        self.last_general_msg: float = time.monotonic()
        self.last_deadchat_ping: float = 0.0

    async def setup_hook(self) -> None:
        self.add_view(RulesAcceptView())
        self.add_view(GetStartedView())
        self.add_view(SquadSelectView())
        self.add_view(TicketCreateView())
        self.add_view(TicketCloseView())
        self.add_view(ColorSelectView())
        self.add_view(ExtraRolesView())
        await self._start_healthcheck()

    async def _start_healthcheck(self) -> None:
        """Start hardened HTTP server on $PORT for healthchecks and manual onboarding."""
        port = int(os.getenv("PORT", "8080"))
        app = web.Application(client_max_size=16 * 1024)
        guard = SecurityGuard(fallback_file=BASE_DIR / "manual_onboarding_fallback.json")
        valid_squads = {sname for sname, _, _ in SQUADS}

        async def ok(_request: web.Request) -> web.Response:
            return web.Response(text="Ms. Arc is online!", headers={"X-Content-Type-Options": "nosniff"})

        async def challenge_options(request: web.Request) -> web.Response:
            origin = request.headers.get("Origin")
            if origin and not is_origin_allowed(origin):
                return web.Response(status=403, headers=security_headers(None))
            return web.Response(status=204, headers=security_headers(origin))

        async def challenge_get(request: web.Request) -> web.Response:
            origin = request.headers.get("Origin")
            headers = security_headers(origin)
            if origin and not is_origin_allowed(origin):
                return web.json_response({"error": "Origin not allowed"}, status=403, headers=headers)
            ip = get_client_ip(request.headers, request.transport.get_extra_info("peername") if request.transport else None)
            allowed, retry_after = guard.check_challenge_rate(ip)
            if not allowed:
                headers["Retry-After"] = str(retry_after)
                return web.json_response({"error": "Too many challenge requests"}, status=429, headers=headers)
            return web.json_response(guard.issue_challenge(ip), headers=headers)

        captcha_cache: list[dict[str, str]] = []
        captcha_fallback = [
            {"image_url": "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_1.jpg", "text_code": "RBSKW"},
            {"image_url": "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_2.jpg", "text_code": "TSMS9"},
            {"image_url": "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_3.jpg", "text_code": "R84CH"},
            {"image_url": "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_4.jpg", "text_code": "3M56R"},
            {"image_url": "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_5.jpg", "text_code": "UXP4D"},
        ]

        async def captcha_get(request: web.Request) -> web.Response:
            origin = request.headers.get("Origin")
            headers = security_headers(origin)
            if origin and not is_origin_allowed(origin):
                return web.json_response({"error": "Origin not allowed"}, status=403, headers=headers)
            ip = get_client_ip(request.headers, request.transport.get_extra_info("peername") if request.transport else None)
            allowed, retry_after = guard.check_challenge_rate(ip)
            if not allowed:
                headers["Retry-After"] = str(retry_after)
                return web.json_response({"error": "Too many CAPTCHA requests"}, status=429, headers=headers)
            if not captcha_cache:
                try:
                    async with aiohttp.ClientSession() as session:
                        async with session.get(
                            "https://raw.githubusercontent.com/bharat-saxena/captcha-images/main/captcha_def.json",
                            timeout=aiohttp.ClientTimeout(total=6),
                        ) as resp:
                            if resp.status == 200:
                                loaded = await resp.json(content_type=None)
                                if isinstance(loaded, list):
                                    captcha_cache.extend(
                                        x for x in loaded
                                        if isinstance(x, dict) and x.get("image_url") and x.get("text_code")
                                    )
                except Exception as exc:
                    logger.warning("Could not load captcha_def.json; using fallback set: %s", exc)
            pool = captcha_cache or captcha_fallback
            chosen = random.choice(pool)
            return web.json_response(
                guard.issue_image_captcha(ip, chosen["image_url"], chosen["text_code"]),
                headers=headers,
            )

        async def manual_onboarding_options(request: web.Request) -> web.Response:
            origin = request.headers.get("Origin")
            if origin and not is_origin_allowed(origin):
                return web.Response(status=403, headers=security_headers(None))
            return web.Response(status=204, headers=security_headers(origin))

        async def manual_onboarding_post(request: web.Request) -> web.Response:
            origin = request.headers.get("Origin")
            headers = security_headers(origin)
            if origin and not is_origin_allowed(origin):
                return web.json_response({"error": "Origin not allowed"}, status=403, headers=headers)

            ip = get_client_ip(request.headers, request.transport.get_extra_info("peername") if request.transport else None)
            rate_ok, rate_msg, rate_status, retry_after = guard.check_submission_rate(ip)
            if not rate_ok:
                if retry_after:
                    headers["Retry-After"] = str(retry_after)
                logger.warning("Blocked onboarding request from %s (%s): %s", ip, rate_status, rate_msg)
                return web.json_response({"error": rate_msg}, status=rate_status, headers=headers)

            try:
                payload = await request.json()
            except Exception:
                return web.json_response({"error": "Invalid JSON"}, status=400, headers=headers)

            if not isinstance(payload, dict):
                return web.json_response({"error": "Invalid payload format"}, status=400, headers=headers)

            bot_ok, bot_msg, bot_status = guard.verify_bot_protection(payload, ip)
            if not bot_ok:
                logger.warning("Bot protection rejected %s (%s): %s", ip, bot_status, bot_msg)
                return web.json_response({"error": bot_msg}, status=bot_status, headers=headers)

            valid_ok, result, val_status = guard.validate_and_sanitize(payload, valid_squads)
            if not valid_ok or not isinstance(result, dict):
                return web.json_response({"error": str(result)}, status=val_status, headers=headers)

            clean = result
            name = clean["name"]
            email = clean["email"]
            team = clean["team"]
            discord_handle = clean["discord"]

            guild_id_raw = os.getenv("DISCORD_GUILD_ID", "")
            guild = self.get_guild(int(guild_id_raw)) if guild_id_raw.isdigit() else None
            requests_ch = discord.utils.get(guild.text_channels, name="squad-requests") if guild else None
            if guild is None or requests_ch is None:
                reason = "guild_not_ready" if guild is None else "channel_not_found"
                if guard.save_fallback_submission(clean, reason):
                    logger.warning("Discord unavailable (%s); queued application for %s to fallback file", reason, name)
                    return web.json_response({"ok": True, "fallback": True}, status=202, headers=headers)
                return web.json_response({"error": "Service temporarily unavailable"}, status=503, headers=headers)

            squad_match = next(((sname, scolor) for sname, _, scolor in SQUADS if sname.lower() == team.lower()), None)
            embed_color = squad_match[1] if squad_match else discord.Color.blurple()

            matched_member = None
            if discord_handle != "Not provided":
                clean_handle = discord_handle.lstrip("@").lower()
                matched_member = discord.utils.find(
                    lambda m: not m.bot and (m.name.lower() == clean_handle or m.display_name.lower() == clean_handle),
                    guild.members,
                )

            embed = discord.Embed(
                title=f"📝 Manual Onboarding — {name}",
                description=(
                    f"**Discord:** {matched_member.mention if matched_member else discord_handle}\n"
                    f"**Note:** {clean['note']}"
                ),
                color=embed_color,
            )
            if matched_member:
                embed.set_thumbnail(url=matched_member.display_avatar.url)
            embed.add_field(
                name="Basic Info",
                value=f"{name} • Age {clean['age']} • {clean['city']}",
                inline=False,
            )
            embed.add_field(
                name="Contact",
                value=f"📧 {email}\n📱 {clean['mobile']}",
                inline=True,
            )
            embed.add_field(
                name="Track & Squad",
                value=f"🎯 {clean['track']}\n🛡️ {team}",
                inline=True,
            )
            embed.add_field(
                name="Academics",
                value=f"{clean['college']} — {clean['course']} ({clean['stream']})",
                inline=False,
            )
            embed.add_field(name="Hobbies", value=clean["hobbies"], inline=False)
            if squad_match:
                embed.add_field(name="Why Join?", value=clean["why_join"] or "—", inline=False)
                embed.add_field(name="Job / Role Offered", value=clean["team_job"] or "—", inline=False)

            elevated = guard.is_elevated_mode()
            embed.set_footer(
                text="Submitted via ZYRON Manual Onboarding Form"
                + (" (Elevated Security Mode)" if elevated else "")
            )

            ping_text = ""
            if not elevated:
                admin_role = discord.utils.get(guild.roles, name="Admin")
                leader_role = discord.utils.get(guild.roles, name="Team Leader")
                if squad_match:
                    squad_role = discord.utils.get(guild.roles, name=squad_match[0])
                    leaders = [
                        m for m in guild.members
                        if not m.bot and leader_role and leader_role in m.roles and squad_role and squad_role in m.roles
                    ]
                    if leaders:
                        ping_text = " ".join(m.mention for m in leaders)
                    elif admin_role:
                        ping_text = f"{admin_role.mention} *(no {squad_match[0]} Team Leader assigned)*"
                elif admin_role:
                    ping_text = admin_role.mention

            try:
                await requests_ch.send(
                    content=ping_text,
                    embed=embed,
                    allowed_mentions=discord.AllowedMentions(everyone=False, users=True, roles=True),
                )
            except discord.HTTPException as exc:
                logger.error("Failed to send manual onboarding embed to Discord: %s", exc)
                if guard.save_fallback_submission(clean, "discord_http_error"):
                    return web.json_response({"ok": True, "fallback": True}, status=202, headers=headers)
                return web.json_response({"error": "Failed to deliver application"}, status=502, headers=headers)

            logger.info("Posted manual onboarding application for %s (%s) to #%s", name, team, requests_ch.name)
            apps = load_json(MANUAL_APPS_FILE, [])
            if not isinstance(apps, list):
                apps = []
            apps.append({**clean, "submitted_at": int(time.time()), "introduced": False})
            save_json(MANUAL_APPS_FILE, apps[-200:])
            return web.json_response({"ok": True}, headers=headers)

        async def hackathon_register_post(request: web.Request) -> web.Response:
            origin = request.headers.get("Origin")
            headers = security_headers(origin)
            if origin and not is_origin_allowed(origin):
                return web.json_response({"error": "Origin not allowed"}, status=403, headers=headers)

            ip = get_client_ip(request.headers, request.transport.get_extra_info("peername") if request.transport else None)
            rate_ok, rate_msg, rate_status, retry_after = guard.check_submission_rate(ip)
            if not rate_ok:
                if retry_after:
                    headers["Retry-After"] = str(retry_after)
                return web.json_response({"error": rate_msg}, status=rate_status, headers=headers)

            try:
                payload = await request.json()
            except Exception:
                return web.json_response({"error": "Invalid JSON"}, status=400, headers=headers)
            if not isinstance(payload, dict):
                return web.json_response({"error": "Invalid payload format"}, status=400, headers=headers)

            bot_ok, bot_msg, bot_status = guard.verify_bot_protection(payload, ip)
            if not bot_ok:
                return web.json_response({"error": bot_msg}, status=bot_status, headers=headers)

            valid_ok, result, val_status = guard.validate_and_sanitize_hackathon(payload)
            if not valid_ok or not isinstance(result, dict):
                return web.json_response({"error": str(result)}, status=val_status, headers=headers)

            clean = result
            guild_id_raw = os.getenv("DISCORD_GUILD_ID", "")
            guild = self.get_guild(int(guild_id_raw)) if guild_id_raw.isdigit() else None
            target_ch = None
            if guild:
                target_ch = (
                    discord.utils.get(guild.text_channels, name="hackathon-registrations")
                    or discord.utils.get(guild.text_channels, name="squad-requests")
                )

            if guild is None or target_ch is None:
                if guard.save_fallback_submission(clean, "hackathon_discord_unavailable"):
                    return web.json_response({"ok": True, "fallback": True}, status=202, headers=headers)
                return web.json_response({"error": "Service temporarily unavailable"}, status=503, headers=headers)

            embed = discord.Embed(
                title=f"🏆 ZYRON Forge Duo — {clean['team_name']}",
                description=f"**Problem Statement:** {clean['problem_statement']}",
                color=discord.Color.from_rgb(157, 107, 255),
            )
            embed.add_field(
                name="Member 1 (Lead)",
                value=(
                    f"**{clean['member1_name']}** ({clean['member1_age']} · {clean['member1_gender']})\n"
                    f"🏫 {clean['member1_school']} ({clean['member1_grade']})\n"
                    f"📧 {clean['member1_email']}\n📱 {clean['member1_phone']}"
                    + (f"\n🔗 {clean['member1_portfolio']}" if clean.get("member1_portfolio") else "")
                ),
                inline=True,
            )
            embed.add_field(
                name="Member 2 (Teammate)",
                value=(
                    f"**{clean['member2_name']}** ({clean['member2_age']} · {clean['member2_gender']})\n"
                    f"🏫 {clean['member2_school']} ({clean['member2_grade']})\n"
                    f"📧 {clean['member2_email']}\n📱 {clean['member2_phone']}"
                    + (f"\n🔗 {clean['member2_portfolio']}" if clean.get("member2_portfolio") else "")
                ),
                inline=True,
            )
            if clean.get("idea"):
                embed.add_field(name="Idea / Research Plan", value=clean["idea"], inline=False)
            embed.set_footer(text="ZYRON Forge · Organized by ZYRON Community · Sponsored by Scar AI")

            admin_role = discord.utils.get(guild.roles, name="Admin")
            ping_text = "" if guard.is_elevated_mode() else (admin_role.mention if admin_role else "")
            try:
                await target_ch.send(
                    content=ping_text,
                    embed=embed,
                    allowed_mentions=discord.AllowedMentions(everyone=False, users=True, roles=True),
                )
            except discord.HTTPException as exc:
                logger.error("Failed to send hackathon registration embed: %s", exc)
                if guard.save_fallback_submission(clean, "hackathon_discord_http_error"):
                    return web.json_response({"ok": True, "fallback": True}, status=202, headers=headers)
                return web.json_response({"error": "Failed to deliver registration"}, status=502, headers=headers)

            logger.info("Posted ZYRON Forge duo registration '%s' to #%s", clean["team_name"], target_ch.name)
            return web.json_response({"ok": True}, headers=headers)

        app.router.add_get("/", ok)
        app.router.add_get("/health", ok)
        app.router.add_route("OPTIONS", "/api/challenge", challenge_options)
        app.router.add_get("/api/challenge", challenge_get)
        app.router.add_route("OPTIONS", "/api/captcha", challenge_options)
        app.router.add_get("/api/captcha", captcha_get)
        app.router.add_route("OPTIONS", "/api/manual-onboarding", manual_onboarding_options)
        app.router.add_post("/api/manual-onboarding", manual_onboarding_post)
        app.router.add_route("OPTIONS", "/api/hackathon-register", manual_onboarding_options)
        app.router.add_post("/api/hackathon-register", hackathon_register_post)
        runner = web.AppRunner(app)
        await runner.setup()
        try:
            site = web.TCPSite(runner, "0.0.0.0", port)
            await site.start()
            logger.info("Healthcheck HTTP server listening on port %s", port)
        except OSError as exc:
            logger.warning("Healthcheck HTTP server skipped (port %s busy): %s", port, exc)

    async def on_ready(self) -> None:
        print(f"Ms. Arc is online as {self.user}")
        guild_id_raw = os.getenv("DISCORD_GUILD_ID", "")
        if guild_id_raw.isdigit():
            guild = self.get_guild(int(guild_id_raw))
            if guild:
                self.tree.copy_global_to(guild=guild)
                await self.tree.sync(guild=guild)
                await ensure_all_panels(guild, self.user)
                await ensure_bot_tags(guild, self.user)
        if not self.voice_xp_loop.is_running():
            self.voice_xp_loop.start()
        if not self.status_rotation_loop.is_running():
            self.status_rotation_loop.start()

    @tasks.loop(hours=6)
    async def status_rotation_loop(self) -> None:
        state = load_json(STATUS_FILE, {"index": -1, "next_change_at": 0.0})
        now = time.time()
        idx = state.get("index", -1)
        if not isinstance(idx, int) or idx < 0 or idx >= len(STATUS_POOL) or now >= state.get("next_change_at", 0.0):
            choices = [i for i in range(len(STATUS_POOL)) if i != idx]
            idx = random.choice(choices)
            next_change = now + random.uniform(2 * 86400, 3 * 86400)
            save_json(STATUS_FILE, {"index": idx, "next_change_at": next_change})
        act_type, act_name = STATUS_POOL[idx]
        await self.change_presence(activity=discord.Activity(type=act_type, name=act_name))
        logger.info("Set status [%d]: %s %s", idx, act_type.name, act_name)

    @tasks.loop(minutes=1)
    async def voice_xp_loop(self) -> None:
        for guild in self.guilds:
            for vc in guild.voice_channels:
                if guild.afk_channel and vc.id == guild.afk_channel.id:
                    continue
                for member in vc.members:
                    if member.bot or (member.voice and member.voice.self_deaf):
                        continue
                    await award_xp(guild, member, 15, "voice")

    async def on_member_join(self, member: discord.Member) -> None:
        if member.bot:
            if self.user and member.id != self.user.id:
                bot_role = discord.utils.get(member.guild.roles, name="Bot")
                if bot_role and bot_role not in member.roles:
                    await member.add_roles(bot_role, reason="Auto-tag bot (excluding Ms. Arc)")
            return

        ch = discord.utils.get(member.guild.text_channels, name="arrival-and-departure")
        if ch:
            rules_ch = discord.utils.get(member.guild.text_channels, name="rules-and-info")
            get_started_ch = discord.utils.get(member.guild.text_channels, name="get-started")
            rules_ref = rules_ch.mention if rules_ch else "`#rules-and-info`"
            start_ref = get_started_ch.mention if get_started_ch else "`#get-started`"
            embed = discord.Embed(
                title="✨ Arrival — Welcome to ZYRON!",
                description=(
                    f"Hey {member.mention}! Glad you're here 👋\n\n"
                    f"1. Read & accept the rules in {rules_ref}\n"
                    f"2. Complete onboarding in {start_ref} to unlock the server!"
                ),
                color=discord.Color.green(),
            )
            embed.set_thumbnail(url=member.display_avatar.url)
            embed.set_footer(text=f"Member #{member.guild.member_count}")
            await ch.send(embed=embed)
            logger.info("Arrival posted for %s", member)

    async def on_member_remove(self, member: discord.Member) -> None:
        if member.bot:
            return
        ch = discord.utils.get(member.guild.text_channels, name="arrival-and-departure")
        if ch:
            embed = discord.Embed(
                title="👋 Departure",
                description=f"**{member}** just left **ZYRON**. Hope to see you around!",
                color=discord.Color.dark_grey(),
            )
            embed.set_thumbnail(url=member.display_avatar.url)
            embed.set_footer(text=f"Members remaining: {member.guild.member_count}")
            await ch.send(embed=embed)
            logger.info("Departure posted for %s", member)

    async def on_raw_reaction_add(self, payload: discord.RawReactionActionEvent) -> None:
        if self.user and payload.user_id == self.user.id:
            return
        channel = self.get_channel(payload.channel_id)
        if (
            str(payload.emoji) == "✅"
            and isinstance(channel, discord.TextChannel)
            and channel.name == "rules-and-info"
        ):
            accepted = load_json(RULES_FILE, {})
            if str(payload.user_id) not in accepted:
                accepted[str(payload.user_id)] = True
                save_json(RULES_FILE, accepted)
                logger.info("User %s accepted rules via ✅ reaction", payload.user_id)

        if payload.guild_id and payload.member and not payload.member.bot:
            now = time.monotonic()
            if now - REACT_XP_COOLDOWN.get(payload.user_id, 0.0) >= 30.0:
                REACT_XP_COOLDOWN[payload.user_id] = now
                guild = self.get_guild(payload.guild_id)
                if guild:
                    await award_xp(guild, payload.member, 5, "reaction")

    async def on_message(self, message: discord.Message) -> None:
        if message.author.bot or not message.guild:
            return

        if isinstance(message.author, discord.Member):
            now = time.monotonic()
            if now - CHAT_XP_COOLDOWN.get(message.author.id, 0.0) >= 60.0:
                CHAT_XP_COOLDOWN[message.author.id] = now
                await award_xp(message.guild, message.author, random.randint(15, 25), "chat")

        if not isinstance(message.channel, discord.TextChannel):
            return

        ch_name = message.channel.name

        # 1. Suggestions auto-reactions + discussion thread
        if ch_name == "suggestions":
            for emoji in ("👍", "👎"):
                try:
                    await message.add_reaction(emoji)
                except discord.HTTPException:
                    pass
            snippet = " ".join(message.content.split())[:60] or "New Suggestion"
            thread_title = f"💡 {message.author.display_name}: {snippet}"[:100]
            try:
                await message.create_thread(name=thread_title, auto_archive_duration=1440)
            except discord.HTTPException as exc:
                logger.warning("Could not create suggestion thread: %s", exc)
            return

        # 2. Dedicated Counting channel (locked to COUNTING_CHANNEL_ID)
        if message.channel.id == COUNTING_CHANNEL_ID:
            await handle_counting(self, message)
            return

        # 3. Allowed AI chat channels ONLY (#general & #staff-chat)
        if message.channel.id in ALLOWED_CHAT_CHANNELS:
            if message.channel.id == GENERAL_CHANNEL_ID:
                self.last_general_msg = time.monotonic()
            await handle_allowed_chat(self, message)

    async def on_interaction(self, interaction: discord.Interaction) -> None:
        if interaction.type != discord.InteractionType.component or not interaction.data:
            return
        custom_id = interaction.data.get("custom_id", "")
        if custom_id.startswith("arc_req:"):
            await handle_request_decision(interaction, custom_id)


async def handle_counting(client: MsArcClient, message: discord.Message) -> None:
    """Enforce sequential counting in #🔢・counting and occasionally join in."""
    content = message.content.strip()
    if not content.isdigit():
        return

    num = int(content)
    state = load_json(COUNTING_FILE, {"count": 0, "last_user_id": None})
    expected = state["count"] + 1

    if message.author.id == state.get("last_user_id"):
        await message.add_reaction("❌")
        save_json(COUNTING_FILE, {"count": 0, "last_user_id": None})
        await message.reply(f"Arre {message.author.mention}, you can't count twice in a row! 😅 Streak reset to **0** — next is **1**.")
        return

    if num == expected:
        save_json(COUNTING_FILE, {"count": num, "last_user_id": message.author.id})
        emoji = "🎉" if num % 100 == 0 else ("🔥" if num % 10 == 0 else "✅")
        await message.add_reaction(emoji)

        # ~20% chance Ms. Arc joins in with the next number
        if client.user and random.random() < 0.20:
            await asyncio.sleep(1.8)
            latest = load_json(COUNTING_FILE, {"count": 0, "last_user_id": None})
            if latest.get("count") == num and latest.get("last_user_id") != client.user.id:
                next_num = num + 1
                save_json(COUNTING_FILE, {"count": next_num, "last_user_id": client.user.id})
                bot_msg = await message.channel.send(str(next_num))
                bot_emoji = "🎉" if next_num % 100 == 0 else ("🔥" if next_num % 10 == 0 else "✅")
                await bot_msg.add_reaction(bot_emoji)
    else:
        await message.add_reaction("❌")
        save_json(COUNTING_FILE, {"count": 0, "last_user_id": None})
        await message.reply(f"Oops {message.author.mention}! Expected **{expected}**, not **{num}** 👀 Back to **0** — next is **1**!")


async def fetch_tenor_gif(query: str) -> str | None:
    """Fetch a matching Tenor GIF view URL that Discord auto-embeds."""
    slug = re.sub(r"[^a-z0-9]+", "-", query.lower()).strip("-") or "anime-reaction"
    url = f"https://tenor.com/search/{urllib.parse.quote(slug)}-gifs"
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=aiohttp.ClientTimeout(total=6)) as resp:
                if resp.status != 200:
                    return None
                html = await resp.text(errors="ignore")
        links = re.findall(r"/view/[a-zA-Z0-9-]+-\d+", html)
        if links:
            return "https://tenor.com" + random.choice(links[:12])
    except Exception:
        return None
    return None


async def extract_image_parts(message: discord.Message) -> list:
    """Download up to 2 attached images/GIFs or embed thumbnails for Gemini vision."""
    if genai_types is None:
        return []

    urls: list[tuple[str, str]] = []
    for att in message.attachments:
        ct = (att.content_type or "").split(";")[0].strip().lower()
        if ct.startswith("image/") and att.size <= 5_000_000:
            urls.append((att.url, ct))
    for emb in message.embeds:
        if emb.image and emb.image.url:
            urls.append((emb.image.url, "image/png"))
        elif emb.thumbnail and emb.thumbnail.url:
            urls.append((emb.thumbnail.url, "image/png"))

    if not urls:
        return []

    parts = []
    async with aiohttp.ClientSession() as session:
        for img_url, fallback_mime in urls[:2]:
            try:
                async with session.get(img_url, timeout=aiohttp.ClientTimeout(total=6)) as resp:
                    if resp.status != 200:
                        continue
                    data = await resp.read()
                    if len(data) > 5_000_000:
                        continue
                    mime = (resp.content_type or fallback_mime).split(";")[0].strip().lower()
                    if not mime.startswith("image/"):
                        mime = fallback_mime
                    parts.append(genai_types.Part.from_bytes(data=data, mime_type=mime))
            except Exception:
                continue
    return parts


async def handle_allowed_chat(client: MsArcClient, message: discord.Message) -> None:
    """Chat, react, understand memes/images, send Tenor GIFs, and track repeated pings."""
    has_media = bool(message.attachments or message.embeds)
    react_chance = 0.40 if has_media else 0.18
    if random.random() < react_chance:
        try:
            await message.add_reaction(random.choice(("✨", "💻", "🔥", "👀", "😂", "💀", "💙")))
        except discord.HTTPException:
            pass

    history = CHANNEL_HISTORIES.setdefault(message.channel.id, deque(maxlen=15))
    msg_summary = message.content.strip() or ("[sent an image/meme]" if has_media else "")
    history.append(f"{message.author.display_name}: {msg_summary}")

    mentioned = client.user is not None and client.user in message.mentions
    replied_to_bot = (
        message.reference is not None
        and isinstance(message.reference.resolved, discord.Message)
        and client.user is not None
        and message.reference.resolved.author.id == client.user.id
    )
    called_by_name = bool(re.search(r"\b(ms\.?\s*arc|miss\s*arc|arc)\b", message.content, re.IGNORECASE))
    direct_call = mentioned or replied_to_bot or called_by_name
    spontaneous = (not direct_call) and (random.random() < (0.20 if has_media else 0.08))

    if not (direct_call or spontaneous):
        return

    if client.ai_client is None:
        return

    # Track rapid pings/calls from the same user (120s rolling window)
    annoyance_note = ""
    if direct_call:
        now = time.monotonic()
        pings = USER_PING_TIMESTAMPS.setdefault(message.author.id, deque(maxlen=10))
        pings.append(now)
        while pings and now - pings[0] > 120.0:
            pings.popleft()
        if len(pings) >= 3:
            annoyance_note = (
                f"\n[MOOD: {message.author.display_name} has called/pinged you {len(pings)} times in the last 2 minutes! "
                "Act playfully annoyed, tired, and sassy/flirty about being spammed.]"
            )

    channel_label = "#staff-chat (staff only)" if message.channel.id == STAFF_CHAT_CHANNEL_ID else "#general"
    prompt_text = (
        f"Channel: {channel_label}\n"
        "Recent chat:\n"
        + "\n".join(history)
        + annoyance_note
        + (
            f"\n\n{message.author.display_name} just posted a message/meme. Reply naturally as Ms. Arc."
            if direct_call
            else f"\n\nChime in briefly and naturally on {message.author.display_name}'s latest message/meme as Ms. Arc."
        )
    )

    image_parts = await extract_image_parts(message)
    contents: list | str = [prompt_text, *image_parts] if image_parts else prompt_text

    try:
        async with message.channel.typing():
            resp = await asyncio.to_thread(
                client.ai_client.models.generate_content,
                model=GEMINI_MODEL,
                contents=contents,
                config={"system_instruction": MS_ARC_SYSTEM_PROMPT},
            )
        raw_reply = (resp.text or "").strip()
        if not raw_reply:
            return

        gif_url = None
        gif_match = re.search(r"\[GIF:\s*([^\]]+)\]", raw_reply, re.IGNORECASE)
        if gif_match:
            gif_query = gif_match.group(1).strip()
            raw_reply = re.sub(r"\[GIF:\s*[^\]]+\]", "", raw_reply, flags=re.IGNORECASE).strip()
            now_gif = time.monotonic()
            if now_gif - LAST_GIF_TIME.get(message.channel.id, 0.0) >= 90.0 and random.random() < 0.35:
                gif_url = await fetch_tenor_gif(gif_query)
                if gif_url:
                    LAST_GIF_TIME[message.channel.id] = now_gif

        reply_text = raw_reply[:1800]
        if gif_url:
            reply_text = f"{reply_text}\n{gif_url}".strip()

        if reply_text:
            history.append(f"Ms. Arc: {raw_reply[:200]}")
            await message.reply(reply_text, mention_author=direct_call)
    except Exception as exc:
        logger.warning("AI chat error: %s", exc)


async def ensure_panel(
    channel: discord.TextChannel | None,
    bot_user: discord.ClientUser,
    title: str,
    embed: discord.Embed,
    view: discord.ui.View,
    reactions: tuple[str, ...] = (),
) -> None:
    if channel is None:
        return
    async for msg in channel.history(limit=20):
        if msg.author.id == bot_user.id and msg.embeds and msg.embeds[0].title == title:
            return
    sent = await channel.send(embed=embed, view=view)
    for emoji in reactions:
        try:
            await sent.add_reaction(emoji)
        except discord.HTTPException:
            pass
    print(f"Posted panel '{title}' in #{channel.name}")


async def ensure_all_panels(guild: discord.Guild, bot_user: discord.ClientUser | None) -> None:
    if bot_user is None:
        return
    await ensure_panel(
        discord.utils.get(guild.text_channels, name="rules-and-info"),
        bot_user,
        RULES_PANEL_TITLE,
        discord.Embed(
            title=RULES_PANEL_TITLE,
            description=(
                "Welcome to **ZYRON**! Please read and follow these rules:\n\n"
                "**1. Be Respectful** — No hate speech, harassment, or toxic behavior.\n"
                "**2. Keep Chats Clean** — No spam, NSFW, or unapproved self-promotion.\n"
                "**3. Use the Right Channels** — Keep squad chats, counting, and bot commands in their places.\n"
                "**4. Listen to Staff** — Respect `@Admin`, `@Moderator`, and `@Team Leader` decisions.\n\n"
                "React with **✅** below or click **I Accept the Rules** to unlock `#get-started` onboarding!"
            ),
            color=discord.Color.gold(),
        ),
        RulesAcceptView(),
        reactions=("✅",),
    )
    await ensure_panel(
        discord.utils.get(guild.text_channels, name="get-started"),
        bot_user,
        GET_STARTED_TITLE,
        discord.Embed(
            title=GET_STARTED_TITLE,
            description=(
                "Hey! I'm **Ms. Arc** ✨\n\n"
                "1. Make sure you've accepted the rules in `#rules-and-info` (✅).\n"
                "2. Click **Start Onboarding** below to answer a few quick questions, pick your channels & color, "
                "and unlock **ZYRON**! *(Everything stays private until you finish.)*"
            ),
            color=discord.Color.teal(),
        ),
        GetStartedView(),
    )
    await ensure_panel(
        discord.utils.get(guild.text_channels, name="get-roles"),
        bot_user,
        ROLES_PANEL_TITLE,
        discord.Embed(
            title=ROLES_PANEL_TITLE,
            description="Already onboarded and want to join or switch a **ZYRON** team? Pick one below!",
            color=discord.Color.blurple(),
        ),
        SquadSelectView(),
    )
    await ensure_panel(
        discord.utils.get(guild.text_channels, name="tickets"),
        bot_user,
        TICKET_PANEL_TITLE,
        discord.Embed(
            title=TICKET_PANEL_TITLE,
            description="Need help from staff? Click **Create Ticket** to open a private channel.",
            color=discord.Color.orange(),
        ),
        TicketCreateView(),
    )
    await ensure_panel(
        find_channel_by_suffix(guild, "pf-color"),
        bot_user,
        COLOR_PANEL_TITLE,
        discord.Embed(
            title=COLOR_PANEL_TITLE,
            description="Pick a color role below to customize your name color in **ZYRON**.",
            color=discord.Color.magenta(),
        ),
        ColorSelectView(),
    )
    extra_ch = find_channel_by_suffix(guild, "extra-roles")
    if extra_ch is None:
        pers_cat = discord.utils.find(lambda c: "PERSONALIZATION" in c.name.upper(), guild.categories)
        if pers_cat is not None:
            pf_ch = find_channel_by_suffix(guild, "pf-color")
            overwrites = pf_ch.overwrites if pf_ch is not None else pers_cat.overwrites
            try:
                extra_ch = await guild.create_text_channel(
                    "✨・extra-roles",
                    category=pers_cat,
                    overwrites=overwrites,
                    topic="Pick optional roles: Fun & Games, Music & Stream, Announcement Pings & Track.",
                    reason="Create extra-roles customization channel",
                )
            except discord.HTTPException as exc:
                logger.warning("Could not create #✨・extra-roles: %s", exc)
    await ensure_panel(
        extra_ch,
        bot_user,
        EXTRA_ROLES_PANEL_TITLE,
        discord.Embed(
            title=EXTRA_ROLES_PANEL_TITLE,
            description=(
                "Customize your **ZYRON** experience here!\n\n"
                "• **Fun & Games** — Unlock OwO, Counting, Tree, Mudae & more\n"
                "• **Music & Stream** — Unlock Music Along & Watch Together\n"
                "• **Announcement Pings** — Get pinged for events & hackathons\n"
                "• **Track** — Switch between **Tech** and **Non-Tech**"
            ),
            color=discord.Color.teal(),
        ),
        ExtraRolesView(),
    )


async def ensure_bot_tags(guild: discord.Guild, bot_user: discord.ClientUser | None) -> None:
    if bot_user is None:
        return
    bot_role = discord.utils.get(guild.roles, name="Bot")
    if bot_role is None:
        return
    for m in guild.members:
        if not m.bot:
            continue
        if m.id == bot_user.id:
            if bot_role in m.roles:
                await m.remove_roles(bot_role, reason="Exclude Ms. Arc from Bot tag")
        elif bot_role not in m.roles:
            await m.add_roles(bot_role, reason="Auto-tag bot (excluding Ms. Arc)")


async def handle_request_decision(interaction: discord.Interaction, custom_id: str) -> None:
    if not interaction.guild or not isinstance(interaction.user, discord.Member):
        return
    parts = custom_id.split(":")
    if len(parts) != 4:
        return
    _, action, target_id_raw, slug = parts
    if not target_id_raw.isdigit() or slug not in SQUAD_BY_SLUG:
        return

    guild = interaction.guild
    reviewer = interaction.user
    squad_name, _ = SQUAD_BY_SLUG[slug]
    squad_role = discord.utils.get(guild.roles, name=squad_name)
    if squad_role is None:
        await interaction.response.send_message(f"Role **{squad_name}** not found.", ephemeral=True)
        return
    if not can_review(reviewer, squad_role):
        await interaction.response.send_message(
            f"Only an **@Admin** or a **@Team Leader** of **{squad_name}** can review this.",
            ephemeral=True,
        )
        return

    await interaction.response.defer(ephemeral=True)
    target_id = int(target_id_raw)
    try:
        target_member = guild.get_member(target_id) or await guild.fetch_member(target_id)
    except discord.NotFound:
        target_member = None

    embed = interaction.message.embeds[0] if interaction.message and interaction.message.embeds else discord.Embed()
    general_ch = discord.utils.get(guild.text_channels, name="general")

    if target_member is None:
        embed.color = discord.Color.dark_grey()
        if embed.fields:
            embed.set_field_at(len(embed.fields) - 1, name="Status", value="Cancelled (member left)", inline=False)
        if interaction.message:
            await interaction.message.edit(embed=embed, view=build_request_buttons(target_id, slug, disabled=True))
        await interaction.followup.send("Member left the server.", ephemeral=True)
        return

    if action == "approve":
        old_squads = [r for r in target_member.roles if r.name in SQUAD_NAMES and r.id != squad_role.id]
        if old_squads:
            await target_member.remove_roles(*old_squads, reason=f"Switched team to {squad_name}")
        await target_member.add_roles(squad_role, reason=f"Approved by {reviewer}")
        embed.color = discord.Color.green()
        status_text = f"Approved by {reviewer.mention}"
        notify_text = f"🎉 {target_member.mention}, you've been accepted into **{squad_name}**! Welcome to the squad ✨"
    else:
        embed.color = discord.Color.red()
        status_text = f"Denied by {reviewer.mention}"
        notify_text = f"Hey {target_member.mention}, your application for **{squad_name}** wasn't approved this time — feel free to chill or apply later!"

    if embed.fields:
        embed.set_field_at(len(embed.fields) - 1, name="Status", value=status_text, inline=False)
    if interaction.message:
        await interaction.message.edit(embed=embed, view=build_request_buttons(target_id, slug, disabled=True))

    pending = load_json(PENDING_FILE, {})
    if str(target_id) in pending and interaction.message and pending[str(target_id)].get("message_id") == interaction.message.id:
        del pending[str(target_id)]
        save_json(PENDING_FILE, pending)

    if general_ch:
        await general_ch.send(notify_text)
    await interaction.followup.send(f"Request {action}d for {target_member.mention}.", ephemeral=True)


def register_commands(client: MsArcClient) -> None:
    @client.tree.command(name="post-panels", description="Post any missing Ms. Arc panels.")
    @app_commands.checks.has_permissions(administrator=True)
    async def post_panels(interaction: discord.Interaction) -> None:
        if interaction.guild:
            await ensure_all_panels(interaction.guild, client.user)
            await interaction.response.send_message("Checked and posted any missing panels.", ephemeral=True)

    @client.tree.command(name="remind-event", description="Send an event/hackathon reminder to #announcements.")
    @app_commands.describe(title="Event or hackathon title", details="Date, time, and details", ping_everyone="Ping @everyone instead of @Announcement Pings")
    async def remind_event(
        interaction: discord.Interaction,
        title: str,
        details: str,
        ping_everyone: bool = False,
    ) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return
        if not (interaction.user.guild_permissions.administrator or any(r.name in ("Admin", "Moderator", "Team Leader") for r in interaction.user.roles)):
            await interaction.response.send_message("Only Staff or Team Leaders can post event reminders.", ephemeral=True)
            return
        ann_ch = discord.utils.get(interaction.guild.text_channels, name="announcements")
        if ann_ch is None:
            await interaction.response.send_message("`#announcements` channel not found.", ephemeral=True)
            return
        ping_role = discord.utils.get(interaction.guild.roles, name="Announcement Pings")
        ping_str = "@everyone" if ping_everyone else (ping_role.mention if ping_role else "")
        embed = discord.Embed(
            title=f"📢 Reminder: {title}",
            description=details,
            color=discord.Color.gold(),
        )
        embed.set_footer(text=f"Posted by {interaction.user.display_name} via Ms. Arc")
        await ann_ch.send(content=ping_str, embed=embed)
        await interaction.response.send_message(f"Reminder posted in {ann_ch.mention}!", ephemeral=True)

    @client.tree.command(name="rank", description="Check your or another member's ZYRON level & activity.")
    @app_commands.describe(member="Member to check (defaults to you)")
    async def rank(interaction: discord.Interaction, member: discord.Member | None = None) -> None:
        target = member or interaction.user
        levels = load_json(LEVELS_FILE, {})
        entry = levels.get(str(target.id), {"xp": 0, "level": 0, "messages": 0, "voice_mins": 0, "reactions": 0})
        lvl = entry["level"]
        xp = entry["xp"]
        needed = xp_for_next_level(lvl)
        filled = int(round((xp / needed) * 10)) if needed else 0
        bar = "🟦" * filled + "⬜" * (10 - filled)

        embed = discord.Embed(title=f"🏆 {target.display_name}'s Rank", color=discord.Color.gold())
        embed.set_thumbnail(url=target.display_avatar.url)
        embed.add_field(name="Level", value=f"**{lvl}**", inline=True)
        embed.add_field(name="XP", value=f"**{xp} / {needed}**", inline=True)
        embed.add_field(name="Progress", value=bar, inline=False)
        embed.add_field(
            name="Activity",
            value=f"💬 {entry['messages']} msgs • 🎙️ {entry['voice_mins']} VC mins • ✨ {entry['reactions']} reactions",
            inline=False,
        )
        await interaction.response.send_message(embed=embed)

    @client.tree.command(name="leaderboard", description="Show the top 10 most active members in ZYRON.")
    async def leaderboard(interaction: discord.Interaction) -> None:
        if not interaction.guild:
            return
        levels = load_json(LEVELS_FILE, {})
        ranked = sorted(levels.items(), key=lambda kv: (kv[1].get("level", 0), kv[1].get("xp", 0)), reverse=True)[:10]
        if not ranked:
            await interaction.response.send_message("No XP recorded yet — start chatting or hopping in VC!", ephemeral=True)
            return
        lines = []
        for idx, (uid, data) in enumerate(ranked, start=1):
            lines.append(f"**{idx}.** <@{uid}> — **Lvl {data.get('level', 0)}** ({data.get('xp', 0)} XP • 🎙️ {data.get('voice_mins', 0)}m)")
        embed = discord.Embed(title="🏆 ZYRON Activity Leaderboard", description="\n".join(lines), color=discord.Color.gold())
        await interaction.response.send_message(embed=embed)

    @client.tree.command(name="server-avatar", description="Fetch and display the server's avatar/icon in chat.")
    async def server_avatar(interaction: discord.Interaction) -> None:
        if not interaction.guild:
            return
        icon = interaction.guild.icon
        if icon is None:
            await interaction.response.send_message("This server doesn't have an avatar/icon set yet!", ephemeral=True)
            return
        links = [
            f"[PNG]({icon.with_format('png').with_size(1024).url})",
            f"[JPG]({icon.with_format('jpg').with_size(1024).url})",
            f"[WEBP]({icon.with_format('webp').with_size(1024).url})",
        ]
        if icon.is_animated():
            links.append(f"[GIF]({icon.with_format('gif').with_size(1024).url})")
        embed = discord.Embed(
            title=f"🖼️ {interaction.guild.name} — Server Avatar",
            description=" • ".join(links),
            color=discord.Color.blurple(),
        )
        embed.set_image(url=icon.with_size(1024).url)
        embed.set_footer(text=f"Requested by {interaction.user.display_name}")
        await interaction.response.send_message(embed=embed)

    @client.tree.command(name="introduce", description="Post or link introduction card(s) in #introduction for manual onboarding.")
    @app_commands.describe(
        username="Applicant name, Discord username, email, or 'all' for everyone not yet introduced",
        member="Optional joined Discord member to bind to this onboarding application",
    )
    async def introduce(
        interaction: discord.Interaction,
        username: str | None = None,
        member: discord.Member | None = None,
    ) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return
        if not (
            interaction.user.guild_permissions.administrator
            or any(r.name in ("Admin", "Moderator", "Team Leader") for r in interaction.user.roles)
        ):
            await interaction.response.send_message("Only Staff or Team Leaders can run `/introduce`.", ephemeral=True)
            return

        guild = interaction.guild
        intro_ch = find_channel_by_suffix(guild, "introduction")
        if intro_ch is None:
            await interaction.response.send_message("`#introduction` channel not found.", ephemeral=True)
            return

        await interaction.response.defer(ephemeral=True)
        apps = await _collect_manual_applications(guild)
        if not apps:
            await interaction.followup.send("No manual onboarding applications found yet.", ephemeral=True)
            return

        existing_msgs: dict[str, discord.Message] = {}
        async for msg in intro_ch.history(limit=150):
            if msg.embeds:
                title = (msg.embeds[0].title or "").strip().lower()
                if title.startswith("👋 meet "):
                    key = title.removeprefix("👋 meet ").strip()
                    if key not in existing_msgs:
                        existing_msgs[key] = msg

        query = (username or "").strip()
        is_mass = (not query or query.lower() in {"all", "masses", "everyone", "*"}) and member is None
        clean_q = re.sub(r"^<@!?(\d+)>$", r"\1", query).lstrip("@").lower()

        if member is not None and not query:
            await interaction.followup.send("Please also provide `username` (applicant name or email) to bind to that member.", ephemeral=True)
            return

        targets: list[dict] = []
        if is_mass:
            for app in apps:
                name_key = str(app.get("name", "")).strip().lower()
                if not app.get("introduced") and name_key and name_key not in existing_msgs:
                    targets.append(app)
        else:
            q_member = guild.get_member(int(clean_q)) if clean_q.isdigit() else None
            for app in reversed(apps):
                app_name = str(app.get("name", "")).strip().lower()
                app_disc = str(app.get("discord", "")).strip().lstrip("@").lower()
                app_email = str(app.get("email", "")).strip().lower()
                matched_q_member = bool(
                    q_member
                    and app_disc != "not provided"
                    and app_disc in {q_member.name.lower(), q_member.display_name.lower(), str(q_member.id)}
                )
                if (
                    matched_q_member
                    or (clean_q and clean_q == app_disc)
                    or (clean_q and clean_q == app_email)
                    or (clean_q and clean_q in app_name)
                ):
                    targets.append(app)
                    break

        if not targets:
            msg = (
                "Everyone in the manual onboarding queue has already been introduced!"
                if is_mass
                else f"No manual onboarding application matched `{query}`."
            )
            await interaction.followup.send(msg, ephemeral=True)
            return

        posted_names: list[str] = []
        updated_names: list[str] = []
        bound_roles_note = ""
        for app in targets:
            if member is not None:
                app["discord"] = f"@{member.name}"
                app["discord_id"] = member.id
                roles_to_add: list[discord.Role] = []
                base_r = discord.utils.get(guild.roles, name=BASE_ROLE[0])
                if base_r and base_r not in member.roles:
                    roles_to_add.append(base_r)
                track_name = str(app.get("track", "")).strip()
                if track_name in TRACK_NAMES:
                    track_r = discord.utils.get(guild.roles, name=track_name)
                    if track_r and track_r not in member.roles:
                        roles_to_add.append(track_r)
                if roles_to_add:
                    try:
                        await member.add_roles(*roles_to_add, reason="Bound manual onboarding via /introduce")
                        bound_roles_note = f" + assigned {', '.join(r.name for r in roles_to_add)}"
                    except discord.HTTPException:
                        pass

            embed = _build_manual_intro_embed(guild, app, member_override=member)
            name_key = str(app.get("name", "")).strip().lower()
            existing_msg = existing_msgs.get(name_key)
            try:
                if member is not None and existing_msg and existing_msg.author.id == client.user.id:
                    await existing_msg.edit(embed=embed)
                    app["introduced"] = True
                    updated_names.append(str(app.get("name", "Unknown")))
                else:
                    await intro_ch.send(embed=embed)
                    app["introduced"] = True
                    posted_names.append(str(app.get("name", "Unknown")))
            except discord.HTTPException as exc:
                logger.warning("Failed to post/update manual intro for %s: %s", app.get("name"), exc)

        save_json(MANUAL_APPS_FILE, apps[-200:])
        parts: list[str] = []
        if posted_names:
            summary = ", ".join(f"**{n}**" for n in posted_names[:15])
            if len(posted_names) > 15:
                summary += f" (+{len(posted_names) - 15} more)"
            parts.append(f"Posted {len(posted_names)} introduction(s) in {intro_ch.mention}: {summary}")
        if updated_names:
            parts.append(f"Linked {member.mention} & updated introduction in {intro_ch.mention} for **{updated_names[0]}**{bound_roles_note}.")
        elif member is not None and posted_names:
            parts.append(f"Bound {member.mention}{bound_roles_note}.")
        await interaction.followup.send("\n".join(parts) or "Done.", ephemeral=True)


def _parse_manual_embed_to_record(embed: discord.Embed) -> dict | None:
    title = (embed.title or "").strip()
    if not title.startswith("📝 Manual Onboarding — "):
        return None
    name = title.removeprefix("📝 Manual Onboarding — ").strip()
    desc = embed.description or ""
    discord_val = "Not provided"
    note_val = ""
    for line in desc.splitlines():
        if line.startswith("**Discord:**"):
            discord_val = line.removeprefix("**Discord:**").strip()
        elif line.startswith("**Note:**"):
            note_val = line.removeprefix("**Note:**").strip()

    fields = {f.name: f.value for f in embed.fields}
    basic = fields.get("Basic Info", "")
    parts = [p.strip() for p in basic.split("•")]
    age = parts[1].removeprefix("Age").strip() if len(parts) > 1 else "?"
    city = parts[2] if len(parts) > 2 else "?"

    contact = fields.get("Contact", "")
    email = ""
    for line in contact.splitlines():
        if "📧" in line:
            email = line.replace("📧", "").strip()

    track_squad = fields.get("Track & Squad", "")
    track = "Not specified"
    for line in track_squad.splitlines():
        if "🎯" in line:
            track = line.replace("🎯", "").strip()

    acad = fields.get("Academics", "")
    college, course, stream = "?", "?", "?"
    if "—" in acad:
        left, right = acad.split("—", 1)
        college = left.strip()
        if "(" in right and right.endswith(")"):
            c_part, s_part = right.rsplit("(", 1)
            course = c_part.strip()
            stream = s_part[:-1].strip()
        else:
            course = right.strip()

    return {
        "name": name,
        "discord": discord_val,
        "note": note_val,
        "age": age,
        "city": city,
        "email": email,
        "track": track,
        "college": college,
        "course": course,
        "stream": stream,
        "hobbies": fields.get("Hobbies", "—"),
        "introduced": False,
    }


async def _collect_manual_applications(guild: discord.Guild) -> list[dict]:
    apps = load_json(MANUAL_APPS_FILE, [])
    if not isinstance(apps, list):
        apps = []
    seen_keys = {(str(a.get("name", "")).lower(), str(a.get("email", "")).lower()) for a in apps}

    requests_ch = discord.utils.get(guild.text_channels, name="squad-requests")
    if requests_ch is not None:
        parsed: list[dict] = []
        async for msg in requests_ch.history(limit=100):
            if msg.embeds:
                rec = _parse_manual_embed_to_record(msg.embeds[0])
                if rec:
                    key = (rec["name"].lower(), rec["email"].lower())
                    if key not in seen_keys:
                        seen_keys.add(key)
                        parsed.append(rec)
        apps.extend(reversed(parsed))
    return apps


def _build_manual_intro_embed(
    guild: discord.Guild,
    app: dict,
    member_override: discord.Member | None = None,
) -> discord.Embed:
    name = str(app.get("name", "New Member"))
    discord_raw = str(app.get("discord", "Not provided")).strip()
    matched_member = member_override
    if matched_member is None and app.get("discord_id"):
        try:
            matched_member = guild.get_member(int(app["discord_id"]))
        except (TypeError, ValueError):
            matched_member = None
    if matched_member is None and discord_raw and discord_raw != "Not provided":
        m_id = re.search(r"<@!?(\d+)>", discord_raw)
        if m_id:
            matched_member = guild.get_member(int(m_id.group(1)))
        else:
            clean_handle = discord_raw.lstrip("@").lower()
            matched_member = discord.utils.find(
                lambda m: not m.bot and (m.name.lower() == clean_handle or m.display_name.lower() == clean_handle),
                guild.members,
            )

    embed = discord.Embed(
        title=f"👋 Meet {name}",
        description=str(app.get("note", ""))[:400],
        color=discord.Color.blurple(),
    )
    if matched_member:
        embed.set_thumbnail(url=matched_member.display_avatar.url)
    embed.add_field(
        name="Member",
        value=matched_member.mention if matched_member else (discord_raw if discord_raw != "Not provided" else name),
        inline=True,
    )
    embed.add_field(name="Age / City", value=f"{app.get('age', '?')} • {app.get('city', '?')}", inline=True)
    embed.add_field(name="Track", value=str(app.get("track", "Not specified")), inline=True)
    embed.add_field(
        name="Academics",
        value=f"{app.get('college', '?')} — {app.get('course', '?')} ({app.get('stream', '?')})",
        inline=False,
    )
    embed.add_field(name="Hobbies", value=str(app.get("hobbies", "—"))[:250], inline=False)
    embed.set_footer(text="Introduced via ZYRON Manual Onboarding")
    return embed


def main() -> None:
    load_dotenv_file()
    token = os.getenv("DISCORD_BOT_TOKEN")
    if not token:
        print("Error: DISCORD_BOT_TOKEN not set in .env or environment.", file=sys.stderr)
        sys.exit(1)

    intents = discord.Intents.default()
    intents.members = True
    intents.message_content = True
    client = MsArcClient(intents=intents)
    register_commands(client)
    try:
        client.run(token)
    except discord.PrivilegedIntentsRequired:
        print(
            "Warning: Privileged Intents (Members / Message Content) are not enabled in Discord Developer Portal; "
            "starting Ms. Arc with default intents.",
            file=sys.stderr,
        )
        fallback = MsArcClient(intents=discord.Intents.default())
        register_commands(fallback)
        fallback.run(token)


if __name__ == "__main__":
    main()
