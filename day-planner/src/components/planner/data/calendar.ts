"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/**
 * Calendar: your own events, plus everything other pages already know
 * (today's blocks, trips, birthdays, bills) gathered into one view.
 */
export type Kind = "me" | "work" | "family" | "health" | "money" | "trip";

export const KINDS: { id: Kind; label: string; tone: Tone }[] = [
  { id: "work", label: "Work", tone: "blue" },
  { id: "me", label: "Me", tone: "violet" },
  { id: "family", label: "Family", tone: "pink" },
  { id: "health", label: "Health", tone: "green" },
  { id: "money", label: "Money", tone: "sun" },
  { id: "trip", label: "Trips", tone: "coral" },
];
export const KIND_TONE = Object.fromEntries(KINDS.map((k) => [k.id, k.tone])) as Record<Kind, Tone>;

export interface CalEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  start?: number; // minutes; missing = all day
  end?: number;
  kind: Kind;
  where?: string;
  weekly?: boolean; // repeats on this weekday
  task?: boolean; // a to-do with a date: shows a checkbox
  done?: boolean;
}

export interface CalendarState {
  events: CalEvent[];
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const rel = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};
const h = (hh: number, mm = 0) => hh * 60 + mm;

// Seeded around today so the month always looks lived in.
const SEED: CalendarState = {
  events: [
    { id: "e1", title: "LLM study hour", date: rel(-3), start: h(19), end: h(20), kind: "me", where: "Desk", weekly: true },
    { id: "e2", title: "Evening run 5k", date: rel(1), start: h(18), end: h(19), kind: "health", where: "Park track", weekly: true },
    { id: "e3", title: "Startup focus block", date: rel(-4), start: h(9, 30), end: h(11), kind: "work", weekly: true },
    { id: "e4", title: "Movie night", date: rel(5), start: h(20), end: h(22), kind: "me", where: "Home" },
    { id: "e5", title: "Read 10 pages", date: rel(0), start: h(21), end: h(21, 30), kind: "me" },
    { id: "e6", title: "Weekend MVP ship", date: rel(4), start: h(15), end: h(17), kind: "work" },
  ],
};

export const calendarStore = registerStore<CalendarState>("planner_calendar_v1", SEED);
