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

export interface Birthday {
  id: string;
  name: string;
  date: string; // MM-DD
  age?: number; // age they'll turn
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
    { id: "maya", name: "Vinodhan", role: "Me", tone: "coral", look: { skin: "#c68b62", hair: "#1c1a24", hairStyle: "short", shirt: "#e5486a" } },
    { id: "arjun", name: "Arjun", role: "Dad", tone: "blue", look: { skin: "#c68b62", hair: "#1c1a24", hairStyle: "short", shirt: "#3451e8" } },
    { id: "kiki", name: "Kiki", role: "8 years", tone: "sun", look: { skin: "#d9a07a", hair: "#3a2418", hairStyle: "curly", shirt: "#ffc53d" } },
    { id: "rosa", name: "Rosa", role: "Grandma", tone: "violet", look: { skin: "#efc6a8", hair: "#d9dbe4", hairStyle: "grey", shirt: "#7c5cff" } },
  ],
  rota: [
    { id: "r1", job: "School run", icon: "car", order: ["arjun", "maya", "rosa"], turn: 0 },
    { id: "r2", job: "Dinner", icon: "pan", order: ["maya", "arjun", "rosa"], turn: 1 },
    { id: "r3", job: "Dishes", icon: "dish", order: ["kiki", "arjun", "maya"], turn: 0 },
    { id: "r4", job: "Bins out", icon: "bin", order: ["arjun", "kiki"], turn: 1 },
  ],
  birthdays: [
    { id: "b1", name: "Ana", date: "12-29", age: 34, tone: "pink" },
    { id: "b2", name: "Kiki", date: "01-14", age: 9, tone: "sun" },
    { id: "b3", name: "Rosa", date: "03-02", age: 71, tone: "violet" },
  ],
  wheel: ["Vacuum", "Laundry", "Bathroom", "Windows", "Fridge clean", "Sheets", "Dusting", "Car wash"],
  friends: [
    { id: "f1", name: "Mum", last: 9, every: 4, tone: "coral" },
    { id: "f2", name: "Leo", last: 21, every: 14, tone: "blue" },
    { id: "f3", name: "Priya", last: 3, every: 7, tone: "green" },
    { id: "f4", name: "Sam", last: 34, every: 30, tone: "violet" },
    { id: "f5", name: "Uncle Ravi", last: 15, every: 21, tone: "sun" },
  ],
  plants: [
    { id: "p1", name: "Monty", kind: "monstera", every: 4, since: 5 },
    { id: "p2", name: "Spike", kind: "cactus", every: 14, since: 6 },
    { id: "p3", name: "Fernanda", kind: "fern", every: 2, since: 3 },
    { id: "p4", name: "Sly", kind: "snake", every: 10, since: 2 },
  ],
  chores: [
    { id: "c1", text: "Fix the wobbly chair", who: "arjun", done: false },
    { id: "c2", text: "Tidy the toy corner", who: "kiki", done: true },
    { id: "c3", text: "Book the boiler service", who: "maya", done: false },
    { id: "c4", text: "Fold the laundry", who: "rosa", done: false },
  ],
  groceries: [
    { id: "g1", text: "Oat milk ×2", who: "maya", done: false },
    { id: "g2", text: "Basmati rice", who: "arjun", done: false },
    { id: "g3", text: "Strawberries", who: "kiki", done: true },
    { id: "g4", text: "Coriander + limes", who: "rosa", done: false },
    { id: "g5", text: "Dishwasher tablets", who: "arjun", done: false },
  ],
  week: { maya: 7, arjun: 5, kiki: 4, rosa: 6 },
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
