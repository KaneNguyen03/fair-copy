import { type Document, merge, readField } from "@fair-copy/core";
import {
  type Given,
  inWords,
  type Paper,
  paperFrom,
  type Reason,
  reconcile,
  type Records,
  withinOneLetter,
} from "@fair-copy/core/reconcile";
import { describe, expect, it } from "vitest";
import fixture from "../fixtures/reconcile.json" with { type: "json" };
import { cellNames, fieldNames } from "./fields.ts";

const shop = fixture.shop as Records;

const given = <T>(value: unknown): Given<T> =>
  value === null
    ? { state: "nothing" }
    : typeof value === "object" && "a" in value
      ? { state: "question", ...(value as { a: T | null; b: T | null }) }
      : { state: "accepted", value: value as T };

const paperOf = (changed: Record<string, unknown>): Paper => {
  const { quantities, ...values } = { ...fixture.usual, ...changed };
  return {
    ...Object.fromEntries(
      Object.entries(values).map(([name, value]) => [name, given(value)]),
    ),
    quantities: (quantities as unknown[]).map((one) => given<number>(one)),
  } as Paper;
};

const named = ({ level, rule, state }: Reason): string =>
  `${level}: ${rule}${state === "told" ? "" : `, ${state}`}`;

const decided = (changed: Record<string, unknown>) =>
  reconcile(paperOf(changed), shop);

describe("the engine", () => {
  it.each(fixture.cases)("$id", ({ paper, decision, reasons }) => {
    const found = decided(paper);
    expect(found.reasons.map(named)).toEqual(reasons);
    expect(found.decision).toBe(decision);
  });

  it("names the rules that did not run when the supplier cannot be told", () => {
    const unknown = { supplierTaxId: null, supplierName: { a: "x", b: "y" } };
    expect(decided(unknown).reasons[0]?.unchecked).toEqual([
      "bank account",
      "duplicate",
      "purchase order",
      "amount",
      "line items",
    ]);
    const nobody = { supplierTaxId: null, supplierName: "nobody at all" };
    expect(decided(nobody).reasons[0]?.unchecked).toHaveLength(5);
    const doubtful = { ...unknown, bankAccount: { a: null, b: null } };
    const [account, supplier] = decided(doubtful).reasons;
    expect(account?.rule).toBe("bank account");
    expect(supplier?.unchecked).not.toContain("bank account");
  });

  it("says when one reading of an account is the record's", () => {
    const fits = (a: string | null, b: string | null) =>
      decided({ bankAccount: { a, b } }).reasons[0]?.oneReadingFits;
    expect(fits("GB99AAAA0001", "GB11AAAA0001")).toBe(true);
    expect(fits("GB99AAAA0001", null)).toBe(false);
  });

  it("waits for the values its rules need and for no other", () => {
    const waits = (changed: Record<string, unknown>) =>
      decided(changed).reasons.flatMap(({ waitsFor }) => waitsFor);
    expect(waits({ supplierName: { a: "x", b: "y" } })).toEqual([]);
    expect(waits({ number: { a: "X", b: "Y" }, issueDate: null })).toEqual([
      "number",
      "issueDate",
    ]);
    expect(waits({ supplierTaxId: null, supplierName: null })).toEqual([
      "supplierTaxId",
      "supplierName",
    ]);
  });

  it("tells a clerk what the paper says, what the record says and what to do", () => {
    const words = (changed: Record<string, unknown>) =>
      decided(changed).reasons.map(inWords);
    expect(
      words({ bankAccount: { a: "GB11AAAA0001", b: "GB99AAAA0001" } }),
    ).toEqual([
      "bank account, in doubt: one reading is the record's account. The paper: A reads GB11AAAA0001, B reads GB99AAAA0001. The record: GB11AAAA0001 (supplier 1). Please check the bank account.",
    ]);
    expect(words({ supplierTaxId: null, supplierName: null })).toEqual([
      "supplier, not told. The paper: tax number nothing; name nothing. The record: nobody. Please check the supplier's tax number, the supplier's name. Not checked: bank account, duplicate, purchase order, amount, line items.",
    ]);
  });

  it("links the earlier invoice and the order it speaks of", () => {
    expect(decided({ number: "INV7" }).reasons[0]?.id).toBe("invoice 20");
    expect(decided({ poNumber: "PO2" }).reasons[0]?.id).toBe("order 11");
  });
});

type Printed = string | null | { unreadable: true };
type Texts = Record<string, Printed | Printed[]>;

const readings = { locale: "en-GB", currency: "GBP", country: "GB" } as const;

const fieldOf = (name: string, printed: Printed) =>
  printed === null
    ? { status: "absent" }
    : typeof printed === "string"
      ? readField(name, printed, readings, [])
      : { status: "unreadable" };

const documentOf = ({ quantities, ...texts }: Texts): Document => {
  const blank = (names: readonly string[]) =>
    Object.fromEntries(names.map((name) => [name, fieldOf(name, null)]));
  return {
    fields: {
      ...blank(fieldNames),
      ...Object.fromEntries(
        Object.entries(texts).map(([name, one]) => [
          name,
          fieldOf(name, one as Printed),
        ]),
      ),
    },
    lineItems: {
      status: "read",
      rows: (quantities as Printed[]).map((one) => ({
        ...blank(cellNames),
        quantity: fieldOf("quantity", one),
      })),
    },
  } as unknown as Document;
};

describe("a paper as it is printed", () => {
  const { usual, accounts, cases } = fixture.printed;
  const recordsWith = (kept: string | undefined): Records => ({
    ...shop,
    suppliers: shop.suppliers.map((one) => ({
      ...one,
      bankAccount:
        kept ??
        (accounts as Record<string, string>)[String(one.id)] ??
        one.bankAccount,
    })),
  });

  it.each(cases)("$id", ({ paper, decision, reasons, ...more }) => {
    const [a, b] = [{}, "b" in more ? more.b : {}].map((other) =>
      documentOf({ ...usual, ...paper, ...other } as Texts),
    ) as [Document, Document];
    const merged = merge(a, b);
    if (merged === null) {
      throw new Error("no paper");
    }
    const alike = new Set(
      merged.places.flatMap(({ path, situation }) =>
        situation === "same" ? [path] : [],
      ),
    );
    const found = reconcile(
      paperFrom(merged, a, b, (path) => alike.has(path)),
      recordsWith("record" in more ? more.record : undefined),
    );
    expect(found.decision).toBe(decision);
    const told = found.reasons.filter(
      ({ level }) => decision !== "on hold" || level === "hold",
    );
    expect(told.map(named)).toEqual(reasons);
    const first = told[0] === undefined ? "" : inWords(told[0]);
    for (const words of "words" in more ? (more.words as string[]) : []) {
      expect(first).toContain(words);
    }
    for (const words of "not" in more ? more.not : []) {
      expect(first).not.toContain(words);
    }
  });
});

describe("a name within one letter", () => {
  it.each([
    ["cedar", "cedar", true],
    ["cedar", "cedas", true],
    ["cedar", "ceda", true],
    ["cedar", "cedarr", true],
    ["cedar", "cdear", false],
    ["cedar", "cadas", false],
    ["đà", "da", false],
    ["aa", "a", true],
    ["", "ab", false],
  ])("%s and %s: %s", (one, other, near) => {
    expect(withinOneLetter(one, other)).toBe(near);
    expect(withinOneLetter(other, one)).toBe(near);
  });
});
