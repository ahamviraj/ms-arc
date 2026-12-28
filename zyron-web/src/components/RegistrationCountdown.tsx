"use client";

import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";

const REG_OPEN_MS = new Date("2026-12-31T00:00:00+05:30").getTime();
const REG_CLOSE_MS = new Date("2027-01-09T10:00:00+05:30").getTime();

export type RegPhase = "before" | "open" | "closed";

export interface RegCountdownState {
  phase: RegPhase;
  label: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export function getRegistrationState(now = Date.now()): RegCountdownState {
  if (now < REG_OPEN_MS) {
    const diff = Math.max(0, REG_OPEN_MS - now);
    return {
      phase: "before",
      label: "REGISTRATION BEGINS IN",
      hours: String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0"),
      minutes: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0"),
      seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, "0"),
    };
  }
  if (now <= REG_CLOSE_MS) {
    const diff = Math.max(0, REG_CLOSE_MS - now);
    return {
      phase: "open",
      label: "REGISTRATION DEADLINE IN",
      hours: String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0"),
      minutes: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0"),
      seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, "0"),
    };
  }
  return {
    phase: "closed",
    label: "REGISTRATION CLOSED",
    hours: "00",
    minutes: "00",
    seconds: "00",
  };
}

export function useRegistrationCountdown(): RegCountdownState {
  const [state, setState] = useState<RegCountdownState>(() => ({
    phase: "before",
    label: "REGISTRATION WINDOW",
    hours: "--",
    minutes: "--",
    seconds: "--",
  }));

  useEffect(() => {
    setState(getRegistrationState());
    const id = setInterval(() => setState(getRegistrationState()), 1000);
    return () => clearInterval(id);
  }, []);

  return state;
}

export function RegistrationCountdownStrip() {
  const state = useRegistrationCountdown();

  const badgeClass =
    state.phase === "before"
      ? "bg-[var(--orange)] text-slate-950"
      : state.phase === "open"
      ? "bg-[var(--emerald)] text-slate-950"
      : "bg-[var(--ink)] text-[var(--bg)]";

  return (
    <div className="mt-5 rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${badgeClass}`}>
          <Clock className="h-3 w-3" />
          {state.label}
        </span>
        <span className="text-[11px] font-bold text-[var(--muted)]">
          Dec 31, 12:00 AM → Jan 9, 2027, 10:00 AM IST
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-2 font-mono text-lg font-extrabold sm:text-xl">
        <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel)] px-2.5 py-1">
          {state.hours}<span className="ml-0.5 text-[10px] font-sans text-[var(--muted)]">H</span>
        </span>
        <span>:</span>
        <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel)] px-2.5 py-1">
          {state.minutes}<span className="ml-0.5 text-[10px] font-sans text-[var(--muted)]">M</span>
        </span>
        <span>:</span>
        <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel)] px-2.5 py-1">
          {state.seconds}<span className="ml-0.5 text-[10px] font-sans text-[var(--muted)]">S</span>
        </span>
      </div>
    </div>
  );
}
