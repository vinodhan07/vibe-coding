"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Flame, Footprints, Moon, Sparkles, Star, Target, Timer, Wallet, X } from "lucide-react";
import { TONE, update as updateDay, useDay } from "./store";
import { CountUp, burst } from "./motion";
import { journalStore, iso, MOOD_COLOR, MOOD_WORDS } from "./data/journal";
import { healthStore } from "./data/health";
import { MONTH_BASE, moneyStore, spentToday, CURRENCY } from "./data/money";
import { goalPct, plansStore } from "./data/plans";
import { reviewStore, weekNo, type Review } from "./data/review";

// open/close from anywhere (⌘K, Plans, Calendar)
let isOpen = false;
const subs = new Set<() => void>();
export const weeklyReview = {
  open() {
    isOpen = true;
    subs.forEach((f) => f());
  },
  close() {
    isOpen = false;
    subs.forEach((f) => f());
  },
};
const useOpen = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => isOpen,
    () => false,
  );

const STEPS = ["Numbers", "Habits", "Highlights", "Goals", "Next week"];
const WORDS = ["Calm", "Bold", "Steady", "Focus", "Play", "Rest", "Brave"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FOCUS_HIST = [3.5, 4.2, 2.1, 5.0, 3.0, 1.5, 0.5];

export default function WeeklyReview() {
  const open = useOpen();
  const day = useDay();
  const journal = journalStore.use() ?? journalStore.get();
  const health = healthStore.use() ?? healthStore.get();
  const money = moneyStore.use() ?? moneyStore.get();
  const plans = plansStore.use() ?? plansStore.get();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [wins, setWins] = useState("");
  const [change, setChange] = useState("");
  const [picks, setPicks] = useState<string[]>([]);
  const [top, setTop] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [word, setWord] = useState("");
  const [done, setDone] = useState(false);

  const now = new Date();
  const dow = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - dow);
  const keys = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return iso(d);
  });

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setDone(false);
    const k = (e: KeyboardEvent) => e.key === "Escape" && weeklyReview.close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const stats = useMemo(() => {
    if (!day) return null;
    const tasksDone = day.tasks.filter((t) => t.done).length + dow * 3;
    const tasksAll = day.tasks.length + dow * 4;
    const focus = FOCUS_HIST.slice(0, dow).reduce((a, b) => a + b, 0) + (day.focus.done * day.focus.length) / 60;
    const ticks = day.habits.reduce((n, h) => n + h.week.slice(0, dow + 1).filter(Boolean).length, 0);
    const habitPct = Math.round((ticks / Math.max(1, day.habits.length * (dow + 1))) * 100);
    const steps = health.steps.week.slice(0, dow + 1);
    const stepsAvg = Math.round(steps.reduce((a, b) => a + b, 0) / Math.max(1, steps.length));
    const sleepAvg = health.sleep.nights.reduce((a, b) => a + b, 0) / health.sleep.nights.length;
    const perDay = Object.values(MONTH_BASE).reduce((a, b) => a + b, 0) / 30;
    const spent = Math.round(perDay * dow + spentToday(money));
    const moods = keys.map((k) => journal.days[k]?.mood ?? null);
    const mm = moods.filter((x): x is number => x != null);
    const moodAvg = mm.length ? mm.reduce((a, b) => a + b, 0) / mm.length : 0;
    const grat = keys.flatMap((k) => journal.days[k]?.grat ?? []).filter((l) => l.trim());
    return { tasksDone, tasksAll, focus, habitPct, stepsAvg, sleepAvg, spent, moods, moodAvg, grat: Array.from(new Set(grat)) };
  }, [day, health, money, journal, dow, keys]);

  if (typeof document === "undefined" || !day || !stats) return null;
  const last = reviewStore.get().reviews.at(-1);
  const suggestions = Array.from(new Set([...day.tasks.filter((t) => !t.done).map((t) => t.title), ...plans.goals.flatMap((g) => g.milestones.filter((m) => !m.done).slice(0, 1).map((m) => m.title))])).slice(0, 8);

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };
  const finish = (e: React.MouseEvent) => {
    const r: Review = {
      week: keys[0],
      wins,
      change,
      highlights: picks,
      top,
      word: word || "Steady",
      stats: { tasks: `${stats.tasksDone}/${stats.tasksAll}`, focus: Math.round(stats.focus * 10) / 10, habits: stats.habitPct, mood: Math.round(stats.moodAvg * 10) / 10 },
    };
    reviewStore.update((s) => ({ reviews: [...s.reviews.filter((x) => x.week !== r.week), r] }));
    // next week's three become today's starred tasks if they're tasks
    updateDay((s) => ({ ...s, tasks: s.tasks.map((t) => ({ ...t, top: top.includes(t.title) ? true : t.top })) }));
    burst(e.clientX, e.clientY, { count: 30, word: "Week reviewed!" });
    setDone(true);
  };

  const body = [
    // 1 numbers
    <div key="n" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {[
        { icon: Check, tone: "violet" as const, k: "Tasks done", v: <><CountUp value={stats.tasksDone} />/{stats.tasksAll}</>, sub: `${Math.round((stats.tasksDone / stats.tasksAll) * 100)}% of the list` },
        { icon: Timer, tone: "green" as const, k: "Focus", v: <><CountUp value={stats.focus} decimals={1} />h</>, sub: last ? `${stats.focus >= last.stats.focus ? "▲" : "▼"} vs ${last.stats.focus}h last week` : "deep work" },
        { icon: Flame, tone: "coral" as const, k: "Habits kept", v: <><CountUp value={stats.habitPct} />%</>, sub: last ? `${stats.habitPct >= last.stats.habits ? "▲" : "▼"} vs ${last.stats.habits}% last week` : "of ticks" },
        { icon: Footprints, tone: "sky" as const, k: "Steps a day", v: <CountUp value={stats.stepsAvg} />, sub: `goal ${health.steps.goal.toLocaleString()}` },
        { icon: Moon, tone: "ink" as const, k: "Sleep", v: <><CountUp value={stats.sleepAvg} decimals={1} />h</>, sub: "average a night" },
        { icon: Wallet, tone: "sun" as const, k: "Spent", v: <>{CURRENCY}<CountUp value={stats.spent} /></>, sub: "this week so far" },
      ].map((x, i) => (
        <motion.div key={x.k} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }} className="rounded-2xl border p-4" style={{ borderColor: "var(--dl-line)" }}>
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px]" style={{ background: TONE[x.tone].soft, color: TONE[x.tone].ink }}>
            <x.icon className="h-4 w-4" />
          </span>
          <p className="mt-3 text-[12px] font-semibold text-[var(--dl-ink-3)]">{x.k}</p>
          <p className="dl-display text-[30px] leading-none tabular-nums">{x.v}</p>
          <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">{x.sub}</p>
        </motion.div>
      ))}
    </div>,

    // 2 habits
    <div key="h" className="divide-y divide-[var(--dl-line)]">
      {[...day.habits]
        .sort((a, b) => b.week.filter(Boolean).length - a.week.filter(Boolean).length)
        .map((h, i) => {
          const n = h.week.slice(0, dow + 1).filter(Boolean).length;
          const c = TONE[h.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[h.tone].ink;
          return (
            <motion.div key={h.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }} className="flex items-center gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[14.5px] font-semibold">
                  {h.name}
                  {i === 0 && <span className="dl-chip h-5 px-2 text-[10.5px]" style={{ background: "var(--dl-soft-sun)", color: "var(--dl-amber)" }}>Best</span>}
                  {i === day.habits.length - 1 && <span className="dl-chip dl-chip-grey h-5 px-2 text-[10.5px]">Needs love</span>}
                </span>
                <span className="block text-[12px] text-[var(--dl-ink-3)]">
                  {n} of {dow + 1} days · {h.streak ? `${h.streak}-day streak` : "no streak"}
                </span>
              </span>
              <span className="flex gap-1">
                {h.week.map((v, j) => (
                  <motion.span key={j} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15 + i * 0.05 + j * 0.03 }} className="flex h-6 w-6 items-center justify-center rounded-[7px] text-[9.5px] font-bold" style={{ background: v ? c : j > dow ? "var(--dl-surface-2)" : "var(--dl-track)", color: v ? "var(--dl-on-tone)" : "var(--dl-ink-3)" }}>
                    {DAYS[j][0]}
                  </motion.span>
                ))}
              </span>
            </motion.div>
          );
        })}
    </div>,

    // 3 highlights
    <div key="w" className="space-y-5">
      <div>
        <p className="dl-eyebrow">Mood this week</p>
        <div className="mt-2 grid grid-cols-7 items-end gap-2">
          {stats.moods.map((m, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="flex h-[72px] w-full items-end rounded-xl bg-[var(--dl-surface-2)]">
                <motion.span className="w-full rounded-xl" style={{ background: m ? MOOD_COLOR[m - 1] : "transparent" }} initial={{ height: 0 }} animate={{ height: m ? `${(m / 5) * 100}%` : 0 }} transition={{ delay: 0.1 + i * 0.05, duration: 0.6 }} title={m ? MOOD_WORDS[m - 1] : "No entry"} />
              </div>
              <span className="text-[11px] font-semibold text-[var(--dl-ink-3)]">{DAYS[i]}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <p className="dl-eyebrow">Pick your highlights · from your gratitude lines</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {stats.grat.slice(0, 10).map((g) => {
            const on = picks.includes(g);
            return (
              <motion.button key={g} whileTap={{ scale: 0.95 }} aria-pressed={on} onClick={() => setPicks(on ? picks.filter((x) => x !== g) : [...picks, g])} className="flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-colors" style={{ borderColor: on ? "transparent" : "var(--dl-line)", background: on ? "var(--dl-soft-sun)" : "var(--dl-surface)", color: on ? "var(--dl-amber)" : "var(--dl-ink-2)" }}>
                {on && <Star className="h-3 w-3" fill="#ffc53d" color="#d48a00" />}
                {g}
              </motion.button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="dl-eyebrow">What went well?</span>
          <textarea className="dl-input mt-1.5 min-h-[84px] w-full resize-none py-2.5" placeholder="Wins, big or small…" value={wins} onChange={(e) => setWins(e.target.value)} />
        </label>
        <label>
          <span className="dl-eyebrow">What will you change?</span>
          <textarea className="dl-input mt-1.5 min-h-[84px] w-full resize-none py-2.5" placeholder={last?.change ? `Last week: “${last.change}”` : "One thing to try next week…"} value={change} onChange={(e) => setChange(e.target.value)} />
        </label>
      </div>
    </div>,

    // 4 goals
    <div key="g" className="divide-y divide-[var(--dl-line)]">
      {plans.goals.map((g, i) => {
        const next = g.milestones.find((m) => !m.done);
        const c = TONE[g.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[g.tone].ink;
        return (
          <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }} className="flex flex-wrap items-center gap-3 py-3.5">
            <span className="dl-display w-12 text-[22px] tabular-nums" style={{ color: c }}>{Math.round(goalPct(g) * 100)}%</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px] font-semibold">{g.name}</span>
              <span className="block truncate text-[12px] text-[var(--dl-ink-3)]">{next ? `Next: ${next.title}` : "Summit reached"}</span>
            </span>
            {next && (
              <button
                className="dl-btn dl-btn-ghost h-8 px-3 text-[12px]"
                onClick={(e) => {
                  burst(e.clientX, e.clientY, { count: 12 });
                  plansStore.update((st) => ({ ...st, goals: st.goals.map((x) => (x.id === g.id ? { ...x, milestones: x.milestones.map((m) => (m.id === next.id ? { ...m, done: true } : m)) } : x)) }));
                }}
              >
                <Check className="h-3.5 w-3.5" /> Done it
              </button>
            )}
            {next && (
              <button
                className="dl-btn dl-btn-ghost h-8 px-3 text-[12px]"
                disabled={top.includes(next.title) || top.length >= 3}
                onClick={() => setTop([...top, next.title])}
              >
                <Target className="h-3.5 w-3.5" /> Next week
              </button>
            )}
          </motion.div>
        );
      })}
    </div>,

    // 5 next week
    <div key="x" className="space-y-5">
      <div>
        <div className="flex items-center justify-between">
          <p className="dl-eyebrow">Next week's three</p>
          <span className="text-[12px] font-semibold text-[var(--dl-ink-3)]">{top.length}/3</span>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex min-h-[64px] items-center gap-2 rounded-2xl border border-dashed p-3" style={{ borderColor: top[i] ? "transparent" : "var(--dl-line-2)", background: top[i] ? "var(--dl-primary-soft)" : "var(--dl-surface)" }}>
              <span className="dl-display text-[22px] text-[var(--dl-primary)]">{i + 1}</span>
              {top[i] ? (
                <>
                  <span className="min-w-0 flex-1 text-[13px] leading-snug font-semibold">{top[i]}</span>
                  <button aria-label="Remove" onClick={() => setTop(top.filter((_, j) => j !== i))}>
                    <X className="h-3.5 w-3.5 text-[var(--dl-ink-3)]" />
                  </button>
                </>
              ) : (
                <span className="text-[12.5px] text-[var(--dl-ink-3)]">Pick below</span>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {suggestions.map((t) => (
            <button key={t} disabled={top.includes(t) || top.length >= 3} onClick={() => setTop([...top, t])} className="h-8 rounded-full border px-3 text-[12.5px] font-medium text-[var(--dl-ink-2)] transition-colors hover:border-[var(--dl-primary)] disabled:opacity-40" style={{ borderColor: "var(--dl-line)" }}>
              + {t}
            </button>
          ))}
        </div>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim() && top.length < 3) setTop([...top, custom.trim()]);
            setCustom("");
          }}
        >
          <input className="dl-input h-9 min-w-0 flex-1" placeholder="Or write your own…" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <button className="dl-btn dl-btn-ghost h-9 px-3" disabled={!custom.trim() || top.length >= 3}>
            Add
          </button>
        </form>
      </div>
      <div>
        <p className="dl-eyebrow">A word for the week</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {WORDS.map((w) => (
            <button key={w} aria-pressed={word === w} onClick={() => setWord(w)} className="relative h-9 rounded-full border px-4 text-[13px] font-semibold" style={{ borderColor: word === w ? "transparent" : "var(--dl-line)", color: word === w ? "#fff" : "var(--dl-ink-2)" }}>
              {word === w && <motion.span layoutId="dl-word" className="absolute inset-0 rounded-full bg-[var(--dl-solid)]" />}
              <span className="relative">{w}</span>
            </button>
          ))}
        </div>
      </div>
    </div>,
  ];

  const titles = [
    { t: "Your week in numbers", s: `Week ${weekNo(now)} · Monday ${monday.getDate()} to today` },
    { t: "Habits", s: "What stuck, and what slipped" },
    { t: "Highlights", s: "The good bits, and one thing to change" },
    { t: "Goals", s: "Tick what moved; send next steps to next week" },
    { t: "Plan next week", s: "Three things that matter, and a word to carry" },
  ];

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[66] flex items-center justify-center bg-[#0e1530]/55 p-2 backdrop-blur-sm sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => weeklyReview.close()}>
          <motion.div
            role="dialog"
            aria-label="Weekly review"
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-full w-full max-w-[760px] flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
          >
            {/* top band */}
            <div className="relative shrink-0 overflow-hidden px-6 pt-5 pb-5 text-white sm:px-8" style={{ background: "linear-gradient(120deg, #3451e8, #7c5cff 55%, #e0559b)" }}>
              <span className="pointer-events-none absolute -right-10 -bottom-16 h-48 w-48 rounded-full bg-white/10" />
              <button onClick={() => weeklyReview.close()} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30">
                <X className="h-4 w-4" />
              </button>
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Weekly review · {done ? "done" : `step ${step + 1} of ${STEPS.length}`}
              </p>
              <h2 className="dl-display mt-1 text-[32px] leading-tight sm:text-[38px]">{done ? `Week ${weekNo(now)}, wrapped.` : titles[step].t}</h2>
              <p className="text-[13.5px] text-white/85">{done ? "Saved. Your three are starred on Today." : titles[step].s}</p>
              {!done && (
                <div className="mt-4 flex gap-1.5">
                  {STEPS.map((s, i) => (
                    <button key={s} onClick={() => go(i)} className="group flex-1 text-left" aria-label={`Go to ${s}`}>
                      <span className="block h-1.5 overflow-hidden rounded-full bg-white/25">
                        <motion.span className="block h-full rounded-full bg-[#fff]" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
                      </span>
                      <span className="mt-1 hidden text-[11px] font-semibold text-white/80 group-hover:text-white sm:block">{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="dl-scroll min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={done ? "done" : step} initial={{ opacity: 0, x: dir * 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -30 }} transition={{ duration: 0.25 }}>
                  {done ? <Wrapped word={word || "Steady"} top={top} picks={picks} stats={stats} /> : body[step]}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between gap-2 border-t px-6 py-4 sm:px-8" style={{ borderColor: "var(--dl-line)" }}>
              {done ? (
                <>
                  <span className="text-[12.5px] text-[var(--dl-ink-3)]">See past reviews on the Plans page.</span>
                  <button className="dl-btn dl-btn-primary" onClick={() => weeklyReview.close()}>
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button className="dl-btn dl-btn-ghost" disabled={step === 0} onClick={() => go(step - 1)}>
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  {step < STEPS.length - 1 ? (
                    <button className="dl-btn dl-btn-primary" onClick={() => go(step + 1)}>
                      Next <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button className="dl-btn dl-btn-primary" style={{ background: "#0e9f6e" }} onClick={finish}>
                      <Check className="h-4 w-4" /> Finish review
                    </button>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Wrapped({ word, top, picks, stats }: { word: string; top: string[]; picks: string[]; stats: { tasksDone: number; tasksAll: number; focus: number; habitPct: number; moodAvg: number } }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
      <motion.div initial={{ rotate: -6, scale: 0.8, opacity: 0 }} animate={{ rotate: -2, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="flex aspect-square flex-col items-center justify-center rounded-[24px] text-white shadow-lg" style={{ background: "linear-gradient(150deg, #7c5cff, #3451e8)" }}>
        <span className="text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">Next week is</span>
        <span className="dl-display text-[44px] leading-none">{word}</span>
      </motion.div>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Tasks", `${stats.tasksDone}/${stats.tasksAll}`],
            ["Focus", `${stats.focus.toFixed(1)}h`],
            ["Mood", stats.moodAvg ? MOOD_WORDS[Math.round(stats.moodAvg) - 1] : "—"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[var(--dl-surface-2)] p-3">
              <p className="text-[11.5px] font-semibold text-[var(--dl-ink-3)]">{k}</p>
              <p className="dl-display text-[22px] leading-tight">{v}</p>
            </div>
          ))}
        </div>
        {top.length > 0 && (
          <div>
            <p className="dl-eyebrow">Your three</p>
            {top.map((t, i) => (
              <p key={t} className="mt-1.5 text-[14px] font-medium">
                <span className="mr-2 text-[var(--dl-ink-3)]">{i + 1}.</span>
                {t}
              </p>
            ))}
          </div>
        )}
        {picks.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {picks.map((p) => (
              <span key={p} className="dl-chip" style={{ background: "var(--dl-soft-sun)", color: "var(--dl-amber)" }}>
                ★ {p}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
