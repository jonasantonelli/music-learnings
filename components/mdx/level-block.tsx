import type { ReactNode } from "react";

/**
 * Text in an MDX page that adapts to the reader's Modo (ADR 0001):
 *
 *   <Level max={1}>Shown only in Modo Iniciante.</Level>
 *   <Level min={2}>Shown from Modo Intermediário up.</Level>
 *   <Level min={3}>Shown only in Modo Avançado.</Level>
 *
 * Every block is in the static HTML; CSS hides the ones outside the Modo, so
 * nothing flashes. With no Modo chosen the reader is in Avançado: `min`
 * blocks show and `max={1}`/`max={2}` blocks are hidden. Keep each version
 * complete on its own — a reader sees exactly one of a max/min pair.
 *
 * Server-safe (no "use client"); usable in any lesson or song.
 */
export function Level({
  min,
  max,
  children,
}: {
  min?: 1 | 2 | 3;
  max?: 1 | 2 | 3;
  children: ReactNode;
}) {
  return (
    <div data-min-mode={min} data-max-mode={max}>
      {children}
    </div>
  );
}
