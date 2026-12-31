import { assignment } from "@fair-copy/core";
import type { Bends } from "./bends.ts";
import {
  type AnyField,
  type CellName,
  cellKinds,
  cellNames,
  judge,
  type Judged,
} from "./fields.ts";

export type Row = Partial<Record<CellName, AnyField>>;

export type RowResult = {
  pair: number | null;
  counted: boolean;
  right: boolean;
  cells: Partial<Record<CellName, Judged>>;
};

export type Rows = {
  truth: RowResult[];
  invented: number[];
  predicted: number;
};

const nothing: AnyField = { status: "not-looked-for" };

const doubtKey = (row: number, cell: CellName): string => `row-${row}-${cell}`;

const cellsOf = (
  truth: Row,
  prediction: Row,
  row: number,
  doubtful: ReadonlySet<string>,
  bends: Bends,
): Partial<Record<CellName, Judged>> => {
  const cells: Partial<Record<CellName, Judged>> = {};
  for (const cell of cellNames) {
    const judged = judge(
      cellKinds[cell],
      truth[cell] ?? nothing,
      prediction[cell] ?? nothing,
      doubtful.has(doubtKey(row, cell)),
      bends,
    );
    if (judged.verdict !== null) {
      cells[cell] = judged;
    }
  }
  return cells;
};

const labelled = (judged: Judged | undefined): boolean =>
  judged?.verdict === "right" ||
  judged?.verdict === "wrong" ||
  judged?.verdict === "missing";

const rightCells = (cells: Partial<Record<CellName, Judged>>): number =>
  Object.values(cells).filter((judged) => judged?.verdict === "right").length;

const weight = 1_000_000;

const pairing = (
  truth: Row[],
  prediction: Row[],
  bends: Bends,
): (number | null)[] => {
  if (bends.has("rows paired by position")) {
    return truth.map((_, row) => (row < prediction.length ? row : null));
  }
  const size = truth.length + prediction.length;
  const alike = truth.map((row, index) =>
    prediction.map((other) =>
      rightCells(cellsOf(row, other, index, new Set(), bends)),
    ),
  );
  const cost = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (__, column) =>
      row < truth.length && column < prediction.length
        ? -weight * (alike[row]?.[column] ?? 0) + Math.abs(row - column)
        : 0,
    ),
  );
  const match = assignment(cost);
  return truth.map((_, row) => {
    const column = match[row] ?? -1;
    return column >= 0 &&
      column < prediction.length &&
      (alike[row]?.[column] ?? 0) > 0
      ? column
      : null;
  });
};

export const scoreRows = (
  truth: Row[],
  prediction: Row[],
  doubtful: ReadonlySet<string>,
  bends: Bends,
): Rows => {
  const pairs = pairing(truth, prediction, bends);
  const rows = truth.map((row, index): RowResult => {
    const pair = pairs[index] ?? null;
    const cells = cellsOf(
      row,
      pair === null ? {} : (prediction[pair] ?? {}),
      index,
      doubtful,
      bends,
    );
    const scored = Object.values(cells).filter(labelled);
    return {
      pair,
      counted: scored.length > 0,
      right:
        scored.length > 0 &&
        scored.every((judged) => judged.verdict === "right"),
      cells,
    };
  });
  const taken = new Set(
    rows.flatMap((row) => (row.pair === null ? [] : [row.pair])),
  );
  const invented = bends.has("invented row not counted")
    ? []
    : prediction.flatMap((_, index) => (taken.has(index) ? [] : [index]));
  const pairedCounted = rows.filter(
    (row) => row.pair !== null && row.counted,
  ).length;
  return { truth: rows, invented, predicted: pairedCounted + invented.length };
};
