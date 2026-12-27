"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { ZYRON_LINKS } from "@/data/zyron";
import { BrandLogo, type BrandLogoName } from "@/components/BrandLogo";

const SB_URL = "https://rwcrgwpvrjvadmahyrfm.supabase.co/rest/v1/zyron_onboarding_applications";
const SB_KEY = "sb_publishable_HDGySOuAFOffxp8njgXqnw_L6dweHq2";
const DC_URL = "https://ms-arc.onrender.com/api/manual-onboarding";
const CH_URL = "https://ms-arc.onrender.com/api/challenge";

const SQUAD_OPTIONS: { name: string; desc: string; badgeKey: BrandLogoName }[] = [
  { name: "Zyron Arc", desc: "Core builders & innovators", badgeKey: "zyron-arc" },
  { name: "Zyron Astra", desc: "Tech, design & creative minds", badgeKey: "zyron-astra" },
  { name: "Zyron X", desc: "Competitive gaming & experimental", badgeKey: "zyron-x" },
  { name: "Zyron Nexus", desc: "Events, networking & collab", badgeKey: "zyron-nexus" },
  { name: "Just here to chill & socialize", desc: "Hang out, music & gaming rooms", badgeKey: "zyron-general" },
];

const STEPS = ["Start", "About You", "Contact", "Academics", "Track & Squad", "Review"];

function hasZeroBits(buf: ArrayBuffer, bits: number): boolean {
  const b = new Uint8Array(buf);
  const full = bits >> 3;
  const rem = bits & 7;
  for (let i = 0; i < full; i++) {
    if (b[i] !== 0) return false;
  }
  return !rem || (b[full] & ((0xff << (8 - rem)) & 0xff)) === 0;
}

async function solvePow(nonce: string, difficulty: number): Promise<string> {
  const enc = new TextEncoder();
  for (let i = 0; i < 250000; i++) {
    const h = await crypto.subtle.digest("SHA-256", enc.encode(`${nonce}:${i}`));
    if (hasZeroBits(h, difficulty)) return String(i);
  }
  throw new Error("PoW timeout");
}

