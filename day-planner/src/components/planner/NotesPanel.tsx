"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Clock3, NotebookPen, PanelRightClose, X } from "lucide-react";
import { TONE, fmt, uid, update, type DayState } from "./store";
import { burst } from "./motion";
import { healthStore, healthSummary } from "./data/health";
import { calendarStore, iso, KIND_TONE } from "./data/calendar";
import { goalPct, plansStore } from "./data/plans";

/** Four small rings: how today is going, from every page's data. */
function SoFar({ s }: { s: DayState }) {
  const hs = healthStore.use();
  const h = healthSummary(hs ?? healthStore.get());
  const day = (new Date().getDay() + 6) % 7;
  const rings = [
    { k: "Water", v: h.glasses / h.glassGoal, label: `${h.glasses}/${h.glassGoal}`, c: "#1d8fe1" },
    { k: "Steps", v: h.steps / h.stepGoal, label: `${(h.steps / 1000).toFixed(1)}k`, c: "#0e9f6e" },
    { k: "Focus", v: s.focus.done / s.focus.goal, label: `${s.focus.done}/${s.focus.goal}`, c: "#7c5cff" },
    { k: "Habits", v: s.habits.filter((x) => x.week[day]).length / Math.max(1, s.habits.length), label: `${s.habits.filter((x) => x.week[day]).length}/${s.habits.length}`, c: "#e5486a" },
  ];
  return (
    <>
      <p className="dl-eyebrow mt-7 mb-2">Today so far</p>
      <div className="grid grid-cols-4 gap-1.5">
        {rings.map((r, i) => {
          const C = 2 * Math.PI * 17;
          return (
            <motion.div key={r.k} whileHover={{ y: -3 }} className="flex flex-col items-center rounded-2xl py-2.5" style={{ background: "var(--dl-surface-2)" }}>
              <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
                <circle cx="22" cy="22" r="17" fill="none" stroke="var(--dl-line)" strokeWidth="5" />
                <motion.circle
                  cx="22" cy="22" r="17" fill="none" stroke={r.c} strokeWidth="5" strokeLinecap="round"
                  strokeDasharray={C}
                  initial={{ strokeDashoffset: C }}
                  animate={{ strokeDashoffset: C * (1 - Math.min(1, r.v)) }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span className="mt-1 text-[11.5px] font-semibold tabular-nums">{r.label}</span>
              <span className="text-[10px] text-[var(--dl-ink-3)]">{r.k}</span>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}

/** The right-hand column: what's next, and a notepad for the day. */
export default function NotesPanel({ s, minutes, onCollapse }: { s: DayState; minutes: number; onCollapse?: () => void }) {
  const [text, setText] = useState("");
  const cal = calendarStore.use();
  const ps = plansStore.use();
  const next = s.blocks.filter((b) => b.end > minutes).sort((a, b) => a.start - b.start).slice(0, 3);
  const tmr = new Date();
  tmr.setDate(tmr.getDate() + 1);
  const tmrKey = iso(tmr);
  const tomorrowItems = (cal?.events ?? [])
    .filter((e) => e.date === tmrKey)
    .sort((a, b) => (a.start ?? 0) - (b.start ?? 0))
    .slice(0, 4)
    .map((e) => ({ at: e.start != null ? fmt(e.start) : "All day", title: e.title, tone: KIND_TONE[e.kind] }));

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    update((st) => ({ ...st, notes: [...st.notes, { id: uid(), text: text.trim(), at: fmt(minutes) }] }));
    setText("");
  }

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center gap-3 border-b px-4 py-3.5" style={{ borderColor: "var(--dl-line)" }}>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: "var(--dl-ai)" }}>
          <NotebookPen className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="dl-display text-[19px] leading-tight">Day notes</p>
          <p className="truncate text-[11.5px] text-[var(--dl-ink-3)]">Up next · thoughts · saved on this device</p>
        </div>
        {onCollapse && (
          <button
            onClick={onCollapse}
            title="Hide notes"
            aria-label="Hide notes"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] transition-all hover:bg-[var(--dl-surface-2)] hover:text-[var(--dl-primary)]"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="dl-scroll flex-1 overflow-y-auto px-4 pt-6 pb-4">
        <h2 className="text-[28px] leading-[1.1]">
          Coming up <span className="italic">next.</span>
        </h2>
        <div className="mt-4 space-y-2">
          {next.map((b, i) => {
            const live = b.start <= minutes;
            const inMin = b.start - minutes;
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="flex items-center gap-3 rounded-2xl p-3"
                style={{ background: i === 0 ? TONE[b.tone].soft : "var(--dl-surface-2)" }}
              >
                <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: TONE[b.tone].bg }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold">{b.title}</p>
                  <p className="text-[12px] text-[var(--dl-ink-3)]">
                    {fmt(b.start)}–{fmt(b.end)}
                    {b.where ? ` · ${b.where}` : ""}
                  </p>
                </div>
                <span className="dl-chip shrink-0" style={{ background: "var(--dl-surface)", color: live ? "var(--dl-coral)" : "var(--dl-ink-2)" }}>
                  <Clock3 className="h-3 w-3" />
                  {live ? "Now" : inMin >= 60 ? `${Math.floor(inMin / 60)}h ${inMin % 60}m` : `${inMin}m`}
                </span>
              </motion.div>
            );
          })}
          {next.length === 0 && <p className="text-[13px] text-[var(--dl-ink-3)]">Nothing left today. Rest well.</p>}
        </div>

        <p className="dl-eyebrow mt-7 mb-2">Notes</p>
        <div className="dl-lined rounded-2xl border px-3 py-1" style={{ borderColor: "var(--dl-line)" }}>
          <AnimatePresence initial={false}>
            {s.notes.map((n) => (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="group flex items-start gap-2 border-b py-2.5 last:border-b-0"
                style={{ borderColor: "var(--dl-line)" }}
              >
                <span className="mt-[1px] shrink-0 text-[11px] font-semibold text-[var(--dl-ink-3)] tabular-nums">{n.at}</span>
                <p className="min-w-0 flex-1 text-[13.5px] leading-snug">{n.text}</p>
                <button
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--dl-coral-soft)] hover:text-[var(--dl-coral)]"
                  onClick={() => update((st) => ({ ...st, notes: st.notes.filter((x) => x.id !== n.id) }))}
                  aria-label="Delete note"
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {s.notes.length === 0 && <p className="py-3 text-[13px] text-[var(--dl-ink-3)]">Empty page. Jot the first thought.</p>}
        </div>

        <SoFar s={s} />

        {ps && ps.goals.length > 0 && (
          <>
            <p className="dl-eyebrow mt-7 mb-2">Plans</p>
            <div className="space-y-2">
              {ps.goals.slice(0, 3).map((g) => {
                const pct = Math.round(goalPct(g) * 100);
                return (
                  <div key={g.id} className="rounded-xl px-2.5 py-2" style={{ background: "var(--dl-surface-2)" }}>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="truncate font-semibold">{g.short || g.name}</span>
                      <span className="font-semibold tabular-nums text-[var(--dl-ink-3)]">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full" style={{ background: "var(--dl-line)" }}>
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: TONE[g.tone].bg }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <p className="dl-eyebrow mt-7 mb-2">Tomorrow</p>
        <div className="space-y-1.5">
          {tomorrowItems.length === 0 ? (
            <p className="px-1 text-[12.5px] text-[var(--dl-ink-3)]">Nothing on tomorrow yet.</p>
          ) : (
            tomorrowItems.map((t, i) => (
              <motion.div
                key={`${t.title}-${i}`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.06 }}
                whileHover={{ x: -3 }}
                className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-[var(--dl-surface-2)]"
              >
                <span className="w-12 shrink-0 text-[11.5px] font-semibold text-[var(--dl-ink-3)] tabular-nums">{t.at}</span>
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: TONE[t.tone].bg }} />
                <span className="min-w-0 flex-1 truncate text-[13px]">{t.title}</span>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <form onSubmit={add} className="p-3">
        <div className="flex items-center gap-2 rounded-full border bg-white py-1 pr-1 pl-4" style={{ borderColor: "var(--dl-line)" }}>
          <input
            className="h-9 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[var(--dl-ink-3)]"
            placeholder="Jot a note…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="New note"
          />
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-opacity disabled:opacity-40"
            style={{ background: "var(--dl-ai)" }}
            disabled={!text.trim()}
            aria-label="Save note"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              if (text.trim()) burst(r.left + r.width / 2, r.top, { count: 8 });
            }}
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
