export const SUPABASE_URL = "https://rwcrgwpvrjvadmahyrfm.supabase.co";
export const SUPABASE_KEY = "sb_publishable_HDGySOuAFOffxp8njgXqnw_L6dweHq2";
const SESSION_KEY = "zyron_workspace_session_v1";
const LAST_USER_KEY = "zyron_workspace_last_user_v1";

export type ProblemStatementCategory = "all" | "ps01" | "ps02" | "ps03" | "custom";

export interface LastLoginPreview {
  name: string;
  email: string;
  avatar_url: string | null;
}

export interface WorkspaceUser {
  id: string;
  email: string;
  app_metadata?: { role?: string };
  user_metadata?: {
    full_name?: string;
    display_name?: string;
    avatar_url?: string;
  };
}

export interface WorkspaceSession {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  user: WorkspaceUser;
}

export interface HackathonMember {
  name: string;
  age: number | null;
  gender: string | null;
  email: string;
  phone: string;
  school: string;
  grade: string;
  portfolio: string | null;
}

export interface HackathonRegistration {
  id: string;
  created_at: string;
  team_name: string;
  problem_statement: string;
  member1: HackathonMember;
  member2: HackathonMember | null;
  idea: string | null;
  fee_paid: boolean;
  isSolo: boolean;
  psCategory: Exclude<ProblemStatementCategory, "all">;
  psShortLabel: string;
}

export interface OnboardingApplication {
  id: string;
  created_at: string;
  discord: string;
  name: string;
  age: string;
  city: string;
  email: string;
  mobile: string;
  college: string;
  course: string;
  stream: string;
  hobbies: string;
  note: string;
  track: string;
  team: string;
  why_join: string | null;
  team_job: string | null;
}

export class WorkspaceApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.status = status;
  }
}

function str(v: unknown, fallback = ""): string {
  const s = v == null ? "" : String(v).trim();
  return s || fallback;
}

function optStr(v: unknown): string | null {
  const s = v == null ? "" : String(v).trim();
  return s || null;
}

function parseIntOpt(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  const n = Number.parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? n : null;
}

function classifyPs(raw: string): {
  psCategory: Exclude<ProblemStatementCategory, "all">;
  psShortLabel: string;
} {
  const v = raw.trim();
  if (v === "1") return { psCategory: "ps01", psShortLabel: "PS 01" };
  if (v === "2") return { psCategory: "ps02", psShortLabel: "PS 02" };
  if (v === "3") return { psCategory: "ps03", psShortLabel: "PS 03" };
  return { psCategory: "custom", psShortLabel: "CUSTOM PS" };
}

function mapHackathonRow(row: Record<string, unknown>): HackathonRegistration {
  const psRaw = str(row.problem_statement);
  const { psCategory, psShortLabel } = classifyPs(psRaw);
  const m2Name = optStr(row.member2_name);
  const m2Email = optStr(row.member2_email);
  const isSolo = !m2Name && !m2Email;

  return {
    id: str(row.id),
    created_at: str(row.created_at),
    team_name: str(row.team_name, "Unnamed Team"),
    problem_statement: psRaw,
    member1: {
      name: str(row.member1_name),
      age: parseIntOpt(row.member1_age),
      gender: optStr(row.member1_gender),
      email: str(row.member1_email),
      phone: str(row.member1_phone),
      school: str(row.member1_school),
      grade: str(row.member1_grade),
      portfolio: optStr(row.member1_portfolio),
    },
    member2: isSolo
      ? null
      : {
          name: m2Name ?? "",
          age: parseIntOpt(row.member2_age),
          gender: optStr(row.member2_gender),
          email: m2Email ?? "",
          phone: str(row.member2_phone),
          school: str(row.member2_school),
          grade: str(row.member2_grade),
          portfolio: optStr(row.member2_portfolio),
        },
    idea: optStr(row.idea),
    fee_paid: row.fee_paid === true,
    isSolo,
    psCategory,
    psShortLabel,
  };
}

function mapOnboardingRow(row: Record<string, unknown>): OnboardingApplication {
  return {
    id: str(row.id),
    created_at: str(row.created_at),
    discord: str(row.discord, "Not provided"),
    name: str(row.name),
    age: str(row.age),
    city: str(row.city),
    email: str(row.email),
    mobile: str(row.mobile, "Not provided"),
    college: str(row.college),
    course: str(row.course),
    stream: str(row.stream),
    hobbies: str(row.hobbies),
    note: str(row.note),
    track: str(row.track),
    team: str(row.team),
    why_join: optStr(row.why_join),
    team_job: optStr(row.team_job),
  };
}

