import type { Document } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import { type AnyField, fieldNames } from "../evals/src/fields.ts";
import { readingsOf } from "../evals/src/prediction.ts";
import { type KeyEntry, type Results, scorecards } from "../evals/src/score.ts";
import {
  type Absent,
  givenOn,
  heldTo,
  inventedReport,
  inventedTable,
} from "./invented.ts";
import { bound, inOrder, signals, signalsTable } from "./signals.ts";
import { checkedPrediction, doubt, entries, threshold } from "./score.ts";
import { pairsOf, together, togetherTable } from "./together.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

type Cells = Record<string, AnyField>;

const absent: AnyField = { status: "absent" };
const text = (value: string): AnyField => ({
  status: "read",
  text: value,
  value,
});
const pounds = (minor: number): AnyField => ({
  status: "read",
  text: String(minor / 100),
  value: { minor, currency: "GBP" },
});

const paper = (fields: Cells, rows: Cells[] = []): Document =>
  ({
    kind: "invoice",
    fields: {
      ...Object.fromEntries(fieldNames.map((name) => [name, absent])),
      ...fields,
    },
    lineItems:
      rows.length === 0 ? { status: "absent" } : { status: "read", rows },
  }) as unknown as Document;

const reading = (document: Document | null) => ({
  document,
  confidence: {},
  flagged: [],
});

const key = (truth: Document): KeyEntry => ({ truth }) as unknown as KeyEntry;

const outcomes = (truth: Document, a: Document | null, b: Document | null) =>
  Object.fromEntries(
    pairsOf(key(truth), reading(a), reading(b), new Set(["buyerName"])).map(
      ({ path, outcome }) => [path, outcome],
    ),
  );

describe("two readers of one paper", () => {
  it("are told apart value by value", () => {
    const truth = paper({
      number: text("INV-1"),
      supplierName: text("Harbour Row"),
      buyerName: text("Tanyard Court"),
      total: pounds(1000),
      subtotal: pounds(900),
      tax: pounds(100),
      currency: text("GBP"),
      poNumber: text("PO-7"),
    });
    const a = paper({
      number: text("INV-1"),
      supplierName: text("Harbor Row"),
      total: pounds(1000),
      subtotal: pounds(800),
      tax: pounds(10),
      discount: pounds(5),
      amountDue: pounds(1000),
      rounding: pounds(1),
    });
    const b = paper({
      number: text("inv 1"),
      supplierName: text("Harbour Row"),
      total: pounds(1),
      subtotal: pounds(800),
      tax: pounds(20),
      amountDue: pounds(1000),
      rounding: pounds(2),
      serviceCharge: pounds(0),
      currency: text("EUR"),
    });
    const found = outcomes(truth, a, b);
    expect(found).toMatchObject({
      number: "both right",
      supplierName: "B alone right",
      total: "A alone right",
      subtotal: "both wrong, the same value",
      tax: "both wrong, two values",
      currency: "one wrong, the other silent",
      poNumber: "both silent",
      dueDate: "both leave it empty",
      discount: "A alone fills it",
      serviceCharge: "B alone fills it",
      amountDue: "both fill it, the same value",
      rounding: "both fill it, two values",
    });
    expect(found).not.toHaveProperty("buyerName");
  });

  it("keep a paper one of them gave nothing for", () => {
    const truth = paper({ number: text("INV-1"), total: pounds(1000) });
    expect(outcomes(truth, truth, null)).toMatchObject({
      number: "A alone right",
      total: "A alone right",
    });
    expect(outcomes(truth, null, null)).toMatchObject({ total: "both silent" });
  });

  it("are held line by line to the lines of the paper", () => {
    const line = (name: string, minor: number): Cells => ({
      description: text(name),
      quantity: absent,
      unitPrice: absent,
      discount: absent,
      taxRate: absent,
      amount: pounds(minor),
    });
    const truth = paper({}, [line("Tea", 100), line("Milk", 200)]);
    const found = outcomes(
      truth,
      paper({}, [line("Milk", 200)]),
      paper({}, [line("Tea", 100), line("Milk", 250)]),
    );
    expect(found).toMatchObject({
      "row-0-description": "B alone right",
      "row-0-amount": "B alone right",
      "row-1-description": "both right",
      "row-1-amount": "A alone right",
    });
  });
});

describe("a value that is given", () => {
  it("is right, another value of the paper, or not on it", () => {
    const truth = paper({
      number: text("INV-1"),
      supplierName: text("Harbour Row"),
      issueDate: text("2026-03-01"),
      total: pounds(1000),
    });
    const given = paper({
      number: text("INV-1"),
      supplierName: text("Harbor Row"),
      issueDate: text("2026-03-01"),
      total: pounds(100),
      amountDue: pounds(1000),
      discount: pounds(0),
    });
    const found = givenOn(
      key(truth),
      given,
      new Set(["supplierName", "issueDate", "discount"]),
      new Set(),
    );
    expect(
      Object.fromEntries(found.map(({ field, sort }) => [field, sort])),
    ).toEqual({
      number: "right",
      supplierName: "not on the paper, where one is printed",
      issueDate: "right, printed otherwise",
      total: "another value of the paper, where one is printed",
      amountDue: "another value of the paper, where none is printed",
      discount: "not on the paper, where none is printed",
    });
  });
});

