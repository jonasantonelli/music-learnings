import { STRING_MIDI } from "./music";
import { defineMessages, type Locale } from "./i18n";

export type ScaleDefinition = {
  slug: string;
  name: string;
  altNames: string[];
  intervals: number[];
  degrees: string[];
  parent?: { slug: string; name: string; degree: number };
  /**
   * Pitch classes (semitones from root) that are chromatic passing tones rather
   * than chord/scale tones — e.g. the added note in a bebop scale. Rendered
   * with a muted marker in the explorer.
   */
  passingTones?: number[];
  /**
   * Pitch classes that give the scale its character (Dorian's natural 6,
   * Lydian's ♯4…). Highlighted as "color tones" in the explorer.
   */
  colorTones?: number[];
  /** Per-pitch-class label overrides, taking precedence over SCALE_INTERVAL_LABELS. */
  labels?: Record<number, string>;
};

export const SCALES: Record<string, ScaleDefinition> = {
  ionian: {
    slug: "ionian",
    name: "Ionian",
    altNames: ["Major Scale"],
    intervals: [0, 2, 4, 5, 7, 9, 11],
    degrees: ["R", "2", "3", "4", "5", "6", "7"],
    colorTones: [5],
  },
  dorian: {
    slug: "dorian",
    name: "Dorian",
    altNames: [],
    intervals: [0, 2, 3, 5, 7, 9, 10],
    degrees: ["R", "2", "♭3", "4", "5", "6", "♭7"],
    colorTones: [9],
    parent: { slug: "ionian", name: "Ionian", degree: 2 },
  },
  phrygian: {
    slug: "phrygian",
    name: "Phrygian",
    altNames: [],
    intervals: [0, 1, 3, 5, 7, 8, 10],
    degrees: ["R", "♭2", "♭3", "4", "5", "♭6", "♭7"],
    colorTones: [1],
    parent: { slug: "ionian", name: "Ionian", degree: 3 },
  },
  lydian: {
    slug: "lydian",
    name: "Lydian",
    altNames: [],
    intervals: [0, 2, 4, 6, 7, 9, 11],
    degrees: ["R", "2", "3", "♯4", "5", "6", "7"],
    colorTones: [6],
    parent: { slug: "ionian", name: "Ionian", degree: 4 },
  },
  mixolydian: {
    slug: "mixolydian",
    name: "Mixolydian",
    altNames: [],
    intervals: [0, 2, 4, 5, 7, 9, 10],
    degrees: ["R", "2", "3", "4", "5", "6", "♭7"],
    colorTones: [10],
    parent: { slug: "ionian", name: "Ionian", degree: 5 },
  },
  aeolian: {
    slug: "aeolian",
    name: "Aeolian",
    altNames: ["Natural Minor"],
    intervals: [0, 2, 3, 5, 7, 8, 10],
    degrees: ["R", "2", "♭3", "4", "5", "♭6", "♭7"],
    colorTones: [8],
    parent: { slug: "ionian", name: "Ionian", degree: 6 },
  },
  locrian: {
    slug: "locrian",
    name: "Locrian",
    altNames: [],
    intervals: [0, 1, 3, 5, 6, 8, 10],
    degrees: ["R", "♭2", "♭3", "4", "♭5", "♭6", "♭7"],
    colorTones: [6],
    parent: { slug: "ionian", name: "Ionian", degree: 7 },
  },
  "melodic-minor": {
    slug: "melodic-minor",
    name: "Melodic Minor",
    altNames: [],
    intervals: [0, 2, 3, 5, 7, 9, 11],
    degrees: ["R", "2", "♭3", "4", "5", "6", "7"],
    colorTones: [11],
  },
  "dorian-b2": {
    slug: "dorian-b2",
    name: "Dorian ♭2",
    altNames: ["Phrygian ♮6"],
    intervals: [0, 1, 3, 5, 7, 9, 10],
    degrees: ["R", "♭9", "♭3", "4", "5", "6", "♭7"],
    colorTones: [1],
    parent: { slug: "melodic-minor", name: "Melodic Minor", degree: 2 },
  },
  "lydian-augmented": {
    slug: "lydian-augmented",
    name: "Lydian Augmented",
    altNames: ["Lydian ♯5"],
    intervals: [0, 2, 4, 6, 8, 9, 11],
    degrees: ["R", "2", "3", "♯4", "♯5", "6", "7"],
    colorTones: [8],
    labels: { 8: "♯5" },
    parent: { slug: "melodic-minor", name: "Melodic Minor", degree: 3 },
  },
  "lydian-b7": {
    slug: "lydian-b7",
    name: "Lydian ♭7",
    altNames: ["Lydian Dominant"],
    intervals: [0, 2, 4, 6, 7, 9, 10],
    degrees: ["R", "2", "3", "♯4", "5", "6", "♭7"],
    colorTones: [6],
    parent: { slug: "melodic-minor", name: "Melodic Minor", degree: 4 },
  },
  "mixolydian-b6": {
    slug: "mixolydian-b6",
    name: "Mixolydian ♭6",
    altNames: ["Aeolian Dominant"],
    intervals: [0, 2, 4, 5, 7, 8, 10],
    degrees: ["R", "2", "3", "4", "5", "♭6", "♭7"],
    colorTones: [8],
    parent: { slug: "melodic-minor", name: "Melodic Minor", degree: 5 },
  },
  "locrian-natural-2": {
    slug: "locrian-natural-2",
    name: "Locrian ♮2",
    altNames: ["Half-Diminished Scale"],
    intervals: [0, 2, 3, 5, 6, 8, 10],
    degrees: ["R", "2", "♭3", "4", "♭5", "♭6", "♭7"],
    colorTones: [2],
    labels: { 6: "♭5" },
    parent: { slug: "melodic-minor", name: "Melodic Minor", degree: 6 },
  },
  altered: {
    slug: "altered",
    name: "Altered",
    altNames: ["Super Locrian"],
    intervals: [0, 1, 3, 4, 6, 8, 10],
    degrees: ["R", "♭9", "♯9", "3", "♯11", "♭13", "♭7"],
    colorTones: [1, 3, 6, 8],
    labels: { 3: "♯9" },
    parent: { slug: "melodic-minor", name: "Melodic Minor", degree: 7 },
  },
  "harmonic-minor": {
    slug: "harmonic-minor",
    name: "Harmonic Minor",
    altNames: [],
    intervals: [0, 2, 3, 5, 7, 8, 11],
    degrees: ["R", "2", "♭3", "4", "5", "♭6", "7"],
    colorTones: [11],
  },
  "mixolydian-b9-b13": {
    slug: "mixolydian-b9-b13",
    name: "Mixolydian ♭9 ♭13",
    altNames: ["Phrygian Dominant"],
    intervals: [0, 1, 4, 5, 7, 8, 10],
    degrees: ["R", "♭9", "3", "4", "5", "♭13", "♭7"],
    colorTones: [1],
    parent: { slug: "harmonic-minor", name: "Harmonic Minor", degree: 5 },
  },
  "bebop-dominant": {
    slug: "bebop-dominant",
    name: "Bebop Dominant",
    altNames: [],
    intervals: [0, 2, 4, 5, 7, 9, 10, 11],
    degrees: ["R", "2", "3", "4", "5", "6", "♭7", "7"],
    passingTones: [11],
    colorTones: [10],
  },
  "bebop-major": {
    slug: "bebop-major",
    name: "Bebop Major",
    altNames: [],
    intervals: [0, 2, 4, 5, 7, 8, 9, 11],
    degrees: ["R", "2", "3", "4", "5", "♯5", "6", "7"],
    passingTones: [8],
    colorTones: [5],
    labels: { 8: "♯5" },
  },
  "bebop-dorian": {
    slug: "bebop-dorian",
    name: "Bebop Dorian",
    altNames: ["Bebop Minor"],
    intervals: [0, 2, 3, 5, 7, 9, 10, 11],
    degrees: ["R", "2", "♭3", "4", "5", "6", "♭7", "7"],
    passingTones: [11],
    colorTones: [9],
  },
  "bebop-melodic-minor": {
    slug: "bebop-melodic-minor",
    name: "Bebop Melodic Minor",
    altNames: [],
    intervals: [0, 2, 3, 5, 7, 8, 9, 11],
    degrees: ["R", "2", "♭3", "4", "5", "♯5", "6", "7"],
    passingTones: [8],
    colorTones: [11],
    labels: { 8: "♯5" },
  },
  diminished: {
    slug: "diminished",
    name: "Diminished (Half-Whole)",
    altNames: ["Dominant Diminished"],
    // Half step, whole step, repeating: R ♭9 ♯9 3 ♯11 5 13 ♭7 over a V7♭9.
    intervals: [0, 1, 3, 4, 6, 7, 9, 10],
    degrees: ["R", "♭9", "♯9", "3", "♯11", "5", "13", "♭7"],
    colorTones: [1, 3, 6],
    labels: { 3: "♯9" },
  },
  "whole-tone": {
    slug: "whole-tone",
    name: "Whole Tone",
    altNames: [],
    // Six whole steps: R 9 3 ♯11 ♭13 ♭7 over a 7♯5 / 7♭13.
    intervals: [0, 2, 4, 6, 8, 10],
    degrees: ["R", "9", "3", "♯11", "♯5", "♭7"],
    colorTones: [6, 8],
    labels: { 8: "♯5" },
  },
  "major-pentatonic": {
    slug: "major-pentatonic",
    name: "Major Pentatonic",
    altNames: [],
    intervals: [0, 2, 4, 7, 9],
    degrees: ["R", "2", "3", "5", "6"],
  },
  "minor-pentatonic": {
    slug: "minor-pentatonic",
    name: "Minor Pentatonic",
    altNames: [],
    intervals: [0, 3, 5, 7, 10],
    degrees: ["R", "♭3", "4", "5", "♭7"],
  },
  blues: {
    slug: "blues",
    name: "Blues Scale",
    altNames: [],
    intervals: [0, 3, 5, 6, 7, 10],
    degrees: ["R", "♭3", "4", "♭5", "5", "♭7"],
    // The ♭5 "blue note" is a chromatic passing tone between 4 and 5: it sits
    // outside the pentatonic box frame, but is highlighted as the color tone.
    passingTones: [6],
    colorTones: [6],
    labels: { 6: "♭5" },
  },
};

