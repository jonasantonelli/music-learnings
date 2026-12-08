"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Dices, Disc3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { NOTE_NAMES_FLAT } from "@/lib/music";
import { drawPracticeNote, usePracticeNoteInfo } from "@/lib/use-practice-note";
import { defineMessages } from "@/lib/i18n";
import { useLocalizedHref, useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";

const messages = defineMessages({
  en: {
    label: "Today's note",
    lastNote: "Last note",
    none: "No note drawn yet",
    apply: "Play every block of today's session in this key.",
    stale: (day: string) => `Drawn on ${day}. Draw today's before you start.`,
    noneHint: "Draw a note and play every block of today's session in it.",
    draw: "Draw note",
    redraw: "Draw again",
    wheel: "Open the wheel",
    badge: (note: string) => `Today's note: ${note}. Open the wheel`,
    badgeStale: (note: string) => `Last note: ${note}, not from today. Open the wheel`,
    badgeNone: "Draw today's note",
  },
  pt: {
    label: "Nota do dia",
    lastNote: "Última nota",
    none: "Nenhuma nota sorteada",
    apply: "Aplique esta nota em todos os blocos da sessão de hoje.",
    stale: (day: string) => `Sorteada em ${day}. Sorteie a de hoje antes de começar.`,
    noneHint: "Sorteie uma nota e aplique em todos os blocos da sessão de hoje.",
    draw: "Sortear nota",
    redraw: "Sortear de novo",
    wheel: "Abrir a roda",
    badge: (note: string) => `Nota do dia: ${note}. Abrir a roda`,
    badgeStale: (note: string) => `Última nota: ${note}, não é de hoje. Abrir a roda`,
    badgeNone: "Sortear a nota do dia",
  },
  es: {
    label: "Nota del día",
    lastNote: "Última nota",
    none: "Aún no hay nota",
    apply: "Aplica esta nota en todos los bloques de la sesión de hoy.",
    stale: (day: string) => `Sorteada el ${day}. Sortea la de hoy antes de empezar.`,
    noneHint: "Sortea una nota y aplícala en todos los bloques de la sesión de hoy.",
    draw: "Sortear nota",
    redraw: "Sortear de nuevo",
    wheel: "Abrir la rueda",
    badge: (note: string) => `Nota del día: ${note}. Abrir la rueda`,
    badgeStale: (note: string) => `Última nota: ${note}, no es de hoy. Abrir la rueda`,
    badgeNone: "Sortear la nota del día",
  },
});

function formatDay(day: string | null): string {
  if (!day) return "?";
  const [, m, d] = day.split("-");
  return `${d}/${m}`;
}

/** Compact note chip for the site header; links to the wheel. */
export function DailyNoteBadge() {
  const t = useMessages(messages);
  const localize = useLocalizedHref();
  const { noteIndex, isToday, ready } = usePracticeNoteInfo();
  const note = noteIndex !== null ? NOTE_NAMES_FLAT[noteIndex] : null;
  const label = !note ? t.badgeNone : isToday ? t.badge(note) : t.badgeStale(note);

  return (
    <Link
      href={localize("/practice")}
      aria-label={ready ? label : t.badgeNone}
      title={ready ? label : undefined}
      className={cn(
        "inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-control border px-2.5 text-[13px] font-semibold transition-colors",
        note && isToday
          ? "border-accent-7 bg-accent-3 text-accent-11 hover:bg-accent-4"
          : "border-border bg-card text-muted-foreground hover:bg-muted",
      )}
    >
      <Dices aria-hidden className="h-4 w-4" />
      {ready && note && (
        <span className={cn("min-w-[1.5ch] text-center", !isToday && "opacity-70")}>
          <NoteText text={note} />
        </span>
      )}
    </Link>
  );
}

/** The day's note, shown at the top of the study path with a quick draw. */
export function DailyNoteCard() {
  const t = useMessages(messages);
  const localize = useLocalizedHref();
  const { noteIndex, day, isToday, ready } = usePracticeNoteInfo();
  const [rolling, setRolling] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const draw = () => {
    if (timer.current) return;
    let ticks = 0;
    timer.current = setInterval(() => {
      ticks += 1;
      if (ticks >= 9) {
        clearInterval(timer.current!);
        timer.current = null;
        setRolling(null);
        drawPracticeNote(noteIndex);
        return;
      }
      setRolling(Math.floor(Math.random() * 12));
    }, 70);
  };

  const shown = rolling ?? noteIndex;
  const note = shown !== null ? NOTE_NAMES_FLAT[shown] : null;
  const fresh = isToday || rolling !== null;

  return (
    <section
      aria-live="polite"
      className={cn(
        "mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-card border p-4 sm:p-5",
        note && fresh ? "border-accent-7 bg-accent-1" : "border-border bg-card",
      )}
    >
      <div
        className={cn(
          "flex h-20 w-20 shrink-0 items-center justify-center rounded-card font-display text-4xl font-bold sm:h-24 sm:w-24 sm:text-5xl",
          note && fresh ? "bg-accent-9 text-accent-contrast" : "bg-muted text-muted-foreground",
        )}
      >
        {ready && note ? <NoteText text={note} /> : <Dices aria-hidden className="h-8 w-8" />}
      </div>

      <div className="min-w-0 flex-1 basis-56">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {note && !fresh ? t.lastNote : t.label}
        </p>
        <p className="mt-1 text-sm">
          {!ready ? " " : !note ? t.noneHint : fresh ? t.apply : t.stale(formatDay(day))}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={draw}
            disabled={!ready || rolling !== null}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-control px-3.5 text-sm font-medium transition-colors disabled:opacity-60",
              note && fresh
                ? "border border-border bg-card hover:bg-muted"
                : "bg-accent-9 text-accent-contrast hover:bg-accent-10",
            )}
          >
            <Dices aria-hidden className="h-4 w-4" />
            {note && isToday ? t.redraw : t.draw}
          </button>
          <Link
            href={localize("/practice")}
            className="inline-flex h-9 items-center gap-1.5 px-1 text-sm text-accent-11 underline underline-offset-2"
          >
            <Disc3 aria-hidden className="h-4 w-4" />
            {t.wheel}
          </Link>
        </div>
      </div>
    </section>
  );
}
