export const SITE = {
  name: "Ary Patel",
  initials: "ACP",
  role: "Full-stack developer",
  location: "Surat · IN",
  email: "aryacpatel71@gmail.com",
  github: "https://github.com/Devloperary",
  githubHandle: "Devloperary",
  linkedin: "https://www.linkedin.com/in/arya-patel-142790378/",
  resume: "/resume.pdf",
  copyrightYear: 2027,
  available: "",
  url: "https://developer-ary.vercel.app",
};

export const SITE_MONOGRAM = SITE.name.startsWith("ACP")
  ? "YN"
  : SITE.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toUpperCase();

export const HERO = {
  meta: `${"Ary Patel".toUpperCase()} - FULL-STACK DEVELOPER`,
  lines: ["Full", "Stack", "Developer"],
  rotatorPrefix: "I build",
  rotator: [
    "web applications",
    "productivity tools",
    "engineering solutions",
    "digital experiences",
  ],
  intro:
    "Electrical engineering student at SVNIT Surat who builds full-stack web apps, and the website for our Formula Student team, Phoenix Racing.",
  badge: "",
};

export type Track = {
  id: string;
  title: string;
  artist: string;
  key: string;
  cover: string;
  color: string;
};

export const MUSIC: { baseText: string; volume: number; tracks: Track[] } = {
  baseText: "DESIGN IT · BUILD IT · SHIP IT · ",
  volume: 0.7,
  tracks: [
    {
      id: "back-in-black",
      title: "Back in Black",
      artist: "AC/DC",
      key: "Back In Black.m4a",
      cover: "/music/covers/back-in-black.jpg",
      color: "#2a2a2b",
    },
    {
      id: "thunderstruck",
      title: "Thunderstruck",
      artist: "AC/DC",
      key: "Thunderstruck.m4a",
      cover: "/music/covers/thunderstruck.jpg",
      color: "#ff4a1c",
    },
    {
      id: "highway-star",
      title: "Highway Star",
      artist: "Deep Purple",
      key: "Highway Star.m4a",
      cover: "/music/covers/highway-star.jpg",
      color: "#378ADD",
    },
    {
      id: "radar-love",
      title: "Radar Love",
      artist: "Golden Earring",
      key: "Radar Love.m4a",
      cover: "/music/covers/radar-love.jpg",
      color: "#D4537E",
    },
  ],
};

export const STATS = [
  { value: 4, decimals: 0, pad: 2, label: "Projects built" },
  { value: 3, decimals: 0, pad: 2, label: "Certifications" },
  { text: "'28", label: "Graduating" },
];

export const BAND = ["Design it", "Build it", "Ship it"];

export type Project = {
  slug: "phoenix" | "applytrack" | "focus-desk" | "attendly";
  title: string;
  summary: string;
  points: string[];
  stack: string[];
  year: string;
  repo: string;
  live?: string;
  image?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "phoenix",
    title: "Phoenix Racing",
    year: "2026",
    summary:
      "Official website for the Formula Student / EV racing team at SVNIT Surat.",
    points: [
      "Contributed to a professional website showcasing the team's activities, members and projects.",
      "Built responsive sections, reusable components and modern UI.",
      "Used Git and GitHub for version control and collaborative development.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Git"],
    repo: "https://github.com/Devloperary/phoenix-racing-website",
    live: "https://phoenix-racing-website.vercel.app/",
    image: "/projects/phoenix.webp",
  },
  {
    slug: "applytrack",
    title: "ApplyTrack",
    year: "2026",
    summary: "Track every job application, from wishlist to offer.",
    points: [
      "Moves each application through stages: wishlist, applied, assessment, interview, offer and rejected.",
      "Logs every move and reminds you to follow up.",
      "Keeps a record of which résumé you sent.",
    ],
    live: "https://applytrack-gold.vercel.app",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Clerk"],
    repo: "https://github.com/Devloperary/applytrack",
    image: "/projects/applytrack.webp",
  },
  {
    slug: "focus-desk",
    title: "Focus Desk",
    year: "2025",
    summary: "Productivity platform for task management and focus tracking.",
    live: "https://focus-desk-xi.vercel.app/",
    points: [
      "Task management, scheduled tasks, calendar integration and goal tracking.",
      "Pomodoro-based focus sessions and daily productivity tracking.",
      "Backend APIs and database for persistent data.",
    ],
    stack: ["Next.js", "React", "JavaScript", "MongoDB", "Tailwind CSS"],
    repo: "https://github.com/Devloperary/Focus-Desk",
    image: "/projects/focus-desk.webp",
  },
  {
    slug: "attendly",
    title: "Attendly",
    year: "2025",
    summary: "Attendance tracking and class bunk planning app.",
    points: [
      "Academic attendance management and bunk planning.",
      "Built the user interface and reusable frontend components.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    repo: "https://github.com/Devloperary/bunkwise",
    live: "https://bunkwise-blond.vercel.app/",
    image: "/projects/attendly.webp",
  },
];

