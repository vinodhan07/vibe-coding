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
