import type { Level } from "./schema";

/**
 * The study plan's rules, with no UI or storage: what to review and when, and
 * how a practice session is put together. Dates are local days ("2026-12-02").
 */

export type Rating = "hard" | "ok" | "solid";

/**
 * What the reader did with one item. `box` is its review step, 0–5; `rating`
 * is the last answer and `before` the box it started that day with (null when new).
 */
export type ItemProgress = { box: number; last: string; due: string; rating?: Rating; before?: number | null };
export type Progress = Record<string, ItemProgress>;

/** Days until the next review, by box (spaced review, Leitner boxes). */
export const REVIEW_DAYS = [1, 1, 3, 7, 14, 30];
/** An item counts as learned once it went well on two different days. */
export const LEARNED_BOX = 2;

export type PlanItem = { id: string; kind: "lesson" | "song" | "lick"; level: Level; technique: boolean };
export type PlanModule = { id: string; items: PlanItem[] };

export function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + n));
}

/**
 * Records one practice of an item. "hard" sends it back to tomorrow, "ok"
 * moves one box up, "solid" two. Rating again on the same day replaces that
 * day's answer, so it can be corrected but not fast-forwarded.
 */
export function rate(prev: ItemProgress | undefined, rating: Rating, today: string): ItemProgress {
  const before = prev?.last === today ? (prev.before ?? null) : (prev?.box ?? null);
  let box: number;
  if (rating === "hard") box = 0;
  // The first day tops out at box 1: "learned" takes a second day.
  else if (before === null) box = 1;
  else box = Math.min(5, before + (rating === "solid" ? 2 : 1));
  const days = before === null && rating === "solid" ? 3 : REVIEW_DAYS[box];
  return { box, last: today, due: addDays(today, days), rating, before };
}

/** The reader says they already know it: learned, with a first check in a few days. */
export function markKnown(today: string): ItemProgress {
  return { box: LEARNED_BOX, last: today, due: addDays(today, REVIEW_DAYS[LEARNED_BOX]), before: null };
}

export const isLearned = (p: ItemProgress | undefined) => (p?.box ?? 0) >= LEARNED_BOX;

export function moduleDone(m: PlanModule, progress: Progress): boolean {
  return m.items.every((i) => isLearned(progress[i.id]));
}

/** The module to work on: the first with something not yet learned. */
export function currentModule(modules: PlanModule[], progress: Progress): PlanModule | undefined {
  return modules.find((m) => !moduleDone(m, progress));
}

export type BlockKind = "technique" | "review" | "new" | "music" | "wrap";
export type SessionBlock = { kind: BlockKind; minutes: number; items: string[] };
export type Session = { day: string; minutes: number; blocks: SessionBlock[] };

/** Minutes per block; technique takes a quarter, the rest fills what is left. */
export function splitMinutes(total: number): Record<BlockKind, number> {
  const technique = Math.round(total * 0.25);
  const review = Math.round(total * 0.2);
  const music = Math.round(total * 0.2);
  const wrap = Math.max(2, Math.round(total * 0.05));
  return { technique, review, music, wrap, new: total - technique - review - music - wrap };
}

/**
 * Today's session for one level. Review takes what is due (longest overdue
 * first), new takes two items to alternate, and no item appears twice.
 */
export function buildSession(
  modules: PlanModule[],
  progress: Progress,
  today: string,
  minutes: number,
): Session {
  const all = modules.flatMap((m) => m.items);
  const used = new Set<string>();
  const take = (items: PlanItem[], n: number) => {
    const picked = items.filter((i) => !used.has(i.id)).slice(0, n);
    picked.forEach((i) => used.add(i.id));
    return picked.map((i) => i.id);
  };
  // Never practised sorts first ("" < any day), then the longest ago.
  const byLast = (a: PlanItem, b: PlanItem) =>
    (progress[a.id]?.last ?? "").localeCompare(progress[b.id]?.last ?? "");

  const current = currentModule(modules, progress);
  const isNew = (i: PlanItem) => !isLearned(progress[i.id]) && progress[i.id]?.last !== today;
  const fresh = (current?.items ?? []).filter((i) => i.kind !== "song" && isNew(i));
  const newItems = take(fresh, 2);

  const due = all
    .filter((i) => progress[i.id] && progress[i.id].due <= today)
    .sort((a, b) => progress[a.id].due.localeCompare(progress[b.id].due));
  const review = take(due.filter((i) => i.kind !== "song"), 3);

  const songs = all.filter((i) => i.kind === "song");
  const inModule = new Set(current?.items.map((i) => i.id));
  const music = take(
    [...songs.filter((i) => inModule.has(i.id)).sort(byLast), ...songs.sort(byLast)],
    1,
  );

  // Warm up on something already met; on day one, on the level's first scale.
  const met = all.filter((i) => i.technique && progress[i.id]).sort(byLast);
  const technique = take(met, 1);
  if (technique.length === 0) technique.push(...take(all.filter((i) => i.technique), 1));

  return retime({
    day: today,
    minutes,
    blocks: [
      { kind: "technique", minutes: 0, items: technique },
      { kind: "review", minutes: 0, items: review },
      { kind: "new", minutes: 0, items: newItems },
      { kind: "music", minutes: 0, items: music },
      { kind: "wrap", minutes: 0, items: [] },
    ],
  }, minutes);
}

/** The same session in another length: the items stay, only the minutes change. */
export function retime<S extends Session>(session: S, minutes: number): S {
  const m = splitMinutes(minutes);
  const itemsOf = (kind: BlockKind) => session.blocks.find((b) => b.kind === kind)?.items ?? [];
  const kinds: BlockKind[] = ["technique", "review", "new", "music", "wrap"];
  const blocks = kinds.map((kind) => ({ kind, minutes: m[kind], items: itemsOf(kind) }));
  // Nothing to review (or nothing new): that time goes to the other one.
  const give = (from: number, to: number) => {
    if (blocks[from].items.length > 0 || blocks[to].items.length === 0) return;
    blocks[to].minutes += blocks[from].minutes;
    blocks[from].minutes = 0;
  };
  give(1, 2);
  give(2, 1);
  // Neither one: both go to the song.
  give(1, 3);
  give(2, 3);
  return { ...session, minutes, blocks: blocks.filter((b) => b.minutes > 0) };
}

/** A session under way after something was marked as known: what was played stays, the rest is chosen again. */
export function refill<S extends Session>(session: S, modules: PlanModule[], progress: Progress): S {
  const played = (id: string) => progress[id]?.last === session.day && progress[id].rating !== undefined;
  const kept = new Set(session.blocks.flatMap((b) => b.items).filter(played));
  const next = buildSession(modules, progress, session.day, session.minutes);
  const kinds: BlockKind[] = ["technique", "review", "new", "music", "wrap"];
  const size: Partial<Record<BlockKind, number>> = { technique: 1, review: 3, new: 2, music: 1 };
  const itemsOf = (s: Session, kind: BlockKind) => s.blocks.find((b) => b.kind === kind)?.items ?? [];
  const blocks = kinds.map((kind) => {
    const mine = itemsOf(session, kind).filter((id) => kept.has(id));
    const others = itemsOf(next, kind).filter((id) => !kept.has(id));
    return { kind, minutes: 0, items: [...mine, ...others].slice(0, size[kind] ?? 0) };
  });
  return retime({ ...session, blocks }, session.minutes);
}

/** Days in a row with practice, ending today or yesterday. */
export function streak(days: string[], today: string): number {
  const set = new Set(days);
  let day = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}
