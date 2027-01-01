"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, mix, smooth } from "@/lib/ease";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CLIPS } from "./clips";
import s from "./page.module.css";

const LAST = CLIPS.length;
const PILE = [-6, 5, -3, 7, -5, 4, -7, 3];
const WALL = [-5, 3, -3, 6, 4, -4, 5, -6];

/** Photos land one by one, develop into moving clips, then spread into a wall. */
export function PhotoWall() {
  const trackRef = useRef<HTMLElement>(null);
  const openRef = useRef<number | null>(null);
  const chooseRef = useRef<(next: number | null) => void>(() => {});
  const [open, setOpen] = useState<number | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;
    const one = (name: string) => track.querySelector<HTMLElement>(`[data-el="${name}"]`)!;
    const view = one("view"), sun = one("sun"), count = one("count");
    const items = Array.from(track.querySelectorAll<HTMLElement>('[data-el="item"]')).map((node) => ({
      words: node.querySelector<HTMLElement>('[data-el="words"]')!,
      photo: node.querySelector<HTMLButtonElement>("button")!,
      dark: node.querySelector<HTMLElement>('[data-el="dark"]')!,
      video: node.querySelector<HTMLVideoElement>("video")!,
    }));
    const touch = window.matchMedia("(pointer: coarse)").matches;
    let raf = 0, W = 0, H = 0, cw = 0, ch = 0, wide = true, seen = false;

    const paint = () => {
      raf = 0;
      if (!W || !H) return;
      const box = track.getBoundingClientRect();
      const p = clamp(-box.top / Math.max(1, box.height - window.innerHeight)) * (LAST + 1);
      const enter = smooth(0.4, 1, 1 - box.top / window.innerHeight);
      const spread = smooth(LAST + 0.05, LAST + 0.7, p), onWall = spread > 0.95;
      if (!onWall && openRef.current !== null) { openRef.current = null; setOpen(null); }
      const up = openRef.current;
      const now = Math.min(LAST - 1, Math.floor(p));
      const cols = wide ? 4 : 2, rows = Math.ceil(LAST / cols), room = wide ? H : H - 84;
      const sx = wide ? W * 0.73 : W / 2, sy = wide ? H / 2 : H * 0.07 + ch / 2;
      const fit = Math.min((W / cols / cw) * 0.88, (room / rows / ch) * 0.92);

      items.forEach(({ words, photo, dark, video }, i) => {
        const f = i === 0 ? Math.max(p, 0.62 * enter) : p - i;
        const fly = smooth(0, 0.34, f), back = smooth(1, 1.3, f), side = i % 2 ? 1 : -1;
        let x = mix(sx + side * cw * 0.2, sx + (((i * 37) % 17) - 8) * back, fly);
        let y = mix(-ch, sy + (((i * 23) % 13) - 6) * back, fly);
        let turn = mix(side * 36, mix(side * 2.5, PILE[i % PILE.length], back), fly);
        let size = mix(1.12, 1, fly);
        x = mix(x, ((i % cols) + 0.5) * (W / cols), spread);
        y = mix(y, (Math.floor(i / cols) + 0.5) * (room / rows), spread);
        turn = mix(turn, WALL[i % WALL.length], spread);
        size = mix(size, fit, spread);
        let alpha = f <= 0 ? 0 : 1;
        if (up === i) { x = sx; y = sy; turn = -2.5; size = 1; }
        else if (up !== null) alpha = 0.1;

        photo.style.transform = `translate(${x - cw / 2}px, ${y - ch / 2}px) rotate(${turn}deg) scale(${size})`;
        photo.style.opacity = String(alpha);
        photo.style.zIndex = String(up === i ? 20 : i + 1);
        photo.style.pointerEvents = onWall ? "auto" : "none";
        photo.tabIndex = onWall ? 0 : -1;

        // The photo stays black until its clip has arrived
        const clear = video.readyState >= 2 ? smooth(0.28, 0.62, f) : 0;
        dark.style.opacity = String(1 - clear);
        video.style.filter = clear < 1 ? `blur(${((1 - clear) * 8).toFixed(1)}px) sepia(${(1 - clear).toFixed(2)})` : "none";

        const gone = i === LAST - 1 ? smooth(1, 1.1, f) : smooth(0.9, 1.02, f);
        const show = up !== null ? Number(up === i) : smooth(0.16, 0.36, f) * (1 - gone);
        words.style.opacity = show.toFixed(3);
        words.style.setProperty("--rise", up === i ? "0px" : `${(1 - smooth(0.16, 0.4, f)) * 48}px`);

        const near = spread > 0 || Math.abs(i - now) <= 1;
        if (seen && near && video.preload !== "auto") { video.preload = "auto"; video.load(); }
        const play = seen && (up !== null ? up === i : spread > 0.5 ? !touch : i === now);
        if (play && video.paused) void video.play().catch(() => {});
        else if (!play && !video.paused) video.pause();
      });

      const grow = up === null ? spread : 0;
      const from = wide ? 0.78 : (W * 0.86) / H, to = (Math.max(W, H) * 1.3) / H;
      sun.style.transform = `translate(${mix(sx, W / 2, grow) - H / 2}px, ${mix(sy, H / 2, grow) - H / 2}px) scale(${mix(from, to, grow)})`;
      sun.dataset.blue = String((up ?? now) % 2 === 1);
      count.textContent = onWall && up === null ? "" : `${(up ?? now) + 1} / ${LAST}`;
    };

    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const scroll = () => { delete view.dataset.glide; queue(); };
    chooseRef.current = (next) => {
      view.dataset.glide = "true";
      openRef.current = next;
      setOpen(next);
      queue();
    };

    const sizes = new ResizeObserver(() => {
      W = view.clientWidth;
      H = view.clientHeight;
      wide = W >= 760;
      cw = wide ? Math.min(W * 0.4, H * 0.66, 560) : Math.min(W * 0.74, H * 0.42);
      ch = cw * 1.19;
      view.style.setProperty("--photo", `${cw}px`);
      queue();
    });
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; queue(); }, { rootMargin: "60% 0px" });
    sizes.observe(view);
    sight.observe(track);
    items.forEach(({ video }) => video.addEventListener("loadeddata", queue));
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      sight.disconnect();
      window.removeEventListener("scroll", scroll);
      chooseRef.current = () => {};
      [view, sun].forEach((node) => node.removeAttribute("style"));
      items.forEach(({ words, photo, dark, video }) => {
        video.removeEventListener("loadeddata", queue);
        video.pause();
        [words, photo, dark, video].forEach((node) => node.removeAttribute("style"));
      });
    };
  }, [reduced]);

  const press = (i: number, button: HTMLButtonElement) => {
    if (!reduced) { chooseRef.current(open === i ? null : i); return; }
    const video = button.querySelector("video");
    if (video?.paused) void video.play().catch(() => {});
    else video?.pause();
  };

  return (
    <section ref={trackRef} className={`${s.photos} ${reduced ? s.plain : ""}`} aria-labelledby="built"
      onKeyDown={(e) => { if (e.key === "Escape") chooseRef.current(null); }}>
      <h2 id="built" className="visually-hidden">What I built</h2>
      <div className={s.table} data-el="view">
        <div className={s.glow} data-el="sun" aria-hidden="true"><i /></div>
        <span className={s.count} data-el="count" aria-hidden="true" />
        <ul className={s.list}>
          {CLIPS.map(({ file, name, title, text }, i) => (
            <li key={file} data-el="item">
              <div className={s.words} data-el="words">
                <h3 className="display">{title}</h3>
                <p>{text}</p>
              </div>
              <button type="button" className={s.photo} tabIndex={reduced ? 0 : -1}
                aria-label={reduced ? `Play or pause: ${name}` : `Bring forward: ${name}`}
                aria-pressed={reduced ? undefined : open === i}
                onClick={(e) => press(i, e.currentTarget)}>
                <span className={s.shot}>
                  <video src={`/work/phoenix/${file}.mp4${reduced ? "#t=0.1" : ""}`} muted loop playsInline
                    preload={reduced ? "metadata" : "none"} aria-hidden="true" />
                  <i data-el="dark" />
                </span>
                <span className={s.caption}>{name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}