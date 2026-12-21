"use client";

import { useSyncExternalStore } from "react";

const syncTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** Debounce-sync a store slice to /api/planner in the background; never throws. */
export function scheduleSync(key: string, data: unknown, delayMs = 800) {
  if (typeof window === "undefined" || typeof fetch === "undefined") return;
  const existing = syncTimers.get(key);
  if (existing) clearTimeout(existing);
  const timer = setTimeout(() => {
    syncTimers.delete(key);
    fetch("/api/planner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, data }),
      keepalive: true,
    }).catch(() => {
      /* offline-first: ignore network/sync errors */
    });
  }, delayMs);
  syncTimers.set(key, timer);
}

/**
 * A tiny localStorage-backed store. Every page keeps its own slice:
 *
 *   const health = createStore("planner_health_v1", SEED);
 *   const s = health.use();            // null during server render
 *   health.update((s) => ({ ...s, ... }));
 */
export function createStore<T>(key: string, seed: T) {
  let state = seed;
  let loaded = false;
  const listeners = new Set<() => void>();

  const load = () => {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) state = { ...seed, ...JSON.parse(raw) };
    } catch {
      /* keep the seed */
    }
  };

  const update = (fn: (s: T) => T) => {
    load();
    state = fn(state);
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* storage blocked: still works for this visit */
    }
    scheduleSync(key, state);
    listeners.forEach((l) => l());
  };

  const subscribe = (l: () => void) => {
    load();
    listeners.add(l);
    return () => listeners.delete(l);
  };

  const use = (): T | null =>
    useSyncExternalStore(
      subscribe,
      () => {
        load();
        return state;
      },
      () => null,
    );

  const get = () => {
    load();
    return state;
  };

  const reset = () => update(() => seed);

  return { use, update, get, reset, subscribe, key };
}

/** Every store registers here so "Reset demo" can clear them all. */
export const RESETTERS: (() => void)[] = [];
export function registerStore<T>(key: string, seed: T) {
  const s = createStore(key, seed);
  RESETTERS.push(s.reset);
  return s;
}
