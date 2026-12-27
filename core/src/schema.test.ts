import { describe, expect, it } from "vitest";
import cordReceipt from "./examples/cord-receipt.json" with { type: "json" };
import cordTotalOnly from "./examples/cord-total-only.json" with { type: "json" };
import fatura from "./examples/fatura-invoice.json" with { type: "json" };
import fcc from "./examples/fcc-invoice.json" with { type: "json" };
import generated from "./examples/generated-invoice.json" with { type: "json" };
import generatedOrder from "./examples/generated-order.json" with { type: "json" };
import ownReceipt from "./examples/own-receipt.json" with { type: "json" };
import printCapture from "./examples/print-capture-invoice.json" with { type: "json" };
import type { Document } from "./document.generated.ts";
import { notLookedFor } from "./reference.ts";
import {
  documentSchema,
  errorsAgainst,
  type SchemaNode,
  schemaErrors,
  schemaFormProblems,
} from "./schema-check.ts";

const examples = [
  cordReceipt,
  cordTotalOnly,
  fatura,
  fcc,
  generated,
  generatedOrder,
  ownReceipt,
  printCapture,
] as Document[];

const withField = (field: unknown) => ({
  ...cordTotalOnly,
  fields: { ...cordTotalOnly.fields, total: field },
});

describe("the document schema", () => {
  it("uses only the keywords its checker reads, and only in the forms it reads", () => {
    expect(schemaFormProblems(documentSchema)).toEqual([]);
  });

  it.each([
    ["a keyword the checker does not read", { format: "date" }],
    ["a sibling beside $ref", { $ref: "#/$defs/Text", minLength: 1 }],
    ["a sibling beside oneOf", { oneOf: [{ type: "string" }], maxLength: 3 }],
    ["a list as type", { type: ["string", "null"] }],
    ["an object in const", { const: { minor: 1 } }],
    ["a list in enum", { enum: [[1]] }],
    ["a schema as additionalProperties", { additionalProperties: {} }],
    ["a $ref that resolves to nothing", { $ref: "#/$defs/Nothing" }],
  ])("finds %s", (_, planted) => {
    const schema = {
      type: "object",
      properties: { planted },
    } as unknown as SchemaNode;
    expect(schemaFormProblems(schema)).toHaveLength(1);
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
    expect(cordTotalOnly.lineItems.status).toBe("absent");
  });

  it.each(examples.map((example) => [example.id, example] as const))(
    "marks in %s not-looked-for exactly the fields its source has no class for, or merges with another",
    (_, example) => {
      const allowed = notLookedFor[example.source];
      for (const [name, field] of Object.entries(example.fields)) {
        const key = name as keyof Document["fields"];
        const unlooked = field.status === "not-looked-for";
        if (allowed.fields.includes(key)) {
          expect(unlooked, `${example.id} ${name}`).toBe(true);
        } else if (!allowed.merged.includes(key)) {
          expect(unlooked, `${example.id} ${name}`).toBe(false);
        }
      }
      expect(example.lineItems.status === "not-looked-for").toBe(
        allowed.lineItems,
      );
      const rows =
        example.lineItems.status === "read" ? example.lineItems.rows : [];
      for (const row of rows) {
        for (const [name, cell] of Object.entries(row)) {
          if (name !== "at") {
            expect(
              (cell as { status: string }).status === "not-looked-for",
              `${example.id} row ${name}`,
            ).toBe(allowed.line.includes(name as "taxRate"));
          }
        }
      }
    },
  );

  it("holds no text that begins with its printed caption", () => {
    const caption =
      /^(?:\p{L}[\p{L}. /]*:|mst\b|mã số thuế|vat\b|tax\b|total\b|tổng|số tk|stk\b|no\.|invoice\b|date\b|iban\b|po\b|npwp\b|subtotal\b|thuế suất|gst\b)/iu;
    const texts =
      JSON.stringify(examples).match(/"text":"(?:[^"\\]|\\.)*"/gu) ?? [];
    expect(texts.length).toBeGreaterThan(50);
    for (const text of texts) {
      expect(JSON.parse(`{${text}}`).text).not.toMatch(caption);
    }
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

  it.each([
    ["a root __proto__", JSON.parse('{"__proto__": {"x": 1}}') as object, []],
    ["a root constructor", { constructor: 1 }, []],
    ["a toString inside a field", { toString: "x" }, ["fields", "total"]],
    [
      "a valueOf inside a money value",
      { valueOf: 1 },
      ["fields", "total", "value"],
    ],
    ["a hasOwnProperty inside a line", { hasOwnProperty: 1 }, ["lineItems"]],
  ])("refuses a key named after a prototype member: %s", (_, extra, path) => {
    const document = JSON.parse(JSON.stringify(cordReceipt)) as Record<
      string,
      unknown
    >;
    let target: Record<string, unknown> = document;
    for (const key of path) {
      target = target[key] as Record<string, unknown>;
    }
    Object.defineProperties(target, Object.getOwnPropertyDescriptors(extra));
    expect(schemaErrors(document)).not.toEqual([]);
  });

  it("refuses a required key that is only inherited, and a hole in a list", () => {
    const { currency, ...rest } = cordTotalOnly as Document;
    const inherited = Object.assign(
      Object.create({ currency }) as object,
      rest,
    );
    expect(schemaErrors(inherited)).toContain("$.currency is required");
    const receipt = cordReceipt as Document;
    const rows =
      receipt.lineItems.status === "read" ? receipt.lineItems.rows : [];
    const holed = [...rows];
    holed.length = rows.length + 1;
    holed.reverse();
    expect(
      schemaErrors({
        ...receipt,
        lineItems: { ...receipt.lineItems, rows: holed },
      }),
    ).not.toEqual([]);
    expect(
      schemaErrors({
        ...receipt,
        lineItems: { ...receipt.lineItems, rows: [] },
      }),
    ).not.toEqual([]);
  });

  it("checks one definition on its own", () => {
    expect(errorsAgainst("Money", { minor: 1, currency: "IDR" })).toEqual([]);
    expect(errorsAgainst("Money", { minor: 1.5, currency: "IDR" })).not.toEqual(
      [],
    );
    expect(errorsAgainst("toString", 1)).toEqual(["toString is not defined"]);
  });

  it("refuses a document without its currency or with an unknown source", () => {
    const withoutCurrency = Object.fromEntries(
      Object.entries(cordTotalOnly).filter(([key]) => key !== "currency"),
    );
    expect(schemaErrors(withoutCurrency)).toContain("$.currency is required");
    expect(schemaErrors({ ...cordTotalOnly, source: "sroie" })).not.toEqual([]);
  });
});
