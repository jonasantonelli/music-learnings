"use client";

import { useInstrument } from "@/lib/use-instrument";
import { useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, degreeSpeller, keyName } from "@/lib/music";
import {
  DORIAN,
  DORIAN_LABELS,
  THREE_NOTE_SETS,
  quartalVoicings,
  type QuartalType,
  type ThreeNoteSet,
} from "@/lib/quartal";
import { roleForDegree } from "@/lib/degree-roles";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { VoicingDiagram } from "./voicing-diagram";
import { ControlBar, NoteGrid, SegmentedControl, ToggleSwitch } from "./control-group";

const messages = defineMessages({
  en: {
    root: "Dorian root",
    type: "Voicing",
    three: "3 notes",
    soWhat: "So What",
    strings: "Strings",
    intervals: "Intervals",
    notes: "Notes",
    through: (key: string) => `Through ${key} Dorian`,
    on: (note: string) => `on ${note}`,
  },
  pt: {
    root: "Fundamental do Dórico",
    type: "Voicing",
    three: "3 notas",
    soWhat: "So What",
    strings: "Cordas",
    intervals: "Intervalos",
    notes: "Notas",
    through: (key: string) => `Pela escala de ${key} Dórico`,
    on: (note: string) => `sobre ${note}`,
  },
  es: {
    root: "Fundamental del Dórico",
    type: "Voicing",
    three: "3 notas",
    soWhat: "So What",
    strings: "Cuerdas",
    intervals: "Intervalos",
    notes: "Notas",
    through: (key: string) => `Por la escala de ${key} Dórico`,
    on: (note: string) => `sobre ${note}`,
  },
});

const SET_LABELS: Record<ThreeNoteSet, string> = { 1: "5-4-3", 2: "4-3-2", 3: "3-2-1" };

/** Quartal voicings moved through a Dorian scale (So What chords or 3-note 4ths). */
export function QuartalExplorer({ type: initialType = "so-what" }: { type?: QuartalType }) {
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [localRoot, setLocalRoot] = useState(2);
  const root = practiceNote ?? localRoot;
  const [type, setType] = useState<QuartalType>(initialType);
  const [storedSet, setSet] = useState<ThreeNoteSet>(2);
  // String choices are guitar-only; the piano keeps the default register.
  const [instrument] = useInstrument();
  const piano = instrument === "piano";
  const set = piano ? 2 : storedSet;
  const [showNotes, setShowNotes] = useState(false);
  const t = useMessages(messages);

  const setRoot = (n: number) => {
    setLocalRoot(n);
    setPracticeNote(n);
  };

  // Spell from the Dorian degrees so the key keeps its letters.
  const speller = degreeSpeller(
    root,
    { 0: "R", 2: "2", 3: "♭3", 5: "4", 7: "5", 9: "6", 10: "♭7" },
    keyName(root),
  );
  const voicings = quartalVoicings(root, type, set);

  return (
    <div className="my-8">
      <ControlBar>
        <NoteGrid
          label={t.root}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={root}
          onChange={setRoot}
        />
        <SegmentedControl
          label={t.type}
          options={[
            { label: t.soWhat, value: "so-what" as const },
            { label: t.three, value: "three" as const },
          ]}
          value={type}
          onChange={setType}
          size="sm"
        />
        {!piano && type === "three" && (
          <SegmentedControl
            label={t.strings}
            options={THREE_NOTE_SETS.map((s) => ({ label: SET_LABELS[s], value: s }))}
            value={set}
            onChange={setSet}
            size="sm"
          />
        )}
        <ToggleSwitch labelOff={t.intervals} labelOn={t.notes} value={showNotes} onChange={setShowNotes} />
      </ControlBar>

      <p className="mb-4 text-center text-sm font-medium">
        <NoteText text={t.through(speller.root)} />
      </p>

      <div className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-4">
        {voicings.map((v) => {
          const bottom = speller.spell(DORIAN[v.step]);
          return (
            <VoicingDiagram
              key={v.step}
              name={t.on(bottom)}
              frets={v.frets}
              labels={v.intervals.map((iv) =>
                iv === null ? null : showNotes ? speller.spell(iv) : DORIAN_LABELS[iv],
              )}
              roles={v.intervals.map((iv) => (iv === null ? null : roleForDegree(DORIAN_LABELS[iv])))}
            />
          );
        })}
      </div>
    </div>
  );
}
