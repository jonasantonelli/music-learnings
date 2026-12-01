import { STRING_MIDI } from "./music";

/**
 * Shell voicings: root, 3rd and 7th (or 6th) — the notes that define a
 * chord's quality — with the root on the 6th or the 5th string. The 5th is
 * left out. The 3rd and 7th always sit on the 4th and 3rd strings, so moving
 * between shells shows the guide-tone lines string by string.
 *
 * m7♭5 is the one four-note shell: with only R, ♭3 and ♭7 it would be the m7
 * shell, so it keeps the ♭5 that tells the two apart.
 */
export type ShellQuality = "maj7" | "6" | "m7" | "m6" | "7" | "m7b5";

export const SHELL_QUALITIES: ShellQuality[] = ["maj7", "6", "m7", "m6", "7", "m7b5"];

export const SHELL_LABELS: Record<ShellQuality, string> = {
  maj7: "maj7",
  "6": "6",
  m7: "m7",
  m6: "m6",
  "7": "7",
  m7b5: "m7♭5",
};

/** Root strings: string index from low E (0 = 6th string, 1 = 5th string). */
export type ShellRootString = 0 | 1;

type Voice = { string: number; interval: number };

const THIRD: Record<ShellQuality, number> = { maj7: 4, "6": 4, m7: 3, m6: 3, "7": 4, m7b5: 3 };
const SEVENTH: Record<ShellQuality, number> = { maj7: 11, "6": 9, m7: 10, m6: 9, "7": 10, m7b5: 10 };

/** Intervals above the root, with the octave, for each voice of the shell. */
function shellVoices(quality: ShellQuality, rootString: ShellRootString): Voice[] {
  const third = THIRD[quality];
  const seventh = SEVENTH[quality];
  if (rootString === 0) {
    // R (6th) – 7 (4th) – 3 (3rd); m7♭5 adds the ♭5 on the 2nd string: 7x776x.
    const voices: Voice[] = [
      { string: 0, interval: 0 },
      { string: 2, interval: seventh },
      { string: 3, interval: third + 12 },
    ];
    if (quality === "m7b5") voices.push({ string: 4, interval: 18 });
    return voices;
  }
  // R (5th) – 3 (4th) – 7 (3rd); m7♭5 is R–♭5–♭7–♭3: x3434x.
  if (quality === "m7b5") {
    return [
      { string: 1, interval: 0 },
      { string: 2, interval: 6 },
      { string: 3, interval: 10 },
      { string: 4, interval: 15 },
    ];
  }
  return [
    { string: 1, interval: 0 },
    { string: 2, interval: third },
    { string: 3, interval: seventh },
  ];
}

export const SHELL_INTERVAL_LABELS: Record<number, string> = {
  0: "R",
  3: "♭3",
  4: "3",
  6: "♭5",
  9: "6",
  10: "♭7",
  11: "7",
};

export function shellIntervalLabel(interval: number): string {
  return SHELL_INTERVAL_LABELS[((interval % 12) + 12) % 12] ?? String(interval);
}

export type ShellVoicing = {
  quality: ShellQuality;
  rootString: ShellRootString;
  rootFret: number;
  /** Frets from low E to high E, null = not played. */
  frets: (number | null)[];
  /** Interval above the root (0–11) per string, null = not played. */
  intervals: (number | null)[];
};

function build(
  quality: ShellQuality,
  rootString: ShellRootString,
  rootFret: number,
): ShellVoicing | null {
  const rootMidi = STRING_MIDI[rootString] + rootFret;
  const frets: (number | null)[] = [null, null, null, null, null, null];
  const intervals: (number | null)[] = [null, null, null, null, null, null];
  for (const v of shellVoices(quality, rootString)) {
    const fret = rootMidi + v.interval - STRING_MIDI[v.string];
    if (fret < 1) return null;
    frets[v.string] = fret;
    intervals[v.string] = v.interval % 12;
  }
  return { quality, rootString, rootFret, frets, intervals };
}

/** Every playable position (frets 1–15) of the shell, low to high. */
function candidates(
  rootPc: number,
  quality: ShellQuality,
  rootString: ShellRootString,
): ShellVoicing[] {
  const base = (((rootPc - STRING_MIDI[rootString]) % 12) + 12) % 12;
  return [base, base + 12]
    .map((f) => build(quality, rootString, f))
    .filter((v): v is ShellVoicing => v !== null && Math.max(...v.frets.filter((f): f is number => f !== null)) <= 15);
}

/**
 * The shell for `rootPc` with its root on `rootString`, at the lowest
 * position where every note is fretted (no open strings). When `nearFret` is
 * given, the position closest to that fret is chosen instead.
 */
export function computeShellVoicing(
  rootPc: number,
  quality: ShellQuality,
  rootString: ShellRootString,
  nearFret?: number,
): ShellVoicing {
  const options = candidates(rootPc, quality, rootString);
  if (nearFret === undefined) return options[0];
  return options.reduce((best, v) =>
    Math.abs(v.rootFret - nearFret) < Math.abs(best.rootFret - nearFret) ? v : best,
  );
}

export type ShellProgressionChord = {
  /** Scale degree above the key: 2 = ii, 7 = V, 0 = I. */
  degree: number;
  numeral: string;
  quality: ShellQuality;
  voicing: ShellVoicing;
};

/** Largest move, in semitones, of the guide tones (4th and 3rd strings) between two shells. */
function guideToneStep(a: ShellVoicing, b: ShellVoicing): number {
  let worst = 0;
  for (const si of [2, 3]) {
    const from = STRING_MIDI[si] + (a.frets[si] as number);
    const to = STRING_MIDI[si] + (b.frets[si] as number);
    worst = Math.max(worst, Math.abs(from - to));
  }
  return worst;
}

/**
 * A major ii–V–I in shells, alternating root strings so the guide tones move
 * by step: ii on `iiString`, V on the other string, I back on `iiString`.
 *
 * The ii's position is chosen for the whole progression: the lowest position
 * from the 3rd fret up where all three chords fit with every guide tone moving
 * by a whole step at most (low keys would otherwise push the I behind the nut
 * and make it jump an octave).
 */
export function shellTwoFiveOne(keyPc: number, iiString: ShellRootString): ShellProgressionChord[] {
  const other: ShellRootString = iiString === 0 ? 1 : 0;
  const plan: { degree: number; numeral: string; quality: ShellQuality; string: ShellRootString }[] = [
    { degree: 2, numeral: "ii", quality: "m7", string: iiString },
    { degree: 7, numeral: "V", quality: "7", string: other },
    { degree: 0, numeral: "I", quality: "maj7", string: iiString },
  ];

  const chain = (ii: ShellVoicing): ShellProgressionChord[] => {
    const chords: ShellProgressionChord[] = [];
    let voicing = ii;
    for (const step of plan) {
      if (chords.length > 0) {
        voicing = computeShellVoicing((keyPc + step.degree) % 12, step.quality, step.string, voicing.rootFret);
      }
      chords.push({ degree: step.degree, numeral: step.numeral, quality: step.quality, voicing });
    }
    return chords;
  };
  const smooth = (chords: ShellProgressionChord[]) =>
    chords.every((c, i) => i === 0 || guideToneStep(chords[i - 1].voicing, c.voicing) <= 2);

  const iiOptions = candidates((keyPc + 2) % 12, "m7", iiString);
  const preferred = [...iiOptions.filter((v) => v.rootFret >= 3), ...iiOptions.filter((v) => v.rootFret < 3)];
  const chains = preferred.map(chain);
  return chains.find(smooth) ?? chains[0];
}
