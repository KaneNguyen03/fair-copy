import type { Records } from "@fair-copy/core/reconcile";
import {
  type Answers,
  open,
  type Opened,
  settle,
  type Settled,
} from "./clerk.ts";
import type { DeskPaper, Drawn } from "./papers.ts";

export type Row = {
  paper: DeskPaper;
  opened: Opened | null;
  settled: Settled | null;
};

export type Counts = {
  papers: number;
  values: number;
  alike: number;
  open: number;
  onHold: number;
  withRecords: number;
  waitForNothing: number;
  waitForOne: number;
  waitForMore: number;
};

const rowOf = (paper: DeskPaper, answers: Answers, records: Records): Row => {
  const opened = open(paper);
  return {
    paper,
    opened,
    settled: opened === null ? null : settle(opened, answers, records),
  };
};

const turn = ({ paper, settled }: Row): number =>
  settled?.standing === "on hold" ? 0 : paper.hasRecords ? 1 : 2;

export const rowsOn = (
  { papers, records }: Pick<Drawn, "papers" | "records">,
  answers: Readonly<Record<string, Answers>>,
): Row[] =>
  papers
    .map((paper) => ({
      turn: turn(rowOf(paper, {}, records)),
      row: rowOf(paper, answers[paper.id] ?? {}, records),
    }))
    .sort(
      (one, other) =>
        one.turn - other.turn ||
        (one.row.paper.id < other.row.paper.id ? -1 : 1),
    )
    .map(({ row }) => row);

export const countsOf = (rows: readonly Row[]): Counts => {
  const sum = (of: (row: Row) => number): number =>
    rows.reduce((total, row) => total + of(row), 0);
  const waits = rows.flatMap(({ paper, settled }) =>
    paper.hasRecords && settled !== null ? [settled.waitsFor.length] : [],
  );
  return {
    papers: rows.length,
    values: sum(({ opened }) => opened?.values ?? 0),
    alike: sum(({ opened }) => opened?.accepted.size ?? 0),
    open: sum(({ settled }) => settled?.open.length ?? 0),
    onHold: rows.filter(({ settled }) => settled?.standing === "on hold")
      .length,
    withRecords: waits.length,
    waitForNothing: waits.filter((count) => count === 0).length,
    waitForOne: waits.filter((count) => count === 1).length,
    waitForMore: waits.filter((count) => count > 1).length,
  };
};
