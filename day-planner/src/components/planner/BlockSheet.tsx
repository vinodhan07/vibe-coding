"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, Clock, MapPin, Minus, Plus, Trash2, X } from "lucide-react";
import { TONE, fmt, uid, update, type Block, type Step, type Tone } from "./store";
import { burst } from "./motion";

const TONES: Tone[] = ["blue", "violet", "coral", "green", "sun", "sky", "pink", "ink"];
const len = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m}m`);

function patch(id: string, fn: (b: Block) => Block) {
  update((s) => ({ ...s, blocks: s.blocks.map((b) => (b.id === id ? fn(b) : b)) }));
}

/** A day block opened up: times, place, notes, a checklist, colour, done. */
export default function BlockSheet({ block, minutes, onClose }: { block: Block | null; minutes: number; onClose: () => void }) {
  const [step, setStep] = useState("");
  useEffect(() => {
    if (!block) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [block, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {block && (
        <motion.div className="fixed inset-0 z-[60] flex justify-end bg-[#0e1530]/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside
            role="dialog"
            aria-label={block.title}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="dl-scroll flex h-full w-full max-w-[440px] flex-col overflow-y-auto bg-white shadow-2xl sm:m-3 sm:h-[calc(100%-24px)] sm:rounded-[28px]"
          >
            {/* header in the block's colour */}
            <div className="relative shrink-0 overflow-hidden px-6 pt-6 pb-5 text-white" style={{ background: TONE[block.tone].bg }}>
              <span className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-white/15" />
              <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30">
                <X className="h-4 w-4" />
              </button>
              <p className="text-[11.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">
                {block.start <= minutes && block.end > minutes ? "Happening now" : block.end <= minutes ? "Earlier today" : `In ${len(block.start - minutes)}`}
              </p>
              <input
                value={block.title}
                onChange={(e) => patch(block.id, (b) => ({ ...b, title: e.target.value }))}
                aria-label="Title"
                className="dl-display mt-1 w-full bg-transparent pr-10 text-[30px] leading-tight text-white outline-none placeholder:text-white/60"
              />
              <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-white/85">
                <Clock className="h-3.5 w-3.5" /> {fmt(block.start)}–{fmt(block.end)} · {len(block.end - block.start)}
              </p>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-6">
              {/* time */}
              <div className="grid grid-cols-2 gap-3">
                {(["start", "end"] as const).map((k) => (
                  <div key={k} className="rounded-2xl border p-3" style={{ borderColor: "var(--dl-line)" }}>
                    <p className="dl-eyebrow">{k === "start" ? "Starts" : "Ends"}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dl-surface-2)] hover:bg-[#e4e8f4]"
                        aria-label={`${k} 15 minutes earlier`}
                        onClick={() => patch(block.id, (b) => (k === "start" ? { ...b, start: Math.max(0, b.start - 15) } : { ...b, end: Math.max(b.start + 15, b.end - 15) }))}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="dl-display text-[24px] tabular-nums">{fmt(block[k])}</span>
                      <button
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dl-surface-2)] hover:bg-[#e4e8f4]"
                        aria-label={`${k} 15 minutes later`}
                        onClick={() => patch(block.id, (b) => (k === "start" ? { ...b, start: Math.min(b.end - 15, b.start + 15) } : { ...b, end: Math.min(1440, b.end + 15) }))}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <label className="block">
                <span className="dl-eyebrow">Where</span>
                <span className="relative mt-1.5 block">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--dl-ink-3)]" />
                  <input className="dl-input h-10 w-full !pl-9" placeholder="Add a place or a link" value={block.where ?? ""} onChange={(e) => patch(block.id, (b) => ({ ...b, where: e.target.value }))} />
                </span>
              </label>

              <label className="block">
                <span className="dl-eyebrow">Notes</span>
                <textarea className="dl-input mt-1.5 min-h-[92px] w-full resize-none py-2.5" placeholder="What matters for this block?" value={block.notes ?? ""} onChange={(e) => patch(block.id, (b) => ({ ...b, notes: e.target.value }))} />
              </label>

              <div>
                <div className="flex items-center justify-between">
                  <span className="dl-eyebrow">Checklist</span>
                  {!!block.steps?.length && (
                    <span className="text-[12px] font-semibold text-[var(--dl-ink-3)]">
                      {block.steps.filter((x) => x.done).length}/{block.steps.length}
                    </span>
                  )}
                </div>
                <div className="mt-1.5 divide-y divide-[var(--dl-line)]">
                  <AnimatePresence initial={false}>
                    {(block.steps ?? []).map((st: Step) => (
                      <motion.div key={st.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="group flex items-center gap-3 py-2">
                        <button className="dl-check" data-on={st.done} aria-label={st.done ? "Mark not done" : "Mark done"} onClick={() => patch(block.id, (b) => ({ ...b, steps: b.steps?.map((x) => (x.id === st.id ? { ...x, done: !x.done } : x)) }))}>
                          {st.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                        </button>
                        <span className={`flex-1 text-[14px] ${st.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{st.text}</span>
                        <button aria-label="Remove step" className="opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100" onClick={() => patch(block.id, (b) => ({ ...b, steps: b.steps?.filter((x) => x.id !== st.id) }))}>
                          <X className="h-3.5 w-3.5 text-[var(--dl-ink-3)]" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!step.trim()) return;
                    patch(block.id, (b) => ({ ...b, steps: [...(b.steps ?? []), { id: uid(), text: step.trim(), done: false }] }));
                    setStep("");
                  }}
                >
                  <input className="dl-input h-9 min-w-0 flex-1" placeholder="Add a step…" value={step} onChange={(e) => setStep(e.target.value)} aria-label="New step" />
                  <button className="dl-btn dl-btn-ghost h-9 px-3" disabled={!step.trim()}>
                    Add
                  </button>
                </form>
              </div>

              <div>
                <span className="dl-eyebrow">Colour</span>
                <div className="mt-2 flex gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t}
                      aria-label={t}
                      onClick={() => patch(block.id, (b) => ({ ...b, tone: t }))}
                      className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                      style={{ background: TONE[t].bg, outline: block.tone === t ? `2px solid ${TONE[t].ink}` : undefined, outlineOffset: 2 }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-auto flex gap-2 pt-2">
                <button
                  className="dl-btn dl-btn-primary flex-1"
                  style={block.done ? { background: "var(--dl-surface-2)", color: "var(--dl-ink)" } : { background: "#0e9f6e" }}
                  onClick={(e) => {
                    if (!block.done) burst(e.clientX, e.clientY, { count: 16, word: "Done!" });
                    patch(block.id, (b) => ({ ...b, done: !b.done }));
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" /> {block.done ? "Mark not done" : "Mark done"}
                </button>
                <button
                  className="dl-btn dl-btn-ghost w-[44px] px-0 hover:text-[var(--dl-coral)]"
                  aria-label="Delete block"
                  onClick={() => {
                    update((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== block.id) }));
                    onClose();
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