/**
 * Localized display names, keyed by scale slug. `ScaleDefinition.name` stays
 * the English name (and slugs stay the lookup keys MDX passes in); UI code
 * should render `scaleName(slug, locale)` instead.
 */
const SCALE_NAMES = defineMessages<Record<string, string>>({
  en: {
    ionian: "Ionian",
    dorian: "Dorian",
    phrygian: "Phrygian",
    lydian: "Lydian",
    mixolydian: "Mixolydian",
    aeolian: "Aeolian",
    locrian: "Locrian",
    "melodic-minor": "Melodic Minor",
    "dorian-b2": "Dorian ♭2",
    "lydian-augmented": "Lydian Augmented",
    "lydian-b7": "Lydian ♭7",
    "mixolydian-b6": "Mixolydian ♭6",
    "locrian-natural-2": "Locrian ♮2",
    altered: "Altered",
    "harmonic-minor": "Harmonic Minor",
    "mixolydian-b9-b13": "Mixolydian ♭9 ♭13",
    "bebop-dominant": "Bebop Dominant",
    "bebop-major": "Bebop Major",
    "bebop-dorian": "Bebop Dorian",
    "bebop-melodic-minor": "Bebop Melodic Minor",
    "major-pentatonic": "Major Pentatonic",
    "minor-pentatonic": "Minor Pentatonic",
    blues: "Blues Scale",
    diminished: "Diminished (Half-Whole)",
    "whole-tone": "Whole Tone",
  },
  pt: {
    ionian: "Jônio",
    dorian: "Dórico",
    phrygian: "Frígio",
    lydian: "Lídio",
    mixolydian: "Mixolídio",
    aeolian: "Eólio",
    locrian: "Lócrio",
    "melodic-minor": "Menor Melódica",
    "dorian-b2": "Dórico ♭2",
    "lydian-augmented": "Lídio Aumentado",
    "lydian-b7": "Lídio ♭7",
    "mixolydian-b6": "Mixolídio ♭6",
    "locrian-natural-2": "Lócrio ♮2",
    altered: "Alterada",
    "harmonic-minor": "Menor Harmônica",
    "mixolydian-b9-b13": "Mixolídio ♭9 ♭13",
    "bebop-dominant": "Bebop Dominante",
    "bebop-major": "Bebop Maior",
    "bebop-dorian": "Bebop Dórico",
    "bebop-melodic-minor": "Bebop Menor Melódica",
    "major-pentatonic": "Pentatônica Maior",
    "minor-pentatonic": "Pentatônica Menor",
    blues: "Escala Blues",
    diminished: "Diminuta (Semitom-Tom)",
    "whole-tone": "Tons Inteiros",
  },
  es: {
    ionian: "Jónico",
    dorian: "Dórico",
    phrygian: "Frigio",
    lydian: "Lidio",
    mixolydian: "Mixolidio",
    aeolian: "Eólico",
    locrian: "Locrio",
    "melodic-minor": "Menor Melódica",
    "dorian-b2": "Dórico ♭2",
    "lydian-augmented": "Lidio Aumentado",
    "lydian-b7": "Lidio ♭7",
    "mixolydian-b6": "Mixolidio ♭6",
    "locrian-natural-2": "Locrio ♮2",
    altered: "Alterada",
    "harmonic-minor": "Menor Armónica",
    "mixolydian-b9-b13": "Mixolidio ♭9 ♭13",
    "bebop-dominant": "Bebop Dominante",
    "bebop-major": "Bebop Mayor",
    "bebop-dorian": "Bebop Dórico",
    "bebop-melodic-minor": "Bebop Menor Melódica",
    "major-pentatonic": "Pentatónica Mayor",
    "minor-pentatonic": "Pentatónica Menor",
    blues: "Escala Blues",
    diminished: "Disminuida (Semitono-Tono)",
    "whole-tone": "Tonos Enteros",
  },
});

