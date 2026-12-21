"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Cake, Plane, type LucideIcon } from "lucide-react";
import { Panel, PanelHead } from "./ui";
import { TONE, type Tone } from "./store";
import { familyStore } from "./data/family";
import { plansStore } from "./data/plans";

type Row = { id: string; Icon: LucideIcon; tone: Tone; title: string; when: string; days: number; go: string; action?: { label: string; run: () => void } };

const inDays = (d: Date, now: Date) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
const whenLabel = (n: number) => (n <= 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`);

/**
 * Today doesn't keep its own reminders: it gathers what's due from Money,
 * Family and Plans, and acting here updates those pages.
 */
export default function NeedsAttention({ now }: { now: Date }) {
  const fam = familyStore.use() ?? familyStore.get();
  const plans = plansStore.use() ?? plansStore.get();
  const rows: Row[] = [];

  for (const b of fam.birthdays) {
    const [m, dd] = b.date.split("-").map(Number);
    let d = new Date(now.getFullYear(), m - 1, dd);
    if (inDays(d, now) < 0) d = new Date(now.getFullYear() + 1, m - 1, dd);
    const n = inDays(d, now);
    if (n <= 14) rows.push({ id: `bd-${b.id}`, Icon: Cake, tone: "pink", title: `${b.name}'s birthday${b.age ? ` · turns ${b.age}` : ""}`, when: whenLabel(n), days: n, go: "family" });
  }
  for (const t of plans.trips) {
    const n = inDays(new Date(`${t.date}T12:00:00`), now);
    const left = t.list.filter((x) => !x.done).length;
    if (n >= 0 && n <= 30 && left) rows.push({ id: `tr-${t.id}`, Icon: Plane, tone: "sky", title: `${t.name}: ${left} to pack`, when: whenLabel(n), days: n, go: "plans" });
  }
  rows.sort((a, b) => a.days - b.days);
  const shown = rows.slice(0, 5);

  return (
    <Panel>
      <PanelHead icon={BellRing} tone="coral" title="Needs attention" sub={rows.length ? `${rows.length} upcoming from Birthdays and Plans` : "Nothing due. Enjoy it."}
        right={rows.length > shown.length ? <span className="dl-chip dl-chip-grey">+{rows.length - shown.length}</span> : undefined} />
      <div className="-mt-1 divide-y divide-[var(--dl-line)]">
        <AnimatePresence initial={false}>
          {shown.map((r) => (
            <motion.div key={r.id} layout initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="flex min-h-[54px] items-center gap-3 py-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]" style={{ background: TONE[r.tone].soft, color: TONE[r.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[r.tone].ink }}>
                <r.Icon className="h-4 w-4" />
              </span>
              <a href={`#${r.go}`} className="min-w-0 flex-1 hover:text-[var(--dl-primary)]">
                <span className="block truncate text-[14px] font-medium">{r.title}</span>
                <span className="block text-[12px] text-[var(--dl-ink-3)]">{r.when}</span>
              </a>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Panel>
  );
}
