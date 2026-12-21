"use client";

import { registerStore } from "../kv";

/**
 * Health: water, today's workout, steps, sleep and the week's meals.
 * Edit SEED to change the demo a new visitor sees.
 */

export type Muscle = "shoulders" | "chest" | "arms" | "core" | "back" | "legs";

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  done: number; // sets finished
  muscles: Muscle[];
}

export interface Meal {
  id: string;
  day: number; // 0 = Monday
  name: string;
  items: string[];
  on: boolean; // in this week's plan
}

export interface HealthState {
  v: 1;
  water: { glasses: number; goal: number; last: number }; // last sip, minutes from midnight
  workout: { name: string; exercises: Exercise[] };
  trainedThisWeek: Partial<Record<Muscle, string[]>>; // earlier days this week
  steps: { today: number; goal: number; week: number[] }; // Mon..Sun, today live
  sleep: { bed: number; wake: number; nights: number[] }; // minutes; last 7 nights in hours
  plate: { veg: number; protein: number; grains: number; fruit: number };
  meals: Meal[];
  bought: string[]; // ticked grocery items
}

export const PLATE_GOAL = { veg: 3, protein: 2, grains: 2, fruit: 2 };

export const SEED: HealthState = {
  v: 1,
  water: { glasses: 3, goal: 8, last: 8 * 60 + 50 },
  workout: {
    name: "Upper body + core",
    exercises: [
      { id: "e1", name: "Push-ups", sets: 3, reps: "12 reps", done: 3, muscles: ["chest", "arms"] },
      { id: "e2", name: "Dumbbell press", sets: 3, reps: "10 × 8 kg", done: 1, muscles: ["shoulders", "arms"] },
      { id: "e3", name: "Bent-over row", sets: 3, reps: "10 × 10 kg", done: 0, muscles: ["back", "arms"] },
      { id: "e4", name: "Plank", sets: 3, reps: "45 sec", done: 0, muscles: ["core"] },
      { id: "e5", name: "Goblet squat", sets: 2, reps: "12 × 12 kg", done: 0, muscles: ["legs", "core"] },
    ],
  },
  trainedThisWeek: { legs: ["Mon"], core: ["Mon", "Wed"], back: ["Wed"] },
  steps: { today: 4280, goal: 8000, week: [6240, 8410, 5120, 9830, 4280, 0, 0] },
  sleep: { bed: 23 * 60 + 15, wake: 6 * 60 + 45, nights: [6.4, 7.3, 8.1, 5.8, 7.6, 6.9, 7.5] },
  plate: { veg: 1, protein: 1, grains: 1, fruit: 0 },
  meals: [
    { id: "m1", day: 0, name: "Lentil soup", items: ["Red lentils", "Carrots", "Onions", "Lemons"], on: true },
    { id: "m2", day: 1, name: "Chickpea curry", items: ["Chickpeas", "Spinach", "Coconut milk", "Rice", "Onions"], on: true },
    { id: "m3", day: 2, name: "Pasta primavera", items: ["Pasta", "Courgette", "Peas", "Parmesan"], on: true },
    { id: "m4", day: 3, name: "Salmon + greens", items: ["Salmon", "Broccoli", "Lemons", "Potatoes"], on: true },
    { id: "m5", day: 4, name: "Veggie tacos", items: ["Tortillas", "Black beans", "Avocados", "Tomatoes"], on: true },
    { id: "m6", day: 5, name: "Shakshuka", items: ["Eggs", "Tomatoes", "Peppers", "Bread"], on: false },
    { id: "m7", day: 6, name: "Roast + veg", items: ["Chicken", "Potatoes", "Carrots", "Broccoli"], on: false },
  ],
  bought: ["Red lentils", "Carrots", "Onions"],
};

export const healthStore = registerStore<HealthState>("planner_health_v1", SEED);

export function healthSummary(s: HealthState) {
  const workoutTotal = s.workout.exercises.reduce((n, e) => n + e.sets, 0);
  const workoutDone = s.workout.exercises.reduce((n, e) => n + Math.min(e.done, e.sets), 0);
  return {
    glasses: s.water.glasses,
    glassGoal: s.water.goal,
    steps: s.steps.today,
    stepGoal: s.steps.goal,
    sleepHours: sleepHours(s.sleep.bed, s.sleep.wake),
    workoutDone,
    workoutTotal,
  };
}

export function sleepHours(bed: number, wake: number) {
  const m = (wake - bed + 24 * 60) % (24 * 60);
  return Math.round((m / 60) * 10) / 10;
}
