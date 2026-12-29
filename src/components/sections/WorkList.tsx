"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Project } from "@/config/site";
import { useInView } from "@/lib/useInView";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { PopUp } from "@/components/text/PopUp";
import { PhoenixPreview } from "@/components/previews/PhoenixPreview";
import { ApplyTrackPreview } from "@/components/previews/ApplyTrackPreview";
import { FocusDeskPreview } from "@/components/previews/FocusDeskPreview";
import { AttendlyPreview } from "@/components/previews/AttendlyPreview";
import s from "./WorkList.module.css";

type WorkProject = { project: Project; hasImage: boolean };
type Api = {
  hover: (index: number) => void;
  leave: () => void;
  toggle: (index: number, isClosing: boolean, byMouse: boolean) => void;
};

const FLOAT_WIDTH = 300;
const FLIGHT_MS = 700;
const EASE = "cubic-bezier(.2,.8,.2,1)";
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function Preview({ project, hasImage }: WorkProject) {
  if (hasImage && project.image) {
    return <Image src={project.image} alt="" fill sizes="(max-width: 899px) 92vw, 48vw" className={s.image} />;
  }
  if (project.slug === "phoenix") return <PhoenixPreview />;
  if (project.slug === "applytrack") return <ApplyTrackPreview />;
  if (project.slug === "focus-desk") return <FocusDeskPreview />;
  return <AttendlyPreview />;
}

