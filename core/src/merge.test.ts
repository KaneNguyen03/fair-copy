import { describe, expect, it } from "vitest";
import { confidenceOf, evidenceOf, passes } from "./confidence.ts";
import type { Document } from "./document.generated.ts";
import { type Merged, merge } from "./merge.ts";
import type { Flag } from "./rules.ts";
import { schemaErrors } from "./schema-check.ts";

type Field = Record<string, unknown>;

const absent: Field = { status: "absent" };
const text = (value: string): Field => ({
  status: "read",
  text: value,
  value: value.toLowerCase(),
  at: [],
});
const code = (value: string): Field => ({
  status: "read",
  text: value,
  value,
  at: [],
});
const pounds = (minor: number): Field => ({
  status: "read",
  text: `£${(minor / 100).toFixed(2)}`,
  value: { minor, currency: "GBP" },
  at: [],
});
const count = (many: number): Field => ({
  status: "read",
  text: String(many),
  value: { milli: many * 1000 },
  at: [],
});
const invalid = (words: string): Field => ({
  status: "read",
  text: words,
  value: null,
  issue: "invalid",
  reason: "is not an amount",
  at: [],
});

const names = [
  "supplierName",
  "supplierTaxId",
  "supplierAddress",
  "buyerName",
  "buyerTaxId",
  "buyerAddress",
  "series",
  "number",
  "issueDate",
  "dueDate",
  "poNumber",
  "periodStart",
  "periodEnd",
  "currency",
  "subtotal",
  "discount",
  "taxRate",
  "tax",
  "serviceCharge",
  "rounding",
  "total",
  "amountDue",
  "bankAccount",
];

const line = (name: string, many: number, minor: number): Field => ({
  description: text(name),
  quantity: count(many),
  unitPrice: absent,
  discount: absent,
  taxRate: absent,
  amount: pounds(minor),
  at: [],
});

const paper = (fields: Record<string, Field>, rows: Field[] = []): Document =>
  ({
    schemaVersion: 1,
    id: "generated-invented",
    source: "generated",
    kind: "invoice",
    locale: "en-GB",
    country: "GB",
    currency: "GBP",
    pageCount: 1,
    fields: {
      ...Object.fromEntries(names.map((name) => [name, absent])),
      ...fields,
    },
    lineItems: rows.length === 0 ? absent : { status: "read", rows, at: [] },
  }) as unknown as Document;

const merged = (...given: Parameters<typeof merge>): Merged => {
  const found = merge(...given);
  if (found === null) {
    throw new Error("nothing merged");
  }
  expect(schemaErrors(found.document)).toEqual([]);
  return found;
};

const placeAt = (found: Merged, path: string) =>
  found.places.find((place) => place.path === path);

const rowsOf = ({ document }: Merged): string[] =>
  document.lineItems.status === "read"
    ? document.lineItems.rows.map((row) =>
        [row.description, row.quantity, row.amount]
          .map((cell) => ("text" in cell ? cell.text : cell.status))
          .join(" "),
      )
    : [];

describe("two readings merged", () => {
  const a = paper({
    supplierName: text("O’Neill  Row"),
    number: code("INV1"),
    total: pounds(1000),
    subtotal: pounds(900),
    tax: invalid("1O"),
  });
  const b = paper({
    supplierName: text("O'Neill Row"),
    number: code("INV7"),
    total: pounds(1000),
    dueDate: { status: "read", text: "1 May", value: "2026-05-01", at: [] },
    tax: pounds(100),
    rounding: invalid("null."),
  });

  it("folds a comma between the parts of an address and nowhere else", () => {
    const found = merged(
      paper(
        {
          supplierAddress: text("4 Quay Street, Leith"),
          supplierName: text("Harbour, Row"),
        },
        [line("Afternoon,tea", 1, 500)],
      ),
      paper(
        {
          supplierAddress: text("4 Quay Street Leith"),
          supplierName: text("Harbour Row"),
        },
        [line("Afternoon tea", 1, 500)],
      ),
    );
    expect(placeAt(found, "supplierAddress")?.situation).toBe("same");
    expect(placeAt(found, "supplierName")?.situation).toBe("differ");
    expect(placeAt(found, "lineItems.0.description")?.situation).toBe("differ");
  });

  it("say of each place who gives what", () => {
    const found = merged(a, b);
    expect(
      Object.fromEntries(
        found.places.map(({ path, situation, taken }) => [
          path,
          `${situation}: ${taken}`,
        ]),
      ),
    ).toEqual({
      supplierName: "same: A",
      number: "differ: A",
      dueDate: "only B: B",
      subtotal: "only A: A",
      tax: "only B: B",
      total: "same: A",
    });
    expect(found.document.fields.number).toMatchObject({ text: "INV1" });
    expect(found.document.fields.rounding).toMatchObject({ value: null });
  });

  it("ask with both readings and never say the paper has none", () => {
    const found = merged(a, b, {
      "code, differ": "ask",
      "date, only B": "ask",
      "sum, only A": "B",
    });
    expect(found.document.fields.number).toMatchObject({
      status: "read",
      value: null,
      issue: "ambiguous",
      candidates: ["INV1", "INV7"],
    });
    expect(found.document.fields.dueDate).toMatchObject({
      status: "read",
      text: "1 May",
      value: null,
      issue: "invalid",
    });
  });

  it("stand on one reader where the other gave nothing", () => {
    expect(merge(null, null)).toBeNull();
    const alone = merged(a, null);
    expect(new Set(alone.places.map(({ situation }) => situation))).toEqual(
      new Set(["only A"]),
    );
    expect(merged(null, b).document.fields.total).toEqual(pounds(1000));
  });
});

