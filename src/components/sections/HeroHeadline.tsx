"use client";

import { useEffect, useRef } from "react";
import { SplitLetters } from "@/components/text/SplitLetters";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function HeroHeadline({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const heading = ref.current;
    if (!heading) return;
    const letters = Array.from(heading.querySelectorAll<HTMLElement>("[data-l]"));
    if (!reduced) {
      letters.forEach((letter, index) => {
        letter.animate(
          [{ transform: "translateY(115%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }],
          { duration: 750, delay: 150 + index * 32, easing: "cubic-bezier(.2,1.35,.4,1)", fill: "both" },
        );
      });
    }

    if (reduced || !window.matchMedia("(pointer:fine)").matches) return;
    const section = heading.closest("section");
    if (!section) return;
    const widths = letters.map(() => 62);
    let pointerX = -10000;
    let pointerY = -10000;
    let frame = 0;
    let active = false;
    const move = (event: PointerEvent) => { pointerX = event.clientX; pointerY = event.clientY; };
    const stop = () => {
      active = false;
      cancelAnimationFrame(frame);
    };
    const tick = () => {
      if (!active || document.visibilityState === "hidden") return;
      const rects = letters.map((letter) => letter.getBoundingClientRect());
      rects.forEach((rect, index) => {
        const dx = rect.left + rect.width / 2 - pointerX;
        const dy = (rect.top + rect.height / 2 - pointerY) * 1.3;
        const distance = Math.hypot(dx, dy);
        const proximity = Math.max(0, 1 - distance / ((rect.height || 100) * 1.25));
        const smooth = proximity * proximity * (3 - 2 * proximity);
        widths[index] += (62 + 58 * smooth - widths[index]) * 0.12;
        letters[index].style.fontVariationSettings = `"wght" 900, "wdth" ${widths[index]}`;
      });
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && document.visibilityState === "visible") {
        active = true;
        frame = requestAnimationFrame(tick);
      } else {
        stop();
      }
    });
    observer.observe(section);
    section.addEventListener("pointermove", move);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop();
      else if (section.getBoundingClientRect().bottom > 0 && section.getBoundingClientRect().top < innerHeight) {
        active = true;
        frame = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      observer.disconnect();
      section.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [lines, reduced]);

  return (
    <h1 ref={ref} className="hero-headline display">
      {lines.map((line, index) => (
        <SplitLetters
          key={line}
          text={line}
          className={index === 0 ? "line-outline" : index === 1 ? "line-hot" : "line-solid"}
        />
      ))}
    </h1>
  );
}
