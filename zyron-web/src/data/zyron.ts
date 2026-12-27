export type DirectoryCategory = "all" | "squads" | "hackathon" | "bot" | "onboarding";

export const ZYRON_LINKS = {
  discord: "https://discord.gg/munkTwrcjf",
  whatsapp: "https://chat.whatsapp.com/CE1RmwJeab30NpzOb7tkmk",
  hackathonRegister: "https://ahamviraj.github.io/ms-arc/hackathon_register.html",
  manualOnboarding: "https://ahamviraj.github.io/ms-arc/manual_onboarding.html",
  terminalOnboarding: "https://ahamviraj.github.io/ms-arc/terminal_onboarding.html",
  email: "mailto:ahamviraj@gmail.com",
};

export interface SquadItem {
  id: string;
  name: string;
  badge: string;
  tag: string;
  role: string;
  focus: string;
  accentClass: string;
}

export const SQUADS: SquadItem[] = [
  {
    id: "arc",
    name: "Zyron Arc",
    badge: "/brand/squad-arc.svg",
    tag: "CORE BUILDERS",
    role: "Engineering & Systems",
    focus: "Full-stack prototypes, AI tooling, CLI utilities, and national hackathon sprints.",
    accentClass: "bg-[var(--purple)] text-white",
  },
  {
    id: "astra",
    name: "Zyron Astra",
    badge: "/brand/squad-astra.svg",
    tag: "TECH & DESIGN",
    role: "UI/UX & Creative Tech",
    focus: "Product design, motion interfaces, brand systems, and accessible web craft.",
    accentClass: "bg-[var(--emerald)] text-slate-950",
  },
  {
    id: "x",
    name: "Zyron X",
    badge: "/brand/squad-x.svg",
    tag: "GAMING & LABS",
    role: "Competitive & Experimental",
    focus: "Esports nights, Discord bot experiments, Mudae/OwO arenas, and side quests.",
    accentClass: "bg-[var(--orange)] text-slate-950",
  },
  {
    id: "nexus",
    name: "Zyron Nexus",
    badge: "/brand/squad-nexus.svg",
    tag: "EVENTS & CHILL",
    role: "Networking & Community",
    focus: "Watch-together rooms, music lounges, study streaks, and teammate matchmaking.",
    accentClass: "bg-[var(--panel)] text-[var(--ink)]",
  },
];

export interface DirectoryEntry {
  id: string;
  name: string;
  category: Exclude<DirectoryCategory, "all">;
  categoryLabel: string;
  format: string;
  ctaLabel: string;
  href: string;
}

export const DIRECTORY_ITEMS: DirectoryEntry[] = [
  {
    id: "forge",
    name: "ZYRON Forge — Dec 28 Hackathon",
    category: "hackathon",
    categoryLabel: "Class 8th–12th & 1st Year",
    format: "12-Hour Duo Buildathon • ₹100 / Team",
    ctaLabel: "Register Duo",
    href: ZYRON_LINKS.hackathonRegister,
  },
  {
    id: "manual",
    name: "Community Manual Onboarding",
    category: "onboarding",
    categoryLabel: "New Members",
    format: "Standard Web Application + Discord Sync",
    ctaLabel: "Open Form",
    href: ZYRON_LINKS.manualOnboarding,
  },
  {
    id: "terminal",
    name: "Terminal-Style Onboarding",
    category: "onboarding",
    categoryLabel: "Developers",
    format: "CLI-Inspired Interactive Application",
    ctaLabel: "Launch Terminal",
    href: ZYRON_LINKS.terminalOnboarding,
  },
  {
    id: "ms-arc",
    name: "Ms. Arc — 24/7 Discord AI Companion",
    category: "bot",
    categoryLabel: "Discord Server",
    format: "Onboarding, Counting, Levels & Extra Roles",
    ctaLabel: "Meet Ms. Arc",
    href: ZYRON_LINKS.discord,
  },
  {
    id: "squad-arc",
    name: "Zyron Arc Squad",
    category: "squads",
    categoryLabel: "Core Builders",
    format: "Hackathon Teams & Project Shipping",
    ctaLabel: "Pick Squad",
    href: ZYRON_LINKS.manualOnboarding,
  },
  {
    id: "squad-astra",
    name: "Zyron Astra Squad",
    category: "squads",
    categoryLabel: "Design & Creative",
    format: "UI/UX Reviews & Brand Experiments",
    ctaLabel: "Pick Squad",
    href: ZYRON_LINKS.manualOnboarding,
  },
  {
    id: "whatsapp",
    name: "ZYRON WhatsApp Teammate Hub",
    category: "hackathon",
    categoryLabel: "All Participants",
    format: "Find Duo Partners & Live Announcements",
    ctaLabel: "Join Group",
    href: ZYRON_LINKS.whatsapp,
  },
];

export const FORGE_SCHEDULE = [
  {
    tag: "ROUND 1 • DEC 28",
    title: "Ideathon",
    time: "12:00 PM ~ 03:00 PM IST",
    detail: "Submit a 1-page problem, solution, and impact brief for your chosen or custom PS.",
    bg: "bg-[var(--purple)] text-white",
  },
  {
    tag: "ROUND 2 • DEC 28",
    title: "Buildathon",
    time: "04:00 PM ~ 11:59 PM IST",
    detail: "8 hours of hands-on building with your duo, plus GitHub/Drive code & demo video.",
    bg: "bg-[var(--emerald)] text-slate-950",
  },
  {
    tag: "ROUND 3 • FINALISTS",
    title: "Finale & Judging",
    time: "To Be Announced",
    detail: "Shortlisted duos refine prototypes for human judges: Grok Build Plus, Scar AI Research Pack 25 & certificates.",
    bg: "bg-[var(--orange)] text-slate-950",
  },
];

export const FAQS = [
  {
    cat: "Community",
    q: "Who can join the ZYRON Community?",
    a: "Indian school students (Class 8th–12th), college builders, designers, and gamers who want to team up for hackathons, ship real projects, or hang out in music and gaming rooms.",
  },
  {
    cat: "Community",
    q: "How do I pick my squad and unlock extra Discord channels?",
    a: "Submit either the Manual Onboarding or Terminal Onboarding form, then join our Discord server. Ms. Arc lets you customize Fun & Games, Music & Stream, and Announcement Pings anytime.",
  },
  {
    cat: "ZYRON Forge",
    q: "Who is eligible for the ZYRON Forge Hackathon?",
    a: "Strictly school students (Class 8th–12th), 1st-year college builders, and beginner freelancers (minimum age 16). Participation is Duo-Only (teams of 2, no solo entries), ₹100 per team.",
  },
  {
    cat: "ZYRON Forge",
    q: "What are the prizes for ZYRON Forge finalists?",
    a: "Winner receives Grok Build (Cursor) Plus for 1 month, Scar AI Research Pack 25 for 6 months, and a Winner Certificate. 1st & 2nd Runner-ups receive Scar AI Research Packs + Runner-up Certificates, and everyone gets a Participation Certificate.",
  },
];
