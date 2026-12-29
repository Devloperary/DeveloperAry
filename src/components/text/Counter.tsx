"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "@/lib/useInView";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function Counter({ value, decimals = 0, pad = 0 }: { value: number; decimals?: number; pad?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  const [number, setNumber] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1200);
      setNumber(value * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value]);

  const formatted = (reduced ? value : number).toFixed(decimals).padStart(pad + decimals + (decimals ? 1 : 0), "0");
  return <span ref={ref}>{formatted}</span>;
}
