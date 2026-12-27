"""Idempotent setup script to build and update the ZYRON Discord server structure."""

import argparse
import asyncio
import os
import sys

import discord

from zyron_config import (
    BASE_ROLE,
    COLOR_ROLES,
    OPT_IN_ROLES,
    REMOVED_SQUADS,
    SQUADS,
    load_dotenv_file,
)

STAFF_ROLES = [
    ("Admin", discord.Permissions(administrator=True), discord.Color.red()),
    (
        "Moderator",
        discord.Permissions(
            manage_messages=True,
            kick_members=True,
            ban_members=True,
            moderate_members=True,
            manage_threads=True,
            view_audit_log=True,
        ),
        discord.Color.orange(),
    ),
    (
        "Team Leader",
        discord.Permissions(manage_messages=True, manage_threads=True, mute_members=True),
        discord.Color.gold(),
    ),
]

PERSONALIZATION_CHANNELS = [
    ("🧾・introduction", "Introduce yourself to the ZYRON community!", False),
    ("🎨・pf-color", "Pick your name color using BABU below.", True),
    ("🏆・level", "Level-up announcements and rank checks.", False),
]

FUN_GAME_CHANNELS = [
    ("👾・owo", "OwO bot commands and grinding."),
    ("🔢・counting", "Count up together — don't break the streak!"),
    ("🌳・water-the-tree", "Water the community tree."),
    ("🧞・guess-the-character", "Guess the character games."),
    ("📻・transmitter", "Transmitter bot channel."),
    ("👼・mudae", "Mudae character rolls and claims."),
    ("🐱・cat", "Cat bot channel."),
]

MUSIC_STREAM_CHANNELS = [
    ("🎵・music-along", "Music bot queue and song requests."),
    ("▶️・watch-together", "Start Watch Together sessions and share links."),
]


async def get_or_create_role(
    guild: discord.Guild,
    name: str,
    permissions: discord.Permissions | None = None,
    color: discord.Color = discord.Color.default(),
    mentionable: bool = True,
    hoist: bool = False,
) -> discord.Role:
    """Return an existing role by name or create it."""
    existing = discord.utils.get(guild.roles, name=name)
    if existing:
        print(f"  [skip] Role already exists: {name}")
        return existing

    kwargs = {"name": name, "color": color, "mentionable": mentionable, "hoist": hoist}
    if permissions is not None:
        kwargs["permissions"] = permissions
    role = await guild.create_role(**kwargs)
    print(f"  [create] Role: {name}")
    return role


async def get_or_create_category(
    guild: discord.Guild,
    name: str,
    overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite] | None = None,
) -> discord.CategoryChannel:
    """Return an existing category by name or create it."""
    existing = discord.utils.get(guild.categories, name=name)
    if existing:
        print(f"  [skip] Category already exists: {name}")
        return existing

    cat = await guild.create_category(name=name, overwrites=overwrites or {})
    print(f"  [create] Category: {name}")
    return cat


async def get_or_create_text_channel(
    guild: discord.Guild,
    category: discord.CategoryChannel,
    name: str,
    overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite] | None = None,
    topic: str | None = None,
) -> discord.TextChannel:
    """Return an existing text channel in the category or create it."""
    existing = discord.utils.get(category.text_channels, name=name)
    if existing:
        print(f"  [skip] Text channel already exists: #{name}")
        return existing

    channel = await guild.create_text_channel(
        name=name,
        category=category,
        overwrites=overwrites or {},
        topic=topic,
    )
    print(f"  [create] Text channel: #{name}")
    return channel


async def get_or_create_voice_channel(
    guild: discord.Guild,
    category: discord.CategoryChannel,
    name: str,
    overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite] | None = None,
) -> discord.VoiceChannel:
    """Return an existing voice channel in the category or create it."""
    existing = discord.utils.get(category.voice_channels, name=name)
    if existing:
        print(f"  [skip] Voice channel already exists: {name}")
        return existing

    channel = await guild.create_voice_channel(
        name=name,
        category=category,
        overwrites=overwrites or {},
    )
    print(f"  [create] Voice channel: {name}")
    return channel


