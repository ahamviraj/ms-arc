"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bot,
  Calendar,
  Clock,
  ExternalLink,
  Gavel,
  Plus,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import {
  FAQS,
  FORGE_PRIZES,
  FORGE_SCHEDULE,
  JUDGEMENT_PANELS,
  JUDGING_CRITERIA,
  SQUADS,
  ZYRON_LINKS,
} from "@/data/zyron";
import { ForgeCountdown } from "@/components/ForgeCountdown";
import { RegistrationCountdownStrip } from "@/components/RegistrationCountdown";
import { ProblemStatementExplorer } from "@/components/ProblemStatementExplorer";
import { ScrollReveal } from "@/components/ScrollReveal";

export default function HomePage() {
  const [faqCat, setFaqCat] = useState<string>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredFaqs = FAQS.filter((f) => faqCat === "All" || f.cat === faqCat);

  return (
    <div className="space-y-12">
      {/* 1. Hackathon-First Takeover Hero (Bento Zine Split) */}
      <section id="forge-hero" className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Takeover Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="swiss-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border-2 border-[var(--ink)] bg-[var(--purple)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                DEC 28 • 12-HOUR BUILDATHON
              </span>
              <span className="rounded border-2 border-[var(--ink)] bg-[var(--emerald)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                DUO ONLY • ₹100 / TEAM
              </span>
              <span className="rounded border-2 border-[var(--ink)] bg-[var(--orange)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                MIN AGE 16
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
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t-2 border-[var(--ink)] pt-5 sm:flex-row sm:flex-wrap">
            <Link
              href={ZYRON_LINKS.hackathonRegister}
              className="swiss-btn rounded-md bg-[var(--ink)] px-5 py-2.5 text-center text-sm font-extrabold text-[var(--bg)]"
            >
              Register Your Duo →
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

        {/* Right Hero Bento Stack: Banner + Live Countdown + Clickable Sponsor Lockup */}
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
                className="h-7 w-7 rounded border-2 border-[var(--ink)] bg-white object-contain p-0.5"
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
          <span>DUO ONLY • NO SOLO</span><span>✦</span>
          <span>4 ZYRON SQUADS</span><span>✦</span>
          <span>MS. ARC DISCORD BOT</span><span>✦</span>
          <span>IDEATHON 12:00 PM ~ 03:00 PM</span><span>✦</span>
          <span>BUILDATHON 04:00 PM ~ 11:59 PM</span><span>✦</span>
        </div>
      </div>

      {/* 3. About Us & Sponsor Bento */}
      <ScrollReveal direction="up">
        <section id="about" className="grid gap-6 lg:grid-cols-12">
          <div className="swiss-card rounded-2xl p-6 sm:p-7 lg:col-span-7">
            <span className="rounded border-2 border-[var(--ink)] bg-[var(--purple)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
              ABOUT ZYRON COMMUNITY
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Built for Indian Student Builders, Designers &amp; Gamers
            </h2>
            <p className="mt-2.5 text-sm font-medium leading-relaxed text-[var(--muted)]">
              ZYRON is a student-led community where school coders (Class 8th–12th), 1st-year college builders, designers, and gamers team up for national hackathons, ship real projects, hang out in music &amp; watch-together rooms, and collaborate across four active squads.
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
                  className="h-11 w-11 rounded-xl border-2 border-[var(--ink)] bg-white object-contain p-1"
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
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--emerald)]/20 px-4 py-3 text-xs font-bold">
            <strong>Mandatory for All Participants:</strong> Everyone must join the{" "}
            <a
              href={ZYRON_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--purple)] underline"
            >
              WhatsApp Community [General] group
            </a>{" "}
            for all updates, doubts, and the <strong>Dec 28, 11:00 AM Google Meet QnA Webinar</strong> link.
          </div>
        </section>
      </ScrollReveal>

      {/* 4. Interactive Problem Statement Explorer */}
      <ScrollReveal direction="open">
        <ProblemStatementExplorer />
      </ScrollReveal>

      {/* 5. 3-Round Format (Current Swiss Theme — Pops on Hover) */}
      <ScrollReveal direction="up">
        <section id="schedule" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                <Calendar className="h-3.5 w-3.5" />
                <span>DEC 28 TIMELINE • 12 HOURS TOTAL</span>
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
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--emerald)]/20 px-4 py-3 text-xs font-bold">
            <strong>Mandatory for All Participants:</strong> Everyone must join the{" "}
            <a
              href={ZYRON_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--purple)] underline"
            >
              WhatsApp Community [General] group
            </a>{" "}
            for all updates, doubts, and the <strong>Dec 28, 11:00 AM Google Meet QnA Webinar</strong> link.
          </div>
        </section>
      </ScrollReveal>

      {/* 6. Judging Criteria, Judgement Panel & Prizes Bento */}
      <ScrollReveal direction="up">
        <section id="prizes" className="grid gap-6 lg:grid-cols-12">
          {/* Left: Judging Criteria (100 pts) + Panel Info */}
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

          {/* Right: Finalist Prizes */}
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
                  className="h-8 rounded border-2 border-[var(--ink)] bg-white px-2 py-1 object-contain"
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
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--emerald)]/20 px-4 py-3 text-xs font-bold">
            <strong>Mandatory for All Participants:</strong> Everyone must join the{" "}
            <a
              href={ZYRON_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--purple)] underline"
            >
              WhatsApp Community [General] group
            </a>{" "}
            for all updates, doubts, and the <strong>Dec 28, 11:00 AM Google Meet QnA Webinar</strong> link.
          </div>
        </section>
      </ScrollReveal>

      {/* 7. Community Bento: 4 Squads + Ms. Arc Onboarding */}
      <ScrollReveal direction="up">
        <section id="squads" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[var(--purple)]">
                <Users className="h-3.5 w-3.5" />
                <span>ZYRON COMMUNITY • BEYOND THE HACKATHON</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                Pick Your Squad &amp; Hang Out
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={ZYRON_LINKS.manualOnboarding}
                className="swiss-btn rounded-md bg-[var(--panel)] px-3.5 py-2 text-xs font-extrabold"
              >
                Manual Onboarding
              </Link>
              <a
                href={ZYRON_LINKS.terminalOnboarding}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded-md bg-[var(--ink)] px-3.5 py-2 text-xs font-extrabold text-[var(--bg)]"
              >
                Terminal Form
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SQUADS.map((squad) => (
              <div key={squad.id} className="swiss-card flex flex-col justify-between rounded-xl p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src={squad.badge}
                      alt={squad.name}
                      className="h-12 w-12 rounded-xl border-2 border-[var(--ink)]"
                    />
                    <span className={`rounded border-2 border-[var(--ink)] px-2 py-0.5 text-[10px] font-extrabold uppercase ${squad.accentClass}`}>
                      {squad.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-extrabold">{squad.name}</h3>
                  <div className="text-xs font-bold text-[var(--purple)]">{squad.role}</div>
                  <p className="mt-2 text-xs font-medium text-[var(--muted)]">{squad.focus}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Ms. Arc Discord Companion Strip */}
          <div className="swiss-card flex flex-wrap items-center justify-between gap-5 rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <img
                src="/assets/clean_ms-arc-avatar.png"
                alt="Ms. Arc Bot"
                className="h-14 w-14 shrink-0 rounded-xl border-2 border-[var(--ink)] object-cover"
              />
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[var(--emerald)]">
                  <Bot className="h-3.5 w-3.5" />
                  <span>24/7 DISCORD COMPANION</span>
                </div>
                <h3 className="font-display text-lg font-extrabold sm:text-xl">
                  Ms. Arc runs onboarding, counting, levels &amp; extra roles
                </h3>
                <p className="text-xs font-medium text-[var(--muted)]">
                  Unlock Fun &amp; Games (OwO, Counting, Mudae), Music &amp; Watch-Together rooms, and hackathon pings.
                </p>
              </div>
            </div>
            <a
              href={ZYRON_LINKS.discord}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn inline-flex items-center gap-1.5 rounded-md bg-[var(--purple)] px-4 py-2.5 text-xs font-extrabold text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Enter ZYRON Discord
            </a>
          </div>
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--emerald)]/20 px-4 py-3 text-xs font-bold">
            <strong>Mandatory for All Participants:</strong> Everyone must join the{" "}
            <a
              href={ZYRON_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--purple)] underline"
            >
              WhatsApp Community [General] group
            </a>{" "}
            for all updates, doubts, and the <strong>Dec 28, 11:00 AM Google Meet QnA Webinar</strong> link.
          </div>
        </section>
      </ScrollReveal>

      {/* 8. FAQ Accordion */}
      <ScrollReveal direction="up">
        <section id="faq" className="swiss-card rounded-2xl p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-extrabold sm:text-2xl">RULES &amp; FAQ</h2>
            <div className="flex gap-2">
              {["All", "ZYRON Forge", "Community"].map((cat) => (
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
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--emerald)]/20 px-4 py-3 text-xs font-bold">
            <strong>Mandatory for All Participants:</strong> Everyone must join the{" "}
            <a
              href={ZYRON_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--purple)] underline"
            >
              WhatsApp Community [General] group
            </a>{" "}
            for all updates, doubts, and the <strong>Dec 28, 11:00 AM Google Meet QnA Webinar</strong> link.
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
