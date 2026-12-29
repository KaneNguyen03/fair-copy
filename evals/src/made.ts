import type { Document } from "@fair-copy/core";
import type { Reading } from "./document.ts";
import {
  type AnyField,
  type CellName,
  cellKinds,
  cellNames,
  type FieldName,
  fieldKinds,
  fieldNames,
  hasValue,
  type Kind,
} from "./fields.ts";
import type { KeyEntry } from "./score.ts";

type Values = Record<string, unknown>;

const absent = { status: "absent" };

const copy = (document: Document): Document =>
  JSON.parse(JSON.stringify(document)) as Document;

const paths = (document: Document): string[] => [
  ...fieldNames.filter((name) => document.fields[name].status === "read"),
  ...(document.lineItems.status === "read"
    ? document.lineItems.rows.flatMap((row, index) =>
        cellNames
          .filter((cell) => row[cell].status === "read")
          .map((cell) => `lineItems.${index}.${cell}`),
      )
    : []),
];

const sure = (document: Document): Record<string, number> =>
  Object.fromEntries(paths(document).map((path) => [path, 1]));

export const perfect = (entry: KeyEntry): Reading => {
  const document = copy(entry.truth);
  return { document, confidence: sure(document), flagged: [] };
};

export const silent = (entry: KeyEntry): Reading => {
  const document = copy(entry.truth);
  for (const name of fieldNames) {
    (document.fields as unknown as Record<string, unknown>)[name] = absent;
  }
  (document as unknown as Values)["lineItems"] = absent;
  return { document, confidence: {}, flagged: [] };
};

const nextDay = (day: string): string => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};

const lastChanged = (text: string): string =>
  `${text.slice(0, -1)}${text.endsWith("7") ? "1" : "7"}`;

export const misread = (kind: Kind, value: unknown): unknown => {
  const found = value as Values;
  switch (kind) {
    case "money":
      return { ...found, minor: Number(found["minor"]) + 1 };
    case "unitPrice":
      return { ...found, micro: Number(found["micro"]) + 10000 };
    case "quantity":
      return { milli: Number(found["milli"]) + 1000 };
    case "rate":
      return typeof value === "string"
        ? { milliPercent: 5000 }
        : { milliPercent: Number(found["milliPercent"]) + 1000 };
    case "date":
      return nextDay(String(value));
    case "identifier":
      return lastChanged(String(value));
    case "taxId":
      return { ...found, id: lastChanged(String(found["id"])) };
    case "name":
    case "address":
      return `${String(value)}x`;
    case "currency":
      return value === "GBP" ? "USD" : "GBP";
    case "bank":
      return { ...found, number: lastChanged(String(found["number"])) };
  }
};

const made = (kind: Kind, currency: string | null): unknown => {
  const money = currency ?? "GBP";
  switch (kind) {
    case "money":
      return { minor: 100, currency: money };
    case "unitPrice":
      return { micro: 1000000, currency: money };
    case "quantity":
      return { milli: 1000 };
    case "rate":
      return { milliPercent: 10000 };
    case "date":
      return "2026-01-01";
    case "identifier":
      return "X1";
    case "taxId":
      return { country: null, id: "0100000007" };
    case "name":
    case "address":
      return "made up";
    case "currency":
      return money;
    case "bank":
      return {
        scheme: "domestic",
        country: null,
        number: "00000007",
        bankCode: null,
        bankName: null,
      };
  }
};

export const overconfident = (
  entry: KeyEntry,
  counter: { seen: number },
): Reading => {
  const document = copy(entry.truth);
  const touch = (kind: Kind, field: AnyField): AnyField => {
    if (field.status === "absent") {
      return {
        status: "read",
        text: "made up",
        value: made(kind, document.currency),
        at: [],
      } as AnyField;
    }
    if (!hasValue(field)) {
      return field;
    }
    counter.seen += 1;
    return counter.seen % 10 === 0
      ? { ...field, value: misread(kind, field.value) }
      : field;
  };
  const fields = document.fields as unknown as Record<FieldName, AnyField>;
  for (const name of fieldNames) {
    fields[name] = touch(fieldKinds[name], fields[name]);
  }
  if (document.lineItems.status === "read") {
    for (const row of document.lineItems.rows) {
      const cells = row as unknown as Record<CellName, AnyField>;
      for (const cell of cellNames) {
        cells[cell] = touch(cellKinds[cell], cells[cell]);
      }
    }
  }
  return { document, confidence: sure(document), flagged: [] };
};

export const madeReaders = (
  entries: readonly KeyEntry[],
): Record<string, Map<string, Reading>> => {
  const counter = { seen: 0 };
  return {
    "a perfect reader": new Map(
      entries.map((entry) => [entry.id, perfect(entry)]),
    ),
    "a reader that says nothing": new Map(
      entries.map((entry) => [entry.id, silent(entry)]),
    ),
    "a reader that says everything, sure, and errs once in ten": new Map(
      entries.map((entry) => [entry.id, overconfident(entry, counter)]),
    ),
  };
};
