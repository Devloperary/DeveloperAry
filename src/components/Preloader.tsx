"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Props = { lines: string[]; ringText: string; location: string };

const LOOKS: CSSProperties[] = [
  { color: "transparent", WebkitTextStroke: "2px var(--paper)" },
  { color: "var(--hot)" },
  { color: "var(--paper)" },
];
const FULL = "polygon(0% 0%, 130% 0%, 100% 100%, 0% 100%)";
const EMPTY = "polygon(0% 0%, 0% 0%, -30% 100%, 0% 100%)";

export default function Preloader({ lines, ringText, location }: Props) {
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const hot = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const disc = useRef<SVGGElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const num = useRef<SVGTextElement>(null);
  const words = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = sessionStorage.getItem("preloaded") === "1"; } catch {}

    const FILL = seen ? 600 : 2100; // shorter on repeat visits
    const HOLD = seen ? 50 : 250;
    const start = performance.now();
    let raf = 0, current = -1, fonts = false, alive = true, launched = false;
    document.fonts.ready.then(() => { fonts = true; });

    const show = (n: number) => {
      if (n === current) return;
      current = n;
      words.current.forEach((el, i) => { if (el) el.style.visibility = i === n ? "visible" : "hidden"; });
      if (reduce) return;
      words.current[n]?.querySelectorAll<HTMLElement>("[data-pl]").forEach((l, i) =>
        l.animate(
          [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
          { duration: 480, delay: i * 24, easing: "cubic-bezier(.2,1.35,.4,1)", fill: "both" }
        )
      );
    };

    const launch = () => {
      if (launched) return;
      launched = true;
      cancelAnimationFrame(raf);
      try { sessionStorage.setItem("preloaded", "1"); } catch {}
      (window as Window & { __preloaderDone?: boolean }).__preloaderDone = true;
      window.dispatchEvent(new Event("preloader:done"));
      const end = () => { if (alive) setGone(true); };

      if (reduce) {
        const fade = root.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
        if (fade) fade.onfinish = end; else end();
        return;
      }
      const wipe = (el: HTMLElement | null, delay: number) =>
        el?.animate([{ clipPath: FULL }, { clipPath: EMPTY }],
          { duration: 850, delay, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" });
      wipe(ink.current, 0);
      const last = wipe(hot.current, 130);
      if (last) last.onfinish = end; else end();
    };

    const tick = (now: number) => {
      const t = Math.max(0, now - start);
      const p = reduce ? 1 : Math.min(1, t / FILL);
      show(Math.min(lines.length - 1, Math.floor(p * lines.length)));
      if (!reduce) disc.current?.setAttribute("transform", `rotate(${t * 0.06} 100 100)`);
      if (ring.current) ring.current.style.strokeDashoffset = String(100 - p * 100);
      if (num.current) num.current.textContent = String(Math.round(p * 100));
      if ((reduce || t >= FILL + HOLD) && (fonts || t > 3500)) launch();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Any click, key or scroll skips it
    const events = ["pointerdown", "keydown", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, launch, { passive: true }));
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      events.forEach((e) => window.removeEventListener(e, launch));
    };
  }, [lines]);

  if (gone) return null;

  return (
    <div ref={root} id="preloader" aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: 100, overflow: "hidden" }}>
      <noscript><style>{`#preloader{display:none}`}</style></noscript>
      <div ref={hot} style={{ position: "absolute", inset: 0, background: "var(--hot)" }} />

      <div ref={ink} style={{
        position: "absolute", inset: 0, background: "var(--ink)", color: "var(--paper)",
        padding: "clamp(18px, 3vw, 40px)", display: "flex",
        flexDirection: "column", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div className="label" style={{ color: "var(--dim)" }}>
            <div>{location}</div>
            <div>Tap to skip</div>
          </div>

          <svg viewBox="0 0 200 200" style={{ width: "min(50vw, 40svh)", height: "auto" }}>
            <defs>
              <path id="preloader-ring" d="M100 100 m-80 0 a80 80 0 1 1 160 0 a80 80 0 1 1 -160 0" />
            </defs>
            <g ref={disc}>
              <circle cx="100" cy="100" r="98" fill="var(--paper)" />
              <text fill="var(--ink)" fontSize="12.5" style={{ fontFamily: "var(--font-mono)" }}>
                <textPath href="#preloader-ring" textLength={496}>{ringText}</textPath>
              </text>
            </g>
            <circle cx="100" cy="100" r="69" fill="#1d1d1e" />
            <circle ref={ring} cx="100" cy="100" r="50" fill="none" stroke="var(--hot)" strokeWidth="7"
              pathLength={100} strokeDasharray="100" transform="rotate(-90 100 100)"
              style={{ strokeDashoffset: 100 }} />
            <circle cx="100" cy="100" r="30" fill="var(--hot)" />
            <text ref={num} x="100" y="100" textAnchor="middle" dominantBaseline="central"
              fill="var(--ink)" fontSize="20" fontWeight="500" style={{ fontFamily: "var(--font-mono)" }}>0</text>
          </svg>
        </div>

        <div className="display" style={{
          display: "grid", fontSize: "min(19vw, 34svh)",
          fontVariationSettings: '"wght" 900, "wdth" 62',
        }}>
          {lines.map((word, w) => (
            <div key={word} ref={(el) => { words.current[w] = el; }} style={{
              gridArea: "1 / 1", overflow: "hidden", padding: ".04em 0",
              whiteSpace: "nowrap", visibility: "hidden", ...LOOKS[w % LOOKS.length],
            }}>
              {[...word].map((ch, i) => (
                <span key={i} data-pl="" style={{ display: "inline-block" }}>{ch}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}