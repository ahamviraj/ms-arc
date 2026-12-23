"""Apply strict ZYRON onboarding permissions, compatible roles, and channel structure."""

import asyncio
import os
import sys

import discord

from ms_arc_config import (
    BASE_ROLE,
    COLOR_ROLES,
    DEADCHAT_ROLE,
    OPT_IN_ROLES,
    REMOVED_ROLES,
    SQUADS,
    TRACK_ROLES,
    load_dotenv_file,
)

STAFF_ROLES = [
    ("Admin", discord.Permissions(administrator=True), discord.Color.default()),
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
        discord.Color.default(),
    ),
    (
        "Team Leader",
        discord.Permissions(manage_messages=True, manage_threads=True, mute_members=True),
        discord.Color.default(),
    ),
]


async def get_or_create_role(
    guild: discord.Guild,
    name: str,
    permissions: discord.Permissions | None = None,
    color: discord.Color = discord.Color.default(),
    mentionable: bool = True,
    hoist: bool = False,
) -> discord.Role:
    """Return an existing role by name or create it, syncing its color."""
    existing = discord.utils.get(guild.roles, name=name)
    if existing:
        if existing.color != color:
            await existing.edit(color=color, reason="Sync role color")
            print(f"  [recolor] Role: {name} -> {color}")
        else:
            print(f"  [skip] Role exists: {name}")
        return existing

    kwargs = {"name": name, "color": color, "mentionable": mentionable, "hoist": hoist}
    if permissions is not None:
        kwargs["permissions"] = permissions
    role = await guild.create_role(**kwargs)
    print(f"  [create] Role: {name}")
    return role


async def ensure_category(
    guild: discord.Guild,
    name: str,
    overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite],
) -> discord.CategoryChannel:
    """Get or create a category and sync its overwrites."""
    cat = discord.utils.get(guild.categories, name=name)
    if cat:
        if cat.overwrites == overwrites:
            print(f"  [skip] Category perms ok: {name}")
            return cat
        await cat.edit(overwrites=overwrites)
        print(f"  [update] Category perms: {name}")
        return cat
    cat = await guild.create_category(name=name, overwrites=overwrites)
    print(f"  [create] Category: {name}")
    return cat


async def ensure_text_channel(
    guild: discord.Guild,
    category: discord.CategoryChannel,
    name: str,
    overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite],
    topic: str | None = None,
) -> discord.TextChannel:
    """Get or create a text channel and apply exact overwrites."""
    ch = discord.utils.get(category.text_channels, name=name)
    if ch:
        if ch.overwrites == overwrites and ch.topic == topic:
            print(f"  [skip] Text perms ok: #{name}")
            return ch
        try:
            await asyncio.wait_for(ch.edit(overwrites=overwrites, topic=topic), timeout=10.0)
            print(f"  [update] Text perms: #{name}")
            await asyncio.sleep(0.25)
        except asyncio.TimeoutError:
            print(f"  [timeout/skip] Rate-limited or blocked on #{name} (skipping)")
        except discord.HTTPException as exc:
            print(f"  [warn] Could not edit #{name}: {exc}")
        return ch
    ch = await guild.create_text_channel(name=name, category=category, overwrites=overwrites, topic=topic)
    print(f"  [create] Text channel: #{name}")
    return ch


async def ensure_voice_channel(
    guild: discord.Guild,
    category: discord.CategoryChannel,
    name: str,
    overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite],
) -> discord.VoiceChannel:
    """Get or create a voice channel and apply exact overwrites."""
    vc = discord.utils.get(category.voice_channels, name=name)
    if vc:
        if vc.overwrites == overwrites:
            print(f"  [skip] Voice perms ok: {name}")
            return vc
        try:
            await asyncio.wait_for(vc.edit(overwrites=overwrites), timeout=10.0)
            print(f"  [update] Voice perms: {name}")
            await asyncio.sleep(0.25)
        except asyncio.TimeoutError:
            print(f"  [timeout/skip] Rate-limited or blocked on {name} (skipping)")
        except discord.HTTPException as exc:
            print(f"  [warn] Could not edit {name}: {exc}")
        return vc
    vc = await guild.create_voice_channel(name=name, category=category, overwrites=overwrites)
    print(f"  [create] Voice channel: {name}")
    return vc


