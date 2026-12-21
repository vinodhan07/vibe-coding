"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/**
 * The Library: your shelf, the book you're reading, what's next, and a
 * language you're learning. Titles and authors are invented for the demo.
 *
 * Real covers: drop /public/covers/<id>.webp and add the id to COVER_FILES.
 */
export const COVER_FILES: string[] = [
  "lantern-keeper", "salt-and-ember", "quiet-kind-of-fast", "north-of-the-orchard",
  "small-rooms", "cartographers-daughter", "ninety-days-of-bread", "paper-moons",
  "how-rivers-remember", "slow-garden", "field-notes-on-joy", "copper-sky",
  "atlas-of-small-things", "tidewater",
];

export type BookStatus = "read" | "reading" | "want";
export type Motif = "lantern" | "wave" | "sun" | "leaf" | "moon" | "mountain" | "bird" | "bread";

export interface Book {
  id: string;
  title: string;
  author: string;
  pages: number;
  page: number;
  status: BookStatus;
  tone: Tone;
  motif: Motif;
  rating: number; // 0..5
  notes: string;
  h: number; // spine height, 0..1
  w: number; // spine width in px
  finished?: string; // "12 Nov"
}

export interface Card {
  q: string;
  a: string;
  hint: string;
}

export interface LibraryState {
  books: Book[];
  currentId: string | null;
  queue: string[]; // "want" books, in reading order
  goal: number;
  readBefore: number; // books finished this year that aren't on the shelf
  pace: number; // pages a day, your average
  pagesLog: number[]; // last 14 days, oldest first; the last is today
  heat: number[]; // last 84 days of pages, oldest first
  learn: { name: string; flag: string; lesson: number; streak: number; week: boolean[]; doneToday: boolean; xp: number; idx: number; cards: Card[] };
}

const b = (id: string, title: string, author: string, pages: number, status: BookStatus, tone: Tone, motif: Motif, h: number, w: number, extra: Partial<Book> = {}): Book => ({
  id, title, author, pages, page: status === "read" ? pages : 0, status, tone, motif, rating: status === "read" ? 4 : 0, notes: "", h, w, ...extra,
});

export const SEED: LibraryState = {
  books: [
    b("lantern-keeper", "The Lantern Keeper", "Iris Vale", 320, "reading", "blue", "lantern", 0.92, 52, { page: 142, notes: "Chapter 9: the lighthouse scene. Read it twice." }),
    b("salt-and-ember", "Salt & Ember", "Tomas Rhee", 288, "read", "coral", "sun", 0.78, 46, { rating: 5, finished: "2 Dec", notes: "The cooking letters made me hungry." }),
    b("quiet-kind-of-fast", "A Quiet Kind of Fast", "June Okafor", 212, "read", "ink", "moon", 0.66, 38, { finished: "21 Nov" }),
    b("north-of-the-orchard", "North of the Orchard", "Lena Marsh", 356, "read", "green", "leaf", 0.88, 56, { rating: 5, finished: "9 Nov" }),
    b("small-rooms", "Small Rooms, Big Weather", "Pell Adair", 240, "want", "sky", "wave", 0.72, 42),
    b("cartographers-daughter", "The Cartographer's Daughter", "Mina Sol", 410, "want", "violet", "mountain", 1, 60),
    b("ninety-days-of-bread", "Ninety Days of Bread", "Arlo Finch", 198, "read", "sun", "bread", 0.62, 40, { rating: 3, finished: "28 Oct" }),
    b("paper-moons", "Paper Moons", "Sade Ivers", 264, "want", "pink", "moon", 0.74, 44),
    b("how-rivers-remember", "How Rivers Remember", "Ken Ota", 302, "read", "sky", "wave", 0.84, 48, { finished: "14 Oct" }),
    b("slow-garden", "The Slow Garden", "Rosa Lind", 176, "read", "green", "leaf", 0.6, 36, { rating: 5, finished: "30 Sep" }),
    b("field-notes-on-joy", "Field Notes on Joy", "Bea Hart", 224, "want", "sun", "sun", 0.7, 40),
    b("copper-sky", "Under the Copper Sky", "Ravi Menon", 380, "read", "coral", "mountain", 0.94, 54, { rating: 4, finished: "11 Sep" }),
    b("atlas-of-small-things", "Atlas of Small Things", "Noor Haddad", 290, "want", "violet", "bird", 0.8, 46),
    b("tidewater", "Tidewater", "Ellis Crane", 256, "read", "blue", "wave", 0.76, 44, { finished: "20 Aug" }),
  ],
  currentId: "lantern-keeper",
  queue: ["cartographers-daughter", "paper-moons", "small-rooms", "atlas-of-small-things", "field-notes-on-joy"],
  goal: 24,
  readBefore: 14,
  pace: 28,
  pagesLog: [22, 35, 18, 0, 41, 30, 26, 12, 38, 44, 20, 0, 33, 14],
  heat: Array.from({ length: 84 }, (_, i) => {
    const v = (Math.sin(i * 1.7) + Math.cos(i * 0.6) + 1.4) * 16;
    return i % 9 === 4 ? 0 : Math.max(0, Math.round(v));
  }),
  learn: {
    name: "Spanish",
    flag: "ES",
    lesson: 34,
    streak: 17,
    week: [true, true, true, true, false, false, false],
    doneToday: false,
    xp: 0,
    idx: 0,
    cards: [
      { q: "The library is open until nine.", a: "La biblioteca está abierta hasta las nueve.", hint: "abierta · hasta" },
      { q: "I'm reading a book about rivers.", a: "Estoy leyendo un libro sobre ríos.", hint: "estoy leyendo" },
      { q: "Can I borrow this one?", a: "¿Puedo tomar prestado este?", hint: "tomar prestado" },
      { q: "We'll meet at the café at noon.", a: "Nos vemos en el café al mediodía.", hint: "al mediodía" },
    ],
  },
};

