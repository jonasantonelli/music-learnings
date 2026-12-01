"use client";

import { X } from "lucide-react";
import { MODES, dismissModeBanner, useMode, type Mode } from "@/lib/mode";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";

export const modeMessages = defineMessages({
  en: {
    label: "Level",
    names: { 1: "Beginner", 2: "Intermediate", 3: "Advanced" } as Record<Mode, string>,
    bannerTitle: "Just starting out?",
    bannerText: "Pick your level and we'll show the lessons, songs and licks that fit.",
    dismiss: "Dismiss",
  },
  pt: {
    label: "Nível",
    names: { 1: "Iniciante", 2: "Intermediário", 3: "Avançado" } as Record<Mode, string>,
    bannerTitle: "Está começando?",
    bannerText: "Escolha seu nível e mostramos as lições, músicas e licks certos para você.",
    dismiss: "Dispensar",
  },
  es: {
    label: "Nivel",
    names: { 1: "Principiante", 2: "Intermedio", 3: "Avanzado" } as Record<Mode, string>,
    bannerTitle: "¿Estás empezando?",
    bannerText: "Elige tu nivel y te mostramos las lecciones, canciones y licks adecuados.",
    dismiss: "Descartar",
  },
});

/** ●○○ / ●●○ / ●●● — how many of the three levels the Modo covers. */
export function LevelDots({ level, className = "" }: { level: Mode; className?: string }) {
  return (
    <span aria-hidden className={`inline-flex items-center gap-0.5 ${className}`}>
      {MODES.map((m) => (
        <span
          key={m}
          className={`h-1.5 w-1.5 rounded-full ${m <= level ? "bg-accent-9" : "bg-border"}`}
        />
      ))}
    </span>
  );
}

/** The Modo picker in the site header, next to the language switcher. */
export function ModeSelector() {
  const [mode, setMode] = useMode();
  const t = useMessages(modeMessages);

  return (
    <label className="relative inline-flex h-9 shrink-0 items-center rounded-control border border-border bg-card text-foreground transition-colors hover:bg-muted">
      <span className="sr-only">{t.label}</span>
      <LevelDots level={mode} className="pointer-events-none absolute left-2.5" />
      {/* Below sm the trigger is just the dots; the native picker still
          lists the full names. */}
      <span aria-hidden className="w-11 sm:hidden" />
      <select
        value={mode}
        onChange={(e) => setMode(Number(e.target.value) as Mode)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent pl-9 pr-2.5 text-[13px] opacity-0 outline-none sm:static sm:w-auto sm:opacity-100"
      >
        {MODES.map((m) => (
          <option key={m} value={m}>
            {t.names[m]}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * First-visit invitation to pick a Modo. Rendered in the static HTML for
 * everyone; CSS hides it once `data-mode-chosen` is on <html> (set before
 * first paint for returning readers), so it never flashes.
 */
export function ModeBanner() {
  const [, setMode] = useMode();
  const t = useMessages(modeMessages);

  return (
    <div className="mode-banner border-b border-border bg-tone-butter/60 px-4 py-2.5 text-sm sm:px-6 md:px-8">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2">
        <p className="min-w-0 flex-1">
          <span className="font-semibold">{t.bannerTitle}</span>{" "}
          <span className="text-muted-foreground">{t.bannerText}</span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className="inline-flex h-8 items-center gap-2 rounded-control border border-border bg-card px-3 text-[13px] font-medium transition-colors hover:bg-muted"
            >
              <LevelDots level={m} />
              {t.names[m]}
            </button>
          ))}
          <button
            type="button"
            onClick={dismissModeBanner}
            aria-label={t.dismiss}
            className="inline-flex h-8 w-8 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
