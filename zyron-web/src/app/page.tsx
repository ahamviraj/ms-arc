"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, Plus } from "lucide-react";
import {
  DIRECTORY_ITEMS,
  FAQS,
  FORGE_SCHEDULE,
  SQUADS,
  ZYRON_LINKS,
  type DirectoryCategory,
} from "@/data/zyron";
import { ScrollReveal } from "@/components/ScrollReveal";

const DIRECTORY_TABS: { key: DirectoryCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "hackathon", label: "Hackathon" },
  { key: "squads", label: "Squads" },
  { key: "onboarding", label: "Onboarding" },
  { key: "bot", label: "Ms. Arc & Rooms" },
];

export default function HomePage() {
  const [filter, setFilter] = useState<DirectoryCategory>("all");
  const [faqCat, setFaqCat] = useState<string>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredItems = DIRECTORY_ITEMS.filter(
    (item) => filter === "all" || item.category === filter
  );
  const filteredFaqs = FAQS.filter((f) => faqCat === "All" || f.cat === faqCat);

  return (
    <div className="space-y-14">
      {/* 1. Kinetic Swiss Poster Hero */}
      <section id="stage">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(2.5rem,10.5vw,6.4rem)] font-extrabold uppercase leading-[0.9] tracking-tighter select-none"
            >
              ZY<span className="text-[var(--purple)]">RON</span>
              <br />
              BUILDER STAGE
            </motion.div>
          </div>
          <div className="lg:col-span-5">
            <ScrollReveal direction="right" delay={0.08}>
              <div className="swiss-card overflow-hidden rounded-2xl">
                <img
                  src="/brand/banner.svg"
                  alt="ZYRON Community Swiss Grid Banner"
                  className="block aspect-video w-full object-cover"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-6 border-t-2 border-[var(--ink)] pt-5">
          <p className="max-w-xl text-base font-medium text-[var(--muted)] sm:text-lg">
            A student-led Indian tech, hackathon, and gaming community. Team up in duos, ship real prototypes, and hang out with Ms. Arc on Discord.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <a
              href={ZYRON_LINKS.hackathonRegister}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn w-full rounded-md bg-[var(--ink)] px-5 py-2.5 text-center text-sm font-bold text-[var(--bg)] sm:w-auto"
            >
              Register for ZYRON Forge
            </a>
            <a
              href={ZYRON_LINKS.manualOnboarding}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn w-full rounded-md bg-[var(--panel)] px-5 py-2.5 text-center text-sm font-bold text-[var(--ink)] sm:w-auto"
            >
              Manual Onboarding
            </a>
          </div>
        </div>

        {/* 2. Three Tilted Festival Stage-Pass Cards */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <a
            href="#forge"
            className="block rounded-2xl border-2 border-[var(--ink)] bg-[var(--purple)] p-6 text-white shadow-[6px_6px_0_var(--ink)] transition duration-200 md:-rotate-2 hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[10px_10px_0_var(--ink)]"
          >
            <div className="text-xs font-extrabold uppercase tracking-widest opacity-85">
              PASS 01 • HACKATHON
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">ZYRON Forge</h2>
            <p className="mt-2 text-sm opacity-95">
              Dec 28 · 12-hour duo-only research &amp; build hackathon. Sponsored by Scar AI.
            </p>
          </a>

          <a
            href="#squads"
            className="block rounded-2xl border-2 border-[var(--ink)] bg-[var(--emerald)] p-6 text-slate-950 shadow-[6px_6px_0_var(--ink)] transition duration-200 md:rotate-1 hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[10px_10px_0_var(--ink)]"
          >
            <div className="text-xs font-extrabold uppercase tracking-widest opacity-85">
              PASS 02 • SQUADS
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">4 Core Squads</h2>
            <p className="mt-2 text-sm font-medium opacity-90">
              Pick Arc, Astra, X, or Nexus — ship code, design UI, or compete in community games.
            </p>
          </a>

          <a
            href={ZYRON_LINKS.discord}
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl border-2 border-[var(--ink)] bg-[var(--orange)] p-6 text-slate-950 shadow-[6px_6px_0_var(--ink)] transition duration-200 md:-rotate-1 hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[10px_10px_0_var(--ink)]"
          >
            <div className="text-xs font-extrabold uppercase tracking-widest opacity-85">
              PASS 03 • AI &amp; ROOMS
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">Ms. Arc on Discord</h2>
            <p className="mt-2 text-sm font-medium opacity-90">
              24/7 AI companion, extra role customization, music rooms, and watch-together nights.
            </p>
          </a>
        </div>
      </section>

      {/* 3. Marquee Ticker Strip */}
      <div className="-mx-4 overflow-hidden border-y-2 border-[var(--ink)] bg-[var(--ink)] py-3 text-[var(--bg)] sm:-mx-6">
        <div className="animate-swiss-ticker flex w-max gap-8 text-xs font-extrabold uppercase tracking-widest sm:text-sm">
          <span>4 ACTIVE SQUADS</span><span>✦</span>
          <span>ZYRON FORGE · DEC 28</span><span>✦</span>
          <span>DUO-ONLY BUILDATHON</span><span>✦</span>
          <span>SPONSORED BY SCAR AI</span><span>✦</span>
          <span>MS. ARC AI COMPANION</span><span>✦</span>
          <span>4 ACTIVE SQUADS</span><span>✦</span>
          <span>ZYRON FORGE · DEC 28</span><span>✦</span>
          <span>DUO-ONLY BUILDATHON</span><span>✦</span>
        </div>
      </div>

      {/* 4. Interactive Directory Table */}
      <ScrollReveal direction="open">
        <section id="directory" className="swiss-card rounded-2xl p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-extrabold sm:text-2xl">COMMUNITY DIRECTORY</h2>
            <div className="flex w-full gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
              {DIRECTORY_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`shrink-0 whitespace-nowrap rounded-full border-2 px-3.5 py-1 text-xs font-bold transition ${
                    filter === tab.key
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--ink)] bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--panel-alt)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-[var(--ink)] text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)] sm:text-xs">
                  <th className="py-3 pr-3 sm:pr-4">Program / Track</th>
                  <th className="hidden py-3 pr-4 sm:table-cell">Audience</th>
                  <th className="hidden py-3 pr-4 md:table-cell">Format</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ink)]/20">
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 pr-3 sm:pr-4">
                      <div className="font-bold">{item.name}</div>
                      <div className="mt-0.5 text-[11px] font-medium text-[var(--muted)] sm:hidden">
                        {item.categoryLabel} • {item.format}
                      </div>
                    </td>
                    <td className="hidden py-3.5 pr-4 font-medium text-[var(--muted)] sm:table-cell">
                      {item.categoryLabel}
                    </td>
                    <td className="hidden py-3.5 pr-4 text-[var(--muted)] md:table-cell">{item.format}</td>
                    <td className="py-3.5 text-right">
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="swiss-btn inline-block whitespace-nowrap rounded-md bg-[var(--panel)] px-3 py-1.5 text-xs font-bold"
                      >
                        {item.ctaLabel}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </ScrollReveal>

      {/* 5. 4 Core Squads Grid */}
      <ScrollReveal direction="up">
        <section id="squads">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                PICK YOUR VIBE
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                The Four ZYRON Squads
              </h2>
            </div>
            <a
              href={ZYRON_LINKS.manualOnboarding}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn rounded-md bg-[var(--emerald)] px-4 py-2 text-xs font-extrabold text-slate-950"
            >
              Join a Squad →
            </a>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SQUADS.map((squad) => (
              <div key={squad.id} className="swiss-card flex flex-col justify-between rounded-xl p-5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <img
                      src={squad.badge}
                      alt={squad.name}
                      className="h-12 w-12 rounded-xl border-2 border-[var(--ink)]"
                    />
                    <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold uppercase ${squad.accentClass}`}>
                      {squad.tag}
                    </span>
                  </div>
                  <div className="mt-4 font-display text-xl font-extrabold">{squad.name}</div>
                  <div className="text-xs font-bold text-[var(--purple)]">{squad.role}</div>
                  <p className="mt-2 text-xs font-medium text-[var(--muted)]">{squad.focus}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* 6. Dark Ink Contrast Band — ZYRON Forge Hackathon */}
      <ScrollReveal direction="open">
        <section
          id="forge"
          className="rounded-2xl border-2 border-[var(--ink)] bg-[#0f172a] p-6 text-[#faf9f6] shadow-[6px_6px_0_var(--purple)] sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#faf9f6]/20 pb-5">
            <div>
              <span className="rounded border border-[#10b981] bg-[#10b981] px-2.5 py-0.5 text-xs font-extrabold uppercase text-slate-950">
                DECEMBER 28 • SPONSORED BY SCAR AI
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-4xl">
                ZYRON Forge — 12-Hour Duo Buildathon.
              </h2>
              <p className="mt-2 max-w-2xl text-xs font-medium text-[#cbd5e1] sm:text-sm">
                Built strictly for school students (Class 8th–12th), 1st-year college coders, and beginner freelancers. Team of 2 only — ₹100 per duo.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={ZYRON_LINKS.hackathonRegister}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded-md bg-[#faf9f6] px-4 py-2 text-xs font-extrabold text-[#0f172a]"
              >
                Register Duo →
              </a>
              <a
                href={ZYRON_LINKS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded-md bg-[#10b981] px-4 py-2 text-xs font-extrabold text-slate-950"
              >
                Find a Teammate
              </a>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {FORGE_SCHEDULE.map((round) => (
              <div
                key={round.title}
                className={`rounded-xl border-2 border-[#faf9f6] p-5 shadow-[4px_4px_0_#faf9f6] ${round.bg}`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{round.tag}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-extrabold">{round.title}</h3>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-extrabold">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{round.time}</span>
                </div>
                <p className="mt-2 text-xs font-medium opacity-90">{round.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* 7. FAQ Accordion */}
      <ScrollReveal direction="up">
        <section id="faq" className="swiss-card rounded-2xl p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-extrabold sm:text-2xl">FREQUENTLY ASKED</h2>
            <div className="flex gap-2">
              {["All", "Community", "ZYRON Forge"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFaqCat(cat)}
                  className={`rounded-full border-2 border-[var(--ink)] px-3 py-1 text-xs font-bold ${
                    faqCat === cat ? "bg-[var(--ink)] text-[var(--bg)]" : "bg-[var(--panel)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 divide-y-2 divide-[var(--ink)]/15">
            {filteredFaqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3.5">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-extrabold"
                  >
                    <span>{item.q}</span>
                    <Plus
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-45 text-[var(--purple)]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs font-medium leading-relaxed text-[var(--muted)] sm:text-sm">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
