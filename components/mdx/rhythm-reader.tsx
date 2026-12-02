"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { parseKey, toAbc } from "@/lib/licks/notation";
import { RHYTHM_STAGES, makeRhythm, onsets, rhythmLick, scoreTaps, type RhythmStage, type TapResult } from "@/lib/reading";
import { useStoredState } from "@/lib/use-stored-state";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { ReadingStaff } from "./reading-staff";
import { ControlBar, SegmentedControl } from "./control-group";

const messages = defineMessages({
  en: {
    stage: "Rhythm",
    stages: { 1: "Quarters and halves", 2: "+ eighths", 3: "+ dots and ties" } as Record<RhythmStage, string>,
    tempo: "Tempo",
    staff: "Rhythm to read",
    create: "New rhythm",
    start: "Start (4 clicks first)",
    stop: "Stop",
    tap: "TAP",
    hint: "Read it first and count out loud. Then start and tap each note.",
    result: (n: number, total: number) => `${n} of ${total} notes in time.`,
    extra: (n: number) => (n === 1 ? "1 tap too many." : `${n} taps too many.`),
    perfect: "Perfect! Try a new one.",
    slower: "Try again, slower if you need to.",
  },
  pt: {
    stage: "Ritmo",
    stages: { 1: "Semínimas e mínimas", 2: "+ colcheias", 3: "+ pontos e ligaduras" } as Record<RhythmStage, string>,
    tempo: "Andamento",
    staff: "Ritmo para ler",
    create: "Novo ritmo",
    start: "Começar (4 cliques antes)",
    stop: "Parar",
    tap: "BATA",
    hint: "Leia primeiro, contando em voz alta. Depois comece e bata cada nota.",
    result: (n: number, total: number) => `${n} de ${total} notas no tempo.`,
    extra: (n: number) => (n === 1 ? "1 batida a mais." : `${n} batidas a mais.`),
    perfect: "Perfeito! Tente um novo.",
    slower: "Tente de novo, mais devagar se precisar.",
  },
  es: {
    stage: "Ritmo",
    stages: { 1: "Negras y blancas", 2: "+ corcheas", 3: "+ puntillos y ligaduras" } as Record<RhythmStage, string>,
    tempo: "Tempo",
    staff: "Ritmo para leer",
    create: "Ritmo nuevo",
    start: "Empezar (4 clics antes)",
    stop: "Parar",
    tap: "TOCA",
    hint: "Léelo primero, contando en voz alta. Luego empieza y toca cada nota.",
    result: (n: number, total: number) => `${n} de ${total} notas a tiempo.`,
    extra: (n: number) => (n === 1 ? "1 toque de más." : `${n} toques de más.`),
    perfect: "¡Perfecto! Prueba otro.",
    slower: "Prueba otra vez, más lento si hace falta.",
  },
});

const BARS = 2;
const COUNT_IN = 4;
const TEMPOS = [50, 70, 90];

type Run = { ctx: AudioContext; t0: number; taps: number[]; timer: ReturnType<typeof setTimeout> };

