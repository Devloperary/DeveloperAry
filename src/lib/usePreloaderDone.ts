"use client";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    __preloaderDone?: boolean;
  }
}

export function usePreloaderDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const go = () => setDone(true);
    if (window.__preloaderDone) go();
    window.addEventListener("preloader:done", go);
    return () => window.removeEventListener("preloader:done", go);
  }, []);
  return done;
}
