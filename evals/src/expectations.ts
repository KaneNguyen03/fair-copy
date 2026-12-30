import type { Document } from "@fair-copy/core";
import review from "../fixtures/review.json" with { type: "json" };
import silences from "../fixtures/silences.json" with { type: "json" };
import statistics from "../fixtures/statistics.json" with { type: "json" };
import thirty from "../fixtures/thirty.json" with { type: "json" };
import type { Bends } from "./bends.ts";
import {
  type Reading,
  type Scored,
  scoreDocument,
  tally,
  type Value,
} from "./document.ts";
import { cellNames, fieldNames, type Verdict } from "./fields.ts";
import {
  documentSilent,
  ece,
  interval,
  type Point,
  printable,
  resampled,
  type Unit,
  wilson,
} from "./intervals.ts";
import { type KeyEntry, scoreRun } from "./score.ts";
import {
  block,
  faultAmongAccepted,
  figure,
  type Scorecard,
  slices,
} from "./summary.ts";

type Spec =
  string | { t: string; v?: unknown; candidates?: unknown[]; invalid?: string };

type Specs = Record<string, Spec | undefined>;

type Case = {
  id: string;
  kept?: boolean;
  context: {
    source: string;
    kind: string;
    locale: string | null;
    currency: string | null;
    country: string | null;
  };
  doubtful?: string[];
  truth: Specs & { rows?: Specs[] | "absent" };
  prediction: Specs & { rows?: Specs[] | "absent" };
  confidence?: Record<string, number>;
  flagged?: string[];
  expect: {
    kept?: boolean;
    fields?: Record<string, string>;
    exact?: Record<string, string>;
    cells?: string[][];
    exactCells?: string[][];
    rows?: {
      truth: number;
      predicted: number;
      right: number;
      invented: number;
    };
    values?: number[];
    invented?: number;
    empty?: number;
    doubtful?: number;
    refused?: number;
    whole?: boolean;
    accepted?: boolean;
    acceptedValues?: number;
    silent?: number;
    faults?: number[];
    untold?: number;
    unchecked?: number;
    differs?: number;
  };
};

export const cases = thirty.cases as unknown as Case[];
export const reviewCases = review.cases as unknown as Case[];
export const silenceCases = silences.cases as unknown as Case[];
export const threshold = thirty.threshold;

const field = (spec: Spec | undefined): Record<string, unknown> => {
  if (spec === undefined || spec === "not-looked-for") {
    return { status: "not-looked-for" };
  }
  if (spec === "unreadable") {
    return { status: "unreadable", at: [] };
  }
  if (typeof spec === "string") {
    return { status: spec };
  }
  if (spec.candidates !== undefined) {
    return {
      status: "read",
      text: spec.t,
      value: null,
      issue: "ambiguous",
      candidates: spec.candidates,
      at: [],
    };
  }
  if (spec.invalid !== undefined) {
    return {
      status: "read",
      text: spec.t,
      value: null,
      issue: "invalid",
      reason: spec.invalid,
      at: [],
    };
  }
  return { status: "read", text: spec.t, value: spec.v, at: [] };
};

export const built = (one: Case, side: "truth" | "prediction"): Document => {
  const specs = one[side];
  const rows = specs.rows;
  return {
    schemaVersion: 1,
    id: one.id,
    source: one.context.source,
    kind: one.context.kind,
    locale: one.context.locale,
    country: one.context.country,
    currency: one.context.currency,
    pageCount: 1,
    fields: Object.fromEntries(
      fieldNames.map((name) => [name, field(specs[name] as Spec | undefined)]),
    ),
    lineItems:
      rows === undefined
        ? { status: "not-looked-for" }
        : rows === "absent"
          ? { status: "absent" }
          : {
              status: "read",
              rows: rows.map((row) => ({
                ...Object.fromEntries(
                  cellNames.map((cell) => [
                    cell,
                    field(row[cell] as Spec | undefined),
                  ]),
                ),
                at: [],
              })),
              at: [],
            },
  } as unknown as Document;
};

