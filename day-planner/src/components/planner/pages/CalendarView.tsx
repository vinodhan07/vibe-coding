"use client";

import { useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Clock, GripVertical, Plus, Sparkles, X } from "lucide-react";
import { calendarStore, iso, KINDS, KIND_TONE, type CalEvent, type Kind } from "../data/calendar";
import { fmt, TONE, uid, update as updateDay, useDay, type Tone } from "../store";
import { weeklyReview } from "../WeeklyReview";

const VISIBLE_KINDS = KINDS.filter((k) => k.id !== "money" && k.id !== "family");
const TIME_SLOTS = [
  { label: "All day", value: "" },
  ...Array.from({ length: 15 }, (_, i) => {
    const hh = i + 7;
    return { label: `${String(hh).padStart(2, "0")}:00`, value: String(hh * 60) };
  }),
];

export default function CalendarView() {
  const cal = calendarStore.use();
  const day = useDay();
  const [view, setView] = useState<"month" | "week">("month");
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => iso(new Date()));
  const [kindFilter, setKindFilter] = useState<Kind | null>(null);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<Kind>("me");
  const [isTask, setIsTask] = useState(false);
  const [startMin, setStartMin] = useState("");
  const [endDate, setEndDate] = useState("");
  const [weekly, setWeekly] = useState(false);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const todayKey = iso(new Date());
  const monthLabel = cursor.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  const cells = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const first = new Date(y, m, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const start = new Date(y, m, 1 - startOffset);
    return Array.from({ length: 35 }, (_, i) => {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      return {
        key: iso(d),
        num: d.getDate(),
        label: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
        inMonth: d.getMonth() === m,
        isToday: iso(d) === todayKey,
      };
    });
  }, [cursor, todayKey]);

  const weekCells = useMemo(() => {
    const d = new Date(selected + "T12:00:00");
    const off = (d.getDay() + 6) % 7;
    const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - off);
    return Array.from({ length: 7 }, (_, i) => {
      const c = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      return {
        key: iso(c),
        short: c.toLocaleDateString("en-GB", { weekday: "short" }),
        label: c.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
        num: c.getDate(),
        isToday: iso(c) === todayKey,
      };
    });
  }, [selected, todayKey]);

  if (!cal) return null;

  // Merge Today's timeline blocks ("Your day") into today's Calendar view so both stay in sync.
  const blockToneToKind = (t: Tone): Kind =>
    t === "green" ? "health" : t === "pink" ? "family" : t === "coral" ? "trip" : t === "blue" ? "work" : "me";

  const todayBlockEvents: (CalEvent & { fromTodayBlock?: boolean })[] = (day?.blocks ?? []).map((b) => ({
    id: `block-${b.id}`,
    title: b.title,
    date: todayKey,
    start: b.start,
    end: b.end,
    kind: blockToneToKind(b.tone),
    where: b.where,
    task: false,
    done: b.done,
    fromTodayBlock: true,
  }));

  const allEvents: (CalEvent & { fromTodayBlock?: boolean })[] = [
    ...cal.events,
    ...todayBlockEvents.filter(
      (be) => !cal.events.some((ce) => ce.date === todayKey && ce.title.toLowerCase() === be.title.toLowerCase() && ce.start === be.start)
    ),
  ];

  const visibleEvents = kindFilter ? allEvents.filter((e) => e.kind === kindFilter) : allEvents;
  const dayEvents = visibleEvents.filter((e) => e.date === selected);

  const kindCounts = VISIBLE_KINDS.map((k) => ({
    ...k,
    count: allEvents.filter((e) => e.kind === k.id).length,
  }));

  const unscheduledTasks = (day?.tasks ?? []).filter((t) => !t.done).slice(0, 6);

  const upcoming = [...visibleEvents]
    .filter((e) => e.date >= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.start ?? 0) - (b.start ?? 0))
    .slice(0, 8);

  function addEvent(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const start = startMin ? Number(startMin) : undefined;
    const targetEnd = endDate && endDate >= selected ? endDate : selected;
    const daysToAdd: string[] = [];
    const cur = new Date(selected + "T12:00:00");
    const last = new Date(targetEnd + "T12:00:00");
    for (let i = 0; i < 31 && cur <= last; i++) {
      daysToAdd.push(iso(cur));
      cur.setDate(cur.getDate() + 1);
    }

    calendarStore.update((s) => ({
      ...s,
      events: [
        ...s.events,
        ...daysToAdd.map((dateKey) => ({
          id: uid(),
          title: trimmed,
          date: dateKey,
          start,
          end: start != null ? start + 60 : undefined,
          kind,
          weekly,
          task: isTask,
          done: false,
        })),
      ],
    }));

    if (daysToAdd.includes(todayKey) && start != null && !isTask) {
      updateDay((s) => ({
        ...s,
        blocks: [...s.blocks, { id: uid(), title: trimmed, start, end: start + 60, tone: KIND_TONE[kind] }],
      }));
    }
    setTitle("");
    setStartMin("");
    setEndDate("");
    setWeekly(false);
  }

  function handleDropOnDate(dataRaw: string, dateKey: string) {
    try {
      const payload = JSON.parse(dataRaw);
      if (payload?.type === "event") {
        if (payload.fromTodayBlock) {
          const block = (day?.blocks ?? []).find((b) => `block-${b.id}` === payload.id);
          if (!block || dateKey === todayKey) return;
          updateDay((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== block.id) }));
          calendarStore.update((s) => ({
            ...s,
            events: [
              ...s.events,
              { id: uid(), title: block.title, date: dateKey, start: block.start, end: block.end, kind: blockToneToKind(block.tone), task: false, done: block.done },
            ],
          }));
        } else {
          calendarStore.update((s) => ({
            ...s,
            events: s.events.map((ev) => (ev.id === payload.id ? { ...ev, date: dateKey } : ev)),
          }));
        }
        return;
      }
      if (payload?.type === "task" && payload.title) {
        scheduleTaskOnDate(payload.title, dateKey);
        return;
      }
    } catch {
      if (dataRaw) scheduleTaskOnDate(dataRaw, dateKey);
    }
  }

  function scheduleTaskOnDate(taskTitle: string, dateKey: string) {
    calendarStore.update((s) => ({
      ...s,
      events: [
        ...s.events,
        { id: uid(), title: taskTitle, date: dateKey, kind: "work", task: true, done: false },
      ],
    }));
  }

  function daysAwayLabel(dateKey: string) {
    const a = new Date(todayKey + "T00:00:00").getTime();
    const b = new Date(dateKey + "T00:00:00").getTime();
    const diff = Math.round((b - a) / 86_400_000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    return `${diff}d`;
  }

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dl-eyebrow">Calendar</p>
          <h1 className="mt-1 text-[32px] leading-none sm:text-[46px]">Every date, one place.</h1>
          <p className="mt-1.5 text-[13.5px] text-[var(--dl-ink-2)]">
            Your events and tasks in one month or week view. Tap or drag onto any day.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border p-1" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface)" }}>
            {(["month", "week"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className="rounded-full px-3.5 py-1 text-[12.5px] font-semibold capitalize transition-colors"
                style={{
                  background: view === v ? "var(--dl-primary)" : "transparent",
                  color: view === v ? "#fff" : "var(--dl-ink-2)",
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            className="dl-btn dl-btn-ghost dl-btn-sm rounded-full px-3.5"
            onClick={() => {
              const n = new Date();
              setSelected(todayKey);
              setCursor(new Date(n.getFullYear(), n.getMonth(), 1));
            }}
          >
            Today
          </button>
          <button className="dl-btn dl-btn-ai dl-btn-sm rounded-full px-4" onClick={() => weeklyReview.open()}>
            <Sparkles className="h-3.5 w-3.5" /> Weekly review
          </button>
        </div>
      </div>

      {/* Main calendar card */}
      <div className="dl-card p-3.5 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex items-center gap-2">
            <button
              aria-label="Previous month"
              onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border hover:border-[var(--dl-primary)] sm:h-8 sm:w-8"
              style={{ borderColor: "var(--dl-line)" }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              aria-label="Next month"
              onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border hover:border-[var(--dl-primary)] sm:h-8 sm:w-8"
              style={{ borderColor: "var(--dl-line)" }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <h2 className="ml-1 text-[22px] leading-none sm:text-[26px]">{monthLabel}</h2>
          </div>

          {/* Clickable category filter chips with counts */}
          <div className="flex flex-wrap gap-1.5">
            {kindCounts.map((k) => {
              const active = kindFilter === k.id;
              return (
                <button
                  key={k.id}
                  onClick={() => setKindFilter((prev) => (prev === k.id ? null : k.id))}
                  className="dl-chip cursor-pointer transition-all"
                  style={{
                    background: active ? TONE[k.tone].ink : TONE[k.tone].soft,
                    color: active ? "#fff" : TONE[k.tone].ink,
                    opacity: kindFilter && !active ? 0.55 : 1,
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: active ? "#fff" : TONE[k.tone].ink }} />
                  {k.label}
                  <span className="opacity-75 tabular-nums">{k.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Draggable unscheduled tasks tray */}
        {unscheduledTasks.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-2xl border px-3 py-2" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
            <span className="mr-1 text-[11px] font-semibold text-[var(--dl-ink-3)] uppercase">Drag to a day:</span>
            {unscheduledTasks.map((t) => (
              <button
                key={t.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", t.title)}
                onClick={() => scheduleTaskOnDate(t.title, selected)}
                title="Drag onto a day or tap to add to selected day"
                className="inline-flex cursor-grab items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-medium hover:border-[var(--dl-primary)]"
                style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface)" }}
              >
                <GripVertical className="h-3 w-3 text-[var(--dl-ink-3)]" />
                <span className="max-w-[160px] truncate">{t.title}</span>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[10px] font-semibold tracking-wider text-[var(--dl-ink-3)] uppercase sm:gap-2 sm:text-[11px]">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d}>
              <span className="sm:hidden">{d.slice(0, 1)}</span>
              <span className="hidden sm:inline">{d}</span>
            </div>
          ))}
        </div>

        {view === "month" ? (
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {cells.map((cell) => {
              const evs = visibleEvents.filter((e) => e.date === cell.key);
              const isSel = cell.key === selected;
              const isDrag = dragOverKey === cell.key;
              return (
                <div
                  key={cell.key}
                  onClick={() => setSelected(cell.key)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverKey(cell.key);
                  }}
                  onDragLeave={() => setDragOverKey(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverKey(null);
                    const dataRaw = e.dataTransfer.getData("text/plain");
                    if (dataRaw) handleDropOnDate(dataRaw, cell.key);
                  }}
                  className="group relative flex min-h-[54px] min-w-0 cursor-pointer flex-col items-center rounded-xl border p-1 text-center transition-colors sm:min-h-[96px] sm:items-start sm:rounded-2xl sm:p-2 sm:text-left"
                  style={{
                    borderColor: isDrag ? "var(--dl-mint)" : isSel ? "var(--dl-primary)" : "var(--dl-line)",
                    background: isSel ? "var(--dl-primary-soft)" : "var(--dl-surface-2)",
                    opacity: cell.inMonth ? 1 : 0.45,
                  }}
                >
                  <div className="flex w-full items-center justify-center sm:justify-between">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums"
                      style={{
                        background: cell.isToday ? "var(--dl-primary)" : "transparent",
                        color: cell.isToday ? "#fff" : "var(--dl-ink)",
                      }}
                    >
                      {cell.num}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add to ${cell.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(cell.key);
                        setTimeout(() => inputRef.current?.focus(), 20);
                      }}
                      className="hidden h-5 w-5 items-center justify-center rounded-full text-[var(--dl-ink-3)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--dl-surface)] hover:text-[var(--dl-primary)] sm:inline-flex"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Compact dots on mobile */}
                  {evs.length > 0 && (
                    <div className="mt-1 flex flex-wrap justify-center gap-1 sm:hidden">
                      {evs.slice(0, 3).map((ev) => (
                        <span
                          key={ev.id}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: TONE[KIND_TONE[ev.kind]].ink }}
                        />
                      ))}
                    </div>
                  )}

                  {/* Text event pills on tablet/desktop (draggable between days!) */}
                  <div className="mt-1.5 hidden w-full flex-col gap-1 sm:flex">
                    {evs.slice(0, 2).map((ev) => (
                      <span
                        key={ev.id}
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation();
                          e.dataTransfer.setData("text/plain", JSON.stringify({ type: "event", id: ev.id, fromTodayBlock: !!ev.fromTodayBlock }));
                        }}
                        title="Drag to another day to reschedule"
                        className={`cursor-grab truncate rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold active:cursor-grabbing ${ev.done ? "line-through opacity-60" : ""}`}
                        style={{ background: TONE[KIND_TONE[ev.kind]].soft, color: TONE[KIND_TONE[ev.kind]].ink }}
                      >
                        {ev.start != null ? `${fmt(ev.start)} ` : ""}
                        {ev.title}
                      </span>
                    ))}
                    {evs.length > 2 && <span className="text-[10px] text-[var(--dl-ink-3)]">+{evs.length - 2} more</span>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
            {weekCells.map((cell) => {
              const evs = visibleEvents.filter((e) => e.date === cell.key);
              const isSel = cell.key === selected;
              return (
                <div
                  key={cell.key}
                  onClick={() => setSelected(cell.key)}
                  className="flex min-h-[72px] cursor-pointer flex-col rounded-2xl border p-3 text-left transition-colors sm:min-h-[150px]"
                  style={{
                    borderColor: isSel ? "var(--dl-primary)" : "var(--dl-line)",
                    background: isSel ? "var(--dl-primary-soft)" : "var(--dl-surface-2)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--dl-ink-3)]">{cell.short}</span>
                    <button
                      type="button"
                      aria-label={`Add to ${cell.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(cell.key);
                        setTimeout(() => inputRef.current?.focus(), 20);
                      }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface)] hover:text-[var(--dl-primary)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="dl-display text-[24px] leading-tight tabular-nums">{cell.num}</span>
                  <div className="mt-2 w-full space-y-1">
                    {evs.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-lg px-2 py-1 text-[11px] font-semibold"
                        style={{ background: TONE[KIND_TONE[ev.kind]].soft, color: TONE[KIND_TONE[ev.kind]].ink }}
                      >
                        <p className={`truncate ${ev.done ? "line-through opacity-60" : ""}`}>{ev.title}</p>
                        {ev.start != null && <p className="text-[10px] opacity-80">{fmt(ev.start)}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom 2-column: Selected Day Agenda + Inline Add | Coming Up */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="dl-card p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[22px] leading-none">
                {selected === todayKey
                  ? "Today"
                  : new Date(selected + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
              </h3>
              <p className="mt-1 text-[12.5px] text-[var(--dl-ink-3)]">
                {dayEvents.length === 0 ? "Open day" : `${dayEvents.length} item${dayEvents.length === 1 ? "" : "s"}`}
              </p>
            </div>
            <div className="inline-flex rounded-full border p-0.5" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
              <button
                type="button"
                onClick={() => setIsTask(false)}
                className="rounded-full px-3 py-1 text-[11.5px] font-semibold"
                style={{ background: !isTask ? "var(--dl-primary)" : "transparent", color: !isTask ? "#fff" : "var(--dl-ink-2)" }}
              >
                Event
              </button>
              <button
                type="button"
                onClick={() => setIsTask(true)}
                className="rounded-full px-3 py-1 text-[11.5px] font-semibold"
                style={{ background: isTask ? "var(--dl-primary)" : "transparent", color: isTask ? "#fff" : "var(--dl-ink-2)" }}
              >
                Task
              </button>
            </div>
          </div>

          <form onSubmit={addEvent} className="mt-3 space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                ref={inputRef}
                className="dl-input h-10 flex-1"
                placeholder={selected === todayKey ? "Add to today…" : `Add to ${selected}…`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <button className="dl-btn dl-btn-primary h-10 shrink-0 px-4" type="submit">
                <Plus className="h-4 w-4" /> {isTask ? "Add task" : "Add event"}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select aria-label="Kind" className="dl-input dl-select h-9 w-28 text-[12.5px]" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
                {VISIBLE_KINDS.map((k) => (
                  <option key={k.id} value={k.id}>{k.label}</option>
                ))}
              </select>
              <select aria-label="Start time" className="dl-input dl-select h-9 w-28 text-[12.5px]" value={startMin} onChange={(e) => setStartMin(e.target.value)}>
                {TIME_SLOTS.map((t) => (
                  <option key={t.label} value={t.value}>{t.label}</option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 text-[11.5px] text-[var(--dl-ink-3)]">
                <span>Until</span>
                <input
                  type="date"
                  aria-label="End date"
                  min={selected}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="dl-input h-9 w-36 text-[12px]"
                />
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium" style={{ borderColor: "var(--dl-line)", background: weekly ? "var(--dl-primary-soft)" : "var(--dl-surface-2)" }}>
                <input type="checkbox" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} className="accent-[var(--dl-primary)]" />
                Weekly
              </label>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {dayEvents.length === 0 ? (
              <p className="rounded-2xl border border-dashed py-6 text-center text-[13px] text-[var(--dl-ink-3)]" style={{ borderColor: "var(--dl-line)" }}>
                Nothing scheduled on this day yet.
              </p>
            ) : (
              dayEvents.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {ev.task ? (
                      <button
                        aria-label={ev.done ? "Mark not done" : "Mark done"}
                        onClick={() =>
                          calendarStore.update((s) => ({
                            ...s,
                            events: s.events.map((x) => (x.id === ev.id ? { ...x, done: !x.done } : x)),
                          }))
                        }
                        className="dl-check"
                        data-on={!!ev.done}
                      >
                        {ev.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>
                    ) : (
                      <span className="h-7 w-1 shrink-0 rounded-full" style={{ background: TONE[KIND_TONE[ev.kind]].ink }} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-[13.5px] font-semibold ${ev.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{ev.title}</p>
                      <p className="flex items-center gap-1.5 text-[11.5px] text-[var(--dl-ink-3)] tabular-nums">
                        {ev.start != null ? (
                          <>
                            <Clock className="h-3 w-3 shrink-0" /> {fmt(ev.start)}
                          </>
                        ) : (
                          "All day"
                        )}
                        <span>· {VISIBLE_KINDS.find((k) => k.id === ev.kind)?.label ?? ev.kind}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    aria-label="Delete event"
                    onClick={() => {
                      if (ev.fromTodayBlock) {
                        const blockId = ev.id.replace(/^block-/, "");
                        updateDay((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== blockId) }));
                      } else {
                        calendarStore.update((s) => ({ ...s, events: s.events.filter((x) => x.id !== ev.id) }));
                      }
                    }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:text-[var(--dl-coral)] sm:h-8 sm:w-8"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Coming up panel */}
        <div className="dl-card p-5 lg:col-span-5">
          <h3 className="text-[22px] leading-none">Coming up</h3>
          <p className="mt-1 text-[12.5px] text-[var(--dl-ink-3)]">Next scheduled events and dated tasks</p>

          <div className="mt-4 space-y-2">
            {upcoming.length === 0 ? (
              <p className="rounded-2xl border border-dashed py-6 text-center text-[13px] text-[var(--dl-ink-3)]" style={{ borderColor: "var(--dl-line)" }}>
                Your upcoming schedule is clear.
              </p>
            ) : (
              upcoming.map((ev) => {
                const d = new Date(ev.date + "T12:00:00");
                return (
                  <button
                    key={ev.id}
                    onClick={() => setSelected(ev.date)}
                    className="dl-row flex w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left"
                    style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl" style={{ background: TONE[KIND_TONE[ev.kind]].soft, color: TONE[KIND_TONE[ev.kind]].ink }}>
                        <span className="text-[9px] font-bold uppercase">{d.toLocaleDateString("en-GB", { month: "short" })}</span>
                        <span className="text-[13px] font-bold leading-none tabular-nums">{d.getDate()}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold">{ev.title}</p>
                        <p className="text-[11px] text-[var(--dl-ink-3)] tabular-nums">
                          {ev.start != null ? fmt(ev.start) : "All day"} · {ev.task ? "Task" : "Event"}
                        </p>
                      </div>
                    </div>
                    <span className="dl-chip dl-chip-grey shrink-0 tabular-nums">{daysAwayLabel(ev.date)}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
