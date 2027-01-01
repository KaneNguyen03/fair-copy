import { type Document, type LineItem, pairedLines } from "@fair-copy/core";

export type AnyField = {
  status: string;
  text?: string;
  value?: unknown;
  issue?: string;
  reason?: string;
  candidates?: unknown[];
};
export type Cells = Record<Exclude<keyof LineItem, "at">, AnyField>;

export const absent: AnyField = { status: "absent" };

export type ValueField = AnyField & { value: NonNullable<unknown> };
export const hasValue = (field: AnyField | null): field is ValueField =>
  field !== null &&
  field.status === "read" &&
  field.value !== null &&
  field.value !== undefined;

export const isUnusable = (field: AnyField): boolean =>
  field.status === "unreadable" ||
  (field.status === "read" && !hasValue(field));

export const rowsOf = (document: Document | null): Cells[] =>
  document?.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Cells[])
    : [];

const cellAt = /^lineItems\.(\d+)\.(\w+)$/u;

export const rowIn = (path: string): number | null => {
  const row = /^lineItems\.(\d+)/u.exec(path)?.[1];
  return row === undefined ? null : Number(row);
};

export const nameIn = (path: string): string => path.split(".").at(-1) ?? path;

export const fieldAt = (
  document: Document | null,
  path: string | null,
): AnyField | null => {
  if (document === null || path === null) {
    return null;
  }
  const [, row, cell] = cellAt.exec(path) ?? [];
  return row === undefined
    ? Object.hasOwn(document.fields, path)
      ? (document.fields[path as keyof Document["fields"]] as AnyField)
      : null
    : (rowsOf(document)[Number(row)]?.[cell as keyof Cells] ?? null);
};

export const pathsOf = (document: Document): string[] => [
  ...Object.keys(document.fields),
  ...rowsOf(document).flatMap((row, index) =>
    Object.keys(row)
      .filter((cell) => cell !== "at")
      .map((cell) => `lineItems.${String(index)}.${cell}`),
  ),
];

export const withFields = (
  document: Document,
  given: ReadonlyMap<string, AnyField>,
): Document => {
  const fields: Record<string, unknown> = { ...document.fields };
  const rows = rowsOf(document).map((row) => ({ ...row }));
  for (const [path, field] of given) {
    const [, row, cell] = cellAt.exec(path) ?? [];
    if (row === undefined) {
      fields[path] = field;
    } else {
      const line = rows[Number(row)];
      if (line !== undefined) {
        line[cell as keyof Cells] = field;
      }
    }
  }
  return {
    ...document,
    fields,
    lineItems:
      document.lineItems.status === "read"
        ? { ...document.lineItems, rows }
        : document.lineItems,
  } as unknown as Document;
};

export const withoutRows = (
  document: Document,
  dropped: ReadonlySet<number>,
): Document =>
  document.lineItems.status === "read"
    ? {
        ...document,
        lineItems: {
          ...document.lineItems,
          rows: document.lineItems.rows.filter((_, row) => !dropped.has(row)),
        },
      }
    : document;

export type PathIn = (path: string) => Record<"a" | "b", string | null>;

export const pathsInReadings = (
  a: Document | null,
  b: Document | null,
): PathIn => {
  const lines = pairedLines(
    rowsOf(a) as Parameters<typeof pairedLines>[0],
    rowsOf(b) as Parameters<typeof pairedLines>[1],
  );
  return (path) => {
    const row = rowIn(path);
    if (row === null) {
      return { a: path, b: path };
    }
    const pair = lines[row];
    const inReading = (line: number | null | undefined): string | null =>
      line === null || line === undefined
        ? null
        : `lineItems.${String(line)}.${nameIn(path)}`;
    return { a: inReading(pair?.a), b: inReading(pair?.b) };
  };
};