export const readingOf = (one: Case): Reading => {
  const document = built(one, "prediction");
  const confidence: Record<string, number> = {};
  for (const name of fieldNames) {
    if (document.fields[name].status === "read") {
      confidence[name] = 0.9;
    }
  }
  if (document.lineItems.status === "read") {
    document.lineItems.rows.forEach((row, index) => {
      for (const cell of cellNames) {
        if (row[cell].status === "read") {
          confidence[`lineItems.${index}.${cell}`] = 0.9;
        }
      }
    });
  }
  return {
    document,
    confidence: { ...confidence, ...(one.confidence ?? {}) },
    flagged: one.flagged ?? [],
  };
};

export const scoreCase = (one: Case, bends: Bends): Scored | null =>
  one.kept === false && !bends.has("sealed counted")
    ? null
    : scoreDocument(
        built(one, "truth"),
        readingOf(one),
        new Set(one.doubtful ?? []),
        threshold,
        bends,
      );

const verdicts = (
  judged: Partial<
    Record<string, { verdict: Verdict | null; exact: Verdict | null }>
  >,
  which: "verdict" | "exact",
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(judged).flatMap(([name, one]) =>
      one?.[which] === null || one?.[which] === undefined
        ? []
        : [[name, one[which]]],
    ),
  );

const canonical = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(canonical)
    : typeof value === "object" && value !== null
      ? Object.fromEntries(
          Object.entries(value)
            .sort(([one], [other]) => (one < other ? -1 : 1))
            .map(([key, inner]) => [key, canonical(inner)]),
        )
      : value;

const same = (one: unknown, other: unknown): boolean =>
  JSON.stringify(canonical(one)) === JSON.stringify(canonical(other));

export const caseFailures = (one: Case, bends: Bends): string[] => {
  const scored = scoreCase(one, bends);
  const expect = one.expect;
  if (expect.kept === false) {
    return scored === null ? [] : ["scored though not kept"];
  }
  if (scored === null) {
    return ["not scored"];
  }
  const failures: string[] = [];
  const check = (name: string, found: unknown, wanted: unknown): void => {
    if (wanted !== undefined && !same(found, wanted)) {
      failures.push(
        `${name}: ${JSON.stringify(found)} for ${JSON.stringify(wanted)}`,
      );
    }
  };
  const order = (rows: Specs[] | "absent" | undefined): string[][] =>
    (rows === undefined || rows === "absent" ? [] : rows).map((row) =>
      Object.keys(row).filter((cell) => cell !== "at"),
    );
  const cellNamesOf = order(one.truth.rows);
  const cells = (which: "verdict" | "exact"): string[][] =>
    scored.cells.map((row, index) => {
      const found = verdicts(row, which);
      const names = cellNamesOf[index] ?? [];
      return Object.keys(found).length === names.length
        ? names.map((name) => found[name] ?? "none")
        : [`cells ${Object.keys(found).join(" ")}`];
    });
  check("fields", verdicts(scored.fields, "verdict"), expect.fields);
  if (expect.exact !== undefined) {
    const exact = verdicts(scored.fields, "exact");
    check(
      "exact",
      Object.fromEntries(
        Object.keys(expect.exact).map((name) => [name, exact[name]]),
      ),
      expect.exact,
    );
  }
  check("cells", cells("verdict"), expect.cells ?? []);
  check("exact cells", cells("exact"), expect.exactCells);
  check(
    "rows",
    scored.rows,
    expect.rows ?? { truth: 0, predicted: 0, right: 0, invented: 0 },
  );
  const { right, scored: of } = tally(scored.values, bends);
  check("values", [right, of], expect.values);
  check("invented", scored.invented, expect.invented);
  check("empty", scored.empty, expect.empty);
  check("doubtful", scored.doubtful, expect.doubtful);
  check(
    "refused",
    scored.values.filter((value) => value.refused).length,
    expect.refused,
  );
  check("whole", scored.whole, expect.whole);
  check("accepted", scored.accepted, expect.accepted);
  const counted = scored.values.filter(
    (value) =>
      value.verdict === "right" ||
      value.verdict === "wrong" ||
      value.verdict === "missing",
  );
  check(
    "accepted values",
    counted.filter((value) => value.accepted).length,
    expect.acceptedValues,
  );
  check(
    "silent",
    counted.filter((value) => value.accepted && value.verdict === "wrong")
      .length,
    expect.silent,
  );
  const faults = faultAmongAccepted({ scored }, bends);
  check("faults", [faults.right, faults.of], expect.faults);
  check(
    "untold",
    scored.values.filter((value) => value.untold).length,
    expect.untold,
  );
  check("unchecked", scored.unchecked, expect.unchecked);
  check(
    "differs",
    scored.values.filter((value) => value.differs).length,
    expect.differs,
  );
  return failures;
};

