"use client";

import { useEffect, useRef } from "react";
import { useInView } from "@/lib/useInView";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function PopUp({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!inView || !ref.current) return;
    const letters = ref.current.querySelectorAll("[data-pop]");
    letters.forEach((letter, index) => {
      if (reduced) {
        (letter as HTMLElement).animate([{ opacity: 1 }], { duration: 1 });
      } else {
        (letter as HTMLElement).animate(
          [{ transform: "translateY(115%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }],
          { duration: 750, delay: 150 + index * 32, easing: "cubic-bezier(.2,1.35,.4,1)", fill: "both" },
        );
      }
    });
  }, [inView, reduced]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {Array.from(text).map((letter, index) => (
        <span data-pop aria-hidden="true" key={`${letter}-${index}`}>{letter === " " ? "\u00a0" : letter}</span>
      ))}
    </span>
  );
}
