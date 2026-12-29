"use client";

import { useEffect, useRef, useState } from "react";
import { SITE, SITE_MONOGRAM } from "@/config/site";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { scramble } from "@/lib/scramble";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useActiveSection } from "@/lib/useActiveSection";

const links = [
  ["Work", "work"],
  ["Stack", "stack"],
  ["Journey", "journey"],
  ["About", "about"],
  ["Contact", "contact"],
] as const;

export function Rail() {
  const active = useActiveSection();
  const [scrambleRequest, setScrambleRequest] = useState(0);
  const scrambleTargetRef = useRef<{ element: HTMLButtonElement; label: string } | null>(null);
  const lenis = useSmoothScroll();
  const reduced = useReducedMotion();

  useEffect(() => {
    const request = scrambleTargetRef.current;
    if (!request) return;
    if (reduced) request.element.textContent = request.label;
    else scramble(request.element, request.label, 420);
  }, [reduced, scrambleRequest]);

  const navigate = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const screens = Math.abs(el.getBoundingClientRect().top) / window.innerHeight;
    const duration = Math.min(4.5, Math.max(0.9, screens * 0.8));
    if (lenis?.current) lenis.current.scrollTo(el, { offset: id === "work" ? 0 : -24, duration });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <aside className="rail" aria-label="Primary navigation">
      <a className="rail-logo display" href="#top" aria-label="Back to top">{SITE_MONOGRAM}</a>
      <div className="rail-bottom">
        <nav className="rail-nav">
          {links.map(([label, id]) => (
            <button
              key={id}
              className={`rail-link ${active === id ? "active" : ""}`}
              onClick={() => navigate(id)}
              onMouseEnter={(event) => {
                if (reduced) return;
                scrambleTargetRef.current = { element: event.currentTarget, label };
                setScrambleRequest((value) => value + 1);
              }}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </button>
          ))}
        </nav>
        <span className="rail-divider" />
        <div className="rail-socials">
          <a href={SITE.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.75 2.43 3.19 1.73.1-.73.4-1.23.72-1.51-2.47-.28-5.06-1.24-5.06-5.5 0-1.22.44-2.21 1.16-2.99-.12-.28-.5-1.42.11-2.95 0 0 .95-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.1-1.43 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.72.78 1.16 1.77 1.16 2.99 0 4.27-2.6 5.22-5.08 5.49.4.35.76 1.02.76 2.06v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
          </a>
          <a href={SITE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.2 3.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM3.7 8.5h3v11h-3v-11Zm4.9 0h2.9V10h.04c.4-.76 1.38-1.56 2.84-1.56 3.03 0 3.59 1.99 3.59 4.57v6.49h-3v-5.75c0-1.37-.02-3.14-1.92-3.14-1.92 0-2.22 1.5-2.22 3.04v5.85h-3v-11Z"/></svg>
          </a>
        </div>
        <a className="rail-resume" href={SITE.resume} download aria-label="Download résumé">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0 4-4m-4 4-4-4M5 18v2h14v-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span className="rail-tooltip label">Download résumé</span>
        </a>
      </div>
    </aside>
  );
}