def make_hidden_base(
    everyone: discord.Role,
    roles: dict[str, discord.Role],
) -> dict[discord.Role, discord.PermissionOverwrite]:
    """Base overwrites: hidden from @everyone, visible to Admin & Moderator."""
    return {
        everyone: discord.PermissionOverwrite(view_channel=False),
        roles["Admin"]: discord.PermissionOverwrite(view_channel=True, send_messages=True, connect=True, speak=True),
        roles["Moderator"]: discord.PermissionOverwrite(view_channel=True, send_messages=True, connect=True, speak=True),
    }


def make_member_overwrites(
    everyone: discord.Role,
    roles: dict[str, discord.Role],
    member_can_send: bool = True,
) -> dict[discord.Role, discord.PermissionOverwrite]:
    """Hidden from unverified @everyone; visible to @Member and @Bot."""
    ovs = make_hidden_base(everyone, roles)
    ovs[roles["Member"]] = discord.PermissionOverwrite(
        view_channel=True,
        send_messages=member_can_send,
        send_messages_in_threads=member_can_send,
        create_public_threads=member_can_send,
        create_private_threads=member_can_send,
        add_reactions=True,
        connect=True,
        speak=True,
    )
    ovs[roles["Bot"]] = discord.PermissionOverwrite(
        view_channel=True,
        send_messages=True,
        embed_links=True,
        attach_files=True,
        add_reactions=True,
        connect=True,
        speak=True,
    )
    return ovs


def make_role_locked_overwrites(
    everyone: discord.Role,
    roles: dict[str, discord.Role],
    target_role: discord.Role,
    can_send: bool = True,
    allow_bots: bool = False,
) -> dict[discord.Role, discord.PermissionOverwrite]:
    """Hidden from @everyone and @Member; visible only to target_role + staff."""
    ovs = make_hidden_base(everyone, roles)
    ovs[target_role] = discord.PermissionOverwrite(
        view_channel=True,
        send_messages=can_send,
        add_reactions=True,
        connect=True,
        speak=True,
    )
    if allow_bots:
        ovs[roles["Bot"]] = discord.PermissionOverwrite(
            view_channel=True,
            send_messages=True,
            embed_links=True,
            attach_files=True,
            add_reactions=True,
            connect=True,
            speak=True,
        )
    return ovs


