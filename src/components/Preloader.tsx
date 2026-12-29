"use client";

import { useEffect, useRef, useState } from "react";
import s from "./Preloader.module.css";

const DRAW = 1700; // ms, same as the ring animation in the CSS

export default function Preloader() {
  const [phase, setPhase] = useState<"wait" | "run" | "out" | "gone">("wait");
  const [count, setCount] = useState(0);
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)); };
    let tick = 0;
    let ended = false;
    let quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { quick ||= sessionStorage.getItem("preloaded") !== null; } catch { /* storage blocked */ }

    const end = () => {
      if (ended) return;
      ended = true;
      timers.forEach(clearTimeout);
      window.clearInterval(tick);
      try { sessionStorage.setItem("preloaded", "1"); } catch { /* storage blocked */ }
      at(0, () => {
        window.dispatchEvent(new Event("preloader:done"));
        setPhase(quick ? "gone" : "out");
      });
      if (!quick) at(600, () => setPhase("gone"));
    };
    skip.current = end;

    if (quick) end();
    else {
      const start = performance.now();
      at(0, () => setPhase("run"));
      tick = window.setInterval(
        () => setCount(Math.min(100, Math.round(((performance.now() - start) / DRAW) * 100))), 40);
      at(2350, end);
    }
    return () => { timers.forEach(clearTimeout); window.clearInterval(tick); };
  }, []);

  if (phase === "gone") return null;

  return (
    <button type="button" aria-label="Skip intro" onClick={() => skip.current()}
      className={`${s.screen} ${phase === "wait" ? "" : s.run} ${phase === "out" ? s.out : ""}`}>
      <span className={s.orb} aria-hidden="true">
        <span className={s.disc} />
        <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" pathLength="1" /></svg>
        <span className={s.mark}>AP</span>
      </span>
      <span className={s.count} aria-hidden="true">{count}%</span>
    </button>
  );
}
