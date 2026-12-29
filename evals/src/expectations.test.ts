import { describe, expect, it } from "vitest";
import { bendNames, straight } from "./bends.ts";
import { caseFailures, cases, statisticsFailures } from "./expectations.ts";

describe("the thirty expectations worked out by hand", () => {
  it.each(cases.map((one) => [one.id, one] as const))(
    "%s comes out as written",
    (_, one) => {
      expect(caseFailures(one, straight)).toEqual([]);
    },
  );

  it("the statistics come out as written", () => {
    expect(statisticsFailures(straight)).toEqual([]);
  });
});

describe("twenty broken scorers", () => {
  it.each(bendNames.map((name) => [name] as const))(
    "%s fails at least three expectations",
    (name) => {
      const bends = new Set([name]);
      const failed =
        cases.filter((one) => caseFailures(one, bends).length > 0).length +
        statisticsFailures(bends).length;
      expect(failed).toBeGreaterThanOrEqual(3);
    },
  );
});
