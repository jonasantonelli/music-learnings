import { STRING_MIDI } from "./music";

/**
 * Intervals from a minor 2nd to the octave, with the semitone count and the
 * degree label used across the site (♭3, ♭7…).
 */
export const INTERVALS = [
  { semitones: 1, label: "♭2" },
  { semitones: 2, label: "2" },
  { semitones: 3, label: "♭3" },
  { semitones: 4, label: "3" },
  { semitones: 5, label: "4" },
  { semitones: 6, label: "♭5" },
  { semitones: 7, label: "5" },
  { semitones: 8, label: "♭6" },
  { semitones: 9, label: "6" },
  { semitones: 10, label: "♭7" },
  { semitones: 11, label: "7" },
  { semitones: 12, label: "8" },
] as const;

/** Pitch classes of the natural notes (C D E F G A B). */
export const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11];

export type NeckNote = {
  /** 1 = high E … 6 = low E, as the Fretboard draws them. */
  string: number;
  fret: number;
  midi: number;
};

/** Every fret (1–`maxFret`) on every string whose pitch class is in `pcs`. */
export function notesOnNeck(pcs: number[], maxFret = 12): NeckNote[] {
  const set = new Set(pcs.map((pc) => ((pc % 12) + 12) % 12));
  const notes: NeckNote[] = [];
  for (let si = 0; si < 6; si++) {
    for (let fret = 1; fret <= maxFret; fret++) {
      const midi = STRING_MIDI[si] + fret;
      if (set.has(midi % 12)) notes.push({ string: 6 - si, fret, midi });
    }
  }
  return notes;
}

export type IntervalShape = {
  root: NeckNote;
  /** Where the interval note sits around the root: same string or up to two strings higher. */
  targets: NeckNote[];
  /** Frets shown: a hand-sized window around the root. */
  minFret: number;
  maxFret: number;
};

/**
 * An interval played from a root on `rootStringIndex` (0 = 6th string): the
 * note `semitones` above the root on the root string itself and on the two
 * strings above it, wherever it falls within a few frets of the root.
 *
 * Positions come from real pitch, so the major 3rd between the G and B
 * strings shifts every shape that crosses them one fret up — no special case.
 */
export function intervalShape(
  rootPc: number,
  semitones: number,
  rootStringIndex: number,
): IntervalShape {
  // Root between frets 4 and 15 leaves room for shapes reaching back.
  let rootFret = (((rootPc - STRING_MIDI[rootStringIndex]) % 12) + 12) % 12;
  if (rootFret < 4) rootFret += 12;
  const rootMidi = STRING_MIDI[rootStringIndex] + rootFret;
  const targetMidi = rootMidi + semitones;
  const minFret = Math.max(1, rootFret - 4);
  const maxFret = rootFret + 5;

  const targets: NeckNote[] = [];
  for (let si = rootStringIndex; si <= Math.min(5, rootStringIndex + 2); si++) {
    const fret = targetMidi - STRING_MIDI[si];
    if (fret >= minFret && fret <= maxFret) targets.push({ string: 6 - si, fret, midi: targetMidi });
  }

  return {
    root: { string: 6 - rootStringIndex, fret: rootFret, midi: rootMidi },
    targets,
    minFret,
    maxFret,
  };
}
