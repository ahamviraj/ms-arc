export const ZYRON_LINKS = {
  discord: "https://discord.gg/munkTwrcjf",
  whatsapp: "https://chat.whatsapp.com/CE1RmwJeab30NpzOb7tkmk",
  instagram: "https://www.instagram.com/zyroncommunity/",
  facebook: "https://www.facebook.com/share/1CZmqeT5dm/",
  unstop: "https://unstop.com/u/fytoplnr79474?lb=usenyAFo&utm_medium=Share&utm_source=WhatsApp",
  hackathonRegister: "/forge",
  manualOnboarding: "/onboard",
  terminalOnboarding: "https://ahamviraj.github.io/ms-arc/terminal_onboarding.html",
  sponsor: "https://scar-ai-zeta.vercel.app/",
  maintainer: "https://ahamviraj.github.io/",
  email: "mailto:zyroncommunity@gmail.com",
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
      "Got a real-world problem from your school, college, neighborhood, or daily life? Propose your own problem statement.",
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
  badgeKey: "zyron-arc" | "zyron-astra" | "zyron-x" | "zyron-nexus";
  tag: string;
  role: string;
  focus: string;
  accentClass: string;
}

export const SQUADS: SquadItem[] = [
  {
    id: "arc",
    name: "Zyron Arc",
    badgeKey: "zyron-arc",
    tag: "CORE BUILDERS",
    role: "Engineering & Systems",
    focus: "Full-stack prototypes, AI tooling, CLI utilities, and national hackathon sprints.",
    accentClass: "bg-[var(--purple)] text-white",
  },
  {
    id: "astra",
    name: "Zyron Astra",
    badgeKey: "zyron-astra",
    tag: "TECH & DESIGN",
    role: "UI/UX & Creative Tech",
    focus: "Product design, motion interfaces, brand systems, and accessible web craft.",
    accentClass: "bg-[var(--emerald)] text-slate-950",
  },
  {
    id: "x",
    name: "Zyron X",
    badgeKey: "zyron-x",
    tag: "GAMING & LABS",
    role: "Competitive & Experimental",
    focus: "Esports nights, Discord bot experiments, Mudae/OwO arenas, and side quests.",
    accentClass: "bg-[var(--orange)] text-slate-950",
  },
  {
    id: "nexus",
    name: "Zyron Nexus",
    badgeKey: "zyron-nexus",
    tag: "EVENTS & CHILL",
    role: "Networking & Community",
    focus: "Watch-together rooms, music lounges, study streaks, and teammate matchmaking.",
    accentClass: "bg-[var(--panel)] text-[var(--ink)]",
  },
];

export const FORGE_SCHEDULE = [
  {
    tag: "WEBINAR • JAN 9",
    title: "Live QnA & Briefing",
    time: "11:00 AM ~ 12:00 PM IST",
    detail: "1-hour Google Meet session to explain rules, tracks, and answer doubts. Meet link shared in WhatsApp [General].",
    badgeClass: "bg-[var(--ink)] text-[var(--bg)]",
  },
  {
    tag: "ROUND 1 • JAN 9",
    title: "Ideathon",
    time: "12:00 PM ~ 03:00 PM IST",
    detail: "Submit a 1-page problem, solution, and impact brief for your chosen or custom PS.",
    badgeClass: "bg-[var(--purple)] text-white",
  },
  {
    tag: "ROUND 2 • JAN 9",
    title: "Buildathon",
    time: "04:00 PM ~ 11:59 PM IST",
    detail: "8 hours of hands-on building solo or with your duo, plus GitHub/Drive code & demo video.",
    badgeClass: "bg-[var(--emerald)] text-slate-950",
  },
  {
    tag: "ROUND 3 • FINALISTS",
    title: "Finale & Judging",
    time: "To Be Announced",
    detail: "Shortlisted teams & solo builders refine prototypes for human judges: Grok Build Plus, Scar AI Research Pack 25 & certificates.",
    badgeClass: "bg-[var(--orange)] text-slate-950",
  },
];