export const STACK = [
  { name: "Languages", items: ["C++", "Python", "JavaScript", "TypeScript"] },
  { name: "Frontend", items: ["HTML", "CSS", "React", "Next.js", "Tailwind"] },
  { name: "Backend", items: ["Node.js", "REST APIs", "Next.js API routes"] },
  { name: "Data & auth", items: ["MongoDB", "Mongoose", "Clerk"] },
  { name: "Tools", items: ["Git", "GitHub", "VS Code", "Postman", "npm"] },
];

export const JOURNEY = [
  {
    no: "01",
    title: "Mindbend",
    role: "Social media team",
    period: "2024",
    chips: ["Tech fest", "SVNIT"],
    panel: ["social media team", "technical & managerial fest", "svnit surat"],
  },
  {
    no: "02",
    title: "Certified",
    role: "Certifications",
    period: "2025 - 26",
    chips: ["Udemy", "NSDC"],
    list: [
      [
        "2026",
        "The Complete AI Guide: ChatGPT, Claude & Generative AI - Udemy",
      ],
      ["2025", "Java Data Structures & Algorithms + LeetCode - Udemy"],
      ["2025", "C++ Bootcamp - Let's Upgrade × NSDC × ITM Edutech"],
    ],
  },
  {
    no: "03",
    title: "Phoenix Racing",
    role: "Technical member · website developer",
    period: "Now",
    current: true,
    chips: ["Next.js", "TypeScript", "Git"],
    panel: [
      "team website",
      "responsive sections",
      "reusable components",
      "git + github workflow",
    ],
  },
];

type ContactMode = {
  tag: string;
  line: string;
  questions: string[];
  answer: [string, string];
  facts: string[];
  buttons: { label: string; kind: string }[];
};

export const CONTACT: {
  modes: Record<"none" | "recruiter" | "client", ContactMode>;
} = {
  modes: {
    none: {
      tag: "",
      line: "Hiring or need a website? Pick one above.",
      questions: ["Need a website?", "Need an intern?", "Need a developer?"],
      answer: ["Let's", "build."],
      facts: [],
      buttons: [{ label: "email", kind: "email" }],
    },
    recruiter: {
      tag: "For recruiters",
      line: "Hiring interns for summer 2027?",
      questions: ["Hiring interns?", "Need React?", "Need Next.js?"],
      answer: ["Let's", "work."],
      facts: ["B.Tech EE · SVNIT", "Next.js · Node · MongoDB"],
      buttons: [
        { label: "email", kind: "email" },
        { label: "Résumé.pdf ↓", kind: "resume" },
        { label: "LinkedIn ↗", kind: "linkedin" },
      ],
    },
    client: {
      tag: "For clients",
      line: "Want a website built?",
      questions: ["Need a website?", "Need a web app?", "Need a team site?"],
      answer: ["Let's", "talk."],
      facts: ["Landing pages", "Web apps", "Team & club sites"],
      buttons: [
        { label: "Start a project ↗", kind: "email-project" },
        { label: "See work ↑", kind: "work" },
        { label: "GitHub ↗", kind: "github" },
      ],
    },
  },
};
export const BAND_BACK = [
  "Lights out",
  "Full throttle",
  "No brakes",
  "Push to deploy",
];
// Option 2: ["Loud music", "Clean code", "Fast sites", "Small details"]
// Option 3: ["Lights out", "Full throttle", "No brakes", "Push to deploy"]
