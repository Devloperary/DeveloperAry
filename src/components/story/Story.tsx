"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SITE } from "@/config/site";
import { ABOUT, HERO_TEXT, LOGOS, RING_PROJECTS, STEPS, THEMES, type ThemeName } from "@/config/story";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { blastAt, BURST_AT, measure, paint, STEP_AT, type Geo } from "@/lib/story/engine";
import type { Hero } from "@/lib/story/hero-scene";
import { backOut, clamp, curve, lerp, SCREENS, smooth, STOPS, toStory, type Keys } from "@/lib/story/math";
import s from "./Story.module.css";

const PANELS = [...RING_PROJECTS, ...RING_PROJECTS];
const SECTIONS = ["work", "stack", "journey", "about"] as const;
const TURN: Keys = [
  [2.9, -1.8], [3.5, 0], [3.8, 0], [4.45, 1], [4.8, 1], [5.45, 2], [5.8, 2], [6.45, 3], [6.85, 3], [7.35, 4.4],
];

const EVERYWHERE = ["Git", "GitHub"];
const usedIn = (logo: string) => {
  const names = RING_PROJECTS.filter((p) => p.tech.includes(logo)).map((p) => p.name);
  if (EVERYWHERE.includes(logo) || names.length === RING_PROJECTS.length) return "Used in all four projects";
  return names.length ? `Used in ${names.join(" and ")}` : "In my toolkit";
};