const kept = (bends: Bends): Scored[] =>
  cases.flatMap((one) => {
    const scored = scoreCase(one, bends);
    return scored === null ? [] : [scored];
  });

const pointsOf = (documents: readonly Scored[]): Point[] =>
  documents.flatMap((document) =>
    document.values.flatMap((value) =>
      (value.verdict === "right" || value.verdict === "wrong") &&
      value.confidence !== null
        ? [{ confidence: value.confidence, right: value.verdict === "right" }]
        : [],
    ),
  );

const madePoints = (groups: number[][]): Point[] =>
  groups.flatMap(([confidence = 0, right = 0, wrong = 0]) => [
    ...Array.from({ length: right }, () => ({ confidence, right: true })),
    ...Array.from({ length: wrong }, () => ({ confidence, right: false })),
  ]);

const near = (one: number, other: number): boolean =>
  Math.abs(one - other) < 0.00005;

type Made = {
  documents?: number;
  valuesEach?: number;
  wrongDocuments?: number[];
  wrongEach?: number;
  allRight?: boolean;
};

const madeValues = (made: Made): boolean[][] =>
  Array.from({ length: made.documents ?? 0 }, (_, index) =>
    Array.from({ length: made.valuesEach ?? 0 }, (__, at) => {
      if (made.wrongDocuments?.includes(index)) {
        return false;
      }
      return made.wrongEach === undefined || at >= made.wrongEach;
    }),
  );

export const unitsOf = (
  documents: readonly boolean[][],
  bends: Bends,
): Unit[] =>
  bends.has("bootstrap over values")
    ? documents.flat().map((right) => ({ right: right ? 1 : 0, of: 1 }))
    : documents.map((values) => ({
        right: values.filter(Boolean).length,
        of: values.length,
      }));

const thirtyValues = (bends: Bends): boolean[][] =>
  kept(bends).map((document) =>
    document.values
      .filter(
        (value) =>
          value.verdict === "right" ||
          value.verdict === "wrong" ||
          value.verdict === "missing",
      )
      .map((value) => value.verdict === "right"),
  );

