"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { TONE, fmt, type Block } from "./store";

/**
 * A glass 24-hour dial: every block of the day is an arc on the ring, a
 * needle points at now, and the centre says what's on and how long is left.
 * Hover (or tap) an arc to read that block in the centre.
 */

const C = 150;
const R = 112;
const SW = 15;

// Noon at the top: the day runs over the top of the ring, like the sun.
const angle = (m: number) => (m / 1440) * 360 + 90;
const pt = (m: number, r: number) => {
  const a = (angle(m) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const arc = (a: number, b: number, r: number) => {
  const [x0, y0] = pt(a, r);
  const [x1, y1] = pt(b, r);
  const large = b - a > 720 ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
};
const span = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ""}`.trim() : `${m}m`);

export default function DayDial({ blocks, minutes, size = 300 }: { blocks: Block[]; minutes: number; size?: number }) {
  const [hover, setHover] = useState<string | null>(null);
  const sorted = [...blocks].sort((a, b) => a.start - b.start);
  const cur = sorted.find((b) => b.start <= minutes && b.end > minutes);
  const next = sorted.find((b) => b.start > minutes);
  const shown = sorted.find((b) => b.id === hover) ?? cur ?? null;

  const [nx, ny] = pt(minutes, R - SW / 2 - 10);
  const [dx, dy] = pt(minutes, R);

  let eyebrow = "Free time";
  let title = next ? `${next.title} next` : "All done for today";
  let big = next ? span(next.start - minutes) : "—";
  let sub = next ? `starts ${fmt(next.start)}` : "Time to rest";
  let pct = 0;
  let tone = next ? TONE[next.tone].ink : "#ffffff";
  if (shown) {
    const isCur = shown === cur;
    eyebrow = isCur ? "Now" : shown.end <= minutes ? "Done" : `In ${span(shown.start - minutes)}`;
    title = shown.title;
    big = isCur ? span(shown.end - minutes) : span(shown.end - shown.start);
    sub = isCur ? `left · until ${fmt(shown.end)}` : `${fmt(shown.start)}–${fmt(shown.end)}`;
    pct = isCur ? (minutes - shown.start) / (shown.end - shown.start) : shown.end <= minutes ? 1 : 0;
    tone = TONE[shown.tone].ink;
  }
  if (tone === TONE.ink.ink) tone = "#ffc53d";

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute inset-[6%] rounded-full border border-white/30 bg-white/12 shadow-[0_30px_80px_-30px_rgba(10,16,48,0.7)] backdrop-blur-xl" />
      <svg viewBox="0 0 300 300" className="relative h-full w-full overflow-visible">
        {/* Night band 22:00–06:00 */}
        <path d={arc(22 * 60, 30 * 60, R)} stroke="rgba(10,16,48,0.28)" strokeWidth={SW} fill="none" />
        <path d={arc(6 * 60, 22 * 60, R)} stroke="rgba(255,255,255,0.18)" strokeWidth={SW} fill="none" />

        {/* Hour ticks */}
        {Array.from({ length: 24 }, (_, h) => {
          const [x0, y0] = pt(h * 60, R + SW / 2 + 4);
          const [x1, y1] = pt(h * 60, R + SW / 2 + (h % 6 === 0 ? 11 : 7));
          return <line key={h} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#fff" strokeOpacity={h % 6 === 0 ? 0.9 : 0.4} strokeWidth={h % 6 === 0 ? 2 : 1.2} strokeLinecap="round" />;
        })}
        {[0, 6, 12, 18].map((h) => {
          const [x, y] = pt(h * 60, R + SW / 2 + 22);
          return (
            <text key={h} x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fillOpacity="0.85" style={{ fontFamily: "var(--font-dl)" }}>
              {String(h).padStart(2, "0")}
            </text>
          );
        })}

        {/* Blocks */}
        {sorted.map((b, i) => {
          const past = b.end <= minutes;
          const live = b === cur;
          const col = TONE[b.tone].ink === TONE.ink.ink ? "#ffc53d" : TONE[b.tone].ink;
          const on = hover === b.id;
          return (
            <g key={b.id} onMouseEnter={() => setHover(b.id)} onMouseLeave={() => setHover(null)} onClick={() => setHover(on ? null : b.id)} style={{ cursor: "pointer" }}>
              <path d={arc(b.start, b.end, R)} stroke="transparent" strokeWidth={SW + 14} fill="none" />
              {live && <path d={arc(b.start, b.end, R)} stroke={col} strokeWidth={SW + 12} strokeOpacity="0.35" fill="none" strokeLinecap="round" className="dl-breathe" />}
              <motion.path
                d={arc(b.start + 3, b.end - 3, R)}
                stroke={past ? "rgba(255,255,255,0.75)" : col}
                strokeWidth={on ? SW + 5 : SW}
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                style={{ transition: "stroke-width 0.2s" }}
              />
            </g>
          );
        })}

        {/* Needle + now dot */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
          <line x1={C} y1={C} x2={nx} y2={ny} stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round" />
          <circle cx={dx} cy={dy} r="11" fill="#fff" opacity="0.35" className="dl-breathe" style={{ transformOrigin: `${dx}px ${dy}px` }} />
          <circle cx={dx} cy={dy} r="6.5" fill="#fff" stroke="#e5486a" strokeWidth="3" />
        </motion.g>
      </svg>

      {/* Centre */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="relative flex h-[58%] w-[58%] flex-col items-center justify-center rounded-full bg-white/90 px-3 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_30px_-12px_rgba(10,16,48,0.5)]">
          <AnimatePresence mode="wait">
            <motion.div key={shown?.id ?? "free"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="flex w-full flex-col items-center">
              <span className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.16em] uppercase" style={{ color: tone }}>
                {eyebrow === "Now" && <span className="dl-live" />} {eyebrow}
              </span>
              <span className="mt-1 line-clamp-2 text-[12.5px] leading-tight font-semibold text-[var(--dl-ink)]">{title}</span>
              <span className="dl-display mt-1 text-[30px] leading-none text-[var(--dl-ink)] tabular-nums" style={{ fontSize: size < 260 ? 24 : 30 }}>{big}</span>
              <span className="mt-0.5 text-[10.5px] text-[var(--dl-ink-3)]">{sub}</span>
              {pct > 0 && pct < 1 && (
                <span className="mt-1.5 h-1 w-14 overflow-hidden rounded-full bg-[#e6e9f3]">
                  <span className="block h-full rounded-full" style={{ width: `${pct * 100}%`, background: tone }} />
                </span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
