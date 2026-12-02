import { STRING_MIDI } from "./music";
import { shellTwoFiveOne, type ShellRootString } from "./shell-voicings";
import type { CompHit, PlaySequence } from "./licks/player";

/**
 * Comping rhythms, one bar each (4/4), as attacks in beats from the bar's
 * start. A negative beat anticipates the bar (played in the previous one).
 */
export type CompPattern = "four" | "charleston" | "anticipation" | "bossa";
export const COMP_PATTERNS: CompPattern[] = ["four", "charleston", "anticipation", "bossa"];

export const COMP_RHYTHMS: Record<CompPattern, { chord: CompHit[]; bass: CompHit[] }> = {
  // Freddie Green: four short, even strums.
  four: {
    chord: [0, 1, 2, 3].map((beat) => ({ beat, beats: 0.6 })),
    bass: [{ beat: 0, beats: 1.9 }, { beat: 2, beats: 1.9 }],
  },
  // Beat 1 and the "and" of 2.
  charleston: {
    chord: [{ beat: 0, beats: 1.2 }, { beat: 1.5, beats: 1.6 }],
    bass: [{ beat: 0, beats: 1.9 }],
  },
  // The chord arrives on the "and" of 4 of the bar before, held over the
  // bar line, then a short hit on beat 3.
  anticipation: {
    chord: [{ beat: -0.5, beats: 2 }, { beat: 2, beats: 0.6 }],
    bass: [{ beat: 0, beats: 1.9 }],
  },
  // 3+3+2 over a bass on beats 1 and 3.
  bossa: {
    chord: [{ beat: 0, beats: 1.2 }, { beat: 1.5, beats: 1.2 }, { beat: 3, beats: 0.8 }],
    bass: [{ beat: 0, beats: 1.8 }, { beat: 2, beats: 1.8 }],
  },
};

/** Eighth-note grid of a pattern (8 slots per bar; anticipations land in slot 7 of the bar before). */
export function patternGrid(pattern: CompPattern): boolean[] {
  const slots = Array<boolean>(8).fill(false);
  for (const h of COMP_RHYTHMS[pattern].chord) {
    const slot = Math.round((((h.beat % 4) + 4) % 4) * 2);
    slots[slot] = true;
  }
  return slots;
}

export type CompChord = { name: string; degree: number; quality: string };

/**
 * A ii–V–I–I in `keyPc`, one chord per bar, voiced as shells (ii on the 5th
 * string) and comped with `pattern`. Voicings are sounding MIDI.
 */
export function compingSequence(
  keyPc: number,
  pattern: CompPattern,
  iiString: ShellRootString = 1,
): PlaySequence {
  const shells = shellTwoFiveOne(keyPc, iiString);
  const bars = [...shells, shells[2]];
  const rhythm = COMP_RHYTHMS[pattern];
  const beats = bars.length * 4;
  return {
    notes: [],
    beats,
    chords: bars.map((c, i) => {
      // The progression loops: the first bar's anticipation is played at the
      // end of the last bar instead of before the start.
      const chordHits =
        i === 0
          ? rhythm.chord.map((h) => (h.beat < 0 ? { ...h, beat: h.beat + beats } : h))
          : rhythm.chord;
      const voicing = c.voicing.frets
        .map((f, si) => (f === null ? null : STRING_MIDI[si] + f))
        .filter((m): m is number => m !== null);
      const rootPc = (keyPc + c.degree) % 12;
      // Root in the bass register, E2–D♯3.
      const bass = 40 + ((rootPc - 4 + 12) % 12);
      return { start: i * 4, beats: 4, voicing, bass, rhythm: { chord: chordHits, bass: rhythm.bass } };
    }),
  };
}
