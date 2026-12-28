"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "./ThemeProvider";

const COMMANDS = [
  { label: "00 • ZYRON Community Home", tag: "Home", href: "/" },
  { label: "01 • ZYRON Forge Hackathon", tag: "Hackathon", href: "/hackathon" },
  { label: "02 • Problem Statement Explorer", tag: "Tracks", href: "/hackathon#problems" },
  { label: "03 • 3-Round Schedule", tag: "Schedule", href: "/hackathon#schedule" },
  { label: "04 • Prizes & Judging", tag: "Forge", href: "/hackathon#prizes" },
  { label: "05 • Hackathon Rules & FAQ", tag: "FAQ", href: "/hackathon#faq" },
  {
    label: "06 • Register for ZYRON Forge (Solo & Duo)",
    tag: "Portal",
    href: "/forge",
    external: false,
  },
  {
    label: "06b • Staff Workspace (Login & Submissions)",
    tag: "Admin",
    href: "/workspace",
    external: false,
  },
  {
    label: "07 • Manual Onboarding Form",
    tag: "Form",
    href: "/onboard",
    external: false,
  },
  {
    label: "08 • Terminal Onboarding Form",
    tag: "Form",
    href: "https://ahamviraj.github.io/ms-arc/terminal_onboarding.html",
    external: true,
  },
  {
    label: "09 • Join ZYRON Discord Server",
    tag: "Discord",
    href: "https://discord.gg/munkTwrcjf",
    external: true,
  },
  {
    label: "10 • Join WhatsApp Community",
    tag: "WhatsApp",
    href: "https://chat.whatsapp.com/CE1RmwJeab30NpzOb7tkmk",
    external: true,
  },
];

export function CommandPalette() {
  const { cmdOpen, setCmdOpen, toggleTheme, toggleSfx, sfxOn } = useApp();
  const [query, setQuery] = useState("");

  if (!cmdOpen) return null;

  const filtered = COMMANDS.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.tag.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 pt-[14vh]"
      onClick={() => setCmdOpen(false)}
    >
      <div
        className="swiss-card w-[min(540px,92vw)] overflow-hidden rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b-2 border-[var(--ink)] px-4 py-3">
          <Search className="h-4 w-4" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any section, squad, form, or link..."
            className="w-full bg-transparent text-sm font-medium outline-none"
          />
          <span className="rounded border-2 border-[var(--ink)] px-1.5 py-0.5 text-[11px] font-bold">
            ESC
          </span>
        </div>

        <div className="max-h-72 space-y-1 overflow-y-auto p-2">
          {filtered.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noreferrer" : undefined}
              onClick={() => {
                setCmdOpen(false);
                setQuery("");
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--panel-alt)]"
            >
              <span>{item.label}</span>
              <span className="rounded border border-[var(--ink)] px-2 py-0.5 text-xs">{item.tag}</span>
            </a>
          ))}

          <div className="mt-2 border-t-2 border-[var(--ink)] pt-2">
            <button
              onClick={() => {
                toggleTheme();
                setCmdOpen(false);
              }}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--panel-alt)]"
            >
              Toggle Light / Dark Theme
            </button>
            <button
              onClick={() => {
                toggleSfx();
                setCmdOpen(false);
              }}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--panel-alt)]"
            >
              {sfxOn ? "Mute UI Sound Effects" : "Enable UI Sound Effects"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
