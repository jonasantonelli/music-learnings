"use client";

import { useEffect, useId, useRef, useState } from "react";
import { midiOf, parseKey, parseLick, pitchName, toAbc } from "@/lib/licks/notation";
import { LickPlayer, PLAY_EVENT } from "@/lib/licks/player";
import { MELODY_STAGES, makeMelody, type MelodyStage } from "@/lib/reading";
import { useStoredState } from "@/lib/use-stored-state";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { ReadingStaff } from "./reading-staff";
import { ControlBar, SegmentedControl } from "./control-group";

const messages = defineMessages({
  en: {
    stage: "Level",
    stages: { 1: "Easy", 2: "Medium", 3: "Hard" } as Record<MelodyStage, string>,
    tempo: "Tempo",
    staff: "Melody to sight-read",
    create: "New melody",
    listen: "Listen",
    stop: "Stop",
    loading: "Loading sound…",
    failed: "Couldn't play the sound. Try again.",
    names: "Show the note names",
    hide: "Hide the note names",
    hint: "Play it first, without stopping. Only then listen and check.",
    sound: "Rhodes sound: jRhodes3d, Jeff Learman (CC BY-NC 4.0)",
  },
  pt: {
    stage: "Nível",
    stages: { 1: "Fácil", 2: "Médio", 3: "Difícil" } as Record<MelodyStage, string>,
    tempo: "Andamento",
    staff: "Melodia para ler à primeira vista",
    create: "Nova melodia",
    listen: "Ouvir",
    stop: "Parar",
    loading: "Carregando o som…",
    failed: "Não deu para tocar o som. Tente de novo.",
    names: "Mostrar o nome das notas",
    hide: "Esconder o nome das notas",
    hint: "Toque primeiro, sem parar. Só depois ouça e confira.",
    sound: "Som de Rhodes: jRhodes3d, Jeff Learman (CC BY-NC 4.0)",
  },
  es: {
    stage: "Nivel",
    stages: { 1: "Fácil", 2: "Medio", 3: "Difícil" } as Record<MelodyStage, string>,
    tempo: "Tempo",
    staff: "Melodía para leer a primera vista",
    create: "Melodía nueva",
    listen: "Escuchar",
    stop: "Parar",
    loading: "Cargando el sonido…",
    failed: "No se pudo reproducir el sonido. Inténtalo otra vez.",
    names: "Mostrar los nombres de las notas",
    hide: "Ocultar los nombres de las notas",
    hint: "Tócala primero, sin parar. Solo después escucha y comprueba.",
    sound: "Sonido de Rhodes: jRhodes3d, Jeff Learman (CC BY-NC 4.0)",
  },
});

const TEMPOS = [50, 70, 90];

/** A new four-bar melody each time, to play at first sight and then check by ear. */
export function MelodyReader() {
  const t = useMessages(messages);
  const id = useId();
  const [stage, setStage] = useStoredState<MelodyStage>("reading:melody-stage", 1);
  const [bpm, setBpm] = useStoredState("reading:melody-bpm", 70);
  const [melody, setMelody] = useState<{ key: string; notes: string } | null>(null);
  const [names, setNames] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "playing" | "failed">("idle");
  const player = useRef<LickPlayer | null>(null);
  // Bumped on every stop, so a sound still loading doesn't start afterwards.
  const turn = useRef(0);

  const stop = () => {
    turn.current++;
    player.current?.stop();
    setState("idle");
  };
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail === id) return;
      turn.current++;
      player.current?.stop();
      setState("idle");
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => window.removeEventListener(PLAY_EVENT, onOther);
  }, [id]);
  useEffect(
    () => () => {
      turn.current++;
      player.current?.dispose();
      player.current = null;
    },
    [],
  );

  const create = (s: MelodyStage) => {
    stop();
    setNames(false);
    setMelody(makeMelody(s, Math.random));
  };

  const lick = melody && parseLick(melody.notes);

  const listen = async () => {
    if (!lick) return;
    const mine = ++turn.current;
    const pl = (player.current ??= new LickPlayer());
    const resumed = pl.resume();
    try {
      if (!pl.ready) {
        setState("loading");
        await pl.load();
      }
      if (!(await resumed)) throw new Error("audio locked");
    } catch {
      if (turn.current === mine) setState("failed");
      return;
    }
    if (turn.current !== mine) return;
    pl.start({
      bpm,
      countIn: true,
      loop: false,
      metronome: true,
      comping: false,
      sequence: () => ({
        beats: lick.bars * 4,
        chords: [],
        notes: lick.notes.map((n, i) => ({
          index: i,
          start: n.start,
          beats: n.beats,
          // Guitar sounds an octave below what is written.
          midi: n.pitch ? midiOf(n.pitch) - 12 : null,
          tied: i > 0 && lick.notes[i - 1].tie,
        })),
      }),
      onNote: () => {},
      onEnd: () => setState("idle"),
    });
    setState("playing");
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }));
  };

  let abc = "";
  if (lick && melody) {
    abc = toAbc(lick, parseKey(melody.key), [], 2);
    if (names) {
      // One lyric line per staff line (two bars); rests take no lyric.
      const line = (from: number) =>
        "w: " + lick.notes.filter((n) => n.pitch && n.bar >= from && n.bar < from + 2).map((n) => pitchName(n.pitch!)).join(" ");
      const at = abc.indexOf("K:");
      const head = abc.slice(0, abc.indexOf("\n", at) + 1);
      const rows = abc.slice(head.length).split("\n");
      abc = head + rows.map((r, i) => `${r}\n${line(i * 2)}`).join("\n");
    }
  }

  return (
    <div className="not-prose my-8">
      <ControlBar>
        <SegmentedControl
          label={t.stage}
          options={MELODY_STAGES.map((s) => ({ label: t.stages[s], value: s }))}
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
            setBpm(n);
            player.current?.setBpm(n);
          }}
          size="sm"
        />
      </ControlBar>
      <div className="rounded-card border border-border bg-card p-4">
        {melody && <ReadingStaff label={t.staff} abc={abc} />}
        <p className="my-3 text-sm text-muted-foreground">{t.hint}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => create(stage)}
            className="h-11 rounded-control bg-accent-9 px-4 text-sm font-medium text-accent-contrast"
          >
            {t.create}
          </button>
          {melody && (
            <>
              <button
                type="button"
                onClick={() => (state === "idle" || state === "failed" ? void listen() : stop())}
                className="h-11 rounded-control border border-border px-4 text-sm font-medium hover:bg-muted"
              >
                {state === "loading" ? t.loading : state === "playing" ? t.stop : t.listen}
              </button>
              <button
                type="button"
                onClick={() => setNames(!names)}
                className="h-11 rounded-control border border-border px-4 text-sm font-medium hover:bg-muted"
              >
                {names ? t.hide : t.names}
              </button>
            </>
          )}
        </div>
        {state === "failed" && (
          <p role="alert" className="mt-3 text-sm">
            {t.failed}
          </p>
        )}
        <p className="mt-3 text-[11px] text-muted-foreground">{t.sound}</p>
      </div>
    </div>
  );
}
