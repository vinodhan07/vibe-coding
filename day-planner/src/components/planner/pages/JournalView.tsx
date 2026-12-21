"use client";

import { useState } from "react";
import { BookHeart, BookOpen, ChevronLeft, ChevronRight, Flame, Flower2, PenLine, Plus, Search, Sprout, Trash2, TrendingUp, X } from "lucide-react";
import { iso, journalStore, journalSummary, MOOD_COLOR, MOOD_WORDS } from "../data/journal";
import { bookById, libraryStore, readPages } from "../data/library";
import { uid } from "../store";
import { burst } from "../motion";

export default function JournalView() {
  const js = journalStore.use();
  const ls = libraryStore.use();
  const currentBook = ls ? bookById(ls, ls.currentId) : null;
  const todayKey = iso(new Date());
  const [gratDate, setGratDate] = useState(todayKey);
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [line3, setLine3] = useState("");
  const [writing, setWriting] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  if (!js) return null;

  const summary = journalSummary(js);
  const gratLog = js.days[gratDate];
  const recentDays = Object.entries(js.days)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30);

  const avgMood = recentDays.length
    ? (recentDays.reduce((s, [, d]) => s + d.mood, 0) / recentDays.length).toFixed(1)
    : "—";
  const goodDays = recentDays.filter(([, d]) => d.mood >= 4).length;

  const allTags = Array.from(new Set(js.entries.flatMap((e) => e.tags)));
  const year = new Date().getFullYear();
  const yearDays = Array.from({ length: 365 }, (_, i) => {
    const d = new Date(year, 0, 1 + i);
    const k = iso(d);
    return { key: k, label: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), log: js.days[k] };
  });

  function shiftGratDate(delta: number) {
    const d = new Date(gratDate + "T12:00:00");
    d.setDate(d.getDate() + delta);
    setGratDate(iso(d));
  }

  function saveGratitude(e: React.FormEvent) {
    e.preventDefault();
    const lines = [line1.trim(), line2.trim(), line3.trim()].filter(Boolean);
    if (lines.length === 0) return;
    journalStore.update((s) => ({
      ...s,
      days: {
        ...s.days,
        [gratDate]: { mood: s.days[gratDate]?.mood ?? 4, grat: lines },
      },
    }));
    setLine1("");
    setLine2("");
    setLine3("");
  }

  function saveEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const tags = tagsInput
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : `#${t}`));
    journalStore.update((s) => ({
      ...s,
      entries: [
        { id: uid(), date: todayKey, title: title.trim(), text: body.trim(), mood: 4, tags },
        ...s.entries,
      ],
    }));
    setTitle("");
    setBody("");
    setTagsInput("");
    setWriting(false);
  }

  const filtered = js.entries.filter((en) => {
    const matchesTag = !activeTag || en.tags.includes(activeTag);
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      en.title.toLowerCase().includes(q) ||
      en.text.toLowerCase().includes(q) ||
      en.tags.some((t) => t.toLowerCase().includes(q));
    return matchesTag && matchesQuery;
  });

  const seeds = js.garden ?? 0;

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dl-eyebrow">Journal</p>
          <h1 className="mt-1 text-[32px] leading-none sm:text-[46px]">Notes to future you</h1>
          <p className="mt-1.5 text-[13.5px] text-[var(--dl-ink-2)]">
            How you feel, three good things, and a few lines for future you.
          </p>
        </div>

        <span className="dl-card inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold">
          <Flame className="h-4 w-4 text-[var(--dl-coral)]" /> {summary.streak} day gratitude streak
        </span>
      </div>

      {/* Currently reading book synced from Library */}
      {currentBook && (
        <div className="dl-card flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl" style={{ background: "var(--dl-primary-soft)", color: "var(--dl-primary)" }}>
              <BookOpen className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[var(--dl-ink-3)] uppercase">Currently reading</p>
              <p className="truncate text-[16px] font-semibold">{currentBook.title}</p>
              <p className="text-[12px] text-[var(--dl-ink-2)] tabular-nums">
                {currentBook.author} · Page {currentBook.page} of {currentBook.pages} ({Math.round((currentBook.page / Math.max(1, currentBook.pages)) * 100)}%)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="dl-btn dl-btn-primary dl-btn-sm rounded-full px-4"
              onClick={(e) => {
                readPages(10);
                burst(e.clientX, e.clientY, { count: 8 });
              }}
            >
              +10 pages
            </button>
            <a href="#library" className="dl-btn dl-btn-ghost dl-btn-sm rounded-full px-3.5">
              Open Library
            </a>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Three good things with Previous day / Today / Next day */}
        <form onSubmit={saveGratitude} className="dl-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-coral-soft)", color: "var(--dl-coral)" }}>
                <BookHeart className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[20px] leading-none">Three good things</h2>
                <p className="text-[11.5px] text-[var(--dl-ink-3)]">A small daily habit that adds up</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button type="button" aria-label="Previous day" onClick={() => shiftGratDate(-1)} className="flex h-8 w-8 items-center justify-center rounded-full border hover:border-[var(--dl-primary)]" style={{ borderColor: "var(--dl-line)" }}>
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setGratDate(todayKey)} className="rounded-full border px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--dl-primary)]" style={{ borderColor: "var(--dl-line)" }}>
                Today
              </button>
              <button type="button" aria-label="Next day" onClick={() => shiftGratDate(1)} className="flex h-8 w-8 items-center justify-center rounded-full border hover:border-[var(--dl-primary)]" style={{ borderColor: "var(--dl-line)" }}>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border p-4" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
            <p className="dl-display text-[20px]">{gratDate === todayKey ? "Today" : gratDate}</p>
            <p className="text-[11.5px] text-[var(--dl-ink-3)]">
              {new Date(gratDate + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            </p>

            {gratLog?.grat.length ? (
              <ol className="mt-3 space-y-2 border-t pt-3 text-[13.5px]" style={{ borderColor: "var(--dl-line)" }}>
                {gratLog.grat.map((g, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-semibold text-[var(--dl-coral)]">{i + 1}.</span>
                    <span>{g}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="mt-3 space-y-2">
                <input className="dl-input h-9" placeholder="Something that made you smile…" value={line1} onChange={(e) => setLine1(e.target.value)} />
                <input className="dl-input h-9" placeholder="Someone you're glad for…" value={line2} onChange={(e) => setLine2(e.target.value)} />
                <input className="dl-input h-9" placeholder="A small win…" value={line3} onChange={(e) => setLine3(e.target.value)} />
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="dl-btn dl-btn-sm rounded-full px-4 text-white"
                    style={{ background: "var(--dl-coral)" }}
                    onClick={(e) => burst(e.clientX, e.clientY, { count: 10 })}
                  >
                    Keep these
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Mood chart */}
        <div className="dl-card p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-sky-soft)", color: "var(--dl-sky)" }}>
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[20px] leading-none">Mood, last 30 days</h2>
                <p className="text-[11.5px] text-[var(--dl-ink-3)]">Fills in as you log your mood</p>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="rounded-xl border px-3 py-1.5" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                <p className="text-[10px] font-semibold text-[var(--dl-sky)]">Average</p>
                <p className="dl-display text-[20px] leading-none tabular-nums">{avgMood}</p>
              </div>
              <div className="rounded-xl border px-3 py-1.5" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                <p className="text-[10px] font-semibold text-[var(--dl-mint)]">Good days</p>
                <p className="dl-display text-[20px] leading-none tabular-nums">{goodDays}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex h-44 items-center justify-center overflow-x-auto rounded-2xl border p-3 sm:p-4" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
            {recentDays.length === 0 ? (
              <p className="text-[13px] text-[var(--dl-ink-3)]">No mood logs yet — tap your mood on Today to start the chart.</p>
            ) : (
              <div className="flex h-full w-full min-w-0 items-end gap-1 sm:gap-2">
                {recentDays.map(([date, log]) => (
                  <div key={date} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={`${date}: ${MOOD_WORDS[log.mood - 1]}`}>
                    <div
                      className="w-full max-w-[28px] rounded-t-lg transition-all"
                      style={{ height: `${(log.mood / 5) * 100}%`, background: MOOD_COLOR[log.mood - 1] }}
                    />
                    <span className="text-[8.5px] text-[var(--dl-ink-3)] tabular-nums sm:text-[9.5px]">{date.slice(8)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Entries */}
      <div className="dl-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-coral-soft)", color: "var(--dl-coral)" }}>
              <PenLine className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[20px] leading-none">Entries</h2>
              <p className="text-[11.5px] text-[var(--dl-ink-3)]">{js.entries.length} entries</p>
            </div>
          </div>

          <button className="dl-btn dl-btn-primary dl-btn-sm rounded-full px-4" onClick={() => setWriting((v) => !v)}>
            {writing ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />} {writing ? "Close" : "Write"}
          </button>
        </div>

        {writing && (
          <form onSubmit={saveEntry} className="mt-4 space-y-2.5 rounded-2xl border p-4" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
            <input className="dl-input h-9" placeholder="Title…" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea className="dl-input min-h-[88px]" placeholder="Write a few honest lines…" value={body} onChange={(e) => setBody(e.target.value)} />
            <div className="flex flex-col gap-2 sm:flex-row">
              <input className="dl-input h-9 flex-1" placeholder="Tags (e.g. #win #rest)…" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
              <button className="dl-btn dl-btn-primary dl-btn-sm h-9 px-4" type="submit">Save entry</button>
            </div>
          </form>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--dl-ink-3)]" />
            <input
              className="dl-input h-9 !pl-9"
              placeholder="Search entries or #tags…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag((prev) => (prev === tag ? null : tag))}
              className="rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors"
              style={{
                background: activeTag === tag ? "var(--dl-primary)" : "var(--dl-surface-2)",
                color: activeTag === tag ? "#fff" : "var(--dl-ink-2)",
              }}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.length === 0 ? (
            <p className="col-span-full py-6 text-center text-[13px] text-[var(--dl-ink-3)]">
              No journal entries yet. Tap Write above to add your first note.
            </p>
          ) : (
            filtered.map((en) => (
              <div key={en.id} className="min-w-0 rounded-2xl border p-4" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="min-w-0 break-words text-[19px] leading-tight">{en.title}</h3>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[11px] text-[var(--dl-ink-3)] tabular-nums">{en.date}</span>
                    <button
                      aria-label="Delete entry"
                      onClick={() => journalStore.update((s) => ({ ...s, entries: s.entries.filter((x) => x.id !== en.id) }))}
                      className="text-[var(--dl-ink-3)] hover:text-[var(--dl-coral)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 break-words text-[13px] leading-relaxed text-[var(--dl-ink-2)]">{en.text}</p>
                {en.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {en.tags.map((t) => (
                      <span key={t} className="dl-chip dl-chip-indigo">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Year in pixels + Focus garden */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="dl-card p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[20px] leading-none">{year} in pixels</h2>
              <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">Every day of the year, coloured by your mood</p>
            </div>
            <div className="flex items-center gap-2">
              {MOOD_WORDS.map((w, i) => (
                <span key={w} className="inline-flex items-center gap-1 text-[10.5px] text-[var(--dl-ink-3)]">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: MOOD_COLOR[i] }} />
                  <span className="hidden sm:inline">{w}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(12px,1fr))] gap-1">
            {yearDays.map((d) => (
              <button
                key={d.key}
                type="button"
                aria-label={d.log ? `${d.label}, ${MOOD_WORDS[d.log.mood - 1]}` : d.label}
                title={d.log ? `${d.label}: ${MOOD_WORDS[d.log.mood - 1]}` : d.label}
                onClick={() => setGratDate(d.key)}
                className="aspect-square rounded-[3px] transition-transform hover:scale-125"
                style={{ background: d.log ? MOOD_COLOR[d.log.mood - 1] : "var(--dl-surface-2)" }}
              />
            ))}
          </div>
        </div>

        <div className="dl-card flex flex-col justify-between p-5 lg:col-span-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-mint-soft)", color: "var(--dl-mint)" }}>
                <Sprout className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[20px] leading-none">Focus garden</h2>
                <p className="text-[11.5px] text-[var(--dl-ink-3)]">{seeds} planted</p>
              </div>
            </div>

            <div className="mt-4 flex min-h-[120px] flex-wrap items-center justify-center gap-2 rounded-2xl border p-4" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
              {seeds === 0 ? (
                <p className="text-center text-[12.5px] text-[var(--dl-ink-3)]">Plant a seed to start your calm garden.</p>
              ) : (
                Array.from({ length: Math.min(24, seeds) }, (_, i) => (
                  <Flower2
                    key={i}
                    className="h-6 w-6 transition-transform hover:scale-110"
                    style={{ color: MOOD_COLOR[i % MOOD_COLOR.length] }}
                  />
                ))
              )}
            </div>
          </div>

          <button
            className="dl-btn dl-btn-primary mt-4 w-full rounded-full"
            onClick={(e) => {
              burst(e.clientX, e.clientY, { count: 8, word: "Bloomed!" });
              journalStore.update((s) => ({ ...s, garden: (s.garden ?? 0) + 1 }));
            }}
          >
            <Sprout className="h-4 w-4" /> Plant a seed
          </button>
        </div>
      </div>
    </div>
  );
}
