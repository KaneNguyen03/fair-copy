import { assignment } from "./assignment.ts";
import type { Document, Fields, LineItem } from "./document.generated.ts";
import { sameValue } from "./normalise.ts";

type AnyField = {
  status: string;
  text?: string;
  value?: unknown;
};
type CellName = Exclude<keyof LineItem, "at">;
type Row = Record<CellName, AnyField>;

export type Situation = "same" | "differ" | "only A" | "only B";
export type ValueKind =
  "sum" | "line figure" | "text" | "code" | "date" | "rate";
export type Taken = "A" | "B" | "ask";
export type Table = Partial<Record<string, Taken>>;

export type Place = {
  path: string;
  kind: ValueKind;
  situation: Situation;
  taken: Taken;
  a: string | null;
  b: string | null;
};
export type Merged = { document: Document; places: Place[] };

const headerKinds: Record<keyof Fields, ValueKind> = {
  supplierName: "text",
  supplierTaxId: "code",
  supplierAddress: "text",
  buyerName: "text",
  buyerTaxId: "code",
  buyerAddress: "text",
  series: "code",
  number: "code",
  issueDate: "date",
  dueDate: "date",
  poNumber: "code",
  periodStart: "date",
  periodEnd: "date",
  currency: "code",
  subtotal: "sum",
  discount: "sum",
  taxRate: "rate",
  tax: "sum",
  serviceCharge: "sum",
  rounding: "sum",
  total: "sum",
  amountDue: "sum",
  bankAccount: "code",
};

const rowKinds: Record<CellName, ValueKind> = {
  description: "text",
  quantity: "line figure",
  unitPrice: "line figure",
  discount: "line figure",
  taxRate: "rate",
  amount: "line figure",
};
const cellNames = Object.keys(rowKinds) as CellName[];

const missing: AnyField = { status: "absent" };

const given = (field: AnyField): boolean =>
  field.status === "read" && field.value !== null && field.value !== undefined;

const quotes = /[\u2018\u2019\u201a\u201b\u2032]/gu;
const dashes = /[\u2010-\u2015\u2212]/gu;
const spaces = /\s+/gu;
const spacesAndCommas = /[\s,]+/gu;

const plain = (name: string, kind: ValueKind, value: unknown): unknown =>
  kind === "text" && typeof value === "string"
    ? value
        .replace(quotes, "'")
        .replace(dashes, "-")
        .replace(name.endsWith("Address") ? spacesAndCommas : spaces, " ")
        .trim()
    : value;

const alike = (
  name: string,
  kind: ValueKind,
  one: AnyField,
  other: AnyField,
): boolean =>
  given(one) &&
  given(other) &&
  sameValue(plain(name, kind, one.value), plain(name, kind, other.value));

const situationOf = (
  name: string,
  kind: ValueKind,
  a: AnyField,
  b: AnyField,
): Situation | null => {
  if (given(a) && given(b)) {
    return alike(name, kind, a, b) ? "same" : "differ";
  }
  return given(a) ? "only A" : given(b) ? "only B" : null;
};

export const tableKey = (kind: ValueKind, situation: Situation): string =>
  `${kind}, ${situation}`;

const usual: Record<Situation, Taken> = {
  same: "A",
  differ: "A",
  "only A": "A",
  "only B": "B",
};

const question = (situation: Situation, a: AnyField, b: AnyField): AnyField =>
  situation === "differ"
    ? ({
        status: "read",
        text: a.text,
        value: null,
        issue: "ambiguous",
        candidates: [a.value, b.value],
        at: [],
      } as AnyField)
    : ({
        status: "read",
        text: (given(a) ? a : b).text,
        value: null,
        issue: "invalid",
        reason: "one reader gives it and the other does not",
        at: [],
      } as AnyField);

const nothingGiven = (a: AnyField, b: AnyField): AnyField =>
  [a, b].find((field) => field.status === "read") ??
  [a, b].find((field) => field.status === "unreadable") ??
  a;

type Side = { path: string; field: AnyField };

