import {
  type Decision,
  type Given,
  type Input,
  type Paper,
  type Reason,
  reconcile,
  type Reconciled,
  type Records,
} from "@fair-copy/core/reconcile";
import { straight } from "./bends.ts";
import {
  type Interval,
  percentiles,
  resampled,
  share,
  type Unit,
  wilson,
} from "./intervals.ts";

export type Case = {
  id: string;
  po: string;
  amount: string;
  bank: string;
  duplicate: string;
  decision: Decision;
  reasons: string[];
};
export const ownRules = ["bank account", "duplicate"] as const;
export type OwnRule = (typeof ownRules)[number];

export const casesIn = ({ bank, duplicate }: Case): OwnRule[] => [
  ...(bank === "changed" ? (["bank account"] as const) : []),
  ...(["number", "seven days"].includes(duplicate)
    ? (["duplicate"] as const)
    : []),
];

export const unread: Paper = {
  supplierTaxId: { state: "nothing" },
  supplierName: { state: "nothing" },
  bankAccount: { state: "nothing" },
  number: { state: "nothing" },
  issueDate: { state: "nothing" },
  total: { state: "nothing" },
  poNumber: { state: "nothing" },
  quantities: [],
};

const same = (one: unknown, other: unknown): boolean =>
  JSON.stringify(one) === JSON.stringify(other);

const valueIn = <T>(given: Given<T> | undefined): T | null =>
  given?.state === "accepted" ? given.value : null;

export const waiting = (reasons: readonly Reason[]): Input[] => [
  ...new Set(reasons.flatMap(({ waitsFor }) => waitsFor)),
];

export type Asked = { input: Input; questions: number; neitherRight: number };

const givensOf = (paper: Paper, input: Input): Given<unknown>[] => {
  const given = paper[input];
  return Array.isArray(given) ? given : [given];
};

const fits = (given: Given<unknown>, truth: unknown): boolean =>
  given.state === "question"
    ? same(given.a, truth) || same(given.b, truth)
    : same(valueIn(given), truth);

const askedAbout = (paper: Paper, input: Input, truth: Paper): Asked => {
  const [givens, truths] = [givensOf(paper, input), givensOf(truth, input)];
  if (givens.length !== truths.length) {
    return { input, questions: 1, neitherRight: 1 };
  }
  const open = givens.flatMap((given, at) =>
    given.state === "accepted" ? [] : [fits(given, valueIn(truths[at]))],
  );
  return {
    input,
    questions: open.length,
    neitherRight: open.filter((right) => !right).length,
  };
};

export type Clerk = "answers rightly" | "follows A" | "follows B";

const chosen = <T>(
  given: Given<T>,
  truth: T | null,
  clerk: Clerk,
): Given<T> => {
  const settled = (value: T | null): Given<T> =>
    value === null ? { state: "nothing" } : { state: "accepted", value };
  if (clerk === "answers rightly") {
    return settled(truth);
  }
  if (given.state !== "question") {
    return given;
  }
  return settled(
    fits(given, truth) ? truth : clerk === "follows A" ? given.a : given.b,
  );
};

const answered = (
  paper: Paper,
  input: Input,
  truth: Paper,
  clerk: Clerk,
): Paper => {
  if (input !== "quantities") {
    return {
      ...paper,
      [input]: chosen<unknown>(
        paper[input],
        valueIn<unknown>(truth[input]),
        clerk,
      ),
    };
  }
  if (paper.quantities.length !== truth.quantities.length) {
    return clerk === "answers rightly"
      ? { ...paper, quantities: truth.quantities }
      : paper;
  }
  return {
    ...paper,
    quantities: paper.quantities.map((given, at) =>
      given.state === "accepted"
        ? given
        : chosen(given, valueIn(truth.quantities[at]), clerk),
    ),
  };
};

export type Answered = Reconciled & { asked: Asked[] };

export const afterTheAnswers = (
  paper: Paper,
  records: Records,
  truth: Paper,
  clerk: Clerk,
): Answered => {
  const asked: Asked[] = [];
  let now = paper;
  for (;;) {
    const found = reconcile(now, records);
    const next = waiting(found.reasons).filter(
      (input) => !asked.some((one) => one.input === input),
    );
    if (next.length === 0) {
      return { ...found, asked };
    }
    for (const input of next) {
      asked.push(askedAbout(now, input, truth));
      now = answered(now, input, truth, clerk);
    }
  }
};

