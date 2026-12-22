import Link from "next/link";
import { InstallAppButton } from "@/components/planner/InstallAppButton";

const PIXEL_ROWS = 7;
const PIXEL_COLS = 53;

function getPixelTone(col: number, row: number): string {
  const seed = (col * 17 + row * 31 + (col % 5) * 7) % 19;
  if (col === 52 && row > 4) return "bg-transparent";
  if (seed < 7) return "bg-[var(--dl-track,#eef0f6)]";
  if (seed < 12) return "bg-[#d6defc]";
  if (seed < 16) return "bg-[#8fa2f7]";
  return "bg-[var(--dl-primary,#3451e8)]";
}

const BOOK_SPINES = [
  { title: "The Timeless Way", height: "h-24", width: "w-6", bg: "bg-[#3451e8]", text: "text-white" },
  { title: "Small Data", height: "h-20", width: "w-5", bg: "bg-[#e3f0ff]", text: "text-[#0e1530]" },
  { title: "Quiet Hours", height: "h-28", width: "w-7", bg: "bg-[#0e1530]", text: "text-white" },
  { title: "Field Notes", height: "h-22", width: "w-5", bg: "bg-[#ddf5ea]", text: "text-[#0e1530]" },
  { title: "Design Systems", height: "h-26", width: "w-6", bg: "bg-[#fff4d4]", text: "text-[#0e1530]" },
  { title: "Deep Work", height: "h-24", width: "w-6", bg: "bg-[#ffe9ef]", text: "text-[#0e1530]" },
  { title: "Paper & Ink", height: "h-20", width: "w-5", bg: "bg-[#eeeaff]", text: "text-[#0e1530]" },
];

const HERO_TASKS = [
  { label: "Morning pages and coffee", done: true },
  { label: "Draft quarterly roadmap notes", done: true },
  { label: "Thirty-minute afternoon walk", done: false },
  { label: "Read a chapter before sleep", done: false },
];

