"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { parseKey, parseLick, toAbc } from "@/lib/licks/notation";
import { MEMORIZED, NOTE_STAGES, fretSpots, grade, nextNote, noteLetter, notePool, type NoteScores, type NoteStage } from "@/lib/reading";
import { useStoredState } from "@/lib/use-stored-state";
import { useInstrument } from "@/lib/use-instrument";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { ReadingStaff } from "./reading-staff";
import { ControlBar, SegmentedControl } from "./control-group";

const messages = defineMessages({
  en: {
    stage: "Notes",
    stages: { 1: "On the staff", 2: "+ low", 3: "+ high", 4: "♯ and ♭" } as Record<NoteStage, string>,
    staff: "One note on the staff",
    which: "Which note is this?",
    right: "Right!",
    wrong: (n: string) => `It's ${n}. It will be back soon.`,
    streak: (n: number) => `${n} in a row`,
    play: "On the neck:",
    onKeys: "On the keyboard:",
    spot: (s: number, f: number) => (f === 0 ? `string ${s}, open` : `string ${s}, fret ${f}`),
    learned: (n: number, total: number) => `${n} of ${total} memorized (${MEMORIZED} right in a row)`,
  },
  pt: {
    stage: "Notas",
    stages: { 1: "Na pauta", 2: "+ graves", 3: "+ agudas", 4: "♯ e ♭" } as Record<NoteStage, string>,
    staff: "Uma nota na pauta",
    which: "Que nota é esta?",
    right: "Certo!",
    wrong: (n: string) => `É ${n}. Ela volta daqui a pouco.`,
    streak: (n: number) => (n === 1 ? "1 acerto seguido" : `${n} acertos seguidos`),
    play: "No braço:",
    onKeys: "No teclado:",
    spot: (s: number, f: number) => (f === 0 ? `corda ${s}, solta` : `corda ${s}, casa ${f}`),
    learned: (n: number, total: number) => `${n} de ${total} memorizadas (${MEMORIZED} acertos seguidos)`,
  },
  es: {
    stage: "Notas",
    stages: { 1: "En el pentagrama", 2: "+ graves", 3: "+ agudas", 4: "♯ y ♭" } as Record<NoteStage, string>,
    staff: "Una nota en el pentagrama",
    which: "¿Qué nota es?",
    right: "¡Bien!",
    wrong: (n: string) => `Es ${n}. Volverá pronto.`,
    streak: (n: number) => (n === 1 ? "1 acierto seguido" : `${n} aciertos seguidos`),
    play: "En el mástil:",
    onKeys: "En el teclado:",
    spot: (s: number, f: number) => (f === 0 ? `cuerda ${s}, al aire` : `cuerda ${s}, traste ${f}`),
    learned: (n: number, total: number) => `${n} de ${total} memorizadas (${MEMORIZED} aciertos seguidos)`,
  },
});

const NATURALS = ["C", "D", "E", "F", "G", "A", "B"];
const ALTERED = ["C#", "D#", "F#", "G#", "A#", "Db", "Eb", "Gb", "Ab", "Bb"];
const show = (name: string) => name.replace("#", "♯").replace(/(?<=.)b/, "♭");

// How long the answer stays up before the next note: longer after a mistake.
const AFTER_RIGHT = 800;
const AFTER_WRONG = 2200;

const noop = () => () => {};

/** Name the note on the staff; the next one comes by itself, and missed notes come back more often. */
export function NoteCards() {
  const t = useMessages(messages);
  const [stage, setStage] = useStoredState<NoteStage>("reading:note-stage", 1);
  // The first note is random, so it is drawn in the browser only.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  return (
    <div className="not-prose my-8">
      <ControlBar>
        <SegmentedControl
          label={t.stage}
          options={NOTE_STAGES.map((s) => ({ label: t.stages[s], value: s }))}
          value={stage}
          onChange={setStage}
          size="sm"
        />
      </ControlBar>
      <div className="min-h-96 rounded-card border border-border bg-card p-4">
        {mounted && <Game key={stage} stage={stage} />}
      </div>
    </div>
  );
}

function Game({ stage }: { stage: NoteStage }) {
  const t = useMessages(messages);
  const [instrument] = useInstrument();
  const [scores, setScores] = useStoredState<NoteScores>("reading:notes", {});
  const pool = notePool(stage);
  const [note, setNote] = useState(() => nextNote(pool, scores, null, Math.random));
  const [answer, setAnswer] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const target = noteLetter(note);
  const learned = pool.filter((n) => (scores[n] ?? 0) >= MEMORIZED).length;

  const choose = (name: string) => {
    if (answer !== null) return;
    const right = name === target;
    const updated = { ...scores, [note]: grade(scores[note], right) };
    setAnswer(name);
    setScores(updated);
    setStreak(right ? streak + 1 : 0);
    timer.current = setTimeout(
      () => {
        setAnswer(null);
        setNote(nextNote(pool, updated, note, Math.random));
      },
      right ? AFTER_RIGHT : AFTER_WRONG,
    );
  };

  return (
    <>
      <ReadingStaff big label={t.staff} abc={toAbc(parseLick(`${note}/1`), parseKey("C"), []).replace("M:4/4", "M:none")} />
      <div className="mt-3 flex items-baseline justify-between gap-3 text-sm text-muted-foreground">
        <span>{t.which}</span>
        {streak > 0 && <span className="font-mono text-xs">{t.streak(streak)}</span>}
      </div>
      <div className={cn("mt-2 grid gap-1.5", stage === 4 ? "grid-cols-5" : "grid-cols-7")}>
        {(stage === 4 ? ALTERED : NATURALS).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => choose(n)}
            // Not `disabled`: that would drop the keyboard focus on every note.
            aria-disabled={answer !== null}
            className={cn(
              "h-12 touch-manipulation rounded-control border text-base font-medium transition-colors",
              answer === null
                ? "border-border hover:bg-muted"
                : n === target
                  ? "border-tone-mint-line bg-tone-mint text-tone-mint-fg"
                  : n === answer
                    ? "border-tone-peach-line bg-tone-peach text-tone-peach-fg"
                    : "border-border opacity-50",
            )}
          >
            <NoteText text={show(n)} />
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-3 min-h-14 text-sm">
        {answer !== null && (
          <>
            <p className="font-medium">{answer === target ? t.right : <NoteText text={t.wrong(show(target))} />}</p>
            <p className="text-muted-foreground">
              {instrument === "piano" ? (
                <>
                  {t.onKeys} <NoteText text={note.replace("#", "♯").replace(/b(?=\d)/, "♭")} />
                </>
              ) : (
                <>
                  {t.play} {fretSpots(note).slice(0, 3).map((s) => t.spot(s.string, s.fret)).join(" · ")}
                </>
              )}
            </p>
          </>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t.learned(learned, pool.length)}</p>
    </>
  );
}
