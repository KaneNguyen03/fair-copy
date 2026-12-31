import {
  type Given,
  type Paper,
  type Reason,
  reconcile,
  type Records,
  withinOneLetter,
} from "@fair-copy/core/reconcile";
import { describe, expect, it } from "vitest";
import fixture from "../fixtures/reconcile.json" with { type: "json" };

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

  it("links the earlier invoice and the order it speaks of", () => {
    expect(decided({ number: "INV7" }).reasons[0]?.id).toBe("invoice 20");
    expect(decided({ poNumber: "PO2" }).reasons[0]?.id).toBe("order 11");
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
