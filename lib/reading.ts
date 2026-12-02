import { STRING_MIDI } from "./music";
import { midiOf, parseLick, type ParsedLick } from "./licks/notation";

/** Exercise generators for music reading. Pure: randomness comes in as `rand` (0–1). */

type Rand = () => number;
const pick = <T,>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)];

// --- Note cards ------------------------------------------------------------

/** 1: on the staff; 2: adds the low ledger lines; 3: adds the high ones; 4: sharps and flats. */
export type NoteStage = 1 | 2 | 3 | 4;
export const NOTE_STAGES: NoteStage[] = [1, 2, 3, 4];

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];

/** Natural notes from `lo` to `hi`, as written ("E4" … "F5"). */
function naturals(lo: string, hi: string): string[] {
  const index = (n: string) => Number(n[1]) * 7 + LETTERS.indexOf(n[0]);
  const out: string[] = [];
  for (let i = index(lo); i <= index(hi); i++) out.push(LETTERS[i % 7] + Math.floor(i / 7));
  return out;
}

export function notePool(stage: NoteStage): string[] {
  if (stage === 1) return naturals("E4", "F5");
  if (stage === 2) return naturals("E3", "F5");
  if (stage === 3) return naturals("E3", "B5");
  return naturals("C4", "F5").flatMap((n) => {
    const name = [];
    // E♯, B♯, C♭ and F♭ exist but are rare: left out.
    if (!"EB".includes(n[0])) name.push(`${n[0]}#${n[1]}`);
    if (!"CF".includes(n[0])) name.push(`${n[0]}b${n[1]}`);
    return name;
  });
}

/** Times in a row each note was right (0 after a mistake). */
export type NoteScores = Record<string, number>;
export const MEMORIZED = 4;

/** Picks a note, favouring the ones missed or new; never the same one twice in a row. */
export function nextNote(pool: string[], scores: NoteScores, last: string | null, rand: Rand): string {
  const options = pool.filter((n) => n !== last);
  const weight = (n: string) => 1 + 2 * Math.max(0, MEMORIZED - (scores[n] ?? 0));
  let r = rand() * options.reduce((sum, n) => sum + weight(n), 0);
  for (const n of options) {
    r -= weight(n);
    if (r < 0) return n;
  }
  return options[options.length - 1];
}

export const grade = (score: number | undefined, right: boolean) => (right ? Math.min(MEMORIZED, (score ?? 0) + 1) : 0);

/** Letter and accidental, without octave: "F#4" → "F#". */
export const noteLetter = (note: string) => note.slice(0, -1);

/** Where a written note is played up to fret 12 (string 1 = high E). The guitar sounds an octave lower. */
export function fretSpots(note: string): { string: number; fret: number }[] {
  const midi = midiOf(parseLick(`${note}/1`).notes[0].pitch!) - 12;
  return STRING_MIDI.map((open, i) => ({ string: 6 - i, fret: midi - open }))
    .filter((s) => s.fret >= 0 && s.fret <= 12)
    .sort((a, b) => a.fret - b.fret);
}

// --- Rhythm ----------------------------------------------------------------

/** 1: quarters and halves; 2: adds eighths; 3: adds dots, off-beats and ties. */
export type RhythmStage = 1 | 2 | 3;
export const RHYTHM_STAGES: RhythmStage[] = [1, 2, 3];

// Two-beat cells: token durations ("r" = rest, "~" = tied to the next).
const CELLS: Record<RhythmStage, string[][]> = {
  1: [["4", "4"], ["2"], ["4", "r4"], ["r4", "4"]],
  2: [["8", "8", "4"], ["4", "8", "8"], ["8", "8", "8", "8"], ["r4", "8", "8"]],
  3: [["4.", "8"], ["8", "4", "8"], ["r8", "8", "4"], ["8", "4."], ["4", "r8", "8"], ["4", "4~"], ["4", "8", "8~"]],
};

