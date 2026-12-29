import type { Document } from "@fair-copy/core";
import { straight } from "./bends.ts";
import { scoreDocument } from "./document.ts";
import { fieldNames, type Verdict } from "./fields.ts";

export type SpikeField = {
  truth: number[] | null;
  a: number | string | null;
  b: number | string | null;
  a_right: boolean;
  b_right: boolean;
  a_score: number | null;
  b_min_prob: number | null;
};

export type SpikeReceipt = { id: string; fields: Record<string, SpikeField> };

const names: Record<string, string> = {
  total: "total",
  subtotal: "subtotal",
  tax: "tax",
  service: "serviceCharge",
};

const money = (minor: number): Record<string, unknown> => ({
  status: "read",
  text: String(minor),
  value: { minor, currency: "IDR" },
  at: [],
});

const documentOf = (
  id: string,
  fields: Record<string, Record<string, unknown>>,
): Document =>
  ({
    schemaVersion: 1,
    id,
    source: "cord",
    kind: "receipt",
    locale: "id-ID",
    country: "ID",
    currency: "IDR",
    pageCount: 1,
    fields: Object.fromEntries(
      fieldNames.map((name) => [
        name,
        fields[name] ?? { status: "not-looked-for" },
      ]),
    ),
    lineItems: { status: "not-looked-for" },
  }) as unknown as Document;

const truthField = (field: SpikeField): Record<string, unknown> => {
  if (field.truth === null) {
    return { status: "absent" };
  }
  const [only] = field.truth;
  return field.truth.length === 1 && only !== undefined
    ? money(only)
    : {
        status: "read",
        text: "withheld",
        value: null,
        issue: "ambiguous",
        candidates: field.truth.map((minor) => ({ minor, currency: "IDR" })),
        at: [],
      };
};

const read = (value: number | string | null): Record<string, unknown> => {
  if (value === null) {
    return { status: "absent" };
  }
  return typeof value === "number"
    ? money(value)
    : {
        status: "read",
        text: "withheld",
        value: null,
        issue: "invalid",
        reason: "withheld",
        at: [],
      };
};

export type SpikeVerdict = {
  receipt: string;
  field: string;
  reader: "A" | "B";
  ours: Verdict;
  theirs: boolean;
};

export const spikeVerdicts = (
  receipts: readonly SpikeReceipt[],
): SpikeVerdict[] =>
  receipts.flatMap((receipt) => {
    const truth = documentOf(
      receipt.id,
      Object.fromEntries(
        Object.entries(receipt.fields).map(([name, field]) => [
          names[name] ?? name,
          truthField(field),
        ]),
      ),
    );
    return (["A", "B"] as const).flatMap((reader) => {
      const key = reader === "A" ? "a" : "b";
      const confidence = reader === "A" ? "a_score" : "b_min_prob";
      const reading = documentOf(
        receipt.id,
        Object.fromEntries(
          Object.entries(receipt.fields).map(([name, field]) => [
            names[name] ?? name,
            read(field[key]),
          ]),
        ),
      );
      const scored = scoreDocument(
        truth,
        {
          document: reading,
          confidence: Object.fromEntries(
            Object.entries(receipt.fields).flatMap(([name, field]) =>
              field[confidence] === null
                ? []
                : [[names[name] ?? name, field[confidence]]],
            ),
          ),
          flagged: [],
        },
        new Set(),
        0.5,
        straight,
      );
      return Object.entries(receipt.fields).flatMap(([name, field]) => {
        const judged =
          scored.fields[(names[name] ?? name) as keyof typeof scored.fields];
        return judged?.verdict === null || judged?.verdict === undefined
          ? []
          : [
              {
                receipt: receipt.id,
                field: name,
                reader,
                ours: judged.verdict,
                theirs: reader === "A" ? field.a_right : field.b_right,
              },
            ];
      });
    });
  });
