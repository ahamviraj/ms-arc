"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Command, ExternalLink, Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";
import { useApp } from "./ThemeProvider";
import { BrandLogo } from "./BrandLogo";
import { PageTransition } from "./PageTransition";
import { ZYRON_LINKS } from "@/data/zyron";

const PRIMARY_LINKS = [
  { href: "/hackathon", label: "Hackathon" },
  { href: "/hackathon#problems", label: "Tracks" },
  { href: "/hackathon#schedule", label: "Schedule" },
  { href: "/hackathon#prizes", label: "Prizes" },
];

const MORE_LINKS = [
  { href: "/workspace", label: "Staff Workspace (Login)", external: false },
  { href: ZYRON_LINKS.hackathonRegister, label: "Forge Registration", external: false },
  { href: ZYRON_LINKS.manualOnboarding, label: "Manual Onboarding", external: false },
  { href: ZYRON_LINKS.terminalOnboarding, label: "Terminal Onboarding", external: true },
  { href: ZYRON_LINKS.whatsapp, label: "WhatsApp Community", external: true },
  { href: "/hackathon#faq", label: "Hackathon FAQ", external: false },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme, sfxOn, toggleSfx, setCmdOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearMoreTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      clearMoreTimer();
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col justify-between">
      <header className="sticky top-0 z-40 border-b-2 border-[var(--ink)] bg-[var(--bg)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 shrink items-center gap-1.5 font-display text-sm font-extrabold tracking-tight sm:gap-2 sm:text-base"
          >
            <BrandLogo
              name="zyron"
              alt="ZYRON"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <span className="truncate">
              ZY<span className="text-[var(--purple)]">RON</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {PRIMARY_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap rounded-full border-2 border-transparent px-3 py-1 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--ink)] hover:bg-[var(--panel)]"
              >
                {link.label}
              </a>
            ))}

            <div
              ref={moreRef}
              className="relative"
              onMouseEnter={clearMoreTimer}
              onMouseLeave={() => {
                clearMoreTimer();
                closeTimerRef.current = setTimeout(() => setMoreOpen(false), 180);
              }}
            >
              <button
                type="button"
                onClick={() => {
                  clearMoreTimer();
                  setMoreOpen((v) => !v);
                }}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border-2 px-3 py-1 text-xs font-bold transition ${
                  moreOpen
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-transparent text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[var(--panel)]"
                }`}
              >
                More
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${moreOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 top-full z-50 pt-2"
                  >
                    <div
                      role="menu"
                      className="w-56 rounded-xl border-2 border-[var(--ink)] bg-[var(--panel)] p-1.5 shadow-[5px_5px_0_var(--ink)]"
                    >
                      {MORE_LINKS.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target={item.external ? "_blank" : undefined}
                          rel={item.external ? "noreferrer" : undefined}
                          role="menuitem"
                          onClick={() => setMoreOpen(false)}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-bold transition hover:bg-[var(--panel-alt)]"
                        >
                          <span>{item.label}</span>
                          {item.external && <ExternalLink className="h-3 w-3 opacity-60" />}
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden h-8 items-center gap-1 rounded-md border-2 border-[var(--ink)] bg-[var(--panel)] px-2 text-xs font-bold sm:inline-flex"
              aria-label="Open quick jump"
              title="Quick Jump (⌘K)"
            >
              <Command className="h-3.5 w-3.5" />K
            </button>

            <button
              onClick={toggleSfx}
              className="hidden h-8 w-8 items-center justify-center rounded-md border-2 border-[var(--ink)] bg-[var(--panel)] lg:flex"
              aria-label={sfxOn ? "Mute SFX" : "Unmute SFX"}
              title={sfxOn ? "SFX On" : "SFX Muted"}
            >
              {sfxOn ? <Volume2 className="h-3.5 w-3.5 text-[var(--purple)]" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <button
              onClick={toggleTheme}
              className="hidden h-8 w-8 items-center justify-center rounded-md border-2 border-[var(--ink)] bg-[var(--panel)] lg:flex"
              aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <a
              href={ZYRON_LINKS.discord}
              target="_blank"
              rel="noreferrer"
              className="swiss-btn inline-flex h-8 items-center rounded-md bg-[var(--purple)] px-2.5 text-xs font-bold text-white sm:px-3.5"
            >
              Join Discord
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-[var(--ink)] bg-[var(--panel)] lg:hidden"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              key="mobile-nav"
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile navigation"
              className="relative z-40 max-h-[calc(100dvh-56px)] space-y-1.5 overflow-y-auto border-t-2 border-[var(--ink)] bg-[var(--panel)] px-4 py-3 lg:hidden"
            >
              {PRIMARY_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3 py-2 text-xs font-extrabold"
                >
                  {link.label}
                </a>
              ))}
              {MORE_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noreferrer" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-lg border-2 border-[var(--ink)] bg-[var(--bg)] px-3 py-2 text-xs font-extrabold"
                >
                  <span>{link.label}</span>
                  {link.external && <ExternalLink className="h-3.5 w-3.5 opacity-60" />}
                </a>
              ))}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={toggleTheme}
                  className="swiss-btn flex-1 rounded-md bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                >
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </button>
                <button
                  onClick={toggleSfx}
                  className="swiss-btn flex-1 rounded-md bg-[var(--bg)] px-3 py-2 text-xs font-bold"
                >
                  {sfxOn ? "SFX: On" : "SFX: Off"}
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <PageTransition>{children}</PageTransition>
      </main>

      <footer className="border-t-2 border-[var(--ink)] bg-[var(--panel)]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-extrabold">
              <BrandLogo
                name="zyron"
                alt="ZYRON"
                className="h-7 w-7 object-contain"
              />
              <span>
                ZY<span className="text-[var(--purple)]">RON</span> COMMUNITY
              </span>
            </div>
            <p className="mt-2 text-xs font-medium text-[var(--muted)]">
              A student-led Indian tech, hackathon, and gaming community. Build projects, compete in duos, and hang out with Ms. Arc.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider">
              <a
                href={ZYRON_LINKS.maintainer}
                target="_blank"
                rel="noreferrer"
                className="rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2 py-0.5 hover:bg-[var(--purple)] hover:text-white"
              >
                Maintained by Viraj ↗
              </a>
              <span className="rounded border-2 border-[var(--ink)] bg-[var(--panel-alt)] px-2 py-0.5">
                Managed by Core
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs font-bold">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[var(--muted)]">
              Quick Links
            </div>
            <div>
              <Link href="/workspace" className="text-[var(--purple)] hover:underline">
                Staff Workspace (Login) →
              </Link>
            </div>
            <div>
              <Link href={ZYRON_LINKS.hackathonRegister} className="hover:underline">
                ZYRON Forge Registration →
              </Link>
            </div>
            <div>
              <Link href={ZYRON_LINKS.manualOnboarding} className="hover:underline">
                Manual Onboarding Form →
              </Link>
            </div>
            <div>
              <a href={ZYRON_LINKS.terminalOnboarding} target="_blank" rel="noreferrer" className="hover:underline">
                Terminal Onboarding Form →
              </a>
            </div>
          </div>

          <div className="space-y-1.5 text-xs font-bold">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[var(--muted)]">
              Connect &amp; Contact
            </div>
            <div>Email: zyroncommunity@gmail.com</div>
            <div>Phone / WhatsApp: +91 9410829603</div>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={ZYRON_LINKS.discord}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded bg-[var(--purple)] px-2.5 py-1 text-white"
              >
                Discord
              </a>
              <a
                href={ZYRON_LINKS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded bg-[var(--emerald)] px-2.5 py-1 text-slate-950"
              >
                WhatsApp
              </a>
              <a
                href={ZYRON_LINKS.instagram}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded bg-[var(--panel-alt)] px-2.5 py-1"
              >
                Instagram
              </a>
              <a
                href={ZYRON_LINKS.facebook}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded bg-[var(--panel-alt)] px-2.5 py-1"
              >
                Facebook
              </a>
              <a
                href={ZYRON_LINKS.unstop}
                target="_blank"
                rel="noreferrer"
                className="swiss-btn rounded bg-[var(--panel-alt)] px-2.5 py-1"
              >
                Unstop
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
