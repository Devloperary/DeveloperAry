const D = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/";
const S = "https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/";

export type Skill = { name: string; logo: string; backup?: string };

export const SKILLS: Skill[] = [
  { name: "React", logo: `${D}react/react-original.svg`, backup: `${S}react.svg` },
  { name: "C++", logo: `${D}cplusplus/cplusplus-original.svg`, backup: `${S}cplusplus.svg` },
  { name: "Next.js", logo: `${D}nextjs/nextjs-original.svg`, backup: `${S}nextdotjs.svg` },
  { name: "Python", logo: `${D}python/python-original.svg`, backup: `${S}python.svg` },
  { name: "TypeScript", logo: `${D}typescript/typescript-original.svg`, backup: `${S}typescript.svg` },
  { name: "MongoDB", logo: `${D}mongodb/mongodb-original.svg`, backup: `${S}mongodb.svg` },
  { name: "GitHub", logo: `${D}github/github-original.svg`, backup: `${S}github.svg` },
  { name: "JavaScript", logo: `${D}javascript/javascript-original.svg`, backup: `${S}javascript.svg` },
  { name: "Tailwind", logo: `${D}tailwindcss/tailwindcss-original.svg`, backup: `${S}tailwindcss.svg` },
  { name: "Node.js", logo: `${D}nodejs/nodejs-original.svg`, backup: `${S}nodedotjs.svg` },
  { name: "Clerk", logo: `${S}clerk.svg` },
  { name: "HTML", logo: `${D}html5/html5-original.svg`, backup: `${S}html5.svg` },
  { name: "Git", logo: `${D}git/git-original.svg`, backup: `${S}git.svg` },
  { name: "Postman", logo: `${D}postman/postman-original.svg`, backup: `${S}postman.svg` },
  { name: "CSS", logo: `${D}css3/css3-original.svg`, backup: `${S}css.svg` },
  { name: "VS Code", logo: `${D}vscode/vscode-original.svg` },
  { name: "Mongoose", logo: `${D}mongoose/mongoose-original.svg`, backup: `${S}mongoose.svg` },
  { name: "npm", logo: `${D}npm/npm-original-wordmark.svg`, backup: `${S}npm.svg` },
];