export default function WelcomePage() {
  return (
    <div className="min-h-dvh bg-[var(--dl-bg,#f2f4fa)] text-[var(--dl-ink,#0e1530)] overflow-x-clip">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-bg,#f2f4fa)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            href="/welcome"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-[var(--dl-ink,#0e1530)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3451e8]"
          >
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--dl-primary,#3451e8)] text-white"
              aria-hidden="true"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2.25" y="2.75" width="11.5" height="10.5" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5.25 6.25H10.75M5.25 9.25H8.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="font-[family-name:var(--font-dl-display)] text-[24px] leading-none tracking-[-0.01em]">
              Planner
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full px-4 text-[13px] font-medium text-[var(--dl-ink-2,#4a5272)] transition-colors hover:bg-[var(--dl-surface,#ffffff)] hover:text-[var(--dl-ink,#0e1530)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3451e8]"
            >
              Open app
            </Link>
            <InstallAppButton compact />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Asymmetric Hero */}
        <section className="grid min-h-[82dvh] grid-cols-1 items-center gap-12 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
          <div className="lg:col-span-6 lg:pr-6">
            <h1
              className="font-[family-name:var(--font-dl-display)] font-normal leading-[1.02] tracking-[-0.02em] text-[var(--dl-ink,#0e1530)]"
              style={{ fontSize: "clamp(2.6rem, 5.2vw, 4.75rem)" }}
            >
              One calm desk for the day ahead.
            </h1>

            <p className="mt-6 max-w-[46ch] text-[16px] leading-[1.6] text-[var(--dl-ink-2,#4a5272)] sm:text-[17px]">
              Your day, plans, health, reading, and journal on one calm offline-first screen.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <InstallAppButton />
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center px-3 text-[14px] font-medium text-[var(--dl-ink-2,#4a5272)] underline decoration-[var(--dl-line-2,#cfd5e6)] underline-offset-4 transition-colors hover:text-[var(--dl-ink,#0e1530)] hover:decoration-[var(--dl-ink,#0e1530)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3451e8]"
              >
                Open web app
              </Link>
            </div>
          </div>

          {/* Tactile layered visual composition in pure CSS/SVG */}
          <div className="lg:col-span-6" aria-hidden="true">
            <div className="relative mx-auto max-w-[540px] rounded-[24px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-4 shadow-[0_1px_2px_rgba(14,21,48,0.04),0_18px_40px_-24px_rgba(14,21,48,0.2)] sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                {/* Paper-art sky day dial arc */}
                <div className="sm:col-span-7 rounded-[18px] border border-[var(--dl-line,#e4e7f1)] bg-[#e3f0ff] p-4 overflow-hidden relative">
                  <div className="flex items-center justify-between text-[12px] font-medium text-[#0e1530]">
                    <span>Daylight arc</span>
                    <span className="text-[#4a5272]">Clear sky</span>
                  </div>
                  <div className="mt-3">
                    <svg viewBox="0 0 240 112" className="w-full h-auto block" fill="none">
                      <path
                        d="M0 96 C48 80, 96 86, 144 76 C188 66, 214 78, 240 72 L240 112 L0 112 Z"
                        fill="#cfe8d4"
                      />
                      <path
                        d="M0 100 C60 88, 120 94, 178 84 C206 80, 224 84, 240 82 L240 112 L0 112 Z"
                        fill="#b8dec0"
                      />
                      <path
                        d="M28 92 A92 92 0 0 1 212 92"
                        stroke="#ffffff"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                      />
                      <path
                        d="M28 92 A92 92 0 0 1 158 14"
                        stroke="#3451e8"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle cx="158" cy="14" r="9" fill="#ffc53d" stroke="#ffffff" strokeWidth="2.5" />
                    </svg>
                  </div>
                </div>

                {/* Circular goal ring */}
                <div className="sm:col-span-5 flex flex-col justify-between rounded-[18px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-4">
                  <span className="text-[12px] font-medium text-[var(--dl-ink-2,#4a5272)]">
                    Daily focus
                  </span>
                  <div className="my-2 flex items-center justify-center">
                    <svg viewBox="0 0 96 96" className="h-24 w-24">
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        fill="none"
                        stroke="var(--dl-track,#eef0f6)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        fill="none"
                        stroke="var(--dl-primary,#3451e8)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray="238.76"
                        strokeDashoffset="64"
                        transform="rotate(-90 48 48)"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="24"
                        fill="none"
                        stroke="#0e9f6e"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="150.8"
                        strokeDashoffset="42"
                        transform="rotate(-90 48 48)"
                      />
                    </svg>
                  </div>
                  <span className="text-[12px] text-[var(--dl-ink-2,#4a5272)]">
                    Steady pace
                  </span>
                </div>

                {/* Today's list preview */}
                <div className="sm:col-span-7 rounded-[18px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-4">
                  <div className="flex items-center justify-between border-b border-[var(--dl-line,#e4e7f1)] pb-2.5">
                    <span className="text-[13px] font-medium text-[var(--dl-ink,#0e1530)]">Today</span>
                    <span className="h-2 w-2 rounded-full bg-[var(--dl-primary,#3451e8)]" />
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {HERO_TASKS.map((task) => (
                      <li key={task.label} className="flex items-center gap-2.5 text-[13px]">
                        <span
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${task.done
                              ? "border-[var(--dl-primary,#3451e8)] bg-[var(--dl-primary,#3451e8)] text-white"
                              : "border-[var(--dl-line-2,#cfd5e6)] bg-transparent"
                            }`}
                        >
                          {task.done && (
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <path
                                d="M2 5.2L4.1 7.2L8 3"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                        <span
                          className={
                            task.done
                              ? "text-[var(--dl-ink-3,#8a91ab)] line-through"
                              : "text-[var(--dl-ink,#0e1530)]"
                          }
                        >
                          {task.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Minimalist book spine rack strip */}
                <div className="sm:col-span-5 flex flex-col justify-between rounded-[18px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-4">
                  <span className="text-[12px] font-medium text-[var(--dl-ink-2,#4a5272)]">
                    Reading shelf
                  </span>
                  <div className="mt-3 flex items-end justify-center gap-1.5 px-1 pt-2">
                    {BOOK_SPINES.slice(0, 5).map((book) => (
                      <div
                        key={book.title}
                        className={`${book.height} ${book.width} ${book.bg} rounded-t-[4px] border border-black/5 shadow-xs`}
                      />
                    ))}
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#d9dfe9]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature 1: Today & Calendar two-way sync */}
        <section className="grid grid-cols-1 items-center gap-8 border-t border-[var(--dl-line,#e4e7f1)] py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="lg:col-span-5">
            <h2 className="font-[family-name:var(--font-dl-display)] text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[var(--dl-ink,#0e1530)] sm:text-[40px]">
              Today and Calendar in two-way sync.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-[var(--dl-ink-2,#4a5272)]">
              Schedule a task on your daily list and it appears on the calendar. Move a block on the calendar and your day updates in place—no manual copying between views.
            </p>
          </div>

          <div className="lg:col-span-7" aria-hidden="true">
            <div className="grid grid-cols-1 gap-4 rounded-[22px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-5 shadow-[0_1px_2px_rgba(14,21,48,0.04)] sm:grid-cols-2">
              <div className="rounded-[16px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-4">
                <p className="text-[12px] font-medium text-[var(--dl-ink-2,#4a5272)]">Day timeline</p>
                <div className="mt-3 space-y-2.5">
                  <div className="rounded-xl bg-[#e8ecff] px-3 py-2.5 text-[13px] font-medium text-[#0e1530] border-l-4 border-[#3451e8]">
                    Design review &amp; notes
                  </div>
                  <div className="rounded-xl bg-[var(--dl-surface,#ffffff)] px-3 py-2.5 text-[13px] text-[var(--dl-ink-2,#4a5272)] border border-[var(--dl-line,#e4e7f1)]">
                    Walk outside
                  </div>
                  <div className="rounded-xl bg-[#e0f6ec] px-3 py-2.5 text-[13px] font-medium text-[#0e1530] border-l-4 border-[#0e9f6e]">
                    Quiet reading block
                  </div>
                </div>
              </div>

              <div className="rounded-[16px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-4">
                <p className="text-[12px] font-medium text-[var(--dl-ink-2,#4a5272)]">Week grid</p>
                <div className="mt-3 grid grid-cols-5 gap-1.5">
                  {["M", "T", "W", "T", "F"].map((day, idx) => (
                    <div key={`${day}-${idx}`} className="text-center">
                      <span className="text-[11px] text-[var(--dl-ink-3,#8a91ab)]">{day}</span>
                      <div className="mt-1.5 space-y-1.5">
                        <div
                          className={`h-7 rounded-md ${idx === 2 ? "bg-[var(--dl-primary,#3451e8)]" : "bg-[var(--dl-track,#eef0f6)]"
                            }`}
                        />
                        <div
                          className={`h-10 rounded-md ${idx === 2 ? "bg-[#e8ecff] border border-[#3451e8]/30" : "bg-[var(--dl-track,#eef0f6)]"
                            }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature 2: Goals on a mountain & animated wooden book shelf */}
        <section className="grid grid-cols-1 items-center gap-8 border-t border-[var(--dl-line,#e4e7f1)] py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="order-2 lg:order-1 lg:col-span-7" aria-hidden="true">
            <div className="grid grid-cols-1 gap-4 rounded-[22px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-5 shadow-[0_1px_2px_rgba(14,21,48,0.04)] sm:grid-cols-12">
              {/* Mountain goals */}
              <div className="sm:col-span-7 rounded-[16px] border border-[var(--dl-line,#e4e7f1)] bg-[#e3f0ff] p-4 flex flex-col justify-between overflow-hidden">
                <span className="text-[12px] font-medium text-[#0e1530]">Mountain milestones</span>
                <svg viewBox="0 0 280 130" className="mt-3 w-full h-auto block" fill="none">
                  <path d="M10 120 L95 36 L165 92 L212 48 L272 120 Z" fill="#cfe8d4" />
                  <path d="M68 120 L145 50 L218 120 Z" fill="#a8d5b5" />
                  <path d="M95 36 L112 52 L98 56 L84 48 Z" fill="#ffffff" />
                  <circle cx="95" cy="36" r="5" fill="#3451e8" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="145" cy="50" r="5" fill="#0e9f6e" stroke="#ffffff" strokeWidth="2" />
                  <circle cx="212" cy="48" r="5" fill="#d48a00" stroke="#ffffff" strokeWidth="2" />
                </svg>
              </div>

              {/* Wooden bookshelf */}
              <div className="sm:col-span-5 rounded-[16px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-4 flex flex-col justify-between">
                <span className="text-[12px] font-medium text-[var(--dl-ink-2,#4a5272)]">Book shelf</span>
                <div className="mt-4">
                  <div className="flex items-end justify-center gap-1.5 px-1">
                    {BOOK_SPINES.map((book) => (
                      <div
                        key={book.title}
                        className={`${book.height} ${book.width} ${book.bg} rounded-t-[4px] border border-black/10 transition-transform duration-200 hover:-translate-y-1`}
                      />
                    ))}
                  </div>
                  <div className="h-3 w-full rounded-[4px] bg-[#cfd5e6] border-t border-white/60" />
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <h2 className="font-[family-name:var(--font-dl-display)] text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[var(--dl-ink,#0e1530)] sm:text-[40px]">
              Goals on a mountain, books on a shelf.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-[var(--dl-ink-2,#4a5272)]">
              Long-horizon goals sit along a mountain ridge you climb step by step, while your reading list rests on a tactile shelf that turns pages into something you can see.
            </p>
          </div>
        </section>

        {/* Feature 3: Health, Birthdays & Journal with 365-day pixel grid */}
        <section className="grid grid-cols-1 items-center gap-8 border-t border-[var(--dl-line,#e4e7f1)] py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="lg:col-span-5">
            <h2 className="font-[family-name:var(--font-dl-display)] text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[var(--dl-ink,#0e1530)] sm:text-[40px]">
              Health, birthdays, and a 365-day journal.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-[var(--dl-ink-2,#4a5272)]">
              Log sleep and movement, keep upcoming birthdays close so no one is forgotten, and see an entire year of journal entries laid out as a calm 365-day pixel grid.
            </p>
          </div>

          <div className="lg:col-span-7" aria-hidden="true">
            <div className="rounded-[22px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-5 shadow-[0_1px_2px_rgba(14,21,48,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[var(--dl-ink-2,#4a5272)]">
                  Year in pixels
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--dl-ink-3,#8a91ab)]">
                  <span>Quiet</span>
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--dl-track,#eef0f6)]" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-[#d6defc]" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-[#8fa2f7]" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--dl-primary,#3451e8)]" />
                  <span>Full</span>
                </div>
              </div>

              <div className="mt-4 overflow-hidden">
                <div
                  className="grid gap-[3px]"
                  style={{ gridTemplateColumns: `repeat(${PIXEL_COLS}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: PIXEL_ROWS }).map((_, row) =>
                    Array.from({ length: PIXEL_COLS }).map((__, col) => (
                      <span
                        key={`${row}-${col}`}
                        className={`aspect-square w-full rounded-[2px] ${getPixelTone(col, row)}`}
                      />
                    ))
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--dl-line,#e4e7f1)] pt-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--dl-surface-2,#f7f8fc)] px-3.5 py-2.5 text-[13px]">
                  <span className="font-medium text-[var(--dl-ink,#0e1530)]">Health check-in</span>
                  <p className="mt-0.5 text-[12px] text-[var(--dl-ink-2,#4a5272)]">Rest, water, and movement</p>
                </div>
                <div className="rounded-xl bg-[var(--dl-surface-2,#f7f8fc)] px-3.5 py-2.5 text-[13px]">
                  <span className="font-medium text-[var(--dl-ink,#0e1530)]">Birthdays</span>
                  <p className="mt-0.5 text-[12px] text-[var(--dl-ink-2,#4a5272)]">Upcoming dates kept in view</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature 4: Offline-first PWA with Chrome install & Firebase-ready backend */}
        <section className="grid grid-cols-1 items-center gap-8 border-t border-[var(--dl-line,#e4e7f1)] py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="order-2 lg:order-1 lg:col-span-7" aria-hidden="true">
            <div className="rounded-[22px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-5 shadow-[0_1px_2px_rgba(14,21,48,0.04)]">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[16px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--dl-mint,#0e9f6e)]" />
                    <span className="text-[13px] font-medium text-[var(--dl-ink,#0e1530)]">Local-first storage</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--dl-ink-2,#4a5272)]">
                    Reads and writes stay instant on your device, even on flights or spotty connections.
                  </p>
                </div>

                <div className="rounded-[16px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] p-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--dl-primary,#3451e8)]" />
                    <span className="text-[13px] font-medium text-[var(--dl-ink,#0e1530)]">Firebase sync</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--dl-ink-2,#4a5272)]">
                    Ready to pair with your own Cloud Firestore database when you want fast multi-device backup.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <h2 className="font-[family-name:var(--font-dl-display)] text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[var(--dl-ink,#0e1530)] sm:text-[40px]">
              Offline-first PWA, ready to install.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-[var(--dl-ink-2,#4a5272)]">
              Install Planner directly from Chrome as a standalone app window or add it to your iPhone Home Screen. Everything works offline first and syncs cleanly with Firebase Cloud Firestore.
            </p>
          </div>
        </section>

        {/* Quiet bottom install band */}
        <section className="border-t border-[var(--dl-line,#e4e7f1)] py-16 sm:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[24px] border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface,#ffffff)] p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-[family-name:var(--font-dl-display)] text-[28px] font-normal leading-[1.15] text-[var(--dl-ink,#0e1530)] sm:text-[34px]">
                Keep your day in one place.
              </h2>
              <p className="mt-2 text-[14px] text-[var(--dl-ink-2,#4a5272)]">
                Install the app on Chrome or open Planner right in your browser.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <InstallAppButton />
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--dl-line,#e4e7f1)] bg-[var(--dl-surface-2,#f7f8fc)] px-5 py-2.5 text-[14px] font-medium text-[var(--dl-ink,#0e1530)] transition-colors hover:bg-[var(--dl-track,#eef0f6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3451e8]"
              >
                Open Planner
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
