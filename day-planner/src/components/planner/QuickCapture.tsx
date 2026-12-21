"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, CheckSquare, HeartPulse, NotebookPen, Repeat, Smile, Sparkles, Target, Wallet, X, type LucideIcon } from "lucide-react";
import { TONE } from "./store";
import { burst } from "./motion";
import { EXAMPLES, route, type CaptureType } from "./capture";

/** Open from anywhere: quickCapture.open() or quickCapture.open("Coffee $4") */
let state = { open: false, text: "" };
const subs = new Set<() => void>();
const set = (s: typeof state) => {
  state = s;
  subs.forEach((f) => f());
};
export const quickCapture = {
  open: (text = "") => set({ open: true, text }),
  close: () => set({ open: false, text: "" }),
};

const TYPES: { id: CaptureType; label: string; Icon: LucideIcon }[] = [
  { id: "auto", label: "Auto", Icon: Sparkles },
  { id: "task", label: "Task", Icon: CheckSquare },
  { id: "event", label: "Event", Icon: CalendarDays },
  { id: "habit", label: "Habit", Icon: Repeat },
  { id: "expense", label: "Expense", Icon: Wallet },
  { id: "note", label: "Note", Icon: NotebookPen },
  { id: "health", label: "Health", Icon: HeartPulse },
  { id: "reading", label: "Reading", Icon: BookOpen },
  { id: "goal", label: "Goal", Icon: Target },
  { id: "mood", label: "Mood", Icon: Smile },
];
const ICON: Record<string, LucideIcon> = Object.fromEntries(TYPES.map((t) => [t.id, t.Icon]));
const ink = (t: keyof typeof TONE) => (TONE[t].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[t].ink);

export default function QuickCapture() {
  const s = useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
    () => state,
  );
  const [text, setText] = useState("");
  const [type, setType] = useState<CaptureType>("auto");
  const [done, setDone] = useState<{ id: number; msg: string; page: string }[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!s.open) return;
    setText(s.text);
    setType("auto");
    setDone([]);
    setTimeout(() => input.current?.focus(), 60);
  }, [s.open, s.text]);

  // N or Q anywhere (outside a text field) opens it; Esc closes
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.closest("input, textarea, [contenteditable=true], select");
      if (e.key === "Escape" && state.open) quickCapture.close();
      else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key === "n" || e.key === "q") && !state.open) {
        e.preventDefault();
        quickCapture.open();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const plan = route(text, type);
  const Icon = plan ? ICON[plan.type] ?? Sparkles : Sparkles;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    const msg = plan.commit();
    const r = input.current?.getBoundingClientRect();
    if (r) burst(r.right - 40, r.top + r.height / 2, { count: 10 });
    setDone((d) => [{ id: Date.now(), msg, page: plan.page }, ...d].slice(0, 3));
    setText("");
    input.current?.focus();
  };

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {s.open && (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center bg-[#0e1530]/40 px-3 pt-[9vh] backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => quickCapture.close()}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick add"
            className="w-full max-w-[620px] overflow-hidden rounded-[26px] bg-white shadow-2xl"
            initial={{ y: 18, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 10, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* head */}
            <div className="flex items-center gap-3 px-5 pt-5 sm:px-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-[13px] text-white" style={{ background: "var(--dl-ai)" }}>
                <Sparkles className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="dl-display text-[24px] leading-none">Quick add</p>
                <p className="mt-1 text-[13px] text-[var(--dl-ink-2)]">Capture anything from anywhere. It lands on the right page.</p>
              </div>
              <button aria-label="Close" onClick={() => quickCapture.close()} className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface-2)]">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* type chips */}
            <div className="dl-hscroll mt-4 flex gap-1.5 overflow-x-auto px-5 pb-1 sm:flex-wrap sm:px-6">
              {TYPES.map((t) => {
                const on = type === t.id;
                return (
                  <button key={t.id} onClick={() => (setType(t.id), input.current?.focus())} aria-pressed={on} className="relative flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition-colors" style={{ borderColor: on ? "transparent" : "var(--dl-line)", color: on ? "var(--dl-primary)" : "var(--dl-ink-2)" }}>
                    {on && <motion.span layoutId="dl-qc-type" className="absolute inset-0 rounded-full" style={{ background: "var(--dl-primary-soft)" }} transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                    <t.Icon className="relative h-3.5 w-3.5" />
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* input */}
            <form onSubmit={submit} className="px-5 pt-3 sm:px-6">
              <div className="flex items-center gap-2 rounded-[16px] border-2 bg-white px-3 transition-colors focus-within:border-[var(--dl-primary)]" style={{ borderColor: "var(--dl-line)" }}>
                <input
                  ref={input}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={type === "auto" ? "Try “Call mum tomorrow at 6” or “Coffee $4.50”" : `New ${TYPES.find((t) => t.id === type)!.label.toLowerCase()}…`}
                  className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[var(--dl-ink-3)]"
                  aria-label="What do you want to add?"
                />
                <button className="dl-btn dl-btn-primary h-9 shrink-0" disabled={!plan}>
                  Add <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* live destination */}
            <div className="px-5 pt-3 sm:px-6">
              <AnimatePresence mode="wait" initial={false}>
                {plan ? (
                  <motion.div key={plan.type + plan.dest} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className="flex items-center gap-3 rounded-[16px] px-3.5 py-3" style={{ background: TONE[plan.tone].soft }}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white" style={{ color: ink(plan.tone) }}>
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-[var(--dl-ink)]">{plan.title}</p>
                      <p className="truncate text-[12.5px]" style={{ color: ink(plan.tone) }}>
                        → {plan.dest}
                        {plan.detail ? <span className="text-[var(--dl-ink-3)]"> · {plan.detail}</span> : null}
                      </p>
                    </div>
                    <span className="hidden text-[11.5px] font-semibold text-[var(--dl-ink-3)] sm:inline">Enter ↵</span>
                  </motion.div>
                ) : (
                  <motion.div key="ex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <p className="mb-2 text-[11.5px] font-semibold tracking-[0.12em] text-[var(--dl-ink-3)] uppercase">Try one</p>
                    <div className="flex flex-wrap gap-1.5">
                      {EXAMPLES.map((x) => (
                        <button key={x} onClick={() => (setText(x), input.current?.focus())} className="dl-chip dl-chip-grey hover:text-[var(--dl-primary)]">
                          {x}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* what was just added */}
            <div className="mt-4 border-t px-5 py-3 sm:px-6" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
              {done.length ? (
                <div className="space-y-1.5">
                  <AnimatePresence initial={false}>
                    {done.map((d) => (
                      <motion.div key={d.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-[13px]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--dl-mint)]" strokeWidth={3} />
                        <span className="min-w-0 flex-1 truncate">{d.msg}</span>
                        <a href={`#${d.page}`} onClick={() => quickCapture.close()} className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-[var(--dl-primary)] hover:underline">
                          Open <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <p className="text-[12px] text-[var(--dl-ink-3)]">
                  <span className="sm:hidden">Pick a type, or just type and the planner picks the page.</span>
                  <span className="hidden sm:inline">Press <kbd className="rounded bg-white px-1.5 font-semibold">N</kbd> on any page to open this · <kbd className="rounded bg-white px-1.5 font-semibold">Esc</kbd> to close</span>
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
