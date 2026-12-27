"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Code2, FlaskConical, Lightbulb, Terminal } from "lucide-react";
import { PROBLEM_STATEMENTS, ZYRON_LINKS } from "@/data/zyron";

export function ProblemStatementExplorer() {
  const [activeId, setActiveId] = useState(PROBLEM_STATEMENTS[0].id);
  const active = PROBLEM_STATEMENTS.find((p) => p.id === activeId) ?? PROBLEM_STATEMENTS[0];

  return (
    <section id="problems" className="swiss-card rounded-2xl p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--ink)] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
            <Terminal className="h-3.5 w-3.5" />
            <span>BEGINNER RESEARCH TRACKS</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            Problem Statement Explorer
          </h2>
        </div>
        <Link
          href={ZYRON_LINKS.hackathonRegister}
          className="swiss-btn rounded-md bg-[var(--emerald)] px-4 py-2 text-xs font-extrabold text-slate-950"
        >
          Lock Your PS →
        </Link>
      </div>

      {/* Interactive PS Selector Tabs */}
      <div className="mt-5 flex w-full gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible">
        {PROBLEM_STATEMENTS.map((ps) => {
          const isActive = ps.id === active.id;
          return (
            <button
              key={ps.id}
              onClick={() => setActiveId(ps.id)}
              className={`shrink-0 rounded-lg border-2 border-[var(--ink)] px-3.5 py-2 text-left text-xs font-extrabold transition ${
                isActive
                  ? "bg-[var(--ink)] text-[var(--bg)] shadow-[3px_3px_0_var(--purple)]"
                  : "bg-[var(--panel-alt)] text-[var(--ink)] hover:bg-[var(--panel)]"
              }`}
            >
              <span className="mr-1.5 opacity-75">{ps.code}</span>
              <span>{ps.title.split(" ").slice(0, 3).join(" ")}...</span>
            </button>
          );
        })}
      </div>

      {/* Active PS Zine Card */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`rounded border-2 border-[var(--ink)] px-2.5 py-0.5 text-xs font-extrabold uppercase ${active.accent}`}>
              {active.code}
            </span>
            <span className="text-xs font-bold text-[var(--muted)]">{active.domain}</span>
          </div>
          <h3 className="mt-3 font-display text-xl font-extrabold sm:text-2xl">{active.title}</h3>
          <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--muted)]">
            {active.problem}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {active.stack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1 rounded border-2 border-[var(--ink)] bg-[var(--panel)] px-2.5 py-1 text-xs font-bold"
              >
                <Code2 className="h-3 w-3 text-[var(--purple)]" />
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:col-span-5">
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel)] p-4">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--purple)]">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>What to Research (Round 1)</span>
            </div>
            <p className="mt-2 text-xs font-medium leading-relaxed text-[var(--muted)] sm:text-sm">
              {active.researchHint}
            </p>
          </div>

          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel)] p-4">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--emerald)]">
              <Lightbulb className="h-3.5 w-3.5" />
              <span>What to Build (Round 2)</span>
            </div>
            <p className="mt-2 text-xs font-medium leading-relaxed text-[var(--muted)] sm:text-sm">
              {active.buildIdea}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
