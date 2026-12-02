"""Analyze a Discord server's structure, roles, channels, and permissions into a Markdown report."""

import asyncio
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

import discord


def load_dotenv_fallback() -> None:
    """Load .env from current dir or ../zyron-discord-setup/.env if present."""
    here = Path(__file__).resolve().parent
    candidates = [here / ".env", here.parent / "zyron-discord-setup" / ".env"]
    for env_path in candidates:
        if not env_path.exists():
            continue
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip())
        break


def summarize_key_perms(perms: discord.Permissions) -> str:
    """Return a concise comma-separated summary of notable permissions."""
    if perms.administrator:
        return "Administrator"
    checks = [
        ("Manage Server", perms.manage_guild),
        ("Manage Roles", perms.manage_roles),
        ("Manage Channels", perms.manage_channels),
        ("Manage Messages", perms.manage_messages),
        ("Kick", perms.kick_members),
        ("Ban", perms.ban_members),
        ("Moderate", perms.moderate_members),
        ("View Audit Log", perms.view_audit_log),
    ]
    enabled = [label for label, flag in checks if flag]
    return ", ".join(enabled) if enabled else "Standard"


def format_overwrites(
    overwrites: dict[discord.Role | discord.Member | discord.Object, discord.PermissionOverwrite],
) -> list[str]:
    """Format channel permission overwrites into readable bullet strings."""
    lines: list[str] = []
    for target, ov in overwrites.items():
        target_name = "@everyone" if getattr(target, "is_default", lambda: False)() else getattr(target, "name", str(target))
        allow_list, deny_list = [], []
        for perm, value in ov:
            if value is True:
                allow_list.append(perm)
            elif value is False:
                deny_list.append(perm)
        parts: list[str] = []
        if allow_list:
            parts.append(f"Allow: {', '.join(allow_list)}")
        if deny_list:
            parts.append(f"Deny: {', '.join(deny_list)}")
        if parts:
            lines.append(f"`{target_name}` → " + " | ".join(parts))
    return lines


def build_report(guild: discord.Guild, bot_user: discord.ClientUser | None) -> str:
    """Generate a full Markdown analysis report for the given guild."""
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    lines: list[str] = [
        f"# Discord Server Analysis: {guild.name}",
        "",
        f"- **Generated:** {now}",
        f"- **Guild ID:** `{guild.id}`",
        f"- **Owner ID:** `{guild.owner_id}`",
        f"- **Created:** {guild.created_at.strftime('%Y-%m-%d')}",
        f"- **Members (approx/cached):** {guild.member_count}",
        f"- **Boost Level:** Tier {guild.premium_tier} ({guild.premium_subscription_count} boosts)",
        f"- **Verification Level:** `{guild.verification_level.name}`",
        f"- **Features:** {', '.join(sorted(guild.features)) if guild.features else 'None'}",
        "",
        "## 1. Roles (Top to Bottom)",
        "",
        "| Pos | Role | ID | Color | Hoist | Bot/Managed | Key Permissions |",
        "| ---: | :--- | :--- | :--- | :---: | :---: | :--- |",
    ]

    for role in sorted(guild.roles, key=lambda r: r.position, reverse=True):
        color_hex = str(role.color) if role.color.value else "default"
        lines.append(
            f"| {role.position} | `{role.name}` | `{role.id}` | `{color_hex}` | "
            f"{'Yes' if role.hoist else 'No'} | {'Yes' if role.managed else 'No'} | "
            f"{summarize_key_perms(role.permissions)} |"
        )

    lines.extend(["", "## 2. Categories, Channels & Permissions", ""])

    uncategorized = [ch for ch in guild.channels if ch.category is None and not isinstance(ch, discord.CategoryChannel)]
    if uncategorized:
        lines.append("### (No Category)")
        for ch in sorted(uncategorized, key=lambda c: c.position):
            lines.append(f"- **#{ch.name}** (`{ch.type.name}`, ID `{ch.id}`)")
            for ov_line in format_overwrites(ch.overwrites):
                lines.append(f"  - {ov_line}")
        lines.append("")

    for cat in sorted(guild.categories, key=lambda c: c.position):
        lines.append(f"### {cat.name} (`{cat.id}`)")
        cat_ovs = format_overwrites(cat.overwrites)
        if cat_ovs:
            lines.append("- **Category Overwrites:**")
            for ov_line in cat_ovs:
                lines.append(f"  - {ov_line}")
        if not cat.channels:
            lines.append("- *(empty category)*")
        for ch in sorted(cat.channels, key=lambda c: c.position):
            topic = f" — *{ch.topic}*" if getattr(ch, "topic", None) else ""
            lines.append(f"- **#{ch.name}** (`{ch.type.name}`, ID `{ch.id}`){topic}")
            for ov_line in format_overwrites(ch.overwrites):
                lines.append(f"  - {ov_line}")
        lines.append("")

    # Audit checks
    lines.extend(["## 3. Audit & Health Checks", ""])
    warnings: list[str] = []

    if bot_user:
        bot_member = guild.get_member(bot_user.id)
        if bot_member:
            top_bot_role = bot_member.top_role
            unmanageable = [
                r.name
                for r in guild.roles
                if not r.is_default() and not r.managed and r.position >= top_bot_role.position
            ]
            if unmanageable:
                warnings.append(
                    f"Bot top role `{top_bot_role.name}` (pos {top_bot_role.position}) cannot manage higher/equal roles: "
                    + ", ".join(f"`{n}`" for n in unmanageable)
                )

    seen_names: dict[str, int] = {}
    for ch in guild.text_channels:
        seen_names[ch.name] = seen_names.get(ch.name, 0) + 1
    dupes = [name for name, count in seen_names.items() if count > 1]
    if dupes:
        warnings.append("Duplicate text channel names found: " + ", ".join(f"`#{n}`" for n in dupes))

    if "COMMUNITY" not in guild.features:
        warnings.append("Community Mode is **not** enabled yet (`COMMUNITY` feature missing — needed for Native Onboarding).")

    if warnings:
        for w in warnings:
            lines.append(f"- ⚠️ {w}")
    else:
        lines.append("- ✅ No structural or hierarchy issues detected.")

    return "\n".join(lines) + "\n"


def main() -> None:
    load_dotenv_fallback()
    token = os.getenv("DISCORD_BOT_TOKEN") or input("Enter Discord Bot Token: ").strip()
    guild_id_raw = os.getenv("DISCORD_GUILD_ID") or input("Enter Discord Guild ID: ").strip()
    if not token or not guild_id_raw.isdigit():
        print("Error: Valid DISCORD_BOT_TOKEN and numeric DISCORD_GUILD_ID are required.", file=sys.stderr)
        sys.exit(1)

    guild_id = int(guild_id_raw)
    out_path = Path(__file__).resolve().parent / "zyron_server_report.md"

    intents = discord.Intents.default()
    intents.guilds = True
    client = discord.Client(intents=intents)

    @client.event
    async def on_ready() -> None:
        guild = client.get_guild(guild_id)
        if guild is None:
            print(f"Error: Bot is not in guild {guild_id}.", file=sys.stderr)
        else:
            report = build_report(guild, client.user)
            out_path.write_text(report, encoding="utf-8")
            print(f"Saved server analysis report to: {out_path}")
            print(
                f"Summary: {len(guild.roles)} roles, {len(guild.categories)} categories, "
                f"{len(guild.channels) - len(guild.categories)} channels"
            )
        await client.close()

    asyncio.run(client.start(token))


if __name__ == "__main__":
    main()