describe("the lines of two readings", () => {
  const goods: [string, number, number][] = [
    ["Tea", 2, 300],
    ["Milk", 3, 450],
    ["Bread", 1, 220],
    ["Salt", 5, 95],
  ];
  const whole = goods.map((one) => line(...one));

  it("pair by their figures when one table slid by a line", () => {
    const slid = [
      line("Tea", 3, 450),
      line("Milk", 1, 220),
      line("Bread", 5, 95),
    ];
    const found = merged(paper({}, whole), paper({}, slid));
    expect(rowsOf(found)).toEqual(rowsOf(merged(paper({}, whole), null)));
    expect(placeAt(found, "lineItems.1.amount")).toMatchObject({
      situation: "same",
      b: "lineItems.0.amount",
    });
    expect(placeAt(found, "lineItems.1.description")?.situation).toBe("differ");
    expect(placeAt(found, "lineItems.0.amount")?.situation).toBe("only A");
  });

  it("keep a line one reader alone gives, after the line before it", () => {
    const withCoal = [
      ...whole.slice(0, 2),
      line("Coal", 9, 999),
      ...whole.slice(2),
    ];
    const found = merged(paper({}, whole), paper({}, withCoal));
    expect(rowsOf(found)[2]).toBe("Coal 9 £9.99");
    expect(placeAt(found, "lineItems.2.amount")).toMatchObject({
      situation: "only B",
      a: null,
      b: "lineItems.2.amount",
    });
    expect(placeAt(found, "lineItems.3.amount")).toMatchObject({
      situation: "same",
      a: "lineItems.2.amount",
      b: "lineItems.3.amount",
    });
    const first = [line("Coal", 9, 999), ...whole];
    expect(rowsOf(merged(paper({}, whole), paper({}, first)))[0]).toBe(
      "Coal 9 £9.99",
    );
  });
});

describe("what a confidence is made of", () => {
  const a = paper({
    subtotal: pounds(900),
    tax: pounds(100),
    total: pounds(1100),
    number: code("INV1"),
  });
  const b = paper({
    subtotal: pounds(900),
    tax: pounds(200),
    total: pounds(1100),
    number: code("INV1"),
  });
  const flag = (...fields: string[]): Flag => ({
    rule: "total-arithmetic",
    fields: fields.map((name) => `fields.${name}`),
    reason: "",
    detail: "",
  });
  const figures = { total: [0.9, 0.9, 1], number: [0.5], tax: [0.2, 0.3, 0.4] };
  const signsOf = (flags: Flag[], other = b) =>
    Object.fromEntries(
      evidenceOf(merged(a, other), flags, figures, figures).map((one) => [
        one.path,
        one,
      ]),
    );

  it("tells a mark in dispute from a paper that contradicts itself", () => {
    const disputed = signsOf([flag("subtotal", "tax", "total")]);
    expect(disputed["total"]?.disputed).toBe(true);
    expect(disputed["number"]?.disputed).toBe(false);
    const alike = signsOf([flag("subtotal", "tax", "total")], a);
    expect(alike["total"]?.disputed).toBe(false);
    expect(alike["total"]?.signs).toMatchObject({
      "a mark whose parts both read alike": 1,
    });
    expect(passes("agreement", disputed["total"] as never)).toBe(true);
    expect(passes("three lines", disputed["total"] as never)).toBe(false);
    expect(passes("three lines", alike["total"] as never)).toBe(true);
    expect(passes("agreement", disputed["tax"] as never)).toBe(false);
  });

  it("takes each reader's figure for its own value only", () => {
    const { tax, total } = signsOf([]);
    expect(total?.signs["A's lowest score"]).toBeCloseTo(Math.log(9) / 3, 10);
    expect(tax?.signs).toMatchObject({
      "A's lowest score": Math.log(0.25) / 3,
      "the other reader's own figure, where they differ": Math.log(0.25) / 3,
    });
    expect(tax?.signs).not.toHaveProperty(
      "B's lowest probability inside the value",
    );
  });

  it("is the weighed sum, or one of two shares", () => {
    const { total, tax } = signsOf([]);
    const shares = { passing: 0.99, others: 0.6, weights: { base: 0 } };
    expect(
      confidenceOf({ trust: "agreement", ...shares }, total as never),
    ).toBe(0.99);
    expect(
      confidenceOf({ trust: "three lines", ...shares }, tax as never),
    ).toBe(0.6);
    expect(
      confidenceOf(
        {
          trust: "fit",
          ...shares,
          weights: { base: 1, "the readers differ": -3 },
        },
        tax as never,
      ),
    ).toBeCloseTo(1 / (1 + Math.exp(2)), 10);
  });
});
