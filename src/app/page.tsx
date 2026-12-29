import { existsSync } from "node:fs";
import { join } from "node:path";
import { Contact } from "@/components/sections/Contact";
import { Story } from "@/components/story/Story";
import { CdPlayer } from "@/components/music/CdPlayer";
import { MUSIC } from "@/config/site";

const tracks = MUSIC.tracks.map(({ id, title, artist, cover, color }) => ({
  id, title, artist, cover, color,
  hasCover: existsSync(join(process.cwd(), "public", cover)),
}));

export default function Home() {
  return (
    <main id="main-content" className="page-shell">
      <Story player={<CdPlayer tracks={tracks} baseText={MUSIC.baseText} volume={MUSIC.volume} />} />
      <div className="contact-wrap">
        <Contact />
        <span id="contact" />
      </div>
    </main>
  );
}