/** Localized alternate names, keyed by scale slug (mirrors `altNames`). */
const SCALE_ALT_NAMES = defineMessages<Record<string, string[]>>({
  en: {
    ionian: ["Major Scale"],
    aeolian: ["Natural Minor"],
    "lydian-b7": ["Lydian Dominant"],
    "dorian-b2": ["Phrygian ♮6"],
    "lydian-augmented": ["Lydian ♯5"],
    "mixolydian-b6": ["Aeolian Dominant"],
    "locrian-natural-2": ["Half-Diminished Scale"],
    altered: ["Super Locrian"],
    "mixolydian-b9-b13": ["Phrygian Dominant"],
    "bebop-dorian": ["Bebop Minor"],
    diminished: ["Dominant Diminished"],
  },
  pt: {
    ionian: ["Escala Maior"],
    aeolian: ["Menor Natural"],
    "lydian-b7": ["Lídio Dominante"],
    "dorian-b2": ["Frígio ♮6"],
    "lydian-augmented": ["Lídio ♯5"],
    "mixolydian-b6": ["Eólio Dominante"],
    "locrian-natural-2": ["Escala Meio-Diminuta"],
    altered: ["Superlócria"],
    "mixolydian-b9-b13": ["Frígio Dominante"],
    "bebop-dorian": ["Bebop Menor"],
    diminished: ["Diminuta Dominante"],
  },
  es: {
    ionian: ["Escala Mayor"],
    aeolian: ["Menor Natural"],
    "lydian-b7": ["Lidio Dominante"],
    "dorian-b2": ["Frigio ♮6"],
    "lydian-augmented": ["Lidio ♯5"],
    "mixolydian-b6": ["Eólico Dominante"],
    "locrian-natural-2": ["Escala Semidisminuida"],
    altered: ["Superlocria"],
    "mixolydian-b9-b13": ["Frigio Dominante"],
    "bebop-dorian": ["Bebop Menor"],
    diminished: ["Disminuida Dominante"],
  },
});

