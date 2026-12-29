import { describe, expect, it } from "vitest";
import { type CompareBendName, compareBendNames, level } from "./compare.ts";
import {
  comparisonFailures,
  decisionFailures,
  decisions,
  scenarioFailures,
  scenarios,
} from "./comparisons.ts";

const caughtBy: Record<CompareBendName, string> = {
  "pairing lost": "c02-one-more-bad-paper",
  "interval of the wrong figure": "c03-a-clear-drop",
  "document read by one dropped": "c05-papers-only-one-reader-read",
  "sign turned round": "c03-a-clear-drop",
  "threshold met by a rounding": "c12-a-threshold-met-by-a-rounding",
  "keys not checked": "c09-other-keys",
  "readability not checked": "c10-other-doubtful-values",
  "threshold not checked": "c11-another-threshold",
  "drop hidden by a field that rose": "c04-a-drop-hidden-by-a-field-that-rose",
  "party resampled by document": "c07-a-party-misread",
  "lower is better read as higher": "c06-an-error-that-rises",
  "small figures compared": "c08-too-few-papers",
  "confidence not asked for": "c13-the-first-reader-gives-no-confidence",
  "document silent error left out": "c15-papers-passed-with-a-fault",
  "other papers compared": "c16-other-papers-of-the-same-source",
  "buyer resampled by document": "c17-a-buyer-misread",
};

describe("comparisons worked out by hand", () => {
  it.each(scenarios.map((one) => [one.id, one] as const))(
    "%s comes out as written",
    (_, one) => {
      expect(scenarioFailures(one, level)).toEqual([]);
    },
  );

  it.each(decisions.map((one) => [one.id, one] as const))(
    "%s comes out as written",
    (_, one) => {
      expect(decisionFailures(one, level)).toEqual([]);
    },
  );
});

describe("sixteen broken comparisons", () => {
  it.each(compareBendNames.map((name) => [name, caughtBy[name]] as const))(
    "%s is caught by %s",
    (name, expectation) => {
      const failures = comparisonFailures(new Set([name]));
      expect(failures[expectation]).not.toEqual([]);
    },
  );
});