async def cleanup_default_channels(guild: discord.Guild) -> None:
    """Remove leftover default 'Text Channels' and 'Voice Channels' categories if present."""
    print("\n--- Cleaning Up Default Channels ---")
    for default_cat_name in ("Text Channels", "Voice Channels"):
        cat = discord.utils.get(guild.categories, name=default_cat_name)
        if not cat:
            continue
        for ch in list(cat.channels):
            await ch.delete(reason="Removed duplicate default channel during ZYRON setup")
            print(f"  [delete] Default channel: {ch.name}")
        await cat.delete(reason="Removed duplicate default category during ZYRON setup")
        print(f"  [delete] Default category: {cat.name}")


async def cleanup_removed_squads(guild: discord.Guild) -> None:
    """Delete channels and roles belonging to retired squads."""
    print("\n--- Removing Retired Squads ---")
    for squad_name, slug in REMOVED_SQUADS:
        for ch in list(guild.text_channels):
            if ch.name == slug:
                await ch.delete(reason=f"Retired squad {squad_name}")
                print(f"  [delete] Text channel: #{ch.name}")
        for vc in list(guild.voice_channels):
            if vc.name == f"{squad_name} VC":
                await vc.delete(reason=f"Retired squad {squad_name}")
                print(f"  [delete] Voice channel: {vc.name}")
        role = discord.utils.get(guild.roles, name=squad_name)
        if role:
            await role.delete(reason=f"Retired squad {squad_name}")
            print(f"  [delete] Role: {role.name}")


def build_opt_in_overwrites(
    everyone: discord.Role,
    opt_in_role: discord.Role,
    roles: dict[str, discord.Role],
    read_only: bool = False,
) -> dict[discord.Role, discord.PermissionOverwrite]:
    """Return permission overwrites for an opt-in channel or category."""
    return {
        everyone: discord.PermissionOverwrite(view_channel=False),
        opt_in_role: discord.PermissionOverwrite(
            view_channel=True,
            send_messages=not read_only,
            connect=True,
            speak=True,
        ),
        roles["Admin"]: discord.PermissionOverwrite(view_channel=True, send_messages=True, connect=True, speak=True),
        roles["Moderator"]: discord.PermissionOverwrite(view_channel=True, send_messages=True, connect=True, speak=True),
    }


