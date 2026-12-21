<!-- Paste the full DAY PLANNER code prompt below this line, save (Ctrl+S), and reply "done" -->
# DAY PLANNER: full code

A personal day planner that keeps your whole life on one calm screen, eight pages with demo data built around today's date. Today opens on a colourful paper-art landscape that moves from sunrise to night with a live day dial, then five colourful tiles for water, steps, reading, money and the next trip, a draggable timeline of your blocks with a busy-hours chart, your top three and the rest of today's list, a focus timer, a Needs attention list gathered from the other pages, habits with streaks, and your mood beside the week. Calendar puts events, tasks, bills, trips and birthdays in one month or week you can drag and drop. Plans has goals as flags up a mountain, trips on postcards and a weekly review; Health has water, a workout, steps, sleep and a meal plan; Money has this month's spending, today's budget, bills and savings jars; Family has whose turn it is, shared lists, birthdays, keep in touch and plants; Library tracks the book you are reading and a learning streak; Journal has three good things, a mood chart and a year in pixels. Everything is connected: pages you read tick the Read habit, a meal plan fills the family shopping list, a paid bill leaves the calendar. Quick add understands plain sentences (press N), a \u2318K command bar, Close the day, notes, light and dark mode, and a phone layout. The book covers and family portraits are pictures; everything else is drawn in code. Comes as a Next.js project and as plain HTML that opens straight from disk.

Below is the complete source of the Today page of the planner, with the side rail, notes, quick add, ⌘K and Close the day (the other seven pages, Calendar, Plans, Health, Money, Family, Library and Journal, come with the download) at https://smartduke.studio/templates/day-planner. Create these files **exactly as written**. Do not restyle, rename, simplify or "improve" anything: every number in them is tuned.

## 1. Set up the project

Create a Next.js app (App Router, TypeScript, Tailwind CSS v4, `src/` folder):

```bash
npx create-next-app@latest day-planner --ts --app --src-dir --tailwind --eslint --import-alias "@/*" --use-npm
cd day-planner
npm install framer-motion@12.42.2 lucide-react@1.24.0
```

It needs Next.js 16 and React 19 (what create-next-app installs today), plus framer-motion, lucide-react.

Then replace or create the 33 files in section 3. Delete anything else create-next-app put in `src/app/` (for example `page.module.css`) except `favicon.ico`.

Run `npm run dev` and open http://localhost:3000.

## 2. Pictures, films and fonts

Every picture and film is already hosted at https://smartduke.studio/demo/day-planner/ and those exact URLs are written into the files below: do not download, rename or re-host them. Fonts load through `next/font` in `layout.tsx`.

## 3. The files

### `next.config.ts`

````ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
````

### `src/app/globals.css`

````css
@import "tailwindcss";

html,
body {
  margin: 0;
  height: 100%;
  overflow-x: clip;
}
````

### `src/app/layout.tsx`

````tsx
import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import { THEME_SCRIPT } from "@/components/planner/theme";
import "./globals.css";
import "./planner.css";

const sans = Geist({ variable: "--font-dl", subsets: ["latin"], display: "swap" });
const serif = Instrument_Serif({ variable: "--font-dl-display", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  title: "Day Planner — your day on one calm screen",
  description: "A personal day planner: timeline, top three, focus timer, habits and notes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`dl ${sans.variable} ${serif.variable}`} suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
````

### `src/app/page.tsx`

````tsx
import Planner from "@/components/planner/Planner";

export default function Page() {
  return (
    <div className="fixed inset-0 overflow-hidden">
      <Planner />
    </div>
  );
}
````

### `src/app/planner.css`

````css
/*
 * Move Planner design system. Bright and confident: cool white, deep navy
 * ink, ultramarine for actions, and a set of clear colours (emerald, coral,
 * sunflower, violet, sky) for the journey. No browns or beiges. Scoped under .dl.
 */

.dl,
.dl .dl-light {
  --dl-bg: #f2f4fa;
  --dl-surface: #ffffff;
  --dl-surface-2: #f7f8fc;
  --dl-ink: #0e1530;
  --dl-ink-2: #4a5272;
  --dl-ink-3: #8a91ab;
  --dl-line: #e4e7f1;
  --dl-rail: #0e1530;
  --dl-rail-2: #1c2547;
  --dl-primary: #3451e8;
  --dl-primary-2: #2238c2;
  --dl-primary-soft: #e8ecff;
  --dl-ai: linear-gradient(135deg, #3451e8 0%, #7c5cff 60%, #c55cf5 100%);
  --dl-coral: #e5486a;
  --dl-coral-soft: #ffe8ee;
  --dl-mint: #0e9f6e;
  --dl-mint-soft: #e0f6ec;
  --dl-amber: #d48a00;
  --dl-amber-soft: #fff3d1;
  --dl-sky: #1d8fe1;
  --dl-sky-soft: #e3f1ff;
  --dl-gold: #ffc53d;
  --p-sky: #e3f0ff;
  --p-peach: #ffe9ef;
  --p-lavender: #eeeaff;
  --p-sage: #ddf5ea;
  --p-sand: #fff4d4;
  --p-rose: #ffe6f0;
  --p-mist: #edf1f8;
  --dl-radius: 22px;
  --dl-shadow: 0 1px 2px rgba(14, 21, 48, 0.04), 0 16px 36px -22px rgba(14, 21, 48, 0.22);
  --dl-solid: #0e1530; /* navy pills that carry white text */
  --dl-slate: #3a4370;
  --dl-track: #eef0f6; /* empty part of a bar or ring */
  --dl-line-2: #cfd5e6;
  --dl-raised: #ffffff; /* the moving pill in a switch */
  --dl-hover-line: #d9def0;
  --dl-on-tone: #ffffff; /* text sitting on a bright tone */
  --dl-thirsty: #fff6ee;
  --dl-plate: #ffffff;
  --dl-glow: rgba(255, 255, 255, 0.35);
  --dl-veil: rgba(255, 255, 255, 0.5);
  --dl-tile-track: rgba(255, 255, 255, 0.8);
  --dl-dawn: #e2f0f8;
  --dl-hill: #cfe8d4;
  --dl-glass: #eef7ff;
  --dl-step-low: #d7efe4;
  --dl-tone-blue: #3451e8;
  --dl-tone-violet: #7c5cff;
  --dl-tone-coral: #e5486a;
  --dl-tone-green: #0e9f6e;
  --dl-tone-sky: #1d8fe1;
  --dl-tone-sun: #d48a00;
  --dl-tone-pink: #e0559b;
  --dl-tone-ink: #0e1530;
  --dl-soft-blue: #e8ecff;
  --dl-soft-violet: #efeaff;
  --dl-soft-coral: #ffe8ee;
  --dl-soft-green: #e0f6ec;
  --dl-soft-sky: #e3f1ff;
  --dl-soft-sun: #fff3d1;
  --dl-soft-pink: #ffe6f3;
  --dl-soft-ink: #edf1f8;
}

.dl {
  font-family: var(--font-dl), system-ui, sans-serif;
  color: var(--dl-ink);
  background: var(--dl-bg);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  letter-spacing: -0.005em;
}

/* Dark theme: <body data-theme="dark">, set by components/planner/theme.ts. */
.dl[data-theme="dark"] {
  color-scheme: dark;
  --dl-bg: #0b0f1e;
  --dl-surface: #141a2e;
  --dl-surface-2: #1b2239;
  --dl-ink: #eef1fb;
  --dl-ink-2: #b4bcd8;
  --dl-ink-3: #8790b0;
  --dl-line: #262f4b;
  --dl-rail: #141a2e;
  --dl-rail-2: #262f4b;
  --dl-primary: #5f78ff;
  --dl-primary-2: #8a9dff;
  --dl-primary-soft: #222c58;
  --dl-coral: #ff7390;
  --dl-coral-soft: #3a1f30;
  --dl-mint: #22b883;
  --dl-mint-soft: #14352f;
  --dl-amber: #f0ae35;
  --dl-amber-soft: #392d18;
  --dl-sky: #4aaef5;
  --dl-sky-soft: #15304c;
  --p-sky: #15304c;
  --p-peach: #3a1f30;
  --p-lavender: #2a2453;
  --p-sage: #14352f;
  --p-sand: #392d18;
  --p-rose: #3a1f38;
  --p-mist: #1b2239;
  --dl-solid: #4560f0;
  --dl-slate: #aab4d8;
  --dl-track: #262f4b;
  --dl-line-2: #3a4568;
  --dl-raised: #303b60;
  --dl-hover-line: #37426a;
  --dl-on-tone: #0b0f1e;
  --dl-thirsty: #35231f;
  --dl-plate: #10162a;
  --dl-glow: rgba(255, 255, 255, 0.08);
  --dl-veil: rgba(255, 255, 255, 0.05);
  --dl-tile-track: rgba(255, 255, 255, 0.13);
  --dl-dawn: #1b2f4b;
  --dl-hill: #1d4a40;
  --dl-glass: #1c2d47;
  --dl-step-low: #2a5f50;
  --dl-tone-blue: #8296ff;
  --dl-tone-violet: #a48dff;
  --dl-tone-coral: #ff7390;
  --dl-tone-green: #2cc38e;
  --dl-tone-sky: #4aaef5;
  --dl-tone-sun: #f0ae35;
  --dl-tone-pink: #f283ba;
  --dl-tone-ink: #97a3cf;
  --dl-soft-blue: #222c58;
  --dl-soft-violet: #2a2453;
  --dl-soft-coral: #3a1f30;
  --dl-soft-green: #14352f;
  --dl-soft-sky: #15304c;
  --dl-soft-sun: #392d18;
  --dl-soft-pink: #3a1f38;
  --dl-soft-ink: #232b47;
  --dl-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 18px 36px -24px rgba(0, 0, 0, 0.8);
}
/* White utilities mean "card" or "switch pill" in the app, but stay white on
   the painted hero (.dl-light). */
.dl[data-theme="dark"] .bg-white:not(.dl-light *) { background-color: var(--dl-surface); }
.dl[data-theme="dark"] .bg-white.shadow-sm:not(.dl-light *) { background-color: var(--dl-raised); }
.dl[data-theme="dark"] :is(.bg-white\/70, .bg-white\/80, .bg-white\/85, .bg-white\/90, .bg-white\/95):not(.dl-light *) { background-color: rgba(20, 26, 46, 0.94); }

.dl .dl-light { color: var(--dl-ink); color-scheme: light; }

.dl *,
.dl *::before,
.dl *::after {
  box-sizing: border-box;
}

.dl h1,
.dl h2,
.dl h3,
.dl h4,
.dl-display {
  font-family: var(--font-dl-display), Georgia, serif;
  /* Unlayered so it beats the site's global heading font. No colour here, so
     Tailwind text colours still apply. */
  font-weight: 400;
  letter-spacing: -0.015em;
}

/* Components sit in Tailwind's components layer so utility classes
   (md:hidden, p-0, h-9...) can override them. */
@layer components {
.dl-card {
  background: var(--dl-surface);
  border: 1px solid var(--dl-line);
  border-radius: var(--dl-radius);
  box-shadow: var(--dl-shadow);
  transition: box-shadow 0.3s ease, border-color 0.3s ease;
}
.dl-card:hover {
  box-shadow: 0 1px 2px rgba(14, 21, 48, 0.04), 0 22px 44px -24px rgba(52, 81, 232, 0.28);
  border-color: var(--dl-hover-line);
}

.dl-label {
  font-family: var(--font-dl-display), Georgia, serif;
  font-size: 23px;
  font-weight: 400;
  letter-spacing: -0.01em;
  line-height: 1.15;
  color: var(--dl-ink);
}

/* Small caps eyebrow above a title. */
.dl-eyebrow {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--dl-ink-3);
}

.dl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 18px;
  border-radius: 999px;
  font-weight: 500;
  font-size: 13.5px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, transform 0.1s, opacity 0.15s;
  white-space: nowrap;
  font-family: inherit;
}
.dl-btn:active {
  transform: translateY(1px);
}
.dl-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.dl-btn-primary {
  background: var(--dl-primary);
  color: #fff;
}
.dl-btn-primary:hover:not(:disabled) {
  background: var(--dl-primary-2);
}
.dl-btn-ai {
  background: var(--dl-ai);
  color: #fff;
}
.dl-btn-ai:hover:not(:disabled) {
  opacity: 0.92;
}
.dl-btn-ghost {
  background: var(--dl-surface);
  border-color: var(--dl-line);
  color: var(--dl-ink);
}
.dl-btn-ghost:hover:not(:disabled) {
  border-color: var(--dl-line-2);
  background: var(--dl-surface-2);
}
.dl-btn-sm {
  height: 30px;
  padding: 0 10px;
  border-radius: 10px;
  font-size: 12.5px;
}

.dl-input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid var(--dl-line);
  background: var(--dl-surface);
  color: var(--dl-ink);
  font: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.dl-input:focus {
  border-color: var(--dl-primary);
  box-shadow: 0 0 0 3px rgba(91, 91, 246, 0.15);
}
textarea.dl-input {
  height: auto;
  padding: 10px 12px;
  resize: vertical;
}

.dl-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}
.dl-chip-indigo { background: var(--dl-primary-soft); color: var(--dl-primary-2); }
.dl-chip-coral { background: var(--dl-coral-soft); color: var(--dl-coral); }
.dl-chip-mint { background: var(--dl-mint-soft); color: var(--dl-mint); }
.dl-chip-amber { background: var(--dl-amber-soft); color: var(--dl-amber); }
.dl-chip-sky { background: var(--dl-sky-soft); color: var(--dl-sky); }
.dl-chip-grey { background: var(--dl-soft-ink); color: var(--dl-ink-2); }

.dl-check {
  width: 20px;
  height: 20px;
  border-radius: 7px;
  border: 1.5px solid var(--dl-line-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: var(--dl-surface);
  cursor: pointer;
  transition: all 0.15s;
  color: #fff;
}
.dl-check[data-on="true"] {
  background: var(--dl-mint);
  border-color: var(--dl-mint);
}

}

.dl-ai-text {
  background: var(--dl-ai);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.dl-scroll::-webkit-scrollbar {
  width: 8px;
}
.dl-scroll::-webkit-scrollbar-thumb {
  background: var(--dl-line-2);
  border-radius: 8px;
}

.dl-md p { margin: 0 0 8px; }
.dl-md p:last-child { margin-bottom: 0; }
.dl-md ul, .dl-md ol { margin: 0 0 8px; padding-left: 18px; }
.dl-md li { margin: 2px 0; }
.dl-md ul li { list-style: disc; }
.dl-md ol li { list-style: decimal; }
.dl-md strong { font-weight: 700; }
.dl-md a { color: var(--dl-primary); text-decoration: underline; text-underline-offset: 2px; }
.dl-md h1, .dl-md h2, .dl-md h3 { font-size: 14px; font-weight: 700; margin: 10px 0 4px; }
.dl-md table { border-collapse: collapse; font-size: 12.5px; margin: 6px 0; }
.dl-md th, .dl-md td { border: 1px solid var(--dl-line); padding: 4px 6px; text-align: left; }

@keyframes dl-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
.dl-in {
  animation: dl-in 0.3s ease-out both;
}
@keyframes dl-pulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
.dl-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dl-primary);
  display: inline-block;
  animation: dl-pulse 1.2s infinite;
}
@media (prefers-reduced-motion: reduce) {
  .dl-in, .dl-dot { animation: none; }
}

/* Scene animations */
@keyframes dl-drift {
  from { transform: translateX(-12%); }
  to { transform: translateX(112%); }
}
.dl-cloud { animation: dl-drift linear infinite; }
@keyframes dl-fly {
  from { transform: translate(-200px, 40px); }
  to { transform: translate(1800px, -60px); }
}
.dl-plane { animation: dl-fly 38s linear infinite; }
@keyframes dl-rain {
  from { transform: translateY(-40px); }
  to { transform: translateY(560px); }
}
.dl-rain line { animation: dl-rain 0.9s linear infinite; }
@keyframes dl-twinkle {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 1; }
}
.dl-star { animation: dl-twinkle 3s ease-in-out infinite; }
@keyframes dl-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}
.dl-bob { animation: dl-bob 2.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .dl-cloud, .dl-plane, .dl-rain line, .dl-star, .dl-bob { animation: none; }
}

.dl-tile {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  padding: 14px;
  text-align: left;
  transition: transform 0.15s, box-shadow 0.15s;
}
.dl-tile:hover {
  border-color: var(--dl-line-2);
  box-shadow: 0 14px 30px -22px rgba(20, 23, 28, 0.35);
}

/* ── Motion extras ──────────────────────────────────────────────────── */

