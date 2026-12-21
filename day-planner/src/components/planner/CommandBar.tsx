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
