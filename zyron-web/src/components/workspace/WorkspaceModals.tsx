"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, LogOut, Moon, Sun, X } from "lucide-react";
import {
  formatIstDateTime,
  getDisplayName,
  safeExternalUrl,
  type HackathonMember,
  type HackathonRegistration,
  type OnboardingApplication,
  type WorkspaceUser,
} from "@/lib/workspace-supabase";

export function psBadgeClass(cat: HackathonRegistration["psCategory"]): string {
  if (cat === "ps01") return "bg-[var(--purple)] text-white";
  if (cat === "ps02") return "bg-[var(--emerald)] text-slate-950";
  if (cat === "ps03") return "bg-[var(--orange)] text-slate-950";
  return "bg-[var(--ink)] text-[var(--bg)]";
}

export function squadBadgeClass(team: string): string {
  const t = team.toLowerCase();
  if (t.includes("arc")) return "bg-[var(--purple)] text-white";
  if (t.includes("astra")) return "bg-[var(--emerald)] text-slate-950";
  if (t.includes("x")) return "bg-[var(--orange)] text-slate-950";
  return "bg-[var(--panel-alt)] text-[var(--ink)]";
}

function CopyChip({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--panel)] px-3 py-1.5 text-xs font-extrabold"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[var(--emerald)]" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? `${label} Copied` : `Copy ${label}`}
    </button>
  );
}

function InfoBlock({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="rounded-xl border-2 border-[var(--border)] bg-[var(--panel-alt)] p-4">
      <div className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--purple)]">
        {title}
      </div>
      <div className="mt-2 space-y-1 text-sm font-semibold leading-snug">
        {lines.map((line, i) => (
          <div key={i} className="break-words">{line}</div>
        ))}
      </div>
    </div>
  );
}

