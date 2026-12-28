"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Copy, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { PROBLEM_STATEMENTS, ZYRON_LINKS } from "@/data/zyron";
import { useRegistrationCountdown } from "@/components/RegistrationCountdown";

const SB_URL = "https://rwcrgwpvrjvadmahyrfm.supabase.co/rest/v1/zyron_hackathon_registrations";
const SB_KEY = "sb_publishable_HDGySOuAFOffxp8njgXqnw_L6dweHq2";
const DC_URL = "https://ms-arc.onrender.com/api/hackathon-register";
const CAP_URL = "https://ms-arc.onrender.com/api/captcha";

const FALLBACK_CAPTCHAS = [
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_1.jpg", h: "48ca605b0ba1e119f5a082c818e3864283aedbc68c65b253755a56943c13cda8" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_2.jpg", h: "2011d84e24fb30b9cfaa7037dd2e424cadff2559fc5af4ae8e0a84e53bf90d0e" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_3.jpg", h: "58098c9545df7e2e7b99940f6ea5a8c20ce3f21e6c0c588af3865652c11b6b00" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_4.jpg", h: "f6119e5fc5d2f2dc8dd0cf263a1a8d55b10eb24907e3c4f83298bcfd4a84b459" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_5.jpg", h: "72dd6ceb830f7c33bd4f46d0a34911e6a20840a64d4ac9158ed6beb0a5a05bcd" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_6.jpg", h: "32ea49b2b37afa397886c2a06a5dd1c4c9eb35c95a4a7e7b66aed53310d78022" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_7.jpg", h: "58107b6db484f1440bc10cafb5a3597524f5ccc483dc8425f2be8b9c31eba476" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_8.jpg", h: "16eea86a52bb051ce2984f7aa3e752dd55d129b5923b5518b2819a6a3449165d" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_9.jpg", h: "6b2754322245742a4b73cdf55d61e56af0d3c25c0546d7b574b90f19ebb943f8" },
  { u: "https://raw.githubusercontent.com/bharat-saxena/captcha-images/refs/heads/main/a/captcha_10.jpg", h: "8087d472cb77048afb8fc04a38868beea438558cb7b53158cef188a8933118d6" },
];

const GRADES = [
  "8th Grade",
  "9th Grade",
  "10th Grade",
  "11th Grade",
  "12th Grade",
  "1st Year (College)",
  "Beginner Freelancer (Just Started)",
];

const GENDERS = ["Male", "Female", "Non-binary", "Prefer not to say"];

type CaptchaState =
  | { mode: "server"; nonce: string; ts: number; sig: string; imgUrl: string }
  | { mode: "local"; hash: string; imgUrl: string }
  | null;

interface MemberState {
  name: string;
  age: string;
  gender: string;
  email: string;
  phone: string;
  school: string;
  grade: string;
  portfolio: string;
}

const emptyMember = (): MemberState => ({
  name: "",
  age: "",
  gender: "",
  email: "",
  phone: "",
  school: "",
  grade: "",
  portfolio: "",
});

