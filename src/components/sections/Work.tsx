import fs from "node:fs";
import path from "node:path";
import { PROJECTS } from "@/config/site";
import { WorkList } from "@/components/sections/WorkList";

const hasImage = (image?: string) =>
  !!image && fs.existsSync(path.join(process.cwd(), "public", image));

export function Work() {
  const projects = PROJECTS.map((project) => ({
    project,
    hasImage: hasImage(project.image),
  }));
  return <WorkList projects={projects} />;
}
