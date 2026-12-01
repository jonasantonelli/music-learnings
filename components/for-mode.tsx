import type { ReactNode } from "react";

/**
 * One rendering per Modo (counts that depend on what the reader sees); CSS
 * shows the reader's and defaults to Modo 3 (Avançado). Server-safe: no
 * "use client", so pages can pass plain values. See ADR 0001.
 */
export function ForMode({ values }: { values: { 1: ReactNode; 2: ReactNode; 3: ReactNode } }) {
  return (
    <>
      {([1, 2, 3] as const).map((mode) => (
        <span key={mode} data-for-mode={mode}>
          {values[mode]}
        </span>
      ))}
    </>
  );
}
