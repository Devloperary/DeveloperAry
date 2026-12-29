"use client";

import { useEffect, useRef } from "react";
import type { HERO, SITE } from "@/config/site";
import type { MusicTrack } from "@/components/music/CdPlayer";
import { CdPlayer } from "@/components/music/CdPlayer";
import { MusicBadge } from "@/components/music/MusicBadge";
import { HeroHeadline } from "@/components/sections/HeroHeadline";
import { Rotator } from "@/components/text/Rotator";
import { usePreloaderDone } from "@/lib/usePreloaderDone";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { scramble } from "@/lib/scramble";

export function HeroContent({
  hero,
  site,
  tracks,
  baseText,
  volume,
}: {
  hero: typeof HERO;
  site: typeof SITE;
  tracks: MusicTrack[];
  baseText: string;
  volume: number;
}) {
  const ready = usePreloaderDone();
  const metaRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!ready || !metaRef.current) return;
    if (reduced) metaRef.current.textContent = hero.meta;
    else scramble(metaRef.current, hero.meta, 1100);
  }, [hero.meta, reduced, ready]);

  return (
    <section id="top" className="hero">
      <div className="hero-top">
        <span ref={metaRef} className="label">{hero.meta}</span>
        <span className="label">{site.location}</span>
      </div>
      <div className="hero-player-layer">
        {tracks.length > 0
          ? <CdPlayer tracks={tracks} baseText={baseText} volume={volume} />
          : <MusicBadge text={baseText} />}
      </div>
      <HeroHeadline key={ready ? "go" : "wait"} lines={hero.lines} />
      <div className="hero-bottom-row">
        <div>
          <div className="hero-build">
            <span className="display">{hero.rotatorPrefix}</span>
            <Rotator words={hero.rotator} />
          </div>
          <div className="hero-intro-row">
            <p className="hero-intro">{hero.intro}</p>
          </div>
        </div>
      </div>
    </section>
  );
}