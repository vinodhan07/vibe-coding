"use client";

/**
 * The glue that makes the planner one app instead of eight. Each page keeps its
 * own store, but anything that means the same thing lives in ONE place and
 * the others follow it:
 *
 *   water glasses (Health)    → ticks the Water habit (Today)
 *   pages read today (Library)→ ticks the Read habit
 *   workout done / step goal  → ticks the Move habit
 *   journal lines today       → ticks the Journal habit
 *   meal plan (Health)        → the grocery list
 *
 * Mood and focus sessions are already read straight from the day store by
 * Journal, so they need no syncing.
 */
import { getDay, update as updateDay, uid } from "./store";
import { healthStore } from "./data/health";
import { libraryStore } from "./data/library";
import { plansStore } from "./data/plans";
import { journalStore } from "./data/journal";
import { familyStore } from "./data/family";

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const READ_GOAL = 20;

/** Which habits a source has completed today. */
function earned(): Record<string, boolean> {
  const h = healthStore.get();
  const lib = libraryStore.get();
  const j = journalStore.get();
  const key = iso(new Date());
  const ex = h.workout.exercises;
  return {
    h1: h.water.glasses >= h.water.goal,
    h2: (lib.pagesLog[lib.pagesLog.length - 1] ?? 0) >= READ_GOAL,
    h3: (ex.length > 0 && ex.every((e) => e.done >= e.sets)) || h.steps.today >= h.steps.goal,
    h5: (j.days[key]?.grat?.filter(Boolean).length ?? 0) > 0 || j.entries.some((e) => e.date === key),
  };
}

function syncHabits() {
  const d = (new Date().getDay() + 6) % 7;
  const got = earned();
  const day = getDay();
  // only ever tick: a habit you ticked by hand is never unticked here
  if (!day.habits.some((x) => got[x.id] && !x.week[d])) return;
  updateDay((s) => ({
    ...s,
    habits: s.habits.map((x) => (got[x.id] && !x.week[d] ? { ...x, week: x.week.map((v, i) => (i === d ? true : v)), streak: x.streak + 1 } : x)),
  }));
}

function syncGroceries() {
  const h = healthStore.get();
  const items = Array.from(new Set(h.meals.filter((m) => m.on).flatMap((m) => m.items)));
  const f = familyStore.get();
  const has = new Set(f.groceries.map((g) => g.text.toLowerCase()));
  const add = items.filter((t) => !has.has(t.toLowerCase()));
  const drop = f.groceries.filter((g) => g.from === "meals" && !g.done && !items.includes(g.text));
  if (!add.length && !drop.length) return;
  familyStore.update((s) => ({
    ...s,
    groceries: [
      ...s.groceries.filter((g) => !drop.includes(g)),
      ...add.map((text) => ({ id: uid(), text, who: s.people[0]?.id ?? "vinodhan", done: h.bought.includes(text), from: "meals" as const })),
    ],
  }));
}

let started = false;
/** Call once on the client. */
export function startLinks() {
  if (started || typeof window === "undefined") return;
  started = true;
  let busy = false;
  const run = () => {
    if (busy) return;
    busy = true;
    try {
      syncHabits();
      syncGroceries();
    } finally {
      busy = false;
    }
  };
  [healthStore, libraryStore, journalStore, plansStore, familyStore].forEach((s) => s.subscribe(run));
  run();
}
