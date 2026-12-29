import fs from "node:fs";
import path from "node:path";
import type { MusicTrack } from "@/components/music/CdPlayer";
import { RaceHero } from "@/components/sections/RaceHero";
import { HERO, MUSIC, PROJECTS, SITE } from "@/config/site";
import { storageConfigured } from "@/lib/storage";

const inPublic = (file?: string) => !!file && fs.existsSync(path.join(process.cwd(), "public", file));

export function Hero() {
  const musicOn = process.env.NEXT_PUBLIC_MUSIC_ENABLED !== "false" && storageConfigured;
  const tracks: MusicTrack[] = musicOn
    ? MUSIC.tracks.map(({ id, title, artist, cover, color }) => ({ id, title, artist, cover, color, hasCover: inPublic(cover) }))
    : [];
  const projects = PROJECTS.map((project) => ({ project, hasImage: inPublic(project.image) }));

  return (
    <RaceHero name={SITE.name} role={SITE.role} location="Surat" intro={HERO.intro}
      tracks={tracks} baseText={MUSIC.baseText} volume={MUSIC.volume} projects={projects} />
  );
}
