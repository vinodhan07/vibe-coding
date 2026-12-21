"use client";

import { registerStore } from "../kv";

/**
 * Journal data: a mood + three gratitude lines per day, written entries,
 * and the focus sessions of earlier days this week (today's come from the
 * day store). Edit SEED to change the demo.
 */

export interface DayLog {
  mood: number; // 1..5
  grat: string[]; // up to three lines
}

export interface Entry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  text: string;
  mood: number;
  tags: string[];
}

export interface JournalState {
  v: 1;
  days: Record<string, DayLog>;
  entries: Entry[];
  focusWeek: number[]; // sessions Mon..Sun for days before today
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const LINES = [
  "Morning light on the kitchen table",
  "A long call with Mum",
  "Coffee that came out just right",
  "Finished a hard chapter",
  "Ana's laugh at lunch",
  "Rain on the window while reading",
  "A quiet walk by the river",
  "The plants put out new leaves",
  "Fresh bread from the corner bakery",
  "A kind note from a client",
  "Slept a full eight hours",
  "Yoga felt easy today",
  "Leo sent photos from the trip",
  "Cleared the inbox to zero",
  "Warm socks, cold evening",
  "A new song on repeat",
  "Lunch in the sun",
  "Someone held the door and smiled",
  "The deck finally clicked",
  "Pancakes on a Sunday",
  "A good stretch after the run",
  "Fixed the wobbly chair",
  "The sky went pink at seven",
  "Tea with a friend",
];

// Deterministic pseudo-random so the demo looks the same everywhere.
function rand(seed: number) {
  let t = Math.imul(seed + 1, 2654435761) >>> 0;
  t ^= t >>> 15;
  t = Math.imul(t, 0x2c1b3c6d);
  t ^= t >>> 12;
  t = Math.imul(t, 0x297a2d39);
  t ^= t >>> 15;
  return (t >>> 0) / 4294967296;
}

function seedDays(): Record<string, DayLog> {
  const out: Record<string, DayLog> = {};
  const start = new Date(2026, 0, 1);
  const end = new Date(2026, 11, 17);
  for (let d = new Date(start), i = 0; d <= end; d.setDate(d.getDate() + 1), i++) {
    const r = rand(i);
    if (r < 0.06) continue; // a few days skipped, like real life
    const season = Math.sin(((i - 60) / 365) * Math.PI * 2) * 0.45; // brighter in summer
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 0.5 : 0;
    const lift = i > 318 ? 0.8 : 0; // a good few weeks lately
    const m = Math.max(1, Math.min(5, Math.round(3.1 + season + weekend + lift + (rand(i + 500) - 0.5) * 3.6)));
    const n = rand(i + 900) < 0.25 ? 1 : 3;
    const grat = Array.from({ length: n }, (_, k) => LINES[Math.floor(rand(i * 3 + k + 77) * LINES.length)]);
    out[iso(d)] = { mood: m, grat };
  }
  return out;
}

export const SEED: JournalState = {
  v: 1,
  days: seedDays(),
  entries: [
    { id: "e1", date: "2026-12-17", title: "The deck finally has a spine", text: "Moved the customer quote to slide one and everything after it made sense. Stop opening with charts.", mood: 4, tags: ["work", "win"] },
    { id: "e2", date: "2026-12-15", title: "Slow Monday", text: "Woke tired, skipped the run, did a short walk instead. That was enough. Early night.", mood: 2, tags: ["rest"] },
    { id: "e3", date: "2026-12-13", title: "Market with Ana", text: "Bought too many oranges and a small blue bowl. We talked about the ceramics class for an hour.", mood: 5, tags: ["friends", "weekend"] },
    { id: "e4", date: "2026-12-10", title: "Chapter 3 draft", text: "Wrote 1,800 words at the library. The harbour scene still needs a reason to exist.", mood: 4, tags: ["writing"] },
    { id: "e5", date: "2026-12-06", title: "Saying no", text: "Turned down the weekend workshop. Felt guilty for ten minutes, then relieved for the rest of the day.", mood: 3, tags: ["boundaries"] },
  ],
  focusWeek: [3, 4, 2, 5, 3, 2, 1],
};

export const journalStore = registerStore<JournalState>("planner_journal_v1", SEED);

export const MOOD_WORDS = ["Rough", "Low", "Okay", "Good", "Great"];
export const MOOD_COLOR = ["#e5486a", "#ff8a65", "#ffc53d", "#1d8fe1", "#0e9f6e"];
export const MOOD_SOFT = ["#ffe8ee", "#ffeee6", "#fff3d1", "#e3f1ff", "#e0f6ec"];

/** For the Today page: lines written today and the gratitude streak. */
export function journalSummary(s: JournalState, today = new Date()) {
  const key = iso(today);
  const gratitudeToday = s.days[key]?.grat.filter((l) => l.trim()).length ?? 0;
  let streak = 0;
  const d = new Date(today);
  if (!gratitudeToday) d.setDate(d.getDate() - 1);
  while (s.days[iso(d)]?.grat.some((l) => l.trim())) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return { gratitudeToday, streak };
}