export type Outcome = {
  id: string;
  round: string;
  supplier: string;
  language: string;
  layout: string;
  doubtful: boolean;
  of: Case;
  found: Reconciled;
};

export const caught = ({ reasons }: Reconciled, rule: OwnRule): boolean =>
  reasons.some((one) => one.rule === rule && one.level === "hold");

const caughtSurely = ({ reasons }: Reconciled, rule: OwnRule): boolean =>
  reasons.some(
    (one) => one.rule === rule && one.level === "hold" && one.state === "told",
  );

export const named = ({ reasons }: Reconciled, rule: OwnRule): boolean =>
  reasons.some(
    (one) =>
      (one.rule === rule && one.state !== "told") ||
      one.unchecked.includes(rule),
  );

export const reasonNames = (reasons: readonly Reason[]): string[] => [
  ...new Set(reasons.map(({ rule }) => rule)),
];

export type Figure = {
  right: number;
  of: number;
  share: number | null;
  papers: number;
  suppliers: number;
  byPaper: Interval | null;
  bySupplier: Interval | null;
};

const drawn = (units: readonly Unit[], name: string): Interval => {
  const right = units.reduce((sum, unit) => sum + unit.right, 0);
  const of = units.reduce((sum, unit) => sum + unit.of, 0);
  if (right === 0 || right === of) {
    return wilson(right === 0 ? 0 : units.length, units.length);
  }
  const [lower, upper] = percentiles(resampled(units, name, straight));
  return { lower, upper, by: "bootstrap" };
};

export const figure = (
  outcomes: readonly Outcome[],
  what: (one: Outcome) => boolean,
  name: string,
): Figure => {
  const units = (key: "id" | "supplier"): Unit[] => {
    const found = new Map<string, Unit>();
    for (const one of outcomes) {
      const unit = found.get(one[key]) ?? { right: 0, of: 0 };
      found.set(one[key], {
        right: unit.right + (what(one) ? 1 : 0),
        of: unit.of + 1,
      });
    }
    return [...found.values()];
  };
  const [papers, suppliers] = [units("id"), units("supplier")];
  const none = outcomes.length === 0;
  return {
    right: outcomes.filter(what).length,
    of: outcomes.length,
    share: none ? null : share(papers),
    papers: papers.length,
    suppliers: suppliers.length,
    byPaper: none ? null : drawn(papers, `${name}/by paper`),
    bySupplier: none ? null : drawn(suppliers, `${name}/by supplier`),
  };
};

export type CaseTally = {
  rule: OwnRule;
  caught: Figure;
  inDoubt: number;
  heldByAnother: number;
  looked: number;
  matched: number;
  silent: number;
};

export const caseTally = (
  outcomes: readonly Outcome[],
  rule: OwnRule,
  name: string,
): CaseTally => {
  const mine = outcomes.filter((one) => casesIn(one.of).includes(rule));
  const missed = mine.filter(({ found }) => !caught(found, rule));
  const count = (what: (found: Reconciled) => boolean): number =>
    missed.filter(({ found }) => what(found)).length;
  return {
    rule,
    caught: figure(mine, ({ found }) => caught(found, rule), `${name}/${rule}`),
    inDoubt: mine.filter(
      ({ found }) => caught(found, rule) && !caughtSurely(found, rule),
    ).length,
    heldByAnother: count(({ decision }) => decision === "on hold"),
    looked: count(({ decision }) => decision === "needs review"),
    matched: count(({ decision }) => decision === "auto-accepted"),
    silent: count(
      (found) => found.decision !== "auto-accepted" && !named(found, rule),
    ),
  };
};

export type Tally = {
  papers: number;
  rightDecision: Figure;
  rightForWrongReasons: number;
  cases: CaseTally[];
  falseHolds: Figure;
  falseHoldsByRule: Record<string, number>;
  oneReadingFits: number;
  wrongMatches: number;
  trueMatches: { found: number; of: number };
  withoutAQuestion: Figure;
};

