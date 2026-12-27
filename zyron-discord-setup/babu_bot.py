"""BABU — ZYRON server maintenance bot for onboarding, self-roles, tickets, colors, and welcomes."""

import json
import os
import re
import sys
from pathlib import Path

import discord
from discord import app_commands

from zyron_config import (
    BASE_ROLE,
    COLOR_BY_SLUG,
    COLOR_NAMES,
    COLOR_ROLES,
    OPT_IN_BY_SLUG,
    OPT_IN_ROLES,
    SQUAD_BY_SLUG,
    SQUAD_NAMES,
    SQUADS,
    load_dotenv_file,
)

PENDING_FILE = Path(__file__).resolve().parent / "pending_requests.json"
ROLES_PANEL_TITLE = "🛡️ ZYRON Squad Selection"
GET_STARTED_TITLE = "🚀 Welcome to ZYRON — Get Started"
TICKET_PANEL_TITLE = "🎫 ZYRON Support Tickets"
COLOR_PANEL_TITLE = "🎨 Profile Color Picker"


def load_pending() -> dict[str, dict]:
    """Load pending squad requests keyed by stringified user ID."""
    if not PENDING_FILE.exists():
        return {}
    try:
        return json.loads(PENDING_FILE.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return {}


def save_pending(data: dict[str, dict]) -> None:
    """Persist pending squad requests to disk."""
    PENDING_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


def find_channel_by_suffix(guild: discord.Guild, suffix: str) -> discord.TextChannel | None:
    """Find a text channel whose name equals suffix or ends with '・{suffix}'."""
    for ch in guild.text_channels:
        if ch.name == suffix or ch.name.endswith(f"・{suffix}"):
            return ch
    return None


def build_get_started_embed() -> discord.Embed:
    """Build the #get-started onboarding embed."""
    embed = discord.Embed(
        title=GET_STARTED_TITLE,
        description=(
            "Welcome to **ZYRON**! Customize which channels and notifications you want to see.\n\n"
            "1. Use the **menu below** to toggle optional categories (**Personalization**, **Fun & Games**, **Music & Stream**, and **Announcement Pings**).\n"
            "2. Head to **#get-roles** to request access to your **ZYRON Squad**.\n"
            "3. Need help? Open a private ticket in **#tickets**."
        ),
        color=discord.Color.green(),
    )
    embed.set_footer(text="BABU • ZYRON Onboarding")
    return embed


def build_roles_panel_embed() -> discord.Embed:
    """Build the embed posted in #get-roles."""
    embed = discord.Embed(
        title=ROLES_PANEL_TITLE,
        description=(
            "Choose a squad from the dropdown below to request access.\n\n"
            "• You can belong to **one squad at a time**.\n"
            "• Selecting a new squad while already in one will **swap** your squad once approved.\n"
            "• Your request will be reviewed by an **@Admin** or that squad's **@Team Leader**."
        ),
        color=discord.Color.blurple(),
    )
    embed.set_footer(text="BABU • ZYRON Server Maintenance")
    return embed


def build_ticket_panel_embed() -> discord.Embed:
    """Build the embed posted in #tickets."""
    embed = discord.Embed(
        title=TICKET_PANEL_TITLE,
        description="Need help from **@Admin** or **@Moderator**? Click **Create Ticket** below to open a private support channel.",
        color=discord.Color.orange(),
    )
    embed.set_footer(text="BABU • ZYRON Support")
    return embed


def build_color_panel_embed() -> discord.Embed:
    """Build the embed posted in #pf-color."""
    embed = discord.Embed(
        title=COLOR_PANEL_TITLE,
        description="Pick a color role from the dropdown below to customize your name color in **ZYRON**.",
        color=discord.Color.magenta(),
    )
    embed.set_footer(text="BABU • Personalization")
    return embed


def build_request_buttons(user_id: int, slug: str, disabled: bool = False) -> discord.ui.View:
    """Create Approve / Deny buttons for a squad request message."""
    view = discord.ui.View(timeout=None)
    view.add_item(
        discord.ui.Button(
            label="Approve",
            style=discord.ButtonStyle.success,
            custom_id=f"babu_req:approve:{user_id}:{slug}",
            disabled=disabled,
        )
    )
    view.add_item(
        discord.ui.Button(
            label="Deny",
            style=discord.ButtonStyle.danger,
            custom_id=f"babu_req:deny:{user_id}:{slug}",
            disabled=disabled,
        )
    )
    return view


def can_review(reviewer: discord.Member, squad_role: discord.Role) -> bool:
    """Return True if reviewer is Admin or a Team Leader of the requested squad."""
    if reviewer.guild_permissions.administrator:
        return True
    role_names = {r.name for r in reviewer.roles}
    if "Admin" in role_names:
        return True
    return "Team Leader" in role_names and squad_role in reviewer.roles


class OptInSelect(discord.ui.Select):
    """Multi-select dropdown in #get-started for optional channels & pings."""

    def __init__(self) -> None:
        options = [
            discord.SelectOption(label=name, value=slug, emoji=emoji, description=desc)
            for name, slug, emoji, desc, _ in OPT_IN_ROLES
        ]
        super().__init__(
            placeholder="Choose the channels & pings you want (submit to update)...",
            min_values=0,
            max_values=len(options),
            options=options,
            custom_id="babu_opt_in_select",
        )

    async def callback(self, interaction: discord.Interaction) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            await interaction.response.send_message("This menu only works inside a server.", ephemeral=True)
            return

        guild = interaction.guild
        member = interaction.user
        selected_slugs = set(self.values)

        to_add: list[discord.Role] = []
        to_remove: list[discord.Role] = []
        for slug, (role_name, _, _, _) in OPT_IN_BY_SLUG.items():
            role = discord.utils.get(guild.roles, name=role_name)
            if role is None:
                continue
            if slug in selected_slugs and role not in member.roles:
                to_add.append(role)
            elif slug not in selected_slugs and role in member.roles:
                to_remove.append(role)

        member_role = discord.utils.get(guild.roles, name=BASE_ROLE[0])
        if member_role and member_role not in member.roles:
            to_add.append(member_role)

        await interaction.response.defer(ephemeral=True)
        if to_add:
            await member.add_roles(*to_add, reason="ZYRON #get-started opt-in")
        if to_remove:
            await member.remove_roles(*to_remove, reason="ZYRON #get-started opt-out")

        enabled_names = [OPT_IN_BY_SLUG[s][0] for s in self.values if s in OPT_IN_BY_SLUG]
        summary = ", ".join(f"**{n}**" for n in enabled_names) if enabled_names else "None (core channels only)"
        await interaction.followup.send(f"Updated your channels & pings: {summary}", ephemeral=True)


class GetStartedView(discord.ui.View):
    """Persistent view for #get-started."""

    def __init__(self) -> None:
        super().__init__(timeout=None)
        self.add_item(OptInSelect())


class ColorSelect(discord.ui.Select):
    """Dropdown in #pf-color for picking a profile color role."""

    def __init__(self) -> None:
        options = [
            discord.SelectOption(label=name, value=slug, emoji=emoji)
            for name, slug, emoji, _ in COLOR_ROLES
        ]
        options.append(discord.SelectOption(label="Clear Color", value="clear", emoji="🧹"))
        super().__init__(
            placeholder="Pick your profile color...",
            min_values=1,
            max_values=1,
            options=options,
            custom_id="babu_color_select",
        )

    async def callback(self, interaction: discord.Interaction) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return

        guild = interaction.guild
        member = interaction.user
        choice = self.values[0]

        await interaction.response.defer(ephemeral=True)
        existing_colors = [r for r in member.roles if r.name in COLOR_NAMES]
        if existing_colors:
            await member.remove_roles(*existing_colors, reason="Profile color change")

        if choice == "clear":
            await interaction.followup.send("Cleared your profile color.", ephemeral=True)
            return

        role_name, _, _ = COLOR_BY_SLUG[choice]
        role = discord.utils.get(guild.roles, name=role_name)
        if role is None:
            await interaction.followup.send(f"Color role **{role_name}** not found.", ephemeral=True)
            return

        await member.add_roles(role, reason="Profile color selected")
        await interaction.followup.send(f"Set your profile color to **{role_name}**!", ephemeral=True)


class ColorSelectView(discord.ui.View):
    """Persistent view for #pf-color."""

    def __init__(self) -> None:
        super().__init__(timeout=None)
        self.add_item(ColorSelect())


class TicketCloseView(discord.ui.View):
    """Persistent Close Ticket button inside a ticket channel."""

    def __init__(self) -> None:
        super().__init__(timeout=None)

    @discord.ui.button(label="🔒 Close Ticket", style=discord.ButtonStyle.danger, custom_id="babu_ticket_close")
    async def close_ticket(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        if not isinstance(interaction.channel, discord.TextChannel):
            return
        await interaction.response.send_message("Closing this ticket...", ephemeral=True)
        await interaction.channel.delete(reason=f"Ticket closed by {interaction.user}")


class TicketCreateView(discord.ui.View):
    """Persistent Create Ticket button in #tickets."""

    def __init__(self) -> None:
        super().__init__(timeout=None)

    @discord.ui.button(label="🎫 Create Ticket", style=discord.ButtonStyle.primary, custom_id="babu_ticket_create")
    async def create_ticket(self, interaction: discord.Interaction, button: discord.ui.Button) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            return

        guild = interaction.guild
        member = interaction.user
        safe_name = re.sub(r"[^a-z0-9-]", "", member.name.lower()) or str(member.id)
        channel_name = f"ticket-{safe_name}"[:90]

        existing = discord.utils.get(guild.text_channels, name=channel_name)
        if existing:
            await interaction.response.send_message(
                f"You already have an open ticket: {existing.mention}",
                ephemeral=True,
            )
            return

        await interaction.response.defer(ephemeral=True)

        support_cat = discord.utils.get(guild.categories, name="📬 SUPPORT & FEEDBACK")
        overwrites: dict[discord.Role | discord.Member, discord.PermissionOverwrite] = {
            guild.default_role: discord.PermissionOverwrite(view_channel=False),
            member: discord.PermissionOverwrite(view_channel=True, send_messages=True, attach_files=True),
        }
        for staff_name in ("Admin", "Moderator"):
            staff_role = discord.utils.get(guild.roles, name=staff_name)
            if staff_role:
                overwrites[staff_role] = discord.PermissionOverwrite(view_channel=True, send_messages=True)

        ticket_ch = await guild.create_text_channel(
            name=channel_name,
            category=support_cat,
            overwrites=overwrites,
            topic=f"Support ticket for {member} ({member.id})",
        )

        embed = discord.Embed(
            title="Support Ticket Opened",
            description=f"Hello {member.mention}! Describe your issue below and staff will assist you shortly.",
            color=discord.Color.orange(),
        )
        await ticket_ch.send(content=member.mention, embed=embed, view=TicketCloseView())
        await interaction.followup.send(f"Created your ticket: {ticket_ch.mention}", ephemeral=True)


class SquadSelect(discord.ui.Select):
    """Dropdown allowing a member to request a ZYRON squad."""

    def __init__(self) -> None:
        options = [
            discord.SelectOption(label=name, value=slug, description=f"Request to join {name}")
            for name, slug, _ in SQUADS
        ]
        super().__init__(
            placeholder="Select a ZYRON squad...",
            min_values=1,
            max_values=1,
            options=options,
            custom_id="babu_squad_select",
        )

    async def callback(self, interaction: discord.Interaction) -> None:
        if not interaction.guild or not isinstance(interaction.user, discord.Member):
            await interaction.response.send_message("This menu only works inside a server.", ephemeral=True)
            return

        slug = self.values[0]
        squad_name, squad_color = SQUAD_BY_SLUG[slug]
        guild = interaction.guild
        member = interaction.user

        squad_role = discord.utils.get(guild.roles, name=squad_name)
        if squad_role is None:
            await interaction.response.send_message(
                f"Role **{squad_name}** does not exist yet. Ask an Admin to run `setup_zyron.py`.",
                ephemeral=True,
            )
            return

        if squad_role in member.roles:
            await interaction.response.send_message(
                f"You are already a member of **{squad_name}**.",
                ephemeral=True,
            )
            return

        requests_ch = discord.utils.get(guild.text_channels, name="squad-requests")
        if requests_ch is None:
            await interaction.response.send_message(
                "`#squad-requests` channel is missing. Ask an Admin to run `setup_zyron.py`.",
                ephemeral=True,
            )
            return

        await interaction.response.defer(ephemeral=True)

        pending = load_pending()
        uid_key = str(member.id)
        replaced = False
        if uid_key in pending:
            old_msg_id = pending[uid_key].get("message_id")
            if old_msg_id:
                try:
                    old_msg = await requests_ch.fetch_message(old_msg_id)
                    old_embed = old_msg.embeds[0] if old_msg.embeds else discord.Embed(title="Squad Request")
                    old_embed.color = discord.Color.light_grey()
                    if old_embed.fields:
                        old_embed.set_field_at(
                            index=len(old_embed.fields) - 1,
                            name="Status",
                            value=f"Replaced by new request for **{squad_name}**",
                            inline=False,
                        )
                    await old_msg.edit(
                        embed=old_embed,
                        view=build_request_buttons(member.id, pending[uid_key]["slug"], disabled=True),
                    )
                except discord.HTTPException:
                    pass
            replaced = True

        current_squads = [r.name for r in member.roles if r.name in SQUAD_NAMES]
        current_label = ", ".join(current_squads) if current_squads else "None"

        embed = discord.Embed(
            title="New Squad Request",
            color=squad_color,
            description=f"{member.mention} (`{member}`) requested to join **{squad_name}**.",
        )
        embed.add_field(name="Current Squad", value=current_label, inline=True)
        embed.add_field(name="Requested Squad", value=squad_name, inline=True)
        embed.add_field(name="Status", value="Pending Review", inline=False)
        embed.set_thumbnail(url=member.display_avatar.url)

        leader_role = discord.utils.get(guild.roles, name="Team Leader")
        ping_text = leader_role.mention if leader_role else ""
        req_msg = await requests_ch.send(
            content=ping_text,
            embed=embed,
            view=build_request_buttons(member.id, slug, disabled=False),
        )

        pending[uid_key] = {"message_id": req_msg.id, "slug": slug}
        save_pending(pending)

        note = " (your previous pending request was replaced)" if replaced else ""
        await interaction.followup.send(
            f"Your request to join **{squad_name}** has been sent to the team leaders{note}.",
            ephemeral=True,
        )


class SquadSelectView(discord.ui.View):
    """Persistent view holding the squad dropdown."""

    def __init__(self) -> None:
        super().__init__(timeout=None)
        self.add_item(SquadSelect())


class BabuClient(discord.Client):
    """BABU maintenance bot client."""

    def __init__(self, intents: discord.Intents) -> None:
        super().__init__(intents=intents)
        self.tree = app_commands.CommandTree(self)

    async def setup_hook(self) -> None:
        self.add_view(GetStartedView())
        self.add_view(SquadSelectView())
        self.add_view(TicketCreateView())
        self.add_view(TicketCloseView())
        self.add_view(ColorSelectView())

    async def on_ready(self) -> None:
        print(f"BABU is online as {self.user}")
        guild_id_raw = os.getenv("DISCORD_GUILD_ID", "")
        if guild_id_raw.isdigit():
            guild = self.get_guild(int(guild_id_raw))
            if guild:
                self.tree.copy_global_to(guild=guild)
                await self.tree.sync(guild=guild)
                await ensure_all_panels(guild, self.user)
                await ensure_bot_tags(guild, self.user)

    async def on_message(self, message: discord.Message) -> None:
        if message.author.bot or not message.guild:
            return
        if isinstance(message.channel, discord.TextChannel) and message.channel.name == "suggestions":
            for emoji in ("👍", "👎"):
                try:
                    await message.add_reaction(emoji)
                except discord.HTTPException:
                    pass

    async def on_member_join(self, member: discord.Member) -> None:
        if member.bot:
            if self.user and member.id != self.user.id:
                bot_role = discord.utils.get(member.guild.roles, name="Bot")
                if bot_role and bot_role not in member.roles:
                    try:
                        await member.add_roles(bot_role, reason="Auto-tag bot (excluding BABU)")
                    except discord.HTTPException:
                        pass
            return

        ch = discord.utils.get(member.guild.text_channels, name="arrival-and-departure")
        if not ch:
            return
        embed = discord.Embed(
            title="👋 Welcome to ZYRON!",
            description=f"{member.mention} just joined the server! Head to `#get-started` to pick your channels and `#get-roles` to join a squad.",
            color=discord.Color.green(),
        )
        embed.set_thumbnail(url=member.display_avatar.url)
        embed.set_footer(text=f"Member #{member.guild.member_count}")
        await ch.send(embed=embed)

    async def on_member_remove(self, member: discord.Member) -> None:
        ch = discord.utils.get(member.guild.text_channels, name="arrival-and-departure")
        if not ch:
            return
        embed = discord.Embed(
            title="👋 Member Left",
            description=f"**{member}** (`{member.id}`) has left **ZYRON**.",
            color=discord.Color.dark_grey(),
        )
        embed.set_footer(text=f"Members remaining: {member.guild.member_count}")
        await ch.send(embed=embed)

    async def on_interaction(self, interaction: discord.Interaction) -> None:
        if interaction.type != discord.InteractionType.component or not interaction.data:
            return
        custom_id = interaction.data.get("custom_id", "")
        if custom_id.startswith("babu_req:"):
            await handle_request_decision(interaction, custom_id)


async def ensure_panel(
    channel: discord.TextChannel | None,
    bot_user: discord.ClientUser,
    title: str,
    embed: discord.Embed,
    view: discord.ui.View,
) -> None:
    """Post a persistent panel in channel if BABU hasn't posted it yet."""
    if channel is None:
        return
    async for msg in channel.history(limit=20):
        if msg.author.id == bot_user.id and msg.embeds and msg.embeds[0].title == title:
            return
    await channel.send(embed=embed, view=view)
    print(f"Posted panel '{title}' in #{channel.name}")


async def ensure_all_panels(guild: discord.Guild, bot_user: discord.ClientUser | None) -> None:
    """Ensure all BABU interactive panels are posted in their channels."""
    if bot_user is None:
        return
    await ensure_panel(
        discord.utils.get(guild.text_channels, name="get-started"),
        bot_user,
        GET_STARTED_TITLE,
        build_get_started_embed(),
        GetStartedView(),
    )
    await ensure_panel(
        discord.utils.get(guild.text_channels, name="get-roles"),
        bot_user,
        ROLES_PANEL_TITLE,
        build_roles_panel_embed(),
        SquadSelectView(),
    )
    await ensure_panel(
        discord.utils.get(guild.text_channels, name="tickets"),
        bot_user,
        TICKET_PANEL_TITLE,
        build_ticket_panel_embed(),
        TicketCreateView(),
    )
    await ensure_panel(
        find_channel_by_suffix(guild, "pf-color"),
        bot_user,
        COLOR_PANEL_TITLE,
        build_color_panel_embed(),
        ColorSelectView(),
    )


async def ensure_bot_tags(guild: discord.Guild, bot_user: discord.ClientUser | None) -> None:
    """Assign the 'Bot' role to every bot in the server except BABU."""
    if bot_user is None:
        return
    bot_role = discord.utils.get(guild.roles, name="Bot")
    if bot_role is None:
        return

    tagged = 0
    for member in guild.members:
        if not member.bot:
            continue
        if member.id == bot_user.id:
            if bot_role in member.roles:
                try:
                    await member.remove_roles(bot_role, reason="Exclude BABU from Bot tag")
                except discord.HTTPException:
                    pass
            continue
        if bot_role not in member.roles:
            try:
                await member.add_roles(bot_role, reason="Auto-tag bot (excluding BABU)")
                tagged += 1
            except discord.HTTPException:
                pass
    if tagged:
        print(f"Tagged {tagged} bot(s) with @Bot")


async def handle_request_decision(interaction: discord.Interaction, custom_id: str) -> None:
    """Process Approve / Deny button clicks in #squad-requests."""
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
            f"Only an **@Admin** or a **@Team Leader** of **{squad_name}** can review this request.",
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
    roles_ch = discord.utils.get(guild.text_channels, name="get-roles")

    if target_member is None:
        embed.color = discord.Color.dark_grey()
        if embed.fields:
            embed.set_field_at(len(embed.fields) - 1, name="Status", value="Cancelled (member left server)", inline=False)
        if interaction.message:
            await interaction.message.edit(embed=embed, view=build_request_buttons(target_id, slug, disabled=True))
        await interaction.followup.send("That member is no longer in the server.", ephemeral=True)
        return

    if action == "approve":
        roles_to_remove = [r for r in target_member.roles if r.name in SQUAD_NAMES and r.id != squad_role.id]
        if roles_to_remove:
            await target_member.remove_roles(*roles_to_remove, reason=f"Switched squad to {squad_name}")

        roles_to_add = [squad_role]
        member_role = discord.utils.get(guild.roles, name=BASE_ROLE[0])
        if member_role and member_role not in target_member.roles:
            roles_to_add.append(member_role)
        await target_member.add_roles(*roles_to_add, reason=f"Approved by {reviewer}")

        embed.color = discord.Color.green()
        status_text = f"Approved by {reviewer.mention}"
        notify_text = f"🎉 {target_member.mention}, your request to join **{squad_name}** has been **approved**!"
    else:
        embed.color = discord.Color.red()
        status_text = f"Denied by {reviewer.mention}"
        notify_text = f"❌ {target_member.mention}, your request to join **{squad_name}** was **declined**."

    if embed.fields:
        embed.set_field_at(len(embed.fields) - 1, name="Status", value=status_text, inline=False)

    if interaction.message:
        await interaction.message.edit(embed=embed, view=build_request_buttons(target_id, slug, disabled=True))

    pending = load_pending()
    uid_key = str(target_id)
    if uid_key in pending and interaction.message and pending[uid_key].get("message_id") == interaction.message.id:
        del pending[uid_key]
        save_pending(pending)

    if roles_ch:
        await roles_ch.send(notify_text)

    await interaction.followup.send(f"Request {action}d for {target_member.mention}.", ephemeral=True)


def register_commands(client: BabuClient) -> None:
    """Register slash commands on the client's CommandTree."""

    @client.tree.command(name="post-panels", description="Post any missing BABU panels (#get-started, #get-roles, #tickets, #pf-color).")
    @app_commands.checks.has_permissions(administrator=True)
    async def post_panels(interaction: discord.Interaction) -> None:
        if not interaction.guild:
            return
        await ensure_all_panels(interaction.guild, client.user)
        await interaction.response.send_message("Checked and posted any missing BABU panels.", ephemeral=True)


def main() -> None:
    load_dotenv_file()
    token = os.getenv("DISCORD_BOT_TOKEN")
    if not token:
        print("Error: DISCORD_BOT_TOKEN not set in .env or environment.", file=sys.stderr)
        sys.exit(1)

    intents = discord.Intents.default()
    intents.members = True
    client = BabuClient(intents=intents)
    register_commands(client)
    try:
        client.run(token)
    except discord.PrivilegedIntentsRequired:
        print(
            "Warning: Server Members Intent is not enabled in Discord Developer Portal; "
            "starting BABU without #arrival-and-departure join/leave events.",
            file=sys.stderr,
        )
        fallback_client = BabuClient(intents=discord.Intents.default())
        register_commands(fallback_client)
        fallback_client.run(token)


if __name__ == "__main__":
    main()
