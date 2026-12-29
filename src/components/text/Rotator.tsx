"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function Rotator({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduced) return;
    let timeout: number | undefined;
    let timer: number | undefined;
    let inView = false;
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
      if (timeout !== undefined) window.clearTimeout(timeout);
      timeout = undefined;
      wordRef.current?.getAnimations().forEach((animation) => animation.cancel());
      if (wordRef.current) wordRef.current.style.transform = "translateY(0)";
    };
    const start = () => {
      if (!inView || document.visibilityState === "hidden" || timer !== undefined) return;
      timer = window.setInterval(() => {
        wordRef.current?.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(-110%)" }],
          { duration: 320, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" },
        );
        timeout = window.setTimeout(() => setIndex((value) => (value + 1) % words.length), 320);
      }, 2300);
    };
    const section = wordRef.current?.closest("section");
    const observer = section
      ? new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) start();
          else stop();
        })
      : null;
    if (section) observer?.observe(section);
    else {
      inView = true;
      start();
    }
    const onVisibilityChange = () => document.visibilityState === "hidden" ? stop() : start();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduced, words]);

  useEffect(() => {
    const word = wordRef.current;
    if (!word) return;
    if (reduced) {
      word.getAnimations().forEach((animation) => animation.cancel());
      word.style.transform = "translateY(0)";
      return;
    }
    word.getAnimations().forEach((animation) => animation.cancel());
    word.animate(
      [{ transform: "translateY(110%)" }, { transform: "translateY(0)" }],
      { duration: 420, easing: "cubic-bezier(.2,1.35,.4,1)", fill: "both" },
    );
  }, [index, reduced]);

  return (
    <span className="word-window" aria-live="polite">
      <span ref={wordRef} className="rotator-word display">{words[index]}</span>
    </span>
  );
}
