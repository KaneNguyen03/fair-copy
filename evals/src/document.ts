import type { Document } from "@fair-copy/core";
import type { Bends } from "./bends.ts";
import { straight } from "./bends.ts";
import {
  type AnyField,
  type CellName,
  cellKinds,
  type FieldName,
  fieldKinds,
  fieldNames,
  hasValue,
  judge,
  type Judged,
  type Kind,
  sameValue,
  type Verdict,
} from "./fields.ts";
import { type Row, scoreRows } from "./rows.ts";

export type Reading = {
  document: Document | null;
  confidence: Readonly<Record<string, number>>;
  flagged: readonly string[];
};

export type Value = {
  path: string;
  field: string;
  verdict: Verdict;
  exact: Verdict | null;
  confidence: number | null;
  accepted: boolean;
  refused: boolean;
  untold: boolean;
  differs: boolean;
};

export type Scored = {
  values: Value[];
  fields: Partial<Record<FieldName, Judged>>;
  cells: Partial<Record<string, Judged>>[];
  rows: { truth: number; predicted: number; right: number; invented: number };
  invented: number;
  empty: number;
  doubtful: number;
  stray: { given: number; accepted: number };
  unchecked: number;
  whole: boolean;
  accepted: boolean;
};

export const required: Record<Document["kind"], FieldName[]> = {
  invoice: ["supplierName", "number", "total"],
  receipt: ["total"],
  order: ["poNumber"],
};

const nothing: AnyField = { status: "not-looked-for" };

const rowsOf = (document: Document | null): Row[] =>
  document?.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Row[])
    : [];

const settled = (field: AnyField): boolean =>
  field.status !== "read" || hasValue(field);

const passes = (
  path: string,
  field: AnyField,
  reading: Reading,
  threshold: number,
  bends: Bends,
): boolean => {
  const confidence = reading.confidence[path];
  return (
    hasValue(field) &&
    confidence !== undefined &&
    confidence >= threshold &&
    !(bends.has("mark stops a value") && reading.flagged.includes(path))
  );
};

const predictedPaths = (
  document: Document | null,
): { path: string; field: AnyField }[] => {
  if (document === null) {
    return [];
  }
  const header = fieldNames.map((name) => ({
    path: name,
    field: document.fields[name] as AnyField,
  }));
  const cells = rowsOf(document).flatMap((row, index) =>
    Object.entries(row).flatMap(([cell, field]) =>
      cell === "at" || field === undefined
        ? []
        : [{ path: `lineItems.${index}.${cell}`, field }],
    ),
  );
  return [...header, ...cells];
};

const acceptedDocument = (
  truth: Document,
  reading: Reading,
  threshold: number,
  bends: Bends,
): boolean => {
  const document = reading.document;
  if (document === null) {
    return false;
  }
  const given = predictedPaths(document);
  return (
    reading.flagged.length === 0 &&
    required[truth.kind].every((name) =>
      passes(
        name,
        document.fields[name] as AnyField,
        reading,
        threshold,
        bends,
      ),
    ) &&
    given.every(
      ({ path, field }) =>
        settled(field) &&
        (!hasValue(field) || passes(path, field, reading, threshold, bends)),
    )
  );
};

const leftOut = new Set(["absent", "not-looked-for"]);

const value = (
  path: string,
  field: string,
  judged: Judged,
  prediction: AnyField,
  reading: Reading,
  threshold: number,
  differs: boolean,
  bends: Bends,
): Value[] =>
  judged.verdict === null
    ? []
    : [
        {
          path,
          field,
          verdict: judged.verdict,
          exact: judged.exact,
          confidence: reading.confidence[path] ?? null,
          accepted: passes(path, prediction, reading, threshold, bends),
          refused:
            judged.refused ||
            (reading.document === null && judged.verdict === "missing"),
          untold:
            judged.verdict === "missing" &&
            reading.document !== null &&
            (leftOut.has(prediction.status) ||
              bends.has("asked counted as left out")),
          differs: judged.verdict === "doubtful" && differs,
        },
      ];

