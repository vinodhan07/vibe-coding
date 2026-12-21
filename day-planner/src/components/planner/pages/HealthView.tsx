"use client";

import { useState } from "react";
import { Check, Droplet, Dumbbell, Footprints, Moon, Plus, RotateCcw, ShoppingBasket, Utensils } from "lucide-react";
import { healthStore, healthSummary, PLATE_GOAL, sleepHours, type Meal } from "../data/health";
import { fmt, uid } from "../store";
import { burst } from "../motion";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function HealthView() {
  const hs = healthStore.use();
  const [mealDay, setMealDay] = useState(0);
  const [mealName, setMealName] = useState("");
  const [mealItems, setMealItems] = useState("");
  const [groceryInput, setGroceryInput] = useState("");
  const [exName, setExName] = useState("");
  const [exSets, setExSets] = useState("3");
  const [exReps, setExReps] = useState("10 reps");

  if (!hs) return null;

  const h = healthSummary(hs);
  const waterPct = Math.min(100, (hs.water.glasses / Math.max(1, hs.water.goal)) * 100);
  const totalPct = Math.round(
    ((Math.min(1, h.glasses / h.glassGoal) +
      Math.min(1, h.steps / h.stepGoal) +
      Math.min(1, h.workoutDone / Math.max(1, h.workoutTotal)) +
      Math.min(1, h.sleepHours / 8)) /
      4) *
      100
  );

  const rings = [
    { icon: Droplet, label: `${h.glasses}/${h.glassGoal}`, pct: h.glasses / h.glassGoal, c: "#1d8fe1" },
    { icon: Footprints, label: `${(h.steps / 1000).toFixed(1)}k`, pct: h.steps / h.stepGoal, c: "#0e9f6e" },
    { icon: Dumbbell, label: `${h.workoutDone}/${h.workoutTotal}`, pct: h.workoutDone / Math.max(1, h.workoutTotal), c: "#ff7390" },
    { icon: Moon, label: `${h.sleepHours}h`, pct: h.sleepHours / 8, c: "#a48dff" },
  ];

  const activeMuscles = new Set(
    hs.workout.exercises.filter((e) => e.done > 0).flatMap((e) => e.muscles)
  );

  const plateRows = [
    { key: "veg" as const, label: "Vegetables", goal: PLATE_GOAL.veg, color: "#0e9f6e", soft: "var(--dl-mint-soft)" },
    { key: "protein" as const, label: "Protein", goal: PLATE_GOAL.protein, color: "#e5486a", soft: "var(--dl-coral-soft)" },
    { key: "grains" as const, label: "Grains", goal: PLATE_GOAL.grains, color: "#d48a00", soft: "var(--dl-amber-soft)" },
    { key: "fruit" as const, label: "Fruit", goal: PLATE_GOAL.fruit, color: "#7c5cff", soft: "var(--dl-soft-violet)" },
  ];

  const groceryItems = Array.from(
    new Set(hs.meals.filter((m) => m.on).flatMap((m) => m.items))
  ).sort();

  function addMeal(e: React.FormEvent) {
    e.preventDefault();
    if (!mealName.trim()) return;
    const items = mealItems
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    healthStore.update((s) => {
      const existing = s.meals.find((m) => m.day === mealDay);
      if (existing) {
        return {
          ...s,
          meals: s.meals.map((m) => (m.day === mealDay ? { ...m, name: mealName.trim(), items: items.length ? items : m.items, on: true } : m)),
        };
      }
      const next: Meal = { id: uid(), day: mealDay, name: mealName.trim(), items, on: true };
      return { ...s, meals: [...s.meals, next] };
    });
    setMealName("");
    setMealItems("");
  }

  function addGrocery(e: React.FormEvent) {
    e.preventDefault();
    const item = groceryInput.trim();
    if (!item) return;
    healthStore.update((s) => {
      const mon = s.meals.find((m) => m.day === 0);
      if (mon) {
        return { ...s, meals: s.meals.map((m) => (m.id === mon.id ? { ...m, on: true, items: [...m.items, item] } : m)) };
      }
      return { ...s, meals: [...s.meals, { id: uid(), day: 0, name: "Pantry", items: [item], on: true }] };
    });
    setGroceryInput("");
  }

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dl-eyebrow">Health</p>
          <h1 className="mt-1 text-[32px] leading-none sm:text-[46px]">Look after you, today</h1>
          <p className="mt-1.5 text-[13.5px] text-[var(--dl-ink-2)]">
            Water, a workout, steps, sleep and meals. Every ring fills as you go.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            {rings.map((r, i) => {
              const C = 2 * Math.PI * 16;
              return (
                <div key={i} className="flex flex-col items-center">
                  <div className="relative flex h-11 w-11 items-center justify-center">
                    <svg viewBox="0 0 40 40" className="h-11 w-11 -rotate-90">
                      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--dl-line)" strokeWidth="4" />
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        fill="none"
                        stroke={r.c}
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={C}
                        strokeDashoffset={C * (1 - Math.min(1, r.pct))}
                      />
                    </svg>
                    <r.icon className="absolute h-3.5 w-3.5" style={{ color: r.c }} />
                  </div>
                  <span className="text-[10.5px] font-semibold text-[var(--dl-ink-3)] tabular-nums">{r.label}</span>
                </div>
              );
            })}
          </div>
          <div className="dl-card px-4 py-2 text-center">
            <p className="dl-display text-[26px] leading-none tabular-nums">{totalPct}%</p>
            <p className="text-[10px] text-[var(--dl-ink-3)]">of today&apos;s rings</p>
          </div>
        </div>
      </div>

      {/* Water bottle + Gym */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Interactive 750ml Water Bottle */}
        <div className="dl-card flex flex-col items-center justify-between p-5 lg:col-span-4">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-sky-soft)", color: "var(--dl-sky)" }}>
                <Droplet className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[19px] leading-none">Water</h2>
                <p className="text-[11.5px] text-[var(--dl-ink-3)]">{hs.water.glasses} of {hs.water.goal} glasses</p>
              </div>
            </div>
            {hs.water.glasses > 0 && (
              <button
                className="dl-btn dl-btn-ghost dl-btn-sm rounded-full"
                onClick={() => healthStore.update((s) => ({ ...s, water: { ...s.water, glasses: Math.max(0, s.water.glasses - 1) } }))}
              >
                <RotateCcw className="h-3 w-3" /> Undo
              </button>
            )}
          </div>

          <button
            onClick={(e) => {
              const d = new Date();
              healthStore.update((s) => ({
                ...s,
                water: { ...s.water, glasses: Math.min(s.water.goal + 4, s.water.glasses + 1), last: d.getHours() * 60 + d.getMinutes() },
              }));
              burst(e.clientX, e.clientY, { count: 8 });
            }}
            className="group my-4 flex flex-col items-center focus:outline-none"
            title="Tap bottle to drink a glass"
          >
            <svg viewBox="0 0 120 210" className="h-48 w-28 transition-transform group-hover:scale-105">
              <rect x="44" y="8" width="32" height="14" rx="4" fill="#3451e8" />
              <rect x="22" y="26" width="76" height="172" rx="22" fill="none" stroke="var(--dl-line-2)" strokeWidth="4" />
              <clipPath id="bottleClip">
                <rect x="24" y="28" width="72" height="168" rx="20" />
              </clipPath>
              <g clipPath="url(#bottleClip)">
                <rect
                  x="24"
                  y={196 - (168 * waterPct) / 100}
                  width="72"
                  height={(168 * waterPct) / 100}
                  fill="#4aaef5"
                  className="transition-all duration-500"
                />
              </g>
              <text x="60" y="122" textAnchor="middle" className="fill-[var(--dl-ink)] text-[14px] font-semibold">
                750 ml
              </text>
            </svg>
          </button>

          <div className="flex flex-wrap justify-center gap-1.5">
            {Array.from({ length: hs.water.goal }, (_, i) => (
              <Droplet
                key={i}
                className="h-4 w-4 transition-colors"
                style={{
                  color: i < hs.water.glasses ? "var(--dl-sky)" : "var(--dl-line-2)",
                  fill: i < hs.water.glasses ? "var(--dl-sky)" : "transparent",
                }}
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] text-[var(--dl-ink-3)]">Tap the bottle to log a glass</p>
        </div>

        {/* Gym + Muscle Diagram */}
        <div className="dl-card p-5 lg:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-coral-soft)", color: "var(--dl-coral)" }}>
                <Dumbbell className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[19px] leading-none">Gym</h2>
                <p className="text-[11.5px] text-[var(--dl-ink-3)]">
                  {hs.workout.name} · {h.workoutDone} of {h.workoutTotal} sets
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--dl-surface-2)]">
            <div
              className="h-full rounded-full bg-[var(--dl-coral)] transition-all duration-500"
              style={{ width: `${(h.workoutDone / Math.max(1, h.workoutTotal)) * 100}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="space-y-2.5 md:col-span-8">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!exName.trim()) return;
                  healthStore.update((s) => ({
                    ...s,
                    workout: {
                      ...s.workout,
                      exercises: [
                        ...s.workout.exercises,
                        { id: uid(), name: exName.trim(), sets: Math.max(1, Number(exSets) || 3), reps: exReps.trim() || "10 reps", done: 0, muscles: ["core"] },
                      ],
                    },
                  }));
                  setExName("");
                }}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <input className="dl-input h-9 flex-1" placeholder="Add exercise (e.g. Push-ups)…" value={exName} onChange={(e) => setExName(e.target.value)} />
                <input className="dl-input h-9 sm:w-16" type="number" min={1} max={10} value={exSets} onChange={(e) => setExSets(e.target.value)} aria-label="Sets" />
                <input className="dl-input h-9 sm:w-28" placeholder="10 reps" value={exReps} onChange={(e) => setExReps(e.target.value)} aria-label="Reps" />
                <button className="dl-btn dl-btn-primary dl-btn-sm h-9 px-3.5" type="submit">Add</button>
              </form>
              {hs.workout.exercises.length === 0 ? (
                <p className="rounded-2xl border border-dashed py-6 text-center text-[13px] text-[var(--dl-ink-3)]" style={{ borderColor: "var(--dl-line)" }}>
                  No exercises added yet. Add one above to start tracking sets.
                </p>
              ) : (
                hs.workout.exercises.map((ex, idx) => (
                <div key={ex.id} className="flex flex-col items-start gap-2.5 rounded-2xl border px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-2.5" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold" style={{ background: "var(--dl-surface)", color: "var(--dl-ink-2)" }}>
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className={`truncate text-[13.5px] font-semibold ${ex.done >= ex.sets ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{ex.name}</p>
                      <p className="text-[11px] text-[var(--dl-ink-3)]">{ex.sets} × {ex.reps}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pl-9 sm:pl-0">
                    {Array.from({ length: ex.sets }, (_, sIdx) => {
                      const on = sIdx < ex.done;
                      return (
                        <button
                          key={sIdx}
                          aria-label={`${ex.name} set ${sIdx + 1}`}
                          onClick={(e) => {
                            const nextDone = on ? sIdx : sIdx + 1;
                            if (!on) burst(e.clientX, e.clientY, { count: 6 });
                            healthStore.update((s) => ({
                              ...s,
                              workout: {
                                ...s.workout,
                                exercises: s.workout.exercises.map((x) => (x.id === ex.id ? { ...x, done: nextDone } : x)),
                              },
                            }));
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-full border text-[12px] font-semibold transition-colors sm:h-7 sm:w-7 sm:text-[11px]"
                          style={{
                            borderColor: on ? "var(--dl-coral)" : "var(--dl-line-2)",
                            background: on ? "var(--dl-coral)" : "transparent",
                            color: on ? "#fff" : "var(--dl-ink-3)",
                          }}
                        >
                          {on ? <Check className="h-3.5 w-3.5" /> : sIdx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
              )}
            </div>

            {/* Muscle SVG */}
            <div className="flex flex-col items-center justify-center rounded-2xl border p-3 md:col-span-4" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
              <p className="dl-eyebrow mb-2">This week</p>
              <svg viewBox="0 0 120 180" className="h-44 w-28">
                <circle cx="60" cy="22" r="14" fill="#eef1fb" />
                <rect x="38" y="42" width="44" height="58" rx="12" fill="#eef1fb" />
                <circle cx="34" cy="48" r="9" fill={activeMuscles.has("shoulders") ? "#f0ae35" : "#4a5272"} />
                <circle cx="86" cy="48" r="9" fill={activeMuscles.has("shoulders") ? "#f0ae35" : "#4a5272"} />
                <rect x="42" y="46" width="16" height="14" rx="4" fill={activeMuscles.has("chest") ? "#ff7390" : "#8790b0"} />
                <rect x="62" y="46" width="16" height="14" rx="4" fill={activeMuscles.has("chest") ? "#ff7390" : "#8790b0"} />
                <rect x="47" y="64" width="26" height="30" rx="5" fill={activeMuscles.has("core") ? "#22b883" : "#8790b0"} />
                <rect x="24" y="60" width="10" height="38" rx="5" fill={activeMuscles.has("arms") ? "#a48dff" : "#4a5272"} />
                <rect x="86" y="60" width="10" height="38" rx="5" fill={activeMuscles.has("arms") ? "#a48dff" : "#4a5272"} />
                <rect x="41" y="106" width="15" height="60" rx="7" fill={activeMuscles.has("legs") ? "#5f78ff" : "#4a5272"} />
                <rect x="64" y="106" width="15" height="60" rx="7" fill={activeMuscles.has("legs") ? "#5f78ff" : "#4a5272"} />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Steps + Sleep */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="dl-card flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center sm:gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Footprints className="h-4 w-4 text-[var(--dl-mint)]" />
              <h2 className="text-[19px] leading-none">Steps</h2>
            </div>
            <p className="dl-display mt-2 text-[32px] leading-none tabular-nums sm:text-[34px]">
              {hs.steps.today.toLocaleString()} <span className="text-[15px] text-[var(--dl-ink-3)]">/ {hs.steps.goal.toLocaleString()}</span>
            </p>
            <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">
              {hs.steps.today >= hs.steps.goal ? "Daily step goal reached" : `${(hs.steps.goal - hs.steps.today).toLocaleString()} steps to go`}
            </p>
          </div>
          <button
            className="dl-btn dl-btn-primary w-full rounded-full sm:w-auto"
            onClick={(e) => {
              burst(e.clientX, e.clientY, { count: 10 });
              healthStore.update((s) => ({ ...s, steps: { ...s.steps, today: s.steps.today + 1500 } }));
            }}
          >
            <Plus className="h-4 w-4" /> Log a walk
          </button>
        </div>

        <div className="dl-card flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center sm:gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-[var(--dl-violet)]" />
              <h2 className="text-[19px] leading-none">Sleep</h2>
            </div>
            <p className="dl-display mt-2 text-[32px] leading-none tabular-nums sm:text-[34px]">
              {sleepHours(hs.sleep.bed, hs.sleep.wake)}h
            </p>
            <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">
              Bed {fmt(hs.sleep.bed)} · Wake {fmt(hs.sleep.wake)}
            </p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <button
              className="dl-btn dl-btn-ghost dl-btn-sm w-full sm:w-auto"
              onClick={() => healthStore.update((s) => ({ ...s, sleep: { ...s.sleep, wake: (s.sleep.wake + 30) % 1440 } }))}
            >
              +30m wake
            </button>
          </div>
        </div>
      </div>

      {/* Today's plate + This week's meals */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="dl-card p-5 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-mint-soft)", color: "var(--dl-mint)" }}>
              <Utensils className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[19px] leading-none">Today&apos;s plate</h2>
              <p className="text-[11.5px] text-[var(--dl-ink-3)]">Tap to log portions</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {plateRows.map((p) => {
              const val = hs.plate[p.key];
              return (
                <button
                  key={p.key}
                  onClick={(e) => {
                    const next = val >= p.goal ? 0 : val + 1;
                    if (next === p.goal) burst(e.clientX, e.clientY, { count: 6 });
                    healthStore.update((s) => ({ ...s, plate: { ...s.plate, [p.key]: next } }));
                  }}
                  className="flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors hover:border-[var(--dl-primary)]"
                  style={{ borderColor: "var(--dl-line)", background: val >= p.goal ? p.soft : "var(--dl-surface-2)" }}
                >
                  <span className="text-[12.5px] font-semibold" style={{ color: val >= p.goal ? p.color : "var(--dl-ink)" }}>
                    {p.label}
                  </span>
                  <span className="dl-display mt-2 text-[24px] leading-none tabular-nums">
                    {val}/{p.goal}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="dl-card p-5 lg:col-span-7">
          <h2 className="text-[19px] leading-none">This week&apos;s meals</h2>
          <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">Add a meal and ingredients to fill your grocery list</p>

          <form onSubmit={addMeal} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <select className="dl-input dl-select h-9 sm:w-24" value={mealDay} onChange={(e) => setMealDay(Number(e.target.value))}>
              {DAYS.map((d, i) => (
                <option key={d} value={i}>{d}</option>
              ))}
            </select>
            <input className="dl-input h-9 flex-1" placeholder="Meal name (e.g. Lentil soup)…" value={mealName} onChange={(e) => setMealName(e.target.value)} />
            <input className="dl-input h-9 flex-1" placeholder="Ingredients (comma-separated)…" value={mealItems} onChange={(e) => setMealItems(e.target.value)} />
            <button className="dl-btn dl-btn-primary h-9 px-3.5" type="submit">Save</button>
          </form>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {DAYS.map((d, idx) => {
              const m = hs.meals.find((x) => x.day === idx);
              return (
                <button
                  key={d}
                  onClick={() => {
                    if (!m) {
                      setMealDay(idx);
                      return;
                    }
                    healthStore.update((s) => ({
                      ...s,
                      meals: s.meals.map((x) => (x.id === m.id ? { ...x, on: !x.on } : x)),
                    }));
                  }}
                  className="flex min-h-[76px] flex-col justify-between rounded-2xl border p-2.5 text-left transition-colors"
                  style={{
                    borderColor: m?.on ? "var(--dl-mint)" : "var(--dl-line)",
                    background: m?.on ? "var(--dl-mint-soft)" : "var(--dl-surface-2)",
                  }}
                >
                  <span className="text-[10.5px] font-bold uppercase text-[var(--dl-ink-3)]">{d}</span>
                  <span className="mt-1 line-clamp-2 text-[12px] font-semibold leading-tight">
                    {m ? m.name : "Tap to plan"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grocery list */}
      <div className="dl-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-amber-soft)", color: "var(--dl-amber)" }}>
              <ShoppingBasket className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[19px] leading-none">Grocery list</h2>
              <p className="text-[11.5px] text-[var(--dl-ink-3)]">Made from this week&apos;s meal plan</p>
            </div>
          </div>

          <form onSubmit={addGrocery} className="flex w-full gap-2 sm:w-auto">
            <input className="dl-input h-9 sm:w-56" placeholder="Add grocery item…" value={groceryInput} onChange={(e) => setGroceryInput(e.target.value)} />
            <button className="dl-btn dl-btn-ghost dl-btn-sm h-9 px-3" type="submit">Add</button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {groceryItems.length === 0 ? (
            <p className="text-[13px] text-[var(--dl-ink-3)]">Add ingredients to your weekly meals or type an item above.</p>
          ) : (
            groceryItems.map((item) => {
              const isBought = hs.bought.includes(item);
              return (
                <button
                  key={item}
                  onClick={() =>
                    healthStore.update((s) => ({
                      ...s,
                      bought: isBought ? s.bought.filter((x) => x !== item) : [...s.bought, item],
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${isBought ? "line-through opacity-55" : ""}`}
                  style={{
                    borderColor: isBought ? "var(--dl-mint)" : "var(--dl-line)",
                    background: isBought ? "var(--dl-mint-soft)" : "var(--dl-surface-2)",
                  }}
                >
                  {isBought && <Check className="h-3.5 w-3.5 text-[var(--dl-mint)]" />}
                  {item}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