async def setup_server(guild: discord.Guild, private_squads: bool, keep_defaults: bool) -> None:
    """Create roles, categories, channels, and permissions for ZYRON."""
    print(f"\nSetting up ZYRON structure in: {guild.name} ({guild.id})")
    print(f"Squad visibility mode: {'PRIVATE (role-locked)' if private_squads else 'PUBLIC (open read)'}\n")

    everyone = guild.default_role

    # 1. Roles
    print("--- Creating Roles ---")
    roles: dict[str, discord.Role] = {}
    for name, perms, color in STAFF_ROLES:
        roles[name] = await get_or_create_role(guild, name, permissions=perms, color=color)

    for squad_name, _, color in SQUADS:
        roles[squad_name] = await get_or_create_role(guild, squad_name, color=color)

    for opt_name, _, _, _, color in OPT_IN_ROLES:
        roles[opt_name] = await get_or_create_role(guild, opt_name, color=color, mentionable=False)

    for color_name, _, _, color in COLOR_ROLES:
        roles[color_name] = await get_or_create_role(guild, color_name, color=color, mentionable=False)

    roles[BASE_ROLE[0]] = await get_or_create_role(guild, BASE_ROLE[0], color=BASE_ROLE[1], mentionable=False)
    roles["Bot"] = await get_or_create_role(
        guild,
        "Bot",
        color=discord.Color.dark_teal(),
        mentionable=False,
        hoist=True,
    )

    read_only_overwrites = {
        everyone: discord.PermissionOverwrite(view_channel=True, send_messages=False, add_reactions=True),
        roles["Admin"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
        roles["Moderator"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
    }

    # 2. INFO & HUB
    print("\n--- Creating INFO & HUB ---")
    info_cat = await get_or_create_category(guild, "📢 INFO & HUB")
    await get_or_create_text_channel(
        guild,
        info_cat,
        "get-started",
        overwrites=read_only_overwrites,
        topic="Start here! Pick the channels and notifications you want.",
    )
    rules_ch = await get_or_create_text_channel(
        guild,
        info_cat,
        "rules-and-info",
        overwrites=read_only_overwrites,
        topic="ZYRON community rules and how to join a squad.",
    )
    await get_or_create_text_channel(
        guild,
        info_cat,
        "announcements",
        overwrites=read_only_overwrites,
        topic="Official ZYRON announcements.",
    )
    await get_or_create_text_channel(
        guild,
        info_cat,
        "upcoming-events",
        topic="Upcoming ZYRON events, scrims, and community sessions.",
    )
    await get_or_create_text_channel(
        guild,
        info_cat,
        "get-roles",
        overwrites=read_only_overwrites,
        topic="Pick your squad here (managed by BABU).",
    )
    await get_or_create_text_channel(
        guild,
        info_cat,
        "arrival-and-departure",
        overwrites=read_only_overwrites,
        topic="Welcome new members and bid farewell to those leaving.",
    )

    # 3. SUPPORT & FEEDBACK
    print("\n--- Creating SUPPORT & FEEDBACK ---")
    support_cat = await get_or_create_category(guild, "📬 SUPPORT & FEEDBACK")
    await get_or_create_text_channel(
        guild,
        support_cat,
        "suggestions",
        topic="Share ideas for ZYRON! BABU adds voting reactions automatically.",
    )
    await get_or_create_text_channel(
        guild,
        support_cat,
        "tickets",
        overwrites=read_only_overwrites,
        topic="Need help from staff? Open a private ticket below.",
    )

    # 4. COMMUNITY LOUNGE
    print("\n--- Creating COMMUNITY LOUNGE ---")
    lounge_cat = await get_or_create_category(guild, "💬 COMMUNITY LOUNGE")
    await get_or_create_text_channel(guild, lounge_cat, "general", topic="General ZYRON community chat.")
    await get_or_create_text_channel(guild, lounge_cat, "media-and-clips", topic="Photos, clips, and highlights.")
    await get_or_create_text_channel(guild, lounge_cat, "bot-commands", topic="Run bot commands here.")
    await get_or_create_voice_channel(guild, lounge_cat, "🔊 Lounge VC")

    # 5. SQUADS & TEAMS (Text) + SQUAD VOICE
    print("\n--- Creating SQUADS & TEAMS ---")
    squad_text_cat = await get_or_create_category(guild, "🛡️ SQUADS & TEAMS")
    squad_voice_cat = await get_or_create_category(guild, "🔊 SQUAD VOICE")

    for squad_name, slug, _ in SQUADS:
        squad_role = roles[squad_name]
        if private_squads:
            overwrites = build_opt_in_overwrites(everyone, squad_role, roles)
        else:
            overwrites = {
                everyone: discord.PermissionOverwrite(view_channel=True, send_messages=True, connect=True, speak=True),
                roles["Team Leader"]: discord.PermissionOverwrite(manage_messages=True),
            }

        await get_or_create_text_channel(
            guild,
            squad_text_cat,
            slug,
            overwrites=overwrites,
            topic=f"Dedicated channel for {squad_name}.",
        )
        await get_or_create_voice_channel(
            guild,
            squad_voice_cat,
            f"{squad_name} VC",
            overwrites=overwrites,
        )

    # 6. PERSONALIZATION
    print("\n--- Creating PERSONALIZATION ---")
    pers_role = roles["Personalization"]
    pers_overwrites = build_opt_in_overwrites(everyone, pers_role, roles)
    pers_ro_overwrites = build_opt_in_overwrites(everyone, pers_role, roles, read_only=True)
    pers_cat = await get_or_create_category(guild, "🎨 PERSONALIZATION", overwrites=pers_overwrites)
    for ch_name, topic, is_ro in PERSONALIZATION_CHANNELS:
        await get_or_create_text_channel(
            guild,
            pers_cat,
            ch_name,
            overwrites=pers_ro_overwrites if is_ro else pers_overwrites,
            topic=topic,
        )

    # 7. FUN & GAMES
    print("\n--- Creating FUN & GAMES ---")
    fun_role = roles["Fun & Games"]
    fun_overwrites = build_opt_in_overwrites(everyone, fun_role, roles)
    fun_cat = await get_or_create_category(guild, "🎮 FUN & GAMES", overwrites=fun_overwrites)
    for ch_name, topic in FUN_GAME_CHANNELS:
        await get_or_create_text_channel(guild, fun_cat, ch_name, overwrites=fun_overwrites, topic=topic)

    # 8. MUSIC & STREAM
    print("\n--- Creating MUSIC & STREAM ---")
    music_role = roles["Music & Stream"]
    music_overwrites = build_opt_in_overwrites(everyone, music_role, roles)
    music_cat = await get_or_create_category(guild, "🎵 MUSIC & STREAM", overwrites=music_overwrites)
    for ch_name, topic in MUSIC_STREAM_CHANNELS:
        await get_or_create_text_channel(guild, music_cat, ch_name, overwrites=music_overwrites, topic=topic)
    await get_or_create_voice_channel(guild, music_cat, "🔊 Music VC", overwrites=music_overwrites)
    await get_or_create_voice_channel(guild, music_cat, "🔊 Watch Together VC", overwrites=music_overwrites)

    # 9. STAFF & LEADERS
    print("\n--- Creating STAFF & LEADERS ---")
    staff_overwrites = {
        everyone: discord.PermissionOverwrite(view_channel=False),
        roles["Admin"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
        roles["Moderator"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
        roles["Team Leader"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
    }
    staff_cat = await get_or_create_category(guild, "⚙️ STAFF & LEADERS", overwrites=staff_overwrites)
    await get_or_create_text_channel(guild, staff_cat, "staff-chat", overwrites=staff_overwrites)
    await get_or_create_text_channel(
        guild,
        staff_cat,
        "squad-requests",
        overwrites=staff_overwrites,
        topic="BABU squad join/switch approval queue.",
    )
    await get_or_create_text_channel(guild, staff_cat, "mod-logs", overwrites=staff_overwrites)

    # 10. Cleanup duplicate default channels & retired squads
    if not keep_defaults:
        await cleanup_default_channels(guild)
    await cleanup_removed_squads(guild)

    # 11. Starter Rules Message (only if channel is empty)
    history = [msg async for msg in rules_ch.history(limit=1)]
    if not history:
        await rules_ch.send(
            "**Welcome to ZYRON!**\n\n"
            "1. Be respectful to all members and squads.\n"
            "2. No spam, self-promotion, or NSFW content.\n"
            "3. Keep squad discussions in their respective channels.\n"
            "4. Check `#announcements` and `#upcoming-events` for updates.\n\n"
            "Head over to `#get-started` to pick your channels and `#get-roles` to request your squad!"
        )
        print("  [post] Sent starter rules message in #rules-and-info")

    print("\nDone! Your ZYRON Discord server is ready.")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Auto-setup the ZYRON Discord community server.")
    parser.add_argument(
        "--public-squads",
        action="store_true",
        help="Make squad channels readable/writable by everyone instead of role-locked.",
    )
    parser.add_argument(
        "--keep-defaults",
        action="store_true",
        help="Keep Discord's leftover default 'Text Channels' and 'Voice Channels' categories.",
    )
    return parser.parse_args()


def main() -> None:
    load_dotenv_file()
    args = parse_args()
    token = os.getenv("DISCORD_BOT_TOKEN") or input("Enter your Discord Bot Token: ").strip()
    guild_id_raw = os.getenv("DISCORD_GUILD_ID") or input("Enter your Discord Server (Guild) ID: ").strip()

    if not token or not guild_id_raw.isdigit():
        print("Error: Valid DISCORD_BOT_TOKEN and numeric DISCORD_GUILD_ID are required.", file=sys.stderr)
        sys.exit(1)

    guild_id = int(guild_id_raw)

    intents = discord.Intents.default()
    intents.guilds = True

    client = discord.Client(intents=intents)

    @client.event
    async def on_ready() -> None:
        print(f"Logged in as {client.user}")
        guild = client.get_guild(guild_id)
        if guild is None:
            print(
                f"Error: Bot is not in server {guild_id}. Make sure you invited it first.",
                file=sys.stderr,
            )
        else:
            await setup_server(
                guild,
                private_squads=not args.public_squads,
                keep_defaults=args.keep_defaults,
            )
        await client.close()

    asyncio.run(client.start(token))


if __name__ == "__main__":
    main()
