"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, smooth } from "@/lib/ease";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { nextTheme, useTheme } from "@/lib/useTheme";

const POINTS = 11, GAP = 7.4, TOP_X = 76, TOP_Y = 45;
const REST = TOP_Y + (POINTS - 1) * GAP;
const STEP = 1 / 60;

export function ThemeLamp() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const lampRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const cordRef = useRef<SVGPathElement>(null);
  const beadRef = useRef<SVGGElement>(null);
  const glowRef = useRef<SVGCircleElement>(null);
  const bulbRef = useRef<SVGCircleElement>(null);
  const knobRef = useRef<HTMLButtonElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const lamp = lampRef.current, dark = darkRef.current, cord = cordRef.current, beadEl = beadRef.current;
    const glow = glowRef.current, bulb = bulbRef.current, knob = knobRef.current;
    if (!lamp || !dark || !cord || !beadEl || !glow || !bulb || !knob) return;

    const rope = Array.from({ length: POINTS }, (_, i) => ({ x: TOP_X, y: TOP_Y + i * GAP, px: TOP_X, py: TOP_Y + i * GAP }));
    const end = POINTS - 1, bead = rope[end];
    let hand: { x: number; y: number } | null = null;
    let letGo = 0, grabX = 0, grabY = 0, zoom = 1;
    let swap: { time: number; done: boolean } | null = null;
    let raf = 0, last = 0, spare = 0, calm = 0, hideLabel = 0, lastScroll = window.scrollY;

    const draw = () => {
      let d = `M${TOP_X} ${TOP_Y - 3}`;
      for (let i = 1; i < end; i++) {
        const a = rope[i], b = rope[i + 1];
        d += `Q${a.x} ${a.y} ${(a.x + b.x) / 2} ${(a.y + b.y) / 2}`;
      }
      cord.setAttribute("d", `${d}L${bead.x} ${bead.y}`);
      beadEl.setAttribute("transform", `translate(${bead.x} ${bead.y + 8})`);
      knob.style.left = `${bead.x}px`;
      knob.style.top = `${bead.y + 8}px`;
    };

    const simulate = () => {
      rope.forEach((o, i) => {
        if (!i || (hand && i === end)) return;
        const vx = (o.x - o.px) * 0.986, vy = (o.y - o.py) * 0.986;
        o.px = o.x; o.py = o.y;
        o.x += vx; o.y += vy + 0.42;
      });
      if (hand) {
        bead.px = bead.x; bead.py = bead.y;
        bead.x += (hand.x - bead.x) * 0.5;
        bead.y += (hand.y - bead.y) * 0.5;
      }
      for (let k = 0; k < 10; k++) {
        for (let i = 0; i < end; i++) {
          const a = rope[i], b = rope[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (d - GAP) / d;
          const held = hand !== null && i + 1 === end;
          const fa = i === 0 ? 0 : held ? 1 : 0.5, fb = held ? 0 : i === 0 ? 1 : 0.5;
          a.x += dx * m * fa; a.y += dy * m * fa;
          b.x -= dx * m * fb; b.y -= dy * m * fb;
        }
      }
    };

    const change = () => {
      setLabel(nextTheme());
      window.clearTimeout(hideLabel);
      hideLabel = window.setTimeout(() => setLabel(""), 1700);
    };

    const setMask = (value: string) => {
      dark.style.setProperty("-webkit-mask-image", value);
      dark.style.setProperty("mask-image", value);
    };

    const light = (dt: number) => {
      if (!swap) return;
      swap.time += dt;
      const t = swap.time;
      if (t > 0.16 && !swap.done) { swap.done = true; change(); }
      const box = lamp.getBoundingClientRect();
      const x = box.left + box.width / 2, y = box.top + 47 * (box.width / 120);
      const r = smooth(0.34, 1.25, t) * Math.hypot(window.innerWidth, window.innerHeight) * 1.45;
      dark.style.opacity = String(0.93 * smooth(0, 0.12, t));
      setMask(t < 0.34 ? "none" : `radial-gradient(circle at ${x}px ${y}px, transparent ${r * 0.72}px, #000 ${r}px)`);
      const on = t < 0.05 ? 1 : t < 0.3 ? 0 : t < 0.36 ? 0.9 : t < 0.42 ? 0.25 : 1;
      glow.style.opacity = String(on);
      bulb.style.opacity = String(0.15 + 0.85 * on);
      if (t > 1.28) { swap = null; dark.style.opacity = "0"; setMask("none"); }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (letGo > 0) {
        letGo -= dt;
        if (letGo <= 0) { hand = null; bead.px = bead.x - 3; if (!swap) swap = { time: 0, done: false }; }
      }
      for (spare += dt; spare >= STEP; spare -= STEP) simulate();
      light(dt);
      draw();
      const speed = Math.abs(bead.x - bead.px) + Math.abs(bead.y - bead.py);
      calm = !hand && !swap && speed < 0.04 ? calm + dt : 0;
      raf = calm > 1 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      calm = 0;
      if (raf || reduced) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const down = (e: PointerEvent) => {
      if (reduced || swap || letGo > 0) return;
      knob.setPointerCapture(e.pointerId);
      zoom = lamp.getBoundingClientRect().width / 120;
      grabX = e.clientX / zoom - bead.x;
      grabY = e.clientY / zoom - bead.y;
      hand = { x: bead.x, y: bead.y };
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!hand || letGo > 0) return;
      hand.x = clamp(e.clientX / zoom - grabX, -10, 130);
      hand.y = clamp(e.clientY / zoom - grabY, TOP_Y + 20, REST + 44);
    };
    const up = () => {
      if (!hand || letGo > 0) return;
      hand = { x: bead.x, y: Math.max(bead.y, REST + 24) };
      letGo = 0.13;
    };
    const click = (e: MouseEvent) => {
      if (reduced) return change();
      if (e.detail !== 0 || swap || hand) return;
      hand = { x: bead.x, y: REST + 24 };
      letGo = 0.16;
      wake();
    };
    const scroll = () => {
      const moved = clamp(window.scrollY - lastScroll, -40, 40);
      lastScroll = window.scrollY;
      if (reduced || hand) return;
      bead.px -= moved * 0.02;
      wake();
    };

    draw();
    wake();
    knob.addEventListener("pointerdown", down);
    knob.addEventListener("pointermove", move);
    knob.addEventListener("pointerup", up);
    knob.addEventListener("pointercancel", up);
    knob.addEventListener("click", click);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hideLabel);
      knob.removeEventListener("pointerdown", down);
      knob.removeEventListener("pointermove", move);
      knob.removeEventListener("pointerup", up);
      knob.removeEventListener("pointercancel", up);
      knob.removeEventListener("click", click);
      window.removeEventListener("scroll", scroll);
    };
  }, [reduced]);

  return (
    <>
      <div ref={darkRef} className="lamp-dark" aria-hidden="true" />
      <div ref={lampRef} className="lamp">
        <svg viewBox="0 0 120 190" aria-hidden="true">
          <defs>
            <radialGradient id="lamp-glow">
              <stop offset="0" stopColor="var(--hot)" stopOpacity=".75" />
              <stop offset=".35" stopColor="var(--hot)" stopOpacity=".25" />
              <stop offset="1" stopColor="var(--hot)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle ref={glowRef} cx="60" cy="50" r="82" fill="url(#lamp-glow)" />
          <path d="M60 0V16" stroke="var(--paper)" strokeWidth="2" />
          <circle ref={bulbRef} cx="60" cy="47" r="8" fill="var(--hot)" />
          <path d="M52 15h16l2 6c12 3 19 13 20 25H30c1-12 8-22 20-25z" fill="var(--panel)" stroke="var(--paper)" strokeWidth="2" strokeLinejoin="round" />
          <path ref={cordRef} fill="none" stroke="var(--paper)" strokeWidth="1.8" strokeLinecap="round" />
          <g ref={beadRef}>
            <path d="M-4 -9h8l2 6h-12z" fill="var(--paper)" />
            <circle r="6.5" fill="var(--hot)" stroke="var(--paper)" strokeWidth="1.8" />
          </g>
        </svg>
        <button ref={knobRef} type="button" className="lamp-knob" aria-label={`Pull the lamp cord to change theme. Now ${theme.name}`} />
        <span className={`lamp-label ${label ? "show" : ""}`} aria-live="polite">{label}</span>
      </div>
    </>
  );
}
