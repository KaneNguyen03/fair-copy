import type { Document } from "@fair-copy/core";
import type { Reading, Scored } from "./document.ts";
import type { Row } from "./rows.ts";

export type Addition = { under: number; cells: Row };

export type Correction = {
  scored: Scored;
  told: { line: number; addition: number; money: boolean }[];
  leaves: string[];
  leftOver: string[];
  elsewhere: number;
};

export const corrected = (
  truth: Document,
  reading: Reading,
  scored: Scored,
  additions: readonly Addition[],
): Correction => {
  throw new Error(
    `not built: ${truth.id}, ${String(reading.flagged.length)}, ${String(scored.stray.length)}, ${String(additions.length)}`,
  );
};
