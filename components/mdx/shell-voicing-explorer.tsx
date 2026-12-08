"use client";

import { useInstrument } from "@/lib/use-instrument";
import { useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, degreeSpeller, keyName, type DegreeSpeller } from "@/lib/music";
import {
  SHELL_LABELS,
  SHELL_QUALITIES,
  computeShellVoicing,
  shellIntervalLabel,
  shellTwoFiveOne,
  type ShellRootString,
  type ShellVoicing,
} from "@/lib/shell-voicings";
import { rootStringLabel } from "@/lib/tetrad-chords";
import { roleForDegree, type DegreeRole } from "@/lib/degree-roles";
import { defineMessages } from "@/lib/i18n";
import { useLocale, useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { VoicingDiagram } from "./voicing-diagram";
import { ControlBar, NoteGrid, SegmentedControl, ToggleSwitch } from "./control-group";

const messages = defineMessages({
  en: {
    mode: "Mode",
    chord: "Chord",
    progression: "ii-V-I",
    root: "Root",
    key: "Key",
    rootString: "Root string",
    iiOnString: "ii root on",
    intervals: "Intervals",
    notes: "Notes",
    guideLines: "Guide-tone lines",
    stringName: (n: number) => `String ${n}`,
    voiceName: (upper: boolean): string => (upper ? "Upper voice" : "Lower voice"),
    lineHint: "Each chord's 7th falls a step to the next chord's 3rd; its 3rd holds and becomes the next 7th.",
  },
  pt: {
    mode: "Modo",
    chord: "Acorde",
    progression: "ii-V-I",
    root: "Fundamental",
    key: "Tom",
    rootString: "Corda da fundamental",
    iiOnString: "ii com fundamental na",
    intervals: "Intervalos",
    notes: "Notas",
    guideLines: "Linhas de notas-guia",
    stringName: (n: number) => `Corda ${n}`,
    voiceName: (upper: boolean) => (upper ? "Voz superior" : "Voz inferior"),
    lineHint: "A 7ª de cada acorde desce um grau para a 3ª do próximo; a 3ª fica parada e vira a 7ª seguinte.",
  },
  es: {
    mode: "Modo",
    chord: "Acorde",
    progression: "ii-V-I",
    root: "Fundamental",
    key: "Tonalidad",
    rootString: "Cuerda de la fundamental",
    iiOnString: "ii con fundamental en la",
    intervals: "Intervalos",
    notes: "Notas",
    guideLines: "Líneas de notas guía",
    stringName: (n: number) => `Cuerda ${n}`,
    voiceName: (upper: boolean) => (upper ? "Voz superior" : "Voz inferior"),
    lineHint: "La 7.ª de cada acorde baja un grado a la 3.ª del siguiente; la 3.ª se queda y se convierte en la 7.ª siguiente.",
  },
});

type Mode = "chord" | "progression";

/** Spells a shell's notes from its own degrees, with the root pinned to `rootName`. */
function shellSpeller(rootPc: number, voicing: ShellVoicing, rootName: string): DegreeSpeller {
  const degrees: Record<number, string> = {};
  for (const iv of voicing.intervals) {
    if (iv !== null) degrees[iv] = shellIntervalLabel(iv);
  }
  return degreeSpeller(rootPc, degrees, rootName);
}

function labelsFor(voicing: ShellVoicing, speller: DegreeSpeller, showNotes: boolean): (string | null)[] {
  return voicing.intervals.map((iv) =>
    iv === null ? null : showNotes ? speller.spell(iv) : shellIntervalLabel(iv),
  );
}

function rolesFor(voicing: ShellVoicing): (DegreeRole | null)[] {
  return voicing.intervals.map((iv) => (iv === null ? null : roleForDegree(shellIntervalLabel(iv))));
}

const ROOT_STRINGS: ShellRootString[] = [0, 1];

export function ShellVoicingExplorer() {
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [localRoot, setRootLocal] = useState(0);
  // The Daily Practice note, when set, drives the root on every explorer.
  const root = practiceNote ?? localRoot;
  const [mode, setMode] = useState<Mode>("chord");
  const [storedRootString, setRootString] = useState<ShellRootString>(0);
  const [storedIiString, setIiString] = useState<ShellRootString>(1);
  // String choices are guitar-only; the piano keeps the default register.
  const [instrument] = useInstrument();
  const piano = instrument === "piano";
  const rootString = piano ? 0 : storedRootString;
  const iiString = piano ? 1 : storedIiString;
  const [showNotes, setShowNotes] = useState(false);
  const locale = useLocale();
  const t = useMessages(messages);

  const setRoot = (n: number) => {
    setRootLocal(n);
    setPracticeNote(n);
  };

  const stringOptions = ROOT_STRINGS.map((s) => ({ label: rootStringLabel(s, locale), value: s }));

  return (
    <div className="my-8">
      <ControlBar>
        <SegmentedControl
          label={t.mode}
          options={[
            { label: t.chord, value: "chord" as const },
            { label: t.progression, value: "progression" as const },
          ]}
          value={mode}
          onChange={setMode}
          size="sm"
        />
        <NoteGrid
          label={mode === "chord" ? t.root : t.key}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={root}
          onChange={setRoot}
        />
        {!piano && (
        <SegmentedControl
          label={mode === "chord" ? t.rootString : t.iiOnString}
          options={stringOptions}
          value={mode === "chord" ? rootString : iiString}
          onChange={mode === "chord" ? setRootString : setIiString}
          size="sm"
        />
        )}
        <ToggleSwitch labelOff={t.intervals} labelOn={t.notes} value={showNotes} onChange={setShowNotes} />
      </ControlBar>

      {mode === "chord" ? (
        <ChordGrid root={root} rootString={rootString} showNotes={showNotes} />
      ) : (
        <TwoFiveOne keyPc={root} iiString={iiString} showNotes={showNotes} />
      )}
    </div>
  );
}

function ChordGrid({
  root,
  rootString,
  showNotes,
}: {
  root: number;
  rootString: ShellRootString;
  showNotes: boolean;
}) {
  const rootName = keyName(root);
  return (
    <div className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-3">
      {SHELL_QUALITIES.map((quality) => {
        const voicing = computeShellVoicing(root, quality, rootString);
        const speller = shellSpeller(root, voicing, rootName);
        return (
          <VoicingDiagram
            key={quality}
            name={speller.root + SHELL_LABELS[quality]}
            frets={voicing.frets}
            labels={labelsFor(voicing, speller, showNotes)}
            roles={rolesFor(voicing)}
          />
        );
      })}
    </div>
  );
}

function TwoFiveOne({
  keyPc,
  iiString,
  showNotes,
}: {
  keyPc: number;
  iiString: ShellRootString;
  showNotes: boolean;
}) {
  const t = useMessages(messages);
  const [instrument] = useInstrument();
  const keySpeller = degreeSpeller(keyPc, { 0: "R", 2: "2", 7: "5" }, keyName(keyPc));
  const chords = shellTwoFiveOne(keyPc, iiString).map((c) => {
    const rootPc = (keyPc + c.degree) % 12;
    const speller = shellSpeller(rootPc, c.voicing, keySpeller.spell(c.degree));
    return { ...c, speller, name: speller.root + SHELL_LABELS[c.quality] };
  });

  // The 3rd and 7th sit on strings 4 and 3 (indices 2 and 3) in every shell.
  const lines = [3, 2].map((si) => ({
    stringNumber: 6 - si,
    steps: chords.map((c) => {
      const iv = c.voicing.intervals[si] as number;
      return { note: c.speller.spell(iv), degree: shellIntervalLabel(iv) };
    }),
  }));

  return (
    <div>
      <div className="grid grid-cols-3 justify-items-center gap-4">
        {chords.map((c) => (
          <VoicingDiagram
            key={c.numeral}
            name={c.name}
            subtitle={c.numeral}
            frets={c.voicing.frets}
            labels={labelsFor(c.voicing, c.speller, showNotes)}
            roles={rolesFor(c.voicing)}
          />
        ))}
      </div>

      <div className="mt-6 rounded-card border border-border bg-card p-4 text-sm">
        <p className="mb-3 font-medium">{t.guideLines}</p>
        <ul className="space-y-2">
          {lines.map((line) => (
            <li key={line.stringNumber} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="w-20 shrink-0 text-muted-foreground">{instrument === "piano" ? t.voiceName(line.stringNumber === 3) : t.stringName(line.stringNumber)}
              </span>
              {line.steps.map((s, i) => (
                <span key={i} className="flex items-baseline gap-2">
                  {i > 0 && <span aria-hidden className="text-muted-foreground">→</span>}
                  <span className="font-semibold">
                    <NoteText text={s.note} />
                  </span>
                  <span className="text-xs text-muted-foreground">({s.degree})</span>
                </span>
              ))}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">{t.lineHint}</p>
      </div>
    </div>
  );
}
