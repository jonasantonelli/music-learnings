"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { parseKey, parseLick, toAbc } from "@/lib/licks/notation";
import { MEMORIZED, NOTE_STAGES, fretSpots, grade, nextNote, noteLetter, notePool, type NoteScores, type NoteStage } from "@/lib/reading";
import { useStoredState } from "@/lib/use-stored-state";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { ReadingStaff } from "./reading-staff";
import { ControlBar, SegmentedControl } from "./control-group";

const messages = defineMessages({
  en: {
    stage: "Notes",
    stages: { 1: "On the staff", 2: "+ low", 3: "+ high", 4: "♯ and ♭" } as Record<NoteStage, string>,
    start: "Start",
    staff: "One note on the staff",
    which: "Which note is this?",
    right: "Right!",
    wrong: (n: string) => `It's ${n}. You'll see it again soon.`,
    play: "Find it on the neck:",
    spot: (s: number, f: number) => (f === 0 ? `string ${s}, open` : `string ${s}, fret ${f}`),
    next: "Next note",
    learned: (n: number, total: number) => `${n} of ${total} memorized (${MEMORIZED} right in a row)`,
  },
  pt: {
    stage: "Notas",
    stages: { 1: "Na pauta", 2: "+ graves", 3: "+ agudas", 4: "♯ e ♭" } as Record<NoteStage, string>,
    start: "Começar",
    staff: "Uma nota na pauta",
    which: "Que nota é esta?",
    right: "Certo!",
    wrong: (n: string) => `É ${n}. Ela volta daqui a pouco.`,
    play: "Ache no braço:",
    spot: (s: number, f: number) => (f === 0 ? `corda ${s}, solta` : `corda ${s}, casa ${f}`),
    next: "Próxima nota",
    learned: (n: number, total: number) => `${n} de ${total} memorizadas (${MEMORIZED} acertos seguidos)`,
  },
  es: {
    stage: "Notas",
    stages: { 1: "En el pentagrama", 2: "+ graves", 3: "+ agudas", 4: "♯ y ♭" } as Record<NoteStage, string>,
    start: "Empezar",
    staff: "Una nota en el pentagrama",
    which: "¿Qué nota es?",
    right: "¡Bien!",
    wrong: (n: string) => `Es ${n}. Volverá pronto.`,
    play: "Encuéntrala en el mástil:",
    spot: (s: number, f: number) => (f === 0 ? `cuerda ${s}, al aire` : `cuerda ${s}, traste ${f}`),
    next: "Siguiente nota",
    learned: (n: number, total: number) => `${n} de ${total} memorizadas (${MEMORIZED} aciertos seguidos)`,
  },
});

const NATURALS = ["C", "D", "E", "F", "G", "A", "B"];
const ALTERED = ["C#", "D#", "F#", "G#", "A#", "Db", "Eb", "Gb", "Ab", "Bb"];
const show = (name: string) => name.replace("#", "♯").replace(/(?<=.)b/, "♭");

/** Name the note on the staff; missed notes come back more often. */
export function NoteCards() {
  const t = useMessages(messages);
  const [stage, setStage] = useStoredState<NoteStage>("reading:note-stage", 1);
  const [scores, setScores] = useStoredState<NoteScores>("reading:notes", {});
  const [note, setNote] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);

  const pool = notePool(stage);
  const learned = pool.filter((n) => (scores[n] ?? 0) >= MEMORIZED).length;
  const correct = note !== null && answer === noteLetter(note);

  const next = () => {
    setAnswer(null);
    setNote(nextNote(pool, scores, note, Math.random));
  };
  const choose = (name: string) => {
    if (!note || answer) return;
    setAnswer(name);
    setScores({ ...scores, [note]: grade(scores[note], name === noteLetter(note)) });
  };

  return (
    <div className="not-prose my-8">
      <ControlBar>
        <SegmentedControl
          label={t.stage}
          options={NOTE_STAGES.map((s) => ({ label: t.stages[s], value: s }))}
          value={stage}
          onChange={(s) => {
            setStage(s);
            setNote(null);
            setAnswer(null);
          }}
          size="sm"
        />
      </ControlBar>
      <div className="rounded-card border border-border bg-card p-4">
        {note === null ? (
          <button type="button" onClick={next} className="h-11 rounded-control bg-accent-9 px-5 text-sm font-medium text-accent-contrast">
            {t.start}
          </button>
        ) : (
          <>
            <ReadingStaff big label={t.staff} abc={toAbc(parseLick(`${note}/1`), parseKey("C"), [])} />
            <p className="mt-3 text-sm text-muted-foreground">{t.which}</p>
            <div className={cn("mt-2 grid gap-1.5", stage === 4 ? "grid-cols-5" : "grid-cols-7")}>
              {(stage === 4 ? ALTERED : NATURALS).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => choose(n)}
                  disabled={answer !== null}
                  className={cn(
                    "h-11 rounded-control border text-base font-medium",
                    answer !== null && n === noteLetter(note)
                      ? "border-accent-9 bg-accent-9 text-accent-contrast"
                      : answer === n
                        ? "border-tone-peach-line bg-tone-peach text-tone-peach-fg"
                        : "border-border hover:bg-muted",
                  )}
                >
                  <NoteText text={show(n)} />
                </button>
              ))}
            </div>
            <div aria-live="polite" className="mt-3 min-h-12 text-sm">
              {answer !== null && (
                <>
                  <p className="font-medium">{correct ? t.right : <NoteText text={t.wrong(show(noteLetter(note)))} />}</p>
                  <p className="text-muted-foreground">
                    {t.play} {fretSpots(note).slice(0, 3).map((s) => t.spot(s.string, s.fret)).join(" · ")}
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={next}
              disabled={answer === null}
              className="mt-2 h-10 rounded-control bg-accent-9 px-4 text-sm font-medium text-accent-contrast disabled:opacity-40"
            >
              {t.next}
            </button>
          </>
        )}
        <p className="mt-4 text-xs text-muted-foreground">{t.learned(learned, pool.length)}</p>
      </div>
    </div>
  );
}
