"use client";

import { useSyncExternalStore } from "react";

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
  blocks: [
    { id: "b1", title: "Morning walk", start: h(7), end: h(7, 45), tone: "green", where: "Neighbourhood loop" },
    { id: "b2", title: "Deep work: Build the Startup", start: h(9), end: h(11), tone: "blue", where: "Focus mode", notes: "Focus on one lovable core flow before adding extras.", steps: [{ id: "s1", text: "Outline MVP user flow", done: true }, { id: "s2", text: "Review landing page copy", done: false }, { id: "s3", text: "Ship small update", done: false }, { id: "s4", text: "Share link with a friend", done: false }] },
    { id: "b3", title: "Learn LLM study block", start: h(11, 30), end: h(12, 30), tone: "violet", where: "Desk · notes", notes: "Read one chapter on attention & prompt patterns.", steps: [{ id: "s1", text: "Finish token notes", done: true }, { id: "s2", text: "Run tiny local prompt test", done: false }] },
    { id: "b4", title: "Lunch + break", start: h(13), end: h(14), tone: "coral", where: "Away from screens" },
    { id: "b5", title: "Tasks + messages", start: h(14, 30), end: h(15, 15), tone: "sun" },
    { id: "b6", title: "Startup build sprint", start: h(16), end: h(17, 30), tone: "sky", where: "Focus mode" },
    { id: "b7", title: "Run 10k training", start: h(18, 30), end: h(19, 30), tone: "pink", where: "Park track" },
    { id: "b8", title: "Read 10 pages + wind down", start: h(21), end: h(22), tone: "ink" },
  ],
  tasks: [
    { id: "t1", title: "Build the Startup: core MVP screen", done: false, top: true, tag: "Startup", tone: "blue", mins: 90, notes: "Keep the first release calm and focused.", steps: [{ id: "s1", text: "Draft main layout", done: true }, { id: "s2", text: "Connect real state", done: false }, { id: "s3", text: "Quick smoke test", done: false }] },
    { id: "t2", title: "Learn LLM: read attention notes", done: true, top: true, tag: "LLM", tone: "violet", mins: 25 },
    { id: "t3", title: "Plan Saturday movie night", done: false, top: true, tag: "Life", tone: "coral", mins: 5 },
    { id: "t4", title: "Log today's 10 pages read", done: false, top: false, tag: "Reading", tone: "pink", mins: 15 },
    { id: "t5", title: "Charge headphones for run", done: false, top: false, tag: "Health", tone: "green", mins: 5 },
    { id: "t6", title: "Write tomorrow's top focus task", done: false, top: false, tag: "Focus", tone: "sun", mins: 10 },
    { id: "t7", title: "Refill bedside water carafe", done: true, top: false, tag: "Home", tone: "sky", mins: 5 },
  ],
  habits: [
    { id: "h1", name: "Water", icon: "droplet", tone: "sky", goal: "8 glasses", week: [true, true, true, true, false, false, false], streak: 12 },
    { id: "h2", name: "Read", icon: "book", tone: "violet", goal: "10 pages", week: [true, true, false, true, false, false, false], streak: 2 },
    { id: "h3", name: "Walk", icon: "run", tone: "green", goal: "30 minutes", week: [true, false, true, true, false, false, false], streak: 3 },
    { id: "h4", name: "Meditate", icon: "leaf", tone: "pink", goal: "10 minutes", week: [true, true, true, true, false, false, false], streak: 21 },
    { id: "h5", name: "Journal", icon: "pen", tone: "sun", goal: "3 lines", week: [false, true, true, false, false, false, false], streak: 0 },
    { id: "h6", name: "Sleep by 11", icon: "moon", tone: "ink", goal: "Lights out", week: [true, true, false, true, false, false, false], streak: 1 },
  ],
  notes: [
    { id: "n1", text: "Keep the startup v1 calm and tiny before adding extras.", at: "08:12" },
    { id: "n2", text: "Evening walk feels easier with shoes by the door.", at: "08:40" },
    { id: "n3", text: "Review LLM RAG notes after reading 10 pages.", at: "09:05" },
  ],
  mood: null,
  focus: { done: 2, goal: 6, length: 25 },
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
      if (s && s.v === 1) state = s;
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
  blue: { bg: "linear-gradient(150deg, #4f6bff 0%, #2f45d6 100%)", ink: "var(--dl-tone-blue)", soft: "var(--dl-soft-blue)" },
  violet: { bg: "linear-gradient(150deg, #9a7dff 0%, #6a4ae8 100%)", ink: "var(--dl-tone-violet)", soft: "var(--dl-soft-violet)" },
  coral: { bg: "linear-gradient(150deg, #ff8fa6 0%, #e5486a 100%)", ink: "var(--dl-tone-coral)", soft: "var(--dl-soft-coral)" },
  green: { bg: "linear-gradient(150deg, #2fd39a 0%, #0e9f6e 100%)", ink: "var(--dl-tone-green)", soft: "var(--dl-soft-green)" },
  sky: { bg: "linear-gradient(150deg, #5ec8ff 0%, #1d8fe1 100%)", ink: "var(--dl-tone-sky)", soft: "var(--dl-soft-sky)" },
  sun: { bg: "linear-gradient(150deg, #ffd25e 0%, #f5a700 100%)", ink: "var(--dl-tone-sun)", soft: "var(--dl-soft-sun)" },
  pink: { bg: "linear-gradient(150deg, #ff9ccf 0%, #e0559b 100%)", ink: "var(--dl-tone-pink)", soft: "var(--dl-soft-pink)" },
  ink: { bg: "linear-gradient(150deg, #3a4370 0%, #0e1530 100%)", ink: "var(--dl-tone-ink)", soft: "var(--dl-soft-ink)" },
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
