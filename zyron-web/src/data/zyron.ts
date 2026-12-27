export const ZYRON_LINKS = {
  discord: "https://discord.gg/munkTwrcjf",
  whatsapp: "https://chat.whatsapp.com/CE1RmwJeab30NpzOb7tkmk",
  hackathonRegister: "/forge",
  manualOnboarding: "/onboard",
  terminalOnboarding: "https://ahamviraj.github.io/ms-arc/terminal_onboarding.html",
  email: "mailto:ahamviraj@gmail.com",
};

export interface ProblemStatement {
  id: string;
  code: string;
  title: string;
  domain: string;
  problem: string;
  researchHint: string;
  buildIdea: string;
  stack: string[];
  accent: string;
}

export const PROBLEM_STATEMENTS: ProblemStatement[] = [
  {
    id: "ps-1",
    code: "PS 01",
    title: "Scam, Fake Internship & Phishing Checker",
    domain: "Web / Python Basics & Digital Safety",
    problem:
      "First-year and school students constantly get targeted by fake 'pay ₹500 for an internship certificate' DMs, suspicious scholarship links, and WhatsApp phishing.",
    researchHint:
      "Collect 15–20 real scam/spam patterns targeting students (urgency phrases, fake HR domains, shortened URLs) and document the red flags.",
    buildIdea:
      "A clean web tool or Python script where a student pastes a message or URL and gets a Risk Score + plain-English breakdown of red flags.",
    stack: ["HTML/CSS/JS", "Python", "Regex / Heuristics"],
    accent: "bg-[var(--purple)] text-white",
  },
  {
    id: "ps-2",
    code: "PS 02",
    title: '"Zero-Jargon" Coding Concept Visualizer',
    domain: "EdTech & Interactive Web",
    problem:
      "Official docs for beginner topics (Git branches, loops, recursion, APIs, pointers) feel intimidating to 1st-year and school coders.",
    researchHint:
      "Ask 10–15 classmates which 3 coding concepts confuse them the most and why existing tutorials fail them.",
    buildIdea:
      "An interactive mini-site or CLI guide explaining concepts step-by-step with everyday analogies, simple diagrams, and a 5-question self-check quiz.",
    stack: ["HTML/CSS/JS", "SVG / Canvas", "Vanilla JS"],
    accent: "bg-[var(--emerald)] text-slate-950",
  },
  {
    id: "ps-3",
    code: "PS 03",
    title: '"Study vs. Doomscroll" Focus & Streak Tracker',
    domain: "Productivity & Habit Tech",
    problem:
      "Beginners want to learn coding consistently, but get stuck in tutorial hell or lose track of hours spent scrolling.",
    researchHint:
      "Compare 3–4 focus methods (Pomodoro, active recall, habit streaks) and test what keeps beginners consistent without burnout.",
    buildIdea:
      "A distraction-free web timer + daily coding log showing a visual streak, focus-to-break ratio, and quick reflection notes.",
    stack: ["HTML/CSS/JS", "LocalStorage", "Audio / Timer API"],
    accent: "bg-[var(--orange)] text-slate-950",
  },
  {
    id: "ps-4",
    code: "PS 04",
    title: "Open / Custom Problem Statement",
    domain: "Open Innovation (Student Life / Local Tech)",
    problem:
      "Got a real-world problem from your school, college, neighborhood, or daily life that excites your duo? Propose your own problem statement.",
    researchHint:
      "Clearly define who faces the problem, gather quick real-world observations or survey insights, and show why existing tools fall short.",
    buildIdea:
      "A working beginner-friendly prototype (web app, bot, CLI, or script) that solves the problem cleanly.",
    stack: ["Any Language", "Basic APIs", "Prototype First"],
    accent: "bg-[var(--ink)] text-[var(--bg)]",
  },
];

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

export const FORGE_PRIZES = [
  {
    place: "WINNER",
    badge: "1ST PLACE",
    perks: [
      "Grok Build (Cursor) Plus — 1 Month",
      "Scar AI Research Pack 25 — 6 Months",
      "Certificate of Winner",
    ],
    accent: "bg-[var(--purple)] text-white",
  },
  {
    place: "1ST RUNNER-UP",
    badge: "2ND PLACE",
    perks: [
      "Scar AI Research Pack 25 — 6 Months",
      "Certificate of Runner-Up",
    ],
    accent: "bg-[var(--emerald)] text-slate-950",
  },
  {
    place: "2ND RUNNER-UP",
    badge: "3RD PLACE",
    perks: [
      "Scar AI Research Pack — 3 Months",
      "Certificate of Runner-Up",
    ],
    accent: "bg-[var(--orange)] text-slate-950",
  },
];

export const FAQS = [
  {
    cat: "ZYRON Forge",
    q: "Who is eligible for ZYRON Forge?",
    a: "Strictly school students (Class 8th–12th), 1st-year college builders, and beginner freelancers (minimum age 16). Participation is Duo-Only (teams of 2, no solo entries), ₹100 per team.",
  },
  {
    cat: "ZYRON Forge",
    q: "How does judging work?",
    a: "Two-step inspection: 50% of teams are shortlisted via AI screening, then human judges score finalists out of 100 (Real-World Impact 25, Technical Complexity 20, Creativity 20, Feasibility 15, Presentation 15, plus bonus points for live preview & command logging).",
  },
  {
    cat: "Community",
    q: "How do I pick my squad and unlock extra Discord channels?",
    a: "Submit either the Manual Onboarding or Terminal Onboarding form, then join our Discord server. Ms. Arc lets you customize Fun & Games, Music & Stream, and Announcement Pings anytime.",
  },
  {
    cat: "Community",
    q: "Need a teammate for ZYRON Forge?",
    a: "Hop into the ZYRON WhatsApp Community or Discord #hackathon-announcements channel — we pair solo builders into duos before Ideathon starts.",
  },
];
