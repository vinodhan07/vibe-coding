"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Mountain, PanelRightOpen, Plane, Plus, Sparkles, Trash2, X } from "lucide-react";
import { plansStore, goalPct, daysUntil } from "../data/plans";
import { TONE, uid, useDay, type Tone } from "../store";
import { weeklyReview } from "../WeeklyReview";

const TRAIL_PTS = [
  { x: 118, y: 246 },
  { x: 215, y: 205 },
  { x: 300, y: 158 },
  { x: 378, y: 112 },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function PlansView() {
  const ps = plansStore.use();
  const day = useDay();
  const [tab, setTab] = useState<"goals" | "trips" | "week">("goals");
  const [selId, setSelId] = useState<string>("");
  const [drawerGoalId, setDrawerGoalId] = useState<string | null>(null);
  const [step, setStep] = useState("");
  const [addingGoal, setAddingGoal] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalWhy, setGoalWhy] = useState("");
  const [tripName, setTripName] = useState("");
  const [tripPlace, setTripPlace] = useState("");
  const [tripDate, setTripDate] = useState("");
  const [packText, setPackText] = useState<Record<string, string>>({});
  const [weekTitle, setWeekTitle] = useState("");
  const [weekDay, setWeekDay] = useState(0);

  if (!ps) return null;

  const active = ps.goals.find((g) => g.id === selId) ?? ps.goals[0];
  const allSteps = ps.goals.flatMap((g) => g.milestones);
  const doneSteps = allSteps.filter((m) => m.done).length;
  const overallPct = allSteps.length ? Math.round((doneSteps / allSteps.length) * 100) : 0;

  function addGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goalName.trim()) return;
    const tones: Tone[] = ["green", "violet", "sky", "coral", "sun"];
    plansStore.update((s) => ({
      ...s,
      goals: [
        ...s.goals,
        {
          id: uid(),
          name: goalName.trim(),
          short: goalName.trim().split(" ").slice(0, 2).join(" "),
          tone: tones[s.goals.length % tones.length],
          why: goalWhy.trim(),
          milestones: [],
        },
      ],
    }));
    setGoalName("");
    setGoalWhy("");
    setAddingGoal(false);
  }

  function addStep(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !step.trim()) return;
    plansStore.update((s) => ({
      ...s,
      goals: s.goals.map((g) =>
        g.id === active.id ? { ...g, milestones: [...g.milestones, { id: uid(), title: step.trim(), done: false }] } : g
      ),
    }));
    setStep("");
  }

  function addTrip(e: React.FormEvent) {
    e.preventDefault();
    if (!tripName.trim() || !tripDate) return;
    plansStore.update((s) => ({
      ...s,
      trips: [
        ...s.trips,
        { id: uid(), name: tripName.trim(), place: tripPlace.trim() || "TBD", date: tripDate, scene: "beach", tone: "sky", list: [] },
      ],
    }));
    setTripName("");
    setTripPlace("");
    setTripDate("");
  }

  function addPackItem(tripId: string, e: React.FormEvent) {
    e.preventDefault();
    const txt = (packText[tripId] ?? "").trim();
    if (!txt) return;
    plansStore.update((s) => ({
      ...s,
      trips: s.trips.map((t) =>
        t.id === tripId ? { ...t, list: [...t.list, { id: uid(), text: txt, done: false }] } : t
      ),
    }));
    setPackText((prev) => ({ ...prev, [tripId]: "" }));
  }

  function addWeekItem(e: React.FormEvent) {
    e.preventDefault();
    if (!weekTitle.trim()) return;
    const tones: Tone[] = ["blue", "violet", "green", "coral", "sun"];
    plansStore.update((s) => ({
      ...s,
      week: [...s.week, { id: uid(), title: weekTitle.trim(), day: weekDay, tone: tones[s.week.length % tones.length] }],
    }));
    setWeekTitle("");
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dl-eyebrow">Plans</p>
          <h1 className="mt-1 text-[32px] leading-none sm:text-[46px]">Your year, step by step</h1>
          <p className="mt-1.5 text-[13.5px] text-[var(--dl-ink-2)]">
            Goals as flags up the mountain, trips on postcards, and a weekly review.
          </p>
        </div>

        <button className="dl-btn dl-btn-primary rounded-full px-4" onClick={() => weeklyReview.open()}>
          <Sparkles className="h-4 w-4" /> Weekly review
        </button>
      </div>

      {/* 3 Sub-tabs */}
      <div className="inline-flex flex-wrap rounded-full border p-1" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface)" }}>
        <button
          onClick={() => setTab("goals")}
          className="rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors"
          style={{ background: tab === "goals" ? "var(--dl-primary)" : "transparent", color: tab === "goals" ? "#fff" : "var(--dl-ink-2)" }}
        >
          Goals {ps.goals.length}
        </button>
        <button
          onClick={() => setTab("trips")}
          className="rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors"
          style={{ background: tab === "trips" ? "var(--dl-primary)" : "transparent", color: tab === "trips" ? "#fff" : "var(--dl-ink-2)" }}
        >
          Trips & events {ps.trips.length}
        </button>
        <button
          onClick={() => setTab("week")}
          className="rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors"
          style={{ background: tab === "week" ? "var(--dl-primary)" : "transparent", color: tab === "week" ? "#fff" : "var(--dl-ink-2)" }}
        >
          This week
        </button>
      </div>

      {tab === "goals" ? (
        <div className="space-y-5">
          <div className="dl-card grid grid-cols-1 overflow-hidden lg:grid-cols-12">
            {/* Left: Paper-art Mountain */}
            <div className="relative bg-gradient-to-b from-[#2f6ec4] via-[#69a9ec] to-[#d6ebff] lg:col-span-7">
              <span className="absolute top-4 left-4 z-10 rounded-full bg-[#0b0f1e]/80 px-3 py-1 text-[11.5px] font-semibold text-white">
                {overallPct}% of the way up
              </span>

              <svg viewBox="0 0 540 320" className="aspect-[540/320] w-full lg:aspect-auto lg:h-full lg:min-h-[260px]" preserveAspectRatio="xMidYMax slice">
                <g fill="rgba(255,255,255,0.85)" className="dl-cloud">
                  <rect x="65" y="42" width="84" height="22" rx="11" />
                  <circle cx="96" cy="42" r="15" />
                  <circle cx="122" cy="40" r="13" />
                </g>
                <path d="M0 280 L165 135 L335 280 Z" fill="#89a8d8" />
                <path d="M180 280 L455 34 L540 120 L540 280 Z" fill="#5b6f99" />
                <path d="M455 34 L488 68 L470 62 L455 76 L440 62 L422 68 Z" fill="#ffffff" />
                <path d="M0 264 Q 180 240 360 264 T 540 256 L 540 320 L 0 320 Z" fill="#5ea96c" />
                <path d="M0 285 Q 210 268 420 288 T 540 280 L 540 320 L 0 320 Z" fill="#468e55" />

                <g transform="translate(26, 232)">
                  <rect x="0" y="16" width="32" height="24" rx="3" fill="#fff7ee" />
                  <path d="M-4 18 L16 -2 L36 18 Z" fill="#e5486a" />
                  <rect x="11" y="26" width="9" height="14" rx="2" fill="#4a5272" />
                </g>

                <path
                  d="M 56 266 Q 160 246 215 205 T 378 112 T 455 48"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeDasharray="8 7"
                  strokeLinecap="round"
                />

                <g transform="translate(455, 34)">
                  <line x1="0" y1="0" x2="0" y2="-24" stroke="#eef1fb" strokeWidth="2.4" />
                  <path d="M0 -24 L24 -16 L0 -8 Z" fill="#f0ae35" className="dl-wave-flag" />
                  <text x="-8" y="-12" textAnchor="end" className="fill-[#0e1530] text-[12px] font-bold">2027</text>
                </g>

                {/* Animated climber advancing up the mountain as overallPct increases */}
                <g
                  transform={`translate(${Math.round(56 + (390 * overallPct) / 100)}, ${Math.round(256 - (210 * overallPct) / 100)})`}
                  style={{ transition: "transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)" }}
                >
                  <g className="dl-climber-bob">
                    <circle cx="0" cy="-16" r="6" fill="#ffd6b8" />
                    <rect x="-5" y="-10" width="10" height="14" rx="3" fill="#ff7390" />
                    <rect x="-8" y="-8" width="4" height="10" rx="2" fill="#5f78ff" />
                    <line x1="-2" y1="4" x2="-5" y2="14" stroke="#1b2239" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="3" y1="4" x2="7" y2="12" stroke="#1b2239" strokeWidth="2.5" strokeLinecap="round" />
                  </g>
                </g>

                {ps.goals.slice(0, TRAIL_PTS.length).map((g, idx) => {
                  const pt = TRAIL_PTS[idx];
                  const pct = Math.round(goalPct(g) * 100);
                  const col = TONE[g.tone].ink;
                  return (
                    <g key={g.id} transform={`translate(${pt.x}, ${pt.y})`} className="cursor-pointer" onClick={() => setSelId(g.id)}>
                      <g className="dl-sway" style={{ animationDelay: `${idx * 0.4}s` }}>
                        <line x1="0" y1="0" x2="0" y2="-28" stroke="#ffffff" strokeWidth={active?.id === g.id ? 3 : 2} />
                        <path d="M0 -28 L20 -20 L0 -12 Z" fill={col} className="dl-wave-flag" />
                      </g>
                      <circle cx="0" cy="0" r={active?.id === g.id ? 6.5 : 5} fill={col} stroke="#fff" strokeWidth="2" />
                      <rect x="-46" y="-50" width="92" height="18" rx="9" fill="rgba(255,255,255,0.92)" />
                      <text x="0" y="-38" textAnchor="middle" className="fill-[#0e1530] text-[9.5px] font-semibold">
                        {pct}% · {(g.short || g.name).slice(0, 12)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Right: Goal picker & steps */}
            <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-mint-soft)", color: "var(--dl-mint)" }}>
                      <Mountain className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-[20px] leading-none">Goals 2027</h2>
                      <p className="mt-0.5 text-[11.5px] text-[var(--dl-ink-3)]">{ps.goals.length} goals · tap a flag or name</p>
                    </div>
                  </div>
                  <button className="dl-btn dl-btn-ghost dl-btn-sm rounded-full" onClick={() => setAddingGoal((v) => !v)}>
                    <Plus className="h-3.5 w-3.5" /> New goal
                  </button>
                </div>

                {addingGoal && (
                  <form onSubmit={addGoal} className="mt-3 space-y-2 rounded-2xl border p-3" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                    <input className="dl-input h-9" placeholder="Goal name…" value={goalName} onChange={(e) => setGoalName(e.target.value)} />
                    <input className="dl-input h-9" placeholder="Why it matters…" value={goalWhy} onChange={(e) => setGoalWhy(e.target.value)} />
                    <button className="dl-btn dl-btn-primary h-9 w-full" type="submit">Create goal</button>
                  </form>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {ps.goals.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setSelId(g.id)}
                      className="rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors sm:px-3 sm:py-1"
                      style={{
                        background: active?.id === g.id ? "var(--dl-primary)" : "var(--dl-surface-2)",
                        color: active?.id === g.id ? "#fff" : "var(--dl-ink-2)",
                      }}
                    >
                      {g.short || g.name}
                    </button>
                  ))}
                </div>

                {active && (
                  <div className="mt-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[24px] leading-tight">{active.name}</h3>
                        {active.why && <p className="text-[12.5px] text-[var(--dl-ink-2)]">{active.why}</p>}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => setDrawerGoalId(active.id)}
                          className="dl-btn dl-btn-ghost dl-btn-sm rounded-full px-3"
                        >
                          <PanelRightOpen className="h-3.5 w-3.5" /> Open
                        </button>
                        {ps.goals.length > 1 && (
                          <button
                            aria-label="Delete goal"
                            onClick={() => plansStore.update((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== active.id) }))}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:text-[var(--dl-coral)] sm:h-8 sm:w-8"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dl-surface-2)]">
                      <div className="h-full rounded-full bg-[var(--dl-mint)] transition-all duration-500" style={{ width: `${goalPct(active) * 100}%` }} />
                    </div>

                    <ul className="mt-4 space-y-1.5">
                      {active.milestones.map((m) => (
                        <li key={m.id}>
                          <button
                            onClick={() =>
                              plansStore.update((s) => ({
                                ...s,
                                goals: s.goals.map((g) =>
                                  g.id === active.id
                                    ? { ...g, milestones: g.milestones.map((x) => (x.id === m.id ? { ...x, done: !x.done } : x)) }
                                    : g
                                ),
                              }))
                            }
                            className="dl-row flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left"
                          >
                            <span className="dl-check" data-on={m.done}>
                              {m.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                            </span>
                            <span className={`text-[13.5px] ${m.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{m.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <form onSubmit={addStep} className="mt-3 flex gap-2">
                      <input className="dl-input h-9 flex-1" placeholder="Add a milestone…" value={step} onChange={(e) => setStep(e.target.value)} />
                      <button className="dl-btn dl-btn-primary h-9 px-3.5" type="submit">Add</button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* At a glance + Milestones this year */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="dl-card p-5 lg:col-span-5">
              <h2 className="text-[20px] leading-none">At a glance</h2>
              <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">Every goal&apos;s progress</p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {ps.goals.map((g) => {
                  const pct = Math.round(goalPct(g) * 100);
                  const done = g.milestones.filter((m) => m.done).length;
                  const R = 18;
                  const CIRC = 2 * Math.PI * R;
                  return (
                    <button
                      key={g.id}
                      onClick={() => {
                        setSelId(g.id);
                        setDrawerGoalId(g.id);
                      }}
                      className="flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors hover:border-[var(--dl-primary)]"
                      style={{ borderColor: active?.id === g.id ? "var(--dl-primary)" : "var(--dl-line)", background: "var(--dl-surface-2)" }}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                          <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
                            <circle cx="22" cy="22" r={R} fill="none" stroke="var(--dl-line)" strokeWidth="4" />
                            <circle
                              cx="22"
                              cy="22"
                              r={R}
                              fill="none"
                              stroke={TONE[g.tone].ink}
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeDasharray={CIRC}
                              strokeDashoffset={CIRC * (1 - pct / 100)}
                              style={{ transition: "stroke-dashoffset 0.6s ease" }}
                            />
                          </svg>
                          <span className="absolute text-[10px] font-bold tabular-nums">{pct}%</span>
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold">{g.name}</p>
                          <p className="text-[11.5px] text-[var(--dl-ink-3)]">{done} of {g.milestones.length} milestones</p>
                        </div>
                      </div>
                      <span className="text-[11.5px] font-semibold text-[var(--dl-primary)]">Open</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="dl-card p-5 lg:col-span-7">
              <h2 className="text-[20px] leading-none">Milestones this year</h2>
              <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">{doneSteps} of {allSteps.length} completed across all goals</p>
              <div className="mt-4 space-y-1.5">
                {ps.goals.flatMap((g) =>
                  g.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
                      style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}
                    >
                      <button
                        onClick={() =>
                          plansStore.update((s) => ({
                            ...s,
                            goals: s.goals.map((gx) =>
                              gx.id === g.id
                                ? { ...gx, milestones: gx.milestones.map((mx) => (mx.id === m.id ? { ...mx, done: !mx.done } : mx)) }
                                : gx
                            ),
                          }))
                        }
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span className="dl-check" data-on={m.done}>
                          {m.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                        </span>
                        <span className={`truncate text-[13px] ${m.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{m.title}</span>
                      </button>
                      <button
                        onClick={() => setSelId(g.id)}
                        className="dl-chip shrink-0"
                        style={{ background: TONE[g.tone].soft, color: TONE[g.tone].ink }}
                      >
                        {g.short || g.name}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : tab === "trips" ? (
        /* Trips & events postcards with packing checklists */
        <div className="space-y-4">
          <form onSubmit={addTrip} className="dl-card flex flex-col gap-2 p-4 sm:flex-row">
            <input className="dl-input h-10 flex-1" placeholder="Trip or event name…" value={tripName} onChange={(e) => setTripName(e.target.value)} />
            <input className="dl-input h-10 sm:w-40" placeholder="Place…" value={tripPlace} onChange={(e) => setTripPlace(e.target.value)} />
            <input className="dl-input h-10 sm:w-40" type="date" value={tripDate} onChange={(e) => setTripDate(e.target.value)} />
            <button className="dl-btn dl-btn-primary h-10 px-4" type="submit">Add trip</button>
          </form>

          {ps.trips.length === 0 ? (
            <div className="dl-card p-8 text-center text-[13.5px] text-[var(--dl-ink-3)]">
              No trips added yet. Add one above to see its countdown postcard and packing list.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ps.trips.map((t) => (
                <div key={t.id} className="dl-card flex flex-col justify-between overflow-hidden p-5">
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: TONE[t.tone].soft, color: TONE[t.tone].ink }}>
                        <Plane className="h-4 w-4" />
                      </span>
                      <button
                        aria-label="Remove trip"
                        onClick={() => plansStore.update((s) => ({ ...s, trips: s.trips.filter((x) => x.id !== t.id) }))}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:text-[var(--dl-coral)] sm:h-8 sm:w-8"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="dl-display mt-3 text-[26px] leading-tight">{t.name}</p>
                    <p className="text-[12.5px] text-[var(--dl-ink-2)]">{t.place} · in {Math.max(0, daysUntil(t.date))} days</p>

                    <ul className="mt-4 space-y-1.5 border-t pt-3" style={{ borderColor: "var(--dl-line)" }}>
                      {t.list.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-2">
                          <button
                            onClick={() =>
                              plansStore.update((s) => ({
                                ...s,
                                trips: s.trips.map((tr) =>
                                  tr.id === t.id
                                    ? { ...tr, list: tr.list.map((li) => (li.id === item.id ? { ...li, done: !li.done } : li)) }
                                    : tr
                                ),
                              }))
                            }
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <span className="dl-check" data-on={item.done}>
                              {item.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                            </span>
                            <span className={`truncate text-[13px] ${item.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{item.text}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <form onSubmit={(e) => addPackItem(t.id, e)} className="mt-3 flex gap-1.5">
                    <input
                      className="dl-input h-9 flex-1 text-[13px]"
                      placeholder="Add packing item…"
                      value={packText[t.id] ?? ""}
                      onChange={(e) => setPackText((prev) => ({ ...prev, [t.id]: e.target.value }))}
                    />
                    <button className="dl-btn dl-btn-ghost dl-btn-sm h-9 px-3" type="submit">Add</button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* This week board + Weekly review trigger */
        <div className="dl-card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[22px] leading-none">This week</h2>
              <p className="mt-1 text-[12.5px] text-[var(--dl-ink-3)]">Plan key focus items across Monday to Sunday</p>
            </div>
            <button className="dl-btn dl-btn-ai dl-btn-sm rounded-full px-4" onClick={() => weeklyReview.open()}>
              <Sparkles className="h-3.5 w-3.5" /> Open weekly review
            </button>
          </div>

          <form onSubmit={addWeekItem} className="flex flex-col gap-2 sm:flex-row">
            <input className="dl-input h-10 flex-1" placeholder="Add a focus item for this week…" value={weekTitle} onChange={(e) => setWeekTitle(e.target.value)} />
            <select className="dl-input dl-select h-10 sm:w-28" value={weekDay} onChange={(e) => setWeekDay(Number(e.target.value))}>
              {WEEKDAYS.map((d, idx) => (
                <option key={d} value={idx}>{d}</option>
              ))}
            </select>
            <button className="dl-btn dl-btn-primary h-10 px-4" type="submit">Add</button>
          </form>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-7">
            {WEEKDAYS.map((d, idx) => {
              const items = ps.week.filter((w) => w.day === idx);
              return (
                <div key={d} className="rounded-2xl border p-3" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                  <p className="text-[11px] font-bold tracking-wider text-[var(--dl-ink-3)] uppercase">{d}</p>
                  <div className="mt-2 space-y-1.5">
                    {items.length === 0 ? (
                      <p className="text-[11.5px] text-[var(--dl-ink-3)]">—</p>
                    ) : (
                      items.map((w) => (
                        <div
                          key={w.id}
                          className="flex items-center justify-between gap-1 rounded-xl px-2 py-1.5 text-[12px] font-medium"
                          style={{ background: TONE[w.tone].soft, color: TONE[w.tone].ink }}
                        >
                          <span className="truncate">{w.title}</span>
                          <button
                            aria-label="Remove item"
                            onClick={() => plansStore.update((s) => ({ ...s, week: s.week.filter((x) => x.id !== w.id) }))}
                            className="shrink-0 opacity-70 hover:opacity-100"
                          >
                            ×
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Side detail drawer for the selected goal */}
      <AnimatePresence>
        {drawerGoalId && (() => {
          const g = ps.goals.find((x) => x.id === drawerGoalId);
          if (!g) return null;
          const pct = Math.round(goalPct(g) * 100);
          const linkedHabits = (day?.habits ?? []).filter((h) => !g.habits?.length || g.habits.includes(h.id)).slice(0, 3);
          const R = 32;
          const CIRC = 2 * Math.PI * R;
          return (
            <motion.div
              className="fixed inset-0 z-[65] flex justify-end bg-[#0e1530]/40 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerGoalId(null)}
            >
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="Goal details"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="dl-scroll flex h-full w-full max-w-[440px] flex-col overflow-y-auto bg-[var(--dl-surface)] p-5 shadow-2xl sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                      <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
                        <circle cx="40" cy="40" r={R} fill="none" stroke="var(--dl-line)" strokeWidth="7" />
                        <circle
                          cx="40"
                          cy="40"
                          r={R}
                          fill="none"
                          stroke={TONE[g.tone].ink}
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={CIRC}
                          strokeDashoffset={CIRC * (1 - pct / 100)}
                        />
                      </svg>
                      <span className="dl-display absolute text-[22px] tabular-nums">{pct}%</span>
                    </div>
                    <div className="min-w-0">
                      <p className="dl-eyebrow">Goal details</p>
                      <h2 className="mt-0.5 text-[26px] leading-tight">{g.name}</h2>
                      {g.why && <p className="text-[12.5px] text-[var(--dl-ink-2)]">{g.why}</p>}
                    </div>
                  </div>
                  <button
                    aria-label="Close goal drawer"
                    onClick={() => setDrawerGoalId(null)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface-2)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Milestones with toggle + delete */}
                <div className="mt-6">
                  <p className="dl-eyebrow mb-2">Milestones ({g.milestones.filter((m) => m.done).length}/{g.milestones.length})</p>
                  <ul className="space-y-1.5">
                    {g.milestones.map((m) => (
                      <li key={m.id} className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                        <button
                          onClick={() =>
                            plansStore.update((s) => ({
                              ...s,
                              goals: s.goals.map((gx) =>
                                gx.id === g.id ? { ...gx, milestones: gx.milestones.map((mx) => (mx.id === m.id ? { ...mx, done: !mx.done } : mx)) } : gx
                              ),
                            }))
                          }
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <span className="dl-check" data-on={m.done}>
                            {m.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                          </span>
                          <span className={`truncate text-[13.5px] ${m.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{m.title}</span>
                        </button>
                        <button
                          aria-label="Delete milestone"
                          onClick={() =>
                            plansStore.update((s) => ({
                              ...s,
                              goals: s.goals.map((gx) =>
                                gx.id === g.id ? { ...gx, milestones: gx.milestones.filter((mx) => mx.id !== m.id) } : gx
                              ),
                            }))
                          }
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:text-[var(--dl-coral)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!step.trim()) return;
                      plansStore.update((s) => ({
                        ...s,
                        goals: s.goals.map((gx) =>
                          gx.id === g.id ? { ...gx, milestones: [...gx.milestones, { id: uid(), title: step.trim(), done: false }] } : gx
                        ),
                      }));
                      setStep("");
                    }}
                    className="mt-2.5 flex gap-2"
                  >
                    <input className="dl-input h-9 flex-1" placeholder="Add a milestone…" value={step} onChange={(e) => setStep(e.target.value)} />
                    <button className="dl-btn dl-btn-primary dl-btn-sm h-9 px-3.5" type="submit">Add</button>
                  </form>
                </div>

                {/* Linked habits this week */}
                {linkedHabits.length > 0 && (
                  <div className="mt-6">
                    <p className="dl-eyebrow mb-2">Habits this week</p>
                    <div className="space-y-2">
                      {linkedHabits.map((h) => (
                        <div key={h.id} className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                          <span className="truncate text-[13px] font-semibold">{h.name}</span>
                          <div className="flex gap-1">
                            {["M", "T", "W", "T", "F", "S", "S"].map((lbl, idx) => (
                              <span
                                key={idx}
                                className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold"
                                style={{
                                  background: h.week[idx] ? TONE[h.tone].ink : "var(--dl-line)",
                                  color: h.week[idx] ? "#fff" : "var(--dl-ink-3)",
                                }}
                              >
                                {lbl}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Due date + Notes */}
                <div className="mt-6 space-y-3">
                  <div>
                    <label className="dl-eyebrow mb-1 block">Target date</label>
                    <input
                      type="date"
                      className="dl-input h-9"
                      value={g.due ?? ""}
                      onChange={(e) =>
                        plansStore.update((s) => ({
                          ...s,
                          goals: s.goals.map((gx) => (gx.id === g.id ? { ...gx, due: e.target.value } : gx)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="dl-eyebrow mb-1 block">Notes</label>
                    <textarea
                      className="dl-input min-h-[84px]"
                      placeholder="Jot notes about this goal…"
                      value={g.notes ?? ""}
                      onChange={(e) =>
                        plansStore.update((s) => ({
                          ...s,
                          goals: s.goals.map((gx) => (gx.id === g.id ? { ...gx, notes: e.target.value } : gx)),
                        }))
                      }
                    />
                  </div>
                </div>

                {ps.goals.length > 1 && (
                  <button
                    onClick={() => {
                      plansStore.update((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== g.id) }));
                      setDrawerGoalId(null);
                    }}
                    className="dl-btn dl-btn-ghost mt-6 w-full text-[var(--dl-coral)]"
                  >
                    <Trash2 className="h-4 w-4" /> Delete goal
                  </button>
                )}
              </motion.aside>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
