"use client";

import { useInstrument } from "@/lib/use-instrument";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, degreeSpeller, keyName, type DegreeSpeller } from "@/lib/music";
import {
  SHELL_LABELS,
  computeShellVoicing,
  shellIntervalLabel,
  type ShellQuality,
  type ShellRootString,
  type ShellVoicing,
} from "@/lib/shell-voicings";
import { rootStringLabel } from "@/lib/tetrad-chords";
import { roleForDegree } from "@/lib/degree-roles";
import { defineMessages } from "@/lib/i18n";
import { useLocale, useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { VoicingDiagram } from "./voicing-diagram";
import { ControlBar, NoteGrid, SegmentedControl, ToggleSwitch } from "./control-group";
import { FUNCTION_COLORS, FUNCTION_NAMES, functionMessages, type FunctionName } from "./chord-function";

const messages = defineMessages({
  en: {
    key: "Key",
    shellRoot: "Shell root on",
    intervals: "Intervals",
    notes: "Notes",
    triad: "Triad",
    functions: "Functions:",
    fieldOf: (key: string) => `Harmonic field of ${key} major`,
  },
  pt: {
    key: "Tom",
    shellRoot: "Shell com fundamental na",
    intervals: "Intervalos",
    notes: "Notas",
    triad: "Tríade",
    functions: "Funções:",
    fieldOf: (key: string) => `Campo harmônico de ${key} maior`,
  },
  es: {
    key: "Tonalidad",
    shellRoot: "Shell con fundamental en la",
    intervals: "Intervalos",
    notes: "Notas",
    triad: "Tríada",
    functions: "Funciones:",
    fieldOf: (key: string) => `Campo armónico de ${key} mayor`,
  },
});

type Degree = {
  interval: number;
  numeral: string;
  triad: "" | "m" | "°";
  quality: ShellQuality;
  fn: FunctionName;
};

/** The major scale's seven chords: I, iii and vi are tonic; ii and IV subdominant; V and vii° dominant. */
const MAJOR_FIELD: Degree[] = [
  { interval: 0, numeral: "I", triad: "", quality: "maj7", fn: "tonic" },
  { interval: 2, numeral: "ii", triad: "m", quality: "m7", fn: "subdominant" },
  { interval: 4, numeral: "iii", triad: "m", quality: "m7", fn: "tonic" },
  { interval: 5, numeral: "IV", triad: "", quality: "maj7", fn: "subdominant" },
  { interval: 7, numeral: "V", triad: "", quality: "7", fn: "dominant" },
  { interval: 9, numeral: "vi", triad: "m", quality: "m7", fn: "tonic" },
  { interval: 11, numeral: "vii°", triad: "°", quality: "m7b5", fn: "dominant" },
];

const SCALE_DEGREES: Record<number, string> = { 0: "R", 2: "2", 4: "3", 5: "4", 7: "5", 9: "6", 11: "7" };

function chordSpeller(rootPc: number, voicing: ShellVoicing, rootName: string): DegreeSpeller {
  const degrees: Record<number, string> = {};
  for (const iv of voicing.intervals) if (iv !== null) degrees[iv] = shellIntervalLabel(iv);
  return degreeSpeller(rootPc, degrees, rootName);
}

const ROOT_STRINGS: ShellRootString[] = [0, 1];

export function HarmonicFieldExplorer() {
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [localKey, setLocalKey] = useState(0);
  const keyPc = practiceNote ?? localKey;
  const [storedRootString, setRootString] = useState<ShellRootString>(1);
  // String choices are guitar-only; the piano keeps the default register.
  const [instrument] = useInstrument();
  const piano = instrument === "piano";
  const rootString = piano ? 1 : storedRootString;
  const [showNotes, setShowNotes] = useState(false);
  const locale = useLocale();
  const t = useMessages(messages);
  const tf = useMessages(functionMessages);

  const setKey = (n: number) => {
    setLocalKey(n);
    setPracticeNote(n);
  };

  const keySpeller = degreeSpeller(keyPc, SCALE_DEGREES, keyName(keyPc));

  return (
    <div className="my-8">
      <ControlBar>
        <NoteGrid
          label={t.key}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={keyPc}
          onChange={setKey}
        />
        {!piano && (
        <SegmentedControl
          label={t.shellRoot}
          options={ROOT_STRINGS.map((s) => ({ label: rootStringLabel(s, locale), value: s }))}
          value={rootString}
          onChange={setRootString}
          size="sm"
        />
        )}
        <ToggleSwitch labelOff={t.intervals} labelOn={t.notes} value={showNotes} onChange={setShowNotes} />
      </ControlBar>

      <p className="mb-3 text-center text-sm font-medium">
        <NoteText text={t.fieldOf(keySpeller.root)} />
      </p>

      <div className="mb-5 flex flex-wrap items-center justify-center gap-4 text-xs">
        <span className="font-medium text-muted-foreground">{t.functions}</span>
        {FUNCTION_NAMES.map((fn) => (
          <span key={fn} className="flex items-center gap-1.5">
            <span className={cn("inline-block h-3 w-3 rounded-sm border", FUNCTION_COLORS[fn])} />
            <span className="capitalize text-muted-foreground">{tf.functionNames[fn]}</span>
          </span>
        ))}
      </div>

      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {MAJOR_FIELD.map((d) => {
          const rootPc = (keyPc + d.interval) % 12;
          const rootName = keySpeller.spell(d.interval);
          const voicing = computeShellVoicing(rootPc, d.quality, rootString);
          const speller = chordSpeller(rootPc, voicing, rootName);
          const tetrad = rootName + SHELL_LABELS[d.quality];
          return (
            <li key={d.numeral} className="flex flex-col items-center rounded-card border border-border bg-card p-3">
              <div className="flex w-full items-center justify-between">
                <span className="font-display text-base font-semibold">{d.numeral}</span>
                <abbr
                  title={tf.functionNames[d.fn]}
                  className={cn("rounded-sm border px-1.5 py-0.5 text-[11px] font-medium no-underline", FUNCTION_COLORS[d.fn])}
                >
                  {tf.functionAbbr[d.fn]}
                </abbr>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.triad}: <NoteText text={rootName + d.triad} />
              </p>
              <VoicingDiagram
                name={tetrad}
                frets={voicing.frets}
                labels={voicing.intervals.map((iv) =>
                  iv === null ? null : showNotes ? speller.spell(iv) : shellIntervalLabel(iv),
                )}
                roles={voicing.intervals.map((iv) => (iv === null ? null : roleForDegree(shellIntervalLabel(iv))))}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
