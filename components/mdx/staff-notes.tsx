"use client";

import { defineMessages } from "@/lib/i18n";
import { useLocale, useMessages } from "@/components/locale-provider";
import { ReadingStaff } from "./reading-staff";

type Row = { title: string; notes: string[] };
type View = "lines" | "naturals" | "accidentals";

const messages = defineMessages({
  en: {
    lines: "Lines", spaces: "Spaces", low: "Low notes", middle: "Middle notes", high: "High notes",
    sharps: "With sharps (♯), going up", flats: "With flats (♭), going down",
    names: ["C", "D", "E", "F", "G", "A", "B"],
  },
  pt: {
    lines: "Linhas", spaces: "Espaços", low: "Notas graves", middle: "Notas médias", high: "Notas agudas",
    sharps: "Com sustenidos (♯), subindo", flats: "Com bemóis (♭), descendo",
    names: ["dó", "ré", "mi", "fá", "sol", "lá", "si"],
  },
  es: {
    lines: "Líneas", spaces: "Espacios", low: "Notas graves", middle: "Notas medias", high: "Notas agudas",
    sharps: "Con sostenidos (♯), subiendo", flats: "Con bemoles (♭), bajando",
    names: ["do", "re", "mi", "fa", "sol", "la", "si"],
  },
});

const LETTERS = "CDEFGAB";

/** "F#4" → ABC "^F", "C5" → "c", "E3" → "E,". */
function abcNote(note: string): string {
  const octave = Number(note.slice(-1));
  const acc = note.includes("#") ? "^" : note.length === 3 ? "_" : "";
  return acc + (octave >= 5 ? note[0].toLowerCase() : note[0]) + (octave === 3 ? "," : "");
}

const sign = (note: string) => (note.includes("#") ? "♯" : note.length === 3 ? "♭" : "");

/** The written notes with their names under the staff, to look up before practising. */
export function StaffNotes({ view }: { view: View }) {
  const t = useMessages(messages);
  const lang = useLocale();

  const rows: Record<View, Row[]> = {
    lines: [
      { title: t.lines, notes: ["E4", "G4", "B4", "D5", "F5"] },
      { title: t.spaces, notes: ["F4", "A4", "C5", "E5"] },
    ],
    naturals: [
      { title: t.low, notes: ["E3", "F3", "G3", "A3", "B3"] },
      { title: t.middle, notes: ["C4", "D4", "E4", "F4", "G4", "A4", "B4"] },
      { title: t.high, notes: ["C5", "D5", "E5", "F5", "G5", "A5", "B5"] },
    ],
    accidentals: [
      { title: t.sharps, notes: ["C4", "C#4", "D4", "D#4", "E4", "F4", "F#4"] },
      { title: "", notes: ["G4", "G#4", "A4", "A#4", "B4", "C5"] },
      { title: t.flats, notes: ["C5", "B4", "Bb4", "A4", "Ab4", "G4", "Gb4"] },
      { title: "", notes: ["F4", "E4", "Eb4", "D4", "Db4", "C4"] },
    ],
  };

  return (
    <div className="not-prose my-6 space-y-3">
      {rows[view].map((row, i) => {
        const letters = row.notes.map((n) => n[0] + sign(n));
        // Portuguese and Spanish also get the sung names under the letters.
        const sung = row.notes.map((n) => t.names[LETTERS.indexOf(n[0])] + sign(n));
        const abc = [
          "X:1",
          "M:none",
          "L:1/1",
          "K:C",
          row.notes.map(abcNote).join(" ") + " |]",
          `w: ${letters.join(" ")}`,
          ...(lang === "en" ? [] : [`w: ${sung.join(" ")}`]),
        ].join("\n");
        return (
          <div key={i}>
            {row.title && <p className="mb-1.5 text-sm font-medium">{row.title}</p>}
            <ReadingStaff abc={abc} label={`${row.title} ${letters.join(", ")}`.trim()} />
          </div>
        );
      })}
    </div>
  );
}
