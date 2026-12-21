"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/** Change this to your currency symbol. */
export const CURRENCY = "$";
export const money = (n: number, dp = 0) => `${n < 0 ? "-" : ""}${CURRENCY}${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;

export type Cat = "food" | "transport" | "fun" | "home" | "health" | "shopping";

export const CATS: Record<Cat, { label: string; tone: Tone; color: string }> = {
  food: { label: "Food", tone: "coral", color: "#e5486a" },
  transport: { label: "Transport", tone: "sky", color: "#1d8fe1" },
  fun: { label: "Fun", tone: "violet", color: "#7c5cff" },
  home: { label: "Home", tone: "sun", color: "#f5a700" },
  health: { label: "Health", tone: "green", color: "#0e9f6e" },
  shopping: { label: "Shopping", tone: "pink", color: "#e0559b" },
};

export interface Jar {
  id: string;
  name: string;
  goal: number;
  saved: number;
  monthly: number;
  tone: Tone;
  emoji: string;
}

export interface Spend {
  id: string;
  label: string;
  amount: number;
  cat: Cat;
  at: string; // HH:MM
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  day: number; // day of month it's due
  tone: Tone;
  kind: "bill" | "sub";
  paidMonth: string | null; // "2026-12" when paid this month
}

export interface MoneyState {
  dailyBudget: number;
  jars: Jar[];
  spends: Spend[];
  bills: Bill[];
  months: { m: string; spent: number }[]; // last 6 months, oldest first
  monthBudget: number;
}

export const SEED: MoneyState = {
  dailyBudget: 60,
  monthBudget: 2400,
  jars: [
    { id: "j1", name: "Bali trip", goal: 3200, saved: 2150, monthly: 350, tone: "sky", emoji: "🌴" },
    { id: "j2", name: "New laptop", goal: 1800, saved: 640, monthly: 200, tone: "violet", emoji: "💻" },
    { id: "j3", name: "Rainy-day fund", goal: 6000, saved: 4890, monthly: 400, tone: "green", emoji: "☂️" },
  ],
  spends: [
    { id: "s1", label: "Flat white", amount: 4.5, cat: "food", at: "08:05" },
    { id: "s2", label: "Metro card top-up", amount: 10, cat: "transport", at: "08:30" },
    { id: "s3", label: "Pharmacy", amount: 3.5, cat: "health", at: "09:50" },
  ],
  bills: [
    { id: "b1", name: "Rent", amount: 1250, day: 1, tone: "ink", kind: "bill", paidMonth: null },
    { id: "b2", name: "Phone", amount: 28, day: 21, tone: "sky", kind: "bill", paidMonth: null },
    { id: "b3", name: "Spotify", amount: 11, day: 24, tone: "green", kind: "sub", paidMonth: null },
    { id: "b4", name: "Electricity", amount: 64, day: 27, tone: "sun", kind: "bill", paidMonth: null },
    { id: "b5", name: "Gym", amount: 39, day: 3, tone: "coral", kind: "sub", paidMonth: null },
    { id: "b6", name: "Cloud storage", amount: 3, day: 9, tone: "violet", kind: "sub", paidMonth: null },
    { id: "b7", name: "Internet", amount: 45, day: 14, tone: "blue", kind: "bill", paidMonth: null },
  ],
  months: [
    { m: "Jul", spent: 2210 },
    { m: "Aug", spent: 2580 },
    { m: "Sep", spent: 2140 },
    { m: "Oct", spent: 2320 },
    { m: "Nov", spent: 2050 },
    { m: "Dec", spent: 1690 },
  ],
};

export const moneyStore = registerStore<MoneyState>("planner_money_v1", SEED);

export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

/** The next date a bill falls due, today included. */
export function nextDue(day: number, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let due = new Date(now.getFullYear(), now.getMonth(), day);
  if (due < today) due = new Date(now.getFullYear(), now.getMonth() + 1, day);
  return due;
}

/** Days until a bill is next due (0 = today). */
export function daysUntil(day: number, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((nextDue(day, now).getTime() - today.getTime()) / 86400000);
}

/** A bill is paid when its next due date's month is marked paid. */
export const isPaid = (b: Bill, now = new Date()) => b.paidMonth === monthKey(nextDue(b.day, now));

export function spentToday(s: MoneyState) {
  return s.spends.reduce((n, x) => n + x.amount, 0);
}

/** Small summary for the Today page. */
export function moneySummary(s: MoneyState, now = new Date()) {
  const leftToday = s.dailyBudget - spentToday(s);
  const upcoming = s.bills
    .filter((b) => !isPaid(b, now))
    .map((b) => ({ name: b.name, days: daysUntil(b.day, now), amount: b.amount }))
    .sort((a, b) => a.days - b.days);
  const goal = s.jars.reduce((n, j) => n + j.goal, 0);
  const saved = s.jars.reduce((n, j) => n + Math.min(j.saved, j.goal), 0);
  return {
    leftToday,
    dailyBudget: s.dailyBudget,
    nextBill: upcoming[0] ?? null,
    savedPct: goal ? Math.round((saved / goal) * 100) : 0,
  };
}

/** This month's spending by category: a demo base plus today's receipts. */
export const MONTH_BASE: Record<Cat, number> = { food: 420, transport: 130, fun: 210, home: 640, health: 85, shopping: 180 };
export function monthByCat(s: MoneyState) {
  const out = { ...MONTH_BASE };
  s.spends.forEach((x) => (out[x.cat] += x.amount));
  return out;
}
