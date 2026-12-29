"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { CONTACT, SITE } from "@/config/site";
import { useReducedMotion } from "@/lib/useReducedMotion";
import s from "./Contact.module.css";

type Mode = keyof typeof CONTACT.modes;
type Pick = Exclude<Mode, "none">;
type Api = { apply: (mode: Mode) => void; push: (amount: number) => void };

const SLABS = Array.from({ length: 9 }, (_, i) => -11 + i * 2.6);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const hrefFor = (kind: string) => {
  if (kind === "email") return `mailto:${SITE.email}`;
  if (kind === "email-project") return `mailto:${SITE.email}?subject=Website%20project`;
  if (kind === "resume") return SITE.resume;
  if (kind === "linkedin") return SITE.linkedin;
  if (kind === "github") return SITE.github;
  return "#work";
};

function Chrome({ mode, onSelect, topRef, footRef }: {
  mode: Mode; onSelect?: (m: Pick) => void;
  topRef?: RefObject<HTMLDivElement | null>; footRef?: RefObject<HTMLDivElement | null>;
}) {
  const data = CONTACT.modes[mode];
  return (
    <>
      <div className={s.top} ref={topRef}>
        <span className="label">06 · Contact</span>
        <div className={s.audience} role="group" aria-label="Who are you?">
          <span className="label">I&apos;m a</span>
          {(["recruiter", "client"] as const).map((m) => (
            <button key={m} type="button" data-kind={m} className="label" aria-pressed={mode === m} onClick={() => onSelect?.(m)}>
              <i />{m}
            </button>
          ))}
        </div>
        <span className={`label ${s.available}`}><i>●</i> Available</span>
      </div>
      <div className={s.foot} ref={footRef}>
        <span className={`label ${s.lineText}`}>{data.tag && <b>{data.tag}</b>}{data.line}</span>
        {data.facts.length > 0 && (
          <div className={s.row}>{data.facts.map((f) => <span className={`label ${s.pill}`} key={f}>{f}</span>)}</div>
        )}
        <div className={s.row}>
          {data.buttons.map((b, i) => {
            const external = b.kind === "linkedin" || b.kind === "github";
            return (
              <a key={b.label} href={hrefFor(b.kind)} className={`label ${s.button} ${i === 0 ? s.primary : ""}`}
                target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}
                download={b.kind === "resume" || undefined}>
                {b.kind === "email" ? `${SITE.email} ↗` : b.label}
              </a>
            );
          })}
        </div>
        <div className={`label ${s.bottom}`}>
          <a href={SITE.github} target="_blank" rel="noreferrer">GitHub /{SITE.githubHandle}</a>
          <a href={SITE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <span>{SITE.location}</span>
          <span>© {SITE.copyrightYear} {SITE.name}</span>
        </div>
      </div>
    </>
  );
}

