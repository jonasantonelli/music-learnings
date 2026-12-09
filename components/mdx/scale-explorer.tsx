"use client";

import { useEffect, useState } from "react";
import { usePracticeNote } from "@/lib/use-practice-note";
import { useStoredState } from "@/lib/use-stored-state";
import { KEY_OPTIONS, degreeSpeller, keyName } from "@/lib/music";
import {
  SCALES,
  SCALE_INTERVAL_LABELS,
  get3NPSPositions,
  getCAGEDScalePositions,
  getFullNeckMarkers,
  getPentatonicBoxes,
  has3NPSPositions,
  usesPentatonicBoxes,
  scaleName,
  type ScaleMarker,
} from "@/lib/scales";
import { defineMessages } from "@/lib/i18n";
import { useLocale, useMessages } from "@/components/locale-provider";
import { Fretboard } from "./fretboard";
import { PianoKeyboard, octaveSpan } from "./piano-keyboard";
import { useInstrument } from "@/lib/use-instrument";
import {
  ControlBar,
  NoteGrid,
  SegmentedControl,
  ToggleSwitch,
} from "./control-group";

const messages = defineMessages({
  en: {
    unknownScale: "Unknown scale:",
    root: "Root",
    view: "View",
    fullNeck: "Full neck",
    shape: "Shape",
    position: "Position",
    degrees: "Degrees",
    fingers: "Fingers",
    intervals: "Intervals",
    notes: "Notes",
    captionFull: (scale: string) => `${scale} — full neck`,
    captionCaged: (scale: string, shape: string) => `${scale} — ${shape} shape (CAGED)`,
    captionPosition: (scale: string, n: number) => `${scale} — position ${n} (3NPS)`,
    captionKeys: (scale: string) => `${scale} — two octaves`,
    legendRoot: "Root",
    legendGuide: "Guide tones (3rd, 7th)",
    legendColor: "Color tone",
    legendColorWith: (degrees: string) => `Color tone (${degrees})`,
    legendTone: "Scale tone",
    legendPassing: "Passing tone",
  },
  pt: {
    unknownScale: "Escala desconhecida:",
    root: "Fundamental",
    view: "Visualização",
    fullNeck: "Braço inteiro",
    shape: "Forma",
    position: "Posição",
    degrees: "Graus",
    fingers: "Dedos",
    intervals: "Intervalos",
    notes: "Notas",
    captionFull: (scale: string) => `${scale} — braço inteiro`,
    captionCaged: (scale: string, shape: string) => `${scale} — forma de ${shape} (CAGED)`,
    captionPosition: (scale: string, n: number) => `${scale} — posição ${n} (3NPS)`,
    captionKeys: (scale: string) => `${scale} — duas oitavas`,
    legendRoot: "Fundamental",
    legendGuide: "Notas-guia (3ª, 7ª)",
    legendColor: "Nota característica",
    legendColorWith: (degrees: string) => `Nota característica (${degrees})`,
    legendTone: "Nota da escala",
    legendPassing: "Nota de passagem",
  },
  es: {
    unknownScale: "Escala desconocida:",
    root: "Fundamental",
    view: "Vista",
    fullNeck: "Mástil completo",
    shape: "Forma",
    position: "Posición",
    degrees: "Grados",
    fingers: "Dedos",
    intervals: "Intervalos",
    notes: "Notas",
    captionFull: (scale: string) => `${scale} — mástil completo`,
    captionCaged: (scale: string, shape: string) => `${scale} — forma de ${shape} (CAGED)`,
    captionPosition: (scale: string, n: number) => `${scale} — posición ${n} (3NPS)`,
    captionKeys: (scale: string) => `${scale} — dos octavas`,
    legendRoot: "Fundamental",
    legendGuide: "Notas guía (3.ª, 7.ª)",
    legendColor: "Nota característica",
    legendColorWith: (degrees: string) => `Nota característica (${degrees})`,
    legendTone: "Nota de la escala",
    legendPassing: "Nota de paso",
  },
});

type ScaleExplorerProps = {
  scale: string;
};

type ViewMode = "full" | "position" | "caged";
const VIEW_MODES: ViewMode[] = ["full", "position", "caged"];

