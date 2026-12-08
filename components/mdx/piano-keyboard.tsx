"use client";

import * as React from "react";
import { NoteText } from "@/components/note-text";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { noteName, type Spelling } from "@/lib/music";
import { stringFretToMidi } from "@/lib/use-instrument";

const messages = defineMessages({
  en: { keyboard: "Piano keyboard" },
  pt: { keyboard: "Teclado do piano" },
  es: { keyboard: "Teclado del piano" },
});

export type PianoMarker = {
  /** Sounding pitch; 60 = middle C (C4). */
  midi: number;
  label?: string;
  color?: string;
  labelColor?: string;
  stroke?: string;
  /** Outline drawn just outside the dot, e.g. to mark the note being played. */
  ring?: string;
  opacity?: number;
};

/** The marker shape the guitar diagrams use (1 = high e … 6 = low E). */
export type FretMarker = Omit<PianoMarker, "midi"> & { string: number; fret: number };

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);
const isBlack = (midi: number) => BLACK_PCS.has(((midi % 12) + 12) % 12);

const WHITE_W = 30;
const WHITE_H = 112;
const BLACK_W = 19;
const BLACK_H = 70;
const MARKER_R = 11;
const LABEL_SIZE = 11;
const OCTAVE_ROW = 14; // octave names under the C keys
// Narrowest a white key may render before the board scrolls instead.
const MIN_WHITE_PX = 18;

/**
 * Keyboard span for a set of pitches: one key of context on each side,
 * starting and ending on white keys, at least `minWhite` white keys wide.
 */
export function keyboardRange(
  pitches: readonly number[],
  minWhite = 10,
): { low: number; high: number } {
  if (!pitches.length) return { low: 48, high: 71 }; // C3–B4
  let low = Math.min(...pitches) - 1;
  let high = Math.max(...pitches) + 1;
  while (isBlack(low)) low--;
  while (isBlack(high)) high++;
  // Grow both ways so the notes stay roughly centred.
  let growHigh = true;
  while (countWhite(low, high) < minWhite) {
    if (growHigh) {
      high++;
      while (isBlack(high)) high++;
    } else {
      low--;
      while (isBlack(low)) low--;
    }
    growHigh = !growHigh;
  }
  return { low, high };
}

function countWhite(low: number, high: number) {
  let n = 0;
  for (let m = low; m <= high; m++) if (!isBlack(m)) n++;
  return n;
}

/**
 * Collapses markers that land on the same key (a guitar plays one pitch in
 * several places): the highlighted one wins, then the most opaque.
 */
function mergeByPitch(markers: readonly PianoMarker[]): Map<number, PianoMarker> {
  const byPitch = new Map<number, PianoMarker>();
  for (const m of markers) {
    const prev = byPitch.get(m.midi);
    if (
      !prev ||
      (m.ring && !prev.ring) ||
      (!!m.ring === !!prev.ring && (m.opacity ?? 1) > (prev.opacity ?? 1))
    ) {
      byPitch.set(m.midi, m);
    }
  }
  return byPitch;
}

/**
 * A scale or arpeggio laid out on the keyboard: every interval from the root
 * (starting in octave 3) across `octaves` octaves, closing on the top root.
 */
export function octaveSpan(
  rootPc: number,
  intervals: readonly number[],
  octaves = 2,
): { midi: number; intervalPc: number }[] {
  const base = 48 + rootPc;
  const out: { midi: number; intervalPc: number }[] = [];
  for (let o = 0; o < octaves; o++) {
    for (const iv of intervals) out.push({ midi: base + o * 12 + iv, intervalPc: iv % 12 });
  }
  out.push({ midi: base + octaves * 12, intervalPc: 0 });
  return out;
}

/** Converts guitar fretboard markers to keyboard markers at sounding pitch. */
export function fretMarkersToPiano(markers: readonly FretMarker[]): PianoMarker[] {
  return markers.map(({ string, fret, ...rest }) => ({
    ...rest,
    midi: stringFretToMidi(string, fret),
  }));
}

type PianoKeyboardProps = {
  markers?: readonly PianoMarker[];
  /** Fixed span; defaults to the markers' span. */
  range?: { low: number; high: number };
  /** Minimum white keys when the span comes from the markers. */
  minWhite?: number;
  label?: string;
  /** Makes each key a toggle button. */
  onKeyClick?: (midi: number) => void;
  /** Spelling for key names in accessible labels. */
  spelling?: Spelling;
  /** Name every C with its octave (C4 = middle C). */
  octaveLabels?: boolean;
};

