import {
  type Answers,
  type Column,
  columnsInDoubt,
  type Opened,
  type Question,
  type Settled,
} from "./clerk.ts";
import { nameIn, rowIn } from "./fields.ts";

export type Item =
  | { kind: "field"; path: string; question: Question }
  | { kind: "column"; path: string; column: Column }
  | { kind: "line"; path: string; line: number; questions: Question[] };

export const itemAt = (path: string): string => {
  const row = rowIn(path);
  return row === null ? path : `lineItems.${String(row)}`;
};

const lineItem = (line: number, open: readonly Question[]): Item => ({
  kind: "line",
  path: `lineItems.${String(line)}`,
  line,
  questions: open.filter(({ path }) => rowIn(path) === line),
});

const grouped = (
  questions: readonly Question[],
  open: readonly Question[],
): Item[] => {
  const seen = new Set<number>();
  return questions.flatMap((question): Item[] => {
    const line = rowIn(question.path);
    if (line === null) {
      return [{ kind: "field", path: question.path, question }];
    }
    if (seen.has(line)) {
      return [];
    }
    seen.add(line);
    return [lineItem(line, open)];
  });
};

export type Items = { first: Item[]; rest: Item[]; lines: Item[] };

export const allOf = ({ first, rest, lines }: Items): Item[] => [
  ...first,
  ...rest,
  ...lines,
];

export const itemsOf = (
  opened: Opened,
  answers: Answers,
  settled: Settled,
): Items => {
  const { open, waitsFor } = settled;
  const first = grouped(waitsFor, open);
  const taken = new Set(first.map(({ path }) => path));
  const others = grouped(
    open.filter(({ path }) => !taken.has(itemAt(path))),
    open,
  );
  const columns = columnsInDoubt(opened, answers, settled)
    .filter((column) => column.open.length > 1)
    .map((column): Item => ({
      kind: "column",
      path: `column.${column.name}`,
      column,
    }));
  return {
    first,
    rest: [...columns, ...others.filter(({ kind }) => kind !== "line")],
    lines: others
      .filter((one) => one.kind === "line")
      .sort((one, other) => one.line - other.line),
  };
};

export const takenBackTo = (
  [first, ...others]: readonly string[],
  after: Items,
): string | null => {
  const column =
    first !== undefined && others.length > 0
      ? allOf(after).find(({ path }) => path === `column.${nameIn(first)}`)
      : undefined;
  return column?.path ?? first ?? null;
};

const openIn = (items: Items, line: number): string[] =>
  allOf(items).flatMap((item) =>
    item.kind === "line" && item.line === line
      ? item.questions.map(({ path }) => path)
      : [],
  );

export const nextAfter = (
  given: readonly string[],
  before: Items,
  after: Items,
): string | null => {
  const [line = null, ...others] = new Set(given.map(rowIn));
  if (line === null || others.length > 0) {
    return null;
  }
  const [cells, left] = [openIn(before, line), openIn(after, line)];
  const last = Math.max(...given.map((path) => cells.indexOf(path)));
  const lines = allOf(after)
    .filter((item) => item.kind === "line")
    .sort((one, other) => one.line - other.line);
  return (
    cells.slice(last + 1).find((path) => left.includes(path)) ??
    left[0] ??
    (lines.find((item) => item.line > line) ?? lines[0])?.path ??
    null
  );
};
