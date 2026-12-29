"use client";

import { useEffect, useRef, useState } from "react";
import { CdPlayer, type MusicTrack } from "@/components/music/CdPlayer";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { WorkList } from "@/components/sections/WorkList";
import type { Project } from "@/config/site";
import { DEFAULT_THEME, THEMES } from "@/config/themes";
import { clamp, smooth } from "@/lib/ease";
import type { Race } from "@/lib/race";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useTheme } from "@/lib/useTheme";

type Props = {
  name: string;
  role: string;
  location: string;
  intro: string;
  tracks: MusicTrack[];
  baseText: string;
  volume: number;
  projects: { project: Project; hasImage: boolean }[];
};

const SCREENS = 7;
const WORK_AT = 0.69;

const fade = (el: HTMLElement | null, amount: number) => {
  if (!el) return;
  el.style.opacity = String(amount);
  el.style.visibility = amount > 0.01 ? "visible" : "hidden";
};

export function RaceHero({ name, role, location, intro, tracks, baseText, volume, projects }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{ race: Race; paint: () => void } | null>(null);
  const [active, setActive] = useState(0);
  const [asList, setAsList] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const theme = useTheme();
  const lenis = useSmoothScroll();
  const list = asList || failed || reduced;
  const project = projects[active]?.project;

  useEffect(() => {
    const host = canvasRef.current, section = sectionRef.current;
    if (!host || !section) return;
    let race: Race | null = null, gone = false, seen = true;
    let raf = 0, last = 0, time = 0, p = 0, pointer = 0, aim = 0, shown = 0;
    let start = reduced ? 1 : 0;
    let lifted = reduced || !!(window as Window & { __preloaderDone?: boolean }).__preloaderDone;
    const lift = () => { lifted = true; };
    window.addEventListener("preloader:done", lift);

    const progress = () => {
      const box = section.getBoundingClientRect(), room = box.height - window.innerHeight;
      return room < 60 ? 0 : clamp(-box.top / room) * 10;
    };
    const paint = () => {
      if (!race) return;
      const index = race.frame(p, start, time, pointer);
      if (index !== shown) { shown = index; setActive(index); }
      const leaving = 1 - smooth(0.1, 0.75, p);
      fade(introRef.current, leaving);
      fade(playerRef.current, leaving);
      fade(captionRef.current, smooth(6.5, 6.9, p));
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      p += (progress() - p) * (1 - Math.exp(-dt * 12));
      time += dt * (1 + 0.8 * smooth(0.4, 2, p) * (1 - smooth(4, 5, p)));
      if (lifted) start = Math.min(1, start + dt / 2);
      pointer += (aim - pointer) * (1 - Math.exp(-dt * 4));
      paint();
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (raf || !race || !seen || reduced || document.visibilityState === "hidden") return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const pause = () => { cancelAnimationFrame(raf); raf = 0; };
    const resize = () => {
      if (!race || !host.clientWidth) return;
      race.resize(host.clientWidth, host.clientHeight);
      paint();
    };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") aim = e.clientX / window.innerWidth - 0.5; };
    const visibility = () => { if (document.visibilityState === "hidden") pause(); else play(); };

    const observer = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) play(); else pause(); });
    const sizer = new ResizeObserver(resize);

    void (async () => {
      try {
        const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "Archivo, sans-serif";
        const [{ createRace }] = await Promise.all([
          import("@/lib/race"),
          Promise.race([
            document.fonts.load(`900 extra-condensed 100px ${family}`),
            new Promise((resolve) => setTimeout(resolve, 2500)),
          ]),
        ]);
        if (gone) return;
        race = createRace(host, name, projects.map(({ project: item, hasImage }) => ({ title: item.title, image: hasImage ? item.image : undefined })), family);
        const id = document.documentElement.dataset.theme ?? DEFAULT_THEME;
        race.setTheme(THEMES.find((entry) => entry.id === id) ?? THEMES[0]);
        sceneRef.current = { race, paint };
        observer.observe(section);
        sizer.observe(host);
        resize();
        play();
        host.classList.add("ready");
      } catch (error) {
        console.error("3D track failed:", error);
        if (!gone) setFailed(true);
      }
    })();

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      gone = true;
      window.removeEventListener("preloader:done", lift);
      pause();
      observer.disconnect();
      sizer.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", visibility);
      sceneRef.current = null;
      race?.dispose();
    };
  }, [name, projects, reduced]);

  useEffect(() => {
    sceneRef.current?.race.setTheme(theme);
    sceneRef.current?.paint();
  }, [theme]);

  const toWork = (seconds: number) => {
    const el = document.getElementById("work");
    if (!el) return;
    if (lenis?.current) lenis.current.scrollTo(el, { duration: seconds });
    else el.scrollIntoView();
  };
  const switchView = (next: boolean) => {
    setAsList(next);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById("work")?.scrollIntoView({ behavior: "instant" });
    }));
  };

  return (
    <>
      <section id="top" ref={sectionRef} className="race" style={{ height: list ? "100svh" : `${SCREENS * 100}svh` }}>
        {!list && <div id="work" className="race-anchor" style={{ top: `${(SCREENS - 1) * 100 * WORK_AT}svh` }} />}
        <div className="race-stage">
          <div ref={canvasRef} className="race-canvas" aria-hidden="true" />
          <h1 className={failed ? "race-title display" : "visually-hidden"}>{name}</h1>

          <div ref={introRef} className="race-intro">
            <p className="label">{role}, {location}</p>
            <p>{intro}</p>
            <button type="button" className="race-button" onClick={() => toWork(list ? 1.2 : 5)}>See my work</button>
          </div>

          {tracks.length > 0 && (
            <div ref={playerRef} className="hero-player-layer">
              <CdPlayer tracks={tracks} baseText={baseText} volume={volume} />
            </div>
          )}

          {!list && project && (
            <div ref={captionRef} className="race-caption" style={{ opacity: 0, visibility: "hidden" }}>
              <div aria-live="polite">
                <h2 className="display">{project.title}</h2>
                <p>{project.summary}</p>
              </div>
              <div className="race-links">
                {project.live && <a href={project.live} target="_blank" rel="noreferrer">Visit site</a>}
                <a href={project.repo} target="_blank" rel="noreferrer">View code</a>
                <button type="button" onClick={() => switchView(true)}>See all as a list</button>
              </div>
            </div>
          )}
        </div>
      </section>

      {list && <WorkList projects={projects} />}
      {asList && !failed && !reduced && (
        <button type="button" className="race-back" onClick={() => switchView(false)}>Back to the 3D ring</button>
      )}
    </>
  );
}
