"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Code2, Shield, Sparkles, Users } from "lucide-react";
import { ZYRON_LINKS } from "@/data/zyron";
import { BrandLogo } from "@/components/BrandLogo";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="swiss-card rounded-2xl p-8 sm:p-12"
      >
        <div className="flex items-center gap-3">
          <BrandLogo name="zyron" alt="ZYRON" className="h-12 w-12 object-contain" />
          <span className="rounded border-2 border-[var(--ink)] bg-[var(--purple)] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
            REDESIGN IN PROGRESS
          </span>
        </div>

        <h1 className="mt-5 font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold uppercase leading-[0.92] tracking-tighter">
          ZY<span className="text-[var(--purple)]">RON</span> COMMUNITY
        </h1>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-[var(--muted)] sm:text-base">
          A student-led Indian tech, hackathon, and gaming community. All ZYRON Forge hackathon details have been moved to{" "}
          <Link href="/hackathon" className="font-bold text-[var(--purple)] underline">
            /hackathon
          </Link>{" "}
          while we redesign the main homepage.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/hackathon"
            className="swiss-btn inline-flex items-center gap-2 rounded-md bg-[var(--purple)] px-5 py-2.5 text-sm font-extrabold text-white"
          >
            <Code2 className="h-4 w-4" />
            Visit ZYRON Forge Hackathon
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={ZYRON_LINKS.hackathonRegister}
            className="swiss-btn rounded-md bg-[var(--emerald)] px-5 py-2.5 text-sm font-extrabold text-slate-950"
          >
            Register (Solo ₹50 / Duo ₹80)
          </Link>
          <Link
            href={ZYRON_LINKS.manualOnboarding}
            className="swiss-btn rounded-md bg-[var(--panel)] px-5 py-2.5 text-sm font-extrabold"
          >
            Join Community
          </Link>
        </div>
      </motion.section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/hackathon" className="swiss-card rounded-2xl p-5">
          <Sparkles className="h-5 w-5 text-[var(--purple)]" />
          <h2 className="mt-3 font-display text-lg font-extrabold">/hackathon</h2>
          <p className="mt-1 text-xs font-medium text-[var(--muted)]">
            Full ZYRON Forge event details, tracks, schedule, judging &amp; prizes.
          </p>
        </Link>
        <Link href="/forge" className="swiss-card rounded-2xl p-5">
          <Code2 className="h-5 w-5 text-[var(--emerald)]" />
          <h2 className="mt-3 font-display text-lg font-extrabold">/forge</h2>
          <p className="mt-1 text-xs font-medium text-[var(--muted)]">
            Register Solo (₹50) or Duo (₹80) for the 12-hour hackathon.
          </p>
        </Link>
        <Link href="/onboard" className="swiss-card rounded-2xl p-5">
          <Users className="h-5 w-5 text-[var(--orange)]" />
          <h2 className="mt-3 font-display text-lg font-extrabold">/onboard</h2>
          <p className="mt-1 text-xs font-medium text-[var(--muted)]">
            Manual onboarding wizard to pick your ZYRON squad.
          </p>
        </Link>
        <Link href="/workspace" className="swiss-card rounded-2xl p-5">
          <Shield className="h-5 w-5 text-[var(--purple)]" />
          <h2 className="mt-3 font-display text-lg font-extrabold">/workspace</h2>
          <p className="mt-1 text-xs font-medium text-[var(--muted)]">
            Staff login, submissions dashboard &amp; payment verification.
          </p>
        </Link>
      </section>
    </div>
  );
}