/** The scale's display name in `locale`, falling back to the English name. */
export function scaleName(slug: string, locale: Locale): string {
  return SCALE_NAMES[locale][slug] ?? SCALES[slug]?.name ?? slug;
}

/** The scale's alternate names in `locale`, falling back to English. */
export function scaleAltNames(slug: string, locale: Locale): string[] {
  return SCALE_ALT_NAMES[locale][slug] ?? SCALES[slug]?.altNames ?? [];
}

export const SCALE_INTERVAL_LABELS: Record<number, string> = {
  0: "R",
  1: "♭9",
  2: "9",
  3: "♭3",
  4: "3",
  5: "11",
  6: "♯11",
  7: "5",
  8: "♭13",
  9: "13",
  10: "♭7",
  11: "7",
};

export type ScaleMarker = {
  string: number;
  fret: number;
  intervalPc: number;
};

function intervalFromRoot(midi: number, rootPc: number): number {
  return ((midi - rootPc) % 12 + 12) % 12;
}

export function getFullNeckMarkers(
  scale: ScaleDefinition,
  root: number,
  frets: number,
  startFret: number = 0,
): ScaleMarker[] {
  const pcSet = new Set(scale.intervals.map((i) => (root + i) % 12));
  const markers: ScaleMarker[] = [];
  for (let si = 0; si < 6; si++) {
    const openMidi = STRING_MIDI[si];
    const displayString = 6 - si;
    for (let fret = Math.max(1, startFret + 1); fret <= startFret + frets; fret++) {
      const midi = openMidi + fret;
      if (pcSet.has(midi % 12)) {
        markers.push({
          string: displayString,
          fret,
          intervalPc: intervalFromRoot(midi, root),
        });
      }
    }
  }
  return markers;
}

