"use client";

import { useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, degreeSpeller, keyName, noteName } from "@/lib/music";
import { INTERVALS, NATURAL_PCS, intervalShape, notesOnNeck } from "@/lib/intervals";
import { rootStringLabel } from "@/lib/tetrad-chords";
import { degreeMarkerStyle } from "@/lib/degree-roles";
import { defineMessages } from "@/lib/i18n";
import { useLocale, useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { Fretboard } from "./fretboard";
import { PianoKeyboard, type PianoMarker } from "./piano-keyboard";
import { useInstrument } from "@/lib/use-instrument";
import { ControlBar, NoteGrid, SegmentedControl, ToggleSwitch } from "./control-group";

const messages = defineMessages({
  en: {
    mode: "Mode",
    notesMode: "Notes",
    intervalsMode: "Intervals",
    show: "Show",
    naturals: "Natural notes",
    oneNote: "One note",
    note: "Note",
    root: "Root",
    interval: "Interval",
    rootString: "Root string",
    degrees: "Degrees",
    noteNames: "Notes",
    captionNaturals: "Natural notes, frets 1–12",
    captionNote: (n: string) => `Every ${n}, frets 1–12`,
    captionInterval: (iv: string, root: string, s: string) => `${iv} above ${root}, root on the ${s} string`,
    captionNaturalsKeys: "Natural notes: the white keys",
    captionNoteKeys: (n: string) => `Every ${n}, two octaves`,
    captionIntervalKeys: (iv: string, root: string) => `${iv} above ${root}`,
    intervalNames: [
      "", "Minor 2nd", "Major 2nd", "Minor 3rd", "Major 3rd", "Perfect 4th", "Tritone",
      "Perfect 5th", "Minor 6th", "Major 6th", "Minor 7th", "Major 7th", "Octave",
    ],
  },
  pt: {
    mode: "Modo",
    notesMode: "Notas",
    intervalsMode: "Intervalos",
    show: "Mostrar",
    naturals: "Notas naturais",
    oneNote: "Uma nota",
    note: "Nota",
    root: "Fundamental",
    interval: "Intervalo",
    rootString: "Corda da fundamental",
    degrees: "Graus",
    noteNames: "Notas",
    captionNaturals: "Notas naturais, casas 1–12",
    captionNote: (n: string) => `Todos os ${n}, casas 1–12`,
    captionInterval: (iv: string, root: string, s: string) => `${iv} acima de ${root}, fundamental na ${s} corda`,
    captionNaturalsKeys: "Notas naturais: as teclas brancas",
    captionNoteKeys: (n: string) => `Todos os ${n}, duas oitavas`,
    captionIntervalKeys: (iv: string, root: string) => `${iv} acima de ${root}`,
    intervalNames: [
      "", "2ª menor", "2ª maior", "3ª menor", "3ª maior", "4ª justa", "Trítono",
      "5ª justa", "6ª menor", "6ª maior", "7ª menor", "7ª maior", "Oitava",
    ],
  },
  es: {
    mode: "Modo",
    notesMode: "Notas",
    intervalsMode: "Intervalos",
    show: "Mostrar",
    naturals: "Notas naturales",
    oneNote: "Una nota",
    note: "Nota",
    root: "Fundamental",
    interval: "Intervalo",
    rootString: "Cuerda de la fundamental",
    degrees: "Grados",
    noteNames: "Notas",
    captionNaturals: "Notas naturales, trastes 1–12",
    captionNote: (n: string) => `Todos los ${n}, trastes 1–12`,
    captionInterval: (iv: string, root: string, s: string) => `${iv} sobre ${root}, fundamental en la ${s} cuerda`,
    captionNaturalsKeys: "Notas naturales: las teclas blancas",
    captionNoteKeys: (n: string) => `Todos los ${n}, dos octavas`,
    captionIntervalKeys: (iv: string, root: string) => `${iv} sobre ${root}`,
    intervalNames: [
      "", "2.ª menor", "2.ª mayor", "3.ª menor", "3.ª mayor", "4.ª justa", "Tritono",
      "5.ª justa", "6.ª menor", "6.ª mayor", "7.ª menor", "7.ª mayor", "Octava",
    ],
  },
});

type Mode = "notes" | "intervals";
type NotesView = "naturals" | "one";

const ROOT_STRINGS = [0, 1, 2, 3];

export function IntervalExplorer({ defaultMode = "notes" }: { defaultMode?: Mode }) {
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [localRoot, setLocalRoot] = useState(0);
  const root = practiceNote ?? localRoot;
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [notesView, setNotesView] = useState<NotesView>("naturals");
  const [semitones, setSemitones] = useState(4);
  const [rootString, setRootString] = useState(1);
  const [showNotes, setShowNotes] = useState(false);
  const locale = useLocale();
  const t = useMessages(messages);
  const [instrument] = useInstrument();
  const piano = instrument === "piano";
  let pianoMarkers: PianoMarker[] = [];
  let pianoCaption = "";

  const setRoot = (n: number) => {
    setLocalRoot(n);
    setPracticeNote(n);
  };
  const noteOptions = KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }));

  let markers: Parameters<typeof Fretboard>[0]["markers"] = [];
  let caption: string;
  let startFret = 0;
  let frets = 12;

  if (mode === "notes") {
    if (notesView === "naturals") {
      markers = notesOnNeck(NATURAL_PCS).map((n) => ({
        string: n.string,
        fret: n.fret,
        label: noteName(n.midi % 12),
        ...degreeMarkerStyle(n.midi % 12 === 0 ? "root" : "tone"),
      }));
      caption = t.captionNaturals;
      pianoCaption = t.captionNaturalsKeys;
      pianoMarkers = [48, 60].flatMap((c) =>
        NATURAL_PCS.map((pc) => ({
          midi: c + pc,
          label: noteName(pc),
          ...degreeMarkerStyle(pc === 0 ? "root" : "tone"),
        })),
      );
    } else {
      const name = keyName(root);
      markers = notesOnNeck([root]).map((n) => ({
        string: n.string,
        fret: n.fret,
        label: name,
        ...degreeMarkerStyle("root"),
      }));
      caption = t.captionNote(name);
      pianoCaption = t.captionNoteKeys(name);
      pianoMarkers = [48, 60].map((c) => ({
        midi: c + root,
        label: name,
        ...degreeMarkerStyle("root"),
      }));
    }
  } else {
    const iv = INTERVALS.find((i) => i.semitones === semitones) ?? INTERVALS[3];
    const shape = intervalShape(root, iv.semitones, rootString);
    // Spell the interval note from its degree (C to E♭ is a ♭3, not D♯).
    const speller = degreeSpeller(root, { 0: "R", [iv.semitones % 12]: iv.label === "8" ? "R" : iv.label }, keyName(root));
    markers = [
      {
        string: shape.root.string,
        fret: shape.root.fret,
        label: showNotes ? speller.root : "R",
        ...degreeMarkerStyle("root"),
      },
      ...shape.targets.map((n) => ({
        string: n.string,
        fret: n.fret,
        label: showNotes ? speller.spell(iv.semitones % 12) : iv.label,
        ...degreeMarkerStyle("color"),
      })),
    ];
    startFret = shape.minFret - 1;
    frets = shape.maxFret - startFret;
    pianoCaption = t.captionIntervalKeys(t.intervalNames[iv.semitones] ?? iv.label, speller.root);
    pianoMarkers = [
      { midi: 48 + root, label: showNotes ? speller.root : "R", ...degreeMarkerStyle("root") },
      {
        midi: 48 + root + iv.semitones,
        label: showNotes ? speller.spell(iv.semitones % 12) : iv.label,
        ...degreeMarkerStyle("color"),
      },
    ];
    caption = t.captionInterval(
      t.intervalNames[iv.semitones] ?? iv.label,
      speller.root,
      rootStringLabel(rootString, locale),
    );
  }

  return (
    <div className="my-8">
      <ControlBar>
        <SegmentedControl
          label={t.mode}
          options={[
            { label: t.notesMode, value: "notes" as const },
            { label: t.intervalsMode, value: "intervals" as const },
          ]}
          value={mode}
          onChange={setMode}
          size="sm"
        />
        {mode === "notes" ? (
          <>
            <SegmentedControl
              label={t.show}
              options={[
                { label: t.naturals, value: "naturals" as const },
                { label: t.oneNote, value: "one" as const },
              ]}
              value={notesView}
              onChange={setNotesView}
              size="sm"
            />
            {notesView === "one" && (
              <NoteGrid label={t.note} options={noteOptions} value={root} onChange={setRoot} />
            )}
          </>
        ) : (
          <>
            <NoteGrid label={t.root} options={noteOptions} value={root} onChange={setRoot} />
            <SegmentedControl
              label={t.interval}
              options={INTERVALS.map((i) => ({ label: i.label, value: i.semitones }))}
              value={semitones}
              onChange={setSemitones}
              size="sm"
            />
            {!piano && (
              <SegmentedControl
                label={t.rootString}
                options={ROOT_STRINGS.map((s) => ({ label: rootStringLabel(s, locale), value: s }))}
                value={rootString}
                onChange={setRootString}
                size="sm"
              />
            )}
            <ToggleSwitch labelOff={t.degrees} labelOn={t.noteNames} value={showNotes} onChange={setShowNotes} />
          </>
        )}
      </ControlBar>

      {piano ? (
        <figure className="my-6">
          <PianoKeyboard
            markers={pianoMarkers}
            range={mode === "notes" ? { low: 48, high: 71 } : undefined}
            label={pianoCaption}
          />
          <figcaption className="mt-2 text-center text-sm text-muted-foreground">
            <NoteText text={pianoCaption} />
          </figcaption>
        </figure>
      ) : (
        <Fretboard
          frets={frets}
          startFret={startFret}
          markers={markers}
          caption={caption}
          fill={mode === "intervals"}
        />
      )}
    </div>
  );
}