export default function OnboardPage() {
  const startedAtRef = useRef<number>(Date.now());
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("Check your details below, then click Submit application.");
  const [done, setDone] = useState(false);

  const [discord, setDiscord] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [college, setCollege] = useState("");
  const [course, setCourse] = useState("");
  const [stream, setStream] = useState("");
  const [hobbies, setHobbies] = useState("");
  const [note, setNote] = useState("");
  const [track, setTrack] = useState<"Tech" | "Non-Tech">("Tech");
  const [team, setTeam] = useState("Zyron Arc");
  const [whyJoin, setWhyJoin] = useState("");
  const [teamJob, setTeamJob] = useState("");
  const [website, setWebsite] = useState("");

  const [fbActive, setFbActive] = useState(false);
  const [fbA, setFbA] = useState(0);
  const [fbB, setFbB] = useState(0);
  const [fbAns, setFbAns] = useState("");

  const isSquad = team !== "Just here to chill & socialize";

  const payload = useMemo(
    () => ({
      discord: discord.trim() || "Not provided",
      name: name.trim(),
      age: age.trim(),
      city: city.trim(),
      email: email.trim(),
      mobile: mobile.trim() || "Not provided",
      college: college.trim(),
      course: course.trim(),
      stream: stream.trim(),
      hobbies: hobbies.trim(),
      note: note.trim(),
      track,
      team,
      why_join: isSquad ? whyJoin.trim() : null,
      team_job: isSquad ? teamJob.trim() : null,
    }),
    [discord, name, age, city, email, mobile, college, course, stream, hobbies, note, track, team, whyJoin, teamJob, isSquad]
  );

  function validateStep(idx: number): string | null {
    if (idx === 1) {
      if (!name.trim()) return "Enter your full name.";
      const ageNum = Number(age);
      if (!Number.isInteger(ageNum) || ageNum < 13 || ageNum > 99) return "Enter an age from 13 to 99.";
      if (!city.trim()) return "Enter your city.";
    }
    if (idx === 2) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter a valid email address.";
    }
    if (idx === 3) {
      if (!college.trim() || !course.trim() || !stream.trim() || !hobbies.trim() || !note.trim()) {
        return "Fill in all highlighted academic and intro fields.";
      }
    }
    if (idx === 4) {
      if (isSquad && (!whyJoin.trim() || !teamJob.trim())) {
        return "Share why you want to join this squad and the role you're offering.";
      }
    }
    return null;
  }

  function handleNext(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const msg = validateStep(step);
    if (msg) {
      setErr(msg);
      return;
    }
    const next = Math.min(STEPS.length - 1, step + 1);
    setUnlocked((u) => Math.max(u, next));
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function getProof() {
    const base = { website, form_started_at: startedAtRef.current };
    if (fbActive) {
      if (!fbAns.trim()) throw new Error("Answer the security check above.");
      return { ...base, fallback_a: fbA, fallback_b: fbB, fallback_answer: fbAns.trim() };
    }
    try {
      if (!crypto?.subtle) throw new Error("No WebCrypto");
      const r = await fetch(CH_URL);
      if (!r.ok) throw new Error("Challenge unavailable");
      const ch = await r.json();
      const sol = await solvePow(ch.nonce, ch.difficulty);
      return {
        ...base,
        challenge_nonce: ch.nonce,
        challenge_ts: ch.ts,
        challenge_difficulty: ch.difficulty,
        challenge_sig: ch.sig,
        pow_solution: sol,
      };
    } catch {
      const a = 1 + Math.floor(Math.random() * 12);
      const b = 1 + Math.floor(Math.random() * 12);
      setFbA(a);
      setFbB(b);
      setFbAns("");
      setFbActive(true);
      throw new Error("Complete the quick human check above, then click Submit again.");
    }
  }

  async function handleSubmit() {
    if (submitting || done) return;
    setSubmitting(true);
    setErr("");
    setStatusMsg("Running security check & saving to ZYRON...");
    try {
      const proof = await getProof();
      setStatusMsg("Saving to ZYRON & notifying Discord...");
      const [sbRes, dcRes] = await Promise.all([
        fetch(SB_URL, {
          method: "POST",
          headers: {
            apikey: SB_KEY,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify(payload),
        }),
        fetch(DC_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, ...proof }),
        }),
      ]);
      if (!sbRes.ok) throw new Error(await sbRes.text());
      if (!dcRes.ok) {
        const j = await dcRes.json().catch(() => ({}));
        throw new Error(j.error || "Submission rejected");
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (ex) {
      setStatusMsg(ex instanceof Error ? ex.message : "Could not submit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setStep(0);
    setUnlocked(0);
    setDone(false);
    setErr("");
    setFbActive(false);
    setStatusMsg("Check your details below, then click Submit application.");
    setDiscord("");
    setName("");
    setAge("");
    setCity("");
    setEmail("");
    setMobile("");
    setCollege("");
    setCourse("");
    setStream("");
    setHobbies("");
    setNote("");
    setWhyJoin("");
    setTeamJob("");
  }

  const inputClass =
    "mt-1.5 w-full rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-[var(--purple)]";

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[var(--ink)] pb-5">
        <div>
          <Link href="/" className="text-xs font-extrabold uppercase tracking-widest text-[var(--purple)] hover:underline">
            ← Back to ZYRON Stage
          </Link>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase sm:text-5xl">
            COMMUNITY <span className="text-[var(--purple)]">ONBOARDING</span>
          </h1>
        </div>
        <a
          href={ZYRON_LINKS.terminalOnboarding}
          target="_blank"
          rel="noreferrer"
          className="swiss-btn rounded-md bg-[var(--panel)] px-3.5 py-2 text-xs font-extrabold"
        >
          Prefer Terminal Mode? →
        </a>
      </div>

      {done ? (
        <div className="swiss-card rounded-2xl p-6 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded border-2 border-[var(--ink)] bg-[var(--emerald)] px-3 py-1 text-xs font-extrabold uppercase text-slate-950">
            <CheckCircle2 className="h-4 w-4" />
            APPLICATION SUBMITTED
          </div>
          <h2 className="mt-4 font-display text-3xl font-extrabold">Welcome to ZYRON, {payload.name}!</h2>
          <p className="mt-2 text-sm font-medium text-[var(--muted)]">
            Your details have been saved and sent straight to ZYRON staff on Discord. Ms. Arc &amp; the team will reach out soon! For queries, contact{" "}
            <a href={ZYRON_LINKS.email} className="font-bold text-[var(--purple)] underline">
              ahamviraj@gmail.com
            </a>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={ZYRON_LINKS.discord}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn rounded-md bg-[var(--purple)] px-5 py-2.5 text-sm font-extrabold text-white"
            >
              Join Discord Server →
            </a>
            <button
              type="button"
              onClick={resetForm}
              className="swiss-btn rounded-md bg-[var(--panel)] px-5 py-2.5 text-sm font-extrabold"
            >
              Submit Another Application
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex w-full gap-2 overflow-x-auto pb-1 no-scrollbar">
            {STEPS.map((label, idx) => {
              const active = idx === step;
              const open = idx <= unlocked;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={!open}
                  onClick={() => open && setStep(idx)}
                  className={`shrink-0 rounded-lg border-2 border-[var(--ink)] px-3.5 py-2 text-xs font-extrabold transition ${
                    active
                      ? "bg-[var(--ink)] text-[var(--bg)] shadow-[3px_3px_0_var(--purple)]"
                      : open
                      ? "bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--panel-alt)]"
                      : "cursor-not-allowed bg-[var(--panel-alt)] text-[var(--muted)] opacity-50"
                  }`}
                >
                  {idx + 1}. {label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleNext} className="swiss-card rounded-2xl p-6 sm:p-8">
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {step === 0 && (
              <div className="space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded border-2 border-[var(--ink)] bg-[var(--emerald)] px-2.5 py-0.5 text-xs font-extrabold uppercase text-slate-950">
                  <Sparkles className="h-3.5 w-3.5" />
                  5 QUICK STEPS
                </span>
                <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                  Join a ZYRON Squad or Just Chill
                </h2>
                <p className="max-w-2xl text-sm font-medium leading-relaxed text-[var(--muted)]">
                  Tell us who you are, what you&apos;re studying or building, and which squad fits your vibe. Your application goes straight to Supabase and our Discord onboarding channel for Ms. Arc.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs font-bold">
                    • Tech &amp; Non-Tech tracks open
                  </div>
                  <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs font-bold">
                    • Discord username optional (linkable later)
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-extrabold">About You</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                    Discord Username <span className="text-[var(--muted)]">(optional)</span>
                    <input
                      type="text"
                      value={discord}
                      onChange={(e) => setDiscord(e.target.value)}
                      placeholder="@pixel_fox42"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                    Full Name *
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Verma"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Age *
                    <input
                      type="number"
                      min={13}
                      max={99}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="18"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    City *
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Delhi NCR"
                      className={inputClass}
                    />
                  </label>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-extrabold">Contact Info</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Email *
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@example.com"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Mob. No. <span className="text-[var(--muted)]">(optional)</span>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-extrabold">Academics &amp; Hobbies</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                    School / College *
                    <input
                      type="text"
                      required
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="Delhi Technological University"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Course / Class *
                    <input
                      type="text"
                      required
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="B.Tech / Class 11th"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider">
                    Stream / Year *
                    <input
                      type="text"
                      required
                      value={stream}
                      onChange={(e) => setStream(e.target.value)}
                      placeholder="CSE · 1st Year"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                    Hobbies *
                    <input
                      type="text"
                      required
                      value={hobbies}
                      onChange={(e) => setHobbies(e.target.value)}
                      placeholder="Hackathons, UI design, Valorant, Lo-fi"
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                    Short Intro Note *
                    <textarea
                      rows={3}
                      required
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Hey! Excited to build cool stuff with the community..."
                      className={inputClass}
                    />
                  </label>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-extrabold">Track &amp; Squad</h2>

                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider">Pick Your Track *</div>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(["Tech", "Non-Tech"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTrack(t)}
                        className={`rounded-xl border-2 border-[var(--ink)] p-3 text-left text-sm font-extrabold transition ${
                          track === t
                            ? "bg-[var(--ink)] text-[var(--bg)] shadow-[3px_3px_0_var(--purple)]"
                            : "bg-[var(--panel-alt)]"
                        }`}
                      >
                        {t} Track
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider">Choose Your Squad *</div>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {SQUAD_OPTIONS.map((sq) => {
                      const active = team === sq.name;
                      return (
                        <button
                          key={sq.name}
                          type="button"
                          onClick={() => setTeam(sq.name)}
                          className={`flex items-center gap-3 rounded-xl border-2 border-[var(--ink)] p-3 text-left transition ${
                            active
                              ? "bg-[var(--ink)] text-[var(--bg)] shadow-[4px_4px_0_var(--emerald)]"
                              : "bg-[var(--panel-alt)] hover:bg-[var(--panel)]"
                          }`}
                        >
                          <BrandLogo
                            name={sq.badgeKey}
                            alt={sq.name}
                            className="h-10 w-10 shrink-0 rounded-lg border-2 border-[var(--border)] object-cover"
                          />
                          <div>
                            <div className="text-sm font-extrabold">{sq.name}</div>
                            <div className={`text-xs font-medium ${active ? "opacity-80" : "text-[var(--muted)]"}`}>
                              {sq.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isSquad && (
                  <div className="grid gap-4 border-t-2 border-[var(--ink)] pt-4 sm:grid-cols-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                      Why do you want to join {team}? *
                      <textarea
                        rows={2}
                        required={isSquad}
                        value={whyJoin}
                        onChange={(e) => setWhyJoin(e.target.value)}
                        placeholder="Want to ship hackathon projects and learn with peers..."
                        className={inputClass}
                      />
                    </label>
                    <label className="block text-xs font-extrabold uppercase tracking-wider sm:col-span-2">
                      Role / Skill You Offer *
                      <input
                        type="text"
                        required={isSquad}
                        value={teamJob}
                        onChange={(e) => setTeamJob(e.target.value)}
                        placeholder="Frontend Dev, Designer, Video Editor, Strategist..."
                        className={inputClass}
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {step === 5 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-extrabold">Review &amp; Submit</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs">
                    <div className="font-extrabold uppercase text-[var(--purple)]">Basic Info</div>
                    <div className="mt-2 space-y-1 font-semibold">
                      <div>Name: {payload.name}</div>
                      <div>Age / City: {payload.age} · {payload.city}</div>
                      <div>Discord: {payload.discord}</div>
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs">
                    <div className="font-extrabold uppercase text-[var(--purple)]">Contact</div>
                    <div className="mt-2 space-y-1 font-semibold">
                      <div>Email: {payload.email}</div>
                      <div>Mob. No.: {payload.mobile}</div>
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs">
                    <div className="font-extrabold uppercase text-[var(--purple)]">Academics &amp; Hobbies</div>
                    <div className="mt-2 space-y-1 font-semibold">
                      <div>Institution: {payload.college}</div>
                      <div>Course / Stream: {payload.course} · {payload.stream}</div>
                      <div>Hobbies: {payload.hobbies}</div>
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4 text-xs">
                    <div className="font-extrabold uppercase text-[var(--purple)]">Track &amp; Squad</div>
                    <div className="mt-2 space-y-1 font-semibold">
                      <div>Track: {payload.track}</div>
                      <div>Squad: {payload.team}</div>
                      {isSquad && <div>Role: {payload.team_job}</div>}
                    </div>
                  </div>
                </div>

                {fbActive && (
                  <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--orange)]/20 p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase">
                      <ShieldCheck className="h-4 w-4 text-[var(--purple)]" />
                      <span>Quick Human Check: What is {fbA} + {fbB}?</span>
                    </div>
                    <input
                      type="text"
                      value={fbAns}
                      onChange={(e) => setFbAns(e.target.value)}
                      placeholder="Enter answer..."
                      className={inputClass}
                    />
                  </div>
                )}

                <p className="text-xs font-bold text-[var(--muted)]">{statusMsg}</p>
              </div>
            )}

            {err && <p className="mt-4 text-xs font-extrabold text-red-600">{err}</p>}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--ink)] pt-5">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setErr("");
                    setStep((s) => s - 1);
                  }}
                  className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--panel)] px-4 py-2 text-xs font-extrabold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < STEPS.length - 1 ? (
                <button
                  type="submit"
                  className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-5 py-2.5 text-xs font-extrabold text-[var(--bg)]"
                >
                  <span>{step === 0 ? "Start Application" : step === STEPS.length - 2 ? "Review Application" : "Continue"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="swiss-btn rounded-md bg-[var(--emerald)] px-6 py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  );
}