export type Finger = 1 | 2 | 3 | 4;

export type NPS3Position = {
  index: number;
  markers: (ScaleMarker & { finger: Finger })[];
  minFret: number;
  maxFret: number;
  /** Fret of finger 1 in its natural (unstretched) place. */
  handFret: number;
};

export type CAGEDScalePosition = {
  name: string;
  markers: ScaleMarker[];
  minFret: number;
  maxFret: number;
};

/** The five CAGED shapes for `root`, each with the fret its hand frame centers on, low to high. */
function cagedShapeCenters(root: number): { name: string; center: number }[] {
  const rootFret = (si: number) =>
    ((root - (STRING_MIDI[si] % 12)) % 12 + 12) % 12;

  const r6 = rootFret(0) || 12;
  const r5 = rootFret(1) || 12;
  const r4 = rootFret(2) || 12;

  const shapeDefs: { name: string; center: number }[] = [
    { name: "C", center: r5 - 1 },
    { name: "A", center: r5 + 2 },
    { name: "G", center: r6 - 1 },
    { name: "E", center: r6 + 2 },
    { name: "D", center: r4 + 1 },
  ];

  for (const s of shapeDefs) {
    if (s.center < 2) s.center += 12;
  }

  return shapeDefs.sort((a, b) => a.center - b.center);
}

/** Scale tones that count toward a fingering frame (passing tones excluded). */
export function coreIntervals(scale: ScaleDefinition): number[] {
  const passing = new Set(scale.passingTones ?? []);
  return scale.intervals.filter((i) => !passing.has(i));
}

/** Pentatonic-based scales (five core tones) are played in two-note-per-string boxes. */
export function usesPentatonicBoxes(scale: ScaleDefinition): boolean {
  return coreIntervals(scale).length === 5;
}

/** 3NPS positions only exist for seven-tone scales (passing tones aside). */
export function has3NPSPositions(scale: ScaleDefinition): boolean {
  return coreIntervals(scale).length === 7;
}

/**
 * The five pentatonic boxes: two notes on every string, one box starting on
 * each core tone on the low E string. The boxes tile the neck the same way
 * the CAGED shapes do, so each takes the name of the shape it lines up with.
 *
 * Passing tones (the blues scale's ♭5) are added inside a box where they fall
 * between two of its notes in pitch, on the string that keeps them within the
 * box's frets — they never count toward the two notes per string.
 */