const mergeOne = (
  path: string,
  kind: ValueKind,
  a: Side | null,
  b: Side | null,
  table: Table,
): { field: AnyField; place: Place | null } => {
  const [one, other] = [a?.field ?? missing, b?.field ?? missing];
  const situation = situationOf(path, kind, one, other);
  if (situation === null) {
    return { field: nothingGiven(one, other), place: null };
  }
  const taken =
    situation === "same"
      ? usual.same
      : (table[tableKey(kind, situation)] ?? usual[situation]);
  return {
    field:
      taken === "ask"
        ? question(situation, one, other)
        : taken === "A"
          ? one
          : other,
    place: {
      path,
      kind,
      situation,
      taken,
      a: given(one) ? (a?.path ?? null) : null,
      b: given(other) ? (b?.path ?? null) : null,
    },
  };
};

const rowsOf = (document: Document | null): Row[] =>
  document?.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Row[])
    : [];

const weight = 1_000_000;

type Pair = { a: number | null; b: number | null };

export const pairedLines = (a: readonly Row[], b: readonly Row[]): Pair[] => {
  const size = a.length + b.length;
  const equal = a.map((row) =>
    b.map(
      (other) =>
        cellNames.filter((cell) =>
          alike(cell, rowKinds[cell], row[cell], other[cell]),
        ).length,
    ),
  );
  const match = assignment(
    Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (__, column) =>
        row < a.length && column < b.length
          ? Math.abs(row - column) - weight * (equal[row]?.[column] ?? 0)
          : 0,
      ),
    ),
  );
  const partner = a.map((_, row) => {
    const column = match[row] ?? -1;
    return (equal[row]?.[column] ?? 0) > 0 ? column : null;
  });
  const alone = b.flatMap((_, column) =>
    partner.includes(column) ? [] : [column],
  );
  const after = (column: number): number =>
    Math.max(
      -1,
      ...partner.flatMap((other, row) =>
        other !== null && other < column ? [row] : [],
      ),
    );
  return [
    ...alone
      .filter((column) => after(column) === -1)
      .map((b) => ({ a: null, b })),
    ...partner.flatMap((column, row): Pair[] => [
      { a: row, b: column },
      ...alone
        .filter((other) => after(other) === row)
        .map((other) => ({ a: null, b: other })),
    ]),
  ];
};

export const merge = (
  a: Document | null,
  b: Document | null,
  table: Table = {},
): Merged | null => {
  const base = a ?? b;
  if (base === null) {
    return null;
  }
  const places: Place[] = [];
  const take = (
    path: string,
    kind: ValueKind,
    one: Side | null,
    other: Side | null,
  ): AnyField => {
    const { field, place } = mergeOne(path, kind, one, other, table);
    if (place !== null) {
      places.push(place);
    }
    return field;
  };
  const header = (document: Document | null, name: keyof Fields) =>
    document === null
      ? null
      : { path: name, field: document.fields[name] as AnyField };
  const fields = Object.fromEntries(
    (Object.keys(headerKinds) as (keyof Fields)[]).map((name) => [
      name,
      take(name, headerKinds[name], header(a, name), header(b, name)),
    ]),
  );
  const [linesA, linesB] = [rowsOf(a), rowsOf(b)];
  const cell = (rows: Row[], index: number | null, name: CellName) => {
    const field = index === null ? undefined : rows[index]?.[name];
    return field === undefined
      ? null
      : { path: `lineItems.${String(index)}.${name}`, field };
  };
  const rows = pairedLines(linesA, linesB).map((pair, index) => ({
    ...Object.fromEntries(
      cellNames.map((name) => [
        name,
        take(
          `lineItems.${String(index)}.${name}`,
          rowKinds[name],
          cell(linesA, pair.a, name),
          cell(linesB, pair.b, name),
        ),
      ]),
    ),
    at: [],
  }));
  const document = {
    ...base,
    kind: base.kind,
    locale: a?.locale ?? b?.locale ?? null,
    country: a?.country ?? b?.country ?? null,
    currency: a?.currency ?? b?.currency ?? null,
    fields,
    lineItems:
      rows.length > 0
        ? { status: "read", rows, at: [] }
        : (a?.lineItems ?? base.lineItems),
  } as unknown as Document;
  return { document, places };
};
