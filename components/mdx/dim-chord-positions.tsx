"use client";

import { useInstrument } from "@/lib/use-instrument";
import { useEffect, useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, dominantFlat9Speller, keyName } from "@/lib/music";
import { roleForDegree, type DegreeRole } from "@/lib/degree-roles";
import { VoicingDiagram } from "./voicing-diagram";
import { ControlBar, NoteGrid, SegmentedControl } from "./control-group";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";

const messages = defineMessages({
  en: {
    v7Root: "V7 Root",
    strings: "Strings",
    bass: (note: string) => `bass: ${note}`,
  },
  pt: {
    v7Root: "Fundamental do V7",
    strings: "Cordas",
    bass: (note: string) => `baixo: ${note}`,
  },
  es: {
    v7Root: "Fundamental del V7",
    strings: "Cuerdas",
    bass: (note: string) => `bajo: ${note}`,
  },
});

const V7_INTERVAL_LABEL: Record<number, string> = {
  1: "♭9",
  4: "3",
  7: "5",
  10: "♭7",
};

// Open string pitch classes, indexed [low E, A, D, G, B, e]
const OPEN_PC = [4, 9, 2, 7, 11, 4];

type StringSetKey = "1-2-3-4" | "2-3-4-5";

const STRING_SET_OPTIONS: { label: string; value: StringSetKey }[] = [
  { label: "1-2-3-4", value: "1-2-3-4" },
  { label: "2-3-4-5", value: "2-3-4-5" },
];

type Shape = {
  // String indices in OPEN_PC, low-to-high. First entry is the bass string.
  strings: number[];
  // Fret offsets from the base fret on the bass string.
  offsets: number[];
};

const SHAPES: Record<StringSetKey, Shape> = {
  // D-G-B-e (top 4): f, f+1, f, f+1
  "1-2-3-4": { strings: [2, 3, 4, 5], offsets: [0, 1, 0, 1] },
  // A-D-G-B: f, f+1, f-1, f+1
  "2-3-4-5": { strings: [1, 2, 3, 4], offsets: [0, 1, -1, 1] },
};

function basesForString(root: number, openPc: number): number[] {
  // Frets on the bass string that land on a dim7 chord tone (♭9, 3, 5, ♭7 of V7).
  return [1, 4, 7, 10]
    .map((interval) => ((root + interval - openPc) + 12) % 12)
    .sort((a, b) => a - b);
}

function buildVoicing(root: number, shape: Shape, base: number) {
  // If any offset would push a string below fret 0, bump the position up an octave.
  let actualBase = base;
  while (shape.offsets.some((off) => actualBase + off < 0)) {
    actualBase += 12;
  }

  const frets: (number | null)[] = [null, null, null, null, null, null];
  const labels: (string | null)[] = [null, null, null, null, null, null];
  const roles: (DegreeRole | null)[] = [null, null, null, null, null, null];

  for (let i = 0; i < shape.strings.length; i++) {
    const si = shape.strings[i];
    const fret = actualBase + shape.offsets[i];
    frets[si] = fret;
    const pc = (OPEN_PC[si] + fret) % 12;
    const interval = ((pc - root) + 12) % 12;
    labels[si] = V7_INTERVAL_LABEL[interval] ?? "";
    // The ♭9 is the °7 chord's root; the rest read as V7 chord tones.
    roles[si] = interval === 1 ? "root" : roleForDegree(labels[si]!);
  }

  const bassStringIdx = shape.strings[0];
  const bassPc = (OPEN_PC[bassStringIdx] + actualBase) % 12;

  return { frets, labels, roles, bassPc };
}

export function DimChordPositions() {
  const t = useMessages(messages);
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [root, setRootLocal] = useState(0);
  const [storedStringSet, setStringSet] = useState<StringSetKey>("1-2-3-4");
  // String choices are guitar-only; the piano keeps the default register.
  const [instrument] = useInstrument();
  const piano = instrument === "piano";
  const stringSet = piano ? "1-2-3-4" : storedStringSet;

  const setRoot = (n: number) => {
    setRootLocal(n);
    setPracticeNote(n);
  };

  useEffect(() => {
    if (practiceNote !== null) setRootLocal(practiceNote);
  }, [practiceNote]);

  const shape = SHAPES[stringSet];
  const bassStringIdx = shape.strings[0];
  const bases = basesForString(root, OPEN_PC[bassStringIdx]);

  const speller = dominantFlat9Speller(root, keyName(root));
  const dimRootName = speller.spell(1);

  return (
    <div className="my-8">
      <ControlBar>
        <NoteGrid
          label={t.v7Root}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={root}
          onChange={setRoot}
        />
        {!piano && (
        <SegmentedControl
          label={t.strings}
          options={STRING_SET_OPTIONS}
          value={stringSet}
          onChange={setStringSet}
          size="sm"
        />
        )}
      </ControlBar>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 justify-items-center">
        {bases.map((base, i) => {
          const v = buildVoicing(root, shape, base);
          const bassName = speller.spell((v.bassPc - root + 12) % 12);
          return (
            <VoicingDiagram
              key={i}
              name={`${dimRootName}°7`}
              subtitle={t.bass(bassName)}
              frets={v.frets}
              labels={v.labels}
              roles={v.roles}
            />
          );
        })}
      </div>
    </div>
  );
}
