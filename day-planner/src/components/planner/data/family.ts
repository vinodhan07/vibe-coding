"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/**
 * Family & home: people, whose-turn rota, birthdays, chore wheel, keep in
 * touch, plants and the shared lists. Edit SEED to change the demo family.
 *
 * Photos: drop square images in public/family/ and set `photo` below, e.g.
 * photo: "https://smartduke.studio/demo/day-planner/family/maya.webp". Without a photo each person gets a drawn avatar.
 */

export interface Person {
  id: string;
  name: string;
  role: string;
  tone: Tone;
  photo?: string;
  look: { skin: string; hair: string; hairStyle: "bun" | "short" | "curly" | "grey"; shirt: string };
}

export interface Rota {
  id: string;
  job: string;
  icon: "car" | "pan" | "dish" | "bin";
  order: string[]; // person ids; order[turn] is up now
  turn: number;
}

export interface WishItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Birthday {
  id: string;
  name: string;
  date: string; // MM-DD
  age?: number; // age they'll turn
  wish?: string; // birthday wish note
  wishes?: WishItem[]; // checkable gift/wish ideas
  tone: Tone;
}

export interface Friend {
  id: string;
  name: string;
  last: number; // days since the last call
  every: number; // aim: call every N days
  tone: Tone;
}

export interface Plant {
  id: string;
  name: string;
  kind: "monstera" | "cactus" | "fern" | "snake";
  every: number; // water every N days
  since: number; // days since last watered
}

export interface Item {
  id: string;
  text: string;
  who: string; // person id
  done: boolean;
  from?: "meals"; // added by the Health meal plan
}

export interface FamilyState {
  people: Person[];
  rota: Rota[];
  birthdays: Birthday[];
  wheel: string[];
  friends: Friend[];
  plants: Plant[];
  chores: Item[];
  groceries: Item[];
  week: Record<string, number>; // chores done this week per person
}

export const SEED: FamilyState = {
  people: [
    { id: "vinodhan", name: "Vinodhan", role: "Me", tone: "coral", look: { skin: "#c68b62", hair: "#1c1a24", hairStyle: "short", shirt: "#e5486a" } },
  ],
  rota: [],
  birthdays: [],
  wheel: [],
  friends: [],
  plants: [],
  chores: [],
  groceries: [],
  week: {},
};

export const familyStore = registerStore<FamilyState>("planner_family_v1", SEED);

/** Days until a MM-DD date, counting from today (0 = today). */
export function daysUntil(mmdd: string, from = new Date()) {
  const [m, d] = mmdd.split("-").map(Number);
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let next = new Date(from.getFullYear(), m - 1, d);
  if (next < today) next = new Date(from.getFullYear() + 1, m - 1, d);
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}

export function familySummary(s: FamilyState) {
  const next = [...s.birthdays].map((b) => ({ name: b.name, days: daysUntil(b.date) })).sort((a, b) => a.days - b.days)[0] ?? null;
  return {
    nextBirthday: next,
    thirstyPlants: s.plants.filter((p) => p.since >= p.every).length,
    choresLeft: s.chores.filter((c) => !c.done).length,
  };
}
