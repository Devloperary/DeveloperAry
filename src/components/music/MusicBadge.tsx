"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function MusicBadge({ text }: { text: string }) {
  const groupRef = useRef<SVGGElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const group = groupRef.current;
    const section = group?.closest("section");
    if (!group || !section || reduced) return;
    let frame = 0;
    let previous = 0;
    let visible = false;
    let angle = 0;

    const stop = () => {
      visible = false;
      cancelAnimationFrame(frame);
    };
    const tick = (time: number) => {
      if (!visible || document.visibilityState === "hidden") return;
      if (previous) angle = (angle + (time - previous) * 0.018) % 360;
      previous = time;
      group.style.transform = `rotate(${angle}deg)`;
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (visible || document.visibilityState === "hidden") return;
      visible = true;
      previous = 0;
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop());
    observer.observe(section);
    const onVisibility = () => document.visibilityState === "hidden" ? stop() : start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  return (
    <div className="hero-music-base" aria-label={text}>
      <svg viewBox="0 0 200 200" role="img" aria-hidden="true">
        <defs><path id="hero-badge-ring" d="M 100 100 m -80 0 a 80 80 0 1 1 160 0 a 80 80 0 1 1 -160 0" /></defs>
        <g ref={groupRef} className="hero-music-rotating">
          <circle cx="100" cy="100" r="98" fill="var(--paper)" />
          <text fill="var(--ink)" fontFamily="var(--font-geist-mono)" fontSize="12.5" letterSpacing=".1em">
            <textPath href="#hero-badge-ring" textLength="496" lengthAdjust="spacing">{text}</textPath>
          </text>
        </g>
        <circle cx="100" cy="100" r="4.5" fill="var(--hot)" />
      </svg>
    </div>
  );
}
