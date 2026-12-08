"use client";

import { useEffect, useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, keyName, type DegreeSpeller } from "@/lib/music";
import {
  ARPEGGIO_FORMULAS,
  ARPEGGIO_SUFFIXES,
  ARPEGGIO_INTERVAL_LABELS,
  arpeggioSpeller,
  getFullNeckArpeggio,
  getCagedShapes,
  type ArpeggioQuality,
  type ArpeggioMarker,
} from "@/lib/arpeggios";
import { degreeMarkerStyle, roleForDegree } from "@/lib/degree-roles";
import { Fretboard } from "./fretboard";
import { PianoKeyboard, octaveSpan } from "./piano-keyboard";
import { useInstrument } from "@/lib/use-instrument";
import {
  ControlBar,
  NoteGrid,
  SegmentedControl,
  ToggleSwitch,
} from "./control-group";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";

const messages = defineMessages({
  en: {
    root: "Root",
    quality: "Quality",
    view: "View",
    fullNeck: "Full neck",
    intervals: "Intervals",
    notes: "Notes",
    major: "Major",
    minor: "Minor",
    dim: "Dim",
    aug: "Aug",
    captionFull: (chord: string) => `${chord} arpeggio — full neck`,
    captionKeys: (chord: string) => `${chord} arpeggio — two octaves`,
    captionShape: (shape: string) => `${shape} shape`,
  },
  pt: {
    root: "Fundamental",
    quality: "Qualidade",
    view: "Visualização",
    fullNeck: "Braço inteiro",
    intervals: "Intervalos",
    notes: "Notas",
    major: "Maior",
    minor: "Menor",
    dim: "Dim",
    aug: "Aum",
    captionFull: (chord: string) => `Arpejo de ${chord} — braço inteiro`,
    captionKeys: (chord: string) => `Arpejo de ${chord} — duas oitavas`,
    captionShape: (shape: string) => `Forma de ${shape}`,
  },
  es: {
    root: "Fundamental",
    quality: "Calidad",
    view: "Vista",
    fullNeck: "Mástil completo",
    intervals: "Intervalos",
    notes: "Notas",
    major: "Mayor",
    minor: "Menor",
    dim: "Dism",
    aug: "Aum",
    captionFull: (chord: string) => `Arpegio de ${chord} — mástil completo`,
    captionKeys: (chord: string) => `Arpegio de ${chord} — dos octavas`,
    captionShape: (shape: string) => `Forma de ${shape}`,
  },
});

type ArpeggioExplorerProps = {
  mode: "triads" | "tetrads";
};

const TRIAD_QUALITIES = ["major", "minor", "dim", "aug"] as const;

const TETRAD_OPTIONS: { label: string; value: ArpeggioQuality }[] = [
  { label: "Maj7", value: "maj7" },
  { label: "m7", value: "m7" },
  { label: "Dom7", value: "7" },
  { label: "m7♭5", value: "m7b5" },
  { label: "°7", value: "dim7" },
];

type ViewMode = "full" | "caged";

function buildFretboardMarkers(
  markers: ArpeggioMarker[],
  speller: DegreeSpeller,
  showNotes: boolean,
) {
  return markers.map((m) => {
    const degree = ARPEGGIO_INTERVAL_LABELS[m.intervalPc] ?? String(m.intervalPc);
    return {
      string: m.string,
      fret: m.fret,
      label: showNotes ? speller.spell(m.intervalPc) : degree,
      ...degreeMarkerStyle(roleForDegree(degree)),
    };
  });
}

export function ArpeggioExplorer({ mode }: ArpeggioExplorerProps) {
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [root, setRootLocal] = useState(0);
  const [quality, setQuality] = useState<ArpeggioQuality>(
    mode === "triads" ? "major" : "maj7",
  );
  const [view, setView] = useState<ViewMode>("full");
  const [showNotes, setShowNotes] = useState(false);
  const t = useMessages(messages);
  const [instrument] = useInstrument();
  const piano = instrument === "piano";

  const setRoot = (n: number) => {
    setRootLocal(n);
    setPracticeNote(n);
  };

  useEffect(() => {
    if (practiceNote !== null) setRootLocal(practiceNote);
  }, [practiceNote]);

  const qualityOptions =
    mode === "triads"
      ? TRIAD_QUALITIES.map((q) => ({ label: t[q], value: q as ArpeggioQuality }))
      : TETRAD_OPTIONS;

  const speller = arpeggioSpeller(root, quality, keyName(root));
  const rootName = speller.root;
  const suffix = ARPEGGIO_SUFFIXES[quality];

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
          label={t.quality}
          options={qualityOptions}
          value={quality}
          onChange={(v) => setQuality(v as ArpeggioQuality)}
        />

        {!piano && (
        <SegmentedControl
          label={t.view}
          options={[
            { label: t.fullNeck, value: "full" as ViewMode },
            { label: "CAGED", value: "caged" as ViewMode },
          ]}
          value={view}
          onChange={setView}
        />
        )}

        <ToggleSwitch
          labelOff={t.intervals}
          labelOn={t.notes}
          value={showNotes}
          onChange={setShowNotes}
        />
      </ControlBar>

      {piano ? (
        <figure className="my-6">
          <PianoKeyboard
            markers={octaveSpan(root, ARPEGGIO_FORMULAS[quality]).map(({ midi, intervalPc }) => {
              const degree = ARPEGGIO_INTERVAL_LABELS[intervalPc] ?? String(intervalPc);
              return {
                midi,
                label: showNotes ? speller.spell(intervalPc) : degree,
                ...degreeMarkerStyle(roleForDegree(degree)),
              };
            })}
            label={t.captionKeys(`${rootName}${suffix}`)}
          />
          <figcaption className="mt-2 text-center text-sm text-muted-foreground">
            {t.captionKeys(`${rootName}${suffix}`)}
          </figcaption>
        </figure>
      ) : view === "full" ? (
        <Fretboard
          frets={15}
          startFret={0}
          markers={buildFretboardMarkers(
            getFullNeckArpeggio(quality, root, 15, 0),
            speller,
            showNotes,
          )}
          caption={t.captionFull(`${rootName}${suffix}`)}
          fill
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {getCagedShapes(quality, root).map((shape) => {
            const spanFrets = shape.maxFret - shape.minFret + 3;
            const displayStart = Math.max(0, shape.minFret - 2);
            return (
              <div key={shape.name}>
                <Fretboard
                  frets={Math.max(5, spanFrets)}
                  startFret={displayStart}
                  markers={buildFretboardMarkers(
                    shape.markers,
                    speller,
                    showNotes,
                  )}
                  caption={t.captionShape(shape.name)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
