"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Droplet, Footprints, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Gentle periodic nudges for the dashboard.
 */
const EVENTS = [
  { Icon: Footprints, tone: "#0e9f6e", title: "Take a short walk", body: "A few quiet minutes reset your focus." },
  { Icon: Droplet, tone: "#1d8fe1", title: "Time for a glass", body: "Keep your water goal moving today." },
  { Icon: Sparkles, tone: "#7c5cff", title: "One calm step", body: "Pick one small thing to finish next." },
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