/** Read a two-bar rhythm and tap it with a metronome; each note is checked. */
export function RhythmReader() {
  const t = useMessages(messages);
  const [stage, setStage] = useStoredState<RhythmStage>("reading:rhythm-stage", 1);
  const [bpm, setBpm] = useStoredState("reading:rhythm-bpm", 70);
  const [bars, setBars] = useState<string[][] | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<TapResult | null>(null);
  const run = useRef<Run | null>(null);

  const stop = () => {
    const r = run.current;
    run.current = null;
    setRunning(false);
    if (!r) return;
    clearTimeout(r.timer);
    void r.ctx.close();
  };
  useEffect(
    () => () => {
      const r = run.current;
      if (!r) return;
      clearTimeout(r.timer);
      void r.ctx.close();
    },
    [],
  );

  const create = (s: RhythmStage) => {
    stop();
    setResult(null);
    setBars(makeRhythm(s, BARS, Math.random));
  };

  const start = () => {
    if (!bars) return;
    stop();
    setResult(null);
    const ctx = new AudioContext();
    void ctx.resume();
    const beat = 60 / bpm;
    const first = ctx.currentTime + 0.15;
    for (let i = 0; i < COUNT_IN + BARS * 4; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = first + i * beat;
      osc.frequency.value = i % 4 === 0 ? 1400 : 1000;
      gain.gain.setValueAtTime(0.25, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.06);
    }
    // Clicks are heard a little after they are scheduled; taps follow the ear.
    const t0 = first + COUNT_IN * beat + (ctx.outputLatency || 0);
    const expected = onsets(rhythmLick(bars)).map((b) => t0 + b * beat);
    const end = (COUNT_IN + BARS * 4) * beat + 0.5;
    const timer = setTimeout(() => {
      const taps = run.current?.taps ?? [];
      stop();
      setResult(scoreTaps(expected, taps, 0.15));
    }, end * 1000);
    run.current = { ctx, t0, taps: [], timer };
    setRunning(true);
  };

  const tap = () => {
    const r = run.current;
    // Taps along with the count-in are free; one just before beat 1 counts.
    if (r && r.ctx.currentTime > r.t0 - 0.15) r.taps.push(r.ctx.currentTime);
  };

  const hits = result?.hits.filter(Boolean).length ?? 0;

  return (
    <div className="not-prose my-8">
      <ControlBar>
        <SegmentedControl
          label={t.stage}
          options={RHYTHM_STAGES.map((s) => ({ label: t.stages[s], value: s }))}
          value={stage}
          onChange={(s) => {
            setStage(s);
            create(s);
          }}
          size="sm"
        />
        <SegmentedControl
          label={t.tempo}
          options={TEMPOS.map((n) => ({ label: `${n} BPM`, value: n }))}
          value={bpm}
          onChange={(n) => {
            stop();
            setBpm(n);
          }}
          size="sm"
        />
      </ControlBar>
      <div className="rounded-card border border-border bg-card p-4">
        {bars && <ReadingStaff label={t.staff} abc={toAbc(rhythmLick(bars), parseKey("C"), [])} />}
        <p className="my-3 text-sm text-muted-foreground">{t.hint}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => create(stage)}
            className={cn("h-11 rounded-control px-4 text-sm font-medium", bars ? "border border-border hover:bg-muted" : "bg-accent-9 text-accent-contrast")}
          >
            {t.create}
          </button>
          {bars && (
            <button type="button" onClick={running ? stop : start} className="h-11 rounded-control bg-accent-9 px-4 text-sm font-medium text-accent-contrast">
              {running ? t.stop : t.start}
            </button>
          )}
        </div>
        {bars && (
          <button
            type="button"
            disabled={!running}
            // Tapped on press, not on release.
            onPointerDown={tap}
            onKeyDown={(e) => {
              if (e.repeat || (e.key !== " " && e.key !== "Enter")) return;
              e.preventDefault();
              tap();
            }}
            className="mt-3 h-24 w-full touch-manipulation select-none rounded-card border-2 border-border text-lg font-semibold active:bg-muted disabled:opacity-40"
          >
            {t.tap}
          </button>
        )}
        <p aria-live="polite" className="mt-3 min-h-5 text-sm font-medium">
          {result && (
            <>
              {t.result(hits, result.hits.length)} {result.extra > 0 && t.extra(result.extra)}{" "}
              {hits === result.hits.length && result.extra === 0 ? t.perfect : t.slower}
            </>
          )}
        </p>
        {result && (
          <div aria-hidden className="mt-2 flex gap-1.5">
            {result.hits.map((h, i) => (
              <span key={i} className={cn("flex h-7 w-7 items-center justify-center rounded-full text-xs", h ? "bg-accent-9 text-accent-contrast" : "bg-tone-peach text-tone-peach-fg")}>
                {h ? "✓" : "×"}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
