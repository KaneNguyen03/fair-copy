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

const at = (values: number[], index: number): number => values[index] ?? 0;

export const assignment = (cost: number[][]): number[] => {
  const size = cost.length;
  const u = new Array<number>(size + 1).fill(0);
  const v = new Array<number>(size + 1).fill(0);
  const owner = new Array<number>(size + 1).fill(0);
  const way = new Array<number>(size + 1).fill(0);
  for (let row = 1; row <= size; row += 1) {
    owner[0] = row;
    let column = 0;
    const least = new Array<number>(size + 1).fill(Number.POSITIVE_INFINITY);
    const used = new Array<boolean>(size + 1).fill(false);
    do {
      used[column] = true;
      const current = at(owner, column);
      let delta = Number.POSITIVE_INFINITY;
      let next = 0;
      for (let other = 1; other <= size; other += 1) {
        if (used[other]) {
          continue;
        }
        const reduced =
          (cost[current - 1]?.[other - 1] ?? 0) - at(u, current) - at(v, other);
        if (reduced < at(least, other)) {
          least[other] = reduced;
          way[other] = column;
        }
        if (at(least, other) < delta) {
          delta = at(least, other);
          next = other;
        }
      }
      for (let other = 0; other <= size; other += 1) {
        if (used[other]) {
          const holder = at(owner, other);
          u[holder] = at(u, holder) + delta;
          v[other] = at(v, other) - delta;
        } else {
          least[other] = at(least, other) - delta;
        }
      }
      column = next;
    } while (at(owner, column) !== 0);
    do {
      const previous = at(way, column);
      owner[column] = at(owner, previous);
      column = previous;
    } while (column !== 0);
  }
  const match = new Array<number>(size).fill(-1);
  for (let column = 1; column <= size; column += 1) {
    const holder = at(owner, column);
    if (holder !== 0) {
      match[holder - 1] = column - 1;
    }
  }
  return match;
};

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
