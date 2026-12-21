"use client";

import { registerStore } from "../kv";
import { moneyStore } from "./money";
import type { Tone } from "../store";

/** Plans: the year's goals, upcoming trips and events, and the week board. */

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  name: string;
  short?: string; // label on the mountain flag
  tone: Tone;
  why: string;
  milestones: Milestone[];
  notes?: string;
  habits?: string[]; // habit ids from the Today page that feed this goal
  due?: string; // YYYY-MM-DD
  jar?: string; // a Money savings jar this goal tracks
}

/** Default links between goals and Today's habits, for saved data without them. */
export const GOAL_HABITS: Record<string, string[]> = { g1: ["h3", "h6"], g2: ["h2", "h5"], g3: [], g4: ["h2"] };
export const GOAL_DUE: Record<string, string> = { g1: "2027-03-14", g2: "2027-06-30", g3: "2027-08-01", g4: "2027-05-01" };

export interface Trip {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  place: string;
  scene: "beach" | "city" | "race";
  tone: Tone;
  list: { id: string; text: string; done: boolean }[];
}

export interface WeekItem {
  id: string;
  title: string;
  day: number; // 0 = Monday
  tone: Tone;
}

export interface PlansState {
  goals: Goal[];
  trips: Trip[];
  week: WeekItem[];
  /** Milestones ticked per month, Jan..Dec, for the chart. */
  monthly: number[];
}

const m = (id: string, title: string, done = false): Milestone => ({ id, title, done });

export const SEED: PlansState = {
  goals: [],
  trips: [],
  week: [],
  monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

export const plansStore = registerStore<PlansState>("planner_plans_v1", SEED);

/** Progress 0..1. A savings goal reads its Money jar, so both pages always agree. */
export const goalPct = (g: Goal) => {
  const jar = g.jar ? moneyStore.get().jars.find((j) => j.id === g.jar) : undefined;
  if (jar) return Math.min(1, jar.saved / Math.max(1, jar.goal));
  return g.milestones.filter((x) => x.done).length / Math.max(1, g.milestones.length);
};

export function daysUntil(date: string, from = new Date()) {
  const d = new Date(date + "T00:00:00");
  const f = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((d.getTime() - f.getTime()) / 86_400_000);
}

/** For the Today page: the next trip and overall goal progress (0–100). */
export function plansSummary(s: PlansState) {
  const upcoming = s.trips
    .map((t) => ({ name: t.name, days: daysUntil(t.date) }))
    .filter((t) => t.days >= 0)
    .sort((a, b) => a.days - b.days)[0] ?? null;
  const all = s.goals.flatMap((g) => g.milestones);
  const goalsPct = Math.round((all.filter((x) => x.done).length / Math.max(1, all.length)) * 100);
  return { nextTrip: upcoming, goalsPct };
}