export const libraryStore = registerStore<LibraryState>("planner_library_v1", SEED);

export const bookById = (s: LibraryState, id: string | null) => s.books.find((x) => x.id === id) ?? null;
export const booksRead = (s: LibraryState) => s.readBefore + s.books.filter((x) => x.status === "read").length;
export const hasCover = (id: string) => COVER_FILES.includes(id);

/** A compact view for the Today page. */
export function librarySummary(s: LibraryState) {
  const c = bookById(s, s.currentId);
  return {
    current: c ? { id: c.id, title: c.title, author: c.author, page: c.page, pages: c.pages, tone: c.tone } : null,
    booksRead: booksRead(s),
    booksGoal: s.goal,
  };
}

/** Log pages read today: moves the bookmark and feeds the charts. */
export function readPages(n: number) {
  libraryStore.update((s) => {
    const c = bookById(s, s.currentId);
    if (!c) return s;
    const to = Math.max(0, Math.min(c.pages, c.page + n));
    const delta = to - c.page;
    const pagesLog = [...s.pagesLog];
    pagesLog[pagesLog.length - 1] = Math.max(0, pagesLog[pagesLog.length - 1] + delta);
    const heat = [...s.heat];
    heat[heat.length - 1] = Math.max(0, heat[heat.length - 1] + delta);
    return { ...s, pagesLog, heat, books: s.books.map((x) => (x.id === c.id ? { ...x, page: to } : x)) };
  });
}

export function setPage(page: number) {
  const s = libraryStore.get();
  const c = bookById(s, s.currentId);
  if (c) readPages(page - c.page);
}

const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** Finish the current book; the next in the pile becomes current. */
export function finishCurrent() {
  libraryStore.update((s) => {
    const c = bookById(s, s.currentId);
    if (!c) return s;
    const [next, ...rest] = s.queue;
    return {
      ...s,
      currentId: next ?? null,
      queue: rest,
      books: s.books.map((x) =>
        x.id === c.id ? { ...x, status: "read", page: x.pages, finished: today(), rating: x.rating || 4 } : x.id === next ? { ...x, status: "reading" } : x,
      ),
    };
  });
}

/** Start a book from the pile; the current one goes back to the pile's top. */
export function startReading(id: string) {
  libraryStore.update((s) => {
    const prev = s.currentId;
    const queue = s.queue.filter((q) => q !== id);
    return {
      ...s,
      currentId: id,
      queue: prev ? [prev, ...queue] : queue,
      books: s.books.map((x) => (x.id === id ? { ...x, status: "reading" } : x.id === prev ? { ...x, status: "want" } : x)),
    };
  });
}

export function setStatus(id: string, status: BookStatus) {
  if (status === "reading") return startReading(id);
  libraryStore.update((s) => {
    const wasCurrent = s.currentId === id;
    let queue = s.queue.filter((q) => q !== id);
    if (status === "want") queue = [...queue, id];
    let currentId = s.currentId;
    let books = s.books.map((x) =>
      x.id === id ? { ...x, status, page: status === "read" ? x.pages : x.page, finished: status === "read" ? x.finished ?? today() : undefined } : x,
    );
    if (wasCurrent) {
      currentId = queue[0] ?? null;
      if (currentId) {
        queue = queue.slice(1);
        books = books.map((x) => (x.id === currentId ? { ...x, status: "reading" } : x));
      }
    }
    return { ...s, books, queue, currentId };
  });
}

export function patchBook(id: string, patch: Partial<Book>) {
  libraryStore.update((s) => ({ ...s, books: s.books.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
}