export function ScaleExplorer({ scale: scaleSlug }: ScaleExplorerProps) {
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [root, setRootLocal] = useState(0);
  // View and label choices persist across visits and scale pages.
  const [storedView, setView] = useStoredState<ViewMode>("scale-explorer:view", "full");
  const [storedPosition, setPosition] = useStoredState("scale-explorer:position", 1);
  const [cagedIndex, setCagedIndex] = useState(0);
  const [storedShowNotes, setShowNotes] = useStoredState("scale-explorer:notes", true);
  const [storedShowFingers, setShowFingers] = useStoredState("scale-explorer:fingers", false);
  const storedViewValid = VIEW_MODES.includes(storedView) ? storedView : "full";
  const position =
    Number.isInteger(storedPosition) && storedPosition >= 1 ? storedPosition : 1;
  const showNotes = storedShowNotes !== false;
  const showFingers = storedShowFingers === true;
  const locale = useLocale();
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

  const definition = SCALES[scaleSlug];
  if (!definition) {
    return (
      <div className="my-8 rounded-card border border-border bg-card p-4 text-sm text-muted-foreground">
        {t.unknownScale} <code>{scaleSlug}</code>
      </div>
    );
  }

  // 3NPS only exists for seven-tone scales; a stored 3NPS view falls back to
  // the CAGED shapes (the pentatonic boxes) on pentatonic and blues pages.
  const with3NPS = has3NPSPositions(definition);
  const view: ViewMode =
    storedViewValid === "position" && !with3NPS ? "caged" : storedViewValid;

  const passingTones = new Set(definition.passingTones ?? []);
  const colorTones = new Set(definition.colorTones ?? []);

  // Spell notes by scale degree so altered tones keep their letter
  // (C Dorian's ♭3 is E♭, not D♯). The root keeps the picker's spelling.
  const speller = degreeSpeller(
    root,
    Object.fromEntries(
      definition.intervals.map((iv, i) => [iv, definition.degrees[i]]),
    ),
    keyName(root),
  );

  const labelFor = (marker: Pick<ScaleMarker, "intervalPc">): string => {
    if (showNotes) {
      return speller.spell(marker.intervalPc);
    }
    return (
      definition.labels?.[marker.intervalPc] ??
      SCALE_INTERVAL_LABELS[marker.intervalPc] ??
      String(marker.intervalPc)
    );
  };

  let scaleMarkers: (ScaleMarker & { finger?: number })[];
  let caption: string;
  const fullName = `${speller.root} ${scaleName(definition.slug, locale)}`;
  const shapes = usesPentatonicBoxes(definition)
    ? getPentatonicBoxes(definition, root)
    : getCAGEDScalePositions(definition, root);
  const positions = with3NPS ? get3NPSPositions(definition, root) : [];
  // The neck runs far enough for every 3NPS position and CAGED shape (they
  // can pass fret 15 near the octave), and all three views share it.
  const neckFrets = Math.max(
    15,
    ...positions.map((p) => p.maxFret),
    ...shapes.map((s) => s.maxFret),
  );
  let frets = neckFrets;

  if (view === "full") {
    scaleMarkers = getFullNeckMarkers(definition, root, neckFrets, 0);
    caption = t.captionFull(fullName);
  } else if (view === "caged") {
    const chosen = shapes[cagedIndex] ?? shapes[0];
    scaleMarkers = chosen?.markers ?? [];
    caption = t.captionCaged(fullName, chosen?.name ?? "C");
  } else {
    const safeIndex = Math.min(position, positions.length) - 1;
    const chosen = positions[safeIndex];
    scaleMarkers = chosen?.markers ?? [];
    caption = t.captionPosition(fullName, position);
  }

  // A single shape only needs the frets it spans; where the whole neck fits
  // (desktop) the Fretboard shows it instead, so the shape keeps its context.
  let startFret = 0;
  if (view !== "full" && scaleMarkers.length) {
    const fretted = scaleMarkers.map((m) => m.fret);
    const lowest = Math.min(...fretted);
    startFret = lowest <= 1 ? 0 : lowest - 1;
    frets = Math.max(...fretted) - startFret;
  }

  const roleOf = (intervalPc: number) => {
    const isRoot = intervalPc === 0;
    const isPassing = passingTones.has(intervalPc);
    const isColor = colorTones.has(intervalPc);
    // Thirds and sevenths are the guide tones that define the chord quality.
    const isGuide = [3, 4, 10, 11].includes(intervalPc);
    // A tone can be both (the blues ♭5): its color highlight wins.
    const role = isRoot
      ? "root"
      : isColor
        ? "color"
        : isPassing
          ? "passing"
          : isGuide
          ? "guide"
          : "tone";
    return {
      color: `var(--degree-${role}-bg)`,
      labelColor: `var(--degree-${role}-fg)`,
      stroke:
        role === "guide" || role === "tone" || role === "color"
          ? `var(--degree-${role}-border)`
          : undefined,
    };
  };

  const fretboardMarkers = scaleMarkers.map((m) => ({
    string: m.string,
    fret: m.fret,
    label: showFingers && m.finger ? String(m.finger) : labelFor(m),
    ...roleOf(m.intervalPc),
  }));

  // Piano: the scale over two octaves from the root, starting in octave 3.
  const pianoMarkers = octaveSpan(root, definition.intervals).map(({ midi, intervalPc }) => ({
    midi,
    label: labelFor({ intervalPc }),
    ...roleOf(intervalPc),
  }));

  return (
    <div className="my-8">
      <ControlBar>
        <NoteGrid
          label={t.root}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={root}
          onChange={setRoot}
        />

        {!piano && (
        <SegmentedControl
          label={t.view}
          options={[
            { label: t.fullNeck, value: "full" as const },
            ...(with3NPS ? [{ label: "3NPS", value: "position" as const }] : []),
            { label: "CAGED", value: "caged" as const },
          ]}
          value={view}
          onChange={setView}
          size="sm"
        />
        )}

        {!piano && view === "caged" && (
          <SegmentedControl
            label={t.shape}
            options={shapes.map((s, i) => ({
              label: s.name,
              value: i,
            }))}
            value={cagedIndex}
            onChange={setCagedIndex}
            size="sm"
          />
        )}

        {!piano && view === "position" && (
          <SegmentedControl
            label={t.position}
            options={positions.map((p) => ({
              label: String(p.index),
              value: p.index,
            }))}
            value={position}
            onChange={setPosition}
            size="sm"
          />
        )}

        {!piano && view === "position" && (
          <ToggleSwitch
            labelOff={t.degrees}
            labelOn={t.fingers}
            value={showFingers}
            onChange={setShowFingers}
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
          <PianoKeyboard markers={pianoMarkers} label={t.captionKeys(fullName)} />
          <figcaption className="mt-2 text-center text-sm text-muted-foreground">
            {t.captionKeys(fullName)}
          </figcaption>
        </figure>
      ) : (
        <Fretboard
          frets={frets}
          startFret={startFret}
          markers={fretboardMarkers}
          caption={caption}
          fill
          neckFrets={neckFrets}
        />
      )}
      <DegreeLegend
        showPassing={[...passingTones].some((pc) => !colorTones.has(pc))}
        colorLabel={
          colorTones.size > 0
            ? t.legendColorWith(
                definition.intervals
                  .map((iv, i) => (colorTones.has(iv) ? definition.degrees[i] : null))
                  .filter(Boolean)
                  .join(", "),
              )
            : undefined
        }
      />
    </div>
  );
}

function DegreeLegend({
  showPassing,
  colorLabel,
}: {
  showPassing: boolean;
  colorLabel?: string;
}) {
  const t = useMessages(messages);
  const legend = [
    { role: "root", label: t.legendRoot },
    { role: "guide", label: t.legendGuide },
    { role: "color", label: t.legendColor },
    { role: "tone", label: t.legendTone },
    { role: "passing", label: t.legendPassing },
  ] as const;
  const items = legend.filter(
    (l) =>
      (showPassing || l.role !== "passing") && (colorLabel || l.role !== "color"),
  ).map((l) => (l.role === "color" && colorLabel ? { ...l, label: colorLabel } : l));
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
      {items.map((l) => (
        <li key={l.role} className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-3 w-3 rounded-full"
            style={{
              background: `var(--degree-${l.role}-bg)`,
              boxShadow:
                l.role === "guide" || l.role === "tone" || l.role === "color"
                  ? `inset 0 0 0 1.5px var(--degree-${l.role}-border)`
                  : undefined,
            }}
          />
          {l.label}
        </li>
      ))}
    </ul>
  );
}
