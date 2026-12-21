"use client";

import { useState } from "react";
import { Cake, Check, Heart, Plus, Trash2 } from "lucide-react";
import { daysUntil, familyStore } from "../data/family";
import { TONE, uid, type Tone } from "../store";
import { burst } from "../motion";

export default function FamilyView() {
  const fs = familyStore.use();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [age, setAge] = useState("");
  const [wish, setWish] = useState("");
  const [wishDraft, setWishDraft] = useState<Record<string, string>>({});

  if (!fs) return null;

  function addBirthday(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !date) return;
    const mmdd = date.slice(5);
    const tones: Tone[] = ["pink", "sun", "violet", "coral", "sky"];
    familyStore.update((s) => ({
      ...s,
      birthdays: [
        ...s.birthdays,
        {
          id: uid(),
          name: name.trim(),
          date: mmdd,
          age: age ? Number(age) : undefined,
          wish: wish.trim() || undefined,
          wishes: wish.trim() ? [{ id: uid(), text: wish.trim(), done: false }] : [],
          tone: tones[s.birthdays.length % tones.length],
        },
      ],
    }));
    setName("");
    setDate("");
    setAge("");
    setWish("");
  }

  function addWishItem(bdayId: string, e: React.FormEvent) {
    e.preventDefault();
    const txt = (wishDraft[bdayId] ?? "").trim();
    if (!txt) return;
    familyStore.update((s) => ({
      ...s,
      birthdays: s.birthdays.map((b) => {
        if (b.id !== bdayId) return b;
        const base = b.wishes ?? (b.wish ? [{ id: uid(), text: b.wish, done: false }] : []);
        return { ...b, wishes: [...base, { id: uid(), text: txt, done: false }] };
      }),
    }));
    setWishDraft((prev) => ({ ...prev, [bdayId]: "" }));
  }

  const sorted = [...fs.birthdays].sort((a, b) => daysUntil(a.date) - daysUntil(b.date));

  return (
    <div className="space-y-5 pb-8">
      <div>
        <p className="dl-eyebrow">Birthdays</p>
        <h1 className="mt-1 text-[32px] leading-none sm:text-[46px]">Birthdays & wishes</h1>
        <p className="mt-1.5 text-[13.5px] text-[var(--dl-ink-2)]">
          Keep your birthday list and birthday wishes in one calm place.
        </p>
      </div>

      {/* Add birthday + wish */}
      <form onSubmit={addBirthday} className="dl-card space-y-3 p-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "var(--dl-coral-soft)", color: "var(--dl-coral)" }}>
            <Cake className="h-4 w-4" />
          </span>
          <h2 className="text-[20px] leading-none">Add a birthday</h2>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <input
            className="dl-input h-10 sm:col-span-4"
            placeholder="Name…"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="dl-input h-10 sm:col-span-3"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Birthday date"
          />
          <input
            className="dl-input h-10 sm:col-span-2"
            type="number"
            min={1}
            placeholder="Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
          <button className="dl-btn dl-btn-primary h-10 sm:col-span-3" type="submit">
            <Plus className="h-4 w-4" /> Add birthday
          </button>
        </div>

        <input
          className="dl-input h-10"
          placeholder="Birthday wish or gift note (optional)…"
          value={wish}
          onChange={(e) => setWish(e.target.value)}
        />
      </form>

      {/* Birthday list */}
      <div className="dl-card p-5">
        <h2 className="text-[20px] leading-none">Birthday list</h2>
        <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">{sorted.length} saved</p>

        <div className="mt-4 space-y-3">
          {sorted.length === 0 ? (
            <p className="rounded-2xl border border-dashed py-8 text-center text-[13.5px] text-[var(--dl-ink-3)]" style={{ borderColor: "var(--dl-line)" }}>
              No birthdays added yet. Add someone special above.
            </p>
          ) : (
            sorted.map((b) => {
              const days = daysUntil(b.date);
              const wishes = b.wishes ?? (b.wish ? [{ id: `${b.id}-w0`, text: b.wish, done: false }] : []);
              return (
                <div
                  key={b.id}
                  className="rounded-2xl border p-4"
                  style={{ borderColor: "var(--dl-line)", background: "var(--dl-surface-2)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{ background: TONE[b.tone].soft, color: TONE[b.tone].ink }}
                      >
                        <Cake className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="break-words text-[15px] font-semibold">
                            {b.name}
                            {b.age ? <span className="ml-1.5 text-[12px] font-normal text-[var(--dl-ink-3)]">· turns {b.age}</span> : null}
                          </p>
                          <span className="dl-chip dl-chip-coral tabular-nums">
                            {days === 0 ? "Today!" : days === 1 ? "Tomorrow" : `${days} days`}
                          </span>
                        </div>
                        <p className="text-[12px] text-[var(--dl-ink-2)]">{b.date}</p>
                      </div>
                    </div>
                    <button
                      aria-label={`Delete ${b.name}`}
                      onClick={() =>
                        familyStore.update((s) => ({ ...s, birthdays: s.birthdays.filter((x) => x.id !== b.id) }))
                      }
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dl-ink-3)] hover:text-[var(--dl-coral)] sm:h-8 sm:w-8"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Checkable wish / gift list */}
                  <div className="mt-3 space-y-1.5 border-t pt-3" style={{ borderColor: "var(--dl-line)" }}>
                    {wishes.map((w) => (
                      <div key={w.id} className="flex items-center justify-between gap-2">
                        <button
                          onClick={(e) => {
                            if (!w.done) burst(e.clientX, e.clientY, { count: 6 });
                            familyStore.update((s) => ({
                              ...s,
                              birthdays: s.birthdays.map((bx) => {
                                if (bx.id !== b.id) return bx;
                                const list = bx.wishes ?? (bx.wish ? [{ id: `${bx.id}-w0`, text: bx.wish, done: false }] : []);
                                return { ...bx, wishes: list.map((wx) => (wx.id === w.id ? { ...wx, done: !wx.done } : wx)) };
                              }),
                            }));
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <span className="dl-check" data-on={w.done}>
                            {w.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                          </span>
                          <Heart className="h-3 w-3 shrink-0 text-[var(--dl-coral)]" />
                          <span className={`break-words text-[13px] ${w.done ? "text-[var(--dl-ink-3)] line-through" : ""}`}>{w.text}</span>
                        </button>
                        <button
                          aria-label="Remove wish"
                          onClick={() =>
                            familyStore.update((s) => ({
                              ...s,
                              birthdays: s.birthdays.map((bx) => {
                                if (bx.id !== b.id) return bx;
                                const list = bx.wishes ?? [];
                                return { ...bx, wish: undefined, wishes: list.filter((wx) => wx.id !== w.id) };
                              }),
                            }))
                          }
                          className="text-[12px] text-[var(--dl-ink-3)] hover:text-[var(--dl-coral)]"
                        >
                          ×
                        </button>
                      </div>
                    ))}

                    <form onSubmit={(e) => addWishItem(b.id, e)} className="flex gap-2 pt-1">
                      <input
                        className="dl-input h-9 flex-1 text-[13px]"
                        placeholder="Add a wish or gift idea…"
                        value={wishDraft[b.id] ?? ""}
                        onChange={(e) => setWishDraft((prev) => ({ ...prev, [b.id]: e.target.value }))}
                      />
                      <button className="dl-btn dl-btn-ghost dl-btn-sm h-9 px-3" type="submit">Add wish</button>
                    </form>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
