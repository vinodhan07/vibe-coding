"use client";

import { useSyncExternalStore } from "react";

/**
 * Light and dark. The choice is saved in the browser and written to
 * <body data-theme="dark">; every colour then comes from the --dl-… values
 * in app/planner.css.
 */
export type Theme = "light" | "dark";

/** What a first-time visitor sees. "auto" follows their device. */
export const DEFAULT_THEME: Theme | "auto" = "light";

const KEY = "planner_theme";
const listeners = new Set<() => void>();
let theme: Theme | null = null;

const pick = (t: Theme | "auto"): Theme => (t === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t);

/** Read the saved choice and paint it. Safe to call before React renders. */
export function initTheme(fallback: Theme | "auto" = DEFAULT_THEME): Theme {
  if (theme) return theme;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* storage blocked */
  }
  theme = saved === "dark" || saved === "light" ? saved : pick(fallback);
  document.body.dataset.theme = theme;
  return theme;
}

export function toggleTheme() {
  theme = initTheme() === "dark" ? "light" : "dark";
  document.body.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* still works for this visit */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  initTheme();
  l();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useTheme = (): Theme => useSyncExternalStore(subscribe, () => theme ?? "light", () => "light");

/** Runs before the first paint in layout.tsx, so a dark page never flashes white. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${KEY}")||"${DEFAULT_THEME}";if(t==="auto")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.body.dataset.theme=t}catch(e){}`;
