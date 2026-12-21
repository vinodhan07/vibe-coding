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
  goals: [
    {
      id: "g1",
      short: "Run 10k",
      name: "Run 10k",
      tone: "green",
      why: "Steady breath, kind pace",
      milestones: [m("g1a", "Easy 3k shakeout run", true), m("g1b", "Run 5k comfortably", true), m("g1c", "Stretch after evening walk"), m("g1d", "Run 8k steady"), m("g1e", "10k race day")],
    },
    {
      id: "g2",
      short: "Learn LLM",
      name: "Learn LLM",
      tone: "violet",
      why: "Gentle curiosity, one concept a week",
      milestones: [m("g2a", "Tokens & embeddings notes", true), m("g2b", "Prompt playground script"), m("g2c", "Build a mini RAG app"), m("g2d", "Explore tool calling")],
    },
    {
      id: "g3",
      short: "Startup",
      name: "Build the Startup",
      tone: "sky",
      why: "Small honest ships before 2027",
      milestones: [m("g3a", "Sketch the core user flow", true), m("g3b", "Talk with 2 users", true), m("g3c", "Ship weekend MVP link"), m("g3d", "First 10 happy users")],
    },
    {
      id: "g4",
      short: "Focus Task",
      name: "Daily Focus Task",
      tone: "coral",
      why: "One meaningful finish each day",
      milestones: [m("g4a", "Pick tomorrow's anchor task", true), m("g4b", "25 min phone-free sprint"), m("g4c", "Review wins before dusk")],
    },
  ],
  trips: [
    {
      id: "t1",
      name: "Goa trip",
      date: "2027-01-10",
      place: "Palolem, Goa",
      scene: "beach",
      tone: "sky",
      list: [
        { id: "t1a", text: "Book the train", done: true },
        { id: "t1b", text: "Sunscreen + hat", done: false },
        { id: "t1c", text: "Swimsuits", done: true },
        { id: "t1d", text: "Download offline maps", done: false },
        { id: "t1e", text: "Ask Leo to water plants", done: false },
      ],
    },
    {
      id: "t2",
      name: "Ana's wedding",
      date: "2027-02-06",
      place: "Udaipur",
      scene: "city",
      tone: "pink",
      list: [
        { id: "t2a", text: "Pick the outfit", done: true },
        { id: "t2b", text: "Gift: ceramics set", done: false },
        { id: "t2c", text: "Write the toast", done: false },
        { id: "t2d", text: "Book the hotel", done: true },
      ],
    },
    {
      id: "t3",
      name: "Half marathon",
      date: "2027-03-14",
      place: "Riverside 21k",
      scene: "race",
      tone: "green",
      list: [
        { id: "t3a", text: "New running shoes", done: true },
        { id: "t3b", text: "Long run 16k", done: false },
        { id: "t3c", text: "Collect the bib", done: false },
        { id: "t3d", text: "Plan race-day breakfast", done: false },
      ],
    },
  ],
  week: [
    { id: "w1", title: "Gym: legs", day: 0, tone: "green" },
    { id: "w2", title: "Pitch deck draft", day: 0, tone: "blue" },
    { id: "w3", title: "Call Mum", day: 1, tone: "pink" },
    { id: "w4", title: "Chapter 3", day: 1, tone: "violet" },
    { id: "w5", title: "Design review", day: 2, tone: "blue" },
    { id: "w6", title: "Long run 14k", day: 3, tone: "green" },
    { id: "w7", title: "Pay rent", day: 3, tone: "sun" },
    { id: "w8", title: "Lunch with Ana", day: 4, tone: "coral" },
    { id: "w9", title: "Deep work", day: 4, tone: "blue" },
    { id: "w10", title: "Yoga", day: 4, tone: "pink" },
    { id: "w11", title: "Farmers market", day: 5, tone: "sun" },
    { id: "w12", title: "Plan next week", day: 6, tone: "ink" },
  ],
  monthly: [2, 3, 1, 4, 3, 5, 2, 4, 6, 3, 5, 3],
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
