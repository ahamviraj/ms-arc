"use client";

import React, { useEffect, useState } from "react";

interface TimeLeft {
  label: string;
  hours: string;
  minutes: string;
  seconds: string;
}

const MILESTONES: { at: number; label: string }[] = [
  { at: new Date("2026-12-31T00:00:00+05:30").getTime(), label: "APPLICATIONS START IN" },
  { at: new Date("2027-01-09T10:00:00+05:30").getTime(), label: "APPLICATIONS CLOSE IN" },
  { at: new Date("2027-01-09T11:00:00+05:30").getTime(), label: "LIVE WEBINAR STARTS IN" },
  { at: new Date("2027-01-09T12:00:00+05:30").getTime(), label: "IDEATHON STARTS IN" },
  { at: new Date("2027-01-09T15:00:00+05:30").getTime(), label: "IDEATHON ENDS IN" },
  { at: new Date("2027-01-09T16:00:00+05:30").getTime(), label: "BUILDATHON STARTS IN" },
  { at: new Date("2027-01-09T23:59:00+05:30").getTime(), label: "BUILDATHON ENDS IN" },
];

function getCountdown(): TimeLeft {
  const now = Date.now();
  const next = MILESTONES.find((m) => now < m.at);

  if (!next) {
    return {
      label: "JUDGEMENT & FINALE • TBA",
      hours: "00",
      minutes: "00",
      seconds: "00",
    };
  }

  const diff = Math.max(0, next.at - now);
  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  return {
    label: next.label,
    hours: String(h).padStart(2, "0"),
    minutes: String(m).padStart(2, "0"),
    seconds: String(s).padStart(2, "0"),
  };
}

export function ForgeCountdown() {
  const [time, setTime] = useState<TimeLeft>({
    label: "UPCOMING EVENT",
    hours: "--",
    minutes: "--",
    seconds: "--",
  });

  useEffect(() => {
    setTime(getCountdown());
    const id = setInterval(() => setTime(getCountdown()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-2">
      {/* Major Events One-Liner just above countdown */}
      <div className="truncate rounded-lg border-2 border-[var(--border)] bg-[var(--panel-alt)] px-3 py-1.5 text-center text-[11px] font-extrabold tracking-wide text-[var(--ink)]">
        Ideathon 12–3 PM <span className="text-[var(--purple)]">·</span> Buildathon 4–11:59 PM{" "}
        <span className="text-[var(--purple)]">·</span> Judgement TBA
      </div>

      <div className="rounded-xl border-2 border-[var(--border)] bg-[var(--panel)] p-4 shadow-[4px_4px_0_var(--shadow)]">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--border)] pb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[var(--purple)]">
            <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" />
            {time.label}
          </span>
          <span className="font-mono text-[11px] font-bold text-[var(--muted)]">IST</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            { value: time.hours, unit: "HRS" },
            { value: time.minutes, unit: "MIN" },
            { value: time.seconds, unit: "SEC" },
          ].map((slot) => (
            <div
              key={slot.unit}
              className="rounded-lg border-2 border-[var(--border)] bg-[var(--panel-alt)] py-2"
            >
              <div className="font-display text-2xl font-extrabold leading-none sm:text-3xl">
                {slot.value}
              </div>
              <div className="mt-1 text-[10px] font-extrabold tracking-widest text-[var(--muted)]">
                {slot.unit}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
