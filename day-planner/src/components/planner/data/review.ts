"use client";

import { registerStore } from "../kv";

/** Weekly reviews: what went well, what to change, next week's three and a word. */
export interface Review {
  week: string; // Monday, YYYY-MM-DD
  wins: string;
  change: string;
  highlights: string[];
  top: string[];
  word: string;
  stats: { tasks: string; focus: number; habits: number; mood: number };
}

export interface ReviewState {
  reviews: Review[];
}

export const reviewStore = registerStore<ReviewState>("planner_review_v1", {
  reviews: [
    {
      week: "2026-12-07",
      wins: "Ran 14k without stopping. Chapter 2 is done.",
      change: "Stop checking mail before ten.",
      highlights: ["A long call with Mum", "The deck finally clicked"],
      top: ["Pitch deck draft", "Long run 16k", "Book dentist"],
      word: "Steady",
      stats: { tasks: "18/22", focus: 19.5, habits: 71, mood: 3.6 },
    },
  ],
});

export const weekNo = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y0.getTime()) / 86400000 + 1) / 7);
};
