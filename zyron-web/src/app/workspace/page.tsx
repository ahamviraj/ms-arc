"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  UserCircle2,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/ThemeProvider";
import {
  HackathonDetailModal,
  OnboardingDetailModal,
  ProfileModal,
  psBadgeClass,
  squadBadgeClass,
} from "@/components/workspace/WorkspaceModals";
import {
  fetchHackathonRegistrations,
  fetchOnboardingApplications,
  formatIstDateTime,
  getAvatarUrl,
  getDisplayName,
  loadLastLoginPreview,
  loadStoredSession,
  refreshSession,
  saveStoredSession,
  signInWithPassword,
  signOutSession,
  updateFeePaid,
  updateProfile,
  uploadAvatarToCatbox,
  WorkspaceApiError,
  type HackathonRegistration,
  type LastLoginPreview,
  type OnboardingApplication,
  type ProblemStatementCategory,
  type WorkspaceSession,
} from "@/lib/workspace-supabase";

const PS_CHIPS: { value: ProblemStatementCategory; label: string }[] = [
  { value: "all", label: "All Tracks" },
  { value: "ps01", label: "PS 01" },
  { value: "ps02", label: "PS 02" },
  { value: "ps03", label: "PS 03" },
  { value: "custom", label: "Custom PS" },
];

const SQUAD_CHIPS = [
  "All",
  "Tech",
  "Non-Tech",
  "Zyron Arc",
  "Zyron Astra",
  "Zyron X",
  "Zyron Nexus",
  "Just here to chill & socialize",
];

