import { describe, expect, it } from "vitest";
import { fitting, shown } from "../evals/src/score.ts";
import {
  checkedPrediction,
  committed,
  entries,
  flaggedAgain,
  mappedPrediction,
} from "./score.ts";

type Files = {
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
  mkdtempSync: (prefix: string) => string;
};
type System = { tmpdir: () => string };
const filesWithoutNodeTypes = "node:fs";
const systemWithoutNodeTypes = "node:os";
const { readdirSync, readFileSync, writeFileSync, mkdtempSync }: Files =
  await import(filesWithoutNodeTypes);
const { tmpdir }: System = await import(systemWithoutNodeTypes);

describe("every printed number comes out again from what is committed", () => {
  it("scores the made readers, the spike and every committed prediction to the committed results", () => {
    for (const [path, text] of Object.entries(committed())) {
      expect(readFileSync(path, "utf8"), path).toBe(text);
    }
  }, 600_000);
});

describe("a printed share", () => {
  it("is rounded once, from its counts", () => {
    const interval = { lower: 0.8926, upper: 0.9284, by: "bootstrap" as const };
    expect(
      shown({
        right: 7570,
        of: 8296,
        documents: 300,
        parties: null,
        printed: true,
        approximate: false,
        share: 0.9125,
        interval,
        wilson: null,
      }),
    ).toBe("91.2% (89.3% to 92.8%)");
  });
});

describe("the answer keys", () => {
  const all = entries();

  it("keep the 29 receipts of the spike out of every fit", () => {
    const left = all.filter((entry) => !entry.fit);
    expect(left).toHaveLength(29);
    expect(
      new Set(left.map((entry) => `${entry.source} ${entry.split}`)),
    ).toEqual(new Set(["cord calibration"]));
    expect(fitting(all)).toHaveLength(all.length - 29);
  });

  it("hold no text of a CORD receipt", () => {
    const texts = all
      .filter((entry) => entry.source === "cord")
      .flatMap(
        (entry) => JSON.stringify(entry.truth).match(/"text":"[^"]*"/gu) ?? [],
      );
    const worded = texts.filter((text) => text !== '"text":"withheld"');
    expect(worded).toEqual([]);
    expect(texts.length).toBeGreaterThan(0);
  });
});

describe("the flags of the committed readings", () => {
  const names = readdirSync("evals/predictions").filter(
    (name) => !name.startsWith("notabench-"),
  );

  it.each(names)("hold what core's rules give on %s", (name) => {
    const { documents } = checkedPrediction(`evals/predictions/${name}`);
    const lost = documents.flatMap((one) =>
      one.document === undefined
        ? []
        : flaggedAgain(one.document)
            .filter((path) => !one.flagged?.includes(path))
            .map((path) => `${one.id} ${path}`),
    );
    expect(lost).toEqual([]);
  });
});

describe("the mapper's readings", () => {
  const field = (text: string) => ({ status: "read", text, at: [] });
  const absent = { status: "absent" };
  const mapped = (source: string, one: object) => {
    const path = `${mkdtempSync(`${tmpdir()}/mapped-`)}/run.json`;
    writeFileSync(
      path,
      JSON.stringify({
        mode: "rules",
        rules: "0".repeat(64),
        rulesVersion: 1,
        breakRate: 0,
        documents: [
          {
            id: "one",
            source,
            pages: [{ sha256: "a label", bytes: 1 }],
            draft: one,
          },
        ],
      }),
    );
    return mappedPrediction(path, "a commit", "a mapper").documents[0];
  };
  const draft = (source: string) => ({
    schemaVersion: 1,
    id: `${source}-one`,
    source,
    kind: "receipt",
    locale: "id-ID",
    country: "ID",
    currency: "IDR",
    pageCount: 1,
    fields: Object.fromEntries(
      [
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
      ].map((name) => [
        name,
        name === "supplierName"
          ? field("A made-up shop")
          : name === "total"
            ? field("45.000")
            : absent,
      ]),
    ),
    lineItems: {
      status: "read",
      rows: [
        {
          description: field("A made-up dish"),
          quantity: field("1"),
          unitPrice: absent,
          discount: absent,
          taxRate: absent,
          amount: field("45.000"),
          at: [],
        },
      ],
      at: [],
    },
  });

  it("leave CORD with every text withheld and every value kept", () => {
    const path = `${mkdtempSync(`${tmpdir()}/mapped-`)}/run.json`;
    writeFileSync(
      path,
      JSON.stringify({
        mode: "rules",
        rules: "0".repeat(64),
        rulesVersion: 1,
        breakRate: 0,
        documents: ["cord", "generated"].map((source) => ({
          id: `${source}-one`,
          source,
          pages: [{ sha256: "a label", bytes: 1 }],
          draft: draft(source),
        })),
      }),
    );
    const prediction = mappedPrediction(path, "a commit", "a mapper");
    const [cord, generated] = prediction.documents.map((one) =>
      JSON.stringify(one.document),
    );
    expect(cord?.match(/"text":"(?!withheld)[^"]*"/gu)).toBeNull();
    expect(cord).not.toContain("made-up");
    expect(cord).toContain('"minor":4500000');
    expect(generated).toContain("A made-up shop");
  });

  it("withhold an amount of a receipt from 100 million on", () => {
    const paper = draft("cord");
    const amounts = (text: string) =>
      mapped("cord", {
        ...paper,
        fields: { ...paper.fields, total: field(text) },
        lineItems: {
          ...paper.lineItems,
          rows: paper.lineItems.rows.map((row) => ({
            ...row,
            unitPrice: field(text),
          })),
        },
      })?.document;
    const kept = JSON.stringify(amounts("99.999.999"));
    expect(kept).toContain('"minor":9999999900');
    expect(kept).toContain('"micro":99999999000000');
    const held = JSON.stringify(amounts("100.000.000"));
    expect(held).not.toContain("10000000000");
    expect(held).not.toContain("100.000.000");
  });

  it("carry the flags of the header beside those of the lines", () => {
    const paper = draft("generated");
    const contradicted = {
      ...paper,
      fields: {
        ...paper.fields,
        subtotal: field("45.000"),
        tax: field("4.500"),
        total: field("6.000"),
        issueDate: field("12/05/2026"),
        dueDate: field("02/05/2026"),
      },
      lineItems: {
        ...paper.lineItems,
        rows: paper.lineItems.rows.map((row) => ({
          ...row,
          unitPrice: field("40.000"),
        })),
      },
    };
    expect(mapped("generated", contradicted)?.flagged?.toSorted()).toEqual([
      "dueDate",
      "issueDate",
      "lineItems.0.amount",
      "lineItems.0.quantity",
      "lineItems.0.unitPrice",
      "subtotal",
      "tax",
      "total",
    ]);
  });
});