async def apply_server_setup(guild: discord.Guild) -> None:
    """Configure roles, strict onboarding visibility, and channel permissions."""
    print(f"\nConfiguring ZYRON ({guild.id}) for Ms. Arc onboarding...\n")
    everyone = guild.default_role

    # 1. Roles
    print("--- Roles ---")
    roles: dict[str, discord.Role] = {}
    for name, perms, color in STAFF_ROLES:
        roles[name] = await get_or_create_role(guild, name, permissions=perms, color=color)

    for squad_name, _, _ in SQUADS:
        roles[squad_name] = await get_or_create_role(guild, squad_name, color=discord.Color.default())

    for track_name, _, _, _, _ in TRACK_ROLES:
        roles[track_name] = await get_or_create_role(guild, track_name, color=discord.Color.default(), mentionable=False)

    for opt_name, _, _, _, _ in OPT_IN_ROLES:
        roles[opt_name] = await get_or_create_role(guild, opt_name, color=discord.Color.default(), mentionable=False)

    for color_name, _, _, color in COLOR_ROLES:
        roles[color_name] = await get_or_create_role(guild, color_name, color=color, mentionable=False)

    roles[BASE_ROLE[0]] = await get_or_create_role(guild, BASE_ROLE[0], color=discord.Color.default(), mentionable=False)
    roles[DEADCHAT_ROLE] = await get_or_create_role(guild, DEADCHAT_ROLE, color=discord.Color.default(), mentionable=True)
    roles["Bot"] = await get_or_create_role(guild, "Bot", color=discord.Color.default(), mentionable=False, hoist=True)

    # 2. INFO & HUB
    # New users (without @Member) ONLY see #rules-and-info and #get-started.
    print("\n--- INFO & HUB ---")
    info_cat = await ensure_category(guild, "📢 INFO & HUB", make_hidden_base(everyone, roles))

    rules_ovs = {
        everyone: discord.PermissionOverwrite(view_channel=True, send_messages=False, add_reactions=True),
        roles["Member"]: discord.PermissionOverwrite(view_channel=True, send_messages=False, add_reactions=True),
        roles["Admin"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
        roles["Moderator"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
    }
    get_started_ovs = {
        everyone: discord.PermissionOverwrite(
            view_channel=True,
            send_messages=False,
            send_messages_in_threads=False,
            add_reactions=True,
        ),
        roles["Member"]: discord.PermissionOverwrite(view_channel=False),
        roles["Admin"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
        roles["Moderator"]: discord.PermissionOverwrite(view_channel=True, send_messages=True),
    }

    await ensure_text_channel(guild, info_cat, "rules-and-info", rules_ovs, "ZYRON community rules.")
    await ensure_text_channel(guild, info_cat, "get-started", get_started_ovs, "Start onboarding with Ms. Arc here!")
    await ensure_text_channel(
        guild, info_cat, "announcements", make_member_overwrites(everyone, roles, member_can_send=False),
        "Official ZYRON announcements, events & hackathons.",
    )
    await ensure_text_channel(
        guild, info_cat, "upcoming-events", make_member_overwrites(everyone, roles, member_can_send=False),
        "Upcoming ZYRON events and hackathons.",
    )
    await ensure_text_channel(
        guild, info_cat, "get-roles", make_member_overwrites(everyone, roles, member_can_send=False),
        "Request or switch your ZYRON squad.",
    )
    await ensure_text_channel(
        guild, info_cat, "arrival-and-departure", make_member_overwrites(everyone, roles, member_can_send=False),
        "Member arrivals and departures.",
    )

    # 3. SUPPORT & FEEDBACK
    print("\n--- SUPPORT & FEEDBACK ---")
    member_chat_ovs = make_member_overwrites(everyone, roles, member_can_send=True)
    member_ro_ovs = make_member_overwrites(everyone, roles, member_can_send=False)
    support_cat = await ensure_category(guild, "📬 SUPPORT & FEEDBACK", member_chat_ovs)
    await ensure_text_channel(guild, support_cat, "suggestions", member_chat_ovs, "Share ideas for ZYRON!")
    await ensure_text_channel(guild, support_cat, "tickets", member_ro_ovs, "Open a private support ticket.")

    # 4. COMMUNITY LOUNGE
    print("\n--- COMMUNITY LOUNGE ---")
    lounge_cat = await ensure_category(guild, "💬 COMMUNITY LOUNGE", member_chat_ovs)
    await ensure_text_channel(guild, lounge_cat, "general", member_chat_ovs, "Chat with members and Ms. Arc!")
    await ensure_text_channel(guild, lounge_cat, "media-and-clips", member_chat_ovs, "Photos, clips, and highlights.")
    await ensure_text_channel(guild, lounge_cat, "bot-commands", member_chat_ovs, "Run bot commands here.")
    await ensure_voice_channel(guild, lounge_cat, "🔊 Lounge VC", member_chat_ovs)

    # 5. SQUADS & TEAMS + SQUAD VOICE (strictly locked per team)
    print("\n--- SQUADS & TEAMS ---")
    squad_text_cat = await ensure_category(guild, "🛡️ SQUADS & TEAMS", make_hidden_base(everyone, roles))
    squad_voice_cat = await ensure_category(guild, "🔊 SQUAD VOICE", make_hidden_base(everyone, roles))
    for squad_name, slug, _ in SQUADS:
        ovs = make_role_locked_overwrites(everyone, roles, roles[squad_name], can_send=True)
        await ensure_text_channel(guild, squad_text_cat, slug, ovs, f"Private channel for {squad_name}.")
        await ensure_voice_channel(guild, squad_voice_cat, f"{squad_name} VC", ovs)

    # 6. PERSONALIZATION (visible to all @Member)
    print("\n--- PERSONALIZATION ---")
    pers_cat = await ensure_category(guild, "🎨 PERSONALIZATION", member_chat_ovs)
    await ensure_text_channel(guild, pers_cat, "🧾・introduction", member_ro_ovs, "Member introductions posted by Ms. Arc.")
    await ensure_text_channel(guild, pers_cat, "🎨・pf-color", member_ro_ovs, "Pick your profile name color.")
    await ensure_text_channel(guild, pers_cat, "✨・extra-roles", member_ro_ovs, "Pick optional roles: Fun & Games, Music & Stream, Announcement Pings & Track.")
    await ensure_text_channel(guild, pers_cat, "🏆・level", member_chat_ovs, "Level-up announcements and rank checks.")

    # 7. FUN & GAMES (locked to @Fun & Games + @Bot)
    print("\n--- FUN & GAMES ---")
    fun_ovs = make_role_locked_overwrites(everyone, roles, roles["Fun & Games"], can_send=True, allow_bots=True)
    fun_cat = await ensure_category(guild, "🎮 FUN & GAMES", fun_ovs)
    for ch_name, topic in (
        ("👾・owo", "OwO bot commands and grinding."),
        ("🔢・counting", "Count up together — Ms. Arc tracks the streak!"),
        ("🌳・water-the-tree", "Water the community tree."),
        ("🧞・guess-the-character", "Guess the character games."),
        ("📻・transmitter", "Transmitter bot channel."),
        ("👼・mudae", "Mudae character rolls and claims."),
        ("🐱・cat", "Cat bot channel."),
    ):
        await ensure_text_channel(guild, fun_cat, ch_name, fun_ovs, topic)

    # 8. MUSIC & STREAM (locked to @Music & Stream + @Bot)
    print("\n--- MUSIC & STREAM ---")
    music_ovs = make_role_locked_overwrites(everyone, roles, roles["Music & Stream"], can_send=True, allow_bots=True)
    music_cat = await ensure_category(guild, "🎵 MUSIC & STREAM", music_ovs)
    await ensure_text_channel(guild, music_cat, "🎵・music-along", music_ovs, "Music bot queue and song requests.")
    await ensure_text_channel(guild, music_cat, "▶️・watch-together", music_ovs, "Start Watch Together sessions.")
    await ensure_voice_channel(guild, music_cat, "🔊 Music VC", music_ovs)
    await ensure_voice_channel(guild, music_cat, "🔊 Watch Together VC", music_ovs)

    # 9. STAFF & LEADERS
    print("\n--- STAFF & LEADERS ---")
    staff_ovs = make_hidden_base(everyone, roles)
    staff_ovs[roles["Team Leader"]] = discord.PermissionOverwrite(view_channel=True, send_messages=True)
    staff_cat = await ensure_category(guild, "⚙️ STAFF & LEADERS", staff_ovs)
    await ensure_text_channel(guild, staff_cat, "staff-chat", staff_ovs)
    await ensure_text_channel(guild, staff_cat, "squad-requests", staff_ovs, "Team application queue.")
    await ensure_text_channel(guild, staff_cat, "mod-logs", staff_ovs)

    # 10. Cleanup leftover default 'Text Channels' & 'Voice Channels' and unnecessary roles
    print("\n--- Cleaning Up Default Channels & Unnecessary Roles ---")
    for default_cat_name in ("Text Channels", "Voice Channels"):
        cat = discord.utils.get(guild.categories, name=default_cat_name)
        if not cat:
            continue
        for ch in list(cat.channels):
            await ch.delete(reason="Removed duplicate default channel")
            print(f"  [delete] Default channel: {ch.name}")
        await cat.delete(reason="Removed duplicate default category")
        print(f"  [delete] Default category: {cat.name}")

    for role_name in REMOVED_ROLES:
        role = discord.utils.get(guild.roles, name=role_name)
        if role:
            await role.delete(reason="Removed unnecessary/duplicate role during Ms. Arc setup")
            print(f"  [delete] Role: {role_name}")

    print("\nServer permissions and roles updated successfully!")


def main() -> None:
    load_dotenv_file()
    token = os.getenv("DISCORD_BOT_TOKEN") or input("Enter Discord Bot Token: ").strip()
    guild_id_raw = os.getenv("DISCORD_GUILD_ID") or input("Enter Discord Guild ID: ").strip()
    if not token or not guild_id_raw.isdigit():
        print("Error: Valid DISCORD_BOT_TOKEN and numeric DISCORD_GUILD_ID are required.", file=sys.stderr)
        sys.exit(1)

    guild_id = int(guild_id_raw)
    intents = discord.Intents.default()
    intents.guilds = True
    client = discord.Client(intents=intents)

    @client.event
    async def on_ready() -> None:
        guild = client.get_guild(guild_id)
        if guild is None:
            print(f"Error: Bot is not in guild {guild_id}.", file=sys.stderr)
        else:
            await apply_server_setup(guild)
        await client.close()

    asyncio.run(client.start(token))


if __name__ == "__main__":
    main()