export function getPentatonicBoxes(
  scale: ScaleDefinition,
  root: number,
): CAGEDScalePosition[] {
  const core = coreIntervals(scale);
  const corePcs = new Set(core.map((i) => (root + i) % 12));
  const passingPcs = new Set((scale.passingTones ?? []).map((i) => (root + i) % 12));
  const lowE = STRING_MIDI[0];
  const nextCore = (midi: number) => {
    let m = midi + 1;
    while (!corePcs.has(m % 12)) m++;
    return m;
  };

  type Note = { si: number; fret: number; midi: number };

  const boxes = core.map((iv) => {
    let startFret = ((root + iv - lowE) % 12 + 12) % 12 || 12;
    const build = (fret: number): Note[] => {
      const notes: Note[] = [];
      let midi = lowE + fret;
      for (let si = 0; si < 6; si++) {
        for (let k = 0; k < 2; k++) {
          notes.push({ si, fret: midi - STRING_MIDI[si], midi });
          midi = nextCore(midi);
        }
      }
      return notes;
    };
    let notes = build(startFret);
    // A box low on the neck can reach behind the nut; play it an octave up.
    if (notes.some((n) => n.fret < 1)) {
      startFret += 12;
      notes = build(startFret);
    }

    const minFret = Math.min(...notes.map((n) => n.fret));
    const maxFret = Math.max(...notes.map((n) => n.fret));
    const lo = (si: number) => notes[si * 2].midi;
    const hi = (si: number) => notes[si * 2 + 1].midi;

    const extras: Note[] = [];
    for (let midi = lo(0) + 1; midi < hi(5); midi++) {
      if (!passingPcs.has(midi % 12)) continue;
      // Strings whose stretch of the box the note falls in, in pitch order:
      // between this string's first note and the next string's first note.
      const options: Note[] = [];
      for (let si = 0; si < 6; si++) {
        const upper = si < 5 ? lo(si + 1) : hi(si);
        const fromBelow = si > 0 && midi > hi(si - 1) && midi < lo(si);
        if ((midi > lo(si) && midi < upper) || fromBelow) {
          const fret = midi - STRING_MIDI[si];
          if (fret >= 1) options.push({ si, fret, midi });
        }
      }
      const outside = (n: Note) =>
        n.fret < minFret ? minFret - n.fret : n.fret > maxFret ? n.fret - maxFret : 0;
      options.sort((a, b) => outside(a) - outside(b) || a.si - b.si);
      if (options[0]) extras.push(options[0]);
    }

    const all = [...notes, ...extras];
    const frets = all.map((n) => n.fret);
    return {
      markers: all.map(
        (n): ScaleMarker => ({
          string: 6 - n.si,
          fret: n.fret,
          intervalPc: intervalFromRoot(n.midi, root),
        }),
      ),
      minFret: Math.min(...frets),
      maxFret: Math.max(...frets),
    };
  });

  boxes.sort((a, b) => a.minFret - b.minFret);

  // Name the boxes after the CAGED shapes: both run around the neck in the
  // same cyclic order, so pick the rotation that lines their centers up best.
  const shapes = cagedShapeCenters(root);
  const center = (b: { minFret: number; maxFret: number }) => (b.minFret + b.maxFret) / 2;
  const fretDistance = (a: number, b: number) => {
    const d = Math.abs(a - b) % 12;
    return Math.min(d, 12 - d);
  };
  let bestRotation = 0;
  let bestCost = Infinity;
  for (let r = 0; r < shapes.length; r++) {
    const cost = boxes.reduce(
      (sum, b, i) => sum + fretDistance(center(b), shapes[(i + r) % shapes.length].center),
      0,
    );
    if (cost < bestCost) {
      bestCost = cost;
      bestRotation = r;
    }
  }

  return boxes.map((b, i) => ({
    name: shapes[(i + bestRotation) % shapes.length].name,
    ...b,
  }));
}

/**
 * Eight-tone symmetric scales (the diminished) in each CAGED hand position:
 * the scale is walked note by note from the low E up, each string taking the
 * next scale tones that sit within a five-fret window around the shape's
 * center, so the shape never skips a scale tone.
 */
function walkedShapes(scale: ScaleDefinition, root: number): CAGEDScalePosition[] {
  const pcSet = new Set(scale.intervals.map((i) => (root + i) % 12));
  return cagedShapeCenters(root).map((def) => {
    const low = Math.max(1, def.center - 2);
    const high = low + 4;
    const markers: ScaleMarker[] = [];
    let last = -Infinity;
    for (let si = 0; si < 6; si++) {
      for (let fret = low; fret <= high; fret++) {
        const midi = STRING_MIDI[si] + fret;
        if (midi <= last || !pcSet.has(midi % 12)) continue;
        // Past the middle of the window, a pitch the next string can also
        // reach goes there instead, keeping the hand in place.
        const playedHere = markers.some((m) => m.string === 6 - si);
        const nextStringReaches = si < 5 && midi - STRING_MIDI[si + 1] >= low;
        if (playedHere && nextStringReaches && fret > low + 2) break;
        markers.push({ string: 6 - si, fret, intervalPc: intervalFromRoot(midi, root) });
        last = midi;
      }
    }
    const frets = markers.map((m) => m.fret);
    return { name: def.name, markers, minFret: Math.min(...frets), maxFret: Math.max(...frets) };
  });
}

