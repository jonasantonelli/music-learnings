"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getLickBySlug } from "@/lib/licks";
import { levelLabel, progressionLabel } from "@/lib/licks/taxonomy";
import { defineMessages } from "@/lib/i18n";
import { useLocale, useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { LickPractice } from "@/components/licks/lick-practice";

const messages = defineMessages({
  en: { exercise: "Exercise", inStyleOf: (a: string) => `In the style of ${a}`, open: "Open in the lick library" },
  pt: { exercise: "Exercício", inStyleOf: (a: string) => `No estilo de ${a}`, open: "Abrir na biblioteca de licks" },
  es: { exercise: "Ejercicio", inStyleOf: (a: string) => `Al estilo de ${a}`, open: "Abrir en la biblioteca de licks" },
});

/**
 * A lick from the catalogue, playable inside a lesson:
 *
 *   <LickEmbed slug="guide-tones-autumn-leaves" />
 *
 * Score/tab, transposition, tempo and comping come from the lick player, in
 * its compact form; only one player on a page sounds at a time. An unknown
 * slug throws while rendering, so the static build fails instead of shipping
 * a broken lesson.
 */
export function LickEmbed({ slug }: { slug: string }) {
  const lang = useLocale();
  const t = useMessages(messages);
  const lick = getLickBySlug(lang, slug);
  if (!lick) throw new Error(`<LickEmbed>: unknown lick "${slug}"`);

  return (
    <section className="not-prose my-8 rounded-card border border-border bg-card p-4 sm:p-5">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h4 className="font-display text-lg leading-tight">
            <NoteText text={lick.title[lang]} />
          </h4>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lick.exercise ? t.exercise : lick.artist ? t.inStyleOf(lick.artist) : null}
            {(lick.exercise || lick.artist) && " · "}
            {progressionLabel(lick.progression, lang)} · {levelLabel(lick.level, lang)}
          </p>
        </div>
        <Link
          href={lick.href}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t.open}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </header>
      <LickPractice lick={lick} embedded />
    </section>
  );
}