const differ = (kind: Kind, truth: AnyField, given: AnyField): boolean =>
  hasValue(truth) &&
  hasValue(given) &&
  !sameValue(kind, truth.value, given.value, straight);

export const scoreDocument = (
  truth: Document,
  reading: Reading,
  doubtful: ReadonlySet<string>,
  threshold: number,
  bends: Bends,
): Scored => {
  const predicted = reading.document;
  const fields: Partial<Record<FieldName, Judged>> = {};
  const values: Value[] = [];
  for (const name of fieldNames) {
    const prediction = (predicted?.fields[name] ?? nothing) as AnyField;
    const judged = judge(
      fieldKinds[name],
      truth.fields[name] as AnyField,
      prediction,
      doubtful.has(name),
      bends,
    );
    if (judged.verdict !== null) {
      fields[name] = judged;
      values.push(
        ...value(
          name,
          name,
          judged,
          prediction,
          reading,
          threshold,
          differ(fieldKinds[name], truth.fields[name] as AnyField, prediction),
          bends,
        ),
      );
    }
  }
  const predictedRows = rowsOf(predicted);
  const rowsLookedFor =
    truth.lineItems.status !== "not-looked-for" ||
    bends.has("not-looked-for scored");
  const rows = scoreRows(
    rowsOf(truth),
    rowsLookedFor ? predictedRows : [],
    doubtful,
    bends,
  );
  const cells = rows.truth.map((row, at) => {
    for (const [cell, judged] of Object.entries(row.cells)) {
      const path =
        row.pair === null
          ? `lineItems.truth.${cell}`
          : `lineItems.${row.pair}.${cell}`;
      const prediction =
        row.pair === null
          ? nothing
          : ((predictedRows[row.pair] ?? {})[cell as keyof Row] ?? nothing);
      if (judged !== undefined) {
        values.push(
          ...value(
            path,
            `lineItems.${cell}`,
            judged,
            prediction,
            reading,
            threshold,
            differ(
              cellKinds[cell as CellName],
              rowsOf(truth)[at]?.[cell as CellName] ?? nothing,
              prediction,
            ),
            bends,
          ),
        );
      }
    }
    return row.cells;
  });
  const passing = predictedPaths(predicted).filter(({ path, field }) =>
    passes(path, field, reading, threshold, bends),
  );
  const strayRows = new Set(rows.invented.map((row) => String(row)));
  const stray = predictedPaths(predicted).filter(
    ({ path, field }) =>
      hasValue(field) && strayRows.has(path.split(".")[1] ?? ""),
  );
  const strayAccepted = stray.filter(({ path, field }) =>
    passes(path, field, reading, threshold, bends),
  ).length;
  const count = (verdict: Verdict): number =>
    values.filter((one) => one.verdict === verdict).length;
  const scored = count("right") + count("wrong") + count("missing");
  const counted = rows.truth.filter((row) => row.counted);
  const summary = {
    truth: counted.length,
    predicted: rows.predicted,
    right: counted.filter((row) => row.right).length,
    invented: rows.invented.length,
  };
  const forgiven = bends.has("invented cell forgiven in whole")
    ? Object.values(fields).filter((judged) => judged?.verdict === "invented")
        .length
    : count("invented");
  return {
    values,
    fields,
    cells,
    rows: summary,
    invented: count("invented"),
    empty: count("empty"),
    doubtful: count("doubtful"),
    stray: { given: stray.length, accepted: strayAccepted },
    unchecked:
      passing.length -
      strayAccepted -
      values.filter((one) => one.accepted).length,
    whole:
      scored > 0 &&
      count("wrong") + count("missing") + forgiven + summary.invented === 0,
    accepted: acceptedDocument(truth, reading, threshold, bends),
  };
};

export const tally = (
  values: readonly Value[],
  bends: Bends,
): { right: number; scored: number } => {
  const count = (verdict: Verdict): number =>
    values.filter((one) => one.verdict === verdict).length;
  const empty = bends.has("both empty counted right") ? count("empty") : 0;
  const right = count("right") + empty;
  const scored = bends.has("denominator the predicted")
    ? count("right") + count("wrong") + empty
    : count("right") + count("wrong") + count("missing") + empty;
  return { right, scored };
};
