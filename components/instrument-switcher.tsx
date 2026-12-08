"use client";

import { Guitar, Piano } from "lucide-react";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";
import { INSTRUMENTS, useInstrument, type Instrument } from "@/lib/use-instrument";
import { cn } from "@/lib/utils";

const messages = defineMessages({
  en: { label: "Instrument", guitar: "Guitar", piano: "Piano" },
  pt: { label: "Instrumento", guitar: "Guitarra", piano: "Piano" },
  es: { label: "Instrumento", guitar: "Guitarra", piano: "Piano" },
});

const ICONS: Record<Instrument, typeof Guitar> = { guitar: Guitar, piano: Piano };

/** Picks the instrument every diagram on the site is drawn for. */
export function InstrumentSwitcher() {
  const [instrument, setInstrument] = useInstrument();
  const t = useMessages(messages);

  return (
    <div
      role="radiogroup"
      aria-label={t.label}
      className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-control border border-border bg-card p-0.5"
    >
      {INSTRUMENTS.map((value) => {
        const Icon = ICONS[value];
        const active = instrument === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={t[value]}
            title={t[value]}
            onClick={() => setInstrument(value)}
            className={cn(
              "inline-flex h-full w-8 items-center justify-center rounded-[calc(var(--radius-control)-2px)] transition-colors",
              active
                ? "bg-accent-9 text-accent-contrast"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
