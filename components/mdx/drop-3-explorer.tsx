"use client";

import { useInstrument } from "@/lib/use-instrument";
import { useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import {
  DROP3_STRING_SETS,
  KEY_OPTIONS,
  QUALITY_LABELS,
  chordSpeller,
  computeDrop3Voicing,
  keyName,
  type ChordQuality,
} from "@/lib/music";
import { roleForDegree } from "@/lib/degree-roles";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { VoicingDiagram } from "./voicing-diagram";
import { drop2Messages } from "./drop-2-shared";
import { ChipGroup, ControlBar, NoteGrid, StringSetControl, ToggleSwitch } from "./control-group";

const messages = defineMessages({
  en: { chord: "Chord" },
  pt: { chord: "Acorde" },
  es: { chord: "Acorde" },
});

/** The seventh-chord qualities drop 3 is mostly used for. */
const QUALITIES: ChordQuality[] = ["maj7", "m7", "7", "m7b5", "dim7"];

/**
 * Drop 3 voicings (lesson: Drop 3): the four inversions of a seventh chord on
 * the 6-4-3-2 or 5-3-2-1 strings, with the bass a string below the rest.
 */
export function Drop3Explorer() {
  const s = useMessages(drop2Messages);
  const t = useMessages(messages);
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [localRoot, setLocalRoot] = useState(0);
  const root = practiceNote ?? localRoot;
  const [quality, setQuality] = useState<ChordQuality>("maj7");
  const [storedSet, setSet] = useState(0);
  // String choices are guitar-only; the piano keeps the default register.
  const [instrument] = useInstrument();
  const piano = instrument === "piano";
  const set = piano ? 0 : storedSet;
  const [showNotes, setShowNotes] = useState(false);

  const setRoot = (n: number) => {
    setLocalRoot(n);
    setPracticeNote(n);
  };

  const speller = chordSpeller(root, quality, keyName(root));
  const chordName = speller.root + QUALITY_LABELS[quality];
  const strings = DROP3_STRING_SETS[set].indices;

  return (
    <div className="my-8">
      <ControlBar>
        <NoteGrid
          label={s.root}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={root}
          onChange={setRoot}
        />
        <ChipGroup
          label={t.chord}
          options={QUALITIES.map((q) => ({ label: QUALITY_LABELS[q], value: q }))}
          value={quality}
          onChange={setQuality}
        />
        {!piano && (
        <StringSetControl
          label={s.strings}
          options={DROP3_STRING_SETS.map((ss, i) => ({ label: ss.label, value: i }))}
          value={set}
          onChange={setSet}
        />
        )}
        <ToggleSwitch labelOff={s.intervals} labelOn={s.notes} value={showNotes} onChange={setShowNotes} />
      </ControlBar>

      <div className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((inv) => {
          const v = computeDrop3Voicing(root, quality, inv, set);
          const labels: (string | null)[] = [null, null, null, null, null, null];
          const roles: (ReturnType<typeof roleForDegree> | null)[] = [null, null, null, null, null, null];
          v.labels.forEach((label, i) => {
            labels[strings[i]] = showNotes ? speller.spell(v.intervals[i]) : label;
            roles[strings[i]] = roleForDegree(label);
          });
          return (
            <VoicingDiagram
              key={inv}
              name={chordName}
              subtitle={s.inversionNames[inv]}
              frets={v.frets}
              labels={labels}
              roles={roles}
            />
          );
        })}
      </div>
    </div>
  );
}