export function getCAGEDScalePositions(
  scale: ScaleDefinition,
  root: number,
): CAGEDScalePosition[] {
  if (scale.intervals.length >= 8 && !scale.passingTones?.length) return walkedShapes(scale, root);
  const pcSet = new Set(scale.intervals.map((i) => (root + i) % 12));
  const shapeDefs = cagedShapeCenters(root);

  return shapeDefs.map((def): CAGEDScalePosition => {
    const baseLow = def.center - 1;
    const baseHigh = def.center + 2;
    const stretchLow = baseLow - 2;
    const stretchHigh = baseHigh + 2;

    type Candidate = { string: number; fret: number; midi: number };
    const candidates: Candidate[] = [];

    for (let si = 0; si < 6; si++) {
      const openMidi = STRING_MIDI[si];
      const displayString = 6 - si;
      for (let fret = Math.max(1, stretchLow); fret <= stretchHigh; fret++) {
        const midi = openMidi + fret;
        if (pcSet.has(midi % 12)) {
          candidates.push({ string: displayString, fret, midi });
        }
      }
    }

    const byMidi = new Map<number, Candidate[]>();
    for (const c of candidates) {
      const arr = byMidi.get(c.midi) ?? [];
      arr.push(c);
      byMidi.set(c.midi, arr);
    }

    const kept = new Set<Candidate>();
    for (const dupes of byMidi.values()) {
      if (dupes.length === 1) {
        kept.add(dupes[0]);
        continue;
      }
      dupes.sort((a, b) => b.string - a.string);
      kept.add(dupes[0]);
    }

    const dedupedByString = new Map<number, Candidate[]>();
    for (const c of candidates) {
      if (!kept.has(c)) continue;
      const arr = dedupedByString.get(c.string) ?? [];
      arr.push(c);
      dedupedByString.set(c.string, arr);
    }

    const perString = 3;
    const markers: ScaleMarker[] = [];
    for (const [, notes] of dedupedByString) {
      if (notes.length > perString) {
        notes.sort((a, b) => a.fret - b.fret);
        let bestStart = 0;
        let bestSpan = Infinity;
        for (let i = 0; i <= notes.length - perString; i++) {
          const span = notes[i + perString - 1].fret - notes[i].fret;
          if (span < bestSpan || (span === bestSpan && notes[i].fret >= baseLow)) {
            bestSpan = span;
            bestStart = i;
          }
        }
        const trimmed = notes.slice(bestStart, bestStart + perString);
        for (const c of trimmed) {
          markers.push({
            string: c.string,
            fret: c.fret,
            intervalPc: intervalFromRoot(c.midi, root),
          });
        }
      } else {
        for (const c of notes) {
          markers.push({
            string: c.string,
            fret: c.fret,
            intervalPc: intervalFromRoot(c.midi, root),
          });
        }
      }
    }

    const frets = markers.map((m) => m.fret);
    return {
      name: def.name,
      markers,
      minFret: frets.length ? Math.min(...frets) : baseLow,
      maxFret: frets.length ? Math.max(...frets) : baseHigh,
    };
  });
}

/**
 * 3NPS fingerings built on a fixed hand frame. Fingers 2 and 3 always sit on
 * `handFret + 1` and `handFret + 2` — adjacent frets, never spread, nothing
 * played between them. Only the outer fingers stretch: finger 1 plays
 * `handFret` or one fret back, finger 4 plays `handFret + 3` or one fret up.
 * Each finger plays at most one note per string, so the hand never shifts
 * inside a position.
 *
 * Strings aim for three notes; where the frame can't fit a third the string
 * takes two (or four), keeping the scale continuous from the low E to the
 * high E without repeating a pitch. Among valid fingerings the one with the
 * fewest stretches wins.
 *
 * There is one position per scale degree (7 in total), each starting on that
 * degree on the low E string, numbered left to right from the nut. Passing
 * tones (bebop scales) don't start a position but are played wherever the
 * frame reaches them.
 */