export function WorkList({ projects }: { projects: WorkProject[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<number | null>(null);
  const api = useRef<Api | null>(null);
  const reduced = useReducedMotion();
  const headerInView = useInView(headerRef);
  const [open, setOpen] = useState<number | null>(null);

  // The hover image: follows the cursor, flies into the panel and back
  useEffect(() => {
    const section = sectionRef.current, float = floatRef.current;
    if (!section || !float) return;
    const slides = Array.from(float.querySelectorAll<HTMLElement>("[data-slide]"));
    const slots = Array.from(section.querySelectorAll<HTMLElement>("[data-slot]"));
    let mx = 0, my = 0, x = 0, y = 0, vx = 0, width = FLOAT_WIDTH, opacity = 0;
    let visible = false, current = -1, z = 1, raf = 0, timer = 0;
    let flight: { index: number; start: number; x: number; y: number; width: number; tilt: number } | null = null;

    const box = (el: HTMLElement) => {
      const a = el.getBoundingClientRect(), b = section.getBoundingClientRect();
      return { x: a.left - b.left, y: a.top - b.top, width: a.width };
    };
    const paint = (px: number, py: number, w: number, tilt: number, alpha: number) => {
      float.style.width = `${w}px`;
      float.style.opacity = String(alpha);
      float.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${tilt}deg)`;
    };
    const targetX = () => Math.min(mx + 18, section.clientWidth - FLOAT_WIDTH - 12);
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const reset = () => {
      window.clearTimeout(timer);
      flight = null;
      slots.forEach((slot) => { slot.style.opacity = "1"; });
    };
    const bringUp = (index: number) => { slides[index].style.zIndex = String(++z); current = index; };

    const tick = (now: number) => {
      raf = 0;
      if (flight) {
        const p = clamp((now - flight.start) / FLIGHT_MS, 0, 1);
        const e = 1 - Math.pow(1 - p, 4);
        const end = box(slots[flight.index]);
        paint(
          flight.x + (end.x - flight.x) * e,
          flight.y + (end.y - flight.y) * e - Math.sin(Math.PI * e) * 18,
          flight.width + (end.width - flight.width) * e,
          flight.tilt * (1 - e), 1,
        );
        if (p < 1) { run(); return; }
        reset();
        opacity = 0;
        width = FLOAT_WIDTH;
        float.style.opacity = "0";
        return;
      }
      const ease = reduced ? 1 : 0.14, before = x;
      x += (targetX() - x) * ease;
      y += (my - 150 - y) * ease;
      width += (FLOAT_WIDTH - width) * ease;
      vx += (x - before - vx) * 0.2;
      opacity += ((visible ? 1 : 0) - opacity) * (reduced ? 1 : 0.18);
      paint(x, y, width, reduced ? 0 : clamp(vx * 0.9, -12, 12), opacity);
      if (visible || opacity > 0.01) run();
      else { opacity = 0; float.style.opacity = "0"; }
    };

    const move = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };
    section.addEventListener("pointermove", move);

    api.current = {
      hover: (index) => {
        if (flight) return;
        if (openRef.current === index) { visible = false; return; }
        const first = !visible;
        if (index !== current) {
          const down = index > current;
          bringUp(index);
          if (!first && !reduced) slides[index].animate(
            [{ clipPath: down ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
            { duration: 520, easing: EASE },
          );
        }
        if (first && opacity < 0.05) { x = targetX(); y = my - 150; width = FLOAT_WIDTH; vx = 0; }
        visible = true;
        run();
      },
      leave: () => { visible = false; },
      toggle: (index, isClosing, byMouse) => {
        reset();
        const slot = slots[index];
        if (isClosing) {
          if (!byMouse || reduced) return;
          const from = box(slot);
          bringUp(index);
          x = from.x; y = from.y; width = from.width; vx = 0; opacity = 1; visible = true;
          slot.style.opacity = "0";
          timer = window.setTimeout(() => { slot.style.opacity = "1"; }, 650);
          run();
          return;
        }
        visible = false;
        if (byMouse && !reduced && opacity > 0.25 && current === index) {
          slot.style.opacity = "0";
          flight = { index, start: performance.now(), x, y, width, tilt: clamp(vx * 0.9, -12, 12) };
          run();
          return;
        }
        opacity = 0;
        float.style.opacity = "0";
        if (!reduced) slot.animate(
          [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
          { duration: 650, delay: 120, easing: EASE, fill: "backwards" },
        );
      },
    };

    return () => {
      api.current = null;
      cancelAnimationFrame(raf);
      reset();
      section.removeEventListener("pointermove", move);
    };
  }, [reduced]);

  // Bullets, chips and buttons animate in when a panel opens
  useEffect(() => {
    if (open === null || reduced) return;
    const panel = document.getElementById(`work-panel-${open}`);
    if (!panel) return;
    const rise = (el: Element, delay: number) => el.animate(
      [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
      { duration: 480, delay, easing: EASE, fill: "backwards" },
    );
    panel.querySelectorAll("li").forEach((li, i) => {
      rise(li, 300 + i * 90);
      li.querySelector("i")?.animate(
        [{ transform: "scale(0)" }, { transform: "scale(1)" }],
        { duration: 420, delay: 440 + i * 90, easing: "cubic-bezier(.2,1.8,.4,1)", fill: "backwards" },
      );
    });
    panel.querySelectorAll("[data-chip]").forEach((chip, i) => rise(chip, 580 + i * 50));
    const links = panel.querySelector("[data-links]");
    if (links) rise(links, 760);
  }, [open, reduced]);

  const toggle = (index: number, event: MouseEvent) => {
    const isClosing = openRef.current === index;
    const byMouse = event.detail > 0 && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    openRef.current = isClosing ? null : index;
    api.current?.toggle(index, isClosing, byMouse);
    setOpen(openRef.current);
  };

  return (
    <section id="work" ref={sectionRef} className={`work-section ${s.section}`}>
      <header ref={headerRef} className="section-header">
        <h2 className="section-title display"><PopUp text="Work" /> <sup>{String(projects.length).padStart(2, "0")}</sup></h2>
        <span className="section-note label">{headerInView ? "Selected projects / click to open" : ""}</span>
      </header>

      <div className={s.list} onPointerLeave={() => api.current?.leave()}>
        {projects.map(({ project, hasImage }, index) => {
          const isOpen = open === index;
          return (
            <div key={project.slug} className={`${s.row} ${isOpen ? s.open : ""}`}>
              <button
                type="button"
                className={s.head}
                aria-expanded={isOpen}
                aria-controls={`work-panel-${index}`}
                onPointerMove={(e) => { if (e.pointerType === "mouse") api.current?.hover(index); }}
                onPointerLeave={() => api.current?.leave()}
                onClick={(e) => toggle(index, e)}
              >
                <span className={`label ${s.no}`}>{String(index + 1).padStart(2, "0")}</span>
                <span className={`display ${s.title}`}>{project.title}</span>
                <span className={`label ${s.year}`}>{project.year.startsWith("TODO") ? "—" : project.year}</span>
                <span className={s.plus} aria-hidden="true">+</span>
                <span className={s.summary}>{project.summary}</span>
              </button>

              <div className={s.panel} id={`work-panel-${index}`}>
                <div className={s.inner} inert={!isOpen}>
                  <div className={s.grid}>
                    <div className={s.slot} data-slot aria-hidden="true">
                      <Preview project={project} hasImage={hasImage} />
                    </div>
                    <div>
                      <ul className={s.points}>
                        {project.points.map((point) => <li key={point}><i />{point}</li>)}
                      </ul>
                      <div className={s.chips}>
                        {project.stack.map((item) => <span className="label" data-chip key={item}>{item}</span>)}
                      </div>
                      <div className={s.links} data-links>
                        {project.live && (
                          <a className={`label ${s.live}`} href={project.live} target="_blank" rel="noreferrer" aria-label={`${project.title} live site`}>Live site ↗</a>
                        )}
                        {project.repo && (
                          <a className="label" href={project.repo} target="_blank" rel="noreferrer" aria-label={`${project.title} code`}>Code ↗</a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div ref={floatRef} className={s.float} aria-hidden="true">
        {projects.map(({ project, hasImage }) => (
          <div data-slide key={project.slug} className={s.slide}>
            <Preview project={project} hasImage={hasImage} />
          </div>
        ))}
      </div>
    </section>
  );
}