import type { Records } from "@fair-copy/core/reconcile";
import {
  type Answers,
  open,
  type Opened,
  settle,
  type Settled,
} from "./clerk.ts";
import type { DeskPaper, Drawn } from "./papers.ts";

export type Desk = { opened: Opened; turn: number }[];
export type Row = { paper: DeskPaper; opened: Opened; settled: Settled };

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

const turnOf = ({ paper }: Opened, { decided }: Settled): number =>
  decided?.decision === "on hold"
    ? decided.reasons.some(
        ({ level, state }) => level === "hold" && state === "told",
      )
      ? 0
      : 1
    : paper.hasRecords
      ? 2
      : 3;

export const deskOf = ({
  papers,
  records,
}: Pick<Drawn, "papers" | "records">): Desk =>
  papers
    .flatMap((paper) => open(paper) ?? [])
    .map((opened) => ({
      opened,
      turn: turnOf(opened, settle(opened, {}, records)),
    }))
    .sort(
      (one, other) =>
        one.turn - other.turn ||
        (one.opened.paper.id < other.opened.paper.id ? -1 : 1),
    );

export const rowsOn = (
  desk: Desk,
  records: Records,
  answers: Readonly<Record<string, Answers>>,
): Row[] =>
  desk.map(({ opened }) => ({
    paper: opened.paper,
    opened,
    settled: settle(opened, answers[opened.paper.id] ?? {}, records),
  }));

export const countsOf = (rows: readonly Row[]): Counts => {
  const sum = (of: (row: Row) => number): number =>
    rows.reduce((total, row) => total + of(row), 0);
  const waits = rows.flatMap(({ paper, settled }) =>
    paper.hasRecords ? [settled.waitsFor.length] : [],
  );
  return {
    papers: rows.length,
    values: sum(({ opened }) => opened.values),
    alike: sum(({ opened }) => opened.accepted.size),
    open: sum(({ settled }) => settled.open.length),
    onHold: rows.filter(({ settled }) => settled.standing === "on hold").length,
    withRecords: waits.length,
    waitForNothing: waits.filter((count) => count === 0).length,
    waitForOne: waits.filter((count) => count === 1).length,
    waitForMore: waits.filter((count) => count > 1).length,
  };
};
