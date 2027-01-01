export type ThemeName = "dusk" | "midnight" | "forest" | "plum";

export type Theme = {
  top: string; mid: string; horizon: string;
  sunA: string; sunB: string; field: string; deep: string;
  dawnTop: string; dawnLow: string; dayTop: string; dayLow: string;
  hill: string; ink: string;
};

export const THEMES: Record<ThemeName, Theme> = {
  dusk: { top: "#070816", mid: "#211333", horizon: "#93322c", sunA: "#ff7444", sunB: "#de3a25", field: "#c23320", deep: "#5a130d", dawnTop: "#2c1642", dawnLow: "#dc6240", dayTop: "#f6a26c", dayLow: "#ffdcb2", hill: "#150a16", ink: "#2b0d10" },
  midnight: { top: "#03050f", mid: "#0d1638", horizon: "#2a4488", sunA: "#86a8ff", sunB: "#3a63ee", field: "#2746c4", deep: "#0e1d66", dawnTop: "#101a48", dawnLow: "#4a70d2", dayTop: "#9dbaff", dayLow: "#e2ebff", hill: "#060a1a", ink: "#0a1230" },
  forest: { top: "#04100c", mid: "#0d2a20", horizon: "#4c602a", sunA: "#ffd06a", sunB: "#e58f1c", field: "#9c560c", deep: "#472503", dawnTop: "#10302a", dawnLow: "#8a963c", dayTop: "#cdd98c", dayLow: "#f5f0c8", hill: "#061410", ink: "#10241a" },
  plum: { top: "#0b0514", mid: "#28113c", horizon: "#742c66", sunA: "#ff86b2", sunB: "#d8377a", field: "#a5245a", deep: "#4d0d2a", dawnTop: "#3a1250", dawnLow: "#cc5888", dayTop: "#f3a6c4", dayLow: "#ffe3ec", hill: "#14081a", ink: "#2a0a22" },
};

export const HERO_TEXT =
  "I design and build interactive websites. Electrical engineering student at SVNIT, web developer for Phoenix Racing.";

export type RingProject = {
  name: string; line: string; tech: string[]; live: string; repo: string;
  story?: string;
  /** Put the screenshot in /public/projects and write its path here */
  image?: string;
};

const GH = "https://github.com/Devloperary";

export const RING_PROJECTS: RingProject[] = [
  { name: "Phoenix Racing", line: "Our Formula Student team's website, with 3D views of the car. Built with a teammate.", tech: ["Next.js", "React", "TypeScript", "Tailwind", "GSAP"], live: "https://phoenix-racing-website.vercel.app/", repo: `${GH}/phoenix-racing-website`, story: "/work/phoenix", image: "/projects/phoenix.webp" },
  { name: "ApplyTrack", line: "Follows every job application from wishlist to offer, and reminds you to follow up.", tech: ["Next.js", "React", "TypeScript", "Tailwind", "Clerk"], live: "https://applytrack-gold.vercel.app", repo: `${GH}/applytrack`, image: "/projects/applytrack.webp" },
  { name: "Focus Desk", line: "Tasks, goals and Pomodoro focus sessions in one workspace.", tech: ["Next.js", "React", "JavaScript", "MongoDB", "Tailwind"], live: "https://focus-desk-xi.vercel.app/", repo: `${GH}/Focus-Desk`, image: "/projects/focus-desk.webp" },
  { name: "BunkWise", line: "Reads your timetable with AI and tells you how many classes you can safely skip.", tech: ["Next.js", "React", "TypeScript", "Tailwind", "Gemini"], live: "https://bunkwise-blond.vercel.app/", repo: `${GH}/bunkwise`, image: "/projects/attendly.webp" },
];

const DEV = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";
const SIMPLE = "https://cdn.jsdelivr.net/npm/simple-icons@latest/icons";

export type Logo = {
  name: string; src: string;
  /** Resting place, as a share of the screen: [across, down] */
  spot: [number, number]; phone: [number, number];
};

export const LOGOS: Logo[] = [
  { name: "Next.js", src: `${DEV}/nextjs/nextjs-original.svg`, spot: [0.253, 0.108], phone: [0.386, 0.11] },
  { name: "React", src: `${DEV}/react/react-original.svg`, spot: [0.756, 0.56], phone: [0.634, 0.276] },
  { name: "TypeScript", src: `${DEV}/typescript/typescript-original.svg`, spot: [0.099, 0.151], phone: [0.138, 0.166] },
  { name: "JavaScript", src: `${DEV}/javascript/javascript-original.svg`, spot: [0.506, 0.861], phone: [0.372, 0.631] },
  { name: "Tailwind", src: `${DEV}/tailwindcss/tailwindcss-original.svg`, spot: [0.696, 0.202], phone: [0.862, 0.241] },
  { name: "Node.js", src: `${DEV}/nodejs/nodejs-original.svg`, spot: [0.244, 0.546], phone: [0.386, 0.245] },
  { name: "MongoDB", src: `${DEV}/mongodb/mongodb-original.svg`, spot: [0.856, 0.772], phone: [0.862, 0.631] },
  { name: "Mongoose", src: `${DEV}/mongoose/mongoose-original.svg`, spot: [0.077, 0.565], phone: [0.131, 0.562] },
  { name: "Clerk", src: `${SIMPLE}/clerk.svg`, spot: [0.548, 0.113], phone: [0.634, 0.152] },
  { name: "Python", src: `${DEV}/python/python-original.svg`, spot: [0.314, 0.819], phone: [0.621, 0.638] },
  { name: "C++", src: `${DEV}/cplusplus/cplusplus-original.svg`, spot: [0.801, 0.358], phone: [0.883, 0.369] },
  { name: "HTML", src: `${DEV}/html5/html5-original.svg`, spot: [0.144, 0.767], phone: [0.138, 0.697] },
  { name: "CSS", src: `${DEV}/css3/css3-original.svg`, spot: [0.901, 0.555], phone: [0.897, 0.5] },
  { name: "Git", src: `${DEV}/git/git-original.svg`, spot: [0.401, 0.184], phone: [0.11, 0.428] },
  { name: "GitHub", src: `${DEV}/github/github-original.svg`, spot: [0.696, 0.824], phone: [0.372, 0.759] },
  { name: "VS Code", src: `${DEV}/vscode/vscode-original.svg`, spot: [0.154, 0.353], phone: [0.145, 0.297] },
  { name: "Postman", src: `${DEV}/postman/postman-original.svg`, spot: [0.827, 0.118], phone: [0.621, 0.766] },
  { name: "npm", src: `${DEV}/npm/npm-original-wordmark.svg`, spot: [0.936, 0.339], phone: [0.862, 0.759] },
];

export const STEPS = [
  { year: "2024", title: "SVNIT, Surat", text: "B.Tech in Electrical Engineering, 2024 to 2028, CGPA 9.48. Social media team for Mindbend, the tech fest." },
  { year: "2025", title: "Two apps live", text: "Built Focus Desk and BunkWise. Also finished courses in C++ and Java data structures." },
  { year: "NOW", title: "Phoenix Racing", text: "Technical member and website developer for the Formula Student team. ApplyTrack went live in 2026 too." },
];

export const ABOUT: { photo?: string; lines: string[] } = {
  // photo: "/me.webp",
  lines: [
    "I'm Ary, an electrical engineering student at SVNIT in Surat.",
    "I build websites with React and Next.js, from an empty file to a live link.",
    "I'm open to internships and website projects.",
  ],
};
