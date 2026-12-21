"use client";

import { route } from "./capture";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CalendarRange,
  Check,
  Droplet,
  Flame,
  Footprints,
  GripHorizontal,
  Leaf,
  ListChecks,
  Maximize2,
  ChevronDown,
  Moon,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  Smile,
  Sparkles,
  Star,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import { CountUp, Label, Reveal, Tilt, burst, cheer, stagger } from "./motion";
import { Eyebrow, Meter, Panel, PanelHead, Select } from "./ui";
import BlockSheet from "./BlockSheet";
import { iso, journalStore } from "./data/journal";
import { TONE, fmt, parseDump, uid, update, type Block, type DayState, type Habit, type Task } from "./store";

export function Card({ children, className = "", style, delay = 0 }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; delay?: number }) {
  return (
    <Reveal className={`dl-card ${className}`} style={style} delay={delay}>
      {children}
    </Reveal>
  );
}

const durLabel = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}m` : ""}` : `${m}m`);

// ── Quick add ────────────────────────────────────────────────────────────

export function QuickAdd() {
  const [text, setText] = useState("");
  const [filed, setFiled] = useState<{ msg: string; page: string } | null>(null);
  const plan = route(text);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!plan) return;
    const page = plan.page;
    setFiled({ msg: plan.commit(), page });
    setText("");
  }

  return (
    <Card className="p-4">
      <form onSubmit={submit} className="flex items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: "var(--dl-ai)" }}>
          <Sparkles className="h-4 w-4" />
        </span>
        <input
          id="dl-dump"
          className="h-10 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[var(--dl-ink-3)]"
          placeholder="Add anything: a task, event, expense, note, pages read…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Add anything"
        />
        <button className="dl-btn dl-btn-primary" disabled={!plan}>
          Add it
        </button>
      </form>
      <AnimatePresence initial={false}>
        {(plan || filed) && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: "var(--dl-line)" }}>
              {plan ? (
                <>
                  <span className="text-[12.5px] text-[var(--dl-ink-3)]">Goes to</span>
                  <span className="dl-chip" style={{ background: TONE[plan.tone].soft, color: TONE[plan.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[plan.tone].ink }}>
                    {plan.dest}
                  </span>
                  {plan.detail && <span className="text-[12px] text-[var(--dl-ink-3)]">{plan.detail}</span>}
                </>
              ) : (
                filed && (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--dl-mint)]" strokeWidth={3} />
                    <span className="text-[13px]">{filed.msg}</span>
                    <a href={`#${filed.page}`} className="text-[12.5px] font-semibold text-[var(--dl-primary)] hover:underline">
                      Open ↗
                    </a>
                  </>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

// ── Your day: a horizontal timeline you can drag blocks along ───────────

const T0 = 6 * 60;
const T1 = 23 * 60;
const PX = 110; // pixels per hour
const DAY_LEN = 16 * 60; // waking hours counted as the day

function lanes(blocks: Block[]) {
  const ends: number[] = [];
  const out = new Map<string, number>();
  [...blocks].sort((a, b) => a.start - b.start).forEach((b) => {
    let lane = ends.findIndex((e) => e <= b.start);
    if (lane === -1) {
      lane = ends.length;
      ends.push(b.end);
    } else ends[lane] = b.end;
    out.set(b.id, lane);
  });
  return { map: out, count: Math.max(1, ends.length) };
}

export function DayTimeline({ s, minutes }: { s: DayState; minutes: number }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: string; x0: number; start0: number; dx: number } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = s.blocks.find((b) => b.id === openId) ?? null;
  const { map, count } = useMemo(() => lanes(s.blocks), [s.blocks]);
  const width = ((T1 - T0) / 60) * PX;
  const planned = s.blocks.reduce((n, b) => n + (b.end - b.start), 0);
  const next = s.blocks.filter((b) => b.start > minutes).sort((a, b) => a.start - b.start)[0];
  const current = s.blocks.find((b) => b.start <= minutes && b.end > minutes);
  const nowX = ((minutes - T0) / 60) * PX;

  // Open with "now" a third of the way in.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = Math.max(0, nowX - el.clientWidth * 0.33);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const snap = (m: number) => Math.round(m / 15) * 15;

  return (
    <Panel>
      <PanelHead
        icon={CalendarRange}
        tone="blue"
        title="Your day"
        sub={
          <>
            {s.blocks.length} blocks · {durLabel(planned)} planned
            {current ? (
              <> · now: <span className="font-semibold text-[var(--dl-ink)]">{current.title}</span></>
            ) : next ? (
              <> · next: <span className="font-semibold text-[var(--dl-ink)]">{next.title}</span> in {durLabel(next.start - minutes)}</>
            ) : null}
          </>
        }
        right={
          <span className="dl-chip dl-chip-grey hidden sm:inline-flex">
            <GripHorizontal className="h-3 w-3" /> Drag to move · tap to open
          </span>
        }
      />

      <div ref={scroller} className="dl-scroll dl-hscroll -mx-5 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6" style={{ maskImage: "linear-gradient(to right, transparent, #000 28px, #000 calc(100% - 28px), transparent)", WebkitMaskImage: "linear-gradient(to right, transparent, #000 28px, #000 calc(100% - 28px), transparent)" }}>
        <div className="relative" style={{ width, height: 30 + count * 74 }}>
          {/* hour grid */}
          {Array.from({ length: (T1 - T0) / 60 + 1 }, (_, i) => (
            <div key={i} className="absolute top-0 bottom-0" style={{ left: i * PX }}>
              <span className="absolute -translate-x-1/2 text-[11px] font-medium text-[var(--dl-ink-3)]">{fmt(T0 + i * 60)}</span>
              <span className="absolute top-6 bottom-0 w-px" style={{ background: i % 3 === 0 ? "var(--dl-line-2)" : "var(--dl-track)" }} />
            </div>
          ))}

          {/* blocks */}
          {s.blocks.map((b) => {
            const dragging = drag?.id === b.id;
            const shift = dragging ? snap((drag.dx / PX) * 60) : 0;
            const start = Math.max(T0, Math.min(T1 - (b.end - b.start), b.start + shift));
            const left = ((start - T0) / 60) * PX;
            const w = ((b.end - b.start) / 60) * PX;
            const lane = map.get(b.id) ?? 0;
            const past = b.end <= minutes;
            const live = b.start <= minutes && b.end > minutes;
            return (
              <motion.div
                key={b.id}
                layout={!dragging}
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: past ? 0.55 : 1, y: 0, scale: dragging ? 1.04 : 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="dl-block group/block absolute touch-pan-y overflow-hidden rounded-[18px] text-white select-none"
                style={{
                  left,
                  width: Math.max(w - 4, 44),
                  top: 30 + lane * 74,
                  height: 66,
                  background: TONE[b.tone].bg,
                  zIndex: dragging ? 5 : 1,
                  cursor: dragging ? "grabbing" : "grab",
                  boxShadow: dragging ? "0 18px 34px -16px rgba(14,21,48,0.55)" : live ? `0 0 0 3px var(--dl-surface), 0 0 0 5px ${TONE[b.tone].ink}` : undefined,
                }}
                onPointerDown={(e) => {
                  (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                  setDrag({ id: b.id, x0: e.clientX, start0: b.start, dx: 0 });
                }}
                onPointerMove={(e) => drag?.id === b.id && setDrag({ ...drag, dx: e.clientX - drag.x0 })}
                onPointerUp={(e) => {
                  if (!drag || drag.id !== b.id) return;
                  if (Math.abs(drag.dx) < 5) {
                    setDrag(null);
                    setOpenId(b.id);
                    return;
                  }
                  const m = snap((drag.dx / PX) * 60);
                  if (m !== 0) {
                    const len = b.end - b.start;
                    const ns = Math.max(T0, Math.min(T1 - len, b.start + m));
                    update((st) => ({ ...st, blocks: st.blocks.map((x) => (x.id === b.id ? { ...x, start: ns, end: ns + len } : x)) }));
                    burst(e.clientX, e.clientY, { count: 8 });
                  }
                  setDrag(null);
                }}
                onPointerCancel={() => setDrag(null)}
                title={`${b.title} · ${fmt(b.start)}–${fmt(b.end)} · click to open`}
                role="button"
                tabIndex={0}
                aria-label={`${b.title}, ${fmt(b.start)} to ${fmt(b.end)}. Open details`}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpenId(b.id)}
              >
                <span className="pointer-events-none absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/25 opacity-0 transition-opacity group-hover/block:opacity-100" aria-hidden>
                  <Maximize2 className="h-3 w-3" />
                </span>
                <span className="pointer-events-none absolute -top-6 -right-6 h-16 w-16 rounded-full bg-white/15" aria-hidden />
                <div className="relative px-3 py-2.5">
                  <p className={`pr-5 text-[13px] leading-tight font-semibold ${w < 120 ? "line-clamp-2 text-[12px]" : "truncate"} ${b.done ? "line-through opacity-80" : ""}`}>{b.title}</p>
                  <p className={`mt-1 truncate text-[11.5px] text-white/80 ${w < 120 ? "hidden" : ""}`}>
                    {dragging ? `${fmt(start)}–${fmt(start + b.end - b.start)}` : `${fmt(b.start)}–${fmt(b.end)}`}
                    {b.where && w > 150 ? ` · ${b.where}` : ""}
                  </p>
                </div>
                {!!b.steps?.length && w >= 120 && (
                  <span className="absolute bottom-2 left-3 flex items-center gap-1 text-[10.5px] font-semibold text-white/85">
                    <ListChecks className="h-3 w-3" /> {b.steps.filter((x) => x.done).length}/{b.steps.length}
                  </span>
                )}
                {b.done && <span className="absolute right-2.5 bottom-2 rounded-full bg-white/25 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider uppercase">Done</span>}
                {live && !b.done && <span className="absolute right-2.5 bottom-2 rounded-full bg-white/25 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider uppercase">Now</span>}
              </motion.div>
            );
          })}

          {/* now line */}
          {minutes >= T0 && minutes <= T1 && (
            <div className="pointer-events-none absolute top-5 bottom-0 z-10" style={{ left: nowX }}>
              <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold" style={{ background: "var(--dl-coral)", color: "var(--dl-on-tone)" }}>
                {fmt(minutes)}
              </span>
              <span className="absolute top-2 bottom-0 w-[2px] -translate-x-1/2" style={{ background: "var(--dl-coral)" }} />
            </div>
          )}
        </div>
      </div>

      <BusyHours s={s} minutes={minutes} />

      {/* The shape of the day, in four numbers */}
      <div className="mt-auto grid grid-cols-2 gap-2 pt-4 sm:grid-cols-4">
        {[
          { k: "Planned", v: durLabel(planned), tone: "blue" as const },
          { k: "Free time", v: durLabel(Math.max(0, DAY_LEN - planned)), tone: "green" as const },
          { k: "Done so far", v: durLabel(s.blocks.filter((b) => b.end <= minutes).reduce((n, b) => n + b.end - b.start, 0)), tone: "violet" as const },
          { k: "Left today", v: `${s.blocks.filter((b) => b.start > minutes).length} blocks`, tone: "coral" as const },
        ].map((x, i) => (
          <motion.div
            key={x.k}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.07 }}
            className="rounded-2xl p-3"
            style={{ background: TONE[x.tone].soft }}
          >
            <p className="text-[11.5px] font-semibold" style={{ color: TONE[x.tone].ink }}>{x.k}</p>
            <p className="dl-display mt-0.5 text-[24px] leading-none">{x.v}</p>
          </motion.div>
        ))}
      </div>
      <BlockSheet block={opened} minutes={minutes} onClose={() => setOpenId(null)} />
    </Panel>
  );
}

