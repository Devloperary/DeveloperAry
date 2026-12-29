"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_THEME, THEMES, type ThemeId } from "@/config/themes";

const listeners = new Set<() => void>();
let current: ThemeId | null = null;

function read(): ThemeId {
  if (current) return current;
  let saved: string | null = null;
  try { saved = localStorage.getItem("theme"); } catch {}
  current = THEMES.find((theme) => theme.id === saved)?.id ?? DEFAULT_THEME;
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Moves to the next theme and returns its name. */
export function nextTheme() {
  const at = THEMES.findIndex((theme) => theme.id === read());
  const next = THEMES[(at + 1) % THEMES.length];
  current = next.id;
  document.documentElement.dataset.theme = next.id;
  try { localStorage.setItem("theme", next.id); } catch {}
  listeners.forEach((listener) => listener());
  return next.name;
}

export function useTheme() {
  const id = useSyncExternalStore(subscribe, read, () => DEFAULT_THEME);
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
