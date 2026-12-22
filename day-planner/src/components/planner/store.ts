"use client";

import { useSyncExternalStore } from "react";
import { scheduleSync } from "./kv";

/**
 * Everything the planner knows about your day, kept in localStorage.
 * Edit SEED below to change the demo day a new visitor sees.
 */

export type Tone = "blue" | "violet" | "coral" | "green" | "sun" | "sky" | "pink" | "ink";

export interface Block {
  id: string;
  title: string;
  start: number; // minutes from midnight
  end: number;
  tone: Tone;
  where?: string;
  notes?: string;
  steps?: Step[];
  done?: boolean;
}

export interface Step {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  top: boolean; // one of today's top three
  tag?: string;
  tone: Tone;
  mins?: number;
  notes?: string;
  steps?: Step[];
}

export interface Habit {
  id: string;
  name: string;
  icon: "droplet" | "book" | "run" | "leaf" | "moon" | "pen";
  tone: Tone;
  goal: string;
  week: boolean[]; // Mon..Sun, this week
  streak: number;
}

export interface Note {
  id: string;
  text: string;
  at: string; // HH:MM
}

export interface DayState {
  v: 1;
  name: string;
  blocks: Block[];
  tasks: Task[];
  habits: Habit[];
  notes: Note[];
  mood: number | null;
  focus: { done: number; goal: number; length: number };
}

const h = (hh: number, mm = 0) => hh * 60 + mm;

export const SEED: DayState = {
  v: 1,
  name: "Vinodhan",
  blocks: [],
  tasks: [],
  habits: [],
  notes: [],
  mood: null,
  focus: { done: 0, goal: 6, length: 25 },
};

const KEY = "planner_day_v1";

let state: DayState = SEED;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as DayState;
      if (s && s.v === 1) {
        state = !s.name || s.name.toLowerCase() === "maya" ? { ...s, name: "Vinodhan" } : s;
      }
    }
  } catch {
    /* keep the seed */
  }
}

export function update(fn: (s: DayState) => DayState) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: still works for this visit */
  }
  scheduleSync(KEY, state);
  listeners.forEach((l) => l());
}

export function resetDay() {
  update(() => SEED);
}

export function subscribeDay(l: () => void) {
  return subscribe(l);
}

export function getDay() {
  load();
  return state;
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useDay(): DayState | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => null,
  );
}

export const uid = () => Math.random().toString(36).slice(2, 9);

export const fmt = (m: number) => {
  const hh = Math.floor(m / 60);
  const mm = Math.round(m % 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

/** Tile gradients and ink colours, shared by every card. */
export const TONE: Record<Tone, { bg: string; ink: string; soft: string }> = {
  blue: { bg: "linear-gradient(150deg, #3c7061 0%, #2f5d50 100%)", ink: "var(--dl-tone-blue)", soft: "var(--dl-soft-blue)" },
  violet: { bg: "linear-gradient(150deg, #5d8f7d 0%, #3d6b5c 100%)", ink: "var(--dl-tone-violet)", soft: "var(--dl-soft-violet)" },
  coral: { bg: "linear-gradient(150deg, #eb8650 0%, #d96228 100%)", ink: "var(--dl-tone-coral)", soft: "var(--dl-soft-coral)" },
  green: { bg: "linear-gradient(150deg, #438466 0%, #2d6a4f 100%)", ink: "var(--dl-tone-green)", soft: "var(--dl-soft-green)" },
  sky: { bg: "linear-gradient(150deg, #569688 0%, #3d7a6e 100%)", ink: "var(--dl-tone-sky)", soft: "var(--dl-soft-sky)" },
  sun: { bg: "linear-gradient(150deg, #eab154 0%, #d9822b 100%)", ink: "var(--dl-tone-sun)", soft: "var(--dl-soft-sun)" },
  pink: { bg: "linear-gradient(150deg, #de8468 0%, #c96245 100%)", ink: "var(--dl-tone-pink)", soft: "var(--dl-soft-pink)" },
  ink: { bg: "linear-gradient(150deg, #354137 0%, #1e241e 100%)", ink: "var(--dl-tone-ink)", soft: "var(--dl-soft-ink)" },
};

/**
 * "gym 6pm", "call mum at 10:30", "dentist 14:00-15:00" become timeline
 * blocks; anything without a time becomes a task.
 */
export function parseDump(text: string): { kind: "block"; block: Omit<Block, "id"> } | { kind: "task"; task: Omit<Task, "id"> } {
  const t = text.trim();
  const re = /(?:\bat\s+)?\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?(?:\s*[-–to]+\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?)?\b/i;
  const m = t.match(re);
  const valid = m && (m[2] || m[3]);
  if (m && valid) {
    const toMin = (hh: string, mm?: string, ap?: string) => {
      let H = Number(hh) % 24;
      if (ap) {
        const pm = ap.toLowerCase() === "pm";
        if (pm && H < 12) H += 12;
        if (!pm && H === 12) H = 0;
      }
      return H * 60 + (mm ? Number(mm) : 0);
    };
    const start = toMin(m[1], m[2], m[3]);
    const end = m[4] ? toMin(m[4], m[5], m[6] || m[3]) : start + 60;
    const title = t.replace(m[0], "").replace(/\s{2,}/g, " ").replace(/\s+(at|from)$/i, "").trim() || "New block";
    const tones: Tone[] = ["blue", "violet", "coral", "green", "sky", "sun", "pink"];
    return { kind: "block", block: { title: title[0].toUpperCase() + title.slice(1), start, end: Math.max(end, start + 15), tone: tones[start % tones.length] } };
  }
  return { kind: "task", task: { title: t[0].toUpperCase() + t.slice(1), done: false, top: false, tag: "Inbox", tone: "violet" } };
}
