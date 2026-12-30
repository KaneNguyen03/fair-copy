import type { Document } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import { type AnyField, fieldNames } from "../evals/src/fields.ts";
import type { KeyEntry } from "../evals/src/score.ts";
import { givenOn } from "./invented.ts";
import { pairsOf } from "./together.ts";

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
