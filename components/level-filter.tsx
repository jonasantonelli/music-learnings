"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AboveCounts } from "@/lib/levels";
import { defineMessages } from "@/lib/i18n";
import { useMessages } from "@/components/locale-provider";

/*
 * Filtering by Modo (ADR 0001), in static HTML:
 *  - an item carries data-level; CSS hides it above the reader's Modo
 *  - a list carries data-level-group; LevelMore at its end reveals the
 *    hidden items of that one group (data-reveal on the group)
 *  - ForMode renders a text per Modo (counts…); CSS shows the matching one
 * See the rules in globals.css.
 */

const messages = defineMessages({
  en: { more: (n: number) => (n === 1 ? "+ 1 more advanced item" : `+ ${n} more advanced items`) },
  pt: { more: (n: number) => (n === 1 ? "+ 1 conteúdo de nível acima" : `+ ${n} conteúdos de nível acima`) },
  es: { more: (n: number) => (n === 1 ? "+ 1 contenido de nivel superior" : `+ ${n} contenidos de nivel superior`) },
});

/**
 * "+ N items above your level", shown only in a Modo that hides something in
 * this group; clicking reveals that group's hidden items.
 */
export function LevelMore({
  counts,
  className,
  as: Tag = "div",
}: {
  counts: AboveCounts;
  className?: string;
  /** "li" inside a <ul>. */
  as?: "div" | "li";
}) {
  const t = useMessages(messages);
  const reveal = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.closest("[data-level-group]")?.setAttribute("data-reveal", "");
  };
  return (
    <>
      {([1, 2] as const).map((mode) =>
        counts[mode] > 0 ? (
          <Tag key={mode} data-for-mode={mode} data-level-more="">
            <button
              type="button"
              onClick={reveal}
              className={cn(
                "inline-flex items-center gap-1 rounded-control px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground",
                className,
              )}
            >
              <ChevronDown aria-hidden className="h-3.5 w-3.5" />
              {t.more(counts[mode])}
            </button>
          </Tag>
        ) : null,
      )}
    </>
  );
}
