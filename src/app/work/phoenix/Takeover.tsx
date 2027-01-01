"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, smooth } from "@/lib/ease";
import s from "./page.module.css";

/** The homepage sun grows, turns Phoenix blue and fills the screen. */
export function Takeover({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current, view = viewRef.current;
    if (!track || !view) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = track.getBoundingClientRect();
      const v = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
      view.style.setProperty("--grow", smooth(0.08, 0.6, v).toFixed(3));
      view.style.setProperty("--tint", smooth(0.2, 0.55, v).toFixed(3));
      view.style.setProperty("--leave", smooth(0.06, 0.26, v).toFixed(3));
      view.dataset.scene = v < 0.2 ? "title" : v < 0.6 ? "sun" : "line";
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section ref={trackRef} className={s.track}>
      <div ref={viewRef} className={s.view} data-scene="title">
        <div className={s.sun} aria-hidden="true"><i /></div>
        <h1 className={`display ${s.title}`}><span>Phoenix</span> <span>Racing</span></h1>
        <div className={s.intro}>{children}</div>
        <p className={`display ${s.line}`}>Four decisions hold it together</p>
      </div>
    </section>
  );
}
