"use client";

import { cn } from "@/lib/utils";
import type { ChordFunction } from "@/lib/song-analysis";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";

/**
 * How a chord's Function (tonic, subdominant, dominant) looks everywhere it is
 * shown — song charts and the harmonic field — so the colours always agree.
 */
export const FUNCTION_COLORS: Record<ChordFunction, string> = {
  tonic: "bg-tone-lilac border-tone-lilac-line text-tone-lilac-fg",
  subdominant: "bg-tone-sky border-tone-sky-line text-tone-sky-fg",
  dominant: "bg-tone-peach border-tone-peach-line text-tone-peach-fg",
  other: "bg-card border-border text-foreground",
};

export type FunctionName = Exclude<ChordFunction, "other">;

export const FUNCTION_NAMES: FunctionName[] = ["tonic", "subdominant", "dominant"];

export const functionMessages = defineMessages({
  en: {
    functionNames: {
      tonic: "tonic",
      subdominant: "subdominant",
      dominant: "dominant",
    } satisfies Record<FunctionName, string>,
    functionAbbr: { tonic: "T", subdominant: "SD", dominant: "D" } satisfies Record<
      FunctionName,
      string
    >,
  },
  pt: {
    functionNames: {
      tonic: "tônica",
      subdominant: "subdominante",
      dominant: "dominante",
    },
    functionAbbr: { tonic: "T", subdominant: "SD", dominant: "D" },
  },
  es: {
    functionNames: {
      tonic: "tónica",
      subdominant: "subdominante",
      dominant: "dominante",
    },
    functionAbbr: { tonic: "T", subdominant: "SD", dominant: "D" },
  },
});

/** The Function's abbreviation (T, SD, D), with its full name on hover. */
export function FunctionTag({ fn, className }: { fn: ChordFunction; className: string }) {
  const t = useMessages(functionMessages);
  if (fn === "other") return null;
  return (
    <abbr title={t.functionNames[fn]} className={cn("no-underline", className)}>
      {t.functionAbbr[fn]}
    </abbr>
  );
}
