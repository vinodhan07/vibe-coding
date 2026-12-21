"use client";

import { motion } from "framer-motion";
import { BookOpen, Cake, Droplet, Footprints, Plane, Plus, Wallet } from "lucide-react";
import { CountUp, burst, stagger } from "./motion";
import { TONE } from "./store";
import { healthStore, healthSummary } from "./data/health";
import { libraryStore, librarySummary, readPages, hasCover } from "./data/library";
import { CURRENCY, moneyStore, moneySummary } from "./data/money";
import { plansStore, plansSummary } from "./data/plans";
import { familyStore, familySummary } from "./data/family";

type Go = (v: "health" | "library" | "money" | "plans" | "family") => void;

export function sip() {
  const d = new Date();
  healthStore.update((s) => ({ ...s, water: { ...s.water, glasses: Math.min(s.water.goal + 4, s.water.glasses + 1), last: d.getHours() * 60 + d.getMinutes() } }));
}

function SmallAction({ tone, onClick, label, children }: { tone: keyof typeof TONE; onClick: (e: React.MouseEvent) => void; label: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="flex h-7 shrink-0 items-center gap-0.5 rounded-full px-2 text-[11.5px] font-semibold transition-transform hover:scale-105"
      style={{ background: "var(--dl-surface)", color: TONE[tone].ink, boxShadow: "0 1px 3px rgba(14,21,48,0.08)" }}
    >
      {children}
    </button>
  );
}

/** One quick tile: icon + label, a big number, a short line, a bar. All five share this layout. */
function Tile({
  onOpen,
  label,
  className = "",
  icon,
  tone,
  title,
  action,
  value,
  unit,
  sub,
  pct,
  pctLabel,
}: {
  onOpen: () => void;
  label: string;
  className?: string;
  icon: React.ReactNode;
  tone: keyof typeof TONE;
  title: string;
  action?: React.ReactNode;
  value: React.ReactNode;
  unit?: string;
  sub: React.ReactNode;
  pct: number;
  pctLabel?: string;
}) {
  const t = TONE[tone];
  return (
    <motion.div variants={stagger.child} className={`min-w-0 ${className}`}>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={(e) => !(e.target as HTMLElement).closest("button") && onOpen()}
        onKeyDown={(e) => e.key === "Enter" && onOpen()}
        className="dl-card group relative flex h-full cursor-pointer flex-col overflow-hidden p-4 transition-transform duration-300 hover:-translate-y-0.5"
        style={{ background: `linear-gradient(150deg, ${t.soft} 0%, ${t.soft} 55%, var(--dl-surface) 130%)`, borderColor: `color-mix(in srgb, ${t.ink} 18%, transparent)` }}
      >
        <span className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full opacity-25 transition-transform duration-500 group-hover:scale-125" style={{ background: t.ink }} aria-hidden />
        <span className="pointer-events-none absolute -bottom-12 -left-6 h-24 w-24 rounded-full bg-[var(--dl-veil)]" aria-hidden />
        <div className="relative flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] shadow-sm" style={{ background: t.ink, color: "var(--dl-on-tone)" }}>
            {icon}
          </span>
          <p className="min-w-0 flex-1 truncate text-[13px] font-semibold" style={{ color: t.ink }}>{title}</p>
          {action}
        </div>
        <p className="relative mt-3 flex min-w-0 items-baseline gap-1.5">
          <span className="dl-display text-[30px] leading-none text-[var(--dl-ink)] tabular-nums">{value}</span>
          {unit && <span className="truncate text-[12px] text-[var(--dl-ink-2)]">{unit}</span>}
        </p>
        <p className="relative mt-1 truncate text-[12px] text-[var(--dl-ink-2)]">{sub}</p>
        <div className="relative mt-auto pt-3">
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-tile-track)]">
            <motion.div className="h-full rounded-full" style={{ background: t.ink }} initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(1, pct)) * 100}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
          </div>
          {pctLabel && <p className="sr-only">{pctLabel}</p>}
        </div>
      </div>
    </motion.div>
  );
}

