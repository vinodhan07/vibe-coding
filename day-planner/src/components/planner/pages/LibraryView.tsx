"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Check, Library as LibraryIcon, Play, Plus, Target } from "lucide-react";
import {
  addBook,
  bookById,
  booksRead,
  finishCurrent,
  hasCover,
  libraryStore,
  readPages,
  setPage,
  startReading,
  type BookStatus,
} from "../data/library";
import { TONE } from "../store";
import { burst } from "../motion";

export default function LibraryView() {
  const ls = libraryStore.use();
  const [filter, setFilter] = useState<"all" | BookStatus>("all");
  const [addingBook, setAddingBook] = useState(false);
  const [bTitle, setBTitle] = useState("");
  const [bAuthor, setBAuthor] = useState("");
  const [bPages, setBPages] = useState("240");
  const [bStatus, setBStatus] = useState<BookStatus>("want");

  if (!ls) return null;

  const book = bookById(ls, ls.currentId);
  const readCount = booksRead(ls);
  const pct = book ? Math.round((book.page / Math.max(1, book.pages)) * 100) : 0;
  const coverUrl = book && hasCover(book.id) ? `https://smartduke.studio/demo/day-planner/covers/${book.id}.webp` : null;

  const goalPct = Math.min(1, readCount / Math.max(1, ls.goal));
  const r = 38;
  const C = 2 * Math.PI * r;
  const total14 = ls.pagesLog.reduce((a, b) => a + b, 0);
  const maxLog = Math.max(20, ...ls.pagesLog);

  const shelfBooks = filter === "all" ? ls.books : ls.books.filter((x) => x.status === filter);
  const nextUp = ls.books.filter((x) => x.status === "want");
  const maxHeat = Math.max(20, ...ls.heat);

  function handleAddBook(e: React.FormEvent) {
    e.preventDefault();
    if (!bTitle.trim()) return;
    addBook(bTitle, bAuthor, Number(bPages), bStatus);
    setBTitle("");
    setBAuthor("");
    setBPages("240");
    setAddingBook(false);
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="dl-eyebrow">Library</p>
          <h1 className="mt-1 text-[32px] leading-none sm:text-[46px]">Reading & learning</h1>
          <p className="mt-1.5 text-[13.5px] text-[var(--dl-ink-2)]">
            Pull a book off the shelf, log your pages, and keep the streak warm.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="dl-card px-4 py-2 text-center">
            <p className="dl-display text-[26px] leading-none tabular-nums">
              {readCount}
              <span className="text-[14px] text-[var(--dl-ink-3)]">/{ls.goal}</span>
            </p>
            <p className="mt-0.5 text-[10px] text-[var(--dl-ink-3)]">Books read</p>
          </div>
        </div>
      </div>

      {/* Top row: Reading now + Reading goal */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="dl-card p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-primary-soft)", color: "var(--dl-primary-2)" }}>
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[20px] leading-none">Reading now</h2>
              <p className="text-[11.5px] text-[var(--dl-ink-3)]">
                {book ? `${book.pages - book.page} pages left` : "No active book"}
              </p>
            </div>
          </div>

          {book ? (
            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <div className="relative h-52 w-36 shrink-0 overflow-hidden rounded-r-2xl rounded-l-md shadow-[12px_18px_30px_-10px_rgba(0,0,0,0.55),-4px_0_0_#e4e7f1]">
                {coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverUrl} alt={book.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-end bg-gradient-to-br from-[#3451e8] to-[#7c5cff] p-3 text-white">
                    <p className="dl-display text-[20px] leading-tight">{book.title}</p>
                  </div>
                )}
                <div className="absolute -bottom-1 right-5 h-7 w-3 rounded-t-sm bg-[#e5486a]" />
              </div>

              <div className="w-full min-w-0 flex-1">
                <h3 className="text-[26px] leading-tight">{book.title}</h3>
                <p className="text-[12.5px] text-[var(--dl-ink-2)]">{book.author}</p>

                <div className="mt-4 flex items-baseline justify-between">
                  <span className="text-[12.5px] text-[var(--dl-ink-2)] tabular-nums">
                    Page <strong>{book.page}</strong> of {book.pages}
                  </span>
                  <span className="dl-display text-[24px] tabular-nums">{pct}%</span>
                </div>

                {/* Interactive range slider */}
                <input
                  type="range"
                  aria-label="Current page"
                  min={0}
                  max={book.pages}
                  value={book.page}
                  onChange={(e) => setPage(Number(e.target.value))}
                  className="dl-range mt-2 w-full"
                />

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className="dl-btn dl-btn-primary dl-btn-sm rounded-full px-4"
                    onClick={(e) => {
                      readPages(10);
                      burst(e.clientX, e.clientY, { count: 8 });
                    }}
                  >
                    +10 pages
                  </button>
                  <button
                    className="dl-btn dl-btn-ghost dl-btn-sm rounded-full px-4"
                    onClick={(e) => {
                      finishCurrent();
                      burst(e.clientX, e.clientY, { count: 16, word: "Finished!" });
                    }}
                  >
                    <Check className="h-3.5 w-3.5" /> I finished it
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-[13.5px] text-[var(--dl-ink-3)]">Finished! Add another book below or start one from Next up.</p>
          )}
        </div>

        {/* Reading Goal + 14-day chart */}
        <div className="dl-card p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-mint-soft)", color: "var(--dl-mint)" }}>
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[20px] leading-none">Reading goal</h2>
              <p className="text-[11.5px] text-[var(--dl-ink-3)]">{ls.goal} books this year</p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-5">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90">
                <circle cx="48" cy="48" r={r} fill="none" stroke="var(--dl-line)" strokeWidth="8" />
                <circle
                  cx="48"
                  cy="48"
                  r={r}
                  fill="none"
                  stroke="var(--dl-mint)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - goalPct)}
                />
              </svg>
              <div className="absolute text-center">
                <p className="dl-display text-[26px] leading-none tabular-nums">{readCount}</p>
                <p className="text-[10px] text-[var(--dl-ink-3)]">of {ls.goal}</p>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <p className="dl-display text-[22px] leading-tight sm:text-[24px]">
                {readCount === 0 ? "First chapter awaits." : `${Math.max(0, ls.goal - readCount)} left to go.`}
              </p>
              <p className="mt-1 text-[12px] text-[var(--dl-ink-2)]">
                Log 20 pages today to automatically tick the Read habit.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--dl-ink-3)]">
              <span className="font-semibold tracking-wider uppercase">Pages a day · Last 14 days</span>
              <span className="tabular-nums">{total14} pages</span>
            </div>
            <div className="flex h-24 items-end gap-1 sm:gap-1.5">
              {ls.pagesLog.map((val, idx) => (
                <div
                  key={idx}
                  title={`${val} pages`}
                  className="flex-1 rounded-t-md transition-all duration-500"
                  style={{
                    height: `${Math.max(8, (val / maxLog) * 100)}%`,
                    background:
                      idx === ls.pagesLog.length - 1
                        ? "linear-gradient(180deg, #a48dff 0%, #5f78ff 100%)"
                        : "linear-gradient(180deg, #4aaef5 0%, #2a6db3 100%)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Your shelf + Next up + Last 12 weeks */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="dl-card p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-soft-violet)", color: "var(--dl-tone-violet)" }}>
                <LibraryIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[20px] leading-none">Your shelf</h2>
                <p className="text-[11.5px] text-[var(--dl-ink-3)]">{ls.books.length} books</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", "read", "reading", "want"] as const).map((tab) => {
                const count = tab === "all" ? ls.books.length : ls.books.filter((x) => x.status === tab).length;
                return (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className="rounded-full px-3 py-1 text-[11.5px] font-semibold capitalize"
                    style={{
                      background: filter === tab ? "var(--dl-primary)" : "var(--dl-surface-2)",
                      color: filter === tab ? "#fff" : "var(--dl-ink-2)",
                    }}
                  >
                    {tab} {count}
                  </button>
                );
              })}
              <button className="dl-btn dl-btn-ghost dl-btn-sm rounded-full" onClick={() => setAddingBook((v) => !v)}>
                <Plus className="h-3.5 w-3.5" /> Add book
              </button>
            </div>
          </div>

          {addingBook && (
            <form onSubmit={handleAddBook} className="mt-4 grid grid-cols-1 gap-2 rounded-2xl border p-3.5 sm:grid-cols-12" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
              <input className="dl-input h-9 sm:col-span-4" placeholder="Book title…" value={bTitle} onChange={(e) => setBTitle(e.target.value)} />
              <input className="dl-input h-9 sm:col-span-3" placeholder="Author…" value={bAuthor} onChange={(e) => setBAuthor(e.target.value)} />
              <input className="dl-input h-9 sm:col-span-2" type="number" min={10} placeholder="Pages" value={bPages} onChange={(e) => setBPages(e.target.value)} />
              <select className="dl-input dl-select h-9 sm:col-span-2" value={bStatus} onChange={(e) => setBStatus(e.target.value as BookStatus)}>
                <option value="want">Want</option>
                <option value="reading">Reading</option>
                <option value="read">Read</option>
              </select>
              <button className="dl-btn dl-btn-primary h-9 sm:col-span-1" type="submit">Save</button>
            </form>
          )}

          {/* Animated vertical book rack (spines sitting on a wooden shelf) */}
          <div className="mt-5">
            {shelfBooks.length === 0 ? (
              <p className="rounded-2xl border border-dashed py-10 text-center text-[13px] text-[var(--dl-ink-3)]" style={{ borderColor: "var(--dl-line)" }}>
                No books in this filter yet. Tap Add book to place one on the rack.
              </p>
            ) : (
              <div className="dl-hscroll overflow-x-auto pt-6 pb-2">
                <div className="flex min-w-max items-end gap-[3px] px-3">
                  {shelfBooks.map((b, idx) => {
                    const isCurrent = ls.currentId === b.id;
                    const initials = b.author
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase();
                    const spineH = Math.round(150 + (b.h || 0.85) * 70);
                    const spineW = Math.max(38, b.w || 46);
                    return (
                      <motion.button
                        key={b.id}
                        type="button"
                        onClick={() => startReading(b.id)}
                        title={`${b.title} — ${b.author} (${b.status})`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{
                          opacity: b.status === "want" && !isCurrent ? 0.82 : 1,
                          y: isCurrent ? -16 : 0,
                          rotate: isCurrent ? -3 : 0,
                        }}
                        whileHover={{ y: -18, rotate: -2, scale: 1.03 }}
                        transition={{ type: "spring", stiffness: 320, damping: 22, delay: Math.min(0.3, idx * 0.03) }}
                        className="relative flex shrink-0 origin-bottom flex-col items-center justify-between overflow-hidden rounded-t-[6px] rounded-b-[3px] py-3 text-white"
                        style={{
                          width: `${spineW}px`,
                          height: `${spineH}px`,
                          background: TONE[b.tone].bg,
                          boxShadow:
                            "rgba(0, 0, 0, 0.35) -6px 0px 10px -6px inset, rgba(255, 255, 255, 0.5) 4px 0px 8px -6px inset, 0 8px 16px -10px rgba(0,0,0,0.45)",
                        }}
                      >
                        <span className="h-[2px] w-full bg-white/25" />
                        <span
                          className="max-h-[125px] overflow-hidden text-[11px] font-semibold leading-tight tracking-wide text-ellipsis whitespace-nowrap"
                          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                        >
                          {b.title}
                        </span>
                        <span className="rounded bg-black/20 px-1 py-0.5 text-[9.5px] font-bold tracking-wider">
                          {initials}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
                {/* Wooden shelf ledge */}
                <div
                  className="mx-1 h-4 rounded-[6px]"
                  style={{
                    background: "linear-gradient(180deg, #b88454 0%, #8a5b32 62%, #6e4522 100%)",
                    boxShadow: "0 10px 18px -10px rgba(14, 21, 48, 0.55), inset 0 2px 2px rgba(255, 255, 255, 0.25)",
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="dl-card p-5">
            <h2 className="text-[20px] leading-none">Next up</h2>
            <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">{nextUp.length} in your queue</p>
            <div className="mt-3 space-y-2">
              {nextUp.length === 0 ? (
                <p className="text-[12.5px] text-[var(--dl-ink-3)]">Add a book marked &ldquo;Want&rdquo; to queue it up.</p>
              ) : (
                nextUp.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold">{b.title}</p>
                      <p className="truncate text-[11px] text-[var(--dl-ink-3)]">{b.author} · {b.pages}p</p>
                    </div>
                    <button
                      onClick={() => startReading(b.id)}
                      className="dl-btn dl-btn-primary dl-btn-sm shrink-0 rounded-full px-3"
                    >
                      <Play className="h-3 w-3" /> Start
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="dl-card p-5">
            <h2 className="text-[20px] leading-none">Last 12 weeks</h2>
            <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">Daily reading activity</p>
            <div className="mt-3 grid grid-cols-12 gap-1">
              {ls.heat.slice(-84).map((v, i) => (
                <span
                  key={i}
                  title={`${v} pages`}
                  className="aspect-square rounded-[3px]"
                  style={{
                    background:
                      v === 0
                        ? "var(--dl-surface-2)"
                        : `rgba(52, 81, 232, ${Math.min(1, 0.25 + v / maxHeat)})`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
