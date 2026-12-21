"use client";

/**
 * Universal capture: one line of text in, the right record in the right
 * page out. `route()` only reads; `commit()` on its result writes.
 *
 *   "Call mum tomorrow at 6"   → Calendar event, family, tomorrow 18:00
 *   "Coffee $4.50"             → Money spend
 *   "Read 20 pages"            → Library reading log
 *   "Yoga every Monday at 7"   → Calendar, weekly, health
 *   "Book flights by Friday"   → Calendar task due Friday, trip
 *   "Feeling great today"      → Journal mood
 */
import { fmt, update as updateDay, uid, type Tone } from "./store";
import { calendarStore, iso, type Kind } from "./data/calendar";
import { CURRENCY, moneyStore, type Cat } from "./data/money";
import { readPages } from "./data/library";
import { healthStore } from "./data/health";
import { plansStore } from "./data/plans";
import { familyStore } from "./data/family";

export type CaptureType = "auto" | "task" | "event" | "habit" | "expense" | "note" | "health" | "reading" | "goal" | "mood";

export interface Plan {
  type: Exclude<CaptureType, "auto">;
  title: string;
  page: string; // hash of the page it lands on
  dest: string; // "Calendar · Sat 19 Dec · 18:00"
  detail?: string; // "Family · every week"
  tone: Tone;
  commit: () => string; // returns a short confirmation
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const SHORT = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MOODS: [RegExp, number, string][] = [
  [/\b(awful|terrible|rough|bad|sad|down)\b/i, 1, "Rough"],
  [/\b(low|tired|meh|stressed)\b/i, 2, "Low"],
  [/\b(okay|ok|fine|alright)\b/i, 3, "Okay"],
  [/\b(good|happy|nice)\b/i, 4, "Good"],
  [/\b(great|amazing|fantastic|brilliant|wonderful)\b/i, 5, "Great"],
];
const CATS: [RegExp, Cat][] = [
  [/\b(coffee|lunch|dinner|breakfast|food|groceries|cafe|snack|pizza|tea)\b/i, "food"],
  [/\b(taxi|uber|bus|train|fuel|petrol|parking|metro)\b/i, "transport"],
  [/\b(cinema|movie|concert|game|drinks|bar)\b/i, "fun"],
  [/\b(rent|ink|cleaning|repair|plant|home)\b/i, "home"],
  [/\b(gym|pharmacy|doctor|dentist|vitamins|yoga)\b/i, "health"],
];
const HEALTH = /\b(yoga|gym|run|running|workout|walk|swim|pilates|stretch|cycle|ride)\b/i;
const TRIP = /\b(flights?|trip|hotel|pack|packing|passport|visa|train seats)\b/i;
const WORK = /\b(deck|meeting|client|invoice|email|report|review|call with|standup|stand-up)\b/i;

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const tidy = (s: string) => cap(s.replace(/\s{2,}/g, " ").replace(/^[\s,.:-]+|[\s,.:-]+$/g, "").trim());
const nice = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

function familyWords() {
  const f = familyStore.get();
  return new RegExp(`\\b(mum|mom|dad|grandma|grandpa|family|kids?|${[...f.people, ...f.friends].map((p) => p.name.toLowerCase().split(" ").pop()).join("|")})\\b`, "i");
}

/** Pull a date out of the text: today, tomorrow, (by|on|next) weekday, "on 21". */
function takeDate(t: string, now: Date): { date?: Date; by?: boolean; weekly?: number; rest: string } {
  let rest = t;
  const every = rest.match(new RegExp(`\\bevery\\s+(${WEEKDAYS.join("|")}|${SHORT.join("|")})\\b`, "i"));
  if (every) {
    const wd = SHORT.indexOf(every[1].slice(0, 3).toLowerCase());
    const d = new Date(now);
    d.setDate(d.getDate() + ((wd - d.getDay() + 7) % 7));
    return { date: d, weekly: wd, rest: rest.replace(every[0], "") };
  }
  const rel = rest.match(/\b(today|tonight|tomorrow)\b/i);
  if (rel) {
    const d = new Date(now);
    if (/tomorrow/i.test(rel[1])) d.setDate(d.getDate() + 1);
    return { date: d, rest: rest.replace(rel[0], "") };
  }
  const wdm = rest.match(new RegExp(`\\b(by|on|next|this)?\\s*(${WEEKDAYS.join("|")}|${SHORT.join("|")})\\b`, "i"));
  if (wdm) {
    const wd = SHORT.indexOf(wdm[2].slice(0, 3).toLowerCase());
    const d = new Date(now);
    let add = (wd - d.getDay() + 7) % 7;
    if (add === 0 && !/this/i.test(wdm[1] ?? "")) add = 7;
    d.setDate(d.getDate() + add);
    return { date: d, by: /by/i.test(wdm[1] ?? ""), rest: rest.replace(wdm[0], "") };
  }
  const dom = rest.match(/\b(?:on|by)\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\b(?!\s*(?:am|pm|:|\.|pages|min|m\b|h\b))/i);
  if (dom) {
    const n = Number(dom[1]);
    const d = new Date(now.getFullYear(), now.getMonth(), n, 12);
    if (d < now) d.setMonth(d.getMonth() + 1);
    return { date: d, by: /by/i.test(dom[0]), rest: rest.replace(dom[0], "") };
  }
  return { rest };
}

/** Pull a time out: 18:30, 6pm, 7am-8am, "at 6" (1–6 read as evening). */
function takeTime(t: string): { start?: number; end?: number; rest: string } {
  const re = /\b(?:at|from)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?(?:\s*(?:-|–|to)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?)?\b/i;
  const m = t.match(re);
  if (!m) return { rest: t };
  const hasAt = /^\s*(at|from)\b/i.test(m[0]);
  if (!(m[2] || m[3] || hasAt)) return { rest: t };
  const toMin = (hh: string, mm?: string, ap?: string) => {
    let H = Number(hh) % 24;
    if (ap) {
      const pm = ap.toLowerCase() === "pm";
      if (pm && H < 12) H += 12;
      if (!pm && H === 12) H = 0;
    } else if (!mm && H >= 1 && H <= 6) H += 12; // "at 6" → 18:00, "at 7" → 07:00
    return H * 60 + (mm ? Number(mm) : 0);
  };
  const start = toMin(m[1], m[2], m[3]);
  const end = m[4] ? toMin(m[4], m[5], m[6] || m[3]) : undefined;
  return { start, end, rest: t.replace(m[0], " ") };
}

function guessKind(t: string): Kind {
  if (HEALTH.test(t) || /\b(dentist|doctor|gp|physio|therapy|checkup|check-up|vaccine)\b/i.test(t)) return "health";
  if (TRIP.test(t)) return "trip";
  if (familyWords().test(t)) return "family";
  if (WORK.test(t)) return "work";
  if (/\b(pay|bill|bank|tax|budget)\b/i.test(t)) return "money";
  return "me";
}
const KIND_TONE: Record<Kind, Tone> = { me: "violet", work: "blue", family: "pink", health: "green", money: "sun", trip: "coral" };
const KIND_WORD: Record<Kind, string> = { me: "Personal", work: "Work", family: "Family", health: "Health", money: "Money", trip: "Trip" };
const TAG: Record<Kind, string> = { me: "Life", work: "Work", family: "Home", health: "Health", money: "Money", trip: "Life" };

/** Decide where a line goes. `force` is the type the user picked, or "auto". */
export function route(raw: string, force: CaptureType = "auto", now = new Date()): Plan | null {
  const text = raw.trim();
  if (!text) return null;
  const todayKey = iso(now);
  const auto = force === "auto";

  // ── Mood ───────────────────────────────────────────────────────────
  const mood = MOODS.slice().reverse().find(([re]) => re.test(text));
  if (force === "mood" || (auto && /^(feeling|feel|i feel|mood)\b/i.test(text) && mood)) {
    const [, v, word] = mood ?? [/x/, 3, "Okay"];
    return {
      type: "mood",
      title: `Feeling ${word.toLowerCase()}`,
      page: "journal",
      dest: "Journal · today's mood",
      detail: word,
      tone: "pink",
      commit: () => {
        updateDay((s) => ({ ...s, mood: v }));
        return `Mood: ${word}`;
      },
    };
  }

  // ── Expense ────────────────────────────────────────────────────────
  const amt = text.match(/(?:[$€£₹]\s*(\d+(?:[.,]\d{1,2})?))|(?:(\d+(?:[.,]\d{1,2})?)\s*(?:dollars|bucks|usd|eur|gbp|inr|rs))/i) ?? (/^(spent|spend|paid)\b/i.test(text) ? text.match(/(\d+(?:[.,]\d{1,2})?)/) : null);
  if (force === "expense" || (auto && amt)) {
    const amount = Number((amt?.[1] ?? amt?.[2] ?? text.match(/\d+(?:[.,]\d{1,2})?/)?.[0] ?? "0").replace(",", "."));
    const label = tidy(text.replace(amt?.[0] ?? "", "").replace(/^(spent|spend|paid)\s*(on\s*)?/i, "").replace(/\b(on|for)$/i, "")) || "Spend";
    const cat = CATS.find(([re]) => re.test(text))?.[1] ?? "shopping";
    return {
      type: "expense",
      title: label,
      page: "money",
      dest: `Money · spent today`,
      detail: `${CURRENCY}${amount.toFixed(2).replace(/\.00$/, "")} · ${cat}`,
      tone: "sun",
      commit: () => {
        if (!amount) return "Add an amount, like “Coffee $4.50”";
        const at = fmt(now.getHours() * 60 + now.getMinutes());
        moneyStore.update((s) => ({ ...s, spends: [...s.spends, { id: uid(), label, amount, cat, at }] }));
        return `${CURRENCY}${amount} logged in Money`;
      },
    };
  }

  // ── Reading ────────────────────────────────────────────────────────
  const pages = text.match(/\b(\d+)\s*(?:pages?|pp)\b/i);
  if (force === "reading" || (auto && pages && /\b(read|pages?)\b/i.test(text))) {
    const n = Number(pages?.[1] ?? text.match(/\d+/)?.[0] ?? 10);
    return {
      type: "reading",
      title: `Read ${n} pages`,
      page: "library",
      dest: "Library · reading log",
      detail: "Moves your bookmark and ticks Read at 20",
      tone: "violet",
      commit: () => {
        readPages(n);
        return `${n} pages logged in Library`;
      },
    };
  }

  // ── Water ──────────────────────────────────────────────────────────
  const water = text.match(/\b(\d+)?\s*(?:glass(?:es)?|cups?)\s*(?:of\s+)?water\b|\b(?:drank|drink)\s+water\b|^water$/i);
  if ((force === "health" || auto) && water) {
    const n = Number(water[1] ?? 1);
    return {
      type: "health",
      title: `${n} ${n === 1 ? "glass" : "glasses"} of water`,
      page: "health",
      dest: "Health · water",
      detail: "Updates the water tile and the Water habit",
      tone: "sky",
      commit: () => {
        healthStore.update((s) => ({ ...s, water: { ...s.water, glasses: Math.min(s.water.goal + 6, s.water.glasses + n), last: now.getHours() * 60 + now.getMinutes() } }));
        return `${n} ${n === 1 ? "glass" : "glasses"} logged in Health`;
      },
    };
  }

  // ── Goal ───────────────────────────────────────────────────────────
  if (force === "goal" || (auto && /^(goal[:\s]|i want to\b|save for\b|learn to\b|by next year\b)/i.test(text))) {
    const name = tidy(text.replace(/^(goal[:\s]*|i want to\s*)/i, ""));
    return {
      type: "goal",
      title: name,
      page: "plans",
      dest: "Plans · new goal on the mountain",
      detail: "Add milestones in the goal panel",
      tone: "green",
      commit: () => {
        const tones: Tone[] = ["green", "violet", "sky", "coral", "sun", "pink", "blue"];
        plansStore.update((s) => ({ ...s, goals: [...s.goals, { id: uid(), name, short: name.split(" ").slice(0, 2).join(" "), tone: tones[s.goals.length % tones.length], why: "", milestones: [{ id: uid(), title: "First step", done: false }] }] }));
        return `Goal added to Plans`;
      },
    };
  }

  // ── Habit ──────────────────────────────────────────────────────────
  if (force === "habit" || (auto && /^(habit[:\s]|every day\b|daily\b)/i.test(text))) {
    const name = tidy(text.replace(/^(habit[:\s]*|every day\s*|daily\s*)/i, "").replace(/\bevery day\b|\bdaily\b/i, ""));
    return {
      type: "habit",
      title: name,
      page: "today",
      dest: "Today · habits",
      detail: "Tracked Mon–Sun with a streak",
      tone: "pink",
      commit: () => {
        updateDay((s) => ({ ...s, habits: [...s.habits, { id: uid(), name, icon: HEALTH.test(name) ? "run" : /read|book/i.test(name) ? "book" : /sleep|bed/i.test(name) ? "moon" : /write|journal/i.test(name) ? "pen" : "leaf", tone: "pink", goal: "Once a day", week: [false, false, false, false, false, false, false], streak: 0 }] }));
        return `Habit added to Today`;
      },
    };
  }

  // ── Note ───────────────────────────────────────────────────────────
  if (force === "note" || (auto && /^(note|idea|remember that)\b[:\s]/i.test(text))) {
    const body = tidy(text.replace(/^(note|idea|remember that)\b[:\s]*/i, ""));
    return {
      type: "note",
      title: body,
      page: "today",
      dest: "Day notes",
      detail: "Saved with the time",
      tone: "ink",
      commit: () => {
        updateDay((s) => ({ ...s, notes: [...s.notes, { id: uid(), text: body, at: fmt(now.getHours() * 60 + now.getMinutes()) }] }));
        return "Note saved";
      },
    };
  }

  // ── Event or task (with date / time) ───────────────────────────────
  const d = takeDate(text, now);
  const tm = takeTime(d.rest);
  const title = tidy(tm.rest.replace(/\b(at|on|by|from)$/i, "").replace(/\s+(at|on|by)\s*$/i, "")) || "New item";
  const kind = guessKind(text);
  const date = d.date ?? now;
  const key = iso(date);
  const hasTime = tm.start != null;
  const isEvent = force === "event" || force === "health" || (auto && (hasTime || d.weekly != null));

  if (isEvent) {
    const start = tm.start;
    const end = start != null ? Math.max(tm.end ?? start + (kind === "health" ? 60 : 60), start + 15) : undefined;
    const today = key === todayKey && d.weekly == null && start != null;
    const k: Kind = force === "health" ? "health" : kind;
    return {
      type: k === "health" && force !== "event" ? "health" : "event",
      title,
      page: today ? "today" : "calendar",
      dest: `${today ? "Today · Your day" : "Calendar"} · ${d.weekly != null ? `every ${WEEKDAYS[d.weekly].replace(/^./, (c) => c.toUpperCase())}` : key === todayKey ? "today" : nice(date)}${start != null ? ` · ${fmt(start)}` : " · all day"}`,
      detail: `${KIND_WORD[k]}${d.weekly != null ? " · repeats weekly" : ""}`,
      tone: KIND_TONE[k],
      commit: () => {
        if (today) {
          updateDay((s) => ({ ...s, blocks: [...s.blocks, { id: uid(), title, start: start!, end: end!, tone: KIND_TONE[k] }].sort((a, b) => a.start - b.start) }));
          return `Added to Your day at ${fmt(start!)}`;
        }
        calendarStore.update((s) => ({ ...s, events: [...s.events, { id: uid(), title, date: key, start, end, kind: k, weekly: d.weekly != null || undefined }] }));
        return `Added to Calendar${start != null ? ` at ${fmt(start)}` : ""}`;
      },
    };
  }

  // a task: today → Today's list; another day → a dated task on the Calendar
  const later = d.date && key !== todayKey;
  return {
    type: "task",
    title,
    page: later ? "calendar" : "today",
    dest: later ? `Calendar · ${d.by ? "due " : ""}${nice(date)}` : "Today · Today's list",
    detail: KIND_WORD[kind] + (TRIP.test(text) && kind === "trip" ? " · goes with your trip" : ""),
    tone: KIND_TONE[kind],
    commit: () => {
      if (later) {
        calendarStore.update((s) => ({ ...s, events: [...s.events, { id: uid(), title, date: key, kind, task: true }] }));
        return `Task added to Calendar for ${nice(date)}`;
      }
      updateDay((s) => ({ ...s, tasks: [...s.tasks, { id: uid(), title, done: false, top: false, tag: TAG[kind], tone: KIND_TONE[kind] }] }));
      return "Task added to Today's list";
    },
  };
}

export const EXAMPLES = ["Call mum tomorrow at 6", "Coffee $4.50", "Read 20 pages", "Yoga every Monday at 7", "Book flights by Friday", "Feeling great today", "2 glasses of water", "Note: ask Leo about the brief"];