// ── Busy hours: how full each hour is, as a small bar chart ─────────────

function BusyHours({ s, minutes }: { s: DayState; minutes: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const hours = Array.from({ length: 17 }, (_, i) => 6 + i);
  const data = hours.map((h) => {
    const a = h * 60;
    const b = a + 60;
    let used = 0;
    let tone: Block["tone"] | null = null;
    let best = 0;
    let title = "";
    for (const x of s.blocks) {
      const o = Math.max(0, Math.min(b, x.end) - Math.max(a, x.start));
      used += o;
      if (o > best) {
        best = o;
        tone = x.tone;
        title = x.title;
      }
    }
    return { h, used: Math.min(60, used), tone, title };
  });
  const nowH = Math.floor(minutes / 60);
  const shown = hover != null ? data.find((d) => d.h === hover) : null;
  const totalBusy = s.blocks.reduce((n, b) => n + Math.max(0, b.end - b.start), 0);
  const totalFree = Math.max(0, DAY_LEN - totalBusy);
  return (
    <div className="mt-4 rounded-2xl border border-[var(--dl-line)] p-3.5">
      <div className="mb-2 flex items-center justify-between text-[11.5px]">
        <span className="font-semibold tracking-[0.12em] text-[var(--dl-ink-3)] uppercase">Busy hours</span>
        <span className="text-[var(--dl-ink-2)]">
          {shown ? (
            <>
              <span className="font-semibold text-[var(--dl-ink)]">{String(shown.h).padStart(2, "0")}:00</span> · {shown.used ? `${shown.used}m · ${shown.title}` : "free"}
            </>
          ) : (
            <span className="tabular-nums">
              {durLabel(totalBusy)} busy · {durLabel(totalFree)} free
            </span>
          )}
        </span>
      </div>
      <div className="flex h-[76px] items-end gap-[2px] sm:gap-[3px]" onMouseLeave={() => setHover(null)}>
        {data.map((d, i) => {
          const isNow = d.h === nowH;
          const past = d.h < nowH;
          return (
            <div key={d.h} className="flex h-full flex-1 flex-col items-center justify-end gap-1" onMouseEnter={() => setHover(d.h)}>
              <div className="relative w-full flex-1 overflow-hidden rounded-md bg-[var(--dl-track)]">
                <motion.div
                  className="absolute inset-x-0 bottom-0 rounded-md"
                  style={{ background: d.tone ? TONE[d.tone].bg : "transparent", opacity: past ? 0.45 : hover === d.h || isNow ? 1 : 0.85 }}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${(d.used / 60) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.03, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
                {isNow && <span className="absolute inset-0 rounded-md ring-2 ring-[var(--dl-coral)] ring-inset" />}
              </div>
              <span className={`text-[9px] tabular-nums sm:text-[9.5px] ${isNow ? "font-bold text-[var(--dl-coral)]" : "text-[var(--dl-ink-3)]"}`}>{d.h % 3 === 0 || isNow ? d.h : "·"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Focus timer: a glass that fills as you focus ────────────────────────

export function FocusCard({ s }: { s: DayState }) {
  const total = s.focus.length * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const open = s.tasks.filter((t) => !t.done).sort((a, b) => Number(b.top) - Number(a.top));
  const [taskId, setTaskId] = useState<string>("");
  const task = open.find((t) => t.id === taskId) ?? open[0];
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (left > 0 || !running) return;
    setRunning(false);
    update((st) => ({ ...st, focus: { ...st.focus, done: st.focus.done + 1 } }));
    const r = ref.current?.getBoundingClientRect();
    if (r) burst(r.left + r.width / 2, r.top + r.height / 3, { count: 20, word: "Session done!" });
    setLeft(total);
  }, [left, running, total]);

  const setLength = (m: number) => {
    setRunning(false);
    setLeft(m * 60);
    update((st) => ({ ...st, focus: { ...st.focus, length: m } }));
  };

  const pct = 1 - left / total;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const R = 84;
  const C = 2 * Math.PI * R;
  const state = running ? "Focusing" : left < total ? "Paused" : "Ready";

  return (
    <Panel>
      <PanelHead
        icon={Timer}
        tone="green"
        title="Focus timer"
        sub={`${s.focus.done} of ${s.focus.goal} sessions · ${durLabel(s.focus.done * s.focus.length)} today`}
      />

      <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-[var(--dl-surface-2)] p-1" role="radiogroup" aria-label="Session length">
        {[25, 50].map((m) => {
          const on = s.focus.length === m;
          return (
            <button key={m} role="radio" aria-checked={on} onClick={() => setLength(m)} className="relative h-10 rounded-full text-[12.5px] font-semibold sm:h-8" style={{ color: on ? "var(--dl-ink)" : "var(--dl-ink-3)" }}>
              {on && <motion.span layoutId="dl-focus-len" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{m} min {m === 25 ? "sprint" : "deep"}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-1 items-center justify-center py-2">
      <div ref={ref} className="relative mx-auto flex aspect-square w-full max-w-[240px] items-center justify-center">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * Math.PI * 2;
            const r0 = R + 13;
            const r1 = R + (i % 5 === 0 ? 19 : 16);
            return <line key={i} x1={100 + r0 * Math.cos(a)} y1={100 + r0 * Math.sin(a)} x2={100 + r1 * Math.cos(a)} y2={100 + r1 * Math.sin(a)} stroke={i / 60 < pct ? "#0e9f6e" : "var(--dl-line-2)"} strokeWidth={i % 5 === 0 ? 1.6 : 1} strokeLinecap="round" />;
          })}
          <circle cx="100" cy="100" r={R} fill="none" stroke="var(--dl-track)" strokeWidth="10" />
          <circle cx="100" cy="100" r={R} fill="none" stroke="#0e9f6e" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <div className="relative flex flex-col items-center">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: running ? "#0e9f6e" : "var(--dl-ink-3)" }}>
            {running && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0e9f6e]" />}
            {state}
          </span>
          <span className="dl-display mt-1 text-[48px] leading-none tabular-nums">
            {mm}:{ss}
          </span>
          <span className="mt-1 text-[12px] text-[var(--dl-ink-3)]">of {s.focus.length} min</span>
        </div>
      </div>
      </div>

      <div className="mt-4">
        <Eyebrow>Working on</Eyebrow>
        <Select className="w-full" value={task?.id ?? ""} onChange={(e) => setTaskId(e.target.value)} aria-label="Task to focus on">
          {open.map((t) => (
            <option key={t.id} value={t.id}>
              {t.top ? "★ " : ""}
              {t.title}
            </option>
          ))}
          {open.length === 0 && <option value="">Nothing left. Free focus.</option>}
        </Select>
      </div>

      <div className="pt-4">
        <div className="mb-3 flex items-center gap-1.5" aria-label={`${s.focus.done} of ${s.focus.goal} sessions`}>
          {Array.from({ length: s.focus.goal }, (_, i) => (
            <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < s.focus.done ? "#0e9f6e" : "var(--dl-line)" }} />
          ))}
        </div>
        <div className="flex gap-2">
          <button className="dl-btn dl-btn-primary flex-1" style={{ background: "#0e9f6e" }} onClick={() => setRunning(!running)}>
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? "Pause" : left < total ? "Resume" : "Start session"}
          </button>
          <button
            className="dl-btn dl-btn-ghost w-[40px] px-0"
            aria-label="Reset timer"
            onClick={() => {
              setRunning(false);
              setLeft(total);
            }}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Panel>
  );
}

// ── Habits: clean tiles, tap to tick today ──────────────────────────────

const HABIT_ICON = { droplet: Droplet, book: BookOpen, run: Footprints, leaf: Leaf, moon: Moon, pen: PenLine };
const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

function toggleHabit(h: Habit, day: number) {
  update((s) => ({
    ...s,
    habits: s.habits.map((x) => {
      if (x.id !== h.id) return x;
      const week = x.week.map((v, i) => (i === day ? !v : v));
      return { ...x, week, streak: week[day] ? x.streak + 1 : Math.max(0, x.streak - 1) };
    }),
  }));
}

export function HabitBoard({ s, day, half = false }: { s: DayState; day: number; half?: boolean }) {
  const [name, setName] = useState("");
  const doneToday = s.habits.filter((h) => h.week[day]).length;
  function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const icons: Habit["icon"][] = ["droplet", "book", "run", "leaf", "pen", "moon"];
    const tones: Habit["tone"][] = ["sky", "violet", "green", "pink", "sun", "coral"];
    update((st) => ({
      ...st,
      habits: [
        ...st.habits,
        {
          id: uid(),
          name: name.trim(),
          icon: icons[st.habits.length % icons.length],
          tone: tones[st.habits.length % tones.length],
          goal: "Daily",
          week: [false, false, false, false, false, false, false],
          streak: 0,
        },
      ],
    }));
    setName("");
  }
  return (
    <Panel>
      <PanelHead
        icon={Flame}
        tone="coral"
        title="Habits"
        sub={`${doneToday} of ${s.habits.length} done today · tap a habit to tick it`}
        right={<span className="text-[13px] font-semibold text-[var(--dl-ink)] tabular-nums">{doneToday}/{s.habits.length}</span>}
      />
      <form onSubmit={addHabit} className="mb-3 flex gap-2">
        <input className="dl-input h-9 flex-1" placeholder="Add a habit (e.g. Water, Read, Walk)…" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="dl-btn dl-btn-primary dl-btn-sm h-9 px-3.5" type="submit">Add</button>
      </form>
      <motion.div variants={stagger.parent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${half ? "" : "lg:grid-cols-3"}`}>
        {s.habits.map((h) => {
          const Icon = HABIT_ICON[h.icon];
          const done = h.week[day];
          const t = TONE[h.tone];
          const ink = t.ink === TONE.ink.ink ? "var(--dl-slate)" : t.ink;
          return (
            <motion.button
              key={h.id}
              variants={stagger.child}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={(e) => {
                if (!done) burst(e.clientX, e.clientY, { word: h.streak + 1 > 2 ? `${h.streak + 1}-day streak!` : cheer() });
                toggleHabit(h, day);
              }}
              aria-pressed={done}
              aria-label={`${h.name}: ${done ? "done today" : "not done yet"}`}
              className="flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors"
              style={{ borderColor: done ? `color-mix(in srgb, ${ink} 33%, transparent)` : "var(--dl-line)", background: done ? t.soft : "var(--dl-surface)" }}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] transition-colors" style={{ background: done ? ink : t.soft, color: done ? "var(--dl-on-tone)" : ink }}>
                {done ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-5 w-5" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[14.5px] font-semibold text-[var(--dl-ink)]">{h.name}</span>
                  <span className="shrink-0 text-[11.5px] font-semibold" style={{ color: h.streak ? ink : "var(--dl-ink-3)" }}>
                    {h.streak ? `🔥 ${h.streak}d` : "New"}
                  </span>
                </span>
                <span className="block truncate text-[12px] text-[var(--dl-ink-3)]">{h.goal}</span>
                <span className="mt-2 flex gap-1" aria-hidden>
                  {h.week.map((v, i) => (
                    <span key={i} className="flex h-4 flex-1 items-center justify-center rounded-[5px] text-[8.5px] font-bold" style={{ background: v ? ink : "var(--dl-track)", color: v ? "var(--dl-on-tone)" : "var(--dl-ink-3)", outline: i === day ? `1.5px solid ${ink}` : undefined, outlineOffset: 1 }}>
                      {WEEK[i]}
                    </span>
                  ))}
                </span>
              </span>
            </motion.button>
          );
        })}
      </motion.div>
    </Panel>
  );
}

// ── Tasks: the top three, then the rest ──────────────────────────────────

function patchTask(id: string, fn: (t: Task) => Task) {
  update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? fn(x) : x)) }));
}

function TaskRow({ t, rank }: { t: Task; rank?: number }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("");
  const ink = TONE[t.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[t.tone].ink;
  const steps = t.steps ?? [];
  const extra = steps.length > 0 || !!t.notes;
  return (
    <div className="py-1">
      <div className="group flex min-h-[50px] items-center gap-3">
        <button
          className="dl-check"
          data-on={t.done}
          onClick={(e) => {
            if (!t.done) {
              const r = e.currentTarget.getBoundingClientRect();
              burst(r.left + r.width / 2, r.top + r.height / 2, { word: cheer() });
            }
            patchTask(t.id, (x) => ({ ...x, done: !x.done }));
          }}
          aria-label={t.done ? "Mark not done" : "Mark done"}
        >
          {t.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
        </button>
        <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${t.title}: ${open ? "hide" : "show"} details`}>
          <p className={`truncate text-[14px] leading-snug font-medium ${t.done ? "text-[var(--dl-ink-3)] line-through" : "text-[var(--dl-ink)]"}`}>
            {rank !== undefined && <span className="mr-1.5 text-[12px] font-semibold text-[var(--dl-ink-3)] tabular-nums">{rank}.</span>}
            {t.title}
          </p>
          <p className="mt-0.5 flex items-center gap-2 text-[12px] text-[var(--dl-ink-3)]">
            {t.tag && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: ink }} />
                {t.tag}
              </span>
            )}
            {t.mins ? <span>{durLabel(t.mins)}</span> : null}
            {steps.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <ListChecks className="h-3 w-3" /> {steps.filter((x) => x.done).length}/{steps.length}
              </span>
            )}
            {t.notes && !steps.length && <span>· note</span>}
          </p>
        </button>
        <div className="flex shrink-0 items-center">
          <button
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:bg-[var(--dl-surface-2)] sm:h-8 sm:w-8 ${t.top ? "opacity-100" : "opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"}`}
            onClick={() => patchTask(t.id, (x) => ({ ...x, top: !x.top }))}
            aria-label={t.top ? "Remove from top three" : "Make a top three"}
            title={t.top ? "Remove from top three" : "Make it a top three"}
          >
            <Star className="h-4 w-4" fill={t.top ? "#ffc53d" : "none"} color={t.top ? "#d48a00" : "var(--dl-ink-3)"} />
          </button>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dl-ink-3)] opacity-60 transition-opacity hover:bg-[var(--dl-coral-soft)] hover:text-[var(--dl-coral)] focus:opacity-100 sm:h-8 sm:w-8 sm:opacity-0 sm:group-hover:opacity-100"
            onClick={() => update((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== t.id) }))}
            aria-label="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface-2)] sm:h-8 sm:w-8"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Collapse task" : "Expand task"}
            style={{ color: extra && !open ? "var(--dl-ink-2)" : undefined }}
          >
            <ChevronDown className="h-4 w-4 transition-transform duration-300" style={{ transform: open ? "rotate(180deg)" : undefined }} />
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="mb-2 ml-9 rounded-2xl bg-[var(--dl-surface-2)] p-3">
              <textarea
                className="dl-input min-h-[64px] w-full resize-none bg-white py-2 text-[13px]"
                placeholder="Add a note…"
                value={t.notes ?? ""}
                onChange={(e) => patchTask(t.id, (x) => ({ ...x, notes: e.target.value }))}
                aria-label="Task note"
              />
              {steps.map((st) => (
                <div key={st.id} className="group/step mt-1.5 flex items-center gap-2.5 px-1">
                  <button className="dl-check !h-[18px] !w-[18px]" data-on={st.done} aria-label={st.done ? "Mark step not done" : "Mark step done"} onClick={() => patchTask(t.id, (x) => ({ ...x, steps: x.steps?.map((y) => (y.id === st.id ? { ...y, done: !y.done } : y)) }))}>
                    {st.done && <Check className="h-3 w-3" strokeWidth={3} />}
                  </button>
                  <span className={`flex-1 text-[13px] ${st.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{st.text}</span>
                  <button aria-label="Remove step" className="opacity-0 group-hover/step:opacity-100 focus:opacity-100" onClick={() => patchTask(t.id, (x) => ({ ...x, steps: x.steps?.filter((y) => y.id !== st.id) }))}>
                    <X className="h-3.5 w-3.5 text-[var(--dl-ink-3)]" />
                  </button>
                </div>
              ))}
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!step.trim()) return;
                  patchTask(t.id, (x) => ({ ...x, steps: [...(x.steps ?? []), { id: uid(), text: step.trim(), done: false }] }));
                  setStep("");
                }}
              >
                <input className="dl-input h-10 min-w-0 flex-1 bg-white text-[13px] sm:h-8" placeholder="Add a step…" value={step} onChange={(e) => setStep(e.target.value)} aria-label="New step" />
                <button className="dl-btn dl-btn-ghost h-10 bg-white px-3 text-[12.5px] sm:h-8" disabled={!step.trim()}>
                  Add
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TasksCard({ s }: { s: DayState }) {
  const [text, setText] = useState("");
  const top = s.tasks.filter((t) => t.top);
  const rest = s.tasks.filter((t) => !t.top).sort((a, b) => Number(a.done) - Number(b.done));
  const done = s.tasks.filter((t) => t.done).length;
  const minsLeft = s.tasks.filter((t) => !t.done).reduce((n, t) => n + (t.mins ?? 0), 0);
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    update((st) => ({ ...st, tasks: [...st.tasks, { id: uid(), title: text.trim(), done: false, top: false, tag: "Inbox", tone: "violet" }] }));
    setText("");
  };
  const list = (items: Task[], ranked: boolean) => (
    <div className="divide-y divide-[var(--dl-line)]">
      <AnimatePresence initial={false}>
        {items.map((t, i) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
            <TaskRow t={t} rank={ranked ? i + 1 : undefined} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
  return (
    <Panel>
      <PanelHead
        icon={ListChecks}
        tone="violet"
        title="Today's list"
        sub={`${done} of ${s.tasks.length} done${minsLeft ? ` · about ${durLabel(minsLeft)} of work left` : ""}`}
        right={<span className="text-[13px] font-semibold text-[var(--dl-ink)] tabular-nums">{Math.round((done / Math.max(1, s.tasks.length)) * 100)}%</span>}
      />
      <Meter pct={done / Math.max(1, s.tasks.length)} tone="violet" className="mb-5" />

      <form onSubmit={add} className="mb-4 flex gap-2">
        <input className="dl-input h-10 min-w-0 flex-1" placeholder="Add a task and press Enter…" value={text} onChange={(e) => setText(e.target.value)} aria-label="New task" />
        <button type="submit" className="dl-btn dl-btn-ghost h-10 px-4" disabled={!text.trim()}>
          Add
        </button>
      </form>

      <Eyebrow right={<span className="text-[11.5px] text-[var(--dl-ink-3)]">★ star to promote</span>}>Top three</Eyebrow>
      {top.length ? list(top, true) : <p className="py-3 text-[13px] text-[var(--dl-ink-3)]">Star up to three tasks to make them today&apos;s focus.</p>}

      <Eyebrow className="mt-5">Later today</Eyebrow>
      {list(rest, false)}
    </Panel>
  );
}

// ── Mood ─────────────────────────────────────────────────────────────────

const MOOD_WORDS = ["Rough", "Low", "Okay", "Good", "Great"];
const MOOD_TINT = ["#e5486a", "#ff8a65", "#ffc53d", "#1d8fe1", "#0e9f6e"];
const MOOD_REPLY = [
  "Rough days happen. Keep the list to one thing.",
  "Low is okay. A short walk, then the easiest task.",
  "Steady wins. Protect your focus block.",
  "Good energy. Start with the hardest of your three.",
  "Love that. Ride it, and save some for yoga.",
];

export function MoodCard({ s }: { s: DayState }) {
  const value = s.mood ?? undefined;
  return (
    <Panel>
      <PanelHead icon={Smile} tone="pink" title="How are you today?" sub={value ? MOOD_REPLY[value - 1] : "One tap. It shapes the tip you get back."} right={<a href="#journal" className="dl-chip dl-chip-grey">Journal ↗</a>} />
      <div className="grid grid-cols-5 gap-1 rounded-2xl bg-[var(--dl-surface-2)] p-1" role="radiogroup" aria-label="How are you today?">
        {MOOD_WORDS.map((w, i) => {
          const on = value === i + 1;
          return (
            <motion.button
              key={w}
              role="radio"
              aria-checked={on}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                if (i >= 3) burst(r.left + r.width / 2, r.top, { count: i === 4 ? 18 : 10 });
                update((st) => ({ ...st, mood: i + 1 }));
              }}
              whileTap={{ scale: 0.94 }}
              className="relative flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11.5px] font-medium"
              style={{ color: on ? "var(--dl-ink)" : "var(--dl-ink-3)" }}
            >
              {on && <motion.span layoutId="dl-mood-pill" className="absolute inset-0 rounded-xl bg-white shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <span className="relative flex items-end gap-[2px]" aria-hidden>
                {[0, 1, 2, 3, 4].map((k) => (
                  <span key={k} className="w-[3px] rounded-full" style={{ height: 3 + k * 1.6, background: k <= i ? MOOD_TINT[i] : "var(--dl-line-2)" }} />
                ))}
              </span>
              <span className="relative">{w}</span>
            </motion.button>
          );
        })}
      </div>
      <MoodWeek today={value} />
    </Panel>
  );
}

/** The last seven days of mood, read from the Journal. */
function MoodWeek({ today }: { today?: number }) {
  const j = journalStore.use();
  if (!j) return null;
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - 6 + i);
    const m = i === 6 ? today : j.days[iso(d)]?.mood;
    return { d, m };
  });
  return (
    <div className="mt-auto pt-5">
      <Eyebrow>Last seven days</Eyebrow>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map(({ d, m }, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="relative flex h-[76px] w-full items-end overflow-hidden rounded-xl bg-[var(--dl-surface-2)]">
              <motion.span
                className="w-full rounded-xl"
                style={{ background: m ? MOOD_TINT[m - 1] : "transparent" }}
                initial={{ height: 0 }}
                whileInView={{ height: `${m ? (m / 5) * 100 : 0}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className={`text-[10px] font-semibold sm:text-[11px] ${i === 6 ? "text-[var(--dl-primary)]" : "text-[var(--dl-ink-3)]"}`}>{i === 6 ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── This week: focus hours per day ───────────────────────────────────────

export function WeekCard({ s, day, date }: { s: DayState; day: number; date: Date }) {
  const [hover, setHover] = useState<number | null>(null);
  // Past days are demo history; today is live.
  const hours = [3.5, 4.2, 2.1, 5.0, 3.0, 1.5, 0.5].map((v, i) => (i === day ? (s.focus.done * s.focus.length) / 60 : i < day ? v : 0));
  const max = 6;
  const monday = new Date(date);
  monday.setDate(date.getDate() - day);
  const total = hours.reduce((a, b) => a + b, 0);
  const avg = total / Math.max(1, day + 1);
  return (
    <Panel className="flex-1">
      <PanelHead
        icon={CalendarRange}
        tone="sky"
        title="This week"
        sub={hover != null ? `${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][hover]} · ${hours[hover].toFixed(1)}h of focus` : `${total.toFixed(1)}h of focus · ${avg.toFixed(1)}h a day`}
      />
      <div className="relative grid min-h-[150px] flex-1 grid-cols-7 gap-1 sm:gap-2" onMouseLeave={() => setHover(null)}>
        <span className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--dl-line-2)]" style={{ bottom: `calc(${(avg / max) * 100}% * (1 - 46 / 150) + 46px)` }} />
        {hours.map((v, i) => {
          const d = new Date(monday);
          d.setDate(monday.getDate() + i);
          const today = i === day;
          return (
            <div key={i} className="flex h-full flex-col items-center gap-1.5" onMouseEnter={() => setHover(i)}>
              <div className="relative flex w-full flex-1 items-end justify-center rounded-xl bg-[var(--dl-surface-2)]">
                <motion.span
                  initial={{ height: 0 }}
                  whileInView={{ height: `${Math.max(3, (v / max) * 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full rounded-xl"
                  style={{ background: today ? "#3451e8" : i < day ? (hover === i ? "#1d8fe1" : "#8cc8f5") : "var(--dl-line)" }}
                />
              </div>
              <span className={`text-[10px] font-semibold sm:text-[11px] ${today ? "text-[var(--dl-primary)]" : "text-[var(--dl-ink-3)]"}`}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</span>
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11.5px] font-semibold ${today ? "bg-[var(--dl-primary)] text-white" : "text-[var(--dl-ink-2)]"}`}>{d.getDate()}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
