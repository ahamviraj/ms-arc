"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  ExternalLink,
  Gavel,
  Plus,
  Trophy,
} from "lucide-react";
import {
  FAQS,
  FORGE_PRIZES,
  FORGE_SCHEDULE,
  JUDGEMENT_PANELS,
  JUDGING_CRITERIA,
  ZYRON_LINKS,
} from "@/data/zyron";
import { ForgeCountdown } from "@/components/ForgeCountdown";
import { RegistrationCountdownStrip } from "@/components/RegistrationCountdown";
import { ProblemStatementExplorer } from "@/components/ProblemStatementExplorer";
import { ScrollReveal } from "@/components/ScrollReveal";

export default function HackathonPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const hackathonFaqs = FAQS.filter((f) => f.cat === "ZYRON Forge");

  return (
    <div className="space-y-12">
      {/* 1. Hackathon-Only Takeover Hero */}
      <section id="forge-hero" className="grid gap-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="swiss-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border-2 border-[var(--ink)] bg-[var(--purple)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                JAN 9, 2027 • 12-HOUR BUILDATHON
              </span>
              <span className="rounded border-2 border-[var(--ink)] bg-[var(--emerald)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                SOLO &amp; DUO • FREE
              </span>
              <span className="rounded border-2 border-[var(--ink)] bg-[var(--orange)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                MIN AGE 14+
              </span>
            </div>

            <h1 className="mt-5 font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold uppercase leading-[0.9] tracking-tighter">
              ZY<span className="text-[var(--purple)]">RON</span> FORGE
            </h1>
            <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-[var(--muted)] sm:text-base">
              Beginner-first research &amp; build hackathon organized by{" "}
              <strong className="text-[var(--ink)]">ZYRON Community</strong> and sponsored by{" "}
              <a
                href={ZYRON_LINKS.sponsor}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[var(--purple)] underline"
              >
                Scar AI
              </a>
              . Built for Class 8th–12th, 1st-year college coders, and new freelancers.
            </p>

            <RegistrationCountdownStrip />

            <div className="mt-3 rounded-xl border-2 border-[var(--border)] bg-[var(--emerald)]/15 px-3.5 py-2.5 text-xs font-bold leading-relaxed">
              <strong>Mandatory:</strong> Join the{" "}
              <a
                href={ZYRON_LINKS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--purple)] underline"
              >
                WhatsApp Community [General]
              </a>{" "}
              group for all updates, doubts &amp; the <strong>Jan 9, 2027 (11:00 AM) Google Meet QnA</strong> link.
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t-2 border-[var(--ink)] pt-5 sm:flex-row sm:flex-wrap">
            <Link
              href={ZYRON_LINKS.hackathonRegister}
              className="swiss-btn rounded-md bg-[var(--ink)] px-5 py-2.5 text-center text-sm font-extrabold text-[var(--bg)]"
            >
              Register Now →
            </Link>
            <a
              href={ZYRON_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn rounded-md bg-[var(--emerald)] px-5 py-2.5 text-center text-sm font-extrabold text-slate-950"
            >
              Find a Teammate
            </a>
            <a
              href="#problems"
              className="swiss-btn rounded-md bg-[var(--panel)] px-5 py-2.5 text-center text-sm font-extrabold text-[var(--ink)]"
            >
              Explore Tracks
            </a>
          </div>
        </motion.div>

        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="swiss-card overflow-hidden rounded-2xl">
            <img
              src="/assets/zyron-forge-banner.png"
              alt="ZYRON Forge Hackathon Banner"
              className="block aspect-video w-full object-cover"
            />
          </div>

          <ForgeCountdown />

          <a
            href={ZYRON_LINKS.sponsor}
            target="_blank"
            rel="noreferrer"
            className="swiss-tile flex items-center justify-between gap-3 rounded-xl bg-[var(--panel)] px-4 py-3"
          >
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/scar-ai-logo.png"
                alt="Scar AI"
                className="h-7 w-7 rounded object-contain"
              />
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider">
                Sponsored by Scar AI
                <ExternalLink className="h-3 w-3 text-[var(--purple)]" />
              </span>
            </div>
            <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2 py-0.5 text-[11px] font-bold">
              50% AI Screen → Human Finalists
            </span>
          </a>
        </div>
      </section>

      {/* 2. Marquee Ticker Strip */}
      <div className="-mx-4 overflow-hidden border-y-2 border-[var(--ink)] bg-[var(--ink)] py-3 text-[var(--bg)] sm:-mx-6">
        <div className="animate-swiss-ticker flex w-max gap-8 text-xs font-extrabold uppercase tracking-widest sm:text-sm">
          <span>IDEATHON 12:00 PM ~ 03:00 PM</span><span>✦</span>
          <span>BUILDATHON 04:00 PM ~ 11:59 PM</span><span>✦</span>
          <span>SOLO &amp; DUO • FREE ENTRY</span><span>✦</span>
          <span>3 ROUNDS • 12 HOURS</span><span>✦</span>
          <span>SPONSORED BY SCAR AI</span><span>✦</span>
          <span>IDEATHON 12:00 PM ~ 03:00 PM</span><span>✦</span>
          <span>BUILDATHON 04:00 PM ~ 11:59 PM</span><span>✦</span>
        </div>
      </div>

      {/* 3. About Hackathon & Sponsor Bento */}
      <ScrollReveal direction="up">
        <section id="about" className="grid gap-6 lg:grid-cols-12">
          <div className="swiss-card rounded-2xl p-6 sm:p-7 lg:col-span-7">
            <span className="rounded border-2 border-[var(--ink)] bg-[var(--purple)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
              ABOUT ZYRON FORGE
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Research-First Hackathon Built for Beginners
            </h2>
            <p className="mt-2.5 text-sm font-medium leading-relaxed text-[var(--muted)]">
              ZYRON Forge is a 12-hour beginner hackathon designed specifically for school students (Class 8th–12th), 1st-year college builders, and new freelancers. Pick a problem statement (or bring your own), run quick real-world research during the Ideathon, and ship a working prototype in the Buildathon.
            </p>
          </div>

          <a
            href={ZYRON_LINKS.sponsor}
            target="_blank"
            rel="noreferrer"
            className="swiss-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded border-2 border-[var(--ink)] bg-[var(--emerald)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                  OFFICIAL SPONSOR
                </span>
                <ExternalLink className="h-4 w-4 text-[var(--purple)]" />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <img
                  src="/assets/scar-ai-logo.png"
                  alt="Scar AI"
                  className="h-11 w-11 rounded object-contain"
                />
                <div>
                  <h3 className="font-display text-xl font-extrabold">Scar AI</h3>
                  <div className="text-xs font-bold text-[var(--purple)]">scar-ai-zeta.vercel.app ↗</div>
                </div>
              </div>
              <p className="mt-3 text-xs font-medium leading-relaxed text-[var(--muted)] sm:text-sm">
                Powering ZYRON Forge finalists with Scar AI Research Pack 25 (6 months for Winner &amp; 1st Runner-Up, 3 months Research Pack for 2nd Runner-Up).
              </p>
            </div>
          </a>
        </section>
      </ScrollReveal>

      {/* 4. Interactive Problem Statement Explorer */}
      <ScrollReveal direction="open">
        <ProblemStatementExplorer />
      </ScrollReveal>

      {/* 5. 3-Round Hackathon Format */}
      <ScrollReveal direction="up">
        <section id="schedule" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                <Calendar className="h-3.5 w-3.5" />
                <span>JAN 9, 2027 TIMELINE • 12 HOURS TOTAL</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                3-Round Hackathon Format
              </h2>
            </div>
            <Link
              href={ZYRON_LINKS.hackathonRegister}
              className="swiss-btn rounded-md bg-[var(--ink)] px-4 py-2 text-xs font-extrabold text-[var(--bg)]"
            >
              Lock Your Spot →
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {FORGE_SCHEDULE.map((round) => (
              <div key={round.title} className="swiss-card flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded border-2 border-[var(--ink)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${round.badgeClass}`}>
                      {round.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-extrabold">{round.title}</h3>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2.5 py-1 text-xs font-extrabold">
                    <Clock className="h-3.5 w-3.5 text-[var(--purple)]" />
                    <span>{round.time}</span>
                  </div>
                  <p className="mt-3 text-xs font-medium leading-relaxed text-[var(--muted)] sm:text-sm">
                    {round.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* 6. Judging Criteria, Panel & Prizes Bento */}
      <ScrollReveal direction="up">
        <section id="prizes" className="grid gap-6 lg:grid-cols-12">
          <div className="swiss-card flex flex-col justify-between space-y-6 rounded-2xl p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--ink)] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                    <Gavel className="h-3.5 w-3.5" />
                    100-POINT RUBRIC + BONUS
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-extrabold">Judging Criteria</h2>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {JUDGING_CRITERIA.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-3.5 py-2.5"
                  >
                    <span className="text-xs font-bold sm:text-sm">{item.label}</span>
                    <span className={`shrink-0 rounded border-2 border-[var(--ink)] px-2.5 py-0.5 text-xs font-extrabold text-white ${item.barClass}`}>
                      {item.points} PTS
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t-2 border-[var(--ink)] pt-5">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                Judgement &amp; Screening Panel
              </div>
              {JUDGEMENT_PANELS.map((panel) => (
                <div
                  key={panel.stage}
                  className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">{panel.title}</span>
                    <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold uppercase ${panel.badgeClass}`}>
                      {panel.stage}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-[var(--muted)]">{panel.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="swiss-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--ink)] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                    <Trophy className="h-3.5 w-3.5" />
                    3 FINALISTS + ALL PARTICIPANTS
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-extrabold">Prizes &amp; Perks</h2>
                </div>
                <img
                  src="/assets/grok-build-logo.png"
                  alt="Grok Build"
                  className="h-8 rounded object-contain"
                />
              </div>

              <div className="mt-5 space-y-3.5">
                {FORGE_PRIZES.map((tier) => (
                  <div
                    key={tier.place}
                    className="rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-extrabold">{tier.place}</span>
                      <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold ${tier.accent}`}>
                        {tier.badge}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs font-semibold text-[var(--muted)]">
                      {tier.perks.map((perk) => (
                        <li key={perk}>• {perk}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-4 py-3 text-xs font-extrabold">
              Everyone receives an official Certificate of Participation.
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* 7. Hackathon FAQ Accordion */}
      <ScrollReveal direction="up">
        <section id="faq" className="swiss-card rounded-2xl p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-extrabold sm:text-2xl">
              HACKATHON RULES &amp; FAQ
            </h2>
            <Link
              href="/"
              className="text-xs font-extrabold text-[var(--purple)] hover:underline"
            >
              ← Back to ZYRON Community
            </Link>
          </div>

          <div className="mt-5 divide-y-2 divide-[var(--ink)]/15">
            {hackathonFaqs.map((item, idx) => {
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
