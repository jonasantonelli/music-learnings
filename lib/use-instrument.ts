"use client";

import { useStoredState } from "@/lib/use-stored-state";
import { STRING_MIDI } from "@/lib/music";

export type Instrument = "guitar" | "piano";

export const INSTRUMENTS: readonly Instrument[] = ["guitar", "piano"];

/**
 * The instrument every diagram is drawn for. Shared site-wide and remembered
 * across visits; guitar until the reader picks otherwise.
 */
export function useInstrument(): [Instrument, (next: Instrument) => void] {
  return useStoredState<Instrument>("instrument", "guitar");
}

/**
 * Sounding pitch (MIDI) of a fretboard spot in standard tuning.
 * `string` counts like the Fretboard markers: 1 = high e … 6 = low E.
 */
export function stringFretToMidi(string: number, fret: number): number {
  return STRING_MIDI[STRING_MIDI.length - string] + fret;
}