export const JUDGING_CRITERIA = [
  { label: "Real-World Impact & Problem Fit", points: "25", barClass: "bg-[var(--purple)]" },
  { label: "Technical Complexity", points: "20", barClass: "bg-[var(--emerald)]" },
  { label: "Creativity & Novelty", points: "20", barClass: "bg-[var(--orange)]" },
  { label: "Feasibility", points: "15", barClass: "bg-[var(--purple)]" },
  { label: "Presentation (Demo, Video & Deck)", points: "15", barClass: "bg-[var(--emerald)]" },
  { label: "Bonus (Live Preview + Command Logs)", points: "+5", barClass: "bg-[var(--orange)]" },
];

export const JUDGEMENT_PANELS = [
  {
    stage: "IDEATHON SCREENING",
    title: "AI Agent Filtering",
    detail: "Screened by AI agents to shortlist genuine, well-thought-out ideas and block random or bot applications.",
    badgeClass: "bg-[var(--purple)] text-white",
  },
  {
    stage: "BUILDATHON • LEVEL 1",
    title: "AI Shortlisting (Top 50%)",
    detail: "AI agents evaluate submitted code, pitch deck, and logs to shortlist the top 50% of participating entries.",
    badgeClass: "bg-[var(--emerald)] text-slate-950",
  },
  {
    stage: "BUILDATHON • LEVEL 2",
    title: "Judged by [REVEALING SOON]",
    detail: "Human judging panel inspects shortlisted builds to crown the Winner, 1st Runner-Up, and 2nd Runner-Up.",
    badgeClass: "bg-[var(--orange)] text-slate-950",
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
    q: "Can we submit a prebuilt project or old repository?",
    a: "No. All prototypes must be built fresh during the Buildathon window (4:00 PM ~ 11:59 PM IST). Submitting prebuilt projects or recycled repositories will result in disqualification.",
  },
  {
    cat: "ZYRON Forge",
    q: "Can we use open-source libraries, public APIs, or AI coding tools?",
    a: "Yes! You are free to use any open-source packages, frameworks, public APIs, and AI tools. Just disclose what you used and log your commands/prompts to earn bonus points.",
  },
  {
    cat: "ZYRON Forge",
    q: "Who is eligible, and can teammates be from different schools or colleges?",
    a: "Strictly school students (Class 8th–12th), 1st-year college builders, and beginner freelancers (minimum age 14+). Both Solo (1 member) and Duo (team of 2) entries are FREE for everyone, and teammates can be from any school or college.",
  },
  {
    cat: "ZYRON Forge",
    q: "What files do we need to submit in Round 1 and Round 2?",
    a: "Round 1 (Ideathon): a 1-page document covering problem, solution, and impact. Round 2 (Buildathon): Pitch Deck PDF, Source Code (GitHub repo or public Google Drive ZIP), Demo/Pitch Video, plus an optional live preview link.",
  },
  {
    cat: "Community",
    q: "Where do we get updates, the 11 AM Google Meet link, and ask doubts?",
    a: "Everyone must join the ZYRON WhatsApp Community [General] group. All official updates, doubts resolution, and the Jan 9, 2027 (11:00 AM – 12:00 PM IST) Google Meet QnA webinar link will be shared there.",
  },
  {
    cat: "Community",
    q: "Can I participate solo, or find a teammate for ZYRON Forge?",
    a: "Yes! You can participate solo or as a duo (team of 2). If you want a partner, hop into the ZYRON WhatsApp [General] group or Discord server to match with another builder before Ideathon begins.",
  },
  {
    cat: "Community",
    q: "How do I pick my ZYRON Squad and unlock Discord rooms?",
    a: "Submit the Community Onboarding form (/onboard) or Terminal form, then join our Discord server. Ms. Arc lets you customize Fun & Games, Music & Stream, and event pings anytime.",
  },
];