export function loadStoredSession(): WorkspaceSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceSession;
    if (!parsed?.access_token || !parsed?.refresh_token || !parsed?.user?.id) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: WorkspaceSession | null) {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      saveLastLoginPreview(session.user);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function saveLastLoginPreview(user: WorkspaceUser) {
  if (typeof window === "undefined") return;
  try {
    const preview: LastLoginPreview = {
      name: getDisplayName(user),
      email: user.email,
      avatar_url: getAvatarUrl(user),
    };
    window.localStorage.setItem(LAST_USER_KEY, JSON.stringify(preview));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLastLoginPreview(): LastLoginPreview | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastLoginPreview;
    if (!parsed?.email) return null;
    return {
      name: str(parsed.name, parsed.email),
      email: parsed.email,
      avatar_url: safeExternalUrl(parsed.avatar_url ?? null),
    };
  } catch {
    return null;
  }
}

function authHeaders(accessToken?: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    "Content-Type": "application/json",
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<WorkspaceSession> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email: email.trim(), password }),
  });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const msg =
      str(body.error_description) ||
      str(body.msg) ||
      "Invalid email or password.";
    throw new WorkspaceApiError(msg, res.status);
  }
  const session: WorkspaceSession = {
    access_token: str(body.access_token),
    refresh_token: str(body.refresh_token),
    expires_at: typeof body.expires_at === "number" ? body.expires_at : undefined,
    user: body.user as WorkspaceUser,
  };
  saveStoredSession(session);
  return session;
}

export async function refreshSession(
  refreshToken: string
): Promise<WorkspaceSession> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) {
    saveStoredSession(null);
    throw new WorkspaceApiError("Session expired. Please sign in again.", res.status);
  }
  const body = (await res.json()) as Record<string, unknown>;
  const session: WorkspaceSession = {
    access_token: str(body.access_token),
    refresh_token: str(body.refresh_token),
    expires_at: typeof body.expires_at === "number" ? body.expires_at : undefined,
    user: body.user as WorkspaceUser,
  };
  saveStoredSession(session);
  return session;
}

export async function signOutSession(accessToken?: string) {
  saveStoredSession(null);
  if (!accessToken) return;
  try {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: authHeaders(accessToken),
    });
  } catch {
    // Local session is already cleared
  }
}

export async function updateProfile(
  accessToken: string,
  updates: { fullName?: string; avatarUrl?: string | null }
): Promise<WorkspaceUser> {
  const data: Record<string, string | null> = {};
  if (updates.fullName !== undefined) {
    const trimmed = updates.fullName.trim();
    data.full_name = trimmed;
    data.display_name = trimmed;
  }
  if (updates.avatarUrl !== undefined) {
    data.avatar_url = updates.avatarUrl;
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ data }),
  });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new WorkspaceApiError(
      str(body.msg) || "Could not update profile right now.",
      res.status
    );
  }
  return body as unknown as WorkspaceUser;
}

export async function uploadAvatarToCatbox(
  accessToken: string,
  file: File
): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/avatar/upload", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: fd,
  });
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new WorkspaceApiError(body.error || "Could not upload avatar.", res.status);
  }
  return body.url;
}

export async function fetchHackathonRegistrations(
  accessToken: string
): Promise<HackathonRegistration[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/zyron_hackathon_registrations?select=*&order=created_at.desc&limit=500`,
    { headers: authHeaders(accessToken) }
  );
  if (res.status === 401) {
    throw new WorkspaceApiError("Session expired. Please sign in again.", 401);
  }
  if (res.status === 403) {
    throw new WorkspaceApiError("Your account lacks permission to read submissions.", 403);
  }
  if (!res.ok) {
    throw new WorkspaceApiError("Could not load Forge submissions right now.", res.status);
  }
  const rows = (await res.json()) as Record<string, unknown>[];
  return rows.map(mapHackathonRow);
}

export async function fetchOnboardingApplications(
  accessToken: string
): Promise<OnboardingApplication[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/zyron_onboarding_applications?select=*&order=created_at.desc&limit=500`,
    { headers: authHeaders(accessToken) }
  );
  if (res.status === 401) {
    throw new WorkspaceApiError("Session expired. Please sign in again.", 401);
  }
  if (res.status === 403) {
    throw new WorkspaceApiError("Your account lacks permission to read applications.", 403);
  }
  if (!res.ok) {
    throw new WorkspaceApiError("Could not load onboarding applications right now.", res.status);
  }
  const rows = (await res.json()) as Record<string, unknown>[];
  return rows.map(mapOnboardingRow);
}

export async function updateFeePaid(
  accessToken: string,
  id: string,
  feePaid: boolean
): Promise<void> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/zyron_hackathon_registrations?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { ...authHeaders(accessToken), Prefer: "return=minimal" },
      body: JSON.stringify({ fee_paid: feePaid }),
    }
  );
  if (res.status === 401) {
    throw new WorkspaceApiError("Session expired. Please sign in again.", 401);
  }
  if (res.status === 403) {
    throw new WorkspaceApiError("Your account lacks permission to update payment status.", 403);
  }
  if (!res.ok) {
    throw new WorkspaceApiError("Could not update payment status.", res.status);
  }
}

export function formatIstDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d) + " IST"
  );
}

export function safeExternalUrl(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(candidate);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
    return null;
  } catch {
    return null;
  }
}

export function getDisplayName(user: WorkspaceUser): string {
  return (
    user.user_metadata?.full_name?.trim() ||
    user.user_metadata?.display_name?.trim() ||
    user.email ||
    "ZYRON Staff"
  );
}

export function getAvatarUrl(user: WorkspaceUser): string | null {
  return safeExternalUrl(user.user_metadata?.avatar_url ?? null);
}