export const statisticsFailures = (bends: Bends): string[] => {
  const failures: string[] = [];
  const thirtyKept = kept(bends);
  for (const one of statistics.ece) {
    const points =
      "fromThirty" in one ? pointsOf(thirtyKept) : madePoints(one.values ?? []);
    const found = ece(points, bends);
    if (!near(found, one.ece)) {
      failures.push(`${one.id}: ${found}`);
    }
  }
  for (const one of statistics.documentSilent) {
    const documents =
      "fromThirty" in one
        ? thirtyKept
        : (one.accepted ?? []).map((accepted, index) => ({
            accepted,
            whole: one.whole?.[index] ?? false,
          }));
    const found = documentSilent(documents, bends);
    if (!same([found.right, found.of], one.rate)) {
      failures.push(`${one.id}: ${found.right}/${found.of}`);
    }
  }
  for (const one of statistics.bootstrap) {
    const found = interval(unitsOf(madeValues(one), bends), one.id, bends);
    if (
      !near(found.lower, one.interval[0] ?? -1) ||
      !near(found.upper, one.interval[1] ?? -1)
    ) {
      failures.push(`${one.id}: ${found.lower} to ${found.upper}`);
    }
  }
  for (const name of statistics.seeds) {
    const values =
      name === "the-thirty"
        ? thirtyValues(bends)
        : madeValues(statistics.bootstrap.find((one) => one.id === name) ?? {});
    const first = resampled(unitsOf(values, bends), name, bends);
    const second = resampled(unitsOf(values, bends), name, bends);
    if (!same(first, second)) {
      failures.push(`${name}: two runs drew apart`);
    }
  }
  for (const one of statistics.small) {
    const perDocument =
      "valuesPerDocument" in one
        ? (one.valuesPerDocument ?? [])
        : Array.from({ length: one.documents ?? 0 }, () => one.valuesEach ?? 0);
    const values = perDocument.reduce((sum, count) => sum + count, 0);
    const found = printable(
      {
        documents: perDocument.length,
        values,
        largest: Math.max(...perDocument),
        parties: "parties" in one ? (one.parties ?? null) : null,
      },
      bends,
    );
    if (found !== one.printed) {
      failures.push(`${one.id}: printed ${found}`);
    }
  }
  for (const one of statistics.wilson) {
    const found =
      "allRight" in one
        ? interval(unitsOf(madeValues(one), bends), one.id, bends)
        : wilson(one.right ?? 0, one.n ?? 1);
    if (
      !near(found.lower, one.interval[0] ?? -1) ||
      !near(found.upper, one.interval[1] ?? -1)
    ) {
      failures.push(`${one.id}: ${found.lower} to ${found.upper}`);
    }
  }
  const sums = statistics.thirty;
  const values = thirtyKept.flatMap((document) => document.values);
  const count = (verdict: Verdict): number =>
    values.filter((value) => value.verdict === verdict).length;
  const counted = values.filter(
    (value) =>
      value.verdict === "right" ||
      value.verdict === "wrong" ||
      value.verdict === "missing",
  );
  const { right, scored } = tally(values, bends);
  const found = {
    documents: thirtyKept.length,
    values: [right, scored],
    wrong: count("wrong"),
    missing: count("missing"),
    refused: values.filter((value) => value.refused).length,
    invented: [count("invented"), count("invented") + count("empty")],
    doubtful: count("doubtful"),
    whole: [
      thirtyKept.filter((document) => document.whole).length,
      thirtyKept.length,
    ],
    accepted: [
      thirtyKept.filter((document) => document.accepted).length,
      thirtyKept.length,
    ],
    acceptedValues: counted.filter((value) => value.accepted).length,
    silent: counted.filter(
      (value) => value.accepted && value.verdict === "wrong",
    ).length,
    errorAtThreshold: [
      counted.filter((value) => value.accepted && value.verdict === "wrong")
        .length,
      counted.filter((value) => value.accepted).length,
    ],
    rows: thirtyKept.reduce(
      (sum, document) => ({
        truth: sum.truth + document.rows.truth,
        predicted: sum.predicted + document.rows.predicted,
        right: sum.right + document.rows.right,
        invented: sum.invented + document.rows.invented,
      }),
      { truth: 0, predicted: 0, right: 0, invented: 0 },
    ),
    cells: [
      values.filter(
        (value) =>
          value.field.startsWith("lineItems.") && value.verdict === "right",
      ).length,
      values.filter(
        (value) =>
          value.field.startsWith("lineItems.") &&
          (value.verdict === "right" ||
            value.verdict === "wrong" ||
            value.verdict === "missing"),
      ).length,
    ],
  };
  for (const [name, wanted] of Object.entries(sums)) {
    const got = (found as Record<string, unknown>)[name];
    if (!same(got, wanted)) {
      failures.push(
        `the thirty, ${name}: ${JSON.stringify(got)} for ${JSON.stringify(wanted)}`,
      );
    }
  }
  return [...failures, ...reviewFailures(bends)];
};

const madeValue = (field: string, right: boolean): Value => ({
  path: field,
  field,
  verdict: right ? "right" : "wrong",
  exact: null,
  confidence: 0.9,
  accepted: true,
  refused: false,
  untold: false,
  differs: false,
});

