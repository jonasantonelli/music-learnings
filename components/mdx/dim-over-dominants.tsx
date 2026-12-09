"use client";

import { useEffect, useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, dominantFlat9Speller, keyName } from "@/lib/music";
import { degreeMarkerStyle, roleForDegree } from "@/lib/degree-roles";
import { Fretboard } from "./fretboard";
import { useInstrument } from "@/lib/use-instrument";
import { ControlBar, NoteGrid } from "./control-group";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";

const messages = defineMessages({
  en: {
    v7Root: "V7 Root",
    caption: (dominant: string, dim: string) =>
      `${dominant} — ${dim} arpeggio on strings 2–3–4`,
    captionKeys: (dominant: string, dim: string) => `${dominant} — ${dim} arpeggio`,
  },
  pt: {
    v7Root: "Fundamental do V7",
    caption: (dominant: string, dim: string) =>
      `${dominant} — arpejo de ${dim} nas cordas 2–3–4`,
    captionKeys: (dominant: string, dim: string) => `${dominant} — arpejo de ${dim}`,
  },
  es: {
    v7Root: "Fundamental del V7",
    caption: (dominant: string, dim: string) =>
      `${dominant} — arpegio de ${dim} en las cuerdas 2–3–4`,
    captionKeys: (dominant: string, dim: string) => `${dominant} — arpegio de ${dim}`,
  },
});

const TARGET_INTERVALS = [1, 4, 7, 10] as const;

const INTERVAL_LABEL: Record<number, string> = {
  1: "♭9",
  4: "3",
  7: "5",
  10: "♭7",
};

// Fretboard string numbering: 1 = high e ... 6 = low E.
// Open-string pitch classes for strings 2 (B), 3 (G), 4 (D).
const STRING_OPEN_PC: Record<number, number> = {
  2: 11,
  3: 7,
  4: 2,
};

const STRING_NUMBERS = [2, 3, 4] as const;
const FRET_COUNT = 15;

type Marker = {
  string: number;
  fret: number;
  label: string;
  color?: string;
  labelColor?: string;
  stroke?: string;
};

function buildMarkers(root: number): Marker[] {
  const targets = new Set<number>(TARGET_INTERVALS);
  const markers: Marker[] = [];
  for (const stringNum of STRING_NUMBERS) {
    const openPc = STRING_OPEN_PC[stringNum];
    for (let fret = 1; fret <= FRET_COUNT; fret++) {
      const interval = ((openPc + fret - root) % 12 + 12) % 12;
      if (!targets.has(interval)) continue;
      // The ♭9 is the °7 arpeggio's root; the rest read as V7 chord tones.
      const role = interval === 1 ? "root" : roleForDegree(INTERVAL_LABEL[interval]);
      markers.push({
        string: stringNum,
        fret,
        label: INTERVAL_LABEL[interval],
        ...degreeMarkerStyle(role),
      });
    }
  }
  return markers;
}

export function DimOverDominants() {
  const t = useMessages(messages);
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [root, setRootLocal] = useState(0);

  const setRoot = (n: number) => {
    setRootLocal(n);
    setPracticeNote(n);
  };

  useEffect(() => {
    if (practiceNote !== null) setRootLocal(practiceNote);
  }, [practiceNote]);

  const speller = dominantFlat9Speller(root, keyName(root));
  const rootName = speller.root;
  const dimRootName = speller.spell(1);
  const [instrument] = useInstrument();
  const caption = (instrument === "piano" ? t.captionKeys : t.caption)(
    `${rootName}7♭9`,
    `${dimRootName}°7`,
  );

  return (
    <div className="my-8">
      <ControlBar>
        <NoteGrid
          label={t.v7Root}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={root}
          onChange={setRoot}
        />
      </ControlBar>

      <Fretboard
        frets={FRET_COUNT}
        startFret={0}
        markers={buildMarkers(root)}
        caption={caption}
        fill
      />
    </div>
  );
}