describe("a probability", () => {
  it("sets the right values apart from the others, or does not", () => {
    expect(inOrder([0.9, 0.8], [0.1, 0.2])).toBe(1);
    expect(inOrder([0.5, 0.5], [0.5])).toBe(0.5);
    expect(inOrder([0.1], [0.9, 0.05])).toBe(0.5);
    expect(inOrder([0.1], [])).toBeNull();
  });

  it("has a bound that keeps nineteen of twenty right values", () => {
    const right = Array.from({ length: 100 }, (_, index) => index / 100);
    const least = bound(right);
    expect(right.filter((figure) => figure >= least)).toHaveLength(95);
  });
});

describe("a paper of FATURA that A has no reading of", () => {
  const split = "calibration";
  const kept = JSON.parse(
    readFileSync(`evals/invented/extractor-b-${split}.json`, "utf8"),
  ) as Absent;
  const isGone = ({ id }: { id: string }): boolean => id === "fatura-07-026";
  const documents = kept.documents.filter((one) => !isGone(one));

  it("is left out of B's count by name, and no other paper's moves", () => {
    const before = heldTo("b", split, kept);
    const after = heldTo("b", split, { leftOut: ["fatura-07-026"], documents });
    expect(before["FATURA"]?.papers).toBe(50);
    expect(after["FATURA"]?.papers).toBe(49);
    expect(after["FATURA"]?.leftOut).toEqual(["fatura-07-026"]);
    expect({ ...after, FATURA: undefined }).toEqual({
      ...before,
      FATURA: undefined,
    });
    const table = inventedTable({ split, readers: { A: before, B: after } });
    expect(table).toContain("## FATURA: 49 papers\n\nLeft out of B's count");
    expect(table).toContain("printed there: fatura-07-026.");
  });

  it("may not be missing without its name", () => {
    expect(() => heldTo("b", split, { documents })).toThrow(
      "fatura-07-026: its values were not held to its paper",
    );
  });
});

const sliceOf: Record<string, string> = {
  "all papers": "all",
  "our papers": "source generated",
  "CORD, possibly seen in training": "source cord",
  FATURA: "source fatura",
};

describe.each(["calibration", "test"])("A and B on %s", (split) => {
  const report = together(split);
  const committed = (name: string): string =>
    readFileSync(`evals/results/${name}`, "utf8");

  it("are counted again from what is committed", () => {
    for (const [name, found, table] of [
      ["together", report, togetherTable(report)],
      ["invented", inventedReport(split), inventedTable(inventedReport(split))],
      ["signals", signals(split), signalsTable(signals(split))],
    ] as const) {
      expect(committed(`${name}-${split}.json`), name).toBe(
        `${JSON.stringify(found, null, 1)}\n`,
      );
      expect(committed(`${name}-${split}.md`), name).toBe(table);
    }
  }, 600_000);

  it.each(["A", "B"])("%s has the shares its own results give", (reader) => {
    const results = JSON.parse(
      committed(`extractor-${reader.toLowerCase()}-${split}.json`),
    ) as Results;
    for (const [group, slice] of Object.entries(sliceOf)) {
      const own = results.splits[split]?.blocks[slice];
      expect(report.groups[group]?.shares[`${reader} right`], group).toEqual(
        own?.values,
      );
    }
  });

  it("has no wrong total of B's that core lets pass and that does not add up", () => {
    const readings = readingsOf(
      checkedPrediction(`evals/predictions/extractor-b-${split}.json`),
    );
    const members = entries().filter((entry) => entry.split === split);
    const unmarked = scorecards(members, readings, doubt(), threshold)
      .filter(({ id, scored }) =>
        scored.values.some(
          ({ path, verdict }) =>
            path === "total" &&
            verdict === "wrong" &&
            !readings.get(id)?.flagged.includes("total"),
        ),
      )
      .map(({ id }) => readings.get(id)?.document?.fields);
    expect(unmarked).toHaveLength(split === "test" ? 3 : 6);
    for (const fields of unmarked) {
      const [subtotal, tax, total] = [
        fields?.subtotal,
        fields?.tax,
        fields?.total,
      ].map((field) =>
        field?.status === "read" && field.value !== null
          ? (field.value as { minor: number }).minor
          : Number.NaN,
      );
      expect((subtotal ?? 0) + (tax ?? 0)).toBe(total);
    }
  });
});