export function Story({ player }: { player?: ReactNode }) {
  const rootRef = useRef<HTMLElement>(null);
  const picked = useRef<string | null>(null);
  const jump = useRef<(screens: number) => void>(() => {});
  const turnTo = useRef<(panel: number) => void>(() => {});
  const opened = useRef(false);
  const [selected, setSelected] = useState<string | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => { picked.current = selected; }, [selected]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const one = <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector(`[data-el="${name}"]`) as T;
    const all = (name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-el="${name}"]`));

    const view = one("view"), gl = one<HTMLCanvasElement>("gl"), fx = one<HTMLCanvasElement>("fx");
    const heroText = one("hero"), ringWrap = one("ring-wrap"), ring = one("ring"), floor = one("floor");
    const panels = all("panel"), captions = all("caption"), stack = one("stack"), disc = one("disc");
    const core = one("core"), word = one("word"), note = one("note"), steps = all("step");
    const about = one("about"), photo = one("photo");
    const context = fx.getContext("2d");
    if (!context) return;
    const ctx = context;
    // Contact sits behind the story. It tells us where the sun should land.
    const contact = document.querySelector<HTMLElement>('[data-section="contact"]');

    const family = getComputedStyle(root).getPropertyValue("--font-archivo").trim() || "Archivo";
    const font = (px: number) => `900 extra-condensed ${px}px ${family}, Impact, sans-serif`;
    const tokens = all("token").map((node, i, list) => {
      const y = 1 - (2 * (i + 0.5)) / list.length;
      return {
        node, y, name: LOGOS[i].name,
        button: node.querySelector("button") as HTMLButtonElement,
        label: node.querySelector("span") as HTMLSpanElement,
        ring: Math.sqrt(1 - y * y), angle: i * 2.39996, delay: (((i * 7) % 18) / 18) * 0.2,
        spin: (i % 2 ? 1 : -1) * (160 + ((i * 17) % 140)), phase: i * 1.7, x0: 0, y0: 0, dim: 1,
      };
    });

    let alive = true, raf = 0, last = 0, running = false;
    let g: Geo | null = null, W = 0, H = 0, dpr = 1;
    let hero: Hero | null = null, heroState: "loading" | "ready" | "none" = "loading";
    let P = -1, time = 2, burst = 0, intro = reduced ? 1 : 0;
    let mx = 0, my = 0, px = 0, py = 0, shownWord = "";
    let line: [number, number] | null = null;
    let theme = THEMES.dusk;
    let slow = 0, quality = 1;

    const fade = (node: HTMLElement, value: number) => {
      node.style.opacity = value.toFixed(3);
      node.style.visibility = value > 0.02 ? "visible" : "hidden";
      const on = String(value > 0.35);
      if (node.dataset.in !== on) node.dataset.in = on;
    };

    const readTheme = () => {
      theme = THEMES[document.documentElement.dataset.theme as ThemeName] ?? THEMES.dusk;
      const vars = { "--sun-a": theme.sunA, "--sun-b": theme.sunB, "--field": theme.field, "--deep": theme.deep, "--ink": theme.ink };
      Object.entries(vars).forEach(([key, value]) => root.style.setProperty(key, value));
      hero?.setTheme(theme);
    };

    const resize = () => {
      W = view.clientWidth;
      H = view.clientHeight;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      fx.width = Math.round(W * dpr);
      fx.height = Math.round(H * dpr);
      const geo = measure(ctx, W, H, font);
      g = geo;
      shownWord = "";
      root.style.setProperty("--token", `${geo.token}px`);
      tokens.forEach((t, i) => {
        const [a, b] = geo.phone ? LOGOS[i].phone : LOGOS[i].spot;
        t.x0 = a * W;
        t.y0 = b * H;
      });
      Object.assign(disc.style, {
        width: `${geo.core * 2}px`, height: `${geo.core * 2}px`,
        left: `${geo.cx - geo.core}px`, top: `${geo.ky - geo.core}px`,
      });
      core.style.left = `${geo.cx}px`;
      core.style.top = `${geo.ky}px`;
      note.style.width = `${geo.core * 1.5}px`;
      ringWrap.style.perspective = `${geo.ringW * 2.9}px`;
      ringWrap.style.perspectiveOrigin = `${geo.cx}px ${geo.ringY}px`;
      ring.style.left = `${geo.cx}px`;
      ring.style.top = `${geo.ringY}px`;
      panels.forEach((panel, i) => Object.assign(panel.style, {
        width: `${geo.ringW}px`, height: `${geo.ringH}px`, left: `${-geo.ringW / 2}px`, top: `${-geo.ringH / 2}px`,
        transform: `rotateY(${i * 45}deg) translateZ(${geo.ringR}px)`,
      }));
      const size = geo.ringR * 2.7;
      Object.assign(floor.style, {
        width: `${size}px`, height: `${size}px`, left: `${-size / 2}px`, top: `${-size / 2}px`,
        transform: `translateY(${geo.ringH / 2 + 18}px) rotateX(90deg)`,
      });
      hero?.resize(W, H, dpr, geo.phone, geo.sunAngle);
    };

    const drawRing = (geo: Geo) => {
      const out = smooth(6.9, 7.35, P), on = P > 2.85 && P < 7.35;
      fade(ringWrap, on ? 1 - out * out : 0);
      captions.forEach((node, i) => {
        const d = P - 3.65 - i, t = smooth(-0.32, -0.12, d) * (1 - smooth(0.2, 0.38, d));
        fade(node, t);
        (node.firstElementChild?.firstElementChild as HTMLElement).style.transform = `translateY(${(1 - t) * (d < 0 ? 100 : -100)}%)`;
      });
      if (!on) return;
      const enter = smooth(2.9, 3.45, P), turn = curve(P, TURN), scale = (0.7 + 0.3 * enter) * (1 - 0.86 * out);
      ring.style.transform = `translate3d(0,${(1 - enter) * H * 0.75}px,0) scale3d(${scale},${scale},${scale}) `
        + `translate3d(0,${-geo.ringR * 0.122}px,${-geo.ringR}px) rotateX(${-7 + py * 5}deg) rotateY(${-turn * 45 + px * 8}deg)`;
      panels.forEach((panel, i) => {
        const angle = ((((i - turn) * 45) % 360) + 540) % 360 - 180;
        panel.style.setProperty("--dim", Math.min(0.74, (Math.abs(angle) / 90) * 0.8).toFixed(3));
      });
    };

    const drawStack = (geo: Geo, sun: { x: number; y: number; r: number }, blast: ReturnType<typeof blastAt>) => {
      const on = P > 7.35 && P < 11.95;
      stack.style.visibility = on ? "visible" : "hidden";
      disc.style.visibility = P > 7.5 && P < 11.7 ? "visible" : "hidden";
      line = null;
      if (!on) {
        tokens.forEach((t) => { t.node.style.visibility = "hidden"; });
        core.style.visibility = "hidden";
        return;
      }
      disc.style.transform = `translate(${sun.x - geo.cx}px,${sun.y - geo.ky}px) scale(${sun.r / geo.core})`;
      disc.style.setProperty("--shade", String(smooth(7.6, 7.9, P) * (1 - smooth(11.5, 11.7, P))));
      const { pre, t } = blast;
      const form = smooth(7.4, 7.85, P), fall = smooth(11.3, 11.85, P);
      const spin = reduced ? 0.6 : time * 0.42, ct = Math.cos(0.32), st = Math.sin(0.32);
      const radius = geo.globe * lerp(1, 0.5, pre) * (0.25 + 0.75 * form);
      tokens.forEach((k, i) => {
        const x3 = k.ring * Math.cos(k.angle + spin), z3 = k.ring * Math.sin(k.angle + spin);
        const y2 = k.y * ct - z3 * st, z2 = k.y * st + z3 * ct, depth = (z2 + 1) / 2;
        const q = clamp((t - k.delay) / 0.8, 0, 1), u = t > 0 ? backOut(q) : 0, c = clamp(u, 0, 1);
        const float = reduced ? 0 : smooth(0.7, 1, q), chosen = picked.current === k.name;
        const x = lerp(geo.cx + x3 * radius, k.x0 + Math.cos(time * 0.7 + k.phase) * 4 * float, u)
          + px * lerp(10, 8 + (i % 4) * 4, u) + blast.dx;
        const y = lerp(geo.ky + y2 * radius, k.y0 + Math.sin(time * 0.9 + k.phase) * 5 * float, u)
          + py * lerp(8, 5 + (i % 4) * 3, u) + blast.dy + fall * fall * H * (0.7 + k.delay * 2);
        const scale = (lerp(lerp(0.6, 1.12, depth), 1, c) + (q < 1 ? 0.7 * Math.sin(q * Math.PI) : 0)) * (chosen ? 1.14 : 1);
        k.dim += ((picked.current && !chosen ? 0.34 : 1) - k.dim) * (reduced ? 1 : 0.15);
        fade(k.node, lerp(lerp(0.45, 1, depth), 1, c) * k.dim * form * (1 - smooth(0.4, 1, fall)));
        k.node.style.zIndex = String(q > 0.02 ? 60 + i : (z2 < 0 ? 20 : 60) + Math.round(depth * 20));
        k.node.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
        k.button.style.transform = `rotate(${(1 - c) * (t > 0 ? k.spin : 0)}deg)`;
        k.button.style.pointerEvents = form > 0.6 && fall < 0.3 ? "auto" : "none";
        k.label.style.opacity = String(smooth(0.75, 1, q));
        if (chosen) line = [x, y];
      });
      opened.current = burst > 0.9;
      fade(core, smooth(0.45, 0.72, t) * (1 - smooth(11.3, 11.5, P)));
      const text = picked.current ?? "Stack";
      if (text !== shownWord) {
        shownWord = text;
        ctx.font = font(100);
        const width = ctx.measureText(text.toUpperCase()).width;
        word.style.fontSize = `${Math.min(geo.core * 0.98, ((geo.core * (picked.current ? 1.72 : 2.4)) / width) * 100)}px`;
      }
    };

    // The sunrise waits for the preloader
    let ready = false;
    try { ready = sessionStorage.getItem("preloaded") !== null; } catch { ready = true; }
    const begin = () => { ready = true; };
    window.addEventListener("preloader:done", begin, { once: true });
    const timer = window.setTimeout(begin, 4500);

    const tick = (now: number) => {
      raf = 0;
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const geo = g;
      if (!geo) return;
      const dt = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      const target = toStory(clamp(-root.getBoundingClientRect().top / H, 0, SCREENS + 1));
      P = P < 0 || reduced ? target : P + (target - P) * (1 - Math.exp(-dt * 12));
      if (!reduced) {
        time += dt;
        px += (mx - px) * 0.06;
        py += (my - py) * 0.06;
        if (ready && heroState !== "loading") intro = Math.min(1, intro + dt / 2.3);
      }
      const want = P > BURST_AT;
      burst = reduced ? Number(want) : clamp(burst + (want ? dt / 1.35 : -dt / 0.9), 0, 1);
      if (picked.current && (!want || P > 11.3)) { picked.current = null; setSelected(null); }

      gl.style.visibility = P > 1.45 ? "hidden" : "visible";
      if (hero && P < 1.45 && intro >= 1 && quality > 0.5 && !reduced) {
        slow += (dt - slow) * 0.05;
        if (slow > 1 / 45) {
          quality = Math.max(0.5, quality - 0.25);
          slow = 0;
          hero.setQuality(quality);
        }
      }
      if (hero && P < 1.45) hero.render(clamp(P / 1.5, 0, 1), intro, time, px, reduced);
      const blast = blastAt(P, burst, time, reduced);
      const land = Number(contact?.dataset.hang ?? 0.62) * H;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sun = paint(ctx, geo, { P, time, theme, blast, line, land, hero: heroState !== "none", still: reduced }, font);

      // The sun has landed: fade the sky away and let Contact take over
      const away = smooth(17.12, 17.5, P);
      view.style.opacity = String(1 - away);
      view.style.visibility = away >= 1 ? "hidden" : "visible";
      if (contact) contact.dataset.landed = String(P > 17.5);

      fade(heroText, smooth(0.15, 0.4, intro) * (1 - smooth(0.05, 0.25, P / 1.5)));
      drawRing(geo);
      drawStack(geo, sun, blast);
      steps.forEach((node, i) => {
        const o = 1 - smooth(0.18, 0.38, Math.abs(P - STEP_AT[i]));
        fade(node, o);
        node.style.transform = `translateY(${(1 - o) * 14}px)`;
      });
      const hello = smooth(15.55, 15.88, P) * (1 - smooth(16.4, 16.62, P));
      fade(about, hello);
      about.style.setProperty("--rise", `${(1 - hello) * 18}px`);
      fade(photo, hello);
      if (hello > 0) {
        const r = sun.r * 0.87;
        Object.assign(photo.style, { width: `${r * 2}px`, height: `${r * 2}px`, left: `${sun.x - r}px`, top: `${sun.y - r}px` });
      }
    };

    jump.current = (screens) => window.scrollTo({
      top: root.getBoundingClientRect().top + window.scrollY + screens * H,
      behavior: reduced ? "auto" : "smooth",
    });
    turnTo.current = (panel) => {
      const now = clamp(Math.round(P - 3.65), 0, 3);
      const step = ((((panel - now) % 8) + 12) % 8) - 4;
      jump.current([2.42, 3.25, 4.1, 4.95][clamp(now + step, 0, 3)]);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    const seen = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    const sizes = new ResizeObserver(resize);
    const themes = new MutationObserver(readTheme);

    readTheme();
    resize();
    seen.observe(root);
    sizes.observe(view);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", move, { passive: true });
    document.fonts.load(font(100)).then(() => { if (alive) resize(); }).catch(() => {});
    import("@/lib/story/hero-scene")
      .then(({ createHero }) => {
        if (!alive) return;
        hero = createHero(gl, font);
        hero.setTheme(theme);
        heroState = "ready";
        resize();
      })
      .catch(() => { heroState = "none"; root.dataset.plain = "true"; });

    return () => {
      alive = false;
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("preloader:done", begin);
      window.removeEventListener("pointermove", move);
      seen.disconnect();
      sizes.disconnect();
      themes.disconnect();
      hero?.dispose();
    };
  }, [reduced]);

  return (
    <section ref={rootRef} className={s.story} style={{ height: `${(SCREENS + 1) * 100}svh` }} aria-label="Portfolio">
      {SECTIONS.map((id, i) => {
        const end = i < SECTIONS.length - 1 ? STOPS[SECTIONS[i + 1]] : SCREENS + 1;
        return <div key={id} id={id} className={s.anchor} style={{ top: `${STOPS[id] * 100}svh`, height: `${(end - STOPS[id]) * 100}svh` }} />;
      })}

      <div className={s.view} data-el="view">
        <canvas className={s.canvas} data-el="gl" aria-hidden="true" />
        <canvas className={s.canvas} data-el="fx" aria-hidden="true" />

        <div className={s.hero} data-el="hero">
          <h1 className={s.name}>{SITE.name}</h1>
          <div>
            <p>{HERO_TEXT}</p>
            <a className={`${s.button} ${s.solid}`} href="#work">See my work</a>
            <a className={s.button} href={SITE.resume} download>Résumé</a>
          </div>
          {player && <div className={s.player}>{player}</div>}
        </div>

        <div className={s.ringWrap} data-el="ring-wrap" aria-hidden="true">
          <div className={s.ring} data-el="ring">
            <div className={s.floor} data-el="floor" />
            {PANELS.map((p, i) => (
              <div key={i} className={s.panel} data-el="panel" onClick={() => turnTo.current(i)}>
                <div className={s.front}>
                  <u><i /><i /><i /></u>
                  <div className={s.shot}>
                    {p.image
                      ? <Image src={p.image} alt="" fill sizes="(max-width: 700px) 75vw, 50vw" />
                      : <span className={s.big}>{p.name}</span>}
                  </div>
                </div>
                <div className={s.back} />
              </div>
            ))}
          </div>
        </div>
        {RING_PROJECTS.map((p) => (
          <article key={p.name} className={s.caption} data-el="caption">
            <h2 className={s.mask}><span className={s.big}>{p.name}</span></h2>
            <p className={s.line}>{p.line}</p>
            <p className={s.tech}>{p.tech.join(" · ")}</p>
            <a className={`${s.button} ${s.solid}`} href={p.live} target="_blank" rel="noreferrer">Open site</a>
            {p.story && <a className={s.button} href={p.story}>Case study</a>}
            <a className={s.button} href={p.repo} target="_blank" rel="noreferrer">Code</a>
          </article>
        ))}

        <div className={s.stack} data-el="stack">
          <div className={s.disc} data-el="disc" />
          <div className={s.core} data-el="core" aria-live="polite">
            <h2 className={s.big} data-el="word">{selected ?? "Stack"}</h2>
            <p data-el="note">{selected ? usedIn(selected) : "Pick a logo to see where I used it"}</p>
          </div>
          {LOGOS.map((logo) => (
            <div key={logo.name} className={s.token} data-el="token">
              <button type="button" aria-label={logo.name} aria-pressed={selected === logo.name}
                onClick={() => {
                  if (!opened.current) jump.current(STOPS.stack);
                  else setSelected((now) => (now === logo.name ? null : logo.name));
                }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.src} alt="" />
              </button>
              <span>{logo.name}</span>
            </div>
          ))}
        </div>

        {STEPS.map((step) => (
          <article key={step.year} className={s.step} data-el="step">
            <h2 className={s.big}><span className={s.sr}>{step.year}: </span>{step.title}</h2>
            <p>{step.text}</p>
          </article>
        ))}

        <div className={s.about} data-el="about">
          <h2 className={s.big}>Hello</h2>
          {ABOUT.lines.map((text) => <p key={text}>{text}</p>)}
        </div>
        <div className={s.photo} data-el="photo">
          {ABOUT.photo
            ? <Image src={ABOUT.photo} alt={SITE.name} fill sizes="50vh" />
            : <span className={s.big} aria-hidden="true">AP</span>}
        </div>
      </div>
    </section>
  );
}
