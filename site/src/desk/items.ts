import {
  type Answers,
  type Column,
  columnsInDoubt,
  type Opened,
  type Question,
  type Settled,
} from "./clerk.ts";
import { rowIn } from "./fields.ts";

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