export function PianoKeyboard({
  markers = [],
  range,
  minWhite,
  label,
  onKeyClick,
  spelling = "flat",
  octaveLabels = true,
}: PianoKeyboardProps) {
  const t = useMessages(messages);
  const byPitch = mergeByPitch(markers);
  const { low, high } = range ?? keyboardRange([...byPitch.keys()], minWhite);

  // Each white key's left edge; a black key straddles the edge to its right.
  const whiteX = new Map<number, number>();
  let whiteCount = 0;
  for (let m = low; m <= high; m++) {
    if (!isBlack(m)) whiteX.set(m, whiteCount++ * WHITE_W);
  }
  const keyX = (midi: number) =>
    isBlack(midi) ? (whiteX.get(midi - 1) ?? -WHITE_W) + WHITE_W - BLACK_W / 2 : whiteX.get(midi)!;

  const pitches = Array.from({ length: high - low + 1 }, (_, i) => low + i);
  const whites = pitches.filter((m) => !isBlack(m));
  const blacks = pitches.filter((m) => isBlack(m) && whiteX.has(m - 1));

  const pad = 1; // room for the outer key strokes
  const width = whiteCount * WHITE_W + pad * 2;
  const height = WHITE_H + pad * 2 + (octaveLabels ? OCTAVE_ROW : 0);

  const keyName = (midi: number) => `${noteName(midi % 12, spelling)}${Math.floor(midi / 12) - 1}`;

  const interactive = (midi: number) =>
    onKeyClick
      ? {
          role: "button",
          tabIndex: 0,
          "aria-label": keyName(midi),
          "aria-pressed": byPitch.has(midi),
          className: "piano-key cursor-pointer outline-none",
          onClick: () => onKeyClick(midi),
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onKeyClick(midi);
            }
          },
        }
      : {};

  const renderMarker = (midi: number) => {
    const m = byPitch.get(midi);
    if (!m) return null;
    const black = isBlack(midi);
    const cx = keyX(midi) + (black ? BLACK_W : WHITE_W) / 2;
    const cy = (black ? BLACK_H : WHITE_H) - MARKER_R - 6;
    const size = m.label && m.label.length > 2 ? LABEL_SIZE - 2 : LABEL_SIZE;
    return (
      <g key={`m-${midi}`} opacity={m.opacity} pointerEvents="none">
        {m.ring && (
          <circle cx={cx} cy={cy} r={MARKER_R + 3.5} fill="none" stroke={m.ring} strokeWidth={3} />
        )}
        <circle
          cx={cx}
          cy={cy}
          r={MARKER_R}
          fill={m.color ?? "var(--accent-9)"}
          stroke={m.stroke ?? (black ? "var(--piano-white)" : undefined)}
          strokeWidth={m.stroke || black ? 1.5 : undefined}
        />
        {m.label && (
          <text
            x={cx}
            y={cy + size * 0.35}
            textAnchor="middle"
            fontSize={size}
            fontWeight={600}
            fontFamily="var(--app-mono), ui-monospace, monospace"
            fill={m.labelColor ?? "var(--accent-contrast)"}
          >
            <NoteText svg text={m.label} />
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="overflow-x-auto">
      <svg
        role={onKeyClick ? "group" : "img"}
        aria-label={label ?? t.keyboard}
        viewBox={`${-pad} ${-pad} ${width} ${height}`}
        className="mx-auto block h-auto w-full text-foreground"
        style={{ maxWidth: width, minWidth: whiteCount * MIN_WHITE_PX }}
      >
        {whites.map((midi) => (
          <g key={`w-${midi}`} {...interactive(midi)}>
            <rect
              x={keyX(midi)}
              y={0}
              width={WHITE_W}
              height={WHITE_H}
              rx={3}
              fill="var(--piano-white)"
              stroke="var(--piano-edge)"
              strokeWidth={1}
              className="piano-key-surface"
            />
          </g>
        ))}
        {whites.map(renderMarker)}
        {blacks.map((midi) => (
          <g key={`b-${midi}`} {...interactive(midi)}>
            <rect
              x={keyX(midi)}
              y={0}
              width={BLACK_W}
              height={BLACK_H}
              rx={2.5}
              fill="var(--piano-black)"
              stroke="var(--piano-black)"
              strokeWidth={1}
              className="piano-key-surface"
            />
          </g>
        ))}
        {blacks.map(renderMarker)}
        {octaveLabels &&
          whites
            .filter((midi) => midi % 12 === 0)
            .map((midi) => (
              <text
                key={`o-${midi}`}
                x={keyX(midi) + WHITE_W / 2}
                y={WHITE_H + OCTAVE_ROW - 2}
                textAnchor="middle"
                fontSize={10}
                fill="currentColor"
                opacity={midi === 60 ? 0.85 : 0.5}
                fontWeight={midi === 60 ? 600 : undefined}
              >
                {keyName(midi)}
              </text>
            ))}
      </svg>
    </div>
  );
}

/**
 * A chord voicing (one fret per string, low E → high e, null/"x" = muted)
 * drawn on a short keyboard, for the spots that show chord grids on guitar.
 */
export function PianoVoicing({
  name,
  subtitle,
  frets,
  labels,
  colors,
  ariaLabel,
}: {
  name?: React.ReactNode;
  subtitle?: React.ReactNode;
  frets: readonly (number | "x" | null)[];
  labels?: readonly (string | null | undefined)[];
  colors?: readonly ({ color: string; labelColor: string; stroke?: string } | null | undefined)[];
  ariaLabel?: string;
}) {
  const markers: PianoMarker[] = [];
  frets.forEach((f, i) => {
    if (typeof f !== "number") return;
    const style = colors?.[i];
    markers.push({
      // Strings run low → high here, the reverse of FretMarker numbering.
      midi: stringFretToMidi(frets.length - i, f),
      label: labels?.[i] ?? undefined,
      color: style?.color ?? "currentColor",
      labelColor: style?.labelColor ?? "var(--background)",
      stroke: style?.stroke,
    });
  });
  return (
    <figure className="mx-1 my-2 inline-flex w-[19rem] min-w-0 max-w-[calc(100%-0.5rem)] flex-col align-top">
      {name && (
        <figcaption className="text-center text-[15px] font-semibold leading-tight">{name}</figcaption>
      )}
      {subtitle && <p className="mt-0.5 text-center text-xs text-muted-foreground">{subtitle}</p>}
      <div className="mt-2">
        <PianoKeyboard markers={markers} label={ariaLabel} minWhite={9} />
      </div>
    </figure>
  );
}
