export const projects = [
  {
    name: "Phoenix Racing",
    summary: "The website for SVNIT's Formula Student electric team.",
    detail:
      "Nine pages covering the car, crew, honours and partners, with interactive 3D views of the car and battery pack. Content sits in separate data files, so the team can update it without touching components.",
    role: "Built with Manan", // add exactly what you owned
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "GSAP"],
    image: "/projects/phoenix.webp",
    alt: "Phoenix Racing homepage",
    live: "https://phoenix-racing-website.vercel.app/",
    code: "https://github.com/Devloperary/phoenix-racing-website",
  },
  {
    name: "BunkWise",
    summary: "Tells students how many classes they can safely skip.",
    detail:
      "Upload a calendar and timetable, and Gemini turns them into a schedule. The app then calculates a safe-to-skip count per subject, with no login.",
    role: "Solo project", // confirm
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Gemini"],
    image: "/projects/attendly.webp",
    alt: "BunkWise attendance calculator",
    live: "https://bunkwise-blond.vercel.app/",
    code: "https://github.com/Devloperary/bunkwise",
  },
  {
    name: "ApplyTrack",
    summary: "A job application tracker with AI job matching.",
    detail:
      "Keeps applications in one place, with analytics and secure sign-in through Clerk.", // confirm
    role: "Solo project", // confirm
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Clerk"],
    image: "/projects/applytrack.webp",
    alt: "ApplyTrack dashboard",
    live: "https://applytrack-gold.vercel.app",
    code: "https://github.com/Devloperary/applytrack",
  },
  {
    name: "Focus Desk",
    summary: "One workspace for tasks, goals, dates and focus.",
    detail: "Four connected trackers backed by MongoDB.",
    role: "Solo project", // confirm
    stack: ["Next.js", "React", "JavaScript", "MongoDB", "Tailwind"],
    image: "/projects/focus-desk.webp",
    alt: "Focus Desk homepage",
    live: "https://focus-desk-xi.vercel.app/",
    code: "https://github.com/Devloperary/Focus-Desk",
  },
];