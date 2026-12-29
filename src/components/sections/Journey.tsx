"use client";

import { useEffect, useRef } from "react";
import { Counter } from "@/components/text/Counter";
import { PopUp } from "@/components/text/PopUp";
import { JOURNEY, STATS } from "@/config/site";
import { clamp } from "@/lib/ease";

const STEPS = [...JOURNEY].reverse();

export function Journey() {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = Array.from(list.children) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.78, reach = window.innerHeight * 0.2;
      const fills = rows.map((row) => clamp((line - row.getBoundingClientRect().top) / reach));
      const now = fills.reduce((best, fill, i) => (fill > 0.02 ? i : best), -1);
      rows.forEach((row, i) => {
        row.style.setProperty("--fill", i === now ? String(fills[i]) : "0");
        row.classList.toggle("lit", i === now && fills[i] > 0.5);
      });
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section id="journey" className="path-section">
      <header className="section-header">
        <h2 className="section-title display"><PopUp text="Journey" /></h2>
      </header>
      <div className="path-stats">
        {STATS.map((stat) => (
          <div key={stat.label}>
            <strong className="display">
              {"text" in stat ? stat.text : <Counter value={stat.value} decimals={stat.decimals} pad={stat.pad} />}
            </strong>
            <span className="label">{stat.label}</span>
          </div>
        ))}
      </div>
      <ol ref={listRef} className="path">
        {STEPS.map((step) => (
          <li key={step.no} className="path-row">
            <span className="label">{step.period}</span>
            <strong className="display">{step.title}</strong>
            <div>
              {step.list
                ? step.list.map(([year, text]) => <p key={text}>{year}: {text}</p>)
                : <p>{step.role}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