export default function WorkspacePage() {
  const { theme, toggleTheme } = useApp();
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState<WorkspaceSession | null>(null);
  const [lastUser, setLastUser] = useState<LastLoginPreview | null>(null);

  // Login form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Data state
  const [tab, setTab] = useState<"forge" | "onboard">("forge");
  const [hackathonRows, setHackathonRows] = useState<HackathonRegistration[]>([]);
  const [onboardingRows, setOnboardingRows] = useState<OnboardingApplication[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [psFilter, setPsFilter] = useState<ProblemStatementCategory>("all");
  const [feeFilter, setFeeFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [modeFilter, setModeFilter] = useState<"all" | "solo" | "duo">("all");
  const [squadFilter, setSquadFilter] = useState("All");

  // Modals
  const [selectedForge, setSelectedForge] = useState<HackathonRegistration | null>(null);
  const [selectedOnboard, setSelectedOnboard] = useState<OnboardingApplication | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [updatingFeeId, setUpdatingFeeId] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setQuery(searchInput.trim().toLowerCase()), 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleSignOut = useCallback(async () => {
    const token = session?.access_token;
    setSession(null);
    setHackathonRows([]);
    setOnboardingRows([]);
    setSelectedForge(null);
    setSelectedOnboard(null);
    setProfileOpen(false);
    await signOutSession(token);
  }, [session?.access_token]);

  const loadData = useCallback(
    async (activeSession: WorkspaceSession) => {
      setDataLoading(true);
      setDataError("");
      try {
        const [hack, onb] = await Promise.all([
          fetchHackathonRegistrations(activeSession.access_token),
          fetchOnboardingApplications(activeSession.access_token),
        ]);
        setHackathonRows(hack);
        setOnboardingRows(onb);
      } catch (err) {
        if (err instanceof WorkspaceApiError && err.status === 401) {
          try {
            const refreshed = await refreshSession(activeSession.refresh_token);
            setSession(refreshed);
            const [hack, onb] = await Promise.all([
              fetchHackathonRegistrations(refreshed.access_token),
              fetchOnboardingApplications(refreshed.access_token),
            ]);
            setHackathonRows(hack);
            setOnboardingRows(onb);
            return;
          } catch {
            setSession(null);
            setAuthError("Session expired. Please sign in again.");
            return;
          }
        }
        setDataError(err instanceof Error ? err.message : "Could not load submissions.");
      } finally {
        setDataLoading(false);
      }
    },
    []
  );

  // Restore stored session on mount
  useEffect(() => {
    const preview = loadLastLoginPreview();
    if (preview) {
      setLastUser(preview);
      setEmail((prev) => prev || preview.email);
    }
    const stored = loadStoredSession();
    if (!stored) {
      setBooting(false);
      return;
    }
    setSession(stored);
    setBooting(false);
    loadData(stored);
  }, [loadData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const next = await signInWithPassword(email, password);
      setPassword("");
      setSession(next);
      await loadData(next);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleToggleFee(item: HackathonRegistration) {
    if (!session) return;
    const next = !item.fee_paid;
    setUpdatingFeeId(item.id);
    try {
      await updateFeePaid(session.access_token, item.id, next);
      setHackathonRows((prev) =>
        prev.map((r) => (r.id === item.id ? { ...r, fee_paid: next } : r))
      );
      setSelectedForge((prev) => (prev && prev.id === item.id ? { ...prev, fee_paid: next } : prev));
      showToast(next ? `Marked ${item.team_name} as FEE PAID ✓` : `Marked ${item.team_name} as UNPAID`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update payment status.");
    } finally {
      setUpdatingFeeId(null);
    }
  }

  async function handleSaveProfile(updates: { fullName?: string; avatarUrl?: string | null }) {
    if (!session) return;
    const updatedUser = await updateProfile(session.access_token, updates);
    const updatedSession = { ...session, user: updatedUser };
    saveStoredSession(updatedSession);
    setSession(updatedSession);
    setLastUser({
      name: getDisplayName(updatedUser),
      email: updatedUser.email,
      avatar_url: getAvatarUrl(updatedUser),
    });
  }

  async function handleUploadAvatar(file: File): Promise<string> {
    if (!session) throw new Error("Not signed in.");
    return uploadAvatarToCatbox(session.access_token, file);
  }

  const stats = useMemo(() => {
    const paid = hackathonRows.filter((r) => r.fee_paid).length;
    const solo = hackathonRows.filter((r) => r.isSolo).length;
    const duo = hackathonRows.length - solo;
    return {
      totalForge: hackathonRows.length,
      paid,
      unpaid: hackathonRows.length - paid,
      solo,
      duo,
      totalOnboard: onboardingRows.length,
    };
  }, [hackathonRows, onboardingRows]);

  const filteredForge = useMemo(() => {
    return hackathonRows.filter((r) => {
      if (psFilter !== "all" && r.psCategory !== psFilter) return false;
      if (feeFilter === "paid" && !r.fee_paid) return false;
      if (feeFilter === "unpaid" && r.fee_paid) return false;
      if (modeFilter === "solo" && !r.isSolo) return false;
      if (modeFilter === "duo" && r.isSolo) return false;
      if (!query) return true;
      const hay = `${r.team_name} ${r.member1.name} ${r.member1.email} ${r.member1.school} ${
        r.member2 ? `${r.member2.name} ${r.member2.email} ${r.member2.school}` : ""
      } ${r.problem_statement}`.toLowerCase();
      return hay.includes(query);
    });
  }, [hackathonRows, psFilter, feeFilter, modeFilter, query]);

  const filteredOnboard = useMemo(() => {
    return onboardingRows.filter((r) => {
      if (squadFilter !== "All") {
        if (squadFilter === "Tech" || squadFilter === "Non-Tech") {
          if (r.track !== squadFilter) return false;
        } else if (r.team !== squadFilter) {
          return false;
        }
      }
      if (!query) return true;
      const hay = `${r.name} ${r.email} ${r.college} ${r.city} ${r.discord} ${r.team}`.toLowerCase();
      return hay.includes(query);
    });
  }, [onboardingRows, squadFilter, query]);

  if (booting) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="swiss-card rounded-xl px-6 py-4 text-sm font-extrabold">
          Loading Zyron Workspace...
        </div>
      </div>
    );
  }

  // Unauthenticated — Login View
  if (!session) {
    return (
      <div className="mx-auto flex min-h-[68vh] max-w-md flex-col justify-center">
        <div className="swiss-card rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <BrandLogo name="zyron" alt="ZYRON" className="h-11 w-11 object-contain" />
            <div>
              <div className="font-display text-2xl font-extrabold leading-none">
                ZY<span className="text-[var(--purple)]">RON</span> WORKSPACE
              </div>
              <div className="mt-1 inline-flex items-center gap-1 rounded border-2 border-[var(--ink)] bg-[var(--orange)] px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-950">
                <Lock className="h-3 w-3" />
                STAFF WORKSPACE • AUTH REQUIRED
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs font-semibold text-[var(--muted)] sm:text-sm">
            Sign in with your authorized ZYRON Core account to view Forge registrations, onboarding applications, and verify entry fee payments.
          </p>

          {lastUser?.avatar_url && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-[var(--border)] bg-[var(--panel-alt)] p-3">
              <img
                src={lastUser.avatar_url}
                alt={lastUser.name}
                className="h-11 w-11 shrink-0 rounded-lg border-2 border-[var(--ink)] object-cover"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold">{lastUser.name}</div>
                <div className="truncate text-[11px] font-semibold text-[var(--muted)]">
                  {lastUser.email}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider">
              Email Address
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@zyron.community"
                className="mt-1.5 w-full rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-[var(--purple)]"
              />
            </label>

            <label className="block text-xs font-extrabold uppercase tracking-wider">
              Password
              <div className="relative mt-1.5">
                <input
                  type={showPw ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3.5 py-2.5 pr-10 text-sm font-semibold outline-none focus:ring-2 focus:ring-[var(--purple)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {authError && (
              <div className="rounded-lg border-2 border-red-600 bg-red-600/10 px-3 py-2 text-xs font-extrabold text-red-600">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="swiss-btn w-full rounded-lg bg-[var(--purple)] px-4 py-3 text-sm font-extrabold uppercase tracking-wider text-white disabled:opacity-60"
            >
              {authLoading ? "Signing In..." : "Sign In to Workspace →"}
            </button>
          </form>

          <div className="mt-5 border-t-2 border-[var(--ink)] pt-4 text-center">
            <Link href="/" className="text-xs font-extrabold text-[var(--purple)] hover:underline">
              ← Back to ZYRON Mainpage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated — Staff Submissions Dashboard
  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[var(--ink)] pb-4">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-widest text-[var(--purple)]">
            STAFF PORTAL • {getDisplayName(session.user)}
          </div>
          <h1 className="font-display text-3xl font-extrabold uppercase sm:text-4xl">
            ZY<span className="text-[var(--purple)]">RON</span> WORKSPACE
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={dataLoading}
            onClick={() => loadData(session)}
            className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--panel)] px-3 py-2 text-xs font-extrabold disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--emerald)] px-3 py-2 text-xs font-extrabold text-slate-950"
          >
            {getAvatarUrl(session.user) ? (
              <img
                src={getAvatarUrl(session.user)!}
                alt={getDisplayName(session.user)}
                className="h-4 w-4 rounded-sm border border-[var(--ink)] object-cover"
              />
            ) : (
              <UserCircle2 className="h-3.5 w-3.5" />
            )}
            Profile
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 py-2 text-xs font-extrabold text-[var(--bg)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Inverted Ticker Strip */}
      <div className="rounded-lg border-2 border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[var(--bg)]">
        {stats.totalForge} FORGE ENTRIES &nbsp;✦&nbsp; {stats.solo} SOLO / {stats.duo} DUO &nbsp;✦&nbsp;{" "}
        {stats.paid} FEE PAID / {stats.unpaid} UNPAID &nbsp;✦&nbsp; {stats.totalOnboard} ONBOARDING APPS
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="swiss-tile rounded-xl bg-[var(--panel)] p-4">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--muted)]">
            Forge Entries
          </div>
          <div className="mt-1 font-display text-3xl font-extrabold">{stats.totalForge}</div>
          <div className="text-[11px] font-bold text-[var(--muted)]">
            {stats.solo} Solo · {stats.duo} Duo
          </div>
        </div>
        <div className="swiss-tile rounded-xl bg-[var(--emerald)] p-4 text-slate-950">
          <div className="text-[10px] font-extrabold uppercase tracking-widest">Fee Paid</div>
          <div className="mt-1 font-display text-3xl font-extrabold">{stats.paid}</div>
          <div className="text-[11px] font-bold">Verified in Supabase</div>
        </div>
        <div className="swiss-tile rounded-xl bg-[var(--orange)] p-4 text-slate-950">
          <div className="text-[10px] font-extrabold uppercase tracking-widest">Unpaid</div>
          <div className="mt-1 font-display text-3xl font-extrabold">{stats.unpaid}</div>
          <div className="text-[11px] font-bold">Awaiting verification</div>
        </div>
        <div className="swiss-tile rounded-xl bg-[var(--purple)] p-4 text-white">
          <div className="text-[10px] font-extrabold uppercase tracking-widest">Onboarding</div>
          <div className="mt-1 font-display text-3xl font-extrabold">{stats.totalOnboard}</div>
          <div className="text-[11px] font-bold">Community apps</div>
        </div>
      </div>

      {/* Tabs + Search + Chips */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTab("forge")}
            className={`swiss-btn rounded-lg px-4 py-2.5 text-sm font-extrabold ${
              tab === "forge" ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--panel)] text-[var(--ink)]"
            }`}
          >
            Forge Entries ({stats.totalForge})
          </button>
          <button
            type="button"
            onClick={() => setTab("onboard")}
            className={`swiss-btn rounded-lg px-4 py-2.5 text-sm font-extrabold ${
              tab === "onboard" ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--panel)] text-[var(--ink)]"
            }`}
          >
            Onboarding ({stats.totalOnboard})
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search team, name, email, school, city, Discord..."
            className="w-full rounded-lg border-2 border-[var(--ink)] bg-[var(--panel)] py-2.5 pl-10 pr-10 text-sm font-semibold outline-none focus:ring-2 focus:ring-[var(--purple)]"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {tab === "forge" ? (
          <div className="flex flex-wrap gap-2">
            {PS_CHIPS.map((c) => {
              const active = psFilter === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setPsFilter(c.value)}
                  className={`rounded-full border-2 border-[var(--ink)] px-3 py-1 text-xs font-extrabold transition ${
                    active ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--panel)] hover:bg-[var(--panel-alt)]"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
            <span className="mx-1 self-center text-[var(--muted)]">|</span>
            {(["all", "paid", "unpaid"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFeeFilter(f)}
                className={`rounded-full border-2 border-[var(--ink)] px-3 py-1 text-xs font-extrabold uppercase transition ${
                  feeFilter === f
                    ? "bg-[var(--emerald)] text-slate-950"
                    : "bg-[var(--panel)] hover:bg-[var(--panel-alt)]"
                }`}
              >
                {f === "all" ? "All Fees" : f}
              </button>
            ))}
            <span className="mx-1 self-center text-[var(--muted)]">|</span>
            {(["all", "solo", "duo"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`rounded-full border-2 border-[var(--ink)] px-3 py-1 text-xs font-extrabold uppercase transition ${
                  modeFilter === m
                    ? "bg-[var(--purple)] text-white"
                    : "bg-[var(--panel)] hover:bg-[var(--panel-alt)]"
                }`}
              >
                {m === "all" ? "All Modes" : m}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {SQUAD_CHIPS.map((sq) => {
              const active = squadFilter === sq;
              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => setSquadFilter(sq)}
                  className={`rounded-full border-2 border-[var(--ink)] px-3 py-1 text-xs font-extrabold transition ${
                    active ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--panel)] hover:bg-[var(--panel-alt)]"
                  }`}
                >
                  {sq === "Just here to chill & socialize" ? "Chill" : sq}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Feed Content */}
      {dataError ? (
        <div className="swiss-card rounded-2xl p-6 text-center">
          <div className="text-sm font-extrabold text-red-600">{dataError}</div>
          <button
            type="button"
            onClick={() => loadData(session)}
            className="swiss-btn mt-4 rounded-lg bg-[var(--ink)] px-4 py-2 text-xs font-extrabold text-[var(--bg)]"
          >
            Retry
          </button>
        </div>
      ) : dataLoading && hackathonRows.length === 0 && onboardingRows.length === 0 ? (
        <div className="swiss-card rounded-2xl p-10 text-center text-sm font-extrabold">
          Fetching submissions from Supabase...
        </div>
      ) : tab === "forge" ? (
        filteredForge.length === 0 ? (
          <div className="swiss-card rounded-2xl p-10 text-center text-sm font-extrabold text-[var(--muted)]">
            No matching Forge submissions found.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredForge.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedForge(item)}
                className="swiss-card cursor-pointer rounded-2xl p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold uppercase ${psBadgeClass(item.psCategory)}`}>
                    {item.psShortLabel}
                  </span>
                  <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2 py-0.5 text-[10px] font-extrabold uppercase">
                    {item.isSolo ? "SOLO • FREE" : "DUO • FREE"}
                  </span>
                  <span
                    className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                      item.fee_paid ? "bg-[var(--emerald)] text-slate-950" : "bg-[var(--orange)] text-slate-950"
                    }`}
                  >
                    {item.fee_paid ? "FEE PAID" : "UNPAID"}
                  </span>
                  <span className="text-[10px] font-bold text-[var(--muted)]">
                    {formatIstDateTime(item.created_at)}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-extrabold">{item.team_name}</h3>
                <div className="mt-2 space-y-1 text-xs font-semibold">
                  <div>
                    1. {item.member1.name} ({item.member1.grade}) · {item.member1.school}
                  </div>
                  {item.member2 ? (
                    <div>
                      2. {item.member2.name} ({item.member2.grade}) · {item.member2.school}
                    </div>
                  ) : (
                    <div className="text-[var(--muted)]">Solo participation</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredOnboard.length === 0 ? (
        <div className="swiss-card rounded-2xl p-10 text-center text-sm font-extrabold text-[var(--muted)]">
          No matching onboarding applications found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredOnboard.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedOnboard(item)}
              className="swiss-card cursor-pointer rounded-2xl p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold uppercase ${squadBadgeClass(item.team)}`}>
                  {item.team}
                </span>
                <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2 py-0.5 text-[10px] font-extrabold uppercase">
                  {item.track}
                </span>
                <span className="text-[10px] font-bold text-[var(--muted)]">
                  {formatIstDateTime(item.created_at)}
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl font-extrabold">{item.name}</h3>
              <div className="mt-1 text-xs font-semibold text-[var(--muted)]">
                {item.college} · {item.city}
              </div>
              <div className="mt-1 text-xs font-semibold">Discord: {item.discord}</div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {selectedForge && (
        <HackathonDetailModal
          item={selectedForge}
          updatingFee={updatingFeeId === selectedForge.id}
          onToggleFee={handleToggleFee}
          onClose={() => setSelectedForge(null)}
        />
      )}
      {selectedOnboard && (
        <OnboardingDetailModal
          item={selectedOnboard}
          onClose={() => setSelectedOnboard(null)}
        />
      )}
      {profileOpen && (
        <ProfileModal
          user={session.user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSaveProfile={handleSaveProfile}
          onUploadAvatar={handleUploadAvatar}
          onSignOut={handleSignOut}
          onClose={() => setProfileOpen(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border-2 border-[var(--ink)] bg-[var(--ink)] px-4 py-2 text-xs font-extrabold text-[var(--bg)] shadow-[4px_4px_0_var(--purple)]">
          {toast}
        </div>
      )}
    </div>
  );
}
