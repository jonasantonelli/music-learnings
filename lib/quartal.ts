import { STRING_MIDI } from "./music";

/**
 * Quartal voicings moved through the Dorian scale: each voicing stacks
 * diatonic 4ths (every third scale step) from one scale degree, one note per
 * string. Positions come from real pitch, so shapes crossing the G and B
 * strings shift a fret on their own.
 *
 * - "three": three stacked 4ths' worth of notes (3 notes) on adjacent strings
 * - "so-what": the "So What" chord — four notes in 4ths plus a major 3rd on
 *   top (E A D G B in D Dorian), on strings 5 to 1
 */
export type QuartalType = "three" | "so-what";

/** Dorian, in semitones above the root. */
export const DORIAN = [0, 2, 3, 5, 7, 9, 10];

/** Degree label of each Dorian tone over the m7 chord. */
export const DORIAN_LABELS: Record<number, string> = {
  0: "R",
  2: "9",
  3: "♭3",
  5: "11",
  7: "5",
  9: "13",
  10: "♭7",
};

/** Lowest string (index from low E) of each three-note string set. */
export const THREE_NOTE_SETS = [1, 2, 3] as const;
export type ThreeNoteSet = (typeof THREE_NOTE_SETS)[number];

export type QuartalVoicing = {
  /** Scale step (0–6) the voicing is built on. */
  step: number;
  /** Frets low E to high E, null = not played. */
  frets: (number | null)[];
  /** Interval above the Dorian root per string (0–11), null = not played. */
  intervals: (number | null)[];
};

/** Scale steps above `step` used by each type (diatonic 4ths = 3 steps). */
const STEPS: Record<QuartalType, number[]> = {
  three: [0, 3, 6],
  // Four notes in 4ths, then the 3rd above the top one (two steps).
  "so-what": [0, 3, 6, 9, 11],
};

function build(rootPc: number, type: QuartalType, step: number, lowString: number, bottomFret: number) {
  const steps = STEPS[type];
  const frets: (number | null)[] = [null, null, null, null, null, null];
  const intervals: (number | null)[] = [null, null, null, null, null, null];
  let midi = STRING_MIDI[lowString] + bottomFret;
  steps.forEach((s, i) => {
    const iv = DORIAN[(step + s) % 7];
    if (i > 0) {
      // Next occurrence of this scale tone above the previous note.
      while ((midi - rootPc - iv + 1200) % 12 !== 0) midi++;
    }
    const si = lowString + i;
    frets[si] = midi - STRING_MIDI[si];
    intervals[si] = iv;
    midi++;
  });
  return { step, frets, intervals };
}

/**
 * The seven voicings of `type` in `rootPc` Dorian, climbing the neck from the
 * root's voicing at its lowest position (fret 1 up).
 */
export function quartalVoicings(
  rootPc: number,
  type: QuartalType,
  set: ThreeNoteSet = 2,
): QuartalVoicing[] {
  const lowString = type === "so-what" ? 1 : set;
  const voicings: QuartalVoicing[] = [];
  let floor = 1;
  for (let step = 0; step < 7; step++) {
    const pc = (rootPc + DORIAN[step]) % 12;
    let bottom = (((pc - STRING_MIDI[lowString]) % 12) + 12) % 12;
    while (bottom < floor) bottom += 12;
    let v = build(rootPc, type, step, lowString, bottom);
    // Never behind the nut: move the whole shape an octave up.
    if (v.frets.some((f) => f !== null && f < 1)) v = build(rootPc, type, step, lowString, (bottom += 12));
    // Past fret 17 the climb wraps down an octave, where the shape still fits.
    if (v.frets.some((f) => f !== null && f > 17)) {
      const lower = build(rootPc, type, step, lowString, bottom - 12);
      if (lower.frets.every((f) => f === null || f >= 1)) {
        v = lower;
        bottom -= 12;
      }
    }
    voicings.push(v);
    floor = bottom;
  }
  return voicings;
}
