"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "@/lib/useReducedMotion";

type LenisRef = RefObject<Lenis | null>;
const SmoothScrollContext = createContext<LenisRef | null>(null);

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/** One travel style for every link on the site. */
export function glide(lenis: Lenis, target: HTMLElement | 0) {
  const distance = target === 0 ? window.scrollY : Math.abs(target.getBoundingClientRect().top);
  const screens = distance / window.innerHeight;
  lenis.scrollTo(target, {
    duration: Math.min(2.4, 0.9 + screens * 0.2),
    easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
  });
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.1 });
    lenisRef.current = lenis;
    let frame = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      if (!id || id === "main-content") return;
      const target = id === "top" ? 0 : document.getElementById(id);
      if (target === null) return;
      e.preventDefault();
      glide(lenis, target);
      window.history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  return <SmoothScrollContext.Provider value={lenisRef}>{children}</SmoothScrollContext.Provider>;
}
