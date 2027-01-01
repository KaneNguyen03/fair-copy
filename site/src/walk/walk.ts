import type { Document } from "@fair-copy/core";
import type { Reconciled, Records } from "@fair-copy/core/reconcile";
import type { Verdict } from "@fair-copy/evals";
import type { DeskPaper, Placed, Reader } from "../desk/papers.ts";

export type Run = {
  run: number;
  commit: string;
  artefact: string;
  started: string;
};
export type Door = {
  kind: string;
  bytes: number;
  mostBytes: number;
  width: number;
  height: number;
  mostPixels: number;
};
export type Walk = {
  seed: number;
  paper: DeskPaper;
  runs: Record<Reader, Run>;
  door: Door;
  lines: number;
  answer: string;
  figures: Record<Reader, Record<string, number[]>>;
  placed: Placed;
  truth: Document;
  readable: { surely: number; of: number };
  records: Records;
  outcome: {
    decided: Reconciled;
    accepted: string[];
    asked: string[];
    flagged: readonly string[];
    verdicts: { path: string; verdict: Verdict }[];
  };
};
