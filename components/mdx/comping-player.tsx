"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Minus, Play, Plus, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePracticeNote } from "@/lib/use-practice-note";
import { KEY_OPTIONS, degreeSpeller, keyName } from "@/lib/music";
import { COMP_PATTERNS, compingSequence, patternGrid, type CompPattern } from "@/lib/comping";
import { LickPlayer, PLAY_EVENT } from "@/lib/licks/player";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { ControlBar, NoteGrid, SegmentedControl } from "./control-group";

const messages = defineMessages({
  en: {
    key: "Key",
    pattern: "Rhythm",
    names: { four: "Four to the bar", charleston: "Charleston", anticipation: "Anticipation", bossa: "Bossa" } as Record<CompPattern, string>,
    play: "Play",
    stop: "Stop",
    loading: "Loading…",
    tempo: "Tempo",
    slower: "Slower",
    faster: "Faster",
    metronome: "Metronome",
    off: "Off",
    on: "On",
    count: ["1", "&", "2", "&", "3", "&", "4", "&"],
    anticipates: "The hit on the last “&” belongs to the next bar's chord.",
  },
  pt: {
    key: "Tom",
    pattern: "Ritmo",
    names: { four: "4 no tempo", charleston: "Charleston", anticipation: "Antecipação", bossa: "Bossa" } as Record<CompPattern, string>,
    play: "Tocar",
    stop: "Parar",
    loading: "Carregando…",
    tempo: "Andamento",
    slower: "Mais devagar",
    faster: "Mais rápido",
    metronome: "Metrônomo",
    off: "Desligado",
    on: "Ligado",
    count: ["1", "e", "2", "e", "3", "e", "4", "e"],
    anticipates: "O ataque no último “e” já é o acorde do compasso seguinte.",
  },
  es: {
    key: "Tonalidad",
    pattern: "Ritmo",
    names: { four: "4 a tiempo", charleston: "Charleston", anticipation: "Anticipación", bossa: "Bossa" } as Record<CompPattern, string>,
    play: "Tocar",
    stop: "Parar",
    loading: "Cargando…",
    tempo: "Tempo",
    slower: "Más lento",
    faster: "Más rápido",
    metronome: "Metrónomo",
    off: "Apagado",
    on: "Encendido",
    count: ["1", "y", "2", "y", "3", "y", "4", "y"],
    anticipates: "El golpe en el último “y” ya es el acorde del compás siguiente.",
  },
});

const MIN_BPM = 60;
const MAX_BPM = 220;

/**
 * Plays a ii–V–I in shell voicings with a chosen comping rhythm (lesson:
 * Comping Rhythms). Reuses the lick player; only one player on a page sounds
 * at a time.
 */
export function CompingPlayer({ pattern: initialPattern = "charleston" }: { pattern?: CompPattern }) {
  const t = useMessages(messages);
  const id = useId();
  const [practiceNote, setPracticeNote] = usePracticeNote();
  const [localKey, setLocalKey] = useState(0);
  const keyPc = practiceNote ?? localKey;
  const [pattern, setPattern] = useState<CompPattern>(initialPattern);
  const [bpm, setBpm] = useState(120);
  const [metronome, setMetronome] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const playerRef = useRef<LickPlayer | null>(null);

  const stop = useCallback(() => {
    playerRef.current?.stop();
    setPlaying(false);
  }, []);

  const start = useCallback(
    async (key: number, p: CompPattern, tempo: number, click: boolean) => {
      const pl = (playerRef.current ??= new LickPlayer());
      const resumed = pl.resume();
      if (!pl.ready) {
        setLoading(true);
        try {
          await pl.load();
        } finally {
          setLoading(false);
        }
      }
      if (!(await resumed)) return;
      pl.start({
        bpm: tempo,
        countIn: true,
        loop: true,
        metronome: click,
        comping: true,
        sequence: () => compingSequence(key, p),
        onNote: () => {},
        onEnd: () => setPlaying(false),
      });
      setPlaying(true);
      window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }));
    },
    [id],
  );

  // Another player starting stops this one; leaving the page stops it too.
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== id) stop();
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => window.removeEventListener(PLAY_EVENT, onOther);
  }, [id, stop]);
  useEffect(() => () => playerRef.current?.dispose(), []);

  const setKey = (n: number) => {
    setLocalKey(n);
    setPracticeNote(n);
    if (playing) void start(n, pattern, bpm, metronome);
  };
  const choosePattern = (p: CompPattern) => {
    setPattern(p);
    if (playing) void start(keyPc, p, bpm, metronome);
  };
  const changeTempo = (next: number) => {
    const v = Math.min(MAX_BPM, Math.max(MIN_BPM, next));
    setBpm(v);
    playerRef.current?.setBpm(v);
  };
  const toggleMetronome = (on: boolean) => {
    setMetronome(on);
    playerRef.current?.update({ loop: true, metronome: on, comping: true });
  };

  const speller = degreeSpeller(keyPc, { 0: "R", 2: "2", 7: "5" }, keyName(keyPc));
  const chordNames = [
    `${speller.spell(2)}m7`,
    `${speller.spell(7)}7`,
    `${speller.root}maj7`,
    `${speller.root}maj7`,
  ];
  const grid = patternGrid(pattern);

  return (
    <div className="my-8">
      <ControlBar>
        <NoteGrid
          label={t.key}
          options={KEY_OPTIONS.map((k) => ({ label: k.name, value: k.value }))}
          value={keyPc}
          onChange={setKey}
        />
        <SegmentedControl
          label={t.pattern}
          options={COMP_PATTERNS.map((p) => ({ label: t.names[p], value: p }))}
          value={pattern}
          onChange={choosePattern}
          size="sm"
        />
        <SegmentedControl
          label={t.metronome}
          options={[
            { label: t.off, value: "off" as const },
            { label: t.on, value: "on" as const },
          ]}
          value={metronome ? "on" : "off"}
          onChange={(v) => toggleMetronome(v === "on")}
          size="sm"
        />
      </ControlBar>

      <div className="rounded-card border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => (playing ? stop() : void start(keyPc, pattern, bpm, metronome))}
            aria-label={loading ? t.loading : playing ? t.stop : t.play}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent-9 text-accent-contrast transition-opacity hover:opacity-90"
          >
            {playing ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <div className="flex items-center gap-2" role="group" aria-label={t.tempo}>
            <button type="button" onClick={() => changeTempo(bpm - 10)} aria-label={t.slower}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border hover:bg-muted">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-16 text-center font-mono text-sm">{bpm} BPM</span>
            <button type="button" onClick={() => changeTempo(bpm + 10)} aria-label={t.faster}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border hover:bg-muted">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="ml-auto font-mono text-sm">
            {chordNames.map((c, i) => (
              <span key={i}>
                {i > 0 && <span className="text-muted-foreground"> | </span>}
                <NoteText text={c} />
              </span>
            ))}
          </p>
        </div>

        {/* One bar of the rhythm on an eighth-note grid. */}
        <div className="mt-4 grid grid-cols-8 gap-1" aria-label={t.names[pattern]}>
          {grid.map((hit, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "h-8 w-full rounded-md border",
                  hit ? "border-accent-9 bg-accent-9" : "border-border bg-muted/40",
                )}
              />
              <span className={cn("font-mono text-xs", i % 2 === 0 ? "text-foreground" : "text-muted-foreground")}>
                {t.count[i]}
              </span>
            </div>
          ))}
        </div>
        {pattern === "anticipation" && (
          <p className="mt-2 text-xs text-muted-foreground">{t.anticipates}</p>
        )}
      </div>
    </div>
  );
}