export function Contact() {
  const section = useRef<HTMLElement>(null);
  const bone = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const cord = useRef<SVGLineElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>("none");
  const data = CONTACT.modes[mode];

  useEffect(() => {
    const el = section.current, boneEl = bone.current, topEl = top.current, footEl = foot.current;
    const qEl = question.current, aEl = answer.current, line = cord.current, tileEl = tile.current, bodyEl = body.current;
    if (!el || !boneEl || !topEl || !footEl || !qEl || !aEl || !line || !tileEl || !bodyEl) return;

    let W = 0, H = 0, pivotY = 0, length = 0, amp = 0, limit = 0, size = 100;
    let questions: string[] = CONTACT.modes.none.questions, index = 0, armed = true;
    let phase = 0, free = 0, kick = 0, kickV = 0, theta = 0, tilt = 0;
    let drag: { offset: number; angle: number } | null = null;
    let history: { t: number; a: number }[] = [];
    let raf = 0, last = 0, inView = false;

    const bounds = (node: Node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return range.getBoundingClientRect();
    };

    // Size the words and swing so the cord clears every question
    const fit = () => {
      const box = el.getBoundingClientRect();
      W = box.width; H = box.height;
      if (!W || !H) return;
      const phone = W < 700;
      pivotY = -(phone ? 2 : 1.1) * H;
      size = Math.min(phone ? Math.min(W * 0.18, 70) : clamp(W * 0.075, 84, 124), H * 0.15);
      const areaTop = topEl.getBoundingClientRect().bottom - box.top + 12;
      const areaHeight = Math.max(110, footEl.getBoundingClientRect().top - box.top - 10 - size * 1.65 - areaTop);
      el.style.setProperty("--ts", `${size}px`);
      el.style.setProperty("--wt", `${areaTop}px`);
      el.style.setProperty("--wh", `${areaHeight}px`);

      const shown = qEl.textContent;
      for (let scale = 1; ; scale -= 0.05) {
        el.style.setProperty("--shrink", scale.toFixed(2));
        let half = 0, t = Infinity, b = -Infinity;
        const take = (r: DOMRect) => {
          half = Math.max(half, W / 2 - (r.left - box.left), r.right - box.left - W / 2);
          t = Math.min(t, r.top - box.top);
          b = Math.max(b, r.bottom - box.top);
        };
        for (const text of questions) { qEl.textContent = text; take(bounds(qEl)); }
        take(bounds(aEl));
        length = b + size * 0.3 - pivotY;
        limit = Math.asin(clamp((W / 2 - size * 0.75) / (length + size * 0.7), 0.02, 0.95));
        amp = Math.atan((half + (phone ? 12 : 26)) / (t - pivotY));
        if ((amp <= limit && b - t <= areaHeight) || scale <= 0.4) break;
      }
      amp = Math.min(amp, limit);
      qEl.textContent = shown;
      el.dataset.hang = String((pivotY + length + size * 0.7) / H);
    };

    const frame = (now: number) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.033);
      last = now;
      const landed = el.dataset.landed !== "false";
      free = reduced ? Number(landed) : free + ((landed ? 1 : 0) - free) * (1 - Math.exp(-dt * (landed ? 1.5 : 9)));
      if (!landed && free < 0.02) { phase = 0; kick = 0; kickV = 0; }
      if (landed) phase += (dt * Math.PI * 2) / 3.4;
      const steady = reduced ? amp : amp * Math.sin(phase);
      if (drag) { kick = drag.angle - steady; kickV = 0; }
      else { kickV += (-kick * 7 - kickV * 1.1) * dt; kick += kickV * dt; }

      const before = theta;
      theta = clamp((steady + kick) * (drag ? 1 : free), -limit, limit);
      const turn = reduced ? 0 : clamp(((theta - before) / dt) * 0.9, -0.6, 0.6);
      tilt += (turn - tilt) * 0.15;

      // Swap the question only while the cord fully hides it
      if (theta < 0) armed = true;
      else if (armed && theta >= amp * 0.97) {
        armed = false;
        index = (index + 1) % questions.length;
        qEl.textContent = questions[index];
      }

      const cx = W / 2, slope = Math.tan(theta);
      const x = cx + Math.sin(theta) * length, y = pivotY + Math.cos(theta) * length;
      boneEl.style.clipPath = `polygon(${cx - slope * pivotY}px 0, ${W * 2}px 0, ${W * 2}px ${H}px, ${cx + slope * (H - pivotY)}px ${H}px)`;
      line.setAttribute("x1", String(cx)); line.setAttribute("y1", String(pivotY));
      line.setAttribute("x2", String(x)); line.setAttribute("y2", String(y + 3));
      tileEl.style.transform = `translate(${x - size / 2}px, ${y}px) rotate(${-theta}rad)`;
      bodyEl.style.transform = `rotateX(${-8 * free}deg) rotateY(${tilt}rad)`;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const start = () => {
      if (raf || !inView || document.visibilityState === "hidden") return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const angleOf = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return Math.atan2(e.clientX - box.left - W / 2, e.clientY - box.top - pivotY);
    };
    const down = (e: PointerEvent) => {
      tileEl.setPointerCapture(e.pointerId);
      drag = { offset: theta - angleOf(e), angle: theta };
      history = [];
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      drag.angle = clamp(angleOf(e) + drag.offset, -limit, limit);
      history = [...history, { t: performance.now(), a: drag.angle }].slice(-6);
    };
    const up = () => {
      if (!drag) return;
      const a = history[0], b = history[history.length - 1];
      drag = null;
      kickV = a && b !== a ? clamp((b.a - a.a) / Math.max(0.016, (b.t - a.t) / 1000), -3, 3) : 0;
      if (reduced) { kick = 0; kickV = 0; }
    };

    api.current = {
      apply: (next) => {
        questions = CONTACT.modes[next].questions;
        index = 0;
        qEl.textContent = questions[0];
        fit();
        if (!reduced) [qEl, aEl].forEach((n) => n.animate(
          [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }],
          { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" }
        ));
      },
      push: (amount) => { kickV += amount; },
    };

    let alive = true;
    const seen = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; if (inView) start(); else stop(); });
    const resize = new ResizeObserver(fit);
    const visibility = () => { if (document.visibilityState === "hidden") stop(); else start(); };
    seen.observe(el);
    resize.observe(el);
    document.fonts.ready.then(() => { if (alive) fit(); });
    document.addEventListener("visibilitychange", visibility);
    tileEl.addEventListener("pointerdown", down);
    tileEl.addEventListener("pointermove", move);
    tileEl.addEventListener("pointerup", up);
    tileEl.addEventListener("pointercancel", up);
    return () => {
      alive = false;
      api.current = null;
      stop();
      seen.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      tileEl.removeEventListener("pointerdown", down);
      tileEl.removeEventListener("pointermove", move);
      tileEl.removeEventListener("pointerup", up);
      tileEl.removeEventListener("pointercancel", up);
    };
  }, [reduced]);

  useEffect(() => { api.current?.apply(mode); }, [mode, reduced]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    api.current?.push(e.key === "ArrowLeft" ? -0.6 : 0.6);
  };

  return (
    <section data-section="contact" ref={section} className={s.section}>
      <h2 className={s.sr}>{`${data.questions.join(" ")} ${data.answer.join(" ")}`}</h2>

      <div className={`${s.layer} ${s.dark}`}>
        <div className={`display ${s.words}`} aria-hidden="true">
          <div ref={answer}>
            <span className={s.accent}>{data.answer[0]}</span>
            <span>{data.answer[1]}</span>
          </div>
        </div>
        <Chrome mode={mode} topRef={top} footRef={foot}
          onSelect={(next) => setMode((now) => (now === next ? "none" : next))} />
      </div>

      <div ref={bone} className={`${s.layer} ${s.bone}`} aria-hidden="true" inert>
        <div className={`display ${s.words}`}>
          <div ref={question}>{CONTACT.modes.none.questions[0]}</div>
        </div>
        <Chrome mode={mode} />
      </div>

      <svg className={s.cord} aria-hidden="true">
        <line ref={cord} stroke="var(--hot)" strokeWidth="2" />
      </svg>

      <div ref={tile} className={s.tile} role="button" tabIndex={0} onKeyDown={onKey}
        aria-label="Pendulum: drag or use arrow keys to swing it">
        <div ref={body} className={s.body}>
          <span className={s.ring} />
          {SLABS.map((z) => <span key={z} className={s.slab} style={{ transform: `translateZ(${z}px)` }} />)}
          <span className={s.face}>{"{ }"}</span>
        </div>
      </div>
    </section>
  );
}