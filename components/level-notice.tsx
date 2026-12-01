"use client";

import { useState } from "react";
import { useMode, type Mode } from "@/lib/mode";
import type { Level } from "@/lib/schema";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { LevelDots, modeMessages } from "@/components/mode-selector";

const messages = defineMessages({
  en: {
    content: { 2: "Intermediate content", 3: "Advanced content" } as Record<2 | 3, string>,
    youAreIn: (mode: string) => `You're in ${mode} mode.`,
    readAnyway: "Read anyway",
    switchTo: (mode: string) => `Switch to ${mode}`,
  },
  pt: {
    content: { 2: "Conteúdo intermediário", 3: "Conteúdo avançado" } as Record<2 | 3, string>,
    youAreIn: (mode: string) => `Você está no modo ${mode}.`,
    readAnyway: "Ler mesmo assim",
    switchTo: (mode: string) => `Mudar para ${mode}`,
  },
  es: {
    content: { 2: "Contenido intermedio", 3: "Contenido avanzado" } as Record<2 | 3, string>,
    youAreIn: (mode: string) => `Estás en el modo ${mode}.`,
    readAnyway: "Leer de todos modos",
    switchTo: (mode: string) => `Cambiar a ${mode}`,
  },
});

/**
 * Aviso de nível: on a page above the reader's Modo (opened from a link or
 * search), offers to read anyway or switch Modo. Never blocks the content.
 * Rendered in the static HTML of every level-2/3 page; CSS shows it only when
 * the Modo is below the page's level (ADR 0001), so it never flashes.
 */
export function LevelNotice({ level }: { level: Level }) {
  const [, setMode] = useMode();
  const [dismissed, setDismissed] = useState(false);
  const t = useMessages(messages);
  const names = useMessages(modeMessages).names;
  if (level === 1 || dismissed) return null;

  // The Modo shown in the text: only Modos below the page's level ever see it.
  const below: Mode[] = level === 3 ? [1, 2] : [1];

  return (
    <div
      className="level-notice mb-8 rounded-card border border-tone-butter-line bg-tone-butter/50 p-4 text-sm"
      data-notice-level={level}
      role="note"
    >
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <LevelDots level={level} />
        <span className="font-semibold">{t.content[level]}</span>
        <span className="text-muted-foreground">
          {below.map((m) => (
            <span key={m} data-for-mode={m}>
              {t.youAreIn(names[m])}
            </span>
          ))}
        </span>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="inline-flex h-8 items-center rounded-control border border-border bg-card px-3 text-[13px] font-medium transition-colors hover:bg-muted"
        >
          {t.readAnyway}
        </button>
        <button
          type="button"
          onClick={() => setMode(level)}
          className="inline-flex h-8 items-center rounded-control bg-accent-9 px-3 text-[13px] font-medium text-accent-contrast transition-colors hover:opacity-90"
        >
          {t.switchTo(names[level])}
        </button>
      </div>
    </div>
  );
}