async function sha256Hex(str: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function ForgeRegisterPage() {
  const reg = useRegistrationCountdown();
  const startedAtRef = useRef<number>(Date.now());
  const [mode, setMode] = useState<"solo" | "duo">("duo");
  const [teamName, setTeamName] = useState("");
  const [selectedPs, setSelectedPs] = useState("1");
  const [customPs, setCustomPs] = useState("");
  const [m1, setM1] = useState<MemberState>(emptyMember);
  const [m2, setM2] = useState<MemberState>(emptyMember);
  const [idea, setIdea] = useState("");
  const [website, setWebsite] = useState("");

  const [capState, setCapState] = useState<CaptchaState>(null);
  const [capAns, setCapAns] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneSummary, setDoneSummary] = useState<string | null>(null);
  const [doneSub, setDoneSub] = useState("");
  const [copied, setCopied] = useState(false);

  const loadCaptcha = useCallback(async () => {
    setCapAns("");
    try {
      const r = await fetch(CAP_URL);
      if (!r.ok) throw new Error("Server captcha unavailable");
      const d = await r.json();
      setCapState({ mode: "server", nonce: d.nonce, ts: d.ts, sig: d.sig, imgUrl: d.image_url });
    } catch {
      const item = FALLBACK_CAPTCHAS[Math.floor(Math.random() * FALLBACK_CAPTCHAS.length)];
      setCapState({ mode: "local", hash: item.h, imgUrl: item.u });
    }
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  const activePsObj =
    PROBLEM_STATEMENTS[selectedPs === "custom" ? 3 : Math.max(0, Number(selectedPs) - 1)] ??
    PROBLEM_STATEMENTS[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || doneSummary) return;
    setErr("");

    let psValue = selectedPs;
    if (selectedPs === "custom") {
      if (!customPs.trim()) {
        setErr("Please enter your custom problem statement.");
        return;
      }
      psValue = `Custom PS: ${customPs.trim()}`;
    }

    if (!teamName.trim()) {
      setErr(mode === "solo" ? "Enter your Team / Builder Name." : "Enter your Duo Team Name.");
      return;
    }

    const membersToCheck =
      mode === "solo"
        ? ([["Member 1", m1]] as const)
        : ([
            ["Member 1", m1],
            ["Member 2", m2],
          ] as const);

    for (const [label, m] of membersToCheck) {
      if (!m.name.trim() || !m.email.trim() || !m.age.trim() || !m.gender || !m.phone.trim() || !m.school.trim() || !m.grade) {
        setErr(`Please complete all required fields for ${label}.`);
        return;
      }
      const ageNum = Number(m.age);
      if (!Number.isInteger(ageNum) || ageNum < 14 || ageNum > 99) {
        setErr(`Minimum age is 14 for ${label}.`);
        return;
      }
      if (m.grade === "Beginner Freelancer (Just Started)" && !m.portfolio.trim()) {
        setErr(`Portfolio URL is required for ${label} (Beginner Freelancer).`);
        return;
      }
      if (m.portfolio.trim() && !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(m.portfolio.trim())) {
        setErr(`Portfolio for ${label} must be a valid http(s) URL.`);
        return;
      }
    }

    if (mode === "duo" && m1.email.trim().toLowerCase() === m2.email.trim().toLowerCase()) {
      setErr("Member 1 and Member 2 must be two different people for a Duo entry.");
      return;
    }

    const ans = capAns.trim().toUpperCase();
    if (!ans) {
      setErr("Please enter the CAPTCHA characters shown.");
      return;
    }
    if (!capState) {
      setErr("CAPTCHA is still loading. Please wait or click Refresh.");
      return;
    }

    if (capState.mode === "local") {
      const h = await sha256Hex(ans);
      if (h !== capState.hash) {
        setErr("Incorrect CAPTCHA code. Please try again.");
        loadCaptcha();
        return;
      }
    }

    const payload = {
      team_name: teamName.trim(),
      problem_statement: psValue,
      member1_name: m1.name.trim(),
      member1_age: Number(m1.age),
      member1_gender: m1.gender,
      member1_email: m1.email.trim(),
      member1_phone: m1.phone.trim(),
      member1_school: m1.school.trim(),
      member1_grade: m1.grade,
      member1_portfolio: m1.portfolio.trim() || null,
      member2_name: mode === "duo" ? m2.name.trim() : null,
      member2_age: mode === "duo" ? Number(m2.age) : null,
      member2_gender: mode === "duo" ? m2.gender : null,
      member2_email: mode === "duo" ? m2.email.trim() : null,
      member2_phone: mode === "duo" ? m2.phone.trim() : null,
      member2_school: mode === "duo" ? m2.school.trim() : null,
      member2_grade: mode === "duo" ? m2.grade : null,
      member2_portfolio: mode === "duo" ? m2.portfolio.trim() || null : null,
      idea: idea.trim() || null,
    };

    setSubmitting(true);
    try {
      if (capState.mode === "server") {
        const dcRes = await fetch(DC_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            website,
            form_started_at: startedAtRef.current,
            captcha_nonce: capState.nonce,
            captcha_ts: capState.ts,
            captcha_sig: capState.sig,
            captcha_answer: ans,
          }),
        });
        if (!dcRes.ok) {
          const j = await dcRes.json().catch(() => ({}));
          if (dcRes.status === 403) loadCaptcha();
          throw new Error(j.error || "Verification failed. Please check the CAPTCHA and try again.");
        }
        setDoneSub(
          `Saved to ZYRON Database & Discord. Jan 9, 2027: Ideathon 12:00 PM ~ 3:00 PM, Buildathon 4:00 PM ~ 11:59 PM, Finale TBA (Registration: FREE — ${mode === "solo" ? "Solo" : "Duo"}).`
        );
      } else {
        setDoneSub(
          `Saved to ZYRON Database. Jan 9, 2027: Ideathon 12:00 PM ~ 3:00 PM, Buildathon 4:00 PM ~ 11:59 PM, Finale TBA (Registration: FREE — ${mode === "solo" ? "Solo" : "Duo"}).`
        );
      }

      const sbRes = await fetch(SB_URL, {
        method: "POST",
        headers: {
          apikey: SB_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(payload),
      });
      if (!sbRes.ok) throw new Error("Could not save to database. Please try again.");

      setDoneSummary(
        `Mode: ${mode === "solo" ? "Solo" : "Duo"}\nTeam: ${payload.team_name}\nTrack: ${payload.problem_statement}\n\nMember 1: ${payload.member1_name} (${payload.member1_age}, ${payload.member1_gender}) · ${payload.member1_school} (${payload.member1_grade})\n${payload.member1_email} · ${payload.member1_phone}${
          payload.member1_portfolio ? `\nPortfolio: ${payload.member1_portfolio}` : ""
        }${
          mode === "duo"
            ? `\n\nMember 2: ${payload.member2_name} (${payload.member2_age}, ${payload.member2_gender}) · ${payload.member2_school} (${payload.member2_grade})\n${payload.member2_email} · ${payload.member2_phone}${
                payload.member2_portfolio ? `\nPortfolio: ${payload.member2_portfolio}` : ""
              }`
            : ""
        }\n\nNote: ${payload.idea || "Not provided"}`
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Could not submit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetAll() {
    setTeamName("");
    setSelectedPs("1");
    setCustomPs("");
    setM1(emptyMember());
    setM2(emptyMember());
    setIdea("");
    setDoneSummary(null);
    setErr("");
    loadCaptcha();
  }

  const inputClass =
    "mt-1.5 w-full rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3.5 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-[var(--purple)]";

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[var(--ink)] pb-5">
        <div>
          <Link href="/" className="text-xs font-extrabold uppercase tracking-widest text-[var(--purple)] hover:underline">
            ← Back to ZYRON Stage
          </Link>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase sm:text-5xl">
            ZY<span className="text-[var(--purple)]">RON</span> FORGE REGISTRATION
          </h1>
          <p className="mt-1 text-xs font-bold text-[var(--muted)] sm:text-sm">
            Solo or Duo • FREE for Everyone • Min. Age 14+ • Class 8th–12th, 1st Year College &amp; Beginner Freelancers
          </p>
        </div>
        <a
          href={ZYRON_LINKS.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="swiss-btn rounded-md bg-[var(--emerald)] px-4 py-2 text-xs font-extrabold text-slate-950"
        >
          Need a Partner? Join WhatsApp →
        </a>
      </div>

      {reg.phase !== "open" && !doneSummary ? (
        <div className="swiss-card space-y-5 rounded-2xl p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded border-2 border-[var(--ink)] bg-[var(--orange)] px-3 py-1 text-xs font-extrabold uppercase text-slate-950">
            <Clock className="h-3.5 w-3.5" />
            {reg.phase === "before" ? "REGISTRATION OPENS DEC 31, 12:00 AM IST" : "REGISTRATION CLOSED"}
          </span>
          <h2 className="font-display text-2xl font-extrabold sm:text-4xl">
            {reg.phase === "before"
              ? "Registration opens Dec 31, 2026 at 12:00 AM IST"
              : "Registration closed on Jan 9, 2027 at 10:00 AM IST"}
          </h2>
          <p className="max-w-2xl text-sm font-medium text-[var(--muted)]">
            {reg.phase === "before"
              ? "Registration is FREE for everyone and runs from Dec 31, 2026 (12:00 AM midnight) to Jan 9, 2027 (10:00 AM IST). Everyone must join the WhatsApp Community [General] group for all updates, doubts, and the Jan 9 (11:00 AM – 12:00 PM IST) Google Meet QnA Webinar link."
              : "Thanks for registering! Join the WhatsApp Community [General] group for the 11:00 AM Google Meet QnA link and live Round 1 updates."}
          </p>

          {reg.phase === "before" && (
            <div className="flex items-center gap-3 font-mono text-2xl font-extrabold sm:text-4xl">
              <span className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-4 py-2.5">
                {reg.hours}<span className="ml-1 text-xs font-sans text-[var(--muted)]">HRS</span>
              </span>
              <span>:</span>
              <span className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-4 py-2.5">
                {reg.minutes}<span className="ml-1 text-xs font-sans text-[var(--muted)]">MIN</span>
              </span>
              <span>:</span>
              <span className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-4 py-2.5">
                {reg.seconds}<span className="ml-1 text-xs font-sans text-[var(--muted)]">SEC</span>
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={ZYRON_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn rounded-md bg-[var(--emerald)] px-5 py-2.5 text-sm font-extrabold text-slate-950"
            >
              Join WhatsApp [General] (Mandatory) →
            </a>
            <Link
              href="/"
              className="swiss-btn rounded-md bg-[var(--panel)] px-5 py-2.5 text-sm font-extrabold"
            >
              Back to Mainpage
            </Link>
          </div>
        </div>
      ) : doneSummary ? (
        <div className="swiss-card rounded-2xl p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded border-2 border-[var(--ink)] bg-[var(--emerald)] px-3 py-1 text-xs font-extrabold uppercase text-slate-950">
            <CheckCircle2 className="h-4 w-4" />
            DUO REGISTERED
          </div>
          <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
            Team {teamName} is locked in!
          </h2>
          <p className="mt-2 text-sm font-medium text-[var(--muted)]">{doneSub}</p>

          <pre className="mt-5 overflow-x-auto whitespace-pre-wrap rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 font-mono text-xs font-semibold">
            {doneSummary}
          </pre>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(doneSummary);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-4 py-2 text-xs font-extrabold text-[var(--bg)]"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copied ✓" : "Copy Summary"}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="swiss-btn rounded-md bg-[var(--panel)] px-4 py-2 text-xs font-extrabold"
            >
              Register Another Duo
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs font-bold">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[var(--purple)]">
                <Clock className="h-4 w-4" />
                <span>{reg.label}: {reg.hours}:{reg.minutes}:{reg.seconds} (Closes Jan 9, 2027, 10:00 AM IST)</span>
              </span>
              <a
                href={ZYRON_LINKS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--purple)] underline"
              >
                Join WhatsApp [General] (Mandatory for updates, doubts &amp; 11 AM Meet link) ↗
              </a>
            </div>
          </div>
          <input
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />

          <section className="swiss-card space-y-5 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
              <Users className="h-4 w-4" />
              <span>01 • TEAM &amp; PROBLEM STATEMENT</span>
            </div>

            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider">Participation Mode *</div>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {(["solo", "duo"] as const).map((val) => {
                  const active = mode === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMode(val)}
                      className={`rounded-xl border-2 border-[var(--ink)] p-3 text-left text-xs font-extrabold transition sm:text-sm ${
                        active
                          ? "bg-[var(--ink)] text-[var(--bg)] shadow-[3px_3px_0_var(--purple)]"
                          : "bg-[var(--panel-alt)] hover:bg-[var(--panel)]"
                      }`}
                    >
                      {val === "solo" ? "Solo (1 Member) — FREE" : "Duo (Team of 2) — FREE"}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block text-xs font-extrabold uppercase tracking-wider">
              {mode === "solo" ? "Builder / Team Name *" : "Duo Team Name *"}
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="ByteBuilders"
                className={inputClass}
              />
            </label>

            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider">Choose Problem Statement *</div>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {[
                  { val: "1", ps: PROBLEM_STATEMENTS[0] },
                  { val: "2", ps: PROBLEM_STATEMENTS[1] },
                  { val: "3", ps: PROBLEM_STATEMENTS[2] },
                  { val: "custom", ps: PROBLEM_STATEMENTS[3] },
                ].map(({ val, ps }) => {
                  const active = selectedPs === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSelectedPs(val)}
                      className={`rounded-xl border-2 border-[var(--ink)] p-4 text-left transition ${
                        active
                          ? "bg-[var(--ink)] text-[var(--bg)] shadow-[4px_4px_0_var(--purple)]"
                          : "bg-[var(--panel-alt)] hover:bg-[var(--panel)]"
                      }`}
                    >
                      <div className="text-[11px] font-extrabold uppercase opacity-75">{ps.code}</div>
                      <div className="mt-1 font-display text-base font-extrabold">{ps.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs leading-relaxed">
              <div><strong>Problem:</strong> {activePsObj.problem}</div>
              <div className="mt-1"><strong>Research:</strong> {activePsObj.researchHint}</div>
              <div className="mt-1"><strong>Build:</strong> {activePsObj.buildIdea}</div>
            </div>

            {selectedPs === "custom" && (
              <label className="block text-xs font-extrabold uppercase tracking-wider">
                Your Custom Problem Statement *
                <textarea
                  rows={2}
                  required
                  value={customPs}
                  onChange={(e) => setCustomPs(e.target.value)}
                  placeholder="Describe the real-world problem your duo wants to solve..."
                  className={inputClass}
                />
              </label>
            )}
          </section>

          {(mode === "solo"
            ? [{ label: "02 • SOLO BUILDER", state: m1, setState: setM1 }]
            : [
                { label: "02 • MEMBER 1 (TEAM LEAD)", state: m1, setState: setM1 },
                { label: "03 • MEMBER 2 (PARTNER)", state: m2, setState: setM2 },
              ]
          ).map(({ label, state, setState }) => {
            const pfRequired = state.grade === "Beginner Freelancer (Just Started)";
            return (
              <section key={label} className="swiss-card space-y-4 rounded-2xl p-6 sm:p-8">
                <div className="text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                  {label}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Full Name *
                    <input
                      type="text"
                      required
                      value={state.name}
                      onChange={(e) => setState((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Aarav Sharma"
                      className={inputClass}
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs font-extrabold uppercase tracking-wider">
                      Age (14+) *
                      <input
                        type="number"
                        min={14}
                        max={99}
                        required
                        value={state.age}
                        onChange={(e) => setState((prev) => ({ ...prev, age: e.target.value }))}
                        placeholder="16"
                        className={inputClass}
                      />
                    </label>
                    <label className="block text-xs font-extrabold uppercase tracking-wider">
                      Gender *
                      <select
                        required
                        value={state.gender}
                        onChange={(e) => setState((prev) => ({ ...prev, gender: e.target.value }))}
                        className={inputClass}
                      >
                        <option value="">Select</option>
                        {GENDERS.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Email *
                    <input
                      type="email"
                      required
                      value={state.email}
                      onChange={(e) => setState((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="aarav@example.com"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Phone / WhatsApp *
                    <input
                      type="tel"
                      required
                      value={state.phone}
                      onChange={(e) => setState((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    School / College *
                    <input
                      type="text"
                      required
                      value={state.school}
                      onChange={(e) => setState((prev) => ({ ...prev, school: e.target.value }))}
                      placeholder="DPS / IIIT / Self-Taught"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Eligibility Category *
                    <select
                      required
                      value={state.grade}
                      onChange={(e) => setState((prev) => ({ ...prev, grade: e.target.value }))}
                      className={inputClass}
                    >
                      <option value="">Select eligible level</option>
                      {GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                    Portfolio / GitHub URL {pfRequired ? "*" : <span className="text-[var(--muted)]">(optional unless Freelancer)</span>}
                    <input
                      type="url"
                      required={pfRequired}
                      value={state.portfolio}
                      onChange={(e) => setState((prev) => ({ ...prev, portfolio: e.target.value }))}
                      placeholder="https://github.com/username"
                      className={inputClass}
                    />
                  </label>
                </div>
              </section>
            );
          })}

          <section className="swiss-card space-y-5 rounded-2xl p-6 sm:p-8">
            <label className="block text-xs font-extrabold uppercase tracking-wider">
              Initial Idea / Note <span className="text-[var(--muted)]">(optional)</span>
              <textarea
                rows={2}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Any quick note about what your duo plans to explore..."
                className={inputClass}
              />
            </label>

            <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--purple)]">
                <ShieldCheck className="h-4 w-4" />
                <span>Human Verification (CAPTCHA) *</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  {capState?.imgUrl ? (
                    <img
                      src={capState.imgUrl}
                      alt="CAPTCHA verification"
                      className="h-14 w-40 rounded-lg border-2 border-[var(--ink)] bg-white object-contain"
                    />
                  ) : (
                    <div className="flex h-14 w-40 items-center justify-center rounded-lg border-2 border-[var(--ink)] bg-white text-xs font-bold text-slate-500">
                      Loading...
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={loadCaptcha}
                    className="swiss-btn inline-flex h-10 items-center gap-1 rounded-md bg-[var(--panel)] px-3 text-xs font-extrabold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={capAns}
                  onChange={(e) => setCapAns(e.target.value.toUpperCase())}
                  placeholder="ENTER CODE"
                  className="min-w-[180px] flex-1 rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3.5 py-2.5 font-mono text-sm font-bold uppercase tracking-widest outline-none focus:ring-2 focus:ring-[var(--purple)]"
                />
              </div>
            </div>

            {err && <p className="text-xs font-extrabold text-red-600">{err}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="swiss-btn w-full rounded-md bg-[var(--ink)] py-3 text-sm font-extrabold text-[var(--bg)] disabled:opacity-50"
            >
              {submitting ? "Verifying & Submitting..." : "Submit Registration →"}
            </button>
          </section>
        </form>
      )}
    </div>
  );
}
