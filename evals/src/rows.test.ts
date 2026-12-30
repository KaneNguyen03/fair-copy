import { describe, expect, it } from "vitest";
import { straight } from "./bends.ts";
import { assignment } from "@fair-copy/core";
import { scoreRows } from "./rows.ts";

const cell = (text: string, value: unknown) => ({
  status: "read",
  text,
  value,
});
const pens = {
  description: cell("Pens", "pens"),
  amount: cell("£5.00", { minor: 500, currency: "GBP" }),
};
const ink = {
  description: cell("Ink", "ink"),
  amount: cell("£30.00", { minor: 3000, currency: "GBP" }),
};

describe("pairing the rows", () => {
  it("finds the cheapest assignment of a square matrix", () => {
    expect(
      assignment([
        [4, 1, 3],
        [2, 0, 5],
        [3, 2, 2],
      ]),
    ).toEqual([1, 0, 2]);
  });

  it("pairs a truth row whose cells are all doubtful with its copy, and counts neither", () => {
    const rows = scoreRows(
      [pens, ink],
      [pens, ink],
      new Set(["row-1-description", "row-1-amount"]),
      straight,
    );
    expect(rows.truth.map((row) => row.pair)).toEqual([0, 1]);
    expect(rows.truth.map((row) => row.counted)).toEqual([true, false]);
    expect(rows.invented).toEqual([]);
    expect(rows.predicted).toBe(1);
  });

  it("leaves a predicted row with no right cell unpaired, as an invented row", () => {
    const rows = scoreRows([pens], [ink], new Set(), straight);
    expect(rows.truth[0]?.pair).toBeNull();
    expect(rows.invented).toEqual([0]);
  });
});
