"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, X } from "lucide-react";
import DayScene, { phaseFor } from "./DayScene";
import { CountUp, burst } from "./motion";
import type { Block } from "./store";

export interface DayStat {
  label: string;
  value: number;
  of?: number;
  unit?: string;
  color: string;
}

/**
 * The evening ritual: the sky slides to night while the bike rides home, then
 * a postcard of the day flies in with its numbers.
 */
export default function CloseDay({ open, onClose, name, startMin, blocks, stats }: { open: boolean; onClose: () => void; name: string; startMin: number; blocks: Block[]; stats: DayStat[] }) {
  const [m, setM] = useState(startMin);
  const [card, setCard] = useState(false);

  useEffect(() => {
    if (!open) return;
    setM(startMin);
    setCard(false);
    const from = Math.min(startMin, 21 * 60);
    const to = 22 * 60 + 20;
    const t0 = performance.now();
    const dur = 2600;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      setM(Math.round(from + (to - from) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        setCard(true);
        burst(window.innerWidth / 2, window.innerHeight / 2, { count: 26, word: "Day closed" });
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, startMin]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0e1530]/55 p-3 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="relative w-full max-w-[880px]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Close the day"
          >
            <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 backdrop-blur">
              <X className="h-4 w-4" />
            </button>
            <DayScene phase={phaseFor(m)} minutes={m} blocks={blocks}>
              <div className="p-5 sm:p-8">
                <p className="text-[13px] font-semibold tracking-[0.16em] text-white/80 uppercase">Closing the day</p>
                <h2 className="mt-1 text-[34px] leading-none text-white sm:text-[48px]" style={{ textShadow: "0 2px 18px rgba(0,0,0,0.3)" }}>
                  {card ? `Rest well, ${name}.` : "Winding down…"}
                </h2>
              </div>
            </DayScene>

            <AnimatePresence>
              {card && (
                <motion.div
                  initial={{ opacity: 0, y: 60, rotate: -6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, rotate: -1.5, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                  className="relative z-10 mx-auto -mt-24 w-[94%] max-w-[640px] rounded-[22px] bg-white p-5 sm:-mt-28 sm:p-6"
                  style={{ boxShadow: "0 30px 60px -28px rgba(14,21,48,0.6)" }}
                >
                  <div className="flex items-start justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--dl-line)" }}>
                    <div>
                      <p className="dl-eyebrow">Postcard from today</p>
                      <p className="dl-display mt-1 text-[26px] leading-none">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
                    </div>
                    <span className="flex h-12 w-12 rotate-6 items-center justify-center rounded-lg border-2 border-dashed text-[var(--dl-primary)]" style={{ borderColor: "var(--dl-primary)" }}>
                      <Moon className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {stats.map((s, i) => (
                      <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="rounded-2xl p-3" style={{ background: "var(--dl-surface-2)" }}>
                        <p className="text-[11.5px] font-semibold" style={{ color: s.color }}>{s.label}</p>
                        <p className="dl-display mt-0.5 text-[28px] leading-none">
                          <CountUp value={s.value} />
                          {s.of !== undefined && <span className="text-[17px] text-[var(--dl-ink-3)]">/{s.of}</span>}
                          {s.unit && <span className="ml-1 text-[15px] text-[var(--dl-ink-2)]">{s.unit}</span>}
                        </p>
                        {s.of !== undefined && (
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (s.value / Math.max(1, s.of)) * 100)}%` }} transition={{ delay: 0.4 + i * 0.08, duration: 0.8 }} className="h-full rounded-full" style={{ background: s.color }} />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button className="dl-btn dl-btn-ai" onClick={onClose}>
                      Good night
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