export function get3NPSPositions(
  scale: ScaleDefinition,
  root: number,
): NPS3Position[] {
  const passing = new Set(scale.passingTones ?? []);
  const core = scale.intervals.filter((i) => !passing.has(i));
  const corePcs = new Set(core.map((i) => (root + i) % 12));
  const passingPcs = new Set([...passing].map((i) => (root + i) % 12));
  const nextScaleMidi = (midi: number) => {
    let m = midi + 1;
    while (!corePcs.has(m % 12)) m++;
    return m;
  };

  const fingerFor = (fret: number, hand: number): Finger =>
    fret <= hand ? 1 : fret === hand + 1 ? 2 : fret === hand + 2 ? 3 : 4;

  type StringPlan = { frets: number[]; cost: number };

  // Cheapest fingering from string `si` upward, given the pitch it starts on
  // and whether the string below already had finger 4 stretched.
  const solve = (
    hand: number,
    si: number,
    startMidi: number,
    open4 = false,
  ): StringPlan[] | null => {
    if (si === 6) return [];
    const open = STRING_MIDI[si];
    const lowest = Math.max(1, hand - 1);
    if (startMidi - open < lowest || startMidi - open > hand + 4) return null;
    // Finger 1 only ever moves outward: if its natural fret holds a scale
    // note, the string must start there rather than leave that note to the
    // string below and pull finger 1 in.
    const finger1Skipped =
      startMidi - open > hand && corePcs.has((open + hand) % 12);

    let best: StringPlan[] | null = null;
    let bestCost = Infinity;
    const frets: number[] = [];
    const used = new Set<Finger>();
    for (let midi = startMidi; midi - open <= hand + 4; midi = nextScaleMidi(midi)) {
      const fret = midi - open;
      const finger = fingerFor(fret, hand);
      if (used.has(finger)) break;
      used.add(finger);
      frets.push(fret);

      // Keeping finger 4 stretched from the string below is the cheapest
      // reach; opening it fresh on a single string costs more than handing
      // the note to the next string.
      const stretches = frets.reduce(
        (sum, f) => sum + (f === hand - 1 ? 3 : f === hand + 4 ? (open4 ? 2 : 5) : 0),
        0,
      );
      // The G→B major third makes the B string the natural home for a
      // two-note string, worth a stretch elsewhere to keep the others at three.
      // A two-note string that skips a finger (2 and 4, say) leaves the hand
      // hanging; better to give that string's note to a neighbour.
      const skipsFinger =
        frets.length === 2 &&
        fingerFor(frets[1], hand) - fingerFor(frets[0], hand) > 1;
      const cost =
        Math.abs(frets.length - 3) * (si === 4 ? 4 : 8) +
        stretches +
        (skipsFinger ? 2.5 : 0) +
        (finger1Skipped ? 20 : 0);
      const rest = solve(hand, si + 1, nextScaleMidi(midi), fret === hand + 4);
      if (!rest) continue;
      const total = rest.reduce((sum, r) => sum + r.cost, cost);
      if (total < bestCost) {
        bestCost = total;
        best = [{ frets: [...frets], cost }, ...rest];
      }
    }
    return best;
  };

  const positions: NPS3Position[] = [];
  for (const interval of core) {
    const targetPc = (root + interval) % 12;
    const lowestFret = ((targetPc - STRING_MIDI[0]) % 12 + 12) % 12 || 12;

    // The first note is finger 1, either in place or stretched back. Near the
    // nut the frame may not fit, so fall back to the octave above.
    let best: { hand: number; plan: StringPlan[]; cost: number } | null = null;
    for (const firstFret of [lowestFret, lowestFret + 12]) {
      for (const hand of [firstFret, firstFret + 1]) {
        const plan = solve(hand, 0, STRING_MIDI[0] + firstFret);
        if (!plan) continue;
        const cost = plan.reduce((sum, r) => sum + r.cost, 0);
        if (!best || cost < best.cost) best = { hand, plan, cost };
      }
      if (best) break;
    }
    if (!best) continue;

    const { hand, plan } = best;
    const strings = plan.map((s) => [...s.frets]);

    // Slot each passing tone onto a string where the frame reaches it with a
    // free finger, without breaking the ascending order across strings.
    const lowMidi = STRING_MIDI[0] + strings[0][0];
    const highMidi = STRING_MIDI[5] + strings[5][strings[5].length - 1];
    for (let midi = lowMidi + 1; midi < highMidi; midi++) {
      if (!passingPcs.has(midi % 12)) continue;
      for (let si = 0; si < 6; si++) {
        const fret = midi - STRING_MIDI[si];
        if (fret < Math.max(1, hand - 1) || fret > hand + 4) continue;
        const below = si > 0 ? STRING_MIDI[si - 1] + strings[si - 1].at(-1)! : -Infinity;
        const above = si < 5 ? STRING_MIDI[si + 1] + strings[si + 1][0] : Infinity;
        if (midi <= below || midi >= above) continue;
        const finger = fingerFor(fret, hand);
        if (strings[si].some((f) => fingerFor(f, hand) === finger)) continue;
        strings[si] = [...strings[si], fret].sort((a, b) => a - b);
        break;
      }
    }

    const markers = strings.flatMap((frets, si) =>
      frets.map((fret) => ({
        string: 6 - si,
        fret,
        intervalPc: intervalFromRoot(STRING_MIDI[si] + fret, root),
        finger: fingerFor(fret, hand),
      })),
    );
    const frets = markers.map((m) => m.fret);
    positions.push({
      index: positions.length + 1,
      markers,
      minFret: Math.min(...frets),
      maxFret: Math.max(...frets),
      handFret: hand,
    });
  }

  // Number positions left to right along the neck, not by scale degree.
  return positions
    .sort((a, b) => a.handFret - b.handFret)
    .map((p, i) => ({ ...p, index: i + 1 }));
}
