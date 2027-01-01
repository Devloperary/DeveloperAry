"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import s from "./page.module.css";

type Key = "loading" | "phone" | "backup" | "names";
type View = "live" | "loader" | "blank" | "still" | "broken";

const ALL_ON: Record<Key, boolean> = { loading: true, phone: true, backup: true, names: true };
const LOAD_MS = 3000;
const STAY_MS = 6500;

const DECISIONS: { key: Key; name: string; on: string; off: string }[] = [
  { key: "loading", name: "Loading screen", on: "On the laptop, the wait feels like part of the site again.", off: "Watch the laptop. Same wait, but now the screen is empty." },
  { key: "phone", name: "Phone version", on: "The phone gets its own version and runs smoothly.", off: "Look at the phone. It stutters, and the wheel covers the words." },
  { key: "backup", name: "No-3D backup", on: "The tablet can't run 3D, so it shows a still picture.", off: "The tablet can't run 3D, and now nothing takes its place." },
  { key: "names", name: "Giant names", on: "The car owns every screen again.", off: "Everything works, but it could be any website." },
];

const at = (r: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return `${(200 + r * Math.cos(a)).toFixed(1)} ${(200 + r * Math.sin(a)).toFixed(1)}`;
};
const SPOKES = [0, 1, 2, 3, 4]
  .map((k) => k * 72 - 90)
  .map((d) => `M${at(38, d - 5)}L${at(144, d - 9)}M${at(38, d + 5)}L${at(144, d + 9)}`)
  .join("");

function Wheel() {
  return (
    <svg viewBox="0 0 400 400">
      <g className={s.spin}>
        <circle cx="200" cy="200" r="196" fill="#04080e" />
        <circle cx="200" cy="200" r="188" fill="none" stroke="#20303f" strokeWidth="9" strokeDasharray="4 11" />
        <circle cx="200" cy="200" r="168" fill="none" stroke="#1a2835" strokeWidth="3" />
        <circle cx="200" cy="200" r="150" fill="#0b1824" stroke="#a9c6d8" strokeWidth="5" />
        <circle cx="200" cy="200" r="88" fill="#6d7f8d" />
        <circle cx="200" cy="200" r="72" fill="none" stroke="#0b1824" strokeWidth="8" strokeLinecap="round" strokeDasharray="0.1 18.7" />
        <path d={SPOKES} stroke="#f2f6fa" strokeWidth="12" strokeLinecap="round" />
        <circle cx="200" cy="200" r="36" fill="#0b1824" stroke="#a9c6d8" strokeWidth="4" />
        <circle cx="200" cy="200" r="15" fill="var(--sun-a)" />
      </g>
      <path d="M78 118A146 146 0 0 1 166 58" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

const WING = ["M94 104C64 104 36 84 22 44", "M93 86C70 80 52 60 44 26", "M95 122C70 128 44 118 26 90"];

function Bird() {
  return (
    <svg viewBox="0 0 200 160">
      <path pathLength={1} d="M100 146C90 108 92 78 100 38C108 78 110 108 100 146" />
      <g>{WING.map((d) => <path key={d} pathLength={1} d={d} />)}</g>
      <g transform="translate(200 0) scale(-1 1)">{WING.map((d) => <path key={d} pathLength={1} d={d} />)}</g>
    </svg>
  );
}

/** A small website drawn from scratch, in the spirit of the team site. */
function MiniSite({ view, names }: { view: View; names: boolean }) {
  return (
    <div className={s.site} data-view={view} data-names={names}>
      <div className={s.nav}><i /><i /><i /></div>
      <span className={s.ghost}>Tadit</span>
      <div className={s.wheel}><Wheel /></div>
      <div className={s.still}><Wheel /></div>
      <div className={s.broken} />
      <div className={s.copy}><b>Tadit</b><span>2024–25</span><i /><i /></div>
      <div className={s.loader}><Bird /></div>
    </div>
  );
}

export function Playground() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [on, setOn] = useState(ALL_ON);
  const [last, setLast] = useState<Key | null>(null);
  const [visit, setVisit] = useState({ loading: false });
  const [seen, setSeen] = useState(false);
  const [message, setMessage] = useState("Three visitors, three problems. Press a word to take its fix away.");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The laptop visitor keeps reloading, so the wait is always worth watching
  useEffect(() => {
    if (!seen || (reduced && !visit.loading)) return;
    const id = window.setTimeout(() => setVisit((v) => ({ loading: !v.loading })), visit.loading ? LOAD_MS : STAY_MS);
    return () => window.clearTimeout(id);
  }, [visit, seen, reduced]);

  const toggle = (key: Key) => {
    const next = { ...on, [key]: !on[key] };
    const decision = DECISIONS.find((d) => d.key === key);
    setOn(next);
    setLast(key);
    setVisit({ loading: key === "loading" });
    setMessage(Object.values(next).some(Boolean)
      ? (next[key] ? decision?.on : decision?.off) ?? ""
      : "All four are gone. Three visitors, three bad visits.");
  };

  const restore = () => {
    setOn(ALL_ON);
    setLast(null);
    setVisit({ loading: true });
    setMessage("Everything is back, for all three.");
  };

  const allOff = !Object.values(on).some(Boolean);
  const hit = (key: Key) => last === key || last === "names";
  const laptop: View = visit.loading ? (on.loading ? "loader" : "blank") : "live";

  return (
    <section ref={root} className={s.play} aria-labelledby="undo">
      <div className={s.choices}>
        <h2 id="undo">Now undo them</h2>
        {DECISIONS.map(({ key, name }) => (
          <button key={key} type="button" role="switch" aria-checked={on[key]} className={s.choice} onClick={() => toggle(key)}>
            <span className={`display ${s.word}`}>{name}</span>
            <span className={s.state} aria-hidden="true">{on[key] ? "On" : "Off"}</span>
          </button>
        ))}
        <p className={s.message} aria-live="polite">{message}</p>
        {allOff && <button type="button" className={s.restore} onClick={restore}>Put everything back</button>}
      </div>

      <div className={s.stage}>
        <figure className={`${s.device} ${s.onLaptop}`} data-hit={hit("loading")}>
          <div className={s.laptop} aria-hidden="true"><MiniSite view={laptop} names={on.names} /></div>
          <figcaption>
            <b>Slow connection</b>
            <span>{!visit.loading ? "Loaded" : on.loading ? "Loading, and you can tell" : "Loading, but it looks broken"}</span>
          </figcaption>
        </figure>
        <figure className={`${s.device} ${s.onTablet}`} data-hit={hit("backup")}>
          <div className={s.tablet} aria-hidden="true"><MiniSite view={on.backup ? "still" : "broken"} names={on.names} /></div>
          <figcaption>
            <b>No 3D support</b>
            <span>{on.backup ? "Gets a still picture" : "Gets an empty box"}</span>
          </figcaption>
        </figure>
        <figure className={`${s.device} ${s.onPhone}`} data-hit={hit("phone")}>
          <div className={s.phone} data-tuned={on.phone} aria-hidden="true"><MiniSite view="live" names={on.names} /></div>
          <figcaption>
            <b>On a phone</b>
            <span>{on.phone ? "Runs smoothly" : "Stutters"}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}