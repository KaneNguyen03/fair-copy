import { describe, expect, it } from "vitest";
import cordReceipt from "./examples/cord-receipt.json" with { type: "json" };
import cordTotalOnly from "./examples/cord-total-only.json" with { type: "json" };
import fatura from "./examples/fatura-invoice.json" with { type: "json" };
import fcc from "./examples/fcc-invoice.json" with { type: "json" };
import generated from "./examples/generated-invoice.json" with { type: "json" };
import ownReceipt from "./examples/own-receipt.json" with { type: "json" };
import printCapture from "./examples/print-capture-invoice.json" with { type: "json" };
import {
  documentSchema,
  schemaErrors,
  supportedKeywords,
} from "./schema-check.ts";

const examples = [
  cordReceipt,
  cordTotalOnly,
  fatura,
  fcc,
  generated,
  ownReceipt,
  printCapture,
];

const keywordsIn = (node: unknown, inside = ""): string[] => {
  if (Array.isArray(node)) {
    return node.flatMap((item) => keywordsIn(item));
  }
  if (typeof node !== "object" || node === null) {
    return [];
  }
  return Object.entries(node).flatMap(([key, value]) => [
    ...(inside === "properties" || inside === "$defs" ? [] : [key]),
    ...(key === "const" || key === "enum" ? [] : keywordsIn(value, key)),
  ]);
};

const withField = (field: unknown) => ({
  ...cordTotalOnly,
  fields: { ...cordTotalOnly.fields, total: field },
});

describe("the document schema", () => {
  it("uses only the keywords its checker reads", () => {
    expect(
      keywordsIn(documentSchema).filter((key) => !supportedKeywords.has(key)),
    ).toEqual([]);
  });

  it("holds one valid example for each source of plan section 4", () => {
    expect(new Set(examples.map((example) => example.source))).toEqual(
      new Set(documentSchema.$defs.Source?.enum),
    );
    for (const example of examples) {
      expect(schemaErrors(example), example.id).toEqual([]);
    }
  });

  it("expresses a receipt that carries a total only", () => {
    const read = Object.values(cordTotalOnly.fields).filter(
      (field) => field.status === "read",
    );
    expect(read).toHaveLength(1);
    expect(cordTotalOnly.lineItems.status).toBe("not-looked-for");
  });

  it("keeps absent, unreadable and not looked for apart", () => {
    expect(schemaErrors(withField({ status: "absent" }))).toEqual([]);
    expect(schemaErrors(withField({ status: "not-looked-for" }))).toEqual([]);
    expect(schemaErrors(withField({ status: "unreadable", at: [] }))).toEqual(
      [],
    );
    expect(schemaErrors(withField({ status: "unreadable" }))).not.toEqual([]);
    expect(schemaErrors(withField({ status: "absent", at: [] }))).not.toEqual(
      [],
    );
    expect(schemaErrors(withField({ status: "missing" }))).not.toEqual([]);
  });

  it.each([
    [
      "a read field without its text",
      { status: "read", value: { minor: 1, currency: "IDR" }, at: [] },
    ],
    [
      "an amount in a currency outside the table",
      {
        status: "read",
        text: "¥5",
        value: { minor: 5, currency: "JPY" },
        at: [],
      },
    ],
    [
      "an amount that is not an integer of minor units",
      {
        status: "read",
        text: "1.5",
        value: { minor: 1.5, currency: "IDR" },
        at: [],
      },
    ],
    [
      "an ambiguous reading with one candidate",
      {
        status: "read",
        text: "1.234",
        value: null,
        issue: "ambiguous",
        candidates: [{ minor: 1, currency: "IDR" }],
        at: [],
      },
    ],
    [
      "an invalid reading without its reason",
      { status: "read", text: "abc", value: null, issue: "invalid", at: [] },
    ],
    [
      "a box outside the page",
      {
        status: "read",
        text: "Rp 1",
        value: { minor: 100, currency: "IDR" },
        at: [{ page: 1, box: [0, 0, 1.2, 1] }],
      },
    ],
    [
      "a field with a property the schema does not name",
      { status: "absent", note: "free text" },
    ],
  ])("refuses %s", (_, field) => {
    expect(schemaErrors(withField(field))).not.toEqual([]);
  });

  it("refuses a document without its currency or with an unknown source", () => {
    const withoutCurrency = Object.fromEntries(
      Object.entries(cordTotalOnly).filter(([key]) => key !== "currency"),
    );
    expect(schemaErrors(withoutCurrency)).toContain("$.currency is required");
    expect(schemaErrors({ ...cordTotalOnly, source: "sroie" })).not.toEqual([]);
  });
});