const madeScored = (values: Value[]): Scored => ({
  values,
  fields: {},
  cells: [],
  rows: { truth: 0, predicted: 0, right: 0, invented: 0 },
  invented: 0,
  empty: 0,
  doubtful: 0,
  stray: { given: 0, accepted: 0 },
  unchecked: 0,
  whole: values.every((value) => value.verdict === "right"),
  accepted: true,
});

const cardOf = (
  id: string,
  source: string,
  language: string,
  scored: Scored,
): Scorecard => ({
  id,
  source,
  language,
  damage: null,
  supplier: id,
  buyer: id,
  scored,
});

const reviewFailures = (bends: Bends): string[] => {
  const failures: string[] = [];
  const differs = (name: string, found: unknown, wanted: unknown): void => {
    if (!same(found, wanted)) {
      failures.push(
        `${name}: ${JSON.stringify(found)} for ${JSON.stringify(wanted)}`,
      );
    }
  };
  const apart = (
    name: string,
    found: { lower: number; upper: number } | null | undefined,
    wanted: number[],
  ): void => {
    if (
      !near(found?.lower ?? -1, wanted[0] ?? -2) ||
      !near(found?.upper ?? -1, wanted[1] ?? -2)
    ) {
      failures.push(`${name}: ${JSON.stringify(found)}`);
    }
  };
  for (const one of review.statistics.parties) {
    const groups = new Map(
      one.parties.map((size, index) => [
        `party-${index}`,
        Array.from({ length: size }, () => ({
          right: one.right ? 1 : 0,
          of: 1,
        })),
      ]),
    );
    const units = [...groups.values()].flat();
    const found = figure(groups, units.length, true, one.id, bends, units);
    apart(one.id, found.interval, one.interval);
    differs(`${one.id}, approximate`, found.approximate, one.approximate);
  }
  const fields = review.statistics.fieldIntervals;
  const made = block(
    Array.from({ length: fields.documents }, (_, index) =>
      cardOf(
        `made-${index}`,
        "generated",
        "en",
        madeScored([
          ...fields.rightFields.map((name) => madeValue(name, true)),
          madeValue(fields.wrongField, index >= fields.wrongIn),
        ]),
      ),
    ),
    fields.id,
    bends,
  );
  for (const name of fields.rightFields) {
    apart(
      `${fields.id}, ${name}`,
      made.fields[name]?.interval,
      fields.interval,
    );
  }
  const unread = review.statistics.unread;
  const base = cases.find((one) => one.id === unread.case);
  if (base !== undefined) {
    const truth = built(base, "truth");
    const entries: KeyEntry[] = ["read", "unread"].map((id) => ({
      id,
      source: "generated",
      split: "test",
      language: "en",
      damage: null,
      supplier: id,
      buyer: id,
      fit: true,
      truth,
    }));
    const run = scoreRun(
      unread.id,
      entries,
      new Map([["read", readingOf(base)]]),
      new Map(),
      threshold,
      bends,
    ).splits["test"];
    const all = run?.blocks["all"];
    differs(`${unread.id}, documents`, run?.documents, unread.documents);
    differs(
      `${unread.id}, without a reading`,
      run?.withoutReading,
      unread.withoutReading,
    );
    differs(
      `${unread.id}, values`,
      [all?.values.right, all?.values.of],
      unread.values,
    );
    differs(
      `${unread.id}, whole`,
      [all?.whole.right, all?.whole.of],
      unread.whole,
    );
    differs(
      `${unread.id}, accepted`,
      [all?.accepted.documents, all?.accepted.of],
      unread.accepted,
    );
  }
  const rate = review.statistics.inventedRate;
  const blocks = new Map(
    slices(
      cases.flatMap((one) => {
        const scored = scoreCase(one, bends);
        return scored === null
          ? []
          : [
              cardOf(
                one.id,
                one.context.source,
                (one.context.locale ?? "").slice(0, 2),
                scored,
              ),
            ];
      }),
    ),
  );
  for (const [name, wanted] of Object.entries(rate.slices)) {
    const members = blocks.get(name) ?? [];
    const found = block(members, `${rate.id}/${name}`, bends).invented;
    differs(`${rate.id}, ${name}`, [found.invented, found.of], wanted);
  }
  return failures;
};