/** Five small tiles that pull today's numbers from the other pages. */
export default function LifeRow({ go }: { go: Go }) {
  const hs = healthStore.use();
  const ls = libraryStore.use();
  const ms = moneyStore.use();
  const ps = plansStore.use();
  const fs = familyStore.use();
  if (!hs || !ls || !ms || !ps || !fs) return null;
  const h = healthSummary(hs);
  const l = librarySummary(ls);
  const m = moneySummary(ms);
  const p = plansSummary(ps);
  const f = familySummary(fs);
  const left = Math.round(m.leftToday);

  const spent = Math.max(0, m.dailyBudget - m.leftToday);
  const book = l.current;
  const cover = book && hasCover(book.id) ? `${"https://smartduke.studio/demo/day-planner"}/covers/${book.id}.webp` : null;

  return (
    <div className="@container"><motion.div variants={stagger.parent} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @xl:gap-5 @4xl:grid-cols-5">
      <Tile
        onOpen={() => go("health")}
        label="Water, open Health"
        icon={<Droplet className="h-4 w-4" />}
        tone="sky"
        title="Water"
        action={
          <SmallAction
            tone="sky"
            onClick={(e) => {
              sip();
              burst(e.clientX, e.clientY, { count: 8, word: h.glasses + 1 >= h.glassGoal ? "Hydrated!" : undefined });
            }}
            label="Drink a glass"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </SmallAction>
        }
        value={<CountUp value={h.glasses} />}
        unit={`/ ${h.glassGoal} glasses`}
        sub={h.glasses >= h.glassGoal ? "Goal reached" : `${h.glassGoal - h.glasses} more to go`}
        pct={h.glasses / h.glassGoal}
      />

      <Tile
        onOpen={() => go("health")}
        label="Steps, open Health"
        icon={<Footprints className="h-4 w-4" />}
        tone="green"
        title="Steps"
        value={<CountUp value={h.steps} />}
        unit={`/ ${(h.stepGoal / 1000).toFixed(0)}k`}
        sub={h.steps >= h.stepGoal ? "Goal reached" : `${(h.stepGoal - h.steps).toLocaleString()} to your ${h.stepGoal.toLocaleString()} goal`}
        pct={h.steps / h.stepGoal}
      />

      <Tile
        onOpen={() => go("library")}
        label="Reading, open Library"
        icon={
          cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-full w-full rounded-[10px] object-cover" draggable={false} />
          ) : (
            <BookOpen className="h-4 w-4" />
          )
        }
        tone="violet"
        title="Reading"
        action={
          book && (
            <SmallAction
              tone="violet"
              onClick={(e) => {
                readPages(10);
                burst(e.clientX, e.clientY, { count: 8 });
              }}
              label="Log 10 pages"
            >
              +10
            </SmallAction>
          )
        }
        value={book ? <><CountUp value={Math.round((book.page / book.pages) * 100)} />%</> : "—"}
        unit={book ? `p. ${book.page}/${book.pages}` : ""}
        sub={book ? book.title : "Pick your next book"}
        pct={book ? book.page / book.pages : 0}
      />

      <Tile
        onOpen={() => go("money")}
        label="Spending, open Money"
        icon={<Wallet className="h-4 w-4" />}
        tone={left < 0 ? "coral" : "sun"}
        title="Left today"
        value={
          <>
            {left < 0 ? "−" : ""}
            {CURRENCY}
            <CountUp value={Math.abs(left)} />
          </>
        }
        unit={`of ${CURRENCY}${Math.round(m.dailyBudget)}`}
        sub={m.nextBill ? `${m.nextBill.name} due ${m.nextBill.days === 0 ? "today" : `in ${m.nextBill.days}d`}` : "No bills due"}
        pct={spent / Math.max(1, m.dailyBudget)}
      />

      <Tile
        onOpen={() => go(p.nextTrip ? "plans" : "family")}
        label="Coming up, open Plans"
        className="col-span-2 @xl:col-span-2 @4xl:col-span-1"
        icon={<Plane className="h-4 w-4" />}
        tone="coral"
        title="Coming up"
        value={p.nextTrip ? <><CountUp value={p.nextTrip.days} />d</> : "—"}
        unit={p.nextTrip ? `to ${p.nextTrip.name.replace(/ trip$/i, "")}` : ""}
        sub={f.nextBirthday ? <span className="inline-flex items-center gap-1"><Cake className="h-3 w-3" /> {f.nextBirthday.name} in {f.nextBirthday.days}d</span> : `Goals ${p.goalsPct}%`}
        pct={p.goalsPct / 100}
        pctLabel={`Goals ${p.goalsPct}%`}
      />
    </motion.div></div>
  );
}
