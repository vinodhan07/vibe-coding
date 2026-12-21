"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal } from "./motion";
import { TONE } from "./store";

/**
 * The one card system every page uses, so all cards read as one family:
 *
 *   <Panel>                       white card, same radius, same padding
 *     <PanelHead icon tone title sub right />   same header everywhere
 *     …content…                   rows / Metric tiles / charts
 *   </Panel>
 *
 * Rules: gap-5 between cards; cards in one row stretch to equal height
 * and pin their last block with mt-auto; colour lives in icons, chips and
 * charts, not in card backgrounds (one feature card per page at most).
 */

export type ToneKey = keyof typeof TONE;

export function Panel({
  children,
  className = "",
  delay = 0,
  pad = true,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  pad?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <Reveal delay={delay} className={`dl-card flex h-full min-w-0 flex-col ${pad ? "p-5 sm:p-6" : ""} ${className}`} style={style}>
      {children}
    </Reveal>
  );
}

export function PanelHead({
  icon: Icon,
  tone = "blue",
  title,
  sub,
  right,
  className = "",
}: {
  icon: LucideIcon;
  tone?: ToneKey;
  title: React.ReactNode;
  sub?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}) {
  const t = TONE[tone];
  return (
    <div className={`mb-5 flex items-start gap-3 ${className}`}>
      <span className="dl-wiggle flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]" style={{ background: t.soft, color: t.ink }}>
        <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="dl-display truncate text-[22px] leading-[1.1] text-[var(--dl-ink)]">{title}</h3>
        {sub && <p className="mt-0.5 truncate text-[13px] text-[var(--dl-ink-2)]">{sub}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  );
}

/** A small number tile: label, big value, optional sub and bar. */
export function Metric({
  label,
  value,
  sub,
  tone = "blue",
  pct,
  className = "",
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: ToneKey;
  pct?: number;
  className?: string;
}) {
  const t = TONE[tone];
  return (
    <div className={`rounded-2xl bg-[var(--dl-surface-2)] p-3.5 ${className}`}>
      <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--dl-ink-3)]">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.ink }} />
        {label}
      </p>
      <p className="dl-display mt-1 text-[26px] leading-none text-[var(--dl-ink)] tabular-nums">{value}</p>
      {sub && <p className="mt-1 truncate text-[11.5px] text-[var(--dl-ink-3)]">{sub}</p>}
      {pct != null && <Meter pct={pct} tone={tone} className="mt-2.5" />}
    </div>
  );
}

/** Thin progress bar. */
export function Meter({ pct, tone = "blue", className = "", height = 6 }: { pct: number; tone?: ToneKey; className?: string; height?: number }) {
  return (
    <div className={`overflow-hidden rounded-full bg-[var(--dl-track)] ${className}`} style={{ height }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: TONE[tone].ink }}
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.max(0, Math.min(1, pct)) * 100}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/** Native select with proper padding and our own chevron. */
export function Select({ className = "", children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={`relative inline-flex ${className}`}>
      <select {...rest} className="dl-input dl-select h-9 w-full">
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dl-ink-3)]" />
    </span>
  );
}

/** Section label inside a card. */
export function Eyebrow({ children, right, className = "" }: { children: React.ReactNode; right?: React.ReactNode; className?: string }) {
  return (
    <div className={`mb-2 flex items-center justify-between ${className}`}>
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--dl-ink-3)] uppercase">{children}</p>
      {right}
    </div>
  );
}
