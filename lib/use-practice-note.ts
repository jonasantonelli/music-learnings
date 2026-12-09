"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { NOTE_NAMES_FLAT } from "./music";
import { localDay } from "./study-plan";

const STORAGE_KEY = "practice-daily-note";

function subscribe(cb: () => void) {
  const handler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  const customHandler = () => cb();
  window.addEventListener("storage", handler);
  window.addEventListener("practice-note-updated", customHandler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("practice-note-updated", customHandler);
  };
}

// The raw string is the snapshot: it's a stable primitive, so
// useSyncExternalStore only re-renders when the stored value really changes.
function getRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerRaw(): string | null {
  return null;
}

export interface PracticeNoteInfo {
  /** 0-11, or null when nothing has been drawn yet. */
  noteIndex: number | null;
  /** Local day (YYYY-MM-DD) the note was drawn, if known. */
  day: string | null;
  /** True when the note was drawn today. */
  isToday: boolean;
}

function parse(raw: string | null): PracticeNoteInfo {
  try {
    if (!raw) return { noteIndex: null, day: null, isToday: false };
    const stored = JSON.parse(raw);
    const noteIndex = typeof stored.noteIndex === "number" ? stored.noteIndex : null;
    const day = typeof stored.day === "string" ? stored.day : null;
    return { noteIndex, day, isToday: day === localDay(new Date()) };
  } catch {
    return { noteIndex: null, day: null, isToday: false };
  }
}

export function setPracticeNote(noteIndex: number) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const prev = raw ? JSON.parse(raw) : {};
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...prev,
        note: NOTE_NAMES_FLAT[noteIndex],
        noteIndex,
        day: localDay(new Date()),
      }),
    );
    window.dispatchEvent(new Event("practice-note-updated"));
  } catch {
    // ignore
  }
}

/** Draws a random note (different from `current`, if given) and saves it. */
export function drawPracticeNote(current: number | null = null): number {
  let n = Math.floor(Math.random() * 12);
  if (current !== null && n === current) n = (n + 1 + Math.floor(Math.random() * 11)) % 12;
  setPracticeNote(n);
  return n;
}

/** Returns the note index (0-11) saved from the practice wheel, or null. */
export function usePracticeNote(): [number | null, (n: number) => void] {
  const raw = useSyncExternalStore(subscribe, getRaw, getServerRaw);
  const note = useMemo(() => parse(raw).noteIndex, [raw]);
  const set = useCallback((n: number) => setPracticeNote(n), []);
  return [note, set];
}

/** The saved note plus when it was drawn; `ready` is false until hydrated. */
export function usePracticeNoteInfo(): PracticeNoteInfo & { ready: boolean } {
  const raw = useSyncExternalStore(subscribe, getRaw, getServerRaw);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return useMemo(() => ({ ...parse(raw), ready }), [raw, ready]);
}