/* Confetti burst, spawned by burst() in components/move/motion.tsx. */
.dl-burst {
  position: fixed;
  z-index: 80;
  width: 0;
  height: 0;
  pointer-events: none;
}
.dl-burst i {
  position: absolute;
  left: -4px;
  top: -4px;
  width: 8px;
  height: 8px;
  border-radius: 2px;
  animation: dl-burst 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.dl-burst b {
  position: absolute;
  left: 0;
  top: -12px;
  transform: translateX(-50%);
  white-space: nowrap;
  font: 600 13px/1 var(--font-dl), system-ui, sans-serif;
  color: #fff;
  background: var(--dl-solid);
  padding: 6px 10px;
  border-radius: 999px;
  animation: dl-word 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes dl-burst {
  0% { transform: translate(0, 0) rotate(0) scale(1); opacity: 1; }
  100% { transform: translate(var(--dx), calc(var(--dy) + 30px)) rotate(var(--r)) scale(0.6); opacity: 0; }
}
@keyframes dl-word {
  0% { transform: translate(-50%, 6px) scale(0.7); opacity: 0; }
  20% { transform: translate(-50%, -8px) scale(1.05); opacity: 1; }
  70% { opacity: 1; }
  100% { transform: translate(-50%, -36px) scale(1); opacity: 0; }
}

/* Icon badge wiggle on hover of its card. */
.dl-card:hover .dl-wiggle,
.dl-wiggle:hover {
  animation: dl-wiggle 0.6s ease;
}
@keyframes dl-wiggle {
  0%, 100% { transform: rotate(0) scale(1); }
  25% { transform: rotate(-12deg) scale(1.08); }
  60% { transform: rotate(9deg) scale(1.08); }
}

/* Check pop when a step is ticked. */
.dl-check[data-on="true"] {
  animation: dl-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes dl-pop {
  0% { transform: scale(0.6); }
  100% { transform: scale(1); }
}

/* Gentle float for decorative bits. */
.dl-float { animation: dl-float 5s ease-in-out infinite; }
@keyframes dl-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

/* Van hop when the scene is tapped. */
.dl-hop { animation: dl-hop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes dl-hop {
  0%, 100% { transform: translateY(0); }
  40% { transform: translateY(-16px) rotate(-4deg); }
}

/* Coin dropping into the jar. */
.dl-coin { animation: dl-coin 0.9s cubic-bezier(0.55, 0, 0.75, 0.4) forwards; }
@keyframes dl-coin {
  0% { transform: translateY(-80px) rotate(0); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translateY(120px) rotate(200deg); opacity: 0; }
}

/* Shimmering accent text. */
.dl-shimmer {
  background: linear-gradient(90deg, #3451e8, #7c5cff, #e5486a, #7c5cff, #3451e8);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: dl-shimmer 6s linear infinite;
}
@keyframes dl-shimmer { to { background-position: 200% center; } }

@media (prefers-reduced-motion: reduce) {
  .dl-wiggle, .dl-check[data-on="true"], .dl-float, .dl-hop, .dl-coin, .dl-shimmer { animation: none !important; }
}

/* Pointer sparkle trail over the hero scene. */
.dl-spark {
  position: fixed;
  z-index: 80;
  width: var(--s);
  height: var(--s);
  margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2);
  pointer-events: none;
  background: var(--c);
  clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
  animation: dl-spark 0.8s ease-out forwards;
}
@keyframes dl-spark {
  0% { transform: scale(0.4) rotate(0); opacity: 1; }
  100% { transform: translateY(14px) scale(1.1) rotate(120deg); opacity: 0; }
}

/* Cute hover lifts. */
.dl .dl-btn { transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s, box-shadow 0.2s; }
.dl .dl-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 18px -10px rgba(52, 81, 232, 0.55); }
.dl .dl-btn:active:not(:disabled) { transform: translateY(0) scale(0.96); }

/* Task rows slide a touch and their check box glows. */
.dl .dl-row { transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s; }
.dl .dl-row:hover { transform: translateX(4px); }
.dl .dl-row:hover .dl-check:not([data-on="true"]) { border-color: var(--dl-primary); box-shadow: 0 0 0 4px var(--dl-primary-soft); }

/* Icons inside tiles and nav bounce on hover. */
.dl .dl-hop-icon { transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.dl button:hover > .dl-hop-icon,
.dl a:hover > .dl-hop-icon,
.dl .dl-tile:hover .dl-hop-icon { transform: translateY(-3px) rotate(-8deg) scale(1.12); }

/* Chips and stamps tilt playfully. */
.dl .dl-chip { transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); }
.dl .dl-chip:hover { transform: rotate(-3deg) scale(1.06); }

@media (prefers-reduced-motion: reduce) {
  .dl .dl-btn:hover, .dl .dl-row:hover, .dl .dl-chip:hover, .dl button:hover > .dl-hop-icon, .dl .dl-tile:hover .dl-hop-icon { transform: none; }
}

/* The water surface in the savings jar ripples. */
.dl-wave { animation: dl-wave 3.2s linear infinite; }
@keyframes dl-wave { to { transform: translateX(90px); } }
@media (prefers-reduced-motion: reduce) { .dl-wave { animation: none; } }

/* ── Planner extras ─────────────────────────────────────────────────── */

/* Bike wheels and pedals. */
.dl-spin { animation: dl-spin 1.1s linear infinite; transform-box: view-box; }
@keyframes dl-spin { to { transform: rotate(360deg); } }
.dl-pedal { animation: dl-pedal 0.55s ease-in-out infinite alternate; transform-box: view-box; }
@keyframes dl-pedal { to { transform: rotate(14deg); } }

/* Birds crossing the sky. */
.dl-birds { animation: dl-birds 46s linear infinite; }
@keyframes dl-birds {
  from { transform: translate(-120px, 20px); }
  to { transform: translate(1760px, -40px); }
}

/* Bubbles rising in the focus glass. */
.dl-bubble { animation: dl-bubble 2.4s ease-in infinite; }
@keyframes dl-bubble {
  from { transform: translateY(0); opacity: 0.8; }
  to { transform: translateY(-120px); opacity: 0; }
}

/* Timeline blocks. */
.dl-block { transition: box-shadow 0.2s; }
.dl-block:hover { box-shadow: 0 14px 28px -18px rgba(14, 21, 48, 0.55); }
.dl-hscroll::-webkit-scrollbar { height: 8px; }
.dl-hscroll::-webkit-scrollbar-thumb { background: var(--dl-line-2); border-radius: 8px; }

.dl-check { border-color: var(--dl-line-2); }

@media (prefers-reduced-motion: reduce) {
  .dl-spin, .dl-pedal, .dl-birds, .dl-bubble { animation: none; }
}

/* Weather in the scene. */
@keyframes dl-rain { from { transform: translateY(-40px); } to { transform: translateY(560px); } }
.dl-rain line { animation: dl-rain 0.9s linear infinite; }
@keyframes dl-snow { from { transform: translate(0, -40px); } to { transform: translate(40px, 600px); } }
.dl-snow circle { animation: dl-snow 6s linear infinite; }
@media (prefers-reduced-motion: reduce) { .dl-rain line, .dl-snow circle { animation: none; } }

/* Range sliders. */
.dl-range { -webkit-appearance: none; appearance: none; height: 8px; border-radius: 999px; background: var(--dl-line); outline: none; }
.dl-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 3px solid var(--dl-primary); box-shadow: 0 4px 10px -4px rgba(14,21,48,0.4); cursor: pointer; transition: transform 0.2s; }
.dl-range::-webkit-slider-thumb:hover { transform: scale(1.15); }
.dl-range::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: #fff; border: 3px solid var(--dl-primary); cursor: pointer; }

/* No visible scrollbars anywhere; scrolling still works. */
html, body, .dl, .dl * { scrollbar-width: none; -ms-overflow-style: none; }
html::-webkit-scrollbar, body::-webkit-scrollbar, .dl *::-webkit-scrollbar { display: none; width: 0; height: 0; }

/* Hero: city under the day's arc. */
@keyframes dl-cloud2 { from { transform: translateX(-160px); } to { transform: translateX(var(--w)); } }
.dl-cloud2 { animation: dl-cloud2 linear infinite; }
@keyframes dl-balloon { from { transform: translateX(-100px); } to { transform: translateX(var(--w)); } }
.dl-balloon { animation: dl-balloon 95s linear infinite; animation-delay: -30s; }
@keyframes dl-rays { to { transform: rotate(360deg); } }
.dl-rays { animation: dl-rays 40s linear infinite; }
@keyframes dl-pulse-ring { 0% { transform: scale(0.6); opacity: 0.6; } 100% { transform: scale(1.9); opacity: 0; } }
.dl-pulse-ring { animation: dl-pulse-ring 1.8s ease-out infinite; }
@keyframes dl-window { 0%, 92%, 100% { opacity: 0.9; } 95% { opacity: 0.25; } }
.dl-window { animation: dl-window 7s ease-in-out infinite; }

/* Live dot. */
@keyframes dl-live { 0% { box-shadow: 0 0 0 0 rgba(229, 72, 106, 0.55); } 100% { box-shadow: 0 0 0 8px rgba(229, 72, 106, 0); } }
.dl-live { width: 7px; height: 7px; border-radius: 50%; background: #e5486a; animation: dl-live 1.4s ease-out infinite; display: inline-block; }

@media (prefers-reduced-motion: reduce) {
  .dl-cloud2, .dl-balloon, .dl-rays, .dl-pulse-ring, .dl-window, .dl-live { animation: none; }
}

/* Hero v3: drifting colour blooms + breathing dial marks. */
@keyframes dl-drift-a { 50% { transform: translate(60px, 30px); } }
@keyframes dl-drift-b { 50% { transform: translate(-70px, 20px); } }
.dl-drift-a { animation: dl-drift-a 26s ease-in-out infinite; }
.dl-drift-b { animation: dl-drift-b 32s ease-in-out infinite; }
@keyframes dl-breathe { 50% { opacity: 0.12; } }
.dl-breathe { animation: dl-breathe 2.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .dl-drift-a, .dl-drift-b, .dl-breathe { animation: none; } }

/* Horizontal scrollers fade at the edges so they read as "more this way". */
.dl-fade-x {
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 18px, #000 calc(100% - 48px), transparent);
  mask-image: linear-gradient(90deg, transparent 0, #000 18px, #000 calc(100% - 48px), transparent);
}

/* Select: room for the chevron, no native arrow. */
.dl-select {
  -webkit-appearance: none;
  appearance: none;
  padding-right: 30px !important;
  cursor: pointer;
}

/* Paper hero: everything moves a little. */
@keyframes dl-breath { 50% { transform: translateY(-4px); } }
.dl-breath { animation: dl-breath 8s ease-in-out infinite; }
@keyframes dl-sway { 0%, 100% { transform: rotate(-2.5deg); } 50% { transform: rotate(2.5deg); } }
.dl-sway { animation: dl-sway 4.5s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes dl-mill { to { transform: rotate(360deg); } }
.dl-mill { animation: dl-mill 9s linear infinite; }
@keyframes dl-birds2 { from { transform: translateX(-120px); } to { transform: translateX(var(--w)); } }
.dl-birds2 { animation: dl-birds2 38s linear infinite; animation-delay: -12s; }
@keyframes dl-flap { 50% { transform: scaleY(0.4); } }
.dl-flap { animation: dl-flap 0.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .dl-breath, .dl-sway, .dl-mill, .dl-birds2, .dl-flap { animation: none; }
}
````

### `src/components/planner/data/calendar.ts`

````ts
"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/**
 * Calendar: your own events, plus everything other pages already know
 * (today's blocks, trips, birthdays, bills) gathered into one view.
 */
export type Kind = "me" | "work" | "family" | "health" | "money" | "trip";

export const KINDS: { id: Kind; label: string; tone: Tone }[] = [
  { id: "work", label: "Work", tone: "blue" },
  { id: "me", label: "Me", tone: "violet" },
  { id: "family", label: "Family", tone: "pink" },
  { id: "health", label: "Health", tone: "green" },
  { id: "money", label: "Money", tone: "sun" },
  { id: "trip", label: "Trips", tone: "coral" },
];
export const KIND_TONE = Object.fromEntries(KINDS.map((k) => [k.id, k.tone])) as Record<Kind, Tone>;

export interface CalEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  start?: number; // minutes; missing = all day
  end?: number;
  kind: Kind;
  where?: string;
  weekly?: boolean; // repeats on this weekday
  task?: boolean; // a to-do with a date: shows a checkbox
  done?: boolean;
}

export interface CalendarState {
  events: CalEvent[];
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const rel = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};
const h = (hh: number, mm = 0) => hh * 60 + mm;

// Seeded around today so the month always looks lived in.
const SEED: CalendarState = {
  events: [
    { id: "e1", title: "Spanish class", date: rel(-3), start: h(19), end: h(20), kind: "me", where: "Instituto", weekly: true },
    { id: "e2", title: "Kiki's swim class", date: rel(1), start: h(18), end: h(19), kind: "family", where: "Leisure centre", weekly: true },
    { id: "e3", title: "Team stand-up", date: rel(-4), start: h(9, 30), end: h(9, 45), kind: "work", weekly: true },
    { id: "e4", title: "Pottery class", date: rel(2), start: h(10), end: h(12), kind: "me", where: "Clay House" },
    { id: "e5", title: "Dentist check-up", date: rel(4), start: h(9, 30), end: h(10), kind: "health", where: "Dr Okafor" },
    { id: "e6", title: "Team holiday lunch", date: rel(5), start: h(12, 30), end: h(14), kind: "work", where: "Osteria Nove" },
    { id: "e7", title: "Christmas at Rosa's", date: rel(7), kind: "family", where: "Brighton" },
    { id: "e8", title: "Long run 18k", date: rel(9), start: h(7), end: h(9), kind: "health", where: "Riverside" },
    { id: "e9", title: "New Year's Eve dinner", date: rel(13), start: h(19, 30), end: h(23), kind: "family" },
    { id: "e10", title: "Quarterly review", date: rel(19), start: h(10), end: h(11, 30), kind: "work" },
    { id: "e11", title: "Parents' evening", date: rel(21), start: h(17), end: h(18), kind: "family", where: "Kiki's school" },
    { id: "e12", title: "Car service", date: rel(-6), start: h(8, 30), end: h(9), kind: "money", where: "Garage" },
    { id: "e13", title: "Coffee with Priya", date: rel(-2), start: h(16), end: h(17), kind: "me", where: "Café Lumen" },
    { id: "e14", title: "Book club", date: rel(11), start: h(19), end: h(21), kind: "me", where: "Ana's flat" },
    { id: "e16", title: "Renew passport", date: rel(6), kind: "me", task: true },
    { id: "e17", title: "Send Goa packing list", date: rel(1), kind: "trip", task: true },
    { id: "e15", title: "Pitch to Northwind", date: rel(3), start: h(14), end: h(15), kind: "work", where: "Video call" },
  ],
};

export const calendarStore = registerStore<CalendarState>("planner_calendar_v1", SEED);
````

### `src/components/planner/data/family.ts`

````ts
"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/**
 * Family & home: people, whose-turn rota, birthdays, chore wheel, keep in
 * touch, plants and the shared lists. Edit SEED to change the demo family.
 *
 * Photos: drop square images in public/family/ and set `photo` below, e.g.
 * photo: "https://smartduke.studio/demo/day-planner/family/maya.webp". Without a photo each person gets a drawn avatar.
 */

export interface Person {
  id: string;
  name: string;
  role: string;
  tone: Tone;
  photo?: string;
  look: { skin: string; hair: string; hairStyle: "bun" | "short" | "curly" | "grey"; shirt: string };
}

export interface Rota {
  id: string;
  job: string;
  icon: "car" | "pan" | "dish" | "bin";
  order: string[]; // person ids; order[turn] is up now
  turn: number;
}

export interface Birthday {
  id: string;
  name: string;
  date: string; // MM-DD
  age?: number; // age they'll turn
  tone: Tone;
}

export interface Friend {
  id: string;
  name: string;
  last: number; // days since the last call
  every: number; // aim: call every N days
  tone: Tone;
}

export interface Plant {
  id: string;
  name: string;
  kind: "monstera" | "cactus" | "fern" | "snake";
  every: number; // water every N days
  since: number; // days since last watered
}

export interface Item {
  id: string;
  text: string;
  who: string; // person id
  done: boolean;
  from?: "meals"; // added by the Health meal plan
}

export interface FamilyState {
  people: Person[];
  rota: Rota[];
  birthdays: Birthday[];
  wheel: string[];
  friends: Friend[];
  plants: Plant[];
  chores: Item[];
  groceries: Item[];
  week: Record<string, number>; // chores done this week per person
}

export const SEED: FamilyState = {
  people: [
    { id: "maya", name: "Maya", role: "Mum", tone: "coral", look: { skin: "#e8b48f", hair: "#2b1d16", hairStyle: "bun", shirt: "#e5486a" } },
    { id: "arjun", name: "Arjun", role: "Dad", tone: "blue", look: { skin: "#c68b62", hair: "#1c1a24", hairStyle: "short", shirt: "#3451e8" } },
    { id: "kiki", name: "Kiki", role: "8 years", tone: "sun", look: { skin: "#d9a07a", hair: "#3a2418", hairStyle: "curly", shirt: "#ffc53d" } },
    { id: "rosa", name: "Rosa", role: "Grandma", tone: "violet", look: { skin: "#efc6a8", hair: "#d9dbe4", hairStyle: "grey", shirt: "#7c5cff" } },
  ],
  rota: [
    { id: "r1", job: "School run", icon: "car", order: ["arjun", "maya", "rosa"], turn: 0 },
    { id: "r2", job: "Dinner", icon: "pan", order: ["maya", "arjun", "rosa"], turn: 1 },
    { id: "r3", job: "Dishes", icon: "dish", order: ["kiki", "arjun", "maya"], turn: 0 },
    { id: "r4", job: "Bins out", icon: "bin", order: ["arjun", "kiki"], turn: 1 },
  ],
  birthdays: [
    { id: "b1", name: "Ana", date: "12-29", age: 34, tone: "pink" },
    { id: "b2", name: "Kiki", date: "01-14", age: 9, tone: "sun" },
    { id: "b3", name: "Rosa", date: "03-02", age: 71, tone: "violet" },
  ],
  wheel: ["Vacuum", "Laundry", "Bathroom", "Windows", "Fridge clean", "Sheets", "Dusting", "Car wash"],
  friends: [
    { id: "f1", name: "Mum", last: 9, every: 4, tone: "coral" },
    { id: "f2", name: "Leo", last: 21, every: 14, tone: "blue" },
    { id: "f3", name: "Priya", last: 3, every: 7, tone: "green" },
    { id: "f4", name: "Sam", last: 34, every: 30, tone: "violet" },
    { id: "f5", name: "Uncle Ravi", last: 15, every: 21, tone: "sun" },
  ],
  plants: [
    { id: "p1", name: "Monty", kind: "monstera", every: 4, since: 5 },
    { id: "p2", name: "Spike", kind: "cactus", every: 14, since: 6 },
    { id: "p3", name: "Fernanda", kind: "fern", every: 2, since: 3 },
    { id: "p4", name: "Sly", kind: "snake", every: 10, since: 2 },
  ],
  chores: [
    { id: "c1", text: "Fix the wobbly chair", who: "arjun", done: false },
    { id: "c2", text: "Tidy the toy corner", who: "kiki", done: true },
    { id: "c3", text: "Book the boiler service", who: "maya", done: false },
    { id: "c4", text: "Fold the laundry", who: "rosa", done: false },
  ],
  groceries: [
    { id: "g1", text: "Oat milk ×2", who: "maya", done: false },
    { id: "g2", text: "Basmati rice", who: "arjun", done: false },
    { id: "g3", text: "Strawberries", who: "kiki", done: true },
    { id: "g4", text: "Coriander + limes", who: "rosa", done: false },
    { id: "g5", text: "Dishwasher tablets", who: "arjun", done: false },
  ],
  week: { maya: 7, arjun: 5, kiki: 4, rosa: 6 },
};

export const familyStore = registerStore<FamilyState>("planner_family_v1", SEED);

/** Days until a MM-DD date, counting from today (0 = today). */
export function daysUntil(mmdd: string, from = new Date()) {
  const [m, d] = mmdd.split("-").map(Number);
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let next = new Date(from.getFullYear(), m - 1, d);
  if (next < today) next = new Date(from.getFullYear() + 1, m - 1, d);
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}

export function familySummary(s: FamilyState) {
  const next = [...s.birthdays].map((b) => ({ name: b.name, days: daysUntil(b.date) })).sort((a, b) => a.days - b.days)[0] ?? null;
  return {
    nextBirthday: next,
    thirstyPlants: s.plants.filter((p) => p.since >= p.every).length,
    choresLeft: s.chores.filter((c) => !c.done).length,
  };
}
````

### `src/components/planner/data/health.ts`

````ts
"use client";

import { registerStore } from "../kv";

/**
 * Health: water, today's workout, steps, sleep and the week's meals.
 * Edit SEED to change the demo a new visitor sees.
 */

export type Muscle = "shoulders" | "chest" | "arms" | "core" | "back" | "legs";

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  done: number; // sets finished
  muscles: Muscle[];
}

export interface Meal {
  id: string;
  day: number; // 0 = Monday
  name: string;
  items: string[];
  on: boolean; // in this week's plan
}

export interface HealthState {
  v: 1;
  water: { glasses: number; goal: number; last: number }; // last sip, minutes from midnight
  workout: { name: string; exercises: Exercise[] };
  trainedThisWeek: Partial<Record<Muscle, string[]>>; // earlier days this week
  steps: { today: number; goal: number; week: number[] }; // Mon..Sun, today live
  sleep: { bed: number; wake: number; nights: number[] }; // minutes; last 7 nights in hours
  plate: { veg: number; protein: number; grains: number; fruit: number };
  meals: Meal[];
  bought: string[]; // ticked grocery items
}

export const PLATE_GOAL = { veg: 3, protein: 2, grains: 2, fruit: 2 };

export const SEED: HealthState = {
  v: 1,
  water: { glasses: 3, goal: 8, last: 8 * 60 + 50 },
  workout: {
    name: "Upper body + core",
    exercises: [
      { id: "e1", name: "Push-ups", sets: 3, reps: "12 reps", done: 3, muscles: ["chest", "arms"] },
      { id: "e2", name: "Dumbbell press", sets: 3, reps: "10 × 8 kg", done: 1, muscles: ["shoulders", "arms"] },
      { id: "e3", name: "Bent-over row", sets: 3, reps: "10 × 10 kg", done: 0, muscles: ["back", "arms"] },
      { id: "e4", name: "Plank", sets: 3, reps: "45 sec", done: 0, muscles: ["core"] },
      { id: "e5", name: "Goblet squat", sets: 2, reps: "12 × 12 kg", done: 0, muscles: ["legs", "core"] },
    ],
  },
  trainedThisWeek: { legs: ["Mon"], core: ["Mon", "Wed"], back: ["Wed"] },
  steps: { today: 4280, goal: 8000, week: [6240, 8410, 5120, 9830, 4280, 0, 0] },
  sleep: { bed: 23 * 60 + 15, wake: 6 * 60 + 45, nights: [6.4, 7.3, 8.1, 5.8, 7.6, 6.9, 7.5] },
  plate: { veg: 1, protein: 1, grains: 1, fruit: 0 },
  meals: [
    { id: "m1", day: 0, name: "Lentil soup", items: ["Red lentils", "Carrots", "Onions", "Lemons"], on: true },
    { id: "m2", day: 1, name: "Chickpea curry", items: ["Chickpeas", "Spinach", "Coconut milk", "Rice", "Onions"], on: true },
    { id: "m3", day: 2, name: "Pasta primavera", items: ["Pasta", "Courgette", "Peas", "Parmesan"], on: true },
    { id: "m4", day: 3, name: "Salmon + greens", items: ["Salmon", "Broccoli", "Lemons", "Potatoes"], on: true },
    { id: "m5", day: 4, name: "Veggie tacos", items: ["Tortillas", "Black beans", "Avocados", "Tomatoes"], on: true },
    { id: "m6", day: 5, name: "Shakshuka", items: ["Eggs", "Tomatoes", "Peppers", "Bread"], on: false },
    { id: "m7", day: 6, name: "Roast + veg", items: ["Chicken", "Potatoes", "Carrots", "Broccoli"], on: false },
  ],
  bought: ["Red lentils", "Carrots", "Onions"],
};

export const healthStore = registerStore<HealthState>("planner_health_v1", SEED);

export function healthSummary(s: HealthState) {
  const workoutTotal = s.workout.exercises.reduce((n, e) => n + e.sets, 0);
  const workoutDone = s.workout.exercises.reduce((n, e) => n + Math.min(e.done, e.sets), 0);
  return {
    glasses: s.water.glasses,
    glassGoal: s.water.goal,
    steps: s.steps.today,
    stepGoal: s.steps.goal,
    sleepHours: sleepHours(s.sleep.bed, s.sleep.wake),
    workoutDone,
    workoutTotal,
  };
}

export function sleepHours(bed: number, wake: number) {
  const m = (wake - bed + 24 * 60) % (24 * 60);
  return Math.round((m / 60) * 10) / 10;
}
````

### `src/components/planner/data/journal.ts`

````ts
"use client";

import { registerStore } from "../kv";

/**
 * Journal data: a mood + three gratitude lines per day, written entries,
 * and the focus sessions of earlier days this week (today's come from the
 * day store). Edit SEED to change the demo.
 */

export interface DayLog {
  mood: number; // 1..5
  grat: string[]; // up to three lines
}

export interface Entry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  text: string;
  mood: number;
  tags: string[];
}

export interface JournalState {
  v: 1;
  days: Record<string, DayLog>;
  entries: Entry[];
  focusWeek: number[]; // sessions Mon..Sun for days before today
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const LINES = [
  "Morning light on the kitchen table",
  "A long call with Mum",
  "Coffee that came out just right",
  "Finished a hard chapter",
  "Ana's laugh at lunch",
  "Rain on the window while reading",
  "A quiet walk by the river",
  "The plants put out new leaves",
  "Fresh bread from the corner bakery",
  "A kind note from a client",
  "Slept a full eight hours",
  "Yoga felt easy today",
  "Leo sent photos from the trip",
  "Cleared the inbox to zero",
  "Warm socks, cold evening",
  "A new song on repeat",
  "Lunch in the sun",
  "Someone held the door and smiled",
  "The deck finally clicked",
  "Pancakes on a Sunday",
  "A good stretch after the run",
  "Fixed the wobbly chair",
  "The sky went pink at seven",
  "Tea with a friend",
];

// Deterministic pseudo-random so the demo looks the same everywhere.
function rand(seed: number) {
  let t = Math.imul(seed + 1, 2654435761) >>> 0;
  t ^= t >>> 15;
  t = Math.imul(t, 0x2c1b3c6d);
  t ^= t >>> 12;
  t = Math.imul(t, 0x297a2d39);
  t ^= t >>> 15;
  return (t >>> 0) / 4294967296;
}

function seedDays(): Record<string, DayLog> {
  const out: Record<string, DayLog> = {};
  const start = new Date(2026, 0, 1);
  const end = new Date(2026, 11, 17);
  for (let d = new Date(start), i = 0; d <= end; d.setDate(d.getDate() + 1), i++) {
    const r = rand(i);
    if (r < 0.06) continue; // a few days skipped, like real life
    const season = Math.sin(((i - 60) / 365) * Math.PI * 2) * 0.45; // brighter in summer
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 0.5 : 0;
    const lift = i > 318 ? 0.8 : 0; // a good few weeks lately
    const m = Math.max(1, Math.min(5, Math.round(3.1 + season + weekend + lift + (rand(i + 500) - 0.5) * 3.6)));
    const n = rand(i + 900) < 0.25 ? 1 : 3;
    const grat = Array.from({ length: n }, (_, k) => LINES[Math.floor(rand(i * 3 + k + 77) * LINES.length)]);
    out[iso(d)] = { mood: m, grat };
  }
  return out;
}

export const SEED: JournalState = {
  v: 1,
  days: seedDays(),
  entries: [
    { id: "e1", date: "2026-12-17", title: "The deck finally has a spine", text: "Moved the customer quote to slide one and everything after it made sense. Stop opening with charts.", mood: 4, tags: ["work", "win"] },
    { id: "e2", date: "2026-12-15", title: "Slow Monday", text: "Woke tired, skipped the run, did a short walk instead. That was enough. Early night.", mood: 2, tags: ["rest"] },
    { id: "e3", date: "2026-12-13", title: "Market with Ana", text: "Bought too many oranges and a small blue bowl. We talked about the ceramics class for an hour.", mood: 5, tags: ["friends", "weekend"] },
    { id: "e4", date: "2026-12-10", title: "Chapter 3 draft", text: "Wrote 1,800 words at the library. The harbour scene still needs a reason to exist.", mood: 4, tags: ["writing"] },
    { id: "e5", date: "2026-12-06", title: "Saying no", text: "Turned down the weekend workshop. Felt guilty for ten minutes, then relieved for the rest of the day.", mood: 3, tags: ["boundaries"] },
  ],
  focusWeek: [3, 4, 2, 5, 3, 2, 1],
};

export const journalStore = registerStore<JournalState>("planner_journal_v1", SEED);

export const MOOD_WORDS = ["Rough", "Low", "Okay", "Good", "Great"];
export const MOOD_COLOR = ["#e5486a", "#ff8a65", "#ffc53d", "#1d8fe1", "#0e9f6e"];
export const MOOD_SOFT = ["#ffe8ee", "#ffeee6", "#fff3d1", "#e3f1ff", "#e0f6ec"];

/** For the Today page: lines written today and the gratitude streak. */
export function journalSummary(s: JournalState, today = new Date()) {
  const key = iso(today);
  const gratitudeToday = s.days[key]?.grat.filter((l) => l.trim()).length ?? 0;
  let streak = 0;
  const d = new Date(today);
  if (!gratitudeToday) d.setDate(d.getDate() - 1);
  while (s.days[iso(d)]?.grat.some((l) => l.trim())) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return { gratitudeToday, streak };
}
````

### `src/components/planner/data/library.ts`

````ts
"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/**
 * The Library: your shelf, the book you're reading, what's next, and a
 * language you're learning. Titles and authors are invented for the demo.
 *
 * Real covers: drop /public/covers/<id>.webp and add the id to COVER_FILES.
 */
export const COVER_FILES: string[] = [
  "lantern-keeper", "salt-and-ember", "quiet-kind-of-fast", "north-of-the-orchard",
  "small-rooms", "cartographers-daughter", "ninety-days-of-bread", "paper-moons",
  "how-rivers-remember", "slow-garden", "field-notes-on-joy", "copper-sky",
  "atlas-of-small-things", "tidewater",
];

export type BookStatus = "read" | "reading" | "want";
export type Motif = "lantern" | "wave" | "sun" | "leaf" | "moon" | "mountain" | "bird" | "bread";

export interface Book {
  id: string;
  title: string;
  author: string;
  pages: number;
  page: number;
  status: BookStatus;
  tone: Tone;
  motif: Motif;
  rating: number; // 0..5
  notes: string;
  h: number; // spine height, 0..1
  w: number; // spine width in px
  finished?: string; // "12 Nov"
}

export interface Card {
  q: string;
  a: string;
  hint: string;
}

export interface LibraryState {
  books: Book[];
  currentId: string | null;
  queue: string[]; // "want" books, in reading order
  goal: number;
  readBefore: number; // books finished this year that aren't on the shelf
  pace: number; // pages a day, your average
  pagesLog: number[]; // last 14 days, oldest first; the last is today
  heat: number[]; // last 84 days of pages, oldest first
  learn: { name: string; flag: string; lesson: number; streak: number; week: boolean[]; doneToday: boolean; xp: number; idx: number; cards: Card[] };
}

const b = (id: string, title: string, author: string, pages: number, status: BookStatus, tone: Tone, motif: Motif, h: number, w: number, extra: Partial<Book> = {}): Book => ({
  id, title, author, pages, page: status === "read" ? pages : 0, status, tone, motif, rating: status === "read" ? 4 : 0, notes: "", h, w, ...extra,
});

export const SEED: LibraryState = {
  books: [
    b("lantern-keeper", "The Lantern Keeper", "Iris Vale", 320, "reading", "blue", "lantern", 0.92, 52, { page: 142, notes: "Chapter 9: the lighthouse scene. Read it twice." }),
    b("salt-and-ember", "Salt & Ember", "Tomas Rhee", 288, "read", "coral", "sun", 0.78, 46, { rating: 5, finished: "2 Dec", notes: "The cooking letters made me hungry." }),
    b("quiet-kind-of-fast", "A Quiet Kind of Fast", "June Okafor", 212, "read", "ink", "moon", 0.66, 38, { finished: "21 Nov" }),
    b("north-of-the-orchard", "North of the Orchard", "Lena Marsh", 356, "read", "green", "leaf", 0.88, 56, { rating: 5, finished: "9 Nov" }),
    b("small-rooms", "Small Rooms, Big Weather", "Pell Adair", 240, "want", "sky", "wave", 0.72, 42),
    b("cartographers-daughter", "The Cartographer's Daughter", "Mina Sol", 410, "want", "violet", "mountain", 1, 60),
    b("ninety-days-of-bread", "Ninety Days of Bread", "Arlo Finch", 198, "read", "sun", "bread", 0.62, 40, { rating: 3, finished: "28 Oct" }),
    b("paper-moons", "Paper Moons", "Sade Ivers", 264, "want", "pink", "moon", 0.74, 44),
    b("how-rivers-remember", "How Rivers Remember", "Ken Ota", 302, "read", "sky", "wave", 0.84, 48, { finished: "14 Oct" }),
    b("slow-garden", "The Slow Garden", "Rosa Lind", 176, "read", "green", "leaf", 0.6, 36, { rating: 5, finished: "30 Sep" }),
    b("field-notes-on-joy", "Field Notes on Joy", "Bea Hart", 224, "want", "sun", "sun", 0.7, 40),
    b("copper-sky", "Under the Copper Sky", "Ravi Menon", 380, "read", "coral", "mountain", 0.94, 54, { rating: 4, finished: "11 Sep" }),
    b("atlas-of-small-things", "Atlas of Small Things", "Noor Haddad", 290, "want", "violet", "bird", 0.8, 46),
    b("tidewater", "Tidewater", "Ellis Crane", 256, "read", "blue", "wave", 0.76, 44, { finished: "20 Aug" }),
  ],
  currentId: "lantern-keeper",
  queue: ["cartographers-daughter", "paper-moons", "small-rooms", "atlas-of-small-things", "field-notes-on-joy"],
  goal: 24,
  readBefore: 14,
  pace: 28,
  pagesLog: [22, 35, 18, 0, 41, 30, 26, 12, 38, 44, 20, 0, 33, 14],
  heat: Array.from({ length: 84 }, (_, i) => {
    const v = (Math.sin(i * 1.7) + Math.cos(i * 0.6) + 1.4) * 16;
    return i % 9 === 4 ? 0 : Math.max(0, Math.round(v));
  }),
  learn: {
    name: "Spanish",
    flag: "ES",
    lesson: 34,
    streak: 17,
    week: [true, true, true, true, false, false, false],
    doneToday: false,
    xp: 0,
    idx: 0,
    cards: [
      { q: "The library is open until nine.", a: "La biblioteca está abierta hasta las nueve.", hint: "abierta · hasta" },
      { q: "I'm reading a book about rivers.", a: "Estoy leyendo un libro sobre ríos.", hint: "estoy leyendo" },
      { q: "Can I borrow this one?", a: "¿Puedo tomar prestado este?", hint: "tomar prestado" },
      { q: "We'll meet at the café at noon.", a: "Nos vemos en el café al mediodía.", hint: "al mediodía" },
    ],
  },
};

export const libraryStore = registerStore<LibraryState>("planner_library_v1", SEED);

export const bookById = (s: LibraryState, id: string | null) => s.books.find((x) => x.id === id) ?? null;
export const booksRead = (s: LibraryState) => s.readBefore + s.books.filter((x) => x.status === "read").length;
export const hasCover = (id: string) => COVER_FILES.includes(id);

/** A compact view for the Today page. */
export function librarySummary(s: LibraryState) {
  const c = bookById(s, s.currentId);
  return {
    current: c ? { id: c.id, title: c.title, author: c.author, page: c.page, pages: c.pages, tone: c.tone } : null,
    booksRead: booksRead(s),
    booksGoal: s.goal,
  };
}

/** Log pages read today: moves the bookmark and feeds the charts. */
export function readPages(n: number) {
  libraryStore.update((s) => {
    const c = bookById(s, s.currentId);
    if (!c) return s;
    const to = Math.max(0, Math.min(c.pages, c.page + n));
    const delta = to - c.page;
    const pagesLog = [...s.pagesLog];
    pagesLog[pagesLog.length - 1] = Math.max(0, pagesLog[pagesLog.length - 1] + delta);
    const heat = [...s.heat];
    heat[heat.length - 1] = Math.max(0, heat[heat.length - 1] + delta);
    return { ...s, pagesLog, heat, books: s.books.map((x) => (x.id === c.id ? { ...x, page: to } : x)) };
  });
}

export function setPage(page: number) {
  const s = libraryStore.get();
  const c = bookById(s, s.currentId);
  if (c) readPages(page - c.page);
}

const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** Finish the current book; the next in the pile becomes current. */
export function finishCurrent() {
  libraryStore.update((s) => {
    const c = bookById(s, s.currentId);
    if (!c) return s;
    const [next, ...rest] = s.queue;
    return {
      ...s,
      currentId: next ?? null,
      queue: rest,
      books: s.books.map((x) =>
        x.id === c.id ? { ...x, status: "read", page: x.pages, finished: today(), rating: x.rating || 4 } : x.id === next ? { ...x, status: "reading" } : x,
      ),
    };
  });
}

/** Start a book from the pile; the current one goes back to the pile's top. */
export function startReading(id: string) {
  libraryStore.update((s) => {
    const prev = s.currentId;
    const queue = s.queue.filter((q) => q !== id);
    return {
      ...s,
      currentId: id,
      queue: prev ? [prev, ...queue] : queue,
      books: s.books.map((x) => (x.id === id ? { ...x, status: "reading" } : x.id === prev ? { ...x, status: "want" } : x)),
    };
  });
}

export function setStatus(id: string, status: BookStatus) {
  if (status === "reading") return startReading(id);
  libraryStore.update((s) => {
    const wasCurrent = s.currentId === id;
    let queue = s.queue.filter((q) => q !== id);
    if (status === "want") queue = [...queue, id];
    let currentId = s.currentId;
    let books = s.books.map((x) =>
      x.id === id ? { ...x, status, page: status === "read" ? x.pages : x.page, finished: status === "read" ? x.finished ?? today() : undefined } : x,
    );
    if (wasCurrent) {
      currentId = queue[0] ?? null;
      if (currentId) {
        queue = queue.slice(1);
        books = books.map((x) => (x.id === currentId ? { ...x, status: "reading" } : x));
      }
    }
    return { ...s, books, queue, currentId };
  });
}

export function patchBook(id: string, patch: Partial<Book>) {
  libraryStore.update((s) => ({ ...s, books: s.books.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
}
````

### `src/components/planner/data/money.ts`

````ts
"use client";

import { registerStore } from "../kv";
import type { Tone } from "../store";

/** Change this to your currency symbol. */
export const CURRENCY = "$";
export const money = (n: number, dp = 0) => `${n < 0 ? "-" : ""}${CURRENCY}${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;

export type Cat = "food" | "transport" | "fun" | "home" | "health" | "shopping";

export const CATS: Record<Cat, { label: string; tone: Tone; color: string }> = {
  food: { label: "Food", tone: "coral", color: "#e5486a" },
  transport: { label: "Transport", tone: "sky", color: "#1d8fe1" },
  fun: { label: "Fun", tone: "violet", color: "#7c5cff" },
  home: { label: "Home", tone: "sun", color: "#f5a700" },
  health: { label: "Health", tone: "green", color: "#0e9f6e" },
  shopping: { label: "Shopping", tone: "pink", color: "#e0559b" },
};

export interface Jar {
  id: string;
  name: string;
  goal: number;
  saved: number;
  monthly: number;
  tone: Tone;
  emoji: string;
}

export interface Spend {
  id: string;
  label: string;
  amount: number;
  cat: Cat;
  at: string; // HH:MM
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  day: number; // day of month it's due
  tone: Tone;
  kind: "bill" | "sub";
  paidMonth: string | null; // "2026-12" when paid this month
}

export interface MoneyState {
  dailyBudget: number;
  jars: Jar[];
  spends: Spend[];
  bills: Bill[];
  months: { m: string; spent: number }[]; // last 6 months, oldest first
  monthBudget: number;
}

export const SEED: MoneyState = {
  dailyBudget: 60,
  monthBudget: 2400,
  jars: [
    { id: "j1", name: "Bali trip", goal: 3200, saved: 2150, monthly: 350, tone: "sky", emoji: "🌴" },
    { id: "j2", name: "New laptop", goal: 1800, saved: 640, monthly: 200, tone: "violet", emoji: "💻" },
    { id: "j3", name: "Rainy-day fund", goal: 6000, saved: 4890, monthly: 400, tone: "green", emoji: "☂️" },
  ],
  spends: [
    { id: "s1", label: "Flat white", amount: 4.5, cat: "food", at: "08:05" },
    { id: "s2", label: "Metro card top-up", amount: 10, cat: "transport", at: "08:30" },
    { id: "s3", label: "Pharmacy", amount: 3.5, cat: "health", at: "09:50" },
  ],
  bills: [
    { id: "b1", name: "Rent", amount: 1250, day: 1, tone: "ink", kind: "bill", paidMonth: null },
    { id: "b2", name: "Phone", amount: 28, day: 21, tone: "sky", kind: "bill", paidMonth: null },
    { id: "b3", name: "Spotify", amount: 11, day: 24, tone: "green", kind: "sub", paidMonth: null },
    { id: "b4", name: "Electricity", amount: 64, day: 27, tone: "sun", kind: "bill", paidMonth: null },
    { id: "b5", name: "Gym", amount: 39, day: 3, tone: "coral", kind: "sub", paidMonth: null },
    { id: "b6", name: "Cloud storage", amount: 3, day: 9, tone: "violet", kind: "sub", paidMonth: null },
    { id: "b7", name: "Internet", amount: 45, day: 14, tone: "blue", kind: "bill", paidMonth: null },
  ],
  months: [
    { m: "Jul", spent: 2210 },
    { m: "Aug", spent: 2580 },
    { m: "Sep", spent: 2140 },
    { m: "Oct", spent: 2320 },
    { m: "Nov", spent: 2050 },
    { m: "Dec", spent: 1690 },
  ],
};

export const moneyStore = registerStore<MoneyState>("planner_money_v1", SEED);

export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

/** The next date a bill falls due, today included. */
export function nextDue(day: number, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let due = new Date(now.getFullYear(), now.getMonth(), day);
  if (due < today) due = new Date(now.getFullYear(), now.getMonth() + 1, day);
  return due;
}

/** Days until a bill is next due (0 = today). */
export function daysUntil(day: number, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((nextDue(day, now).getTime() - today.getTime()) / 86400000);
}

/** A bill is paid when its next due date's month is marked paid. */
export const isPaid = (b: Bill, now = new Date()) => b.paidMonth === monthKey(nextDue(b.day, now));

export function spentToday(s: MoneyState) {
  return s.spends.reduce((n, x) => n + x.amount, 0);
}

/** Small summary for the Today page. */
export function moneySummary(s: MoneyState, now = new Date()) {
  const leftToday = s.dailyBudget - spentToday(s);
  const upcoming = s.bills
    .filter((b) => !isPaid(b, now))
    .map((b) => ({ name: b.name, days: daysUntil(b.day, now), amount: b.amount }))
    .sort((a, b) => a.days - b.days);
  const goal = s.jars.reduce((n, j) => n + j.goal, 0);
  const saved = s.jars.reduce((n, j) => n + Math.min(j.saved, j.goal), 0);
  return {
    leftToday,
    dailyBudget: s.dailyBudget,
    nextBill: upcoming[0] ?? null,
    savedPct: goal ? Math.round((saved / goal) * 100) : 0,
  };
}

/** This month's spending by category: a demo base plus today's receipts. */
export const MONTH_BASE: Record<Cat, number> = { food: 420, transport: 130, fun: 210, home: 640, health: 85, shopping: 180 };
export function monthByCat(s: MoneyState) {
  const out = { ...MONTH_BASE };
  s.spends.forEach((x) => (out[x.cat] += x.amount));
  return out;
}
````

### `src/components/planner/data/plans.ts`

````ts
"use client";

import { registerStore } from "../kv";
import { moneyStore } from "./money";
import type { Tone } from "../store";

/** Plans: the year's goals, upcoming trips and events, and the week board. */

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  name: string;
  short?: string; // label on the mountain flag
  tone: Tone;
  why: string;
  milestones: Milestone[];
  notes?: string;
  habits?: string[]; // habit ids from the Today page that feed this goal
  due?: string; // YYYY-MM-DD
  jar?: string; // a Money savings jar this goal tracks
}

/** Default links between goals and Today's habits, for saved data without them. */
export const GOAL_HABITS: Record<string, string[]> = { g1: ["h3", "h6"], g2: ["h2", "h5"], g3: [], g4: ["h2"] };
export const GOAL_DUE: Record<string, string> = { g1: "2027-03-14", g2: "2027-06-30", g3: "2027-08-01", g4: "2027-05-01" };

export interface Trip {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  place: string;
  scene: "beach" | "city" | "race";
  tone: Tone;
  list: { id: string; text: string; done: boolean }[];
}

export interface WeekItem {
  id: string;
  title: string;
  day: number; // 0 = Monday
  tone: Tone;
}

export interface PlansState {
  goals: Goal[];
  trips: Trip[];
  week: WeekItem[];
  /** Milestones ticked per month, Jan..Dec, for the chart. */
  monthly: number[];
}

const m = (id: string, title: string, done = false): Milestone => ({ id, title, done });

export const SEED: PlansState = {
  goals: [
    {
      id: "g1",
      short: "Half marathon",
      name: "Run a half marathon",
      tone: "green",
      why: "Feel strong at 35",
      milestones: [m("g1a", "Run 5k without stopping", true), m("g1b", "Run 10k", true), m("g1c", "Sign up for the race", true), m("g1d", "Long run of 18k"), m("g1e", "Race day")],
    },
    {
      id: "g2",
      short: "First draft",
      name: "Write the first draft",
      tone: "violet",
      why: "The harbour book, finally",
      milestones: [m("g2a", "Outline all chapters", true), m("g2b", "Chapters 1–2", true), m("g2c", "Chapters 3–5"), m("g2d", "Chapters 6–9"), m("g2e", "Print and read it")],
    },
    {
      id: "g3",
      short: "Bali fund",
      name: "Save for Bali",
      tone: "sky",
      why: "Three weeks, no laptop",
      jar: "j1",
      milestones: [m("g3a", "Open the savings jar", true), m("g3b", "Reach 25%", true), m("g3c", "Reach 50%", true), m("g3d", "Book flights"), m("g3e", "Reach 100%")],
    },
    {
      id: "g4",
      short: "Spanish",
      name: "Learn Spanish basics",
      tone: "coral",
      why: "Order dinner without pointing",
      milestones: [m("g4a", "30-day streak", true), m("g4b", "Finish unit 1"), m("g4c", "First conversation class"), m("g4d", "Watch a film without subtitles")],
    },
  ],
  trips: [
    {
      id: "t1",
      name: "Goa trip",
      date: "2027-01-10",
      place: "Palolem, Goa",
      scene: "beach",
      tone: "sky",
      list: [
        { id: "t1a", text: "Book the train", done: true },
        { id: "t1b", text: "Sunscreen + hat", done: false },
        { id: "t1c", text: "Swimsuits", done: true },
        { id: "t1d", text: "Download offline maps", done: false },
        { id: "t1e", text: "Ask Leo to water plants", done: false },
      ],
    },
    {
      id: "t2",
      name: "Ana's wedding",
      date: "2027-02-06",
      place: "Udaipur",
      scene: "city",
      tone: "pink",
      list: [
        { id: "t2a", text: "Pick the outfit", done: true },
        { id: "t2b", text: "Gift: ceramics set", done: false },
        { id: "t2c", text: "Write the toast", done: false },
        { id: "t2d", text: "Book the hotel", done: true },
      ],
    },
    {
      id: "t3",
      name: "Half marathon",
      date: "2027-03-14",
      place: "Riverside 21k",
      scene: "race",
      tone: "green",
      list: [
        { id: "t3a", text: "New running shoes", done: true },
        { id: "t3b", text: "Long run 16k", done: false },
        { id: "t3c", text: "Collect the bib", done: false },
        { id: "t3d", text: "Plan race-day breakfast", done: false },
      ],
    },
  ],
  week: [
    { id: "w1", title: "Gym: legs", day: 0, tone: "green" },
    { id: "w2", title: "Pitch deck draft", day: 0, tone: "blue" },
    { id: "w3", title: "Call Mum", day: 1, tone: "pink" },
    { id: "w4", title: "Chapter 3", day: 1, tone: "violet" },
    { id: "w5", title: "Design review", day: 2, tone: "blue" },
    { id: "w6", title: "Long run 14k", day: 3, tone: "green" },
    { id: "w7", title: "Pay rent", day: 3, tone: "sun" },
    { id: "w8", title: "Lunch with Ana", day: 4, tone: "coral" },
    { id: "w9", title: "Deep work", day: 4, tone: "blue" },
    { id: "w10", title: "Yoga", day: 4, tone: "pink" },
    { id: "w11", title: "Farmers market", day: 5, tone: "sun" },
    { id: "w12", title: "Plan next week", day: 6, tone: "ink" },
  ],
  monthly: [2, 3, 1, 4, 3, 5, 2, 4, 6, 3, 5, 3],
};

export const plansStore = registerStore<PlansState>("planner_plans_v1", SEED);

/** Progress 0..1. A savings goal reads its Money jar, so both pages always agree. */
export const goalPct = (g: Goal) => {
  const jar = g.jar ? moneyStore.get().jars.find((j) => j.id === g.jar) : undefined;
  if (jar) return Math.min(1, jar.saved / Math.max(1, jar.goal));
  return g.milestones.filter((x) => x.done).length / Math.max(1, g.milestones.length);
};

export function daysUntil(date: string, from = new Date()) {
  const d = new Date(date + "T00:00:00");
  const f = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((d.getTime() - f.getTime()) / 86_400_000);
}

/** For the Today page: the next trip and overall goal progress (0–100). */
export function plansSummary(s: PlansState) {
  const upcoming = s.trips
    .map((t) => ({ name: t.name, days: daysUntil(t.date) }))
    .filter((t) => t.days >= 0)
    .sort((a, b) => a.days - b.days)[0] ?? null;
  const all = s.goals.flatMap((g) => g.milestones);
  const goalsPct = Math.round((all.filter((x) => x.done).length / Math.max(1, all.length)) * 100);
  return { nextTrip: upcoming, goalsPct };
}
````

### `src/components/planner/data/review.ts`

````ts
"use client";

import { registerStore } from "../kv";

/** Weekly reviews: what went well, what to change, next week's three and a word. */
export interface Review {
  week: string; // Monday, YYYY-MM-DD
  wins: string;
  change: string;
  highlights: string[];
  top: string[];
  word: string;
  stats: { tasks: string; focus: number; habits: number; mood: number };
}

export interface ReviewState {
  reviews: Review[];
}

export const reviewStore = registerStore<ReviewState>("planner_review_v1", {
  reviews: [
    {
      week: "2026-12-07",
      wins: "Ran 14k without stopping. Chapter 2 is done.",
      change: "Stop checking mail before ten.",
      highlights: ["A long call with Mum", "The deck finally clicked"],
      top: ["Pitch deck draft", "Long run 16k", "Book dentist"],
      word: "Steady",
      stats: { tasks: "18/22", focus: 19.5, habits: 71, mood: 3.6 },
    },
  ],
});

export const weekNo = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y0.getTime()) / 86400000 + 1) / 7);
};
````

### `src/components/planner/BlockSheet.tsx`

````tsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, Clock, MapPin, Minus, Plus, Trash2, X } from "lucide-react";
import { TONE, fmt, uid, update, type Block, type Step, type Tone } from "./store";
import { burst } from "./motion";

const TONES: Tone[] = ["blue", "violet", "coral", "green", "sun", "sky", "pink", "ink"];
const len = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m}m`);

function patch(id: string, fn: (b: Block) => Block) {
  update((s) => ({ ...s, blocks: s.blocks.map((b) => (b.id === id ? fn(b) : b)) }));
}

/** A day block opened up: times, place, notes, a checklist, colour, done. */
export default function BlockSheet({ block, minutes, onClose }: { block: Block | null; minutes: number; onClose: () => void }) {
  const [step, setStep] = useState("");
  useEffect(() => {
    if (!block) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [block, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {block && (
        <motion.div className="fixed inset-0 z-[60] flex justify-end bg-[#0e1530]/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside
            role="dialog"
            aria-label={block.title}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="dl-scroll flex h-full w-full max-w-[440px] flex-col overflow-y-auto bg-white shadow-2xl sm:m-3 sm:h-[calc(100%-24px)] sm:rounded-[28px]"
          >
            {/* header in the block's colour */}
            <div className="relative shrink-0 overflow-hidden px-6 pt-6 pb-5 text-white" style={{ background: TONE[block.tone].bg }}>
              <span className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full bg-white/15" />
              <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30">
                <X className="h-4 w-4" />
              </button>
              <p className="text-[11.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">
                {block.start <= minutes && block.end > minutes ? "Happening now" : block.end <= minutes ? "Earlier today" : `In ${len(block.start - minutes)}`}
              </p>
              <input
                value={block.title}
                onChange={(e) => patch(block.id, (b) => ({ ...b, title: e.target.value }))}
                aria-label="Title"
                className="dl-display mt-1 w-full bg-transparent pr-10 text-[30px] leading-tight text-white outline-none placeholder:text-white/60"
              />
              <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-white/85">
                <Clock className="h-3.5 w-3.5" /> {fmt(block.start)}–{fmt(block.end)} · {len(block.end - block.start)}
              </p>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-6">
              {/* time */}
              <div className="grid grid-cols-2 gap-3">
                {(["start", "end"] as const).map((k) => (
                  <div key={k} className="rounded-2xl border p-3" style={{ borderColor: "var(--dl-line)" }}>
                    <p className="dl-eyebrow">{k === "start" ? "Starts" : "Ends"}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dl-surface-2)] hover:bg-[#e4e8f4]"
                        aria-label={`${k} 15 minutes earlier`}
                        onClick={() => patch(block.id, (b) => (k === "start" ? { ...b, start: Math.max(0, b.start - 15) } : { ...b, end: Math.max(b.start + 15, b.end - 15) }))}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="dl-display text-[24px] tabular-nums">{fmt(block[k])}</span>
                      <button
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dl-surface-2)] hover:bg-[#e4e8f4]"
                        aria-label={`${k} 15 minutes later`}
                        onClick={() => patch(block.id, (b) => (k === "start" ? { ...b, start: Math.min(b.end - 15, b.start + 15) } : { ...b, end: Math.min(1440, b.end + 15) }))}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <label className="block">
                <span className="dl-eyebrow">Where</span>
                <span className="relative mt-1.5 block">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--dl-ink-3)]" />
                  <input className="dl-input h-10 w-full !pl-9" placeholder="Add a place or a link" value={block.where ?? ""} onChange={(e) => patch(block.id, (b) => ({ ...b, where: e.target.value }))} />
                </span>
              </label>

              <label className="block">
                <span className="dl-eyebrow">Notes</span>
                <textarea className="dl-input mt-1.5 min-h-[92px] w-full resize-none py-2.5" placeholder="What matters for this block?" value={block.notes ?? ""} onChange={(e) => patch(block.id, (b) => ({ ...b, notes: e.target.value }))} />
              </label>

              <div>
                <div className="flex items-center justify-between">
                  <span className="dl-eyebrow">Checklist</span>
                  {!!block.steps?.length && (
                    <span className="text-[12px] font-semibold text-[var(--dl-ink-3)]">
                      {block.steps.filter((x) => x.done).length}/{block.steps.length}
                    </span>
                  )}
                </div>
                <div className="mt-1.5 divide-y divide-[var(--dl-line)]">
                  <AnimatePresence initial={false}>
                    {(block.steps ?? []).map((st: Step) => (
                      <motion.div key={st.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="group flex items-center gap-3 py-2">
                        <button className="dl-check" data-on={st.done} aria-label={st.done ? "Mark not done" : "Mark done"} onClick={() => patch(block.id, (b) => ({ ...b, steps: b.steps?.map((x) => (x.id === st.id ? { ...x, done: !x.done } : x)) }))}>
                          {st.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                        </button>
                        <span className={`flex-1 text-[14px] ${st.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{st.text}</span>
                        <button aria-label="Remove step" className="opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100" onClick={() => patch(block.id, (b) => ({ ...b, steps: b.steps?.filter((x) => x.id !== st.id) }))}>
                          <X className="h-3.5 w-3.5 text-[var(--dl-ink-3)]" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!step.trim()) return;
                    patch(block.id, (b) => ({ ...b, steps: [...(b.steps ?? []), { id: uid(), text: step.trim(), done: false }] }));
                    setStep("");
                  }}
                >
                  <input className="dl-input h-9 min-w-0 flex-1" placeholder="Add a step…" value={step} onChange={(e) => setStep(e.target.value)} aria-label="New step" />
                  <button className="dl-btn dl-btn-ghost h-9 px-3" disabled={!step.trim()}>
                    Add
                  </button>
                </form>
              </div>

              <div>
                <span className="dl-eyebrow">Colour</span>
                <div className="mt-2 flex gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t}
                      aria-label={t}
                      onClick={() => patch(block.id, (b) => ({ ...b, tone: t }))}
                      className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                      style={{ background: TONE[t].bg, outline: block.tone === t ? `2px solid ${TONE[t].ink}` : undefined, outlineOffset: 2 }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-auto flex gap-2 pt-2">
                <button
                  className="dl-btn dl-btn-primary flex-1"
                  style={block.done ? { background: "var(--dl-surface-2)", color: "var(--dl-ink)" } : { background: "#0e9f6e" }}
                  onClick={(e) => {
                    if (!block.done) burst(e.clientX, e.clientY, { count: 16, word: "Done!" });
                    patch(block.id, (b) => ({ ...b, done: !b.done }));
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" /> {block.done ? "Mark not done" : "Mark done"}
                </button>
                <button
                  className="dl-btn dl-btn-ghost w-[44px] px-0 hover:text-[var(--dl-coral)]"
                  aria-label="Delete block"
                  onClick={() => {
                    update((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== block.id) }));
                    onClose();
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
````

### `src/components/planner/capture.ts`

````ts
"use client";

/**
 * Universal capture: one line of text in, the right record in the right
 * page out. `route()` only reads; `commit()` on its result writes.
 *
 *   "Call mum tomorrow at 6"   → Calendar event, family, tomorrow 18:00
 *   "Coffee $4.50"             → Money spend
 *   "Read 20 pages"            → Library reading log
 *   "Yoga every Monday at 7"   → Calendar, weekly, health
 *   "Book flights by Friday"   → Calendar task due Friday, trip
 *   "Feeling great today"      → Journal mood
 */
import { fmt, update as updateDay, uid, type Tone } from "./store";
import { calendarStore, iso, type Kind } from "./data/calendar";
import { CURRENCY, moneyStore, type Cat } from "./data/money";
import { readPages } from "./data/library";
import { healthStore } from "./data/health";
import { plansStore } from "./data/plans";
import { familyStore } from "./data/family";

export type CaptureType = "auto" | "task" | "event" | "habit" | "expense" | "note" | "health" | "reading" | "goal" | "mood";

export interface Plan {
  type: Exclude<CaptureType, "auto">;
  title: string;
  page: string; // hash of the page it lands on
  dest: string; // "Calendar · Sat 19 Dec · 18:00"
  detail?: string; // "Family · every week"
  tone: Tone;
  commit: () => string; // returns a short confirmation
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const SHORT = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MOODS: [RegExp, number, string][] = [
  [/\b(awful|terrible|rough|bad|sad|down)\b/i, 1, "Rough"],
  [/\b(low|tired|meh|stressed)\b/i, 2, "Low"],
  [/\b(okay|ok|fine|alright)\b/i, 3, "Okay"],
  [/\b(good|happy|nice)\b/i, 4, "Good"],
  [/\b(great|amazing|fantastic|brilliant|wonderful)\b/i, 5, "Great"],
];
const CATS: [RegExp, Cat][] = [
  [/\b(coffee|lunch|dinner|breakfast|food|groceries|cafe|snack|pizza|tea)\b/i, "food"],
  [/\b(taxi|uber|bus|train|fuel|petrol|parking|metro)\b/i, "transport"],
  [/\b(cinema|movie|concert|game|drinks|bar)\b/i, "fun"],
  [/\b(rent|ink|cleaning|repair|plant|home)\b/i, "home"],
  [/\b(gym|pharmacy|doctor|dentist|vitamins|yoga)\b/i, "health"],
];
const HEALTH = /\b(yoga|gym|run|running|workout|walk|swim|pilates|stretch|cycle|ride)\b/i;
const TRIP = /\b(flights?|trip|hotel|pack|packing|passport|visa|train seats)\b/i;
const WORK = /\b(deck|meeting|client|invoice|email|report|review|call with|standup|stand-up)\b/i;

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const tidy = (s: string) => cap(s.replace(/\s{2,}/g, " ").replace(/^[\s,.:-]+|[\s,.:-]+$/g, "").trim());
const nice = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

function familyWords() {
  const f = familyStore.get();
  return new RegExp(`\\b(mum|mom|dad|grandma|grandpa|family|kids?|${[...f.people, ...f.friends].map((p) => p.name.toLowerCase().split(" ").pop()).join("|")})\\b`, "i");
}

/** Pull a date out of the text: today, tomorrow, (by|on|next) weekday, "on 21". */
function takeDate(t: string, now: Date): { date?: Date; by?: boolean; weekly?: number; rest: string } {
  let rest = t;
  const every = rest.match(new RegExp(`\\bevery\\s+(${WEEKDAYS.join("|")}|${SHORT.join("|")})\\b`, "i"));
  if (every) {
    const wd = SHORT.indexOf(every[1].slice(0, 3).toLowerCase());
    const d = new Date(now);
    d.setDate(d.getDate() + ((wd - d.getDay() + 7) % 7));
    return { date: d, weekly: wd, rest: rest.replace(every[0], "") };
  }
  const rel = rest.match(/\b(today|tonight|tomorrow)\b/i);
  if (rel) {
    const d = new Date(now);
    if (/tomorrow/i.test(rel[1])) d.setDate(d.getDate() + 1);
    return { date: d, rest: rest.replace(rel[0], "") };
  }
  const wdm = rest.match(new RegExp(`\\b(by|on|next|this)?\\s*(${WEEKDAYS.join("|")}|${SHORT.join("|")})\\b`, "i"));
  if (wdm) {
    const wd = SHORT.indexOf(wdm[2].slice(0, 3).toLowerCase());
    const d = new Date(now);
    let add = (wd - d.getDay() + 7) % 7;
    if (add === 0 && !/this/i.test(wdm[1] ?? "")) add = 7;
    d.setDate(d.getDate() + add);
    return { date: d, by: /by/i.test(wdm[1] ?? ""), rest: rest.replace(wdm[0], "") };
  }
  const dom = rest.match(/\b(?:on|by)\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\b(?!\s*(?:am|pm|:|\.|pages|min|m\b|h\b))/i);
  if (dom) {
    const n = Number(dom[1]);
    const d = new Date(now.getFullYear(), now.getMonth(), n, 12);
    if (d < now) d.setMonth(d.getMonth() + 1);
    return { date: d, by: /by/i.test(dom[0]), rest: rest.replace(dom[0], "") };
  }
  return { rest };
}

/** Pull a time out: 18:30, 6pm, 7am-8am, "at 6" (1–6 read as evening). */
function takeTime(t: string): { start?: number; end?: number; rest: string } {
  const re = /\b(?:at|from)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?(?:\s*(?:-|–|to)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?)?\b/i;
  const m = t.match(re);
  if (!m) return { rest: t };
  const hasAt = /^\s*(at|from)\b/i.test(m[0]);
  if (!(m[2] || m[3] || hasAt)) return { rest: t };
  const toMin = (hh: string, mm?: string, ap?: string) => {
    let H = Number(hh) % 24;
    if (ap) {
      const pm = ap.toLowerCase() === "pm";
      if (pm && H < 12) H += 12;
      if (!pm && H === 12) H = 0;
    } else if (!mm && H >= 1 && H <= 6) H += 12; // "at 6" → 18:00, "at 7" → 07:00
    return H * 60 + (mm ? Number(mm) : 0);
  };
  const start = toMin(m[1], m[2], m[3]);
  const end = m[4] ? toMin(m[4], m[5], m[6] || m[3]) : undefined;
  return { start, end, rest: t.replace(m[0], " ") };
}

function guessKind(t: string): Kind {
  if (HEALTH.test(t) || /\b(dentist|doctor|gp|physio|therapy|checkup|check-up|vaccine)\b/i.test(t)) return "health";
  if (TRIP.test(t)) return "trip";
  if (familyWords().test(t)) return "family";
  if (WORK.test(t)) return "work";
  if (/\b(pay|bill|bank|tax|budget)\b/i.test(t)) return "money";
  return "me";
}
const KIND_TONE: Record<Kind, Tone> = { me: "violet", work: "blue", family: "pink", health: "green", money: "sun", trip: "coral" };
const KIND_WORD: Record<Kind, string> = { me: "Personal", work: "Work", family: "Family", health: "Health", money: "Money", trip: "Trip" };
const TAG: Record<Kind, string> = { me: "Life", work: "Work", family: "Home", health: "Health", money: "Money", trip: "Life" };

/** Decide where a line goes. `force` is the type the user picked, or "auto". */
export function route(raw: string, force: CaptureType = "auto", now = new Date()): Plan | null {
  const text = raw.trim();
  if (!text) return null;
  const todayKey = iso(now);
  const auto = force === "auto";

  // ── Mood ───────────────────────────────────────────────────────────
  const mood = MOODS.slice().reverse().find(([re]) => re.test(text));
  if (force === "mood" || (auto && /^(feeling|feel|i feel|mood)\b/i.test(text) && mood)) {
    const [, v, word] = mood ?? [/x/, 3, "Okay"];
    return {
      type: "mood",
      title: `Feeling ${word.toLowerCase()}`,
      page: "journal",
      dest: "Journal · today's mood",
      detail: word,
      tone: "pink",
      commit: () => {
        updateDay((s) => ({ ...s, mood: v }));
        return `Mood: ${word}`;
      },
    };
  }

  // ── Expense ────────────────────────────────────────────────────────
  const amt = text.match(/(?:[$€£₹]\s*(\d+(?:[.,]\d{1,2})?))|(?:(\d+(?:[.,]\d{1,2})?)\s*(?:dollars|bucks|usd|eur|gbp|inr|rs))/i) ?? (/^(spent|spend|paid)\b/i.test(text) ? text.match(/(\d+(?:[.,]\d{1,2})?)/) : null);
  if (force === "expense" || (auto && amt)) {
    const amount = Number((amt?.[1] ?? amt?.[2] ?? text.match(/\d+(?:[.,]\d{1,2})?/)?.[0] ?? "0").replace(",", "."));
    const label = tidy(text.replace(amt?.[0] ?? "", "").replace(/^(spent|spend|paid)\s*(on\s*)?/i, "").replace(/\b(on|for)$/i, "")) || "Spend";
    const cat = CATS.find(([re]) => re.test(text))?.[1] ?? "shopping";
    return {
      type: "expense",
      title: label,
      page: "money",
      dest: `Money · spent today`,
      detail: `${CURRENCY}${amount.toFixed(2).replace(/\.00$/, "")} · ${cat}`,
      tone: "sun",
      commit: () => {
        if (!amount) return "Add an amount, like “Coffee $4.50”";
        const at = fmt(now.getHours() * 60 + now.getMinutes());
        moneyStore.update((s) => ({ ...s, spends: [...s.spends, { id: uid(), label, amount, cat, at }] }));
        return `${CURRENCY}${amount} logged in Money`;
      },
    };
  }

  // ── Reading ────────────────────────────────────────────────────────
  const pages = text.match(/\b(\d+)\s*(?:pages?|pp)\b/i);
  if (force === "reading" || (auto && pages && /\b(read|pages?)\b/i.test(text))) {
    const n = Number(pages?.[1] ?? text.match(/\d+/)?.[0] ?? 10);
    return {
      type: "reading",
      title: `Read ${n} pages`,
      page: "library",
      dest: "Library · reading log",
      detail: "Moves your bookmark and ticks Read at 20",
      tone: "violet",
      commit: () => {
        readPages(n);
        return `${n} pages logged in Library`;
      },
    };
  }

  // ── Water ──────────────────────────────────────────────────────────
  const water = text.match(/\b(\d+)?\s*(?:glass(?:es)?|cups?)\s*(?:of\s+)?water\b|\b(?:drank|drink)\s+water\b|^water$/i);
  if ((force === "health" || auto) && water) {
    const n = Number(water[1] ?? 1);
    return {
      type: "health",
      title: `${n} ${n === 1 ? "glass" : "glasses"} of water`,
      page: "health",
      dest: "Health · water",
      detail: "Updates the water tile and the Water habit",
      tone: "sky",
      commit: () => {
        healthStore.update((s) => ({ ...s, water: { ...s.water, glasses: Math.min(s.water.goal + 6, s.water.glasses + n), last: now.getHours() * 60 + now.getMinutes() } }));
        return `${n} ${n === 1 ? "glass" : "glasses"} logged in Health`;
      },
    };
  }

  // ── Goal ───────────────────────────────────────────────────────────
  if (force === "goal" || (auto && /^(goal[:\s]|i want to\b|save for\b|learn to\b|by next year\b)/i.test(text))) {
    const name = tidy(text.replace(/^(goal[:\s]*|i want to\s*)/i, ""));
    return {
      type: "goal",
      title: name,
      page: "plans",
      dest: "Plans · new goal on the mountain",
      detail: "Add milestones in the goal panel",
      tone: "green",
      commit: () => {
        const tones: Tone[] = ["green", "violet", "sky", "coral", "sun", "pink", "blue"];
        plansStore.update((s) => ({ ...s, goals: [...s.goals, { id: uid(), name, short: name.split(" ").slice(0, 2).join(" "), tone: tones[s.goals.length % tones.length], why: "", milestones: [{ id: uid(), title: "First step", done: false }] }] }));
        return `Goal added to Plans`;
      },
    };
  }

  // ── Habit ──────────────────────────────────────────────────────────
  if (force === "habit" || (auto && /^(habit[:\s]|every day\b|daily\b)/i.test(text))) {
    const name = tidy(text.replace(/^(habit[:\s]*|every day\s*|daily\s*)/i, "").replace(/\bevery day\b|\bdaily\b/i, ""));
    return {
      type: "habit",
      title: name,
      page: "today",
      dest: "Today · habits",
      detail: "Tracked Mon–Sun with a streak",
      tone: "pink",
      commit: () => {
        updateDay((s) => ({ ...s, habits: [...s.habits, { id: uid(), name, icon: HEALTH.test(name) ? "run" : /read|book/i.test(name) ? "book" : /sleep|bed/i.test(name) ? "moon" : /write|journal/i.test(name) ? "pen" : "leaf", tone: "pink", goal: "Once a day", week: [false, false, false, false, false, false, false], streak: 0 }] }));
        return `Habit added to Today`;
      },
    };
  }

  // ── Note ───────────────────────────────────────────────────────────
  if (force === "note" || (auto && /^(note|idea|remember that)\b[:\s]/i.test(text))) {
    const body = tidy(text.replace(/^(note|idea|remember that)\b[:\s]*/i, ""));
    return {
      type: "note",
      title: body,
      page: "today",
      dest: "Day notes",
      detail: "Saved with the time",
      tone: "ink",
      commit: () => {
        updateDay((s) => ({ ...s, notes: [...s.notes, { id: uid(), text: body, at: fmt(now.getHours() * 60 + now.getMinutes()) }] }));
        return "Note saved";
      },
    };
  }

  // ── Event or task (with date / time) ───────────────────────────────
  const d = takeDate(text, now);
  const tm = takeTime(d.rest);
  const title = tidy(tm.rest.replace(/\b(at|on|by|from)$/i, "").replace(/\s+(at|on|by)\s*$/i, "")) || "New item";
  const kind = guessKind(text);
  const date = d.date ?? now;
  const key = iso(date);
  const hasTime = tm.start != null;
  const isEvent = force === "event" || force === "health" || (auto && (hasTime || d.weekly != null));

  if (isEvent) {
    const start = tm.start;
    const end = start != null ? Math.max(tm.end ?? start + (kind === "health" ? 60 : 60), start + 15) : undefined;
    const today = key === todayKey && d.weekly == null && start != null;
    const k: Kind = force === "health" ? "health" : kind;
    return {
      type: k === "health" && force !== "event" ? "health" : "event",
      title,
      page: today ? "today" : "calendar",
      dest: `${today ? "Today · Your day" : "Calendar"} · ${d.weekly != null ? `every ${WEEKDAYS[d.weekly].replace(/^./, (c) => c.toUpperCase())}` : key === todayKey ? "today" : nice(date)}${start != null ? ` · ${fmt(start)}` : " · all day"}`,
      detail: `${KIND_WORD[k]}${d.weekly != null ? " · repeats weekly" : ""}`,
      tone: KIND_TONE[k],
      commit: () => {
        if (today) {
          updateDay((s) => ({ ...s, blocks: [...s.blocks, { id: uid(), title, start: start!, end: end!, tone: KIND_TONE[k] }].sort((a, b) => a.start - b.start) }));
          return `Added to Your day at ${fmt(start!)}`;
        }
        calendarStore.update((s) => ({ ...s, events: [...s.events, { id: uid(), title, date: key, start, end, kind: k, weekly: d.weekly != null || undefined }] }));
        return `Added to Calendar${start != null ? ` at ${fmt(start)}` : ""}`;
      },
    };
  }

  // a task: today → Today's list; another day → a dated task on the Calendar
  const later = d.date && key !== todayKey;
  return {
    type: "task",
    title,
    page: later ? "calendar" : "today",
    dest: later ? `Calendar · ${d.by ? "due " : ""}${nice(date)}` : "Today · Today's list",
    detail: KIND_WORD[kind] + (TRIP.test(text) && kind === "trip" ? " · goes with your trip" : ""),
    tone: KIND_TONE[kind],
    commit: () => {
      if (later) {
        calendarStore.update((s) => ({ ...s, events: [...s.events, { id: uid(), title, date: key, kind, task: true }] }));
        return `Task added to Calendar for ${nice(date)}`;
      }
      updateDay((s) => ({ ...s, tasks: [...s.tasks, { id: uid(), title, done: false, top: false, tag: TAG[kind], tone: KIND_TONE[kind] }] }));
      return "Task added to Today's list";
    },
  };
}

export const EXAMPLES = ["Call mum tomorrow at 6", "Coffee $4.50", "Read 20 pages", "Yoga every Monday at 7", "Book flights by Friday", "Feeling great today", "2 glasses of water", "Note: ask Leo about the brief"];
````

### `src/components/planner/CloseDay.tsx`

````tsx
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, X } from "lucide-react";
import DayScene, { phaseFor } from "./DayScene";
import { CountUp, burst } from "./motion";
import type { Block } from "./store";

export interface DayStat {
  label: string;
  value: number;
  of?: number;
  unit?: string;
  color: string;
}

/**
 * The evening ritual: the sky slides to night while the bike rides home, then
 * a postcard of the day flies in with its numbers.
 */
export default function CloseDay({ open, onClose, name, startMin, blocks, stats }: { open: boolean; onClose: () => void; name: string; startMin: number; blocks: Block[]; stats: DayStat[] }) {
  const [m, setM] = useState(startMin);
  const [card, setCard] = useState(false);

  useEffect(() => {
    if (!open) return;
    setM(startMin);
    setCard(false);
    const from = Math.min(startMin, 21 * 60);
    const to = 22 * 60 + 20;
    const t0 = performance.now();
    const dur = 2600;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      setM(Math.round(from + (to - from) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        setCard(true);
        burst(window.innerWidth / 2, window.innerHeight / 2, { count: 26, word: "Day closed" });
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, startMin]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0e1530]/55 p-3 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="relative w-full max-w-[880px]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Close the day"
          >
            <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 backdrop-blur">
              <X className="h-4 w-4" />
            </button>
            <DayScene phase={phaseFor(m)} minutes={m} blocks={blocks}>
              <div className="p-5 sm:p-8">
                <p className="text-[13px] font-semibold tracking-[0.16em] text-white/80 uppercase">Closing the day</p>
                <h2 className="mt-1 text-[34px] leading-none text-white sm:text-[48px]" style={{ textShadow: "0 2px 18px rgba(0,0,0,0.3)" }}>
                  {card ? `Rest well, ${name}.` : "Winding down…"}
                </h2>
              </div>
            </DayScene>

            <AnimatePresence>
              {card && (
                <motion.div
                  initial={{ opacity: 0, y: 60, rotate: -6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, rotate: -1.5, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                  className="relative z-10 mx-auto -mt-24 w-[94%] max-w-[640px] rounded-[22px] bg-white p-5 sm:-mt-28 sm:p-6"
                  style={{ boxShadow: "0 30px 60px -28px rgba(14,21,48,0.6)" }}
                >
                  <div className="flex items-start justify-between gap-3 border-b pb-3" style={{ borderColor: "var(--dl-line)" }}>
                    <div>
                      <p className="dl-eyebrow">Postcard from today</p>
                      <p className="dl-display mt-1 text-[26px] leading-none">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
                    </div>
                    <span className="flex h-12 w-12 rotate-6 items-center justify-center rounded-lg border-2 border-dashed text-[var(--dl-primary)]" style={{ borderColor: "var(--dl-primary)" }}>
                      <Moon className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {stats.map((s, i) => (
                      <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="rounded-2xl p-3" style={{ background: "var(--dl-surface-2)" }}>
                        <p className="text-[11.5px] font-semibold" style={{ color: s.color }}>{s.label}</p>
                        <p className="dl-display mt-0.5 text-[28px] leading-none">
                          <CountUp value={s.value} />
                          {s.of !== undefined && <span className="text-[17px] text-[var(--dl-ink-3)]">/{s.of}</span>}
                          {s.unit && <span className="ml-1 text-[15px] text-[var(--dl-ink-2)]">{s.unit}</span>}
                        </p>
                        {s.of !== undefined && (
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (s.value / Math.max(1, s.of)) * 100)}%` }} transition={{ delay: 0.4 + i * 0.08, duration: 0.8 }} className="h-full rounded-full" style={{ background: s.color }} />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button className="dl-btn dl-btn-ai" onClick={onClose}>
                      Good night
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
````

### `src/components/planner/CommandBar.tsx`

````tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CornerDownLeft, Search, Sparkles } from "lucide-react";
import { fmt, parseDump, uid, update } from "./store";
import { burst } from "./motion";

export interface Command {
  id: string;
  label: string;
  hint?: string;
  group: "Do" | "Go to" | "Log";
  Icon?: React.ComponentType<{ className?: string }>;
  run: (text: string) => string | void; // returns a toast line
  /** If set, the command also matches free text that starts with one of these words. */
  prefixes?: string[];
}

/**
 * ⌘K / Ctrl+K from anywhere. Type "gym 6pm" to add a block, "buy milk" for a
 * task, "note …", or the name of a page to jump there. Pages can pass extra
 * commands (log pages, sip water, add a spend).
 */
export default function CommandBar({ open, setOpen, commands }: { open: boolean; setOpen: (v: boolean) => void; commands: Command[] }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const all: Command[] = useMemo(
    () => [
      ...commands,
      {
        id: "note",
        label: "Save a note",
        hint: "note …",
        group: "Do",
        prefixes: ["note"],
        run: (t) => {
          const text = t.replace(/^note\s*/i, "").trim();
          if (!text) return;
          const d = new Date();
          update((s) => ({ ...s, notes: [...s.notes, { id: uid(), text, at: fmt(d.getHours() * 60 + d.getMinutes()) }] }));
          return `Note saved: ${text}`;
        },
      },
    ],
    [commands],
  );

  const text = q.trim();
  const list = useMemo(() => {
    const low = text.toLowerCase();
    const matched = all.filter((c) => !low || c.label.toLowerCase().includes(low) || c.prefixes?.some((p) => low.startsWith(p)));
    // Free text always offers "Add to today" first.
    const free: Command[] = text && !matched.some((c) => c.prefixes?.some((p) => low.startsWith(p)))
      ? [
          {
            id: "add",
            label: (() => {
              const o = parseDump(text);
              return o.kind === "block" ? `Add “${o.block.title}” at ${fmt(o.block.start)} to your day` : `Add task “${o.task.title}”`;
            })(),
            group: "Do",
            Icon: Sparkles,
            run: (t) => {
              const o = parseDump(t);
              if (o.kind === "block") {
                update((s) => ({ ...s, blocks: [...s.blocks, { ...o.block, id: uid() }].sort((a, b) => a.start - b.start) }));
                return `Added ${o.block.title} at ${fmt(o.block.start)}`;
              }
              update((s) => ({ ...s, tasks: [...s.tasks, { ...o.task, id: uid() }] }));
              return `Task added: ${o.task.title}`;
            },
          },
        ]
      : [];
    return [...free, ...matched].slice(0, 9);
  }, [all, text]);

  const exec = (c: Command | undefined) => {
    if (!c) return;
    const msg = c.run(text);
    setOpen(false);
    if (msg) {
      setToast(msg);
      burst(window.innerWidth / 2, window.innerHeight - 80, { count: 14 });
    }
  };

  let lastGroup = "";

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-start justify-center bg-[#0e1530]/30 px-3 pt-[12vh] backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="w-full max-w-[600px] overflow-hidden rounded-[24px] bg-white"
              style={{ boxShadow: "0 30px 80px -30px rgba(14,21,48,0.55)" }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Command bar"
            >
              <div className="flex items-center gap-3 border-b px-4" style={{ borderColor: "var(--dl-line)" }}>
                <Search className="h-4 w-4 text-[var(--dl-ink-3)]" />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setSel(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setSel((n) => Math.min(list.length - 1, n + 1));
                    }
                    if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setSel((n) => Math.max(0, n - 1));
                    }
                    if (e.key === "Enter") exec(list[sel]);
                  }}
                  className="h-14 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[var(--dl-ink-3)]"
                  placeholder="Type “gym 6pm”, “log 20 pages”, “health”…"
                  aria-label="Command"
                />
                <kbd className="rounded-md border px-1.5 py-0.5 text-[11px] text-[var(--dl-ink-3)]" style={{ borderColor: "var(--dl-line)" }}>
                  esc
                </kbd>
              </div>
              <div className="dl-scroll max-h-[52vh] overflow-y-auto p-2">
                {list.length === 0 && <p className="px-3 py-6 text-center text-[13.5px] text-[var(--dl-ink-3)]">Nothing matches. Press enter to add it as a task.</p>}
                {list.map((c, i) => {
                  const head = c.group !== lastGroup ? c.group : null;
                  lastGroup = c.group;
                  const Icon = c.Icon ?? ArrowRight;
                  return (
                    <div key={c.id + i}>
                      {head && <p className="dl-eyebrow px-3 pt-2 pb-1">{head}</p>}
                      <motion.button
                        layout
                        onMouseEnter={() => setSel(i)}
                        onClick={() => exec(c)}
                        className="relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left"
                      >
                        {sel === i && <motion.span layoutId="dl-cmd-sel" className="absolute inset-0 rounded-2xl" style={{ background: "var(--dl-primary-soft)" }} transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                        <span className="relative flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: sel === i ? "var(--dl-surface)" : "var(--dl-surface-2)", color: "var(--dl-primary)" }}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="relative min-w-0 flex-1 truncate text-[14px] font-medium">{c.label}</span>
                        {c.hint && <span className="relative hidden text-[12px] text-[var(--dl-ink-3)] sm:inline">{c.hint}</span>}
                        {sel === i && <CornerDownLeft className="relative h-3.5 w-3.5 text-[var(--dl-primary)]" />}
                      </motion.button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 left-1/2 z-[75] -translate-x-1/2 rounded-full px-4 py-2.5 text-[13.5px] font-medium text-white md:bottom-8"
            style={{ background: "var(--dl-solid)", boxShadow: "0 14px 30px -14px rgba(14,21,48,0.6)" }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
````

### `src/components/planner/DayDial.tsx`

````tsx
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
````

### `src/components/planner/DayScene.tsx`

````tsx
"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Block } from "./store";

/**
 * Hero background in paper-cut style: stacked paper hills that cast soft
 * shadows on the layer behind, a layered paper sun (or moon), paper clouds
 * drifting by, trees that sway, a windmill that turns, birds and a balloon.
 * Every layer moves a little with the mouse (parallax) and breathes on its
 * own, so the scene always feels alive. Colours follow the time of day.
 */

export type Phase = "dawn" | "day" | "dusk" | "night";
export type Weather = "clear" | "cloudy" | "rain" | "snow";

export const DAY_START = 6 * 60;
export const DAY_END = 22 * 60;

export function phaseFor(minutes: number): Phase {
  const hr = minutes / 60;
  if (hr < 5.5 || hr >= 20.5) return "night";
  if (hr < 8) return "dawn";
  if (hr >= 17.5) return "dusk";
  return "day";
}

/** A typical hour for each phase, used when the sky is pinned. */
export const PHASE_HOUR: Record<Phase, number> = { dawn: 7 * 60, day: 12 * 60 + 30, dusk: 18 * 60 + 30, night: 21 * 60 + 40 };

type Pal = { sky: [string, string]; hills: [string, string, string, string, string]; sun: [string, string, string]; cloud: string; tree: string; accent: string; leaves: string[] };

const PAL: Record<Phase, Pal> = {
  dawn: { sky: ["#ff9fc2", "#ffe0b8"], hills: ["#ffd09a", "#ff9db4", "#c88ae8", "#7d8df2", "#4b5cd6"], sun: ["#fff0c8", "#ffc98f", "#ff9a5c"], cloud: "#fff4f6", tree: "#5a3f8f", accent: "#ff6f91", leaves: ["#ff6f91", "#ffb347", "#5fd3a0", "#ffd166"] },
  day: { sky: ["#6cc0ff", "#dff3ff"], hills: ["#ffd86b", "#8fe3a0", "#2fc4a4", "#2a97e0", "#3c4fd0"], sun: ["#fff6c8", "#ffe07a", "#ffbf3a"], cloud: "#ffffff", tree: "#7a4a2a", accent: "#ff5d6c", leaves: ["#ff6b6b", "#ffb020", "#22b864", "#ff8fc7", "#7c5cff"] },
  dusk: { sky: ["#5a48c8", "#ff9a72"], hills: ["#ffbf6e", "#ff7b8e", "#de5fae", "#8f4fc0", "#47348f"], sun: ["#ffe0a8", "#ffa86a", "#ff7a50"], cloud: "#ffd2c6", tree: "#3b2466", accent: "#ffd166", leaves: ["#ffd166", "#ff6b8b", "#4fd1c0", "#ff9f5a"] },
  night: { sky: ["#0b1336", "#2d3f8f"], hills: ["#4656b8", "#2f6aa8", "#563f9e", "#203f78", "#141d4c"], sun: ["#fbf7e4", "#e9e4c6", "#d6d0ad"], cloud: "#3a4a88", tree: "#0c1434", accent: "#ffd977", leaves: ["#2fbf9f", "#8b6cf0", "#3b82f6", "#e26fb0"] },
};

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A smooth paper ridge across the width; returns the path and a y-at-x helper. */
function ridge(W: number, base: number, amp: number, seed: number, steps: number) {
  const pts = Array.from({ length: steps + 1 }, (_, i) => [(W / steps) * i, base - amp * (0.3 + 0.7 * rand(seed + i))] as const);
  let d = `M-40 ${base + 600} L-40 ${pts[0][1]} L0 ${pts[0][1]}`;
  for (let i = 0; i < steps; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
  }
  d += ` L${W + 40} ${pts[steps][1]} L${W + 40} ${base + 600} Z`;
  const yAt = (x: number) => {
    const i = Math.max(0, Math.min(steps - 1, Math.floor(x / (W / steps))));
    const t = (x - pts[i][0]) / (W / steps);
    const e = t * t * (3 - 2 * t);
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * e;
  };
  return { d, yAt };
}

function PaperCloud({ y, s, dur, delay, fill, sid, W }: { y: number; s: number; dur: number; delay: number; fill: string; sid: string; W: number }) {
  return (
    <g className="dl-cloud2" style={{ animationDuration: `${dur}s`, animationDelay: `${delay}s`, ["--w" as string]: `${W + 320}px` }}>
      <g transform={`translate(0 ${y}) scale(${s})`} filter={`url(#${sid})`}>
        <path d="M-80 30 C -80 12, -60 4, -44 10 C -38 -12, -4 -20, 12 -4 C 24 -16, 52 -12, 56 8 C 74 6, 86 18, 84 30 Z" fill={fill} />
        <path d="M-54 30 C -52 20, -40 16, -30 20 C -24 6, 0 2, 10 14 C 20 8, 36 12, 38 22 C 48 22, 56 26, 56 30 Z" fill="#000" opacity="0.04" />
      </g>
    </g>
  );
}

export default function DayScene({
  phase,
  minutes,
  weather = "clear",
  hop = 0,
  className = "h-[320px] sm:h-[360px] lg:h-[400px]",
  children,
}: {
  phase: Phase;
  minutes: number;
  blocks?: Block[];
  hop?: number;
  weather?: Weather;
  className?: string;
  children?: React.ReactNode;
}) {
  const uid = useId().replace(/:/g, "");
  const id = (n: string) => `${n}${uid}`;
  const boxRef = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(2.4);
  const p = PAL[phase];
  const night = phase === "night";

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setAspect(el.clientWidth / Math.max(1, el.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Mouse parallax: write CSS vars straight onto the box (no re-render).
  const onMove = (e: React.MouseEvent) => {
    const el = boxRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    el.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  const onLeave = () => {
    boxRef.current?.style.setProperty("--mx", "0");
    boxRef.current?.style.setProperty("--my", "0");
  };
  const px = (depth: number) => ({ transform: `translate(calc(var(--mx, 0) * ${depth * -14}px), calc(var(--my, 0) * ${depth * -6}px))`, transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1)" });

  const H = 640;
  const W = Math.round(H * aspect);

  const f = Math.max(0, Math.min(1, (minutes - DAY_START) / (DAY_END - DAY_START)));
  const sun = night ? { x: W * 0.56, y: H * 0.2 } : { x: W * (0.12 + 0.76 * f), y: H * (0.6 - 0.42 * Math.sin(Math.PI * f)) };

  const L = useMemo(() => {
    const r = [
      ridge(W, H * 0.6, H * 0.2, 3, 5),
      ridge(W, H * 0.7, H * 0.16, 11, 6),
      ridge(W, H * 0.79, H * 0.13, 19, 5),
      ridge(W, H * 0.88, H * 0.1, 29, 6),
      ridge(W, H * 0.97, H * 0.07, 41, 4),
    ];
    const trees = Array.from({ length: Math.ceil(W / 120) }, (_, i) => {
      const layer = i % 2 === 0 ? 2 : 3;
      const x = (i + 0.5) * 120 + (rand(i + 300) - 0.5) * 60;
      return { x, y: r[layer].yAt(x), layer, s: 0.7 + rand(i + 400) * 0.6, kind: i % 3 };
    });
    const millX = W * 0.955;
    return { r, trees, mill: { x: millX, y: r[1].yAt(millX) } };
  }, [W]);

  return (
    <div
      ref={boxRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`relative overflow-hidden rounded-[28px] ${className}`}
      style={{ background: p.sky[1] }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 block h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={id("sky")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.sky[0]} />
            <stop offset="100%" stopColor={p.sky[1]} />
          </linearGradient>
          {/* Paper shadow: falls up onto the layer behind */}
          <filter id={id("paper")} x="-10%" y="-30%" width="120%" height="160%">
            <feDropShadow dx="0" dy="-6" stdDeviation="6" floodColor="#0b1030" floodOpacity={night ? 0.55 : 0.32} />
          </filter>
          <filter id={id("lift")} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0b1030" floodOpacity="0.18" />
          </filter>
          <filter id={id("grain")}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0 0.2  0 0 0 0.6 0" />
          </filter>
          <radialGradient id={id("glow")}>
            <stop offset="0%" stopColor={p.sun[0]} stopOpacity="0.9" />
            <stop offset="100%" stopColor={p.sun[0]} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width={W} height={H} fill={`url(#${id("sky")})`} />

        {night &&
          Array.from({ length: 60 }, (_, i) => {
            const x = rand(i) * W;
            const y = rand(i + 90) * H * 0.55;
            const s = 2 + rand(i + 7) * 3;
            return (
              <path
                key={i}
                className="dl-star"
                d={`M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z`}
                fill="#fff6d6"
                style={{ animationDelay: `${rand(i + 3) * 3}s` }}
              />
            );
          })}

        {/* Paper sun / moon: stacked discs */}
        <g style={px(0.3)}>
          <g style={{ transform: `translate(${sun.x}px, ${sun.y}px)`, transition: "transform 1.4s cubic-bezier(0.22,1,0.36,1)" }}>
            <g key={hop} className={hop ? "dl-hop" : undefined}>
              <circle r="150" fill={`url(#${id("glow")})`} opacity="0.6" />
              {night ? (
                <g filter={`url(#${id("lift")})`}>
                  <circle r="34" fill={p.sun[0]} />
                  <circle cx="-10" cy="-8" r="6" fill={p.sun[1]} />
                  <circle cx="9" cy="10" r="4.5" fill={p.sun[1]} />
                  <circle cx="12" cy="-12" r="3" fill={p.sun[2]} />
                </g>
              ) : (
                <g>
                  <g className="dl-rays" opacity="0.9">
                    {Array.from({ length: 14 }, (_, i) => (
                      <path key={i} d="M-6 -70 L0 -92 L6 -70 Z" fill={p.sun[0]} transform={`rotate(${i * (360 / 14)})`} filter={`url(#${id("lift")})`} />
                    ))}
                  </g>
                  <circle r="62" fill={p.sun[0]} filter={`url(#${id("lift")})`} />
                  <circle r="48" fill={p.sun[1]} filter={`url(#${id("lift")})`} />
                  <circle r="34" fill={p.sun[2]} filter={`url(#${id("lift")})`} />
                </g>
              )}
            </g>
          </g>
        </g>

        {/* Clouds */}
        <g style={px(0.5)}>
          <PaperCloud y={H * 0.14} s={1.2} dur={140} delay={-30} fill={p.cloud} sid={id("lift")} W={W} />
          <PaperCloud y={H * 0.3} s={0.8} dur={100} delay={-70} fill={p.cloud} sid={id("lift")} W={W} />
          <PaperCloud y={H * 0.22} s={0.6} dur={120} delay={-5} fill={p.cloud} sid={id("lift")} W={W} />
          {weather !== "clear" && <PaperCloud y={H * 0.08} s={1.6} dur={90} delay={-50} fill={p.cloud} sid={id("lift")} W={W} />}
          {weather !== "clear" && <PaperCloud y={H * 0.36} s={1.3} dur={80} delay={-15} fill={p.cloud} sid={id("lift")} W={W} />}
        </g>

        {/* Balloon + birds (day only) */}
        {!night && (
          <g style={px(0.6)}>
            <g className="dl-balloon" style={{ ["--w" as string]: `${W + 200}px` }}>
              <g transform={`translate(0 ${H * 0.36})`}>
                <g className="dl-bob" filter={`url(#${id("lift")})`}>
                  <path d="M0 -30 C 22 -30, 24 -6, 5 10 L -5 10 C -24 -6, -22 -30, 0 -30 Z" fill={p.accent} />
                  <path d="M0 -30 C 8 -30, 9 -6, 2 10 L -2 10 C -9 -6, -8 -30, 0 -30 Z" fill="#fff" opacity="0.55" />
                  <rect x="-5" y="16" width="10" height="8" rx="2" fill="#8a5a3c" />
                </g>
              </g>
            </g>
            <g className="dl-birds2" style={{ ["--w" as string]: `${W + 160}px` }}>
              {[0, 1, 2].map((i) => (
                <path key={i} className="dl-flap" d={`M${i * 22} ${H * 0.18 + i * 9} q 6 -7 12 0 q 6 -7 12 0`} stroke={phase === "dusk" ? "#4a356f" : "#33427a"} strokeWidth="2.4" fill="none" strokeLinecap="round" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </g>
          </g>
        )}

        {/* Paper hills, back to front, each breathing on its own */}
        {L.r.map((r, i) => (
          <g key={i} style={px(0.7 + i * 0.35)}>
            <g className="dl-breath" style={{ animationDuration: `${7 + i * 1.7}s`, animationDelay: `${-i * 1.3}s` }}>
              <path d={r.d} fill={p.hills[i]} filter={`url(#${id("paper")})`} />

              {/* windmill on the second hill */}
              {i === 1 && (
                <g transform={`translate(${L.mill.x} ${L.mill.y})`} filter={`url(#${id("lift")})`}>
                  <path d="M-7 0 L-4 -58 L4 -58 L7 0 Z" fill={p.cloud} />
                  <rect x="-3" y="-20" width="6" height="10" rx="2" fill={p.hills[3]} />
                  <g className="dl-mill" style={{ transformOrigin: "0px -58px" }}>
                    {[0, 90, 180, 270].map((a) => (
                      <path key={a} d="M0 -58 L-5 -96 L5 -96 Z" fill={p.cloud} transform={`rotate(${a} 0 -58)`} />
                    ))}
                    <circle cx="0" cy="-58" r="4" fill={p.hills[4]} />
                  </g>
                </g>
              )}

              {/* trees on the middle hills */}
              {L.trees
                .filter((t) => t.layer === i)
                .map((t, k) => (
                  <g key={k} transform={`translate(${t.x} ${t.y + 4}) scale(${t.s})`} filter={`url(#${id("lift")})`}>
                    <g className="dl-sway" style={{ animationDelay: `${-k * 0.7}s` }}>
                      <rect x="-2.5" y="-14" width="5" height="16" rx="2" fill={p.tree} />
                      {t.kind === 0 ? (
                        <path d="M0 -62 L18 -12 L-18 -12 Z" fill={p.leaves[(k + i * 2) % p.leaves.length]} />
                      ) : t.kind === 1 ? (
                        <circle cx="0" cy="-30" r="18" fill={p.leaves[(k + i * 2) % p.leaves.length]} />
                      ) : (
                        <ellipse cx="0" cy="-34" rx="12" ry="24" fill={p.leaves[(k + i * 2) % p.leaves.length]} />
                      )}
                    </g>
                  </g>
                ))}
            </g>
          </g>
        ))}

        {/* Weather */}
        {weather === "rain" && (
          <g className="dl-rain" stroke="#ffffff" strokeWidth="2" opacity="0.5" strokeLinecap="round">
            {Array.from({ length: 90 }, (_, i) => {
              const x = rand(i + 1000) * W;
              const y = rand(i + 1100) * 220;
              return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 16} style={{ animationDelay: `${(i % 10) * -0.09}s` }} />;
            })}
          </g>
        )}
        {weather === "snow" && (
          <g className="dl-snow" fill="#fff">
            {Array.from({ length: 80 }, (_, i) => (
              <circle key={i} cx={rand(i + 1200) * W} cy={rand(i + 1300) * 300} r={rand(i) * 2.4 + 1.6} style={{ animationDelay: `${(i % 12) * -0.5}s`, animationDuration: `${5 + (i % 4)}s` }} />
            ))}
          </g>
        )}
        {weather !== "clear" && <rect width={W} height={H} fill="#3b4470" opacity={weather === "cloudy" ? 0.1 : 0.18} />}

        {/* Paper grain */}
        <rect width={W} height={H} filter={`url(#${id("grain")})`} opacity="0.09" style={{ mixBlendMode: "multiply" }} />
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b1030]/35 via-[#0b1030]/8 to-transparent" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
````

### `src/components/planner/kv.ts`

````ts
"use client";

import { useSyncExternalStore } from "react";

/**
 * A tiny localStorage-backed store. Every page keeps its own slice:
 *
 *   const health = createStore("planner_health_v1", SEED);
 *   const s = health.use();            // null during server render
 *   health.update((s) => ({ ...s, ... }));
 */
export function createStore<T>(key: string, seed: T) {
  let state = seed;
  let loaded = false;
  const listeners = new Set<() => void>();

  const load = () => {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) state = { ...seed, ...JSON.parse(raw) };
    } catch {
      /* keep the seed */
    }
  };

  const update = (fn: (s: T) => T) => {
    load();
    state = fn(state);
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* storage blocked: still works for this visit */
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (l: () => void) => {
    load();
    listeners.add(l);
    return () => listeners.delete(l);
  };

  const use = (): T | null =>
    useSyncExternalStore(
      subscribe,
      () => {
        load();
        return state;
      },
      () => null,
    );

  const get = () => {
    load();
    return state;
  };

  const reset = () => update(() => seed);

  return { use, update, get, reset, subscribe, key };
}

/** Every store registers here so "Reset demo" can clear them all. */
export const RESETTERS: (() => void)[] = [];
export function registerStore<T>(key: string, seed: T) {
  const s = createStore(key, seed);
  RESETTERS.push(s.reset);
  return s;
}
````

### `src/components/planner/LifeRow.tsx`

````tsx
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
````

### `src/components/planner/links.ts`

````ts
"use client";

/**
 * The glue that makes the planner one app instead of eight. Each page keeps its
 * own store, but anything that means the same thing lives in ONE place and
 * the others follow it:
 *
 *   water glasses (Health)    → ticks the Water habit (Today)
 *   pages read today (Library)→ ticks the Read habit
 *   workout done / step goal  → ticks the Move habit
 *   journal lines today       → ticks the Journal habit
 *   savings jar (Money)       → a goal's "Reach N%" milestones (Plans)
 *   meal plan (Health)        → the family grocery list (Family)
 *
 * Mood and focus sessions are already read straight from the day store by
 * Journal, so they need no syncing.
 */
import { getDay, update as updateDay, uid } from "./store";
import { healthStore } from "./data/health";
import { libraryStore } from "./data/library";
import { moneyStore } from "./data/money";
import { plansStore } from "./data/plans";
import { journalStore } from "./data/journal";
import { familyStore } from "./data/family";

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const READ_GOAL = 20;

/** Which habits a source has completed today. */
function earned(): Record<string, boolean> {
  const h = healthStore.get();
  const lib = libraryStore.get();
  const j = journalStore.get();
  const key = iso(new Date());
  const ex = h.workout.exercises;
  return {
    h1: h.water.glasses >= h.water.goal,
    h2: (lib.pagesLog[lib.pagesLog.length - 1] ?? 0) >= READ_GOAL,
    h3: (ex.length > 0 && ex.every((e) => e.done >= e.sets)) || h.steps.today >= h.steps.goal,
    h5: (j.days[key]?.grat?.filter(Boolean).length ?? 0) > 0 || j.entries.some((e) => e.date === key),
  };
}

function syncHabits() {
  const d = (new Date().getDay() + 6) % 7;
  const got = earned();
  const day = getDay();
  // only ever tick: a habit you ticked by hand is never unticked here
  if (!day.habits.some((x) => got[x.id] && !x.week[d])) return;
  updateDay((s) => ({
    ...s,
    habits: s.habits.map((x) => (got[x.id] && !x.week[d] ? { ...x, week: x.week.map((v, i) => (i === d ? true : v)), streak: x.streak + 1 } : x)),
  }));
}

/** Percent saved in a jar, 0..100. */
export function jarPct(jarId: string) {
  const j = moneyStore.get().jars.find((x) => x.id === jarId);
  return j ? Math.round((j.saved / Math.max(1, j.goal)) * 100) : 0;
}

function syncJarGoals() {
  const goals = plansStore.get().goals;
  const want = (g: (typeof goals)[number]) =>
    g.milestones.map((m) => {
      const n = Number(m.title.match(/Reach (\d+)%/)?.[1]);
      return g.jar && n ? { ...m, done: jarPct(g.jar) >= n } : m;
    });
  if (!goals.some((g) => g.jar && want(g).some((m, i) => m.done !== g.milestones[i].done))) return;
  plansStore.update((s) => ({ ...s, goals: s.goals.map((g) => (g.jar ? { ...g, milestones: want(g) } : g)) }));
}

function syncGroceries() {
  const h = healthStore.get();
  const items = Array.from(new Set(h.meals.filter((m) => m.on).flatMap((m) => m.items)));
  const f = familyStore.get();
  const has = new Set(f.groceries.map((g) => g.text.toLowerCase()));
  const add = items.filter((t) => !has.has(t.toLowerCase()));
  const drop = f.groceries.filter((g) => g.from === "meals" && !g.done && !items.includes(g.text));
  if (!add.length && !drop.length) return;
  familyStore.update((s) => ({
    ...s,
    groceries: [
      ...s.groceries.filter((g) => !drop.includes(g)),
      ...add.map((text) => ({ id: uid(), text, who: s.people[0]?.id ?? "maya", done: h.bought.includes(text), from: "meals" as const })),
    ],
  }));
}

let started = false;
/** Call once on the client. */
export function startLinks() {
  if (started || typeof window === "undefined") return;
  started = true;
  let busy = false;
  const run = () => {
    if (busy) return;
    busy = true;
    try {
      syncHabits();
      syncJarGoals();
      syncGroceries();
    } finally {
      busy = false;
    }
  };
  [healthStore, libraryStore, moneyStore, journalStore, plansStore, familyStore].forEach((s) => s.subscribe(run));
  run();
}
````

### `src/components/planner/LiveFeed.tsx`

````tsx
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Droplet, Footprints, HeartHandshake, Leaf, Sparkles, Wallet } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Small "live" pop-ups so the dashboard feels connected to a real day:
 * synced steps, a family member ticking a chore, a water nudge. Purely
 * demo data; swap EVENTS for real sources.
 */
const EVENTS = [
  { Icon: Footprints, tone: "#0e9f6e", title: "Steps synced", body: "+184 steps from your walk" },
  { Icon: HeartHandshake, tone: "#e5486a", title: "Kiki ticked a chore", body: "Dishes done. One less for tonight." },
  { Icon: Droplet, tone: "#1d8fe1", title: "Time for a glass", body: "Last one was 1h 40m ago" },
  { Icon: Wallet, tone: "#f5a700", title: "Coffee logged", body: "$4.20 · $37.80 left today" },
  { Icon: Leaf, tone: "#0e9f6e", title: "Fernanda is thirsty", body: "Water her before 6 pm" },
  { Icon: Sparkles, tone: "#7c5cff", title: "Focus streak", body: "3 days in a row with 2+ sessions" },
];

export default function LiveFeed() {
  const [i, setI] = useState(-1);
  useEffect(() => {
    let n = 0;
    let hide: ReturnType<typeof setTimeout>;
    const show = () => {
      setI(n % EVENTS.length);
      n++;
      hide = setTimeout(() => setI(-1), 5200);
    };
    const first = setTimeout(show, 4000);
    const loop = setInterval(show, 16000);
    return () => {
      clearTimeout(first);
      clearTimeout(hide);
      clearInterval(loop);
    };
  }, []);
  const e = i >= 0 ? EVENTS[i] : null;
  return (
    <div className="pointer-events-none fixed bottom-[148px] left-4 z-30 md:bottom-6 md:left-28" aria-live="polite">
      <AnimatePresence>
        {e && (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="pointer-events-auto flex w-[290px] items-center gap-3 rounded-2xl bg-white/95 p-3 backdrop-blur-xl"
            style={{ boxShadow: "0 20px 50px -20px rgba(14,21,48,0.45)" }}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: e.tone }}>
              <e.Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                {e.title} <span className="dl-live ml-auto" />
              </p>
              <p className="truncate text-[12px] text-[var(--dl-ink-2)]">{e.body}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
````

### `src/components/planner/motion.tsx`

````tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { LucideIcon } from "lucide-react";

/**
 * Small motion toolkit for the planner: scroll reveals, count-up numbers,
 * a confetti burst, a 3D tilt for cards, and icon badges for card titles.
 * Everything respects prefers-reduced-motion.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades and lifts its children in when they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  className = "",
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Staggers a list of children in, one after another. */
export const stagger = {
  parent: {
    hidden: {},
    show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
  },
  child: {
    hidden: { opacity: 0, y: 16, scale: 0.96 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE } },
  },
};

/** A number that counts up to its value, and glides when it changes. */
export function CountUp({ value, decimals = 0, className = "" }: { value: number; decimals?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = value.toFixed(decimals);
      return;
    }
    const c = animate(prev.current, value, {
      duration: 1.1,
      ease: EASE,
      onUpdate: (v) => (el.textContent = v.toFixed(decimals)),
    });
    prev.current = value;
    return () => c.stop();
  }, [value, decimals, reduce]);
  return <span ref={ref} className={className}>{(0).toFixed(decimals)}</span>;
}

/** Tilts toward the pointer, with a soft light that follows it. */
export function Tilt({ children, className = "", max = 9 }: { children: React.ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [max, -max]), { stiffness: 220, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-max, max]), { stiffness: 220, damping: 18 });
  const glow = useTransform([mx, my], ([x, y]) => `radial-gradient(180px circle at ${(x as number) * 100}% ${(y as number) * 100}%, var(--dl-glow), transparent 60%)`);
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={`relative ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 700 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
      whileTap={{ scale: 0.97 }}
    >
      {children}
      <motion.span className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glow }} aria-hidden />
    </motion.div>
  );
}

const CONFETTI = ["#3451e8", "#7c5cff", "#e5486a", "#0e9f6e", "#ffc53d", "#1d8fe1", "#ff8fa6"];

/** A little confetti burst from a point on screen, with an optional floating word. */
export function burst(x: number, y: number, opts: { count?: number; word?: string } = {}) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "dl-burst";
  layer.style.left = `${x}px`;
  layer.style.top = `${y}px`;
  const n = opts.count ?? 16;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const d = 34 + Math.random() * 46;
    p.style.setProperty("--dx", `${Math.cos(a) * d}px`);
    p.style.setProperty("--dy", `${Math.sin(a) * d - 18}px`);
    p.style.setProperty("--r", `${Math.random() * 540 - 270}deg`);
    p.style.background = CONFETTI[i % CONFETTI.length];
    if (i % 3 === 0) p.style.borderRadius = "50%";
    layer.appendChild(p);
  }
  if (opts.word) {
    const w = document.createElement("b");
    w.textContent = opts.word;
    layer.appendChild(w);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1100);
}

const CHEERS = ["Nice!", "Done!", "One less thing", "Look at you", "Ticked!", "Onwards", "Lovely"];
export const cheer = () => CHEERS[Math.floor(Math.random() * CHEERS.length)];

const TONES: Record<string, [string, string]> = {
  blue: ["var(--dl-soft-blue)", "#3451e8"],
  violet: ["var(--dl-soft-violet)", "#7c5cff"],
  coral: ["var(--dl-soft-coral)", "#e5486a"],
  green: ["var(--dl-soft-green)", "#0e9f6e"],
  sun: ["var(--dl-soft-sun)", "#d48a00"],
  sky: ["var(--dl-soft-sky)", "#1d8fe1"],
  pink: ["var(--dl-soft-pink)", "#e0559b"],
};
export type Tone = keyof typeof TONES;

/** Card title with a small round icon that wiggles on hover. */
export function Label({ icon: Icon, tone = "blue", children, className = "" }: { icon: LucideIcon; tone?: Tone; children: React.ReactNode; className?: string }) {
  const [bg, fg] = TONES[tone];
  return (
    <div className={`group/label flex items-center gap-2.5 ${className}`}>
      <span className="dl-wiggle flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: bg, color: fg }}>
        <Icon className="h-4 w-4" strokeWidth={2.2} />
      </span>
      <p className="dl-label">{children}</p>
    </div>
  );
}

/** Cycles through short lines of text with a soft slide. */
export function Ticker({ lines, every = 4200, className = "" }: { lines: string[]; every?: number; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % lines.length), every);
    return () => clearInterval(id);
  }, [lines.length, every]);
  return (
    <span className={`relative inline-block overflow-hidden align-bottom ${className}`}>
      <motion.span
        key={i}
        className="inline-block"
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {lines[i]}
      </motion.span>
    </span>
  );
}

/** Words that rise in one by one. */
export function RiseText({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <span className={className}>{text}</span>;
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: delay + i * 0.08 }}
          >
            {w}
            {i < text.split(" ").length - 1 ? "\u00a0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

let lastTrail = 0;
/** A tiny sparkle left behind by the pointer (throttled). */
export function trail(x: number, y: number) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const now = performance.now();
  if (now - lastTrail < 45) return;
  lastTrail = now;
  const s = document.createElement("span");
  s.className = "dl-spark";
  s.style.left = `${x}px`;
  s.style.top = `${y}px`;
  s.style.setProperty("--c", CONFETTI[Math.floor(Math.random() * CONFETTI.length)]);
  s.style.setProperty("--s", `${6 + Math.random() * 7}px`);
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 800);
}
````

### `src/components/planner/NeedsAttention.tsx`

````tsx
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Cake, Check, Flower2, Phone, Plane, Receipt, Wrench, type LucideIcon } from "lucide-react";
import { Panel, PanelHead } from "./ui";
import { TONE, type Tone } from "./store";
import { burst, cheer } from "./motion";
import { CURRENCY, daysUntil, isPaid, monthKey, moneyStore, nextDue } from "./data/money";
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
  const money = moneyStore.use() ?? moneyStore.get();
  const fam = familyStore.use() ?? familyStore.get();
  const plans = plansStore.use() ?? plansStore.get();
  const rows: Row[] = [];

  for (const b of money.bills) {
    const d = daysUntil(b.day, now);
    if (d <= 7 && !isPaid(b, now))
      rows.push({
        id: `bill-${b.id}`,
        Icon: Receipt,
        tone: "sun",
        title: `${b.name} · ${CURRENCY}${b.amount}`,
        when: d <= 0 ? "Due today" : `Due ${whenLabel(d).toLowerCase()}`,
        days: d,
        go: "money",
        action: { label: "Mark as paid", run: () => moneyStore.update((s) => ({ ...s, bills: s.bills.map((x) => (x.id === b.id ? { ...x, paidMonth: monthKey(nextDue(b.day, now)) } : x)) })) },
      });
  }
  for (const b of fam.birthdays) {
    const [m, dd] = b.date.split("-").map(Number);
    let d = new Date(now.getFullYear(), m - 1, dd);
    if (inDays(d, now) < 0) d = new Date(now.getFullYear() + 1, m - 1, dd);
    const n = inDays(d, now);
    if (n <= 14) rows.push({ id: `bd-${b.id}`, Icon: Cake, tone: "pink", title: `${b.name}'s birthday${b.age ? ` · turns ${b.age}` : ""}`, when: whenLabel(n), days: n, go: "family" });
  }
  for (const p of fam.plants) {
    const n = p.every - p.since;
    if (n <= 0)
      rows.push({
        id: `pl-${p.id}`,
        Icon: Flower2,
        tone: "green",
        title: `Water ${p.name}`,
        when: n < 0 ? `${-n} ${-n === 1 ? "day" : "days"} late` : "Today",
        days: n,
        go: "family",
        action: { label: "Watered", run: () => familyStore.update((s) => ({ ...s, plants: s.plants.map((x) => (x.id === p.id ? { ...x, since: 0 } : x)) })) },
      });
  }
  // only the friend you've gone longest without calling
  for (const f of [...fam.friends].sort((a, b) => b.last - b.every - (a.last - a.every)).slice(0, 1)) {
    const over = f.last - f.every;
    if (over >= 0)
      rows.push({
        id: `fr-${f.id}`,
        Icon: Phone,
        tone: "coral",
        title: `Call ${f.name}`,
        when: `${f.last} days since you spoke`,
        days: 4,
        go: "family",
        action: { label: "Called", run: () => familyStore.update((s) => ({ ...s, friends: s.friends.map((x) => (x.id === f.id ? { ...x, last: 0 } : x)) })) },
      });
  }
  const me = fam.people[0]?.id;
  for (const c of fam.chores)
    if (c.who === me && !c.done)
      rows.push({
        id: `ch-${c.id}`,
        Icon: Wrench,
        tone: "violet",
        title: c.text,
        when: "Your chore",
        days: 2,
        go: "family",
        action: { label: "Done", run: () => familyStore.update((s) => ({ ...s, chores: s.chores.map((x) => (x.id === c.id ? { ...x, done: true } : x)) })) },
      });
  for (const t of plans.trips) {
    const n = inDays(new Date(`${t.date}T12:00:00`), now);
    const left = t.list.filter((x) => !x.done).length;
    if (n >= 0 && n <= 30 && left) rows.push({ id: `tr-${t.id}`, Icon: Plane, tone: "sky", title: `${t.name}: ${left} to pack`, when: whenLabel(n), days: n, go: "plans" });
  }
  rows.sort((a, b) => a.days - b.days);
  const shown = rows.slice(0, 5);

  return (
    <Panel>
      <PanelHead icon={BellRing} tone="coral" title="Needs attention" sub={rows.length ? `${rows.length} things from Money, Family and Plans` : "Nothing due. Enjoy it."}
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
              {r.action && (
                <button
                  className="dl-btn dl-btn-sm dl-btn-ghost shrink-0"
                  onClick={(e) => {
                    burst(e.clientX, e.clientY, { count: 8, word: cheer() });
                    r.action!.run();
                  }}
                >
                  <Check className="h-3.5 w-3.5" /> {r.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Panel>
  );
}
````

### `src/components/planner/NotesPanel.tsx`

````tsx
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Clock3, NotebookPen, PanelRightClose, X } from "lucide-react";
import { TONE, fmt, uid, update, type DayState } from "./store";
import { burst } from "./motion";
import { healthStore, healthSummary } from "./data/health";

const TOMORROW: { at: string; title: string; tone: keyof typeof TONE }[] = [
  { at: "07:00", title: "Run 5k by the river", tone: "green" },
  { at: "09:30", title: "Team stand-up", tone: "blue" },
  { at: "12:30", title: "Pick up Ana's gift", tone: "pink" },
  { at: "18:00", title: "Kiki's swim class", tone: "sky" },
];

/** Four small rings: how today is going, from every page's data. */
function SoFar({ s }: { s: DayState }) {
  const hs = healthStore.use();
  const h = healthSummary(hs ?? healthStore.get());
  const day = (new Date().getDay() + 6) % 7;
  const rings = [
    { k: "Water", v: h.glasses / h.glassGoal, label: `${h.glasses}/${h.glassGoal}`, c: "#1d8fe1" },
    { k: "Steps", v: h.steps / h.stepGoal, label: `${(h.steps / 1000).toFixed(1)}k`, c: "#0e9f6e" },
    { k: "Focus", v: s.focus.done / s.focus.goal, label: `${s.focus.done}/${s.focus.goal}`, c: "#7c5cff" },
    { k: "Habits", v: s.habits.filter((x) => x.week[day]).length / Math.max(1, s.habits.length), label: `${s.habits.filter((x) => x.week[day]).length}/${s.habits.length}`, c: "#e5486a" },
  ];
  return (
    <>
      <p className="dl-eyebrow mt-7 mb-2">Today so far</p>
      <div className="grid grid-cols-4 gap-1.5">
        {rings.map((r, i) => {
          const C = 2 * Math.PI * 17;
          return (
            <motion.div key={r.k} whileHover={{ y: -3 }} className="flex flex-col items-center rounded-2xl py-2.5" style={{ background: "var(--dl-surface-2)" }}>
              <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
                <circle cx="22" cy="22" r="17" fill="none" stroke="var(--dl-line)" strokeWidth="5" />
                <motion.circle
                  cx="22" cy="22" r="17" fill="none" stroke={r.c} strokeWidth="5" strokeLinecap="round"
                  strokeDasharray={C}
                  initial={{ strokeDashoffset: C }}
                  animate={{ strokeDashoffset: C * (1 - Math.min(1, r.v)) }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span className="mt-1 text-[11.5px] font-semibold tabular-nums">{r.label}</span>
              <span className="text-[10px] text-[var(--dl-ink-3)]">{r.k}</span>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}

/** The right-hand column: what's next, and a notepad for the day. */
export default function NotesPanel({ s, minutes, onCollapse }: { s: DayState; minutes: number; onCollapse?: () => void }) {
  const [text, setText] = useState("");
  const next = s.blocks.filter((b) => b.end > minutes).sort((a, b) => a.start - b.start).slice(0, 3);

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    update((st) => ({ ...st, notes: [...st.notes, { id: uid(), text: text.trim(), at: fmt(minutes) }] }));
    setText("");
  }

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center gap-3 border-b px-4 py-3.5" style={{ borderColor: "var(--dl-line)" }}>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: "var(--dl-ai)" }}>
          <NotebookPen className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="dl-display text-[19px] leading-tight">Day notes</p>
          <p className="truncate text-[11.5px] text-[var(--dl-ink-3)]">Up next · thoughts · saved on this device</p>
        </div>
        {onCollapse && (
          <button
            onClick={onCollapse}
            title="Hide notes"
            aria-label="Hide notes"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] transition-all hover:bg-[var(--dl-surface-2)] hover:text-[var(--dl-primary)]"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="dl-scroll flex-1 overflow-y-auto px-4 pt-6 pb-4">
        <h2 className="text-[28px] leading-[1.1]">
          Coming up <span className="italic">next.</span>
        </h2>
        <div className="mt-4 space-y-2">
          {next.map((b, i) => {
            const live = b.start <= minutes;
            const inMin = b.start - minutes;
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="flex items-center gap-3 rounded-2xl p-3"
                style={{ background: i === 0 ? TONE[b.tone].soft : "var(--dl-surface-2)" }}
              >
                <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: TONE[b.tone].bg }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold">{b.title}</p>
                  <p className="text-[12px] text-[var(--dl-ink-3)]">
                    {fmt(b.start)}–{fmt(b.end)}
                    {b.where ? ` · ${b.where}` : ""}
                  </p>
                </div>
                <span className="dl-chip shrink-0" style={{ background: "var(--dl-surface)", color: live ? "var(--dl-coral)" : "var(--dl-ink-2)" }}>
                  <Clock3 className="h-3 w-3" />
                  {live ? "Now" : inMin >= 60 ? `${Math.floor(inMin / 60)}h ${inMin % 60}m` : `${inMin}m`}
                </span>
              </motion.div>
            );
          })}
          {next.length === 0 && <p className="text-[13px] text-[var(--dl-ink-3)]">Nothing left today. Rest well.</p>}
        </div>

        <p className="dl-eyebrow mt-7 mb-2">Notes</p>
        <div className="dl-lined rounded-2xl border px-3 py-1" style={{ borderColor: "var(--dl-line)" }}>
          <AnimatePresence initial={false}>
            {s.notes.map((n) => (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="group flex items-start gap-2 border-b py-2.5 last:border-b-0"
                style={{ borderColor: "var(--dl-line)" }}
              >
                <span className="mt-[1px] shrink-0 text-[11px] font-semibold text-[var(--dl-ink-3)] tabular-nums">{n.at}</span>
                <p className="min-w-0 flex-1 text-[13.5px] leading-snug">{n.text}</p>
                <button
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--dl-coral-soft)] hover:text-[var(--dl-coral)]"
                  onClick={() => update((st) => ({ ...st, notes: st.notes.filter((x) => x.id !== n.id) }))}
                  aria-label="Delete note"
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {s.notes.length === 0 && <p className="py-3 text-[13px] text-[var(--dl-ink-3)]">Empty page. Jot the first thought.</p>}
        </div>

        <SoFar s={s} />

        <p className="dl-eyebrow mt-7 mb-2">Tomorrow</p>
        <div className="space-y-1.5">
          {TOMORROW.map((t, i) => (
            <motion.div
              key={t.title}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.06 }}
              whileHover={{ x: -3 }}
              className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-[var(--dl-surface-2)]"
            >
              <span className="w-10 shrink-0 text-[11.5px] font-semibold text-[var(--dl-ink-3)] tabular-nums">{t.at}</span>
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: TONE[t.tone].bg }} />
              <span className="min-w-0 flex-1 truncate text-[13px]">{t.title}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <form onSubmit={add} className="p-3">
        <div className="flex items-center gap-2 rounded-full border bg-white py-1 pr-1 pl-4" style={{ borderColor: "var(--dl-line)" }}>
          <input
            className="h-9 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[var(--dl-ink-3)]"
            placeholder="Jot a note…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="New note"
          />
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-opacity disabled:opacity-40"
            style={{ background: "var(--dl-ai)" }}
            disabled={!text.trim()}
            aria-label="Save note"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              if (text.trim()) burst(r.left + r.width / 2, r.top, { count: 8 });
            }}
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
````

### `src/components/planner/Planner.tsx`

````tsx
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, CalendarDays, Cloud, CloudRain, CloudSnow, HeartPulse, House, Moon, MoonStar, Mountain, NotebookPen, PenLine, Plus, RotateCcw, Search, Sun, Sunrise, Sunset, SunMoon, Sparkles, Users, Wallet, X } from "lucide-react";
import LiveFeed from "./LiveFeed";
import DayDial from "./DayDial";
import CommandBar, { type Command } from "./CommandBar";
import LifeRow, { sip } from "./LifeRow";
import { healthStore, healthSummary } from "./data/health";
import { libraryStore, readPages } from "./data/library";
import { CURRENCY, moneyStore, spentToday } from "./data/money";
import { journalStore, journalSummary } from "./data/journal";
import CloseDay, { type DayStat } from "./CloseDay";
import { CountUp, RiseText, Ticker, burst, trail } from "./motion";
import { TONE, fmt, resetDay, useDay, type DayState } from "./store";
import { RESETTERS } from "./kv";
import { toggleTheme, useTheme } from "./theme";
import WeeklyReview, { weeklyReview } from "./WeeklyReview";
import DayScene, { DAY_END, DAY_START, PHASE_HOUR, phaseFor, type Phase, type Weather } from "./DayScene";
import NotesPanel from "./NotesPanel";
import NeedsAttention from "./NeedsAttention";
import QuickCapture, { quickCapture } from "./QuickCapture";
import { startLinks } from "./links";
import { DayTimeline, FocusCard, HabitBoard, MoodCard, TasksCard, WeekCard } from "./widgets";

export type View = "today" | "calendar" | "plans" | "health" | "money" | "family" | "library" | "journal";

const NAV: { id: View; label: string; Icon: typeof House }[] = [
  { id: "today", label: "Today", Icon: House },
  { id: "calendar", label: "Calendar", Icon: CalendarDays },
  { id: "plans", label: "Plans", Icon: Mountain },
  { id: "health", label: "Health", Icon: HeartPulse },
  { id: "money", label: "Money", Icon: Wallet },
  { id: "family", label: "Family", Icon: Users },
  { id: "library", label: "Library", Icon: BookOpen },
  { id: "journal", label: "Journal", Icon: PenLine },
];

const PHASES: { id: Phase; Icon: typeof Sun; label: string }[] = [
  { id: "dawn", Icon: Sunrise, label: "Dawn" },
  { id: "day", Icon: Sun, label: "Day" },
  { id: "dusk", Icon: Sunset, label: "Dusk" },
  { id: "night", Icon: Moon, label: "Night" },
];

/** Live clock; ?t=14:30 in the URL pins the time for demos and screenshots. */
function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const pin = new URLSearchParams(window.location.search).get("t");
    const make = () => {
      const d = new Date();
      if (pin && /^\d{1,2}:\d{2}$/.test(pin)) {
        const [hh, mm] = pin.split(":").map(Number);
        d.setHours(hh, mm, 0, 0);
      }
      return d;
    };
    setNow(make());
    const id = setInterval(() => setNow(make()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** HH:MM:SS that ticks every second. */
function LiveClock({ baseMin }: { baseMin: number }) {
  const [sec, setSec] = useState(() => new Date().getSeconds());
  useEffect(() => {
    const id = setInterval(() => setSec(new Date().getSeconds()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums">
      {fmt(baseMin)}
      <span className="opacity-60">:{String(sec).padStart(2, "0")}</span>
    </span>
  );
}

const WEATHER: { id: Weather; label: string; temp: number; Icon: typeof Sun }[] = [
  { id: "clear", label: "clear", temp: 14, Icon: Sun },
  { id: "cloudy", label: "cloudy", temp: 11, Icon: Cloud },
  { id: "rain", label: "rain", temp: 9, Icon: CloudRain },
  { id: "snow", label: "snow", temp: -1, Icon: CloudSnow },
];

function Today({ s, now, onCloseDay, go }: { s: DayState; now: Date; onCloseDay: () => void; go: (v: View) => void }) {
  const [wx, setWx] = useState(0);
  const weather = WEATHER[wx];
  const realMin = now.getHours() * 60 + now.getMinutes();
  const [pinned, setPinned] = useState<Phase | null>(null);
  const [hop, setHop] = useState(0);
  const phase = pinned ?? phaseFor(realMin);
  const sceneMin = pinned ? PHASE_HOUR[pinned] : realMin;
  const dark = phase === "night" || phase === "dusk";
  const day = (now.getDay() + 6) % 7; // Monday = 0

  const hello = realMin < 12 * 60 ? "Good morning" : realMin < 18 * 60 ? "Good afternoon" : "Good evening";
  const left = s.blocks.filter((b) => b.start >= realMin).length;
  const dayPct = Math.round(Math.max(0, Math.min(1, (realMin - DAY_START) / (DAY_END - DAY_START))) * 100);
  const topLeft = s.tasks.filter((t) => t.top && !t.done).length;
  const habitsLeft = s.habits.filter((h) => !h.week[day]).length;
  const evening = realMin >= 18 * 60;
  const reflect = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
      <MoodCard s={s} />
      <WeekCard s={s} day={day} date={now} />
    </div>
  );

  return (
    <div className="space-y-5 pb-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="dl-light cursor-pointer"
        onMouseMove={(e) => trail(e.clientX, e.clientY)}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          burst(e.clientX, e.clientY, { count: 12, word: hop % 3 === 2 ? "Ring ring!" : undefined });
          setHop((h) => h + 1);
        }}
        title="Tap the scene"
      >
        <DayScene phase={phase} minutes={sceneMin} hop={hop} weather={weather.id} className="min-h-[600px] sm:min-h-[420px]">
          <div className="flex h-full flex-col gap-6 p-5 sm:p-8 lg:flex-row lg:items-center lg:gap-8">
            {/* Left: greeting, the day in three numbers, actions */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-white/90 uppercase">
                  <span className="dl-live" /> Live · {now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
                </p>
                <button
                  onClick={() => setWx((w) => (w + 1) % WEATHER.length)}
                  title="Tap to change the weather"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25 lg:hidden"
                >
                  <weather.Icon className="h-3.5 w-3.5" />
                  <LiveClock baseMin={realMin} />
                </button>
              </div>
              <h1 className="mt-3 text-[44px] leading-[0.98] text-white sm:text-[60px] lg:text-[68px]" style={{ textShadow: "0 2px 30px rgba(10,16,48,0.3)" }}>
                <RiseText text={`${hello},`} delay={0.1} />
                <br />
                <span className="italic opacity-95">
                  <RiseText text={`${s.name}.`} delay={0.3} />
                </span>
              </h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-3 max-w-[420px] text-[14.5px] leading-snug text-white/85">
                <Ticker
                  lines={[
                    left ? `${left} ${left === 1 ? "block" : "blocks"} still ahead. The dial shows where each one sits.` : "The plan is done. Anything else is a bonus.",
                    topLeft ? `${topLeft} of your top three to go. You've got this.` : "Top three done. Nicely handled.",
                    "Hover an arc on the dial to see that block.",
                  ]}
                />
              </motion.p>

              <div className="mt-5 grid max-w-[460px] grid-cols-3 gap-2">
                {[
                  { k: "Left", v: left, of: s.blocks.length },
                  { k: "Focus", v: s.focus.done, of: s.focus.goal },
                  { k: "Habits", v: s.habits.length - habitsLeft, of: s.habits.length },
                ].map((x, i) => (
                  <motion.div
                    key={x.k}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + i * 0.08, type: "spring", stiffness: 260, damping: 24 }}
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-white/25 bg-white/12 px-3 py-2.5 text-white backdrop-blur-md"
                  >
                    <p className="text-[10.5px] font-semibold tracking-[0.12em] text-white/75 uppercase">{x.k}</p>
                    <p className="mt-0.5 flex items-baseline gap-1">
                      <span className="dl-display text-[28px] leading-none"><CountUp value={x.v} /></span>
                      <span className="text-[12px] text-white/70">/ {x.of}</span>
                    </p>
                    <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/20">
                      <motion.span className="block h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${x.of ? (x.v / x.of) * 100 : 0}%` }} transition={{ delay: 0.9 + i * 0.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  onClick={onCloseDay}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-[var(--dl-ink)] shadow-lg transition-transform hover:scale-[1.03]"
                >
                  <MoonStar className="h-4 w-4" /> Close the day
                </button>
                <button onClick={toggleTheme} aria-label="Switch light or dark mode" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md md:hidden">
                  <SunMoon className="h-4 w-4" />
                </button>
                <div className="hidden gap-1 rounded-full border border-white/25 bg-white/12 p-1 backdrop-blur-md sm:flex" role="group" aria-label="Sky">
                  {PHASES.map(({ id, Icon, label }) => (
                    <button
                      key={id}
                      onClick={() => setPinned(pinned === id ? null : id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors"
                      style={{ background: phase === id ? "rgba(255,255,255,0.95)" : "transparent", color: phase === id ? "var(--dl-ink)" : undefined }}
                      title={id === phaseFor(realMin) ? `${label} (now)` : label}
                      aria-pressed={phase === id}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: clock + the day dial */}
            <div className="flex shrink-0 flex-col items-center gap-2 self-center">
              <button
                onClick={() => setWx((w) => (w + 1) % WEATHER.length)}
                title="Tap to change the weather"
                className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25 lg:inline-flex"
              >
                <weather.Icon className="h-3.5 w-3.5" />
                <LiveClock baseMin={realMin} />
                <span className="text-white/75">· {weather.temp}° {weather.label}</span>
              </button>
              <div className="hidden sm:block"><DayDial blocks={s.blocks} minutes={sceneMin} size={300} /></div>
              <div className="sm:hidden"><DayDial blocks={s.blocks} minutes={sceneMin} size={270} /></div>
            </div>
          </div>
        </DayScene>
      </motion.div>

      {/* Today at a glance: water, steps, reading, money, trips (each tile opens its page) */}
      <LifeRow go={go} />


      {/* Evening: look back first (unfinished tasks, mood), then the rest */}
      {evening && reflect}

      {/* 1 · Plan: when things happen, and what matters most */}
      <DayTimeline s={s} minutes={realMin} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <TasksCard s={s} />
        <FocusCard s={s} />
      </div>

      {/* 2 · Track: the rest of today */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <NeedsAttention now={now} />
        <HabitBoard s={s} day={day} half />
      </div>

      {/* 3 · Reflect */}
      {!evening && reflect}
    </div>
  );
}

/** The other seven pages come with the full download. */
function InDownload() {
  return (
    <div className="dl-card mx-auto mt-10 max-w-md p-8 text-center">
      <p className="dl-display text-[34px] leading-none">In the full download</p>
      <p className="mt-3 text-[14px] text-[var(--dl-ink-2)]">Calendar, Plans, Health, Money, Family, Library and Journal come with the Day Planner download at smartduke.studio/templates/day-planner.</p>
      <a href="#today" className="dl-btn dl-btn-primary mt-5 inline-flex h-10">Back to Today</a>
    </div>
  );
}

export default function Planner() {
  const dark = useTheme() === "dark";
  const s = useDay();
  const now = useClock();
  const [view, setViewState] = useState<View>("today");

  // The page lives in the URL hash so refresh and back work.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1) as View;
      setViewState(NAV.some((n) => n.id === h) ? h : "today");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const setView = (v: View) => {
    if (window.location.hash.slice(1) !== v) window.location.hash = v;
    setViewState(v);
    document.querySelector("main")?.scrollTo({ top: 0 });
  };
  useEffect(() => startLinks(), []);
  const [notesOpen, setNotesOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  // The notes column on wide screens can be hidden; the choice is remembered.
  const [notesShown, setNotesShown] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("planner_notes_shown") === "0") setNotesShown(false);
  }, []);
  const showNotes = (v: boolean) => {
    setNotesShown(v);
    localStorage.setItem("planner_notes_shown", v ? "1" : "0");
  };
  const [closeOpen, setCloseOpen] = useState(false);

  if (!s || !now) {
    return (
      <div className="flex h-full items-center justify-center gap-1.5">
        <span className="dl-dot" />
        <span className="dl-dot" style={{ animationDelay: "0.15s" }} />
        <span className="dl-dot" style={{ animationDelay: "0.3s" }} />
      </div>
    );
  }

  const minutes = now.getHours() * 60 + now.getMinutes();
  const day = (now.getDay() + 6) % 7;
  const total = s.tasks.length + s.habits.length;
  const ticked = s.tasks.filter((t) => t.done).length + s.habits.filter((h) => h.week[day]).length;
  const ready = Math.round((ticked / Math.max(1, total)) * 100);

  const commands: Command[] = [
    ...NAV.map((n) => ({ id: `go-${n.id}`, label: n.label, group: "Go to" as const, Icon: n.Icon, run: () => setView(n.id) })),
    { id: "do-add", label: "Quick add anything", hint: "N", group: "Do" as const, Icon: Plus, run: () => quickCapture.open() },
    { id: "do-theme", label: dark ? "Light mode" : "Dark mode", prefixes: ["dark mode", "light mode"], group: "Do" as const, Icon: dark ? Sun : Moon, run: toggleTheme },
    { id: "do-review", label: "Start weekly review", group: "Do" as const, Icon: Sparkles, run: () => weeklyReview.open() },
  ];
  commands.push(
    { id: "close", label: "Close the day", group: "Do", Icon: MoonStar, run: () => setCloseOpen(true) },
    { id: "sip", label: "Drink a glass of water", hint: "water", group: "Log", Icon: Sparkles, prefixes: ["water", "drink", "sip"], run: () => (sip(), "Glass logged. Stay fresh.") },
    {
      id: "pages",
      label: "Log pages read",
      hint: "log 20 pages",
      group: "Log",
      Icon: BookOpen,
      prefixes: ["log", "read"],
      run: (t) => {
        const n = Number(t.match(/\d+/)?.[0] ?? 10);
        readPages(n);
        return `${n} pages logged`;
      },
    },
    {
      id: "spend",
      label: "Add a spend",
      hint: "spent 12 coffee",
      group: "Log",
      Icon: Wallet,
      prefixes: ["spent", "spend", "paid"],
      run: (t) => {
        const amount = Number(t.match(/\d+(\.\d+)?/)?.[0] ?? 0);
        if (!amount) return "Add an amount, like “spent 12 coffee”";
        const label = t.replace(/^(spent|spend|paid)\s*/i, "").replace(/[$₹€£]?\d+(\.\d+)?/, "").trim() || "Spend";
        const d = new Date();
        moneyStore.update((m) => ({ ...m, spends: [...m.spends, { id: Math.random().toString(36).slice(2, 9), label: label[0].toUpperCase() + label.slice(1), amount, cat: "food", at: fmt(d.getHours() * 60 + d.getMinutes()) }] }));
        return `${CURRENCY}${amount} logged`;
      },
    },
  );
  const hs = healthStore.get();
  const hsum = healthSummary(hs);
  const ls = libraryStore.get();
  const js = journalSummary(journalStore.get());

  const doneBlocks = s.blocks.filter((b) => b.end <= minutes).length;
  const stats: DayStat[] = [
    { label: "Tasks ticked", value: s.tasks.filter((t) => t.done).length, of: s.tasks.length, color: "#7c5cff" },
    { label: "Habits", value: s.habits.filter((h) => h.week[day]).length, of: s.habits.length, color: "#e5486a" },
    { label: "Focus sessions", value: s.focus.done, of: s.focus.goal, color: "#0e9f6e" },
    { label: "Blocks done", value: doneBlocks, of: s.blocks.length, color: "#3451e8" },
    { label: "Water", value: hsum.glasses, of: hsum.glassGoal, unit: "glasses", color: "#1d8fe1" },
    { label: "Steps", value: hsum.steps, of: hsum.stepGoal, color: "#0e9f6e" },
    { label: "Pages read", value: ls.pagesLog?.[ls.pagesLog.length - 1] ?? 0, color: "#7c5cff" },
    { label: `Spent (${CURRENCY})`, value: Math.round(spentToday(moneyStore.get())), color: "#d48a00" },
    { label: "Grateful for", value: js.gratitudeToday, of: 3, color: "#e0559b" },
  ];

  const quickAdd = () => quickCapture.open();

  return (
    <div className="flex h-full">
      {/* Floating icon rail */}
      <aside className="hidden shrink-0 py-4 pl-4 md:flex">
        <div className="flex w-[68px] flex-col items-center gap-1.5 rounded-[26px] py-4" style={{ background: "var(--dl-surface)", boxShadow: "var(--dl-shadow)" }}>
          <button
            onClick={quickAdd}
            title="Quick add (N)"
            aria-label="Quick add"
            className="group/plus mb-3 flex h-11 w-11 items-center justify-center rounded-full text-white shadow-md transition-transform hover:scale-110"
            style={{ background: "var(--dl-primary)" }}
          >
            <Plus className="h-5 w-5 transition-transform duration-300 group-hover/plus:rotate-90" strokeWidth={2.5} />
          </button>
          <button
            onClick={() => setCmdOpen(true)}
            title="Search and commands (⌘K)"
            aria-label="Search and commands"
            className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl text-[var(--dl-ink-3)] transition-colors hover:bg-[var(--dl-surface-2)] hover:text-[var(--dl-primary)]"
          >
            <Search className="dl-hop-icon h-[19px] w-[19px]" />
          </button>
          {NAV.map(({ id, label, Icon }) => {
            const on = view === id;
            return (
              <button
                key={id}
                onClick={() => setView(id)}
                title={label}
                aria-label={label}
                className="group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-colors"
                style={{ color: on ? "var(--dl-primary)" : "var(--dl-ink-3)" }}
              >
                {on && <motion.span layoutId="dl-nav-pill" className="absolute inset-0 rounded-2xl" style={{ background: "var(--dl-primary-soft)" }} transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                <Icon className="dl-hop-icon relative h-[19px] w-[19px]" />
                <span className="pointer-events-none absolute left-[54px] z-20 -translate-x-1 rounded-lg bg-[var(--dl-solid)] px-2 py-1 text-[11.5px] font-semibold whitespace-nowrap text-white opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
                  {label}
                </span>
              </button>
            );
          })}
          <div className="flex-1" />
          <button onClick={toggleTheme} title={dark ? "Light mode" : "Dark mode"} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="flex h-11 w-11 items-center justify-center rounded-2xl text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface-2)]">
            {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <button onClick={() => { resetDay(); RESETTERS.forEach((r) => r()); }} title="Reset demo day" aria-label="Reset demo day" className="flex h-11 w-11 items-center justify-center rounded-2xl text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface-2)]">
            <RotateCcw className="h-[18px] w-[18px]" />
          </button>
          <div className="relative mt-1" title={`${ready}% of today's list ticked`}>
            <svg width="44" height="44" className="-rotate-90" aria-hidden>
              <circle cx="22" cy="22" r="18" fill="none" stroke="var(--dl-line)" strokeWidth="3.5" />
              <circle cx="22" cy="22" r="18" fill="none" stroke="var(--dl-mint)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={113} strokeDashoffset={113 * (1 - ready / 100)} style={{ transition: "stroke-dashoffset 0.6s ease" }} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[12px] font-bold">{ready}</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="dl-scroll relative min-w-0 flex-1 overflow-y-auto pb-24 md:pb-10">
        <div className="mx-auto max-w-[1180px] px-3 pt-3 sm:px-6 sm:pt-4">
          {view === "today" && <Today s={s} now={now} onCloseDay={() => setCloseOpen(true)} go={setView} />}
          {view !== "today" && <InDownload />}
        </div>
      </main>


      <LiveFeed />

      {/* Notes: a column on wide screens (can be hidden), a drawer below that */}
      <AnimatePresence initial={false}>
        {notesShown && (
          <motion.aside
            key="notes"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 370, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            className="hidden shrink-0 overflow-hidden xl:flex"
          >
            <div className="flex w-[370px] shrink-0 py-4 pr-4">
              <div className="flex w-full overflow-hidden rounded-[26px]" style={{ background: "var(--dl-surface)", boxShadow: "var(--dl-shadow)" }}>
                <NotesPanel s={s} minutes={minutes} onCollapse={() => showNotes(false)} />
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <button
        onClick={() => (window.matchMedia("(min-width: 1280px)").matches ? showNotes(true) : setNotesOpen(true))}
        className={`dl-btn dl-btn-ai fixed right-4 bottom-20 z-10 h-12 rounded-full px-5 shadow-lg md:bottom-6 ${notesShown ? "xl:hidden" : ""}`}
      >
        <NotebookPen className="h-4 w-4" /> Notes
      </button>

      {notesOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 xl:hidden" onClick={() => setNotesOpen(false)}>
          <div className="dl-in relative flex h-full w-full max-w-[420px] bg-white" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setNotesOpen(false)} aria-label="Close notes" className="absolute top-3.5 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5">
              <X className="h-4 w-4" />
            </button>
            <NotesPanel s={s} minutes={minutes} />
          </div>
        </div>
      )}

      <WeeklyReview />
      <QuickCapture />
      <button onClick={quickAdd} aria-label="Quick add" className="fixed right-4 bottom-[136px] z-10 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg md:hidden" style={{ background: "var(--dl-primary)" }}>
        <Plus className="h-5 w-5" strokeWidth={2.5} />
      </button>
      <CommandBar open={cmdOpen} setOpen={setCmdOpen} commands={commands} />
      <CloseDay open={closeOpen} onClose={() => setCloseOpen(false)} name={s.name} startMin={minutes} blocks={s.blocks} stats={stats} />

      {/* Bottom bar on phones */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" style={{ borderColor: "var(--dl-line)" }}>
        {NAV.map(({ id, label, Icon }) => {
          const on = view === id;
          return (
            <button key={id} onClick={() => setView(id)} className="flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[9px] font-semibold tracking-tight" style={{ color: on ? "var(--dl-primary)" : "var(--dl-ink-3)" }}>
              <Icon className="h-5 w-5" />
              {label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
````

### `src/components/planner/QuickCapture.tsx`

````tsx
"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, CheckSquare, HeartPulse, NotebookPen, Repeat, Smile, Sparkles, Target, Wallet, X, type LucideIcon } from "lucide-react";
import { TONE } from "./store";
import { burst } from "./motion";
import { EXAMPLES, route, type CaptureType } from "./capture";

/** Open from anywhere: quickCapture.open() or quickCapture.open("Coffee $4") */
let state = { open: false, text: "" };
const subs = new Set<() => void>();
const set = (s: typeof state) => {
  state = s;
  subs.forEach((f) => f());
};
export const quickCapture = {
  open: (text = "") => set({ open: true, text }),
  close: () => set({ open: false, text: "" }),
};

const TYPES: { id: CaptureType; label: string; Icon: LucideIcon }[] = [
  { id: "auto", label: "Auto", Icon: Sparkles },
  { id: "task", label: "Task", Icon: CheckSquare },
  { id: "event", label: "Event", Icon: CalendarDays },
  { id: "habit", label: "Habit", Icon: Repeat },
  { id: "expense", label: "Expense", Icon: Wallet },
  { id: "note", label: "Note", Icon: NotebookPen },
  { id: "health", label: "Health", Icon: HeartPulse },
  { id: "reading", label: "Reading", Icon: BookOpen },
  { id: "goal", label: "Goal", Icon: Target },
  { id: "mood", label: "Mood", Icon: Smile },
];
const ICON: Record<string, LucideIcon> = Object.fromEntries(TYPES.map((t) => [t.id, t.Icon]));
const ink = (t: keyof typeof TONE) => (TONE[t].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[t].ink);

export default function QuickCapture() {
  const s = useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
    () => state,
  );
  const [text, setText] = useState("");
  const [type, setType] = useState<CaptureType>("auto");
  const [done, setDone] = useState<{ id: number; msg: string; page: string }[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!s.open) return;
    setText(s.text);
    setType("auto");
    setDone([]);
    setTimeout(() => input.current?.focus(), 60);
  }, [s.open, s.text]);

  // N or Q anywhere (outside a text field) opens it; Esc closes
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.closest("input, textarea, [contenteditable=true], select");
      if (e.key === "Escape" && state.open) quickCapture.close();
      else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key === "n" || e.key === "q") && !state.open) {
        e.preventDefault();
        quickCapture.open();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const plan = route(text, type);
  const Icon = plan ? ICON[plan.type] ?? Sparkles : Sparkles;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    const msg = plan.commit();
    const r = input.current?.getBoundingClientRect();
    if (r) burst(r.right - 40, r.top + r.height / 2, { count: 10 });
    setDone((d) => [{ id: Date.now(), msg, page: plan.page }, ...d].slice(0, 3));
    setText("");
    input.current?.focus();
  };

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {s.open && (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center bg-[#0e1530]/40 px-3 pt-[9vh] backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => quickCapture.close()}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick add"
            className="w-full max-w-[620px] overflow-hidden rounded-[26px] bg-white shadow-2xl"
            initial={{ y: 18, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 10, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* head */}
            <div className="flex items-center gap-3 px-5 pt-5 sm:px-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-[13px] text-white" style={{ background: "var(--dl-ai)" }}>
                <Sparkles className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="dl-display text-[24px] leading-none">Quick add</p>
                <p className="mt-1 text-[13px] text-[var(--dl-ink-2)]">Capture anything from anywhere. It lands on the right page.</p>
              </div>
              <button aria-label="Close" onClick={() => quickCapture.close()} className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface-2)]">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* type chips */}
            <div className="dl-hscroll mt-4 flex gap-1.5 overflow-x-auto px-5 pb-1 sm:flex-wrap sm:px-6">
              {TYPES.map((t) => {
                const on = type === t.id;
                return (
                  <button key={t.id} onClick={() => (setType(t.id), input.current?.focus())} aria-pressed={on} className="relative flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition-colors" style={{ borderColor: on ? "transparent" : "var(--dl-line)", color: on ? "var(--dl-primary)" : "var(--dl-ink-2)" }}>
                    {on && <motion.span layoutId="dl-qc-type" className="absolute inset-0 rounded-full" style={{ background: "var(--dl-primary-soft)" }} transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                    <t.Icon className="relative h-3.5 w-3.5" />
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* input */}
            <form onSubmit={submit} className="px-5 pt-3 sm:px-6">
              <div className="flex items-center gap-2 rounded-[16px] border-2 bg-white px-3 transition-colors focus-within:border-[var(--dl-primary)]" style={{ borderColor: "var(--dl-line)" }}>
                <input
                  ref={input}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={type === "auto" ? "Try “Call mum tomorrow at 6” or “Coffee $4.50”" : `New ${TYPES.find((t) => t.id === type)!.label.toLowerCase()}…`}
                  className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[var(--dl-ink-3)]"
                  aria-label="What do you want to add?"
                />
                <button className="dl-btn dl-btn-primary h-9 shrink-0" disabled={!plan}>
                  Add <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* live destination */}
            <div className="px-5 pt-3 sm:px-6">
              <AnimatePresence mode="wait" initial={false}>
                {plan ? (
                  <motion.div key={plan.type + plan.dest} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className="flex items-center gap-3 rounded-[16px] px-3.5 py-3" style={{ background: TONE[plan.tone].soft }}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white" style={{ color: ink(plan.tone) }}>
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-[var(--dl-ink)]">{plan.title}</p>
                      <p className="truncate text-[12.5px]" style={{ color: ink(plan.tone) }}>
                        → {plan.dest}
                        {plan.detail ? <span className="text-[var(--dl-ink-3)]"> · {plan.detail}</span> : null}
                      </p>
                    </div>
                    <span className="hidden text-[11.5px] font-semibold text-[var(--dl-ink-3)] sm:inline">Enter ↵</span>
                  </motion.div>
                ) : (
                  <motion.div key="ex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <p className="mb-2 text-[11.5px] font-semibold tracking-[0.12em] text-[var(--dl-ink-3)] uppercase">Try one</p>
                    <div className="flex flex-wrap gap-1.5">
                      {EXAMPLES.map((x) => (
                        <button key={x} onClick={() => (setText(x), input.current?.focus())} className="dl-chip dl-chip-grey hover:text-[var(--dl-primary)]">
                          {x}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* what was just added */}
            <div className="mt-4 border-t px-5 py-3 sm:px-6" style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}>
              {done.length ? (
                <div className="space-y-1.5">
                  <AnimatePresence initial={false}>
                    {done.map((d) => (
                      <motion.div key={d.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-[13px]">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--dl-mint)]" strokeWidth={3} />
                        <span className="min-w-0 flex-1 truncate">{d.msg}</span>
                        <a href={`#${d.page}`} onClick={() => quickCapture.close()} className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-[var(--dl-primary)] hover:underline">
                          Open <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <p className="text-[12px] text-[var(--dl-ink-3)]">
                  <span className="sm:hidden">Pick a type, or just type and the planner picks the page.</span>
                  <span className="hidden sm:inline">Press <kbd className="rounded bg-white px-1.5 font-semibold">N</kbd> on any page to open this · <kbd className="rounded bg-white px-1.5 font-semibold">Esc</kbd> to close</span>
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
````

### `src/components/planner/store.ts`

````ts
"use client";

import { useSyncExternalStore } from "react";

/**
 * Everything the planner knows about your day, kept in localStorage.
 * Edit SEED below to change the demo day a new visitor sees.
 */

export type Tone = "blue" | "violet" | "coral" | "green" | "sun" | "sky" | "pink" | "ink";

export interface Block {
  id: string;
  title: string;
  start: number; // minutes from midnight
  end: number;
  tone: Tone;
  where?: string;
  notes?: string;
  steps?: Step[];
  done?: boolean;
}

export interface Step {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  top: boolean; // one of today's top three
  tag?: string;
  tone: Tone;
  mins?: number;
  notes?: string;
  steps?: Step[];
}

export interface Habit {
  id: string;
  name: string;
  icon: "droplet" | "book" | "run" | "leaf" | "moon" | "pen";
  tone: Tone;
  goal: string;
  week: boolean[]; // Mon..Sun, this week
  streak: number;
}

export interface Note {
  id: string;
  text: string;
  at: string; // HH:MM
}

export interface DayState {
  v: 1;
  name: string;
  blocks: Block[];
  tasks: Task[];
  habits: Habit[];
  notes: Note[];
  mood: number | null;
  focus: { done: number; goal: number; length: number };
}

const h = (hh: number, mm = 0) => hh * 60 + mm;

export const SEED: DayState = {
  v: 1,
  name: "Maya",
  blocks: [
    { id: "b1", title: "Morning run", start: h(7), end: h(7, 45), tone: "green", where: "Riverside loop" },
    { id: "b2", title: "Deep work: pitch deck", start: h(9), end: h(11), tone: "blue", where: "Focus mode", notes: "Open with the customer quote. Keep it to 12 slides.", steps: [{ id: "s1", text: "Story outline", done: true }, { id: "s2", text: "Customer quote slide", done: false }, { id: "s3", text: "Pricing slide", done: false }, { id: "s4", text: "Send draft to Leo", done: false }] },
    { id: "b3", title: "Design review", start: h(11, 30), end: h(12, 15), tone: "violet", where: "Studio · 4 people", notes: "Bring the new onboarding screens.", steps: [{ id: "s1", text: "Print the flows", done: false }, { id: "s2", text: "Ask about the empty states", done: false }] },
    { id: "b4", title: "Lunch with Ana", start: h(13), end: h(14), tone: "coral", where: "Café Lumen", notes: "Ask about the ceramics class for her birthday." },
    { id: "b5", title: "Inbox + admin", start: h(14, 30), end: h(15, 15), tone: "sun" },
    { id: "b6", title: "Write chapter 3", start: h(16), end: h(17, 30), tone: "sky", where: "Library" },
    { id: "b7", title: "Yoga", start: h(18, 30), end: h(19, 30), tone: "pink", where: "Flow studio" },
    { id: "b8", title: "Read + wind down", start: h(21), end: h(22), tone: "ink" },
  ],
  tasks: [
    { id: "t1", title: "Finish the pitch deck story", done: false, top: true, tag: "Work", tone: "blue", mins: 90, notes: "Three acts: problem, the turn, the ask.", steps: [{ id: "s1", text: "Problem in one line", done: true }, { id: "s2", text: "Pick the hero chart", done: false }, { id: "s3", text: "Write the ask", done: false }] },
    { id: "t2", title: "Send invoice to Northwind", done: true, top: true, tag: "Money", tone: "green", mins: 10 },
    { id: "t3", title: "Book dentist for January", done: false, top: true, tag: "Health", tone: "coral", mins: 5, notes: "Dr Okafor, 020 7946 0321. Mornings are best." },
    { id: "t4", title: "Reply to Leo about the trip", done: false, top: false, tag: "Life", tone: "pink", mins: 10 },
    { id: "t5", title: "Order printer ink", done: false, top: false, tag: "Home", tone: "sun", mins: 5 },
    { id: "t6", title: "Outline next week's posts", done: false, top: false, tag: "Work", tone: "violet", mins: 30 },
    { id: "t7", title: "Water the plants", done: true, top: false, tag: "Home", tone: "sky", mins: 5 },
  ],
  habits: [
    { id: "h1", name: "Water", icon: "droplet", tone: "sky", goal: "8 glasses", week: [true, true, true, true, false, false, false], streak: 12 },
    { id: "h2", name: "Read", icon: "book", tone: "violet", goal: "20 pages", week: [true, true, false, true, false, false, false], streak: 2 },
    { id: "h3", name: "Move", icon: "run", tone: "green", goal: "30 minutes", week: [true, false, true, true, false, false, false], streak: 3 },
    { id: "h4", name: "Breathe", icon: "leaf", tone: "pink", goal: "10 minutes", week: [true, true, true, true, false, false, false], streak: 21 },
    { id: "h5", name: "Journal", icon: "pen", tone: "sun", goal: "3 lines", week: [false, true, true, false, false, false, false], streak: 0 },
    { id: "h6", name: "Sleep by 11", icon: "moon", tone: "ink", goal: "Lights out", week: [true, true, false, true, false, false, false], streak: 1 },
  ],
  notes: [
    { id: "n1", text: "Deck: open with the customer quote, not the chart.", at: "08:12" },
    { id: "n2", text: "Ana's birthday is the 29th. Ceramics class voucher?", at: "08:40" },
    { id: "n3", text: "Chapter 3 ends at the harbour. Keep it short.", at: "09:05" },
  ],
  mood: null,
  focus: { done: 2, goal: 6, length: 25 },
};

const KEY = "planner_day_v1";

let state: DayState = SEED;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as DayState;
      if (s && s.v === 1) state = s;
    }
  } catch {
    /* keep the seed */
  }
}

export function update(fn: (s: DayState) => DayState) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: still works for this visit */
  }
  listeners.forEach((l) => l());
}

export function resetDay() {
  update(() => SEED);
}

export function subscribeDay(l: () => void) {
  return subscribe(l);
}

export function getDay() {
  load();
  return state;
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useDay(): DayState | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => null,
  );
}

export const uid = () => Math.random().toString(36).slice(2, 9);

export const fmt = (m: number) => {
  const hh = Math.floor(m / 60);
  const mm = Math.round(m % 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

/** Tile gradients and ink colours, shared by every card. */
export const TONE: Record<Tone, { bg: string; ink: string; soft: string }> = {
  blue: { bg: "linear-gradient(150deg, #4f6bff 0%, #2f45d6 100%)", ink: "var(--dl-tone-blue)", soft: "var(--dl-soft-blue)" },
  violet: { bg: "linear-gradient(150deg, #9a7dff 0%, #6a4ae8 100%)", ink: "var(--dl-tone-violet)", soft: "var(--dl-soft-violet)" },
  coral: { bg: "linear-gradient(150deg, #ff8fa6 0%, #e5486a 100%)", ink: "var(--dl-tone-coral)", soft: "var(--dl-soft-coral)" },
  green: { bg: "linear-gradient(150deg, #2fd39a 0%, #0e9f6e 100%)", ink: "var(--dl-tone-green)", soft: "var(--dl-soft-green)" },
  sky: { bg: "linear-gradient(150deg, #5ec8ff 0%, #1d8fe1 100%)", ink: "var(--dl-tone-sky)", soft: "var(--dl-soft-sky)" },
  sun: { bg: "linear-gradient(150deg, #ffd25e 0%, #f5a700 100%)", ink: "var(--dl-tone-sun)", soft: "var(--dl-soft-sun)" },
  pink: { bg: "linear-gradient(150deg, #ff9ccf 0%, #e0559b 100%)", ink: "var(--dl-tone-pink)", soft: "var(--dl-soft-pink)" },
  ink: { bg: "linear-gradient(150deg, #3a4370 0%, #0e1530 100%)", ink: "var(--dl-tone-ink)", soft: "var(--dl-soft-ink)" },
};

/**
 * "gym 6pm", "call mum at 10:30", "dentist 14:00-15:00" become timeline
 * blocks; anything without a time becomes a task.
 */
export function parseDump(text: string): { kind: "block"; block: Omit<Block, "id"> } | { kind: "task"; task: Omit<Task, "id"> } {
  const t = text.trim();
  const re = /(?:\bat\s+)?\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?(?:\s*[-–to]+\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?)?\b/i;
  const m = t.match(re);
  const valid = m && (m[2] || m[3]);
  if (m && valid) {
    const toMin = (hh: string, mm?: string, ap?: string) => {
      let H = Number(hh) % 24;
      if (ap) {
        const pm = ap.toLowerCase() === "pm";
        if (pm && H < 12) H += 12;
        if (!pm && H === 12) H = 0;
      }
      return H * 60 + (mm ? Number(mm) : 0);
    };
    const start = toMin(m[1], m[2], m[3]);
    const end = m[4] ? toMin(m[4], m[5], m[6] || m[3]) : start + 60;
    const title = t.replace(m[0], "").replace(/\s{2,}/g, " ").replace(/\s+(at|from)$/i, "").trim() || "New block";
    const tones: Tone[] = ["blue", "violet", "coral", "green", "sky", "sun", "pink"];
    return { kind: "block", block: { title: title[0].toUpperCase() + title.slice(1), start, end: Math.max(end, start + 15), tone: tones[start % tones.length] } };
  }
  return { kind: "task", task: { title: t[0].toUpperCase() + t.slice(1), done: false, top: false, tag: "Inbox", tone: "violet" } };
}
````

### `src/components/planner/theme.ts`

````ts
"use client";

import { useSyncExternalStore } from "react";

/**
 * Light and dark. The choice is saved in the browser and written to
 * <body data-theme="dark">; every colour then comes from the --dl-… values
 * in app/planner.css.
 */
export type Theme = "light" | "dark";

/** What a first-time visitor sees. "auto" follows their device. */
export const DEFAULT_THEME: Theme | "auto" = "light";

const KEY = "planner_theme";
const listeners = new Set<() => void>();
let theme: Theme | null = null;

const pick = (t: Theme | "auto"): Theme => (t === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t);

/** Read the saved choice and paint it. Safe to call before React renders. */
export function initTheme(fallback: Theme | "auto" = DEFAULT_THEME): Theme {
  if (theme) return theme;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* storage blocked */
  }
  theme = saved === "dark" || saved === "light" ? saved : pick(fallback);
  document.body.dataset.theme = theme;
  return theme;
}

export function toggleTheme() {
  theme = initTheme() === "dark" ? "light" : "dark";
  document.body.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* still works for this visit */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  initTheme();
  l();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useTheme = (): Theme => useSyncExternalStore(subscribe, () => theme ?? "light", () => "light");

/** Runs before the first paint in layout.tsx, so a dark page never flashes white. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${KEY}")||"${DEFAULT_THEME}";if(t==="auto")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.body.dataset.theme=t}catch(e){}`;
````

### `src/components/planner/ui.tsx`

````tsx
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
````

### `src/components/planner/WeeklyReview.tsx`

````tsx
"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Flame, Footprints, Moon, Sparkles, Star, Target, Timer, Wallet, X } from "lucide-react";
import { TONE, update as updateDay, useDay } from "./store";
import { CountUp, burst } from "./motion";
import { journalStore, iso, MOOD_COLOR, MOOD_WORDS } from "./data/journal";
import { healthStore } from "./data/health";
import { MONTH_BASE, moneyStore, spentToday, CURRENCY } from "./data/money";
import { goalPct, plansStore } from "./data/plans";
import { reviewStore, weekNo, type Review } from "./data/review";

// open/close from anywhere (⌘K, Plans, Calendar)
let isOpen = false;
const subs = new Set<() => void>();
export const weeklyReview = {
  open() {
    isOpen = true;
    subs.forEach((f) => f());
  },
  close() {
    isOpen = false;
    subs.forEach((f) => f());
  },
};
const useOpen = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => isOpen,
    () => false,
  );

const STEPS = ["Numbers", "Habits", "Highlights", "Goals", "Next week"];
const WORDS = ["Calm", "Bold", "Steady", "Focus", "Play", "Rest", "Brave"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FOCUS_HIST = [3.5, 4.2, 2.1, 5.0, 3.0, 1.5, 0.5];

export default function WeeklyReview() {
  const open = useOpen();
  const day = useDay();
  const journal = journalStore.use() ?? journalStore.get();
  const health = healthStore.use() ?? healthStore.get();
  const money = moneyStore.use() ?? moneyStore.get();
  const plans = plansStore.use() ?? plansStore.get();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [wins, setWins] = useState("");
  const [change, setChange] = useState("");
  const [picks, setPicks] = useState<string[]>([]);
  const [top, setTop] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [word, setWord] = useState("");
  const [done, setDone] = useState(false);

  const now = new Date();
  const dow = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - dow);
  const keys = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return iso(d);
  });

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setDone(false);
    const k = (e: KeyboardEvent) => e.key === "Escape" && weeklyReview.close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const stats = useMemo(() => {
    if (!day) return null;
    const tasksDone = day.tasks.filter((t) => t.done).length + dow * 3;
    const tasksAll = day.tasks.length + dow * 4;
    const focus = FOCUS_HIST.slice(0, dow).reduce((a, b) => a + b, 0) + (day.focus.done * day.focus.length) / 60;
    const ticks = day.habits.reduce((n, h) => n + h.week.slice(0, dow + 1).filter(Boolean).length, 0);
    const habitPct = Math.round((ticks / Math.max(1, day.habits.length * (dow + 1))) * 100);
    const steps = health.steps.week.slice(0, dow + 1);
    const stepsAvg = Math.round(steps.reduce((a, b) => a + b, 0) / Math.max(1, steps.length));
    const sleepAvg = health.sleep.nights.reduce((a, b) => a + b, 0) / health.sleep.nights.length;
    const perDay = Object.values(MONTH_BASE).reduce((a, b) => a + b, 0) / 30;
    const spent = Math.round(perDay * dow + spentToday(money));
    const moods = keys.map((k) => journal.days[k]?.mood ?? null);
    const mm = moods.filter((x): x is number => x != null);
    const moodAvg = mm.length ? mm.reduce((a, b) => a + b, 0) / mm.length : 0;
    const grat = keys.flatMap((k) => journal.days[k]?.grat ?? []).filter((l) => l.trim());
    return { tasksDone, tasksAll, focus, habitPct, stepsAvg, sleepAvg, spent, moods, moodAvg, grat: Array.from(new Set(grat)) };
  }, [day, health, money, journal, dow, keys]);

  if (typeof document === "undefined" || !day || !stats) return null;
  const last = reviewStore.get().reviews.at(-1);
  const suggestions = Array.from(new Set([...day.tasks.filter((t) => !t.done).map((t) => t.title), ...plans.goals.flatMap((g) => g.milestones.filter((m) => !m.done).slice(0, 1).map((m) => m.title))])).slice(0, 8);

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };
  const finish = (e: React.MouseEvent) => {
    const r: Review = {
      week: keys[0],
      wins,
      change,
      highlights: picks,
      top,
      word: word || "Steady",
      stats: { tasks: `${stats.tasksDone}/${stats.tasksAll}`, focus: Math.round(stats.focus * 10) / 10, habits: stats.habitPct, mood: Math.round(stats.moodAvg * 10) / 10 },
    };
    reviewStore.update((s) => ({ reviews: [...s.reviews.filter((x) => x.week !== r.week), r] }));
    // next week's three become today's starred tasks if they're tasks
    updateDay((s) => ({ ...s, tasks: s.tasks.map((t) => ({ ...t, top: top.includes(t.title) ? true : t.top })) }));
    burst(e.clientX, e.clientY, { count: 30, word: "Week reviewed!" });
    setDone(true);
  };

  const body = [
    // 1 numbers
    <div key="n" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {[
        { icon: Check, tone: "violet" as const, k: "Tasks done", v: <><CountUp value={stats.tasksDone} />/{stats.tasksAll}</>, sub: `${Math.round((stats.tasksDone / stats.tasksAll) * 100)}% of the list` },
        { icon: Timer, tone: "green" as const, k: "Focus", v: <><CountUp value={stats.focus} decimals={1} />h</>, sub: last ? `${stats.focus >= last.stats.focus ? "▲" : "▼"} vs ${last.stats.focus}h last week` : "deep work" },
        { icon: Flame, tone: "coral" as const, k: "Habits kept", v: <><CountUp value={stats.habitPct} />%</>, sub: last ? `${stats.habitPct >= last.stats.habits ? "▲" : "▼"} vs ${last.stats.habits}% last week` : "of ticks" },
        { icon: Footprints, tone: "sky" as const, k: "Steps a day", v: <CountUp value={stats.stepsAvg} />, sub: `goal ${health.steps.goal.toLocaleString()}` },
        { icon: Moon, tone: "ink" as const, k: "Sleep", v: <><CountUp value={stats.sleepAvg} decimals={1} />h</>, sub: "average a night" },
        { icon: Wallet, tone: "sun" as const, k: "Spent", v: <>{CURRENCY}<CountUp value={stats.spent} /></>, sub: "this week so far" },
      ].map((x, i) => (
        <motion.div key={x.k} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }} className="rounded-2xl border p-4" style={{ borderColor: "var(--dl-line)" }}>
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px]" style={{ background: TONE[x.tone].soft, color: TONE[x.tone].ink }}>
            <x.icon className="h-4 w-4" />
          </span>
          <p className="mt-3 text-[12px] font-semibold text-[var(--dl-ink-3)]">{x.k}</p>
          <p className="dl-display text-[30px] leading-none tabular-nums">{x.v}</p>
          <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">{x.sub}</p>
        </motion.div>
      ))}
    </div>,

    // 2 habits
    <div key="h" className="divide-y divide-[var(--dl-line)]">
      {[...day.habits]
        .sort((a, b) => b.week.filter(Boolean).length - a.week.filter(Boolean).length)
        .map((h, i) => {
          const n = h.week.slice(0, dow + 1).filter(Boolean).length;
          const c = TONE[h.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[h.tone].ink;
          return (
            <motion.div key={h.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }} className="flex items-center gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[14.5px] font-semibold">
                  {h.name}
                  {i === 0 && <span className="dl-chip h-5 px-2 text-[10.5px]" style={{ background: "var(--dl-soft-sun)", color: "var(--dl-amber)" }}>Best</span>}
                  {i === day.habits.length - 1 && <span className="dl-chip dl-chip-grey h-5 px-2 text-[10.5px]">Needs love</span>}
                </span>
                <span className="block text-[12px] text-[var(--dl-ink-3)]">
                  {n} of {dow + 1} days · {h.streak ? `${h.streak}-day streak` : "no streak"}
                </span>
              </span>
              <span className="flex gap-1">
                {h.week.map((v, j) => (
                  <motion.span key={j} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15 + i * 0.05 + j * 0.03 }} className="flex h-6 w-6 items-center justify-center rounded-[7px] text-[9.5px] font-bold" style={{ background: v ? c : j > dow ? "var(--dl-surface-2)" : "var(--dl-track)", color: v ? "var(--dl-on-tone)" : "var(--dl-ink-3)" }}>
                    {DAYS[j][0]}
                  </motion.span>
                ))}
              </span>
            </motion.div>
          );
        })}
    </div>,

    // 3 highlights
    <div key="w" className="space-y-5">
      <div>
        <p className="dl-eyebrow">Mood this week</p>
        <div className="mt-2 grid grid-cols-7 items-end gap-2">
          {stats.moods.map((m, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="flex h-[72px] w-full items-end rounded-xl bg-[var(--dl-surface-2)]">
                <motion.span className="w-full rounded-xl" style={{ background: m ? MOOD_COLOR[m - 1] : "transparent" }} initial={{ height: 0 }} animate={{ height: m ? `${(m / 5) * 100}%` : 0 }} transition={{ delay: 0.1 + i * 0.05, duration: 0.6 }} title={m ? MOOD_WORDS[m - 1] : "No entry"} />
              </div>
              <span className="text-[11px] font-semibold text-[var(--dl-ink-3)]">{DAYS[i]}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <p className="dl-eyebrow">Pick your highlights · from your gratitude lines</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {stats.grat.slice(0, 10).map((g) => {
            const on = picks.includes(g);
            return (
              <motion.button key={g} whileTap={{ scale: 0.95 }} aria-pressed={on} onClick={() => setPicks(on ? picks.filter((x) => x !== g) : [...picks, g])} className="flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-colors" style={{ borderColor: on ? "transparent" : "var(--dl-line)", background: on ? "var(--dl-soft-sun)" : "var(--dl-surface)", color: on ? "var(--dl-amber)" : "var(--dl-ink-2)" }}>
                {on && <Star className="h-3 w-3" fill="#ffc53d" color="#d48a00" />}
                {g}
              </motion.button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="dl-eyebrow">What went well?</span>
          <textarea className="dl-input mt-1.5 min-h-[84px] w-full resize-none py-2.5" placeholder="Wins, big or small…" value={wins} onChange={(e) => setWins(e.target.value)} />
        </label>
        <label>
          <span className="dl-eyebrow">What will you change?</span>
          <textarea className="dl-input mt-1.5 min-h-[84px] w-full resize-none py-2.5" placeholder={last?.change ? `Last week: “${last.change}”` : "One thing to try next week…"} value={change} onChange={(e) => setChange(e.target.value)} />
        </label>
      </div>
    </div>,

    // 4 goals
    <div key="g" className="divide-y divide-[var(--dl-line)]">
      {plans.goals.map((g, i) => {
        const next = g.milestones.find((m) => !m.done);
        const c = TONE[g.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[g.tone].ink;
        return (
          <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }} className="flex flex-wrap items-center gap-3 py-3.5">
            <span className="dl-display w-12 text-[22px] tabular-nums" style={{ color: c }}>{Math.round(goalPct(g) * 100)}%</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px] font-semibold">{g.name}</span>
              <span className="block truncate text-[12px] text-[var(--dl-ink-3)]">{next ? `Next: ${next.title}` : "Summit reached"}</span>
            </span>
            {next && (
              <button
                className="dl-btn dl-btn-ghost h-8 px-3 text-[12px]"
                onClick={(e) => {
                  burst(e.clientX, e.clientY, { count: 12 });
                  plansStore.update((st) => ({ ...st, goals: st.goals.map((x) => (x.id === g.id ? { ...x, milestones: x.milestones.map((m) => (m.id === next.id ? { ...m, done: true } : m)) } : x)) }));
                }}
              >
                <Check className="h-3.5 w-3.5" /> Done it
              </button>
            )}
            {next && (
              <button
                className="dl-btn dl-btn-ghost h-8 px-3 text-[12px]"
                disabled={top.includes(next.title) || top.length >= 3}
                onClick={() => setTop([...top, next.title])}
              >
                <Target className="h-3.5 w-3.5" /> Next week
              </button>
            )}
          </motion.div>
        );
      })}
    </div>,

    // 5 next week
    <div key="x" className="space-y-5">
      <div>
        <div className="flex items-center justify-between">
          <p className="dl-eyebrow">Next week's three</p>
          <span className="text-[12px] font-semibold text-[var(--dl-ink-3)]">{top.length}/3</span>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex min-h-[64px] items-center gap-2 rounded-2xl border border-dashed p-3" style={{ borderColor: top[i] ? "transparent" : "var(--dl-line-2)", background: top[i] ? "var(--dl-primary-soft)" : "var(--dl-surface)" }}>
              <span className="dl-display text-[22px] text-[var(--dl-primary)]">{i + 1}</span>
              {top[i] ? (
                <>
                  <span className="min-w-0 flex-1 text-[13px] leading-snug font-semibold">{top[i]}</span>
                  <button aria-label="Remove" onClick={() => setTop(top.filter((_, j) => j !== i))}>
                    <X className="h-3.5 w-3.5 text-[var(--dl-ink-3)]" />
                  </button>
                </>
              ) : (
                <span className="text-[12.5px] text-[var(--dl-ink-3)]">Pick below</span>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {suggestions.map((t) => (
            <button key={t} disabled={top.includes(t) || top.length >= 3} onClick={() => setTop([...top, t])} className="h-8 rounded-full border px-3 text-[12.5px] font-medium text-[var(--dl-ink-2)] transition-colors hover:border-[var(--dl-primary)] disabled:opacity-40" style={{ borderColor: "var(--dl-line)" }}>
              + {t}
            </button>
          ))}
        </div>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim() && top.length < 3) setTop([...top, custom.trim()]);
            setCustom("");
          }}
        >
          <input className="dl-input h-9 min-w-0 flex-1" placeholder="Or write your own…" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <button className="dl-btn dl-btn-ghost h-9 px-3" disabled={!custom.trim() || top.length >= 3}>
            Add
          </button>
        </form>
      </div>
      <div>
        <p className="dl-eyebrow">A word for the week</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {WORDS.map((w) => (
            <button key={w} aria-pressed={word === w} onClick={() => setWord(w)} className="relative h-9 rounded-full border px-4 text-[13px] font-semibold" style={{ borderColor: word === w ? "transparent" : "var(--dl-line)", color: word === w ? "#fff" : "var(--dl-ink-2)" }}>
              {word === w && <motion.span layoutId="dl-word" className="absolute inset-0 rounded-full bg-[var(--dl-solid)]" />}
              <span className="relative">{w}</span>
            </button>
          ))}
        </div>
      </div>
    </div>,
  ];

  const titles = [
    { t: "Your week in numbers", s: `Week ${weekNo(now)} · Monday ${monday.getDate()} to today` },
    { t: "Habits", s: "What stuck, and what slipped" },
    { t: "Highlights", s: "The good bits, and one thing to change" },
    { t: "Goals", s: "Tick what moved; send next steps to next week" },
    { t: "Plan next week", s: "Three things that matter, and a word to carry" },
  ];

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[66] flex items-center justify-center bg-[#0e1530]/55 p-2 backdrop-blur-sm sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => weeklyReview.close()}>
          <motion.div
            role="dialog"
            aria-label="Weekly review"
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-full w-full max-w-[760px] flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
          >
            {/* top band */}
            <div className="relative shrink-0 overflow-hidden px-6 pt-5 pb-5 text-white sm:px-8" style={{ background: "linear-gradient(120deg, #3451e8, #7c5cff 55%, #e0559b)" }}>
              <span className="pointer-events-none absolute -right-10 -bottom-16 h-48 w-48 rounded-full bg-white/10" />
              <button onClick={() => weeklyReview.close()} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30">
                <X className="h-4 w-4" />
              </button>
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Weekly review · {done ? "done" : `step ${step + 1} of ${STEPS.length}`}
              </p>
              <h2 className="dl-display mt-1 text-[32px] leading-tight sm:text-[38px]">{done ? `Week ${weekNo(now)}, wrapped.` : titles[step].t}</h2>
              <p className="text-[13.5px] text-white/85">{done ? "Saved. Your three are starred on Today." : titles[step].s}</p>
              {!done && (
                <div className="mt-4 flex gap-1.5">
                  {STEPS.map((s, i) => (
                    <button key={s} onClick={() => go(i)} className="group flex-1 text-left" aria-label={`Go to ${s}`}>
                      <span className="block h-1.5 overflow-hidden rounded-full bg-white/25">
                        <motion.span className="block h-full rounded-full bg-[#fff]" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
                      </span>
                      <span className="mt-1 hidden text-[11px] font-semibold text-white/80 group-hover:text-white sm:block">{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="dl-scroll min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={done ? "done" : step} initial={{ opacity: 0, x: dir * 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -30 }} transition={{ duration: 0.25 }}>
                  {done ? <Wrapped word={word || "Steady"} top={top} picks={picks} stats={stats} /> : body[step]}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between gap-2 border-t px-6 py-4 sm:px-8" style={{ borderColor: "var(--dl-line)" }}>
              {done ? (
                <>
                  <span className="text-[12.5px] text-[var(--dl-ink-3)]">See past reviews on the Plans page.</span>
                  <button className="dl-btn dl-btn-primary" onClick={() => weeklyReview.close()}>
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button className="dl-btn dl-btn-ghost" disabled={step === 0} onClick={() => go(step - 1)}>
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  {step < STEPS.length - 1 ? (
                    <button className="dl-btn dl-btn-primary" onClick={() => go(step + 1)}>
                      Next <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button className="dl-btn dl-btn-primary" style={{ background: "#0e9f6e" }} onClick={finish}>
                      <Check className="h-4 w-4" /> Finish review
                    </button>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Wrapped({ word, top, picks, stats }: { word: string; top: string[]; picks: string[]; stats: { tasksDone: number; tasksAll: number; focus: number; habitPct: number; moodAvg: number } }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
      <motion.div initial={{ rotate: -6, scale: 0.8, opacity: 0 }} animate={{ rotate: -2, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="flex aspect-square flex-col items-center justify-center rounded-[24px] text-white shadow-lg" style={{ background: "linear-gradient(150deg, #7c5cff, #3451e8)" }}>
        <span className="text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">Next week is</span>
        <span className="dl-display text-[44px] leading-none">{word}</span>
      </motion.div>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Tasks", `${stats.tasksDone}/${stats.tasksAll}`],
            ["Focus", `${stats.focus.toFixed(1)}h`],
            ["Mood", stats.moodAvg ? MOOD_WORDS[Math.round(stats.moodAvg) - 1] : "—"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[var(--dl-surface-2)] p-3">
              <p className="text-[11.5px] font-semibold text-[var(--dl-ink-3)]">{k}</p>
              <p className="dl-display text-[22px] leading-tight">{v}</p>
            </div>
          ))}
        </div>
        {top.length > 0 && (
          <div>
            <p className="dl-eyebrow">Your three</p>
            {top.map((t, i) => (
              <p key={t} className="mt-1.5 text-[14px] font-medium">
                <span className="mr-2 text-[var(--dl-ink-3)]">{i + 1}.</span>
                {t}
              </p>
            ))}
          </div>
        )}
        {picks.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {picks.map((p) => (
              <span key={p} className="dl-chip" style={{ background: "var(--dl-soft-sun)", color: "var(--dl-amber)" }}>
                ★ {p}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
````

### `src/components/planner/widgets.tsx`

````tsx
"use client";

import { route } from "./capture";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CalendarRange,
  Check,
  Droplet,
  Flame,
  Footprints,
  GripHorizontal,
  Leaf,
  ListChecks,
  Maximize2,
  ChevronDown,
  Moon,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  Smile,
  Sparkles,
  Star,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import { CountUp, Label, Reveal, Tilt, burst, cheer, stagger } from "./motion";
import { Eyebrow, Meter, Panel, PanelHead, Select } from "./ui";
import BlockSheet from "./BlockSheet";
import { iso, journalStore } from "./data/journal";
import { TONE, fmt, parseDump, uid, update, type Block, type DayState, type Habit, type Task } from "./store";

export function Card({ children, className = "", style, delay = 0 }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; delay?: number }) {
  return (
    <Reveal className={`dl-card ${className}`} style={style} delay={delay}>
      {children}
    </Reveal>
  );
}

const durLabel = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}m` : ""}` : `${m}m`);

// ── Quick add ────────────────────────────────────────────────────────────

export function QuickAdd() {
  const [text, setText] = useState("");
  const [filed, setFiled] = useState<{ msg: string; page: string } | null>(null);
  const plan = route(text);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!plan) return;
    const page = plan.page;
    setFiled({ msg: plan.commit(), page });
    setText("");
  }

  return (
    <Card className="p-4">
      <form onSubmit={submit} className="flex items-center gap-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: "var(--dl-ai)" }}>
          <Sparkles className="h-4 w-4" />
        </span>
        <input
          id="dl-dump"
          className="h-10 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[var(--dl-ink-3)]"
          placeholder="Add anything: a task, event, expense, note, pages read…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Add anything"
        />
        <button className="dl-btn dl-btn-primary" disabled={!plan}>
          Add it
        </button>
      </form>
      <AnimatePresence initial={false}>
        {(plan || filed) && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: "var(--dl-line)" }}>
              {plan ? (
                <>
                  <span className="text-[12.5px] text-[var(--dl-ink-3)]">Goes to</span>
                  <span className="dl-chip" style={{ background: TONE[plan.tone].soft, color: TONE[plan.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[plan.tone].ink }}>
                    {plan.dest}
                  </span>
                  {plan.detail && <span className="text-[12px] text-[var(--dl-ink-3)]">{plan.detail}</span>}
                </>
              ) : (
                filed && (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--dl-mint)]" strokeWidth={3} />
                    <span className="text-[13px]">{filed.msg}</span>
                    <a href={`#${filed.page}`} className="text-[12.5px] font-semibold text-[var(--dl-primary)] hover:underline">
                      Open ↗
                    </a>
                  </>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

// ── Your day: a horizontal timeline you can drag blocks along ───────────

const T0 = 6 * 60;
const T1 = 23 * 60;
const PX = 110; // pixels per hour
const DAY_LEN = 16 * 60; // waking hours counted as the day

function lanes(blocks: Block[]) {
  const ends: number[] = [];
  const out = new Map<string, number>();
  [...blocks].sort((a, b) => a.start - b.start).forEach((b) => {
    let lane = ends.findIndex((e) => e <= b.start);
    if (lane === -1) {
      lane = ends.length;
      ends.push(b.end);
    } else ends[lane] = b.end;
    out.set(b.id, lane);
  });
  return { map: out, count: Math.max(1, ends.length) };
}

export function DayTimeline({ s, minutes }: { s: DayState; minutes: number }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: string; x0: number; start0: number; dx: number } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = s.blocks.find((b) => b.id === openId) ?? null;
  const { map, count } = useMemo(() => lanes(s.blocks), [s.blocks]);
  const width = ((T1 - T0) / 60) * PX;
  const planned = s.blocks.reduce((n, b) => n + (b.end - b.start), 0);
  const next = s.blocks.filter((b) => b.start > minutes).sort((a, b) => a.start - b.start)[0];
  const current = s.blocks.find((b) => b.start <= minutes && b.end > minutes);
  const nowX = ((minutes - T0) / 60) * PX;

  // Open with "now" a third of the way in.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = Math.max(0, nowX - el.clientWidth * 0.33);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const snap = (m: number) => Math.round(m / 15) * 15;

  return (
    <Panel>
      <PanelHead
        icon={CalendarRange}
        tone="blue"
        title="Your day"
        sub={
          <>
            {s.blocks.length} blocks · {durLabel(planned)} planned
            {current ? (
              <> · now: <span className="font-semibold text-[var(--dl-ink)]">{current.title}</span></>
            ) : next ? (
              <> · next: <span className="font-semibold text-[var(--dl-ink)]">{next.title}</span> in {durLabel(next.start - minutes)}</>
            ) : null}
          </>
        }
        right={
          <span className="dl-chip dl-chip-grey hidden sm:inline-flex">
            <GripHorizontal className="h-3 w-3" /> Drag to move · tap to open
          </span>
        }
      />

      <div ref={scroller} className="dl-scroll dl-hscroll -mx-5 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6" style={{ maskImage: "linear-gradient(to right, transparent, #000 28px, #000 calc(100% - 28px), transparent)", WebkitMaskImage: "linear-gradient(to right, transparent, #000 28px, #000 calc(100% - 28px), transparent)" }}>
        <div className="relative" style={{ width, height: 30 + count * 74 }}>
          {/* hour grid */}
          {Array.from({ length: (T1 - T0) / 60 + 1 }, (_, i) => (
            <div key={i} className="absolute top-0 bottom-0" style={{ left: i * PX }}>
              <span className="absolute -translate-x-1/2 text-[11px] font-medium text-[var(--dl-ink-3)]">{fmt(T0 + i * 60)}</span>
              <span className="absolute top-6 bottom-0 w-px" style={{ background: i % 3 === 0 ? "var(--dl-line-2)" : "var(--dl-track)" }} />
            </div>
          ))}

          {/* blocks */}
          {s.blocks.map((b) => {
            const dragging = drag?.id === b.id;
            const shift = dragging ? snap((drag.dx / PX) * 60) : 0;
            const start = Math.max(T0, Math.min(T1 - (b.end - b.start), b.start + shift));
            const left = ((start - T0) / 60) * PX;
            const w = ((b.end - b.start) / 60) * PX;
            const lane = map.get(b.id) ?? 0;
            const past = b.end <= minutes;
            const live = b.start <= minutes && b.end > minutes;
            return (
              <motion.div
                key={b.id}
                layout={!dragging}
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: past ? 0.55 : 1, y: 0, scale: dragging ? 1.04 : 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="dl-block group/block absolute touch-pan-y overflow-hidden rounded-[18px] text-white select-none"
                style={{
                  left,
                  width: Math.max(w - 4, 44),
                  top: 30 + lane * 74,
                  height: 66,
                  background: TONE[b.tone].bg,
                  zIndex: dragging ? 5 : 1,
                  cursor: dragging ? "grabbing" : "grab",
                  boxShadow: dragging ? "0 18px 34px -16px rgba(14,21,48,0.55)" : live ? `0 0 0 3px var(--dl-surface), 0 0 0 5px ${TONE[b.tone].ink}` : undefined,
                }}
                onPointerDown={(e) => {
                  (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                  setDrag({ id: b.id, x0: e.clientX, start0: b.start, dx: 0 });
                }}
                onPointerMove={(e) => drag?.id === b.id && setDrag({ ...drag, dx: e.clientX - drag.x0 })}
                onPointerUp={(e) => {
                  if (!drag || drag.id !== b.id) return;
                  if (Math.abs(drag.dx) < 5) {
                    setDrag(null);
                    setOpenId(b.id);
                    return;
                  }
                  const m = snap((drag.dx / PX) * 60);
                  if (m !== 0) {
                    const len = b.end - b.start;
                    const ns = Math.max(T0, Math.min(T1 - len, b.start + m));
                    update((st) => ({ ...st, blocks: st.blocks.map((x) => (x.id === b.id ? { ...x, start: ns, end: ns + len } : x)) }));
                    burst(e.clientX, e.clientY, { count: 8 });
                  }
                  setDrag(null);
                }}
                onPointerCancel={() => setDrag(null)}
                title={`${b.title} · ${fmt(b.start)}–${fmt(b.end)} · click to open`}
                role="button"
                tabIndex={0}
                aria-label={`${b.title}, ${fmt(b.start)} to ${fmt(b.end)}. Open details`}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpenId(b.id)}
              >
                <span className="pointer-events-none absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/25 opacity-0 transition-opacity group-hover/block:opacity-100" aria-hidden>
                  <Maximize2 className="h-3 w-3" />
                </span>
                <span className="pointer-events-none absolute -top-6 -right-6 h-16 w-16 rounded-full bg-white/15" aria-hidden />
                <div className="relative px-3 py-2.5">
                  <p className={`pr-5 text-[13px] leading-tight font-semibold ${w < 120 ? "line-clamp-2 text-[12px]" : "truncate"} ${b.done ? "line-through opacity-80" : ""}`}>{b.title}</p>
                  <p className={`mt-1 truncate text-[11.5px] text-white/80 ${w < 120 ? "hidden" : ""}`}>
                    {dragging ? `${fmt(start)}–${fmt(start + b.end - b.start)}` : `${fmt(b.start)}–${fmt(b.end)}`}
                    {b.where && w > 150 ? ` · ${b.where}` : ""}
                  </p>
                </div>
                {!!b.steps?.length && w >= 120 && (
                  <span className="absolute bottom-2 left-3 flex items-center gap-1 text-[10.5px] font-semibold text-white/85">
                    <ListChecks className="h-3 w-3" /> {b.steps.filter((x) => x.done).length}/{b.steps.length}
                  </span>
                )}
                {b.done && <span className="absolute right-2.5 bottom-2 rounded-full bg-white/25 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider uppercase">Done</span>}
                {live && !b.done && <span className="absolute right-2.5 bottom-2 rounded-full bg-white/25 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider uppercase">Now</span>}
              </motion.div>
            );
          })}

          {/* now line */}
          {minutes >= T0 && minutes <= T1 && (
            <div className="pointer-events-none absolute top-5 bottom-0 z-10" style={{ left: nowX }}>
              <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold" style={{ background: "var(--dl-coral)", color: "var(--dl-on-tone)" }}>
                {fmt(minutes)}
              </span>
              <span className="absolute top-2 bottom-0 w-[2px] -translate-x-1/2" style={{ background: "var(--dl-coral)" }} />
            </div>
          )}
        </div>
      </div>

      <BusyHours s={s} minutes={minutes} />

      {/* The shape of the day, in four numbers */}
      <div className="mt-auto grid grid-cols-2 gap-2 pt-4 sm:grid-cols-4">
        {[
          { k: "Planned", v: durLabel(planned), tone: "blue" as const },
          { k: "Free time", v: durLabel(Math.max(0, DAY_LEN - planned)), tone: "green" as const },
          { k: "Done so far", v: durLabel(s.blocks.filter((b) => b.end <= minutes).reduce((n, b) => n + b.end - b.start, 0)), tone: "violet" as const },
          { k: "Left today", v: `${s.blocks.filter((b) => b.start > minutes).length} blocks`, tone: "coral" as const },
        ].map((x, i) => (
          <motion.div
            key={x.k}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.07 }}
            className="rounded-2xl p-3"
            style={{ background: TONE[x.tone].soft }}
          >
            <p className="text-[11.5px] font-semibold" style={{ color: TONE[x.tone].ink }}>{x.k}</p>
            <p className="dl-display mt-0.5 text-[24px] leading-none">{x.v}</p>
          </motion.div>
        ))}
      </div>
      <BlockSheet block={opened} minutes={minutes} onClose={() => setOpenId(null)} />
    </Panel>
  );
}

// ── Busy hours: how full each hour is, as a small bar chart ─────────────

function BusyHours({ s, minutes }: { s: DayState; minutes: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const hours = Array.from({ length: 17 }, (_, i) => 6 + i);
  const data = hours.map((h) => {
    const a = h * 60;
    const b = a + 60;
    let used = 0;
    let tone: Block["tone"] | null = null;
    let best = 0;
    let title = "";
    for (const x of s.blocks) {
      const o = Math.max(0, Math.min(b, x.end) - Math.max(a, x.start));
      used += o;
      if (o > best) {
        best = o;
        tone = x.tone;
        title = x.title;
      }
    }
    return { h, used: Math.min(60, used), tone, title };
  });
  const nowH = Math.floor(minutes / 60);
  const shown = hover != null ? data.find((d) => d.h === hover) : null;
  return (
    <div className="mt-4 rounded-2xl border border-[var(--dl-line)] p-3.5">
      <div className="mb-2 flex items-center justify-between text-[11.5px]">
        <span className="font-semibold tracking-[0.12em] text-[var(--dl-ink-3)] uppercase">Busy hours</span>
        <span className="text-[var(--dl-ink-2)]">
          {shown ? (
            <>
              <span className="font-semibold text-[var(--dl-ink)]">{String(shown.h).padStart(2, "0")}:00</span> · {shown.used ? `${shown.used}m · ${shown.title}` : "free"}
            </>
          ) : (
            "Hover a bar"
          )}
        </span>
      </div>
      <div className="flex h-[76px] items-end gap-[3px]" onMouseLeave={() => setHover(null)}>
        {data.map((d, i) => {
          const isNow = d.h === nowH;
          const past = d.h < nowH;
          return (
            <div key={d.h} className="flex h-full flex-1 flex-col items-center justify-end gap-1" onMouseEnter={() => setHover(d.h)}>
              <div className="relative w-full flex-1 overflow-hidden rounded-md bg-[var(--dl-track)]">
                <motion.div
                  className="absolute inset-x-0 bottom-0 rounded-md"
                  style={{ background: d.tone ? TONE[d.tone].bg : "transparent", opacity: past ? 0.45 : hover === d.h || isNow ? 1 : 0.85 }}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${(d.used / 60) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.03, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
                {isNow && <span className="absolute inset-0 rounded-md ring-2 ring-[var(--dl-coral)] ring-inset" />}
              </div>
              <span className={`text-[9.5px] tabular-nums ${isNow ? "font-bold text-[var(--dl-coral)]" : "text-[var(--dl-ink-3)]"}`}>{d.h % 3 === 0 || isNow ? d.h : "·"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Focus timer: a glass that fills as you focus ────────────────────────

export function FocusCard({ s }: { s: DayState }) {
  const total = s.focus.length * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const open = s.tasks.filter((t) => !t.done).sort((a, b) => Number(b.top) - Number(a.top));
  const [taskId, setTaskId] = useState<string>("");
  const task = open.find((t) => t.id === taskId) ?? open[0];
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (left > 0 || !running) return;
    setRunning(false);
    update((st) => ({ ...st, focus: { ...st.focus, done: st.focus.done + 1 } }));
    const r = ref.current?.getBoundingClientRect();
    if (r) burst(r.left + r.width / 2, r.top + r.height / 3, { count: 20, word: "Session done!" });
    setLeft(total);
  }, [left, running, total]);

  const setLength = (m: number) => {
    setRunning(false);
    setLeft(m * 60);
    update((st) => ({ ...st, focus: { ...st.focus, length: m } }));
  };

  const pct = 1 - left / total;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const R = 84;
  const C = 2 * Math.PI * R;
  const state = running ? "Focusing" : left < total ? "Paused" : "Ready";

  return (
    <Panel>
      <PanelHead
        icon={Timer}
        tone="green"
        title="Focus timer"
        sub={`${s.focus.done} of ${s.focus.goal} sessions · ${durLabel(s.focus.done * s.focus.length)} today`}
      />

      <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-[var(--dl-surface-2)] p-1" role="radiogroup" aria-label="Session length">
        {[25, 50].map((m) => {
          const on = s.focus.length === m;
          return (
            <button key={m} role="radio" aria-checked={on} onClick={() => setLength(m)} className="relative h-8 rounded-full text-[12.5px] font-semibold" style={{ color: on ? "var(--dl-ink)" : "var(--dl-ink-3)" }}>
              {on && <motion.span layoutId="dl-focus-len" className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{m} min {m === 25 ? "sprint" : "deep"}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-1 items-center justify-center py-2">
      <div ref={ref} className="relative mx-auto flex aspect-square w-full max-w-[240px] items-center justify-center">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * Math.PI * 2;
            const r0 = R + 13;
            const r1 = R + (i % 5 === 0 ? 19 : 16);
            return <line key={i} x1={100 + r0 * Math.cos(a)} y1={100 + r0 * Math.sin(a)} x2={100 + r1 * Math.cos(a)} y2={100 + r1 * Math.sin(a)} stroke={i / 60 < pct ? "#0e9f6e" : "var(--dl-line-2)"} strokeWidth={i % 5 === 0 ? 1.6 : 1} strokeLinecap="round" />;
          })}
          <circle cx="100" cy="100" r={R} fill="none" stroke="var(--dl-track)" strokeWidth="10" />
          <circle cx="100" cy="100" r={R} fill="none" stroke="#0e9f6e" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <div className="relative flex flex-col items-center">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: running ? "#0e9f6e" : "var(--dl-ink-3)" }}>
            {running && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0e9f6e]" />}
            {state}
          </span>
          <span className="dl-display mt-1 text-[48px] leading-none tabular-nums">
            {mm}:{ss}
          </span>
          <span className="mt-1 text-[12px] text-[var(--dl-ink-3)]">of {s.focus.length} min</span>
        </div>
      </div>
      </div>

      <div className="mt-4">
        <Eyebrow>Working on</Eyebrow>
        <Select className="w-full" value={task?.id ?? ""} onChange={(e) => setTaskId(e.target.value)} aria-label="Task to focus on">
          {open.map((t) => (
            <option key={t.id} value={t.id}>
              {t.top ? "★ " : ""}
              {t.title}
            </option>
          ))}
          {open.length === 0 && <option value="">Nothing left. Free focus.</option>}
        </Select>
      </div>

      <div className="pt-4">
        <div className="mb-3 flex items-center gap-1.5" aria-label={`${s.focus.done} of ${s.focus.goal} sessions`}>
          {Array.from({ length: s.focus.goal }, (_, i) => (
            <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < s.focus.done ? "#0e9f6e" : "var(--dl-line)" }} />
          ))}
        </div>
        <div className="flex gap-2">
          <button className="dl-btn dl-btn-primary flex-1" style={{ background: "#0e9f6e" }} onClick={() => setRunning(!running)}>
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? "Pause" : left < total ? "Resume" : "Start session"}
          </button>
          <button
            className="dl-btn dl-btn-ghost w-[40px] px-0"
            aria-label="Reset timer"
            onClick={() => {
              setRunning(false);
              setLeft(total);
            }}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Panel>
  );
}

// ── Habits: clean tiles, tap to tick today ──────────────────────────────

const HABIT_ICON = { droplet: Droplet, book: BookOpen, run: Footprints, leaf: Leaf, moon: Moon, pen: PenLine };
const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

function toggleHabit(h: Habit, day: number) {
  update((s) => ({
    ...s,
    habits: s.habits.map((x) => {
      if (x.id !== h.id) return x;
      const week = x.week.map((v, i) => (i === day ? !v : v));
      return { ...x, week, streak: week[day] ? x.streak + 1 : Math.max(0, x.streak - 1) };
    }),
  }));
}

export function HabitBoard({ s, day, half = false }: { s: DayState; day: number; half?: boolean }) {
  const doneToday = s.habits.filter((h) => h.week[day]).length;
  return (
    <Panel>
      <PanelHead
        icon={Flame}
        tone="coral"
        title="Habits"
        sub={`${doneToday} of ${s.habits.length} done today · tap a habit to tick it`}
        right={<span className="text-[13px] font-semibold text-[var(--dl-ink)] tabular-nums">{doneToday}/{s.habits.length}</span>}
      />
      <motion.div variants={stagger.parent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${half ? "" : "lg:grid-cols-3"}`}>
        {s.habits.map((h) => {
          const Icon = HABIT_ICON[h.icon];
          const done = h.week[day];
          const t = TONE[h.tone];
          const ink = t.ink === TONE.ink.ink ? "var(--dl-slate)" : t.ink;
          return (
            <motion.button
              key={h.id}
              variants={stagger.child}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={(e) => {
                if (!done) burst(e.clientX, e.clientY, { word: h.streak + 1 > 2 ? `${h.streak + 1}-day streak!` : cheer() });
                toggleHabit(h, day);
              }}
              aria-pressed={done}
              aria-label={`${h.name}: ${done ? "done today" : "not done yet"}`}
              className="flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors"
              style={{ borderColor: done ? `color-mix(in srgb, ${ink} 33%, transparent)` : "var(--dl-line)", background: done ? t.soft : "var(--dl-surface)" }}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] transition-colors" style={{ background: done ? ink : t.soft, color: done ? "var(--dl-on-tone)" : ink }}>
                {done ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="h-5 w-5" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[14.5px] font-semibold text-[var(--dl-ink)]">{h.name}</span>
                  <span className="shrink-0 text-[11.5px] font-semibold" style={{ color: h.streak ? ink : "var(--dl-ink-3)" }}>
                    {h.streak ? `🔥 ${h.streak}d` : "New"}
                  </span>
                </span>
                <span className="block truncate text-[12px] text-[var(--dl-ink-3)]">{h.goal}</span>
                <span className="mt-2 flex gap-1" aria-hidden>
                  {h.week.map((v, i) => (
                    <span key={i} className="flex h-4 flex-1 items-center justify-center rounded-[5px] text-[8.5px] font-bold" style={{ background: v ? ink : "var(--dl-track)", color: v ? "var(--dl-on-tone)" : "var(--dl-ink-3)", outline: i === day ? `1.5px solid ${ink}` : undefined, outlineOffset: 1 }}>
                      {WEEK[i]}
                    </span>
                  ))}
                </span>
              </span>
            </motion.button>
          );
        })}
      </motion.div>
    </Panel>
  );
}

// ── Tasks: the top three, then the rest ──────────────────────────────────

function patchTask(id: string, fn: (t: Task) => Task) {
  update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? fn(x) : x)) }));
}

function TaskRow({ t, rank }: { t: Task; rank?: number }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("");
  const ink = TONE[t.tone].ink === TONE.ink.ink ? "var(--dl-slate)" : TONE[t.tone].ink;
  const steps = t.steps ?? [];
  const extra = steps.length > 0 || !!t.notes;
  return (
    <div className="py-1">
      <div className="group flex min-h-[50px] items-center gap-3">
        <button
          className="dl-check"
          data-on={t.done}
          onClick={(e) => {
            if (!t.done) {
              const r = e.currentTarget.getBoundingClientRect();
              burst(r.left + r.width / 2, r.top + r.height / 2, { word: cheer() });
            }
            patchTask(t.id, (x) => ({ ...x, done: !x.done }));
          }}
          aria-label={t.done ? "Mark not done" : "Mark done"}
        >
          {t.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
        </button>
        <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${t.title}: ${open ? "hide" : "show"} details`}>
          <p className={`truncate text-[14px] leading-snug font-medium ${t.done ? "text-[var(--dl-ink-3)] line-through" : "text-[var(--dl-ink)]"}`}>
            {rank !== undefined && <span className="mr-1.5 text-[12px] font-semibold text-[var(--dl-ink-3)] tabular-nums">{rank}.</span>}
            {t.title}
          </p>
          <p className="mt-0.5 flex items-center gap-2 text-[12px] text-[var(--dl-ink-3)]">
            {t.tag && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: ink }} />
                {t.tag}
              </span>
            )}
            {t.mins ? <span>{durLabel(t.mins)}</span> : null}
            {steps.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <ListChecks className="h-3 w-3" /> {steps.filter((x) => x.done).length}/{steps.length}
              </span>
            )}
            {t.notes && !steps.length && <span>· note</span>}
          </p>
        </button>
        <div className="flex shrink-0 items-center">
          <button
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:bg-[var(--dl-surface-2)] ${t.top ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus:opacity-100"}`}
            onClick={() => patchTask(t.id, (x) => ({ ...x, top: !x.top }))}
            aria-label={t.top ? "Remove from top three" : "Make a top three"}
            title={t.top ? "Remove from top three" : "Make it a top three"}
          >
            <Star className="h-4 w-4" fill={t.top ? "#ffc53d" : "none"} color={t.top ? "#d48a00" : "var(--dl-ink-3)"} />
          </button>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--dl-ink-3)] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--dl-coral-soft)] hover:text-[var(--dl-coral)] focus:opacity-100"
            onClick={() => update((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== t.id) }))}
            aria-label="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:bg-[var(--dl-surface-2)]"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Collapse task" : "Expand task"}
            style={{ color: extra && !open ? "var(--dl-ink-2)" : undefined }}
          >
            <ChevronDown className="h-4 w-4 transition-transform duration-300" style={{ transform: open ? "rotate(180deg)" : undefined }} />
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="mb-2 ml-9 rounded-2xl bg-[var(--dl-surface-2)] p-3">
              <textarea
                className="dl-input min-h-[64px] w-full resize-none bg-white py-2 text-[13px]"
                placeholder="Add a note…"
                value={t.notes ?? ""}
                onChange={(e) => patchTask(t.id, (x) => ({ ...x, notes: e.target.value }))}
                aria-label="Task note"
              />
              {steps.map((st) => (
                <div key={st.id} className="group/step mt-1.5 flex items-center gap-2.5 px-1">
                  <button className="dl-check !h-[18px] !w-[18px]" data-on={st.done} aria-label={st.done ? "Mark step not done" : "Mark step done"} onClick={() => patchTask(t.id, (x) => ({ ...x, steps: x.steps?.map((y) => (y.id === st.id ? { ...y, done: !y.done } : y)) }))}>
                    {st.done && <Check className="h-3 w-3" strokeWidth={3} />}
                  </button>
                  <span className={`flex-1 text-[13px] ${st.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{st.text}</span>
                  <button aria-label="Remove step" className="opacity-0 group-hover/step:opacity-100 focus:opacity-100" onClick={() => patchTask(t.id, (x) => ({ ...x, steps: x.steps?.filter((y) => y.id !== st.id) }))}>
                    <X className="h-3.5 w-3.5 text-[var(--dl-ink-3)]" />
                  </button>
                </div>
              ))}
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!step.trim()) return;
                  patchTask(t.id, (x) => ({ ...x, steps: [...(x.steps ?? []), { id: uid(), text: step.trim(), done: false }] }));
                  setStep("");
                }}
              >
                <input className="dl-input h-8 min-w-0 flex-1 bg-white text-[13px]" placeholder="Add a step…" value={step} onChange={(e) => setStep(e.target.value)} aria-label="New step" />
                <button className="dl-btn dl-btn-ghost h-8 bg-white px-3 text-[12.5px]" disabled={!step.trim()}>
                  Add
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TasksCard({ s }: { s: DayState }) {
  const [text, setText] = useState("");
  const top = s.tasks.filter((t) => t.top);
  const rest = s.tasks.filter((t) => !t.top).sort((a, b) => Number(a.done) - Number(b.done));
  const done = s.tasks.filter((t) => t.done).length;
  const minsLeft = s.tasks.filter((t) => !t.done).reduce((n, t) => n + (t.mins ?? 0), 0);
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    update((st) => ({ ...st, tasks: [...st.tasks, { id: uid(), title: text.trim(), done: false, top: false, tag: "Inbox", tone: "violet" }] }));
    setText("");
  };
  const list = (items: Task[], ranked: boolean) => (
    <div className="divide-y divide-[var(--dl-line)]">
      <AnimatePresence initial={false}>
        {items.map((t, i) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
            <TaskRow t={t} rank={ranked ? i + 1 : undefined} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
  return (
    <Panel>
      <PanelHead
        icon={ListChecks}
        tone="violet"
        title="Today's list"
        sub={`${done} of ${s.tasks.length} done${minsLeft ? ` · about ${durLabel(minsLeft)} of work left` : ""}`}
        right={<span className="text-[13px] font-semibold text-[var(--dl-ink)] tabular-nums">{Math.round((done / Math.max(1, s.tasks.length)) * 100)}%</span>}
      />
      <Meter pct={done / Math.max(1, s.tasks.length)} tone="violet" className="mb-5" />

      <form onSubmit={add} className="mb-4 flex gap-2">
        <input className="dl-input h-10 min-w-0 flex-1" placeholder="Add a task and press Enter…" value={text} onChange={(e) => setText(e.target.value)} aria-label="New task" />
        <button type="submit" className="dl-btn dl-btn-ghost h-10 px-4" disabled={!text.trim()}>
          Add
        </button>
      </form>

      <Eyebrow right={<span className="text-[11.5px] text-[var(--dl-ink-3)]">★ star to promote</span>}>Top three</Eyebrow>
      {top.length ? list(top, true) : <p className="py-3 text-[13px] text-[var(--dl-ink-3)]">Star up to three tasks to make them today&apos;s focus.</p>}

      <Eyebrow className="mt-5">Later today</Eyebrow>
      {list(rest, false)}
    </Panel>
  );
}

// ── Mood ─────────────────────────────────────────────────────────────────

const MOOD_WORDS = ["Rough", "Low", "Okay", "Good", "Great"];
const MOOD_TINT = ["#e5486a", "#ff8a65", "#ffc53d", "#1d8fe1", "#0e9f6e"];
const MOOD_REPLY = [
  "Rough days happen. Keep the list to one thing.",
  "Low is okay. A short walk, then the easiest task.",
  "Steady wins. Protect your focus block.",
  "Good energy. Start with the hardest of your three.",
  "Love that. Ride it, and save some for yoga.",
];

export function MoodCard({ s }: { s: DayState }) {
  const value = s.mood ?? undefined;
  return (
    <Panel>
      <PanelHead icon={Smile} tone="pink" title="How are you today?" sub={value ? MOOD_REPLY[value - 1] : "One tap. It shapes the tip you get back."} right={<a href="#journal" className="dl-chip dl-chip-grey">Journal ↗</a>} />
      <div className="grid grid-cols-5 gap-1 rounded-2xl bg-[var(--dl-surface-2)] p-1" role="radiogroup" aria-label="How are you today?">
        {MOOD_WORDS.map((w, i) => {
          const on = value === i + 1;
          return (
            <motion.button
              key={w}
              role="radio"
              aria-checked={on}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                if (i >= 3) burst(r.left + r.width / 2, r.top, { count: i === 4 ? 18 : 10 });
                update((st) => ({ ...st, mood: i + 1 }));
              }}
              whileTap={{ scale: 0.94 }}
              className="relative flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11.5px] font-medium"
              style={{ color: on ? "var(--dl-ink)" : "var(--dl-ink-3)" }}
            >
              {on && <motion.span layoutId="dl-mood-pill" className="absolute inset-0 rounded-xl bg-white shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <span className="relative flex items-end gap-[2px]" aria-hidden>
                {[0, 1, 2, 3, 4].map((k) => (
                  <span key={k} className="w-[3px] rounded-full" style={{ height: 3 + k * 1.6, background: k <= i ? MOOD_TINT[i] : "var(--dl-line-2)" }} />
                ))}
              </span>
              <span className="relative">{w}</span>
            </motion.button>
          );
        })}
      </div>
      <MoodWeek today={value} />
    </Panel>
  );
}

/** The last seven days of mood, read from the Journal. */
function MoodWeek({ today }: { today?: number }) {
  const j = journalStore.use();
  if (!j) return null;
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - 6 + i);
    const m = i === 6 ? today : j.days[iso(d)]?.mood;
    return { d, m };
  });
  return (
    <div className="mt-auto pt-5">
      <Eyebrow>Last seven days</Eyebrow>
      <div className="grid grid-cols-7 gap-2">
        {days.map(({ d, m }, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="relative flex h-[76px] w-full items-end overflow-hidden rounded-xl bg-[var(--dl-surface-2)]">
              <motion.span
                className="w-full rounded-xl"
                style={{ background: m ? MOOD_TINT[m - 1] : "transparent" }}
                initial={{ height: 0 }}
                whileInView={{ height: `${m ? (m / 5) * 100 : 0}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className={`text-[11px] font-semibold ${i === 6 ? "text-[var(--dl-primary)]" : "text-[var(--dl-ink-3)]"}`}>{i === 6 ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── This week: focus hours per day ───────────────────────────────────────

export function WeekCard({ s, day, date }: { s: DayState; day: number; date: Date }) {
  const [hover, setHover] = useState<number | null>(null);
  // Past days are demo history; today is live.
  const hours = [3.5, 4.2, 2.1, 5.0, 3.0, 1.5, 0.5].map((v, i) => (i === day ? (s.focus.done * s.focus.length) / 60 : i < day ? v : 0));
  const max = 6;
  const monday = new Date(date);
  monday.setDate(date.getDate() - day);
  const total = hours.reduce((a, b) => a + b, 0);
  const avg = total / Math.max(1, day + 1);
  return (
    <Panel className="flex-1">
      <PanelHead
        icon={CalendarRange}
        tone="sky"
        title="This week"
        sub={hover != null ? `${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][hover]} · ${hours[hover].toFixed(1)}h of focus` : `${total.toFixed(1)}h of focus · ${avg.toFixed(1)}h a day`}
      />
      <div className="relative grid min-h-[150px] flex-1 grid-cols-7 gap-2" onMouseLeave={() => setHover(null)}>
        <span className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--dl-line-2)]" style={{ bottom: `calc(${(avg / max) * 100}% * (1 - 46 / 150) + 46px)` }} />
        {hours.map((v, i) => {
          const d = new Date(monday);
          d.setDate(monday.getDate() + i);
          const today = i === day;
          return (
            <div key={i} className="flex h-full flex-col items-center gap-1.5" onMouseEnter={() => setHover(i)}>
              <div className="relative flex w-full flex-1 items-end justify-center rounded-xl bg-[var(--dl-surface-2)]">
                <motion.span
                  initial={{ height: 0 }}
                  whileInView={{ height: `${Math.max(3, (v / max) * 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full rounded-xl"
                  style={{ background: today ? "#3451e8" : i < day ? (hover === i ? "#1d8fe1" : "#8cc8f5") : "var(--dl-line)" }}
                />
              </div>
              <span className={`text-[11px] font-semibold ${today ? "text-[var(--dl-primary)]" : "text-[var(--dl-ink-3)]"}`}>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</span>
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11.5px] font-semibold ${today ? "bg-[var(--dl-primary)] text-white" : "text-[var(--dl-ink-2)]"}`}>{d.getDate()}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
````

## 4. Check it

- It looks and moves exactly like the demo at https://smartduke.studio/demo/day-planner (its Store home page).
- No errors in the browser console, and no picture or film fails to load.
- It works on a phone too: check it at 390px wide.