/** Durations of one exercise, bar by bar. */
export function makeRhythm(stage: RhythmStage, bars: number, rand: Rand): string[][] {
  const out: string[][] = [];
  for (let b = 0; b < bars; b++) {
    const half = () => {
      // Mostly this stage's cells, with easier ones mixed in.
      const from = stage > 1 && rand() < 0.35 ? ((stage - 1) as RhythmStage) : stage;
      return pick(CELLS[from], rand);
    };
    out.push([...half(), ...half()]);
  }
  // A tie needs a note after it; a rest (or the end) drops it.
  const flat = out.flat();
  let i = 0;
  return out.map((bar) =>
    bar.map((d) => {
      const next = flat[++i];
      return d.endsWith("~") && (!next || next.startsWith("r")) ? d.slice(0, -1) : d;
    }),
  );
}

const token = (d: string, pitch: string) => (d.startsWith("r") ? `r/${d.slice(1)}` : `${pitch}/${d}`);

/** The rhythm on one pitch, ready for the staff. */
export function rhythmLick(bars: string[][]): ParsedLick {
  return parseLick(bars.map((bar) => bar.map((d) => token(d, "B4")).join(" ")).join(" | "));
}

/** Beats where a note is struck (a tied note is struck once). */
export function onsets(lick: ParsedLick): number[] {
  return lick.notes.filter((n, i) => n.pitch && !lick.notes[i - 1]?.tie).map((n) => n.start);
}

export type TapResult = { hits: boolean[]; extra: number };

/** Matches taps to the expected times (seconds): each tap counts for one note, within `tolerance`. */
export function scoreTaps(expected: number[], taps: number[], tolerance: number): TapResult {
  const left = [...taps];
  const hits = expected.map((time) => {
    let best = -1;
    left.forEach((tap, i) => {
      const d = Math.abs(tap - time);
      if (d <= tolerance && (best < 0 || d < Math.abs(left[best] - time))) best = i;
    });
    if (best < 0) return false;
    left.splice(best, 1);
    return true;
  });
  return { hits, extra: left.length };
}

// --- Melodies --------------------------------------------------------------

export type MelodyStage = 1 | 2 | 3;
export const MELODY_STAGES: MelodyStage[] = [1, 2, 3];

/** Accidentals of each key signature, by letter. */
const SIGNATURES: Record<string, Record<string, string>> = {
  C: {},
  G: { F: "#" },
  F: { B: "b" },
  D: { F: "#", C: "#" },
  Bb: { B: "b", E: "b" },
};
const STAGE_KEYS: Record<MelodyStage, string[]> = { 1: ["C"], 2: ["C", "G", "F"], 3: ["G", "F", "D", "Bb"] };
const STAGE_RANGE: Record<MelodyStage, [string, string]> = { 1: ["C4", "D5"], 2: ["B3", "G5"], 3: ["G3", "A5"] };

/** A four-bar melody to sight-read: mostly steps, small leaps, ending on the tonic. */
export function makeMelody(stage: MelodyStage, rand: Rand): { key: string; notes: string } {
  const key = pick(STAGE_KEYS[stage], rand);
  const sig = SIGNATURES[key];
  const range = naturals(...STAGE_RANGE[stage]);
  const tonics = range.map((n, i) => (n[0] === key[0] ? i : -1)).filter((i) => i >= 0);
  const spell = (i: number) => range[i][0] + (sig[range[i][0]] ?? "") + range[i][1];

  // The last bar is one long tonic, so the ear knows it's the end.
  const bars = makeRhythm(stage === 1 ? 1 : stage === 2 ? 2 : 3, 3, rand);
  let at = pick(tonics, rand);
  let first = true;
  let tied = false;
  const text = bars.map((bar, b) =>
    bar
      .map((raw, i) => {
        // No tie over the bar line into the closing note.
        const d = b === bars.length - 1 && i === bar.length - 1 ? raw.replace("~", "") : raw;
        if (d.startsWith("r")) return token(d, "");
        if (!first && !tied) {
          const size = rand() < 0.7 ? 1 : rand() < 0.75 ? 2 : stage === 1 ? 2 : 3;
          const next = at + (rand() < 0.5 ? -size : size);
          // Turn back at the edges of the range.
          at = next < 0 ? at + size : next >= range.length ? at - size : next;
        }
        first = false;
        tied = d.endsWith("~");
        return token(d, spell(at));
      })
      .join(" "),
  );
  const home = tonics.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
  return { key, notes: [...text, `${spell(home)}/1`].join(" | ") };
}