function MemberBlock({ title, member }: { title: string; member: HackathonMember }) {
  const portfolioUrl = safeExternalUrl(member.portfolio);
  return (
    <div className="rounded-xl border-2 border-[var(--border)] bg-[var(--panel-alt)] p-4">
      <div className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--purple)]">
        {title}
      </div>
      <div className="mt-1.5 text-base font-extrabold">
        {member.name}
        {member.age != null ? ` · Age ${member.age}` : ""}
        {member.gender ? ` · ${member.gender}` : ""}
      </div>
      <div className="mt-1 text-xs font-bold text-[var(--muted)]">
        {member.school} ({member.grade})
      </div>
      <div className="mt-1 break-all text-xs font-semibold">
        {member.email} · {member.phone}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <CopyChip value={member.email} label="Email" />
        <CopyChip value={member.phone} label="Phone" />
        {portfolioUrl && (
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noreferrer"
            className="swiss-btn inline-flex items-center gap-1 rounded-md bg-[var(--emerald)] px-3 py-1.5 text-xs font-extrabold text-slate-950"
          >
            Portfolio <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

export function HackathonDetailModal({
  item,
  updatingFee,
  onToggleFee,
  onClose,
}: {
  item: HackathonRegistration;
  updatingFee: boolean;
  onToggleFee: (item: HackathonRegistration) => void;
  onClose: () => void;
}) {
  const feeAmount = item.isSolo ? "₹50" : "₹80";
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="swiss-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[11px] font-extrabold uppercase ${psBadgeClass(item.psCategory)}`}>
              {item.psShortLabel}
            </span>
            <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2 py-0.5 text-[11px] font-extrabold uppercase">
              {item.isSolo ? "SOLO" : "DUO"}
            </span>
            <span
              className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[11px] font-extrabold uppercase ${
                item.fee_paid ? "bg-[var(--emerald)] text-slate-950" : "bg-[var(--orange)] text-slate-950"
              }`}
            >
              {item.fee_paid ? "FEE PAID" : "UNPAID"}
            </span>
            <span className="text-[11px] font-bold text-[var(--muted)]">
              {formatIstDateTime(item.created_at)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-[var(--ink)] bg-[var(--panel)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{item.team_name}</h2>

        <button
          type="button"
          disabled={updatingFee}
          onClick={() => onToggleFee(item)}
          className={`swiss-btn mt-4 w-full rounded-lg px-4 py-2.5 text-sm font-extrabold disabled:opacity-60 ${
            item.fee_paid ? "bg-[var(--panel)] text-[var(--ink)]" : "bg-[var(--emerald)] text-slate-950"
          }`}
        >
          {updatingFee
            ? "Updating Payment..."
            : item.fee_paid
            ? "Mark Fee as Unpaid"
            : `Mark Reg Fee Paid (${feeAmount}) ✓`}
        </button>

        <div className="mt-4 space-y-3">
          <InfoBlock title="Problem Statement" lines={[item.problem_statement]} />
          <MemberBlock title={item.isSolo ? "Builder (Solo Entry)" : "Member 1 (Team Lead)"} member={item.member1} />
          {item.member2 ? (
            <MemberBlock title="Member 2 (Partner)" member={item.member2} />
          ) : (
            <InfoBlock title="Member 2 (Partner)" lines={["Solo participation — no second teammate."]} />
          )}
          {item.idea && <InfoBlock title="Initial Idea / Note" lines={[item.idea]} />}
        </div>
      </div>
    </div>
  );
}

export function OnboardingDetailModal({
  item,
  onClose,
}: {
  item: OnboardingApplication;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="swiss-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[11px] font-extrabold uppercase ${squadBadgeClass(item.team)}`}>
              {item.team}
            </span>
            <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2 py-0.5 text-[11px] font-extrabold uppercase">
              {item.track}
            </span>
            <span className="text-[11px] font-bold text-[var(--muted)]">
              {formatIstDateTime(item.created_at)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-[var(--ink)] bg-[var(--panel)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">{item.name}</h2>

        <div className="mt-4 space-y-3">
          <InfoBlock
            title="Basic Info"
            lines={[`Age / City: ${item.age} · ${item.city}`, `Discord: ${item.discord}`]}
          />
          <InfoBlock
            title="Academics & Hobbies"
            lines={[
              `Institution: ${item.college}`,
              `Course / Stream: ${item.course} · ${item.stream}`,
              `Hobbies: ${item.hobbies}`,
            ]}
          />
          {(item.why_join || item.team_job) && (
            <InfoBlock
              title="Squad Application"
              lines={[
                ...(item.team_job ? [`Role Offered: ${item.team_job}`] : []),
                ...(item.why_join ? [`Why Join: ${item.why_join}`] : []),
              ]}
            />
          )}
          <InfoBlock title="Short Note" lines={[item.note]} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <CopyChip value={item.email} label="Email" />
          {item.mobile && item.mobile !== "Not provided" && (
            <CopyChip value={item.mobile} label="Phone" />
          )}
        </div>
      </div>
    </div>
  );
}

export function ProfileModal({
  user,
  theme,
  onToggleTheme,
  onSaveName,
  onSignOut,
  onClose,
}: {
  user: WorkspaceUser;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onSaveName: (name: string) => Promise<void>;
  onSignOut: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(getDisplayName(user));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const role = (user.app_metadata?.role || "admin").toUpperCase();
  const initial = (getDisplayName(user)[0] || "Z").toUpperCase();

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFeedback({ ok: false, text: "Display name cannot be empty." });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await onSaveName(trimmed);
      setFeedback({ ok: true, text: "Profile updated ✓" });
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : "Could not update profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="swiss-card w-full max-w-md rounded-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[var(--ink)] bg-[var(--purple)] font-display text-2xl font-extrabold text-white">
              {initial}
            </div>
            <div>
              <div className="font-display text-lg font-extrabold leading-tight">
                {getDisplayName(user)}
              </div>
              <div className="text-xs font-semibold text-[var(--muted)]">{user.email}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-[var(--ink)] bg-[var(--panel)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded border-2 border-[var(--ink)] bg-[var(--purple)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
            {role}
          </span>
          <span className="rounded border-2 border-[var(--ink)] bg-[var(--emerald)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-slate-950">
            PLATFORM: WEB
          </span>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-3 rounded-xl border-2 border-[var(--border)] bg-[var(--panel-alt)] p-4">
          <label className="block text-xs font-extrabold uppercase tracking-wider">
            Display Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-[var(--purple)]"
            />
          </label>
          {feedback && (
            <div className={`text-xs font-extrabold ${feedback.ok ? "text-[var(--emerald)]" : "text-red-500"}`}>
              {feedback.text}
            </div>
          )}
          <button
            type="submit"
            disabled={saving}
            className="swiss-btn w-full rounded-lg bg-[var(--ink)] px-4 py-2 text-xs font-extrabold text-[var(--bg)] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="swiss-btn inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--panel)] px-3 py-2 text-xs font-extrabold"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="swiss-btn inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--purple)] px-3 py-2 text-xs font-extrabold text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
