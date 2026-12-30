import comparisons from "../fixtures/comparisons.json" with { type: "json" };
import {
  type CompareBends,
  type Comparison,
  compareRuns,
  comparisonTable,
  gated,
  type Line,
  type Refusal,
  type Run,
  worseBeyondHalfWidth,
} from "./compare.ts";
import type { Scored, Value } from "./document.ts";
import type { Basis } from "./score.ts";
import type { Scorecard } from "./summary.ts";

type ReaderSpec = {
  wrong?: Record<string, number[]>;
  unread?: number[];
  unsure?: number[];
  confident?: boolean;
  from?: number;
};

type Expected = {
  figure: string;
  verdict: string;
  difference?: number;
  interval?: number[];
  worse?: boolean;
  reason?: string;
};

export type Scenario = {
  id: string;
  documents: number;
  fields: string[];
  parties?: number[];
  buyers?: number[];
  a: ReaderSpec;
  b: ReaderSpec;
  basis?: { a?: Partial<Basis>; b?: Partial<Basis> };
  expect?: Expected[];
  failing?: string[];
  gate?: string[];
  refused?: string;
  neverSays?: string;
};

type Decision = {
  id: string;
  line: Pick<Line, "a" | "b" | "lower" | "upper" | "direction">;
  worse: boolean;
};

export const scenarios = comparisons.scenarios as unknown as Scenario[];
export const decisions = comparisons.decisions as unknown as Decision[];

const basis: Basis = {
  keys: { "test/generated": "the keys" },
  readability: "the doubtful values",
  threshold: 0.5,
};

const cardOf = (
  scenario: Scenario,
  spec: ReaderSpec,
  index: number,
): Scorecard => {
  const unread = (spec.unread ?? []).includes(index);
  const unsure = (spec.unsure ?? []).includes(index);
  const accepted = !unread && spec.confident !== false && !unsure;
  const values: Value[] = scenario.fields.map((field) => {
    const wrong = [
      ...(spec.wrong?.[field] ?? []),
      ...(spec.wrong?.["*"] ?? []),
    ].includes(index);
    return {
      path: field,
      field,
      verdict: unread ? "missing" : wrong ? "wrong" : "right",
      exact: null,
      confidence:
        unread || spec.confident === false ? null : unsure ? 0.3 : 0.9,
      accepted,
      refused: unread,
      untold: false,
      differs: false,
    };
  });
  const scored: Scored = {
    values,
    fields: {},
    cells: [],
    rows: { truth: 0, predicted: 0, right: 0, invented: 0 },
    invented: 0,
    empty: 0,
    doubtful: 0,
    stray: [],
    unchecked: 0,
    whole: values.every((value) => value.verdict === "right"),
    accepted,
  };
  const id = `paper-${String(index).padStart(2, "0")}`;
  return {
    id,
    source: "generated",
    language: "en",
    damage: null,
    supplier: `supplier-${scenario.parties?.[index] ?? index}`,
    buyer: `buyer-${scenario.buyers?.[index] ?? index}`,
    scored,
  };
};

export const runOf = (scenario: Scenario, side: "a" | "b"): Run => {
  const spec = scenario[side];
  const indexes = Array.from(
    { length: scenario.documents },
    (_, at) => at + (spec.from ?? 0),
  );
  return {
    reader: side,
    basis: { ...basis, ...(scenario.basis?.[side] ?? {}) },
    splits: {
      test: {
        cards: indexes.map((index) => cardOf(scenario, spec, index)),
        unread: indexes
          .filter((index) => (spec.unread ?? []).includes(index))
          .map((index) => `paper-${String(index).padStart(2, "0")}`),
      },
    },
  };
};

const near = (one: number | null | undefined, other: number): boolean =>
  one !== null && one !== undefined && Math.abs(one - other) < 0.00005;

export const compareScenario = (
  scenario: Scenario,
  bends: CompareBends,
): Comparison | Refusal =>
  compareRuns(runOf(scenario, "a"), runOf(scenario, "b"), bends);

export const scenarioFailures = (
  scenario: Scenario,
  bends: CompareBends,
): string[] => {
  const found = compareScenario(scenario, bends);
  if (scenario.refused !== undefined) {
    return "refused" in found &&
      found.refused.some((one) => one.includes(scenario.refused ?? ""))
      ? []
      : [`not refused for ${scenario.refused}`];
  }
  if ("refused" in found) {
    return [`refused: ${found.refused.join("; ")}`];
  }
  const failures: string[] = [];
  for (const wanted of scenario.expect ?? []) {
    const line = found.lines.find(
      (one) => one.slice === "all" && one.figure === wanted.figure,
    );
    if (line === undefined) {
      failures.push(`${wanted.figure}: no line`);
      continue;
    }
    if (line.verdict !== wanted.verdict) {
      failures.push(`${wanted.figure}: ${line.verdict} for ${wanted.verdict}`);
    }
    if (
      wanted.difference !== undefined &&
      !near(line.difference, wanted.difference)
    ) {
      failures.push(
        `${wanted.figure}: difference ${String(line.difference)} for ${wanted.difference}`,
      );
    }
    if (
      wanted.interval !== undefined &&
      (!near(line.lower, wanted.interval[0] ?? Number.NaN) ||
        !near(line.upper, wanted.interval[1] ?? Number.NaN))
    ) {
      failures.push(
        `${wanted.figure}: interval ${String(line.lower)} to ${String(line.upper)} for ${JSON.stringify(wanted.interval)}`,
      );
    }
    if (wanted.reason !== undefined && line.reason !== wanted.reason) {
      failures.push(
        `${wanted.figure}: ${String(line.reason)} for ${wanted.reason}`,
      );
    }
    if (wanted.worse !== undefined && line.worse !== wanted.worse) {
      failures.push(
        `${wanted.figure}: worse ${line.worse} for ${wanted.worse}`,
      );
    }
  }
  const lists = [
    ["failing", found.failing.filter((line) => line.slice === "all")],
    ["gate", found.gate.filter((line) => line.slice === gated.slice)],
  ] as const;
  for (const [name, lines] of lists) {
    const wanted = scenario[name];
    const given = JSON.stringify(lines.map((line) => line.figure).sort());
    if (wanted !== undefined && given !== JSON.stringify([...wanted].sort())) {
      failures.push(`${name} ${given} for ${JSON.stringify(wanted)}`);
    }
  }
  if (
    scenario.neverSays !== undefined &&
    new RegExp(`\\b${scenario.neverSays}\\b`, "iu").test(comparisonTable(found))
  ) {
    failures.push(`the table says ${scenario.neverSays}`);
  }
  return failures;
};

export const decisionFailures = (
  decision: Decision,
  bends: CompareBends,
): string[] =>
  worseBeyondHalfWidth(decision.line, bends) === decision.worse
    ? []
    : [`worse ${!decision.worse} for ${decision.worse}`];

export const comparisonFailures = (
  bends: CompareBends,
): Record<string, string[]> => ({
  ...Object.fromEntries(
    scenarios.map((scenario) => [
      scenario.id,
      scenarioFailures(scenario, bends),
    ]),
  ),
  ...Object.fromEntries(
    decisions.map((decision) => [
      decision.id,
      decisionFailures(decision, bends),
    ]),
  ),
});
