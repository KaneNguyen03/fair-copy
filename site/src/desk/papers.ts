import type { Document } from "@fair-copy/core";
import type { Records } from "@fair-copy/core/reconcile";

export type Reader = "a" | "b";
export type Place = number[];
export type Strip = number[];
export type Side = "right" | "left" | "above";

export type DeskPaper = {
  id: string;
  source: "generated" | "fatura";
  kind: string;
  language: string;
  damage: { kind: string; level: string } | null;
  hasRecords: boolean;
  readings: Record<Reader, Document | null>;
  refused: Record<Reader, string | null>;
};

export type Closed = { papers: number; values: number; alike: number };

export type Drawn = {
  version: string;
  papers: DeskPaper[];
  closed: Closed;
  records: Records;
  attribution: Record<"fatura" | "cord", string>;
};

export type Placed = {
  id: string;
  pages: { picture: string; width: number; height: number }[];
  small: string;
  values: Record<string, Place[]>;
  sides: Record<string, [at: number, side: Side]>;
  table: Strip[];
};
