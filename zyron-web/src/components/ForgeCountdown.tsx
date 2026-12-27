"use client";

import React, { useEffect, useState } from "react";

interface TimeLeft {
  label: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function getCountdown(): TimeLeft {
  const ideathonStart = new Date("2026-12-28T12:00:00+05:30").getTime();
  const buildathonEnd = new Date("2026-12-28T23:59:00+05:30").getTime();
  const now = Date.now();

  if (now < ideathonStart) {
    const diff = ideathonStart - now;
    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return {
      label: "IDEATHON STARTS IN",
      hours: String(h).padStart(2, "0"),
      minutes: String(m).padStart(2, "0"),
      seconds: String(s).padStart(2, "0"),
    };
  }

  if (now <= buildathonEnd) {
    const diff = buildathonEnd - now;
    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return {
      label: "HACKATHON LIVE • ENDS IN",
      hours: String(h).padStart(2, "0"),
      minutes: String(m).padStart(2, "0"),
      seconds: String(s).padStart(2, "0"),
    };
  }

  return {
    label: "BUILDATHON COMPLETE • FINALE TBA",
    hours: "00",
    minutes: "00",
    seconds: "00",
  };
}

export function ForgeCountdown() {
  const [time, setTime] = useState<TimeLeft>({
    label: "DEC 28 • 12:00 PM IST",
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
    <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel)] p-4 shadow-[4px_4px_0_var(--ink)]">
      <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--ink)] pb-2">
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
            className="rounded-lg border-2 border-[var(--ink)] bg-[var(--panel-alt)] py-2"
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
  );
}
