import { assignment, type Document } from "@fair-copy/core";
import { straight } from "./bends.ts";
import type { Reading, Scored } from "./document.ts";
import {
  type AnyField,
  type CellName,
  cellKinds,
  cellNames,
  hasValue,
  sameValue,
} from "./fields.ts";
import { type Row, scoreRows } from "./rows.ts";

export type Addition = { under: number | null; cells: Row };

type Fit = {
  line: number;
  addition: number;
  same: string[];
  lacking: string[];
  accepted: number;
  money: boolean;
};

export type Correction = {
  scored: Scored;
  told: Fit[];
  leaves: string[];
  leftOver: string[];
  elsewhere: number;
};

const nothing: AnyField = { status: "not-looked-for" };
const prices: readonly CellName[] = ["amount", "unitPrice"];

export const rowsOf = (document: Document | null): Row[] =>
  document?.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Row[])
    : [];

const isNought = (field: AnyField): boolean => {
  const { minor, micro } = (field as { value: unknown }).value as {
    minor?: number;
    micro?: number;
  };
  return (minor ?? micro) === 0;
};

const fitOf = (
  line: number,
  row: Row,
  addition: number,
  label: Row,
  accepted: ReadonlySet<string>,
): Fit[] => {
  const path = (cell: CellName): string => `lineItems.${line}.${cell}`;
  const given = cellNames.filter((cell) => hasValue(row[cell] ?? nothing));
  const labelled = given.filter((cell) => hasValue(label[cell] ?? nothing));
  const same = labelled.filter((cell) =>
    sameValue(
      cellKinds[cell],
      (label[cell] as { value: unknown }).value,
      (row[cell] as { value: unknown }).value,
      straight,
    ),
  );
  const price = prices.filter((cell) => same.includes(cell));
  return price.length === 0 || same.length < labelled.length
    ? []
    : [
        {
          line,
          addition,
          same: same.map(path),
          lacking: given.filter((cell) => !same.includes(cell)).map(path),
          accepted: same.filter((cell) => accepted.has(path(cell))).length,
          money: price.some((cell) => !isNought(row[cell] ?? nothing)),
        },
      ];
};

const worth = ({ same, lacking, accepted, money }: Fit): number =>
  [same.length, -lacking.length, -1, -accepted, money ? -1 : 0].reduce(
    (sum, part) => sum * 1000 + part,
    0,
  );

const best = (fits: readonly Fit[]): Fit[] => {
  const lines = [...new Set(fits.map(({ line }) => line))];
  const additions = [...new Set(fits.map(({ addition }) => addition))];
  const size = lines.length + additions.length;
  const at = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (__, column) =>
      fits.find(
        ({ line, addition }) =>
          line === lines[row] && addition === additions[column],
      ),
    ),
  );
  const match = assignment(
    at.map((row) => row.map((fit) => (fit === undefined ? 0 : -worth(fit)))),
  );
  return match.flatMap((column, row) => at[row]?.[column] ?? []);
};

export const itemsAbove = (
  truth: Document,
  reading: Reading,
): { madeUp: number[]; itemOf: (line: number) => number | null } => {
  const { truth: key, invented } = scoreRows(
    rowsOf(truth),
    rowsOf(reading.document),
    new Set(),
    straight,
  );
  const itemAt = new Map(
    key.flatMap(({ pair }, item) => (pair === null ? [] : [[pair, item]])),
  );
  const itemOf = (line: number): number | null =>
    line < 0 ? null : (itemAt.get(line) ?? itemOf(line - 1));
  return { madeUp: invented, itemOf };
};

export const corrected = (
  truth: Document,
  reading: Reading,
  scored: Scored,
  additions: readonly Addition[],
): Correction => {
  const given = rowsOf(reading.document);
  const { madeUp, itemOf } = itemsAbove(truth, reading);
  const accepted = new Set(
    scored.stray.flatMap((one) => (one.accepted ? [one.path] : [])),
  );
  const fits = madeUp.flatMap((line) =>
    additions.flatMap(({ cells }, addition) =>
      fitOf(line, given[line] ?? {}, addition, cells, accepted),
    ),
  );
  const told = best(
    fits.filter(({ line, addition }) => {
      const item = itemOf(line);
      return item !== null && item === additions[addition]?.under;
    }),
  );
  const leaves = told.flatMap(({ same }) => same);
  const leftOver = told.flatMap(({ lacking }) => lacking);
  const rows = {
    ...scored.rows,
    predicted: scored.rows.predicted - told.length,
    invented: scored.rows.invented - told.length,
  };
  const count = (...verdicts: string[]): number =>
    scored.values.filter(({ verdict }) => verdicts.includes(verdict)).length;
  return {
    scored: {
      ...scored,
      rows,
      stray: scored.stray.filter(({ path }) => !leaves.includes(path)),
      whole:
        count("right", "wrong", "missing") > 0 &&
        count("wrong", "missing", "invented") === 0 &&
        rows.invented === 0 &&
        leftOver.length === 0,
    },
    told,
    leaves,
    leftOver,
    elsewhere: Math.max(0, best(fits).length - told.length),
  };
};