const falselyHeld = ({ of, found }: Outcome): boolean =>
  of.decision !== "on hold" && found.decision === "on hold";

export const tally = (outcomes: readonly Outcome[], name: string): Tally => {
  const right = ({ of, found }: Outcome): boolean =>
    of.decision === found.decision;
  const matches = outcomes.filter(({ of }) => of.decision === "auto-accepted");
  const holding = outcomes
    .filter(falselyHeld)
    .map(({ found }) => found.reasons.filter(({ level }) => level === "hold"));
  const byRule: Record<string, number> = {};
  for (const reasons of holding) {
    const key = reasonNames(reasons).join(" and ") || "no rule";
    byRule[key] = (byRule[key] ?? 0) + 1;
  }
  return {
    papers: new Set(outcomes.map(({ id }) => id)).size,
    rightDecision: figure(outcomes, right, `${name}/decision`),
    rightForWrongReasons: outcomes.filter(
      (one) =>
        right(one) && !same(reasonNames(one.found.reasons), one.of.reasons),
    ).length,
    cases: ownRules.map((rule) => caseTally(outcomes, rule, name)),
    falseHolds: figure(
      outcomes.filter(({ of }) => of.decision !== "on hold"),
      falselyHeld,
      `${name}/false holds`,
    ),
    falseHoldsByRule: byRule,
    oneReadingFits: holding.filter((reasons) =>
      reasons.some(({ oneReadingFits }) => oneReadingFits),
    ).length,
    wrongMatches: outcomes.filter(
      ({ of, found }) =>
        found.decision === "auto-accepted" && of.decision !== "auto-accepted",
    ).length,
    trueMatches: {
      found: matches.filter(right).length,
      of: matches.length,
    },
    withoutAQuestion: figure(
      outcomes,
      ({ found }) => waiting(found.reasons).length === 0,
      `${name}/without a question`,
    ),
  };
};

export type Gate = { target: number; floor: number };

export const gateFrom = ({ falseHolds, withoutAQuestion }: Tally): Gate => ({
  target: Math.ceil((falseHolds.byPaper?.upper ?? 1) * 100) / 100,
  floor: Math.floor((withoutAQuestion.byPaper?.lower ?? 0) * 100) / 100,
});

export type GateLine = { gate: string; figure: string; missed: boolean };

export const percent = (value: number): string =>
  `${(value * 100).toFixed(1)}%`;

export const gateLines = (
  atOnce: Tally,
  answers: Tally,
  { target, floor }: Gate,
): GateLine[] => {
  const over = (
    { cases }: Tally,
    what: (one: CaseTally) => number,
  ): [number, number] => [
    cases.reduce((sum, one) => sum + what(one), 0),
    cases.reduce((sum, { caught }) => sum + caught.of, 0),
  ];
  const none = (gate: string, [count, of]: [number, number]): GateLine => ({
    gate: `threshold 5, ${gate}`,
    figure: `${String(count)} of ${String(of)}`,
    missed: count > 0,
  });
  const [held, asked] = [atOnce.falseHolds, atOnce.withoutAQuestion].map(
    ({ share }) => share,
  );
  return [
    none(
      "a case that ends in a match",
      over(atOnce, ({ matched }) => matched),
    ),
    none(
      "a rule that did not run and is not named",
      over(atOnce, ({ silent }) => silent),
    ),
    none(
      "a case not held by its own rule after the answers",
      over(answers, ({ caught }) => caught.of - caught.right),
    ),
    none("a match that is none", [
      atOnce.wrongMatches + answers.wrongMatches,
      atOnce.rightDecision.of + answers.rightDecision.of,
    ]),
    {
      gate: "threshold 5, false holds",
      figure: percent(held ?? 0),
      missed: (held ?? 0) > target,
    },
    {
      gate: "threshold 5, decided without a question",
      figure: percent(asked ?? 0),
      missed: (asked ?? 0) < floor,
    },
  ];
};

export const missedGates = (
  atOnce: Tally,
  answers: Tally,
  gate: Gate,
): string[] =>
  gateLines(atOnce, answers, gate).flatMap((one) =>
    one.missed ? [one.gate] : [],
  );
