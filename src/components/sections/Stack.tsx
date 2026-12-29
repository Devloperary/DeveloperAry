"use client";

import { useEffect, useRef, useState } from "react";
import { PopUp } from "@/components/text/PopUp";
import { PROJECTS } from "@/config/site";
import { SKILLS } from "@/config/skills";
import { mix, smooth } from "@/lib/ease";
import { useReducedMotion } from "@/lib/useReducedMotion";

const SPOTS = SKILLS.map((_, i) => {
  const y = 1 - (2 * (i + 0.5)) / SKILLS.length, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
});

const usedIn = (skill: string) =>
  PROJECTS.filter((project) => project.stack.some((item) => item === skill || item === `${skill} CSS`)).map((project) => project.title);

function describe(skill: string) {
  const names = usedIn(skill);
  if (!names.length) return "Part of my toolkit.";
  if (names.length === PROJECTS.length) return "Used in every project here.";
  return `Used in ${names.join(", ")}.`;
}

export function Stack() {
  const globeRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const items = Array.from(globe.querySelectorAll<HTMLButtonElement>(".globe-item"));
    let raf = 0, last = 0, spin = 0, open = reduced ? 1 : 0, tilt = 0, aim = 0, paused = false, seen = false;

    const draw = () => {
      const w = globe.clientWidth, h = globe.clientHeight, size = Math.min(w * 0.4, h * 0.41);
      const ay = spin + globe.getBoundingClientRect().top * -0.0012, ax = 0.35 + tilt * 0.6;
      items.forEach((item, i) => {
        const [x, y, z] = SPOTS[i], g = smooth(i * 0.02, 0.6 + i * 0.02, open), far = mix(2.4, 1, g);
        const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = z * Math.cos(ay) - x * Math.sin(ay);
        const y1 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = z1 * Math.cos(ax) + y * Math.sin(ax), near = (z2 + 1) / 2;
        item.style.transform = `translate(-50%, -50%) translate(${x1 * size * far}px, ${y1 * size * far}px) scale(${mix(0.6, 1.12, near)})`;
        item.style.zIndex = String(Math.round(near * 100));
        item.style.opacity = String(g * mix(0.38, 1, near));
      });
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!paused) spin += dt * 0.28;
      open = Math.min(1, open + dt / 1.1);
      tilt += (aim - tilt) * (1 - Math.exp(-dt * 4));
      draw();
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (raf || reduced || !seen) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const pause = () => { cancelAnimationFrame(raf); raf = 0; };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aim = e.clientY / window.innerHeight - 0.5;
      paused = !!(e.target as Element).closest(".globe-item");
    };
    const leave = () => { aim = 0; paused = false; };

    const observer = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) play(); else pause(); }, { threshold: 0.15 });
    const sizer = new ResizeObserver(draw);
    observer.observe(globe);
    sizer.observe(globe);
    globe.addEventListener("pointermove", move);
    globe.addEventListener("pointerleave", leave);
    return () => {
      pause();
      observer.disconnect();
      sizer.disconnect();
      globe.removeEventListener("pointermove", move);
      globe.removeEventListener("pointerleave", leave);
    };
  }, [reduced]);

  return (
    <section id="stack" className="stack-section">
      <header className="section-header">
        <h2 className="section-title display"><PopUp text="Stack" /></h2>
      </header>
      <div className="globe-layout">
        <div className="globe-note" aria-live="polite">
          <strong className="display">{picked ?? "What I build with"}</strong>
          <p>{picked ? describe(picked) : "Pick a logo to see where I used it."}</p>
        </div>
        <div ref={globeRef} className="globe">
          {SKILLS.map((skill) => (
            <button key={skill.name} type="button" className="globe-item" aria-pressed={picked === skill.name} onClick={() => setPicked(skill.name)}>
              <i data-short={skill.name.slice(0, 2)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={skill.logo} alt="" width={36} height={36} draggable={false}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (skill.backup && img.src !== skill.backup) img.src = skill.backup;
                    else { img.style.display = "none"; img.parentElement?.classList.add("no-logo"); }
                  }} />
              </i>
              {skill.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
