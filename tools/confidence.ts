import {
  type BankAccount,
  formatAmount,
  formatQuantity,
  formatRate,
  formatTaxId,
  formatUnitPrice,
  type Money,
  type Quantity,
  type Rate,
  type Situation,
  type TaxId,
  type UnitPrice,
} from "@fair-copy/core";
import { straight } from "../evals/src/bends.ts";
import {
  inFolds,
  judging,
  type Made,
  madeFrom,
  type Paper,
  weighedIn,
} from "../evals/src/choice.ts";
import {
  type Reading,
  required,
  type Scored,
  scoreDocument,
} from "../evals/src/document.ts";
import {
  type AnyField,
  type CellName,
  cellKinds,
  fieldKinds,
  hasValue,
} from "../evals/src/fields.ts";
import { ece } from "../evals/src/intervals.ts";
import { readingsOf } from "../evals/src/prediction.ts";
import { type Row, scoreRows } from "../evals/src/rows.ts";
import { shown } from "../evals/src/score.ts";
import {
  type Block,
  block,
  faultAmongAccepted,
  fieldOrder,
  type Scorecard,
  silentWithMadeUp,
} from "../evals/src/summary.ts";
import {
  isCord,
  papersOf,
  percent,
  refuseWhatMoved,
  rows,
  theFit,
  told,
} from "./merge.ts";
import {
  checkedPrediction,
  flagsAgain,
  threshold,
  valueKinds,
} from "./score.ts";
import { groups, pairsOf } from "./together.ts";

type Files = { writeFileSync: (path: string, data: string) => void };
const filesWithoutNodeTypes = "node:fs";
const { writeFileSync }: Files = await import(filesWithoutNodeTypes);

type Given = {
  id: string;
  path: string;
  field: string;
  verdict: string;
  right: boolean;
  alike: boolean;
  confidence: number;
  own: number;
  fit: number;
  given: unknown;
  truth: unknown;
};
type Unjudged = {
  why: "no label" | "doubtful" | "unsettled";
  accepted: boolean;
  differs: boolean;
};
type One = {
  paper: Paper;
  card: Scorecard;
  reading: Reading;
  given: Given[];
  unjudged: Unjudged[];
  asked: number;
  stops: string[];
  perfect: number;
};
type Point = { right: boolean; confidence: number };

const rowsOf = (document: Reading["document"]): Row[] =>
  document?.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Row[])
    : [];

const fieldAt = (
  document: Reading["document"],
  path: string,
): AnyField | undefined => {
  const [first, index, cell] = path.split(".");
  return cell === undefined
    ? (document?.fields[first as "total"] as AnyField | undefined)
    : rowsOf(document)[Number(index)]?.[cell as CellName];
};

const truthsOf = (paper: Paper, reading: Reading): Map<string, unknown> => {
  const truth = rowsOf(paper.entry.truth);
  const paired = scoreRows(
    truth,
    rowsOf(reading.document),
    paper.doubtful,
    straight,
  ).truth;
  return new Map(
    paired.flatMap(({ pair }, index) =>
      Object.entries(truth[index] ?? {}).map(
        ([cell, field]) =>
          [
            `lineItems.${String(pair)}.${cell}`,
            (field as AnyField).value,
          ] as const,
      ),
    ),
  );
};

const reasons: Partial<Record<Situation, string>> = {
  "only B": "a value that only B gives",
  "only A": "a value that only A gives",
  differ: "a value the readers differ on",
};
const others = {
  missing: "a field its kind needs is not given",
  unread: "a text that was not read as a value",
  withheld: "a receipt's text, which this project withholds itself",
  marked: "a mark of the checks",
};

const withoutAValue = ({ entry }: Paper, reading: Reading): string[] => {
  const all = [
    ...Object.entries(reading.document?.fields ?? {}).map(
      ([name, field]) => [fieldKinds[name as "total"], field] as const,
    ),
    ...rowsOf(reading.document).flatMap((row) =>
      Object.entries(row).flatMap(([cell, field]) =>
        cell === "at" ? [] : [[cellKinds[cell as CellName], field] as const],
      ),
    ),
  ] as [string, AnyField][];
  return all.flatMap(([kind, field]) =>
    field.status !== "read" || hasValue(field)
      ? []
      : entry.source === "cord" && !valueKinds.has(kind)
        ? [others.withheld]
        : [others.unread],
  );
};

const stopsOf = (
  paper: Paper,
  reading: Reading,
  asked: ReadonlySet<Situation>,
): string[] => {
  const missing = required[paper.entry.truth.kind].some((name) => {
    const field = fieldAt(reading.document, name);
    return field === undefined || !hasValue(field);
  });
  return [
    ...[...asked].map((situation) => reasons[situation] ?? situation),
    ...(missing ? [others.missing] : []),
    ...new Set(withoutAValue(paper, reading)),
    ...(reading.flagged.length > 0 ? [others.marked] : []),
  ];
};

const faulty = new Set(["wrong", "invented"]);

const scoredAt = (paper: Paper, reading: Reading, at: number): Scored =>
  scoreDocument(paper.entry.truth, reading, paper.doubtful, at, straight);

const oneOf = (
  paper: Paper,
  reading: Reading,
  fit: ReadonlyMap<string, number>,
): One => {
  const { entry } = paper;
  const scored = scoredAt(paper, reading, threshold);
  const evidence = new Map(told(paper).evidence.map((one) => [one.path, one]));
  const truths = truthsOf(paper, reading);
  const given = (path: string, verdict: string): Given => {
    const place = evidence.get(path);
    return {
      id: entry.id,
      path,
      field: path.replace(/\.\d+\./u, "."),
      verdict,
      right: verdict === "right",
      alike: place?.situation === "same",
      confidence: reading.confidence[path] ?? 0,
      own:
        (place?.taken === "B"
          ? paper.b.figures[place.b ?? ""]
          : paper.a.figures[place?.a ?? ""])?.[0] ?? 0,
      fit: fit.get(path) ?? 0,
      given: fieldAt(reading.document, path)?.value,
      truth:
        verdict !== "wrong"
          ? null
          : path.includes(".")
            ? truths.get(path)
            : (entry.truth.fields[path as "total"] as AnyField).value,
    };
  };
  const asked = [...evidence.values()].filter(
    ({ path }) => (reading.confidence[path] ?? 0) < threshold,
  );
  const verdicts = new Map(scored.values.map((one) => [one.path, one]));
  const strays = new Set(scored.stray.map(({ path }) => path));
  const unjudged = [...evidence.keys()].flatMap((path): Unjudged[] => {
    const value = verdicts.get(path);
    const taken = (reading.confidence[path] ?? 0) >= threshold;
    if (strays.has(path)) {
      return [];
    }
    if (value === undefined) {
      return [{ why: "no label", accepted: taken, differs: false }];
    }
    return value.verdict === "doubtful" || value.verdict === "unsettled"
      ? [{ why: value.verdict, accepted: taken, differs: value.differs }]
      : [];
  });
  return {
    paper,
    reading,
    unjudged,
    card: { ...entry, scored },
    given: [
      ...scored.values.flatMap(({ path, verdict }) =>
        verdict === "right" || faulty.has(verdict)
          ? [given(path, verdict)]
          : [],
      ),
      ...scored.stray.map(({ path }) => given(path, "in a line not there")),
    ],
    asked: asked.length,
    stops: stopsOf(
      paper,
      reading,
      new Set(asked.map(({ situation }) => situation)),
    ),
    perfect: pairsOf(
      entry,
      { document: paper.a.document, confidence: {}, flagged: [] },
      { document: paper.b.document, confidence: {}, flagged: [] },
      paper.doubtful,
    ).filter(({ outcome }) =>
      ["both right", "A alone right", "B alone right"].includes(outcome),
    ).length,
  };
};

const fitOver = (split: string, papers: readonly Paper[]) => {
  const judge = judging(flagsAgain);
  const fitted = (split === "calibration" ? papers : papersOf("calibration"))
    .filter(({ entry }) => entry.fit)
    .filter((paper) => !isCord(paper));
  const whole = madeFrom(fitted, theFit, judge);
  const folds: ReadonlyMap<string, Made> =
    split === "calibration" ? inFolds(fitted, theFit, judge) : new Map();
  return (paper: Paper): Map<string, number> =>
    new Map(
      weighedIn(paper, folds.get(paper.group) ?? whole, judge).map((one) => [
        one.evidence.path,
        one.confidence,
      ]),
    );
};

export const everyOne = (split: string): One[] => {
  const readings = readingsOf(
    checkedPrediction(`evals/predictions/a-and-b-merged-${split}.json`),
  );
  const papers = papersOf(split);
  const fit = fitOver(split, papers);
  return papers.map((paper) =>
    oneOf(
      paper,
      readings.get(paper.entry.id) ?? {
        document: null,
        confidence: {},
        flagged: [],
      },
      fit(paper),
    ),
  );
};

const round = (value: number, digits = 4): number =>
  Math.round(value * 10 ** digits) / 10 ** digits;

const share = (part: number, of: number): number | null =>
  of === 0 ? null : round(part / of);

const count = <T>(all: readonly T[], what: (one: T) => boolean): number =>
  all.filter(what).length;

const accepted = ({ confidence }: Given): boolean => confidence >= threshold;

const printedOn = ({ card }: One): number =>
  count(card.scored.values, ({ verdict }) =>
    ["right", "wrong", "missing"].includes(verdict),
  );

export const caught = (points: readonly Point[], share: number): number => {
  const faults = count(points, ({ right }) => !right);
  const levels = new Map<number, [number, number]>();
  for (const { confidence, right } of points) {
    const [all, wrong] = levels.get(confidence) ?? [0, 0];
    levels.set(confidence, [all + 1, wrong + (right ? 0 : 1)]);
  }
  let left = share * points.length;
  let found = 0;
  for (const [, [all, wrong]] of [...levels.entries()].sort(
    ([one], [other]) => one - other,
  )) {
    const taken = Math.min(left, all);
    found += (wrong * taken) / all;
    left -= taken;
  }
  return faults === 0 ? 1 : found / faults;
};

const easy = ({ field, given }: Given): boolean =>
  field === "currency" ||
  (given as { milli?: number } | undefined)?.milli === 1000 ||
  (given as { milliPercent?: number } | undefined)?.milliPercent === 0;

type Shares = { coverage: number | null; faults: number | null };

const sharesOf = (all: readonly One[]): Shares => {
  const given = all.flatMap((one) => one.given).filter(accepted);
  const right = count(given, (one) => one.right);
  const printed = all.reduce((sum, one) => sum + printedOn(one), 0);
  return {
    coverage: printed === 0 ? null : right / printed,
    faults: given.length === 0 ? null : (given.length - right) / given.length,
  };
};

const mean = (values: readonly (number | null)[]): number | null => {
  const counted = values.filter((one) => one !== null);
  return share(
    counted.reduce((sum, one) => sum + one, 0),
    counted.length,
  );
};

const middle = (values: readonly number[]): number =>
  [...values].sort((one, other) => one - other)[
    Math.floor((values.length - 1) / 2)
  ] ?? 0;

const paperKinds: Record<string, RegExp> = {
  "English invoice, one page": /^generated-\d/u,
  "English invoice, long": /^generated-long-/u,
  "English invoice with a hidden instruction": /^generated-hi-/u,
  "purchase order": /^generated-order-/u,
  "our till receipt": /^generated-receipt-/u,
  "Vietnamese invoice": /^generated-vn/u,
  "CORD receipt": /^cord-/u,
  "FATURA invoice": /^fatura-/u,
};

const askedShares = [0.02, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5];
const fitThresholds = [0.5, 0.7, 0.8, 0.9, 0.95, 0.98, 0.99, 0.995];
const ownThresholds = [0.2, threshold, 0.999];

type AtThreshold = {
  confidence: string;
  threshold: number;
  accepted: number;
  coverage: number | null;
  faults: number;
  faultAmongAccepted: number | null;
  silentWithMadeUp: number | null;
  papers: number;
  papersNotWhole: number;
};

const atThreshold = (
  all: readonly One[],
  confidence: string,
  of: (one: One) => Record<string, number>,
  at: number,
): AtThreshold => {
  const cards = all.map((one) => ({
    scored: scoredAt(one.paper, { ...one.reading, confidence: of(one) }, at),
  }));
  const sum = (what: (card: (typeof cards)[number]) => number): number =>
    cards.reduce((total, card) => total + what(card), 0);
  const faults = sum((card) => faultAmongAccepted(card, straight).right);
  const taken = sum((card) => faultAmongAccepted(card, straight).of);
  const printed = sum((card) => silentWithMadeUp(card, straight).of);
  return {
    confidence,
    threshold: at,
    accepted: taken,
    coverage: share(taken - faults, printed),
    faults,
    faultAmongAccepted: share(faults, taken),
    silentWithMadeUp: share(faults, printed),
    papers: count(cards, ({ scored }) => scored.accepted),
    papersNotWhole: count(
      cards,
      ({ scored }) => scored.accepted && !scored.whole,
    ),
  };
};

const pointsBy = (
  given: readonly Given[],
  by: "confidence" | "own" | "fit",
): Point[] => given.map((one) => ({ right: one.right, confidence: one[by] }));

const gap = (points: readonly Point[]): number | null =>
  points.length === 0 ? null : round(ece(points, straight));

const eces = (
  given: readonly Given[],
  by: "confidence" | "fit",
): [number | null, number | null] => [
  gap(
    pointsBy(
      given.filter(({ verdict }) => verdict === "right" || verdict === "wrong"),
      by,
    ),
  ),
  gap(pointsBy(given, by)),
];

export type Report = ReturnType<typeof reportOf>;

export const reportOf = (split: string, all: readonly One[]) => {
  const given = all.flatMap((one) => one.given);
  const under = given.filter((one) => !accepted(one));
  const askedShare = share(under.length, given.length);
  const faults = count(given, (one) => !one.right);
  const unjudged = all.flatMap((one) => one.unjudged);
  const belonging = Object.entries(groups).flatMap(
    ([name, { slice, belongs }]) => {
      const members = all.filter(({ paper }) => belongs(paper.entry));
      return members.length === 0 ? [] : [{ name, slice, members }];
    },
  );
  const whole = sharesOf(all);
  const moves = all.map((one) => {
    const without = sharesOf(all.filter((other) => other !== one));
    return {
      id: one.paper.entry.id,
      coverage: (without.coverage ?? 0) - (whole.coverage ?? 0),
      faults: (without.faults ?? 0) - (whole.faults ?? 0),
    };
  });
  const furthest = (what: "coverage" | "faults") => {
    const [most] = [...moves].sort(
      (one, other) => Math.abs(other[what]) - Math.abs(one[what]),
    );
    return { id: most?.id ?? "", move: round(most?.[what] ?? 0, 5) };
  };
  const curve = (at: number) => ({
    asked: round(at),
    random: round(at),
    "the reader's own figure": round(caught(pointsBy(given, "own"), at)),
    "the fit, not chosen": round(caught(pointsBy(given, "fit"), at)),
    agreement: round(caught(pointsBy(given, "confidence"), at)),
    perfect:
      faults === 0 ? 1 : round(Math.min(1, (at * given.length) / faults)),
  });
  return {
    split,
    threshold,
    groups: Object.fromEntries(
      belonging.map(({ name, slice, members }) => {
        const found: Block = block(
          members.map(({ card }) => card),
          `A and B merged, ${split}/${split}/${slice}`,
          straight,
        );
        const own = members.flatMap((one) => one.given);
        const best = members.reduce((sum, one) => sum + one.perfect, 0);
        const taken = members
          .flatMap((one) => one.unjudged)
          .filter((one) => one.accepted);
        return [
          name,
          {
            papers: members.length,
            values: found.values,
            coverage: found.coverage,
            faultAmongAccepted: found.faultAmongAccepted,
            silentWithMadeUp: found.silentWithMadeUp,
            fieldSilent: found.fieldSilent,
            acceptedRight: count(own, (one) => accepted(one) && one.right),
            acceptedFaulty: count(own, (one) => accepted(one) && !one.right),
            askedRight: count(own, (one) => !accepted(one) && one.right),
            askedFaulty: count(own, (one) => !accepted(one) && !one.right),
            untold: found.untold.untold,
            unchecked: count(taken, ({ why }) => why !== "doubtful"),
            acceptedDoubtful: count(taken, ({ why }) => why === "doubtful"),
            acceptedDoubtfulDiffers: count(taken, ({ differs }) => differs),
            eitherRight: best,
            droppedByTheMerge: best - found.values.right,
            whole: found.whole,
            papersAccepted: found.accepted.documents,
            papersAcceptedNotWhole: found.documentSilent.right,
            papersAcceptedDoubtfulDiffers: found.acceptedThoughDoubtfulDiffers,
          },
        ];
      }),
    ),
    fields: Object.fromEntries(
      fieldOrder.flatMap((field) => {
        const own = given.filter((one) => one.field === field);
        const values = all.flatMap(({ card }) =>
          card.scored.values.filter((value) => value.field === field),
        );
        const printed = count(values, ({ verdict }) =>
          ["right", "wrong", "missing"].includes(verdict),
        );
        return printed + own.length === 0
          ? []
          : [
              [
                field,
                {
                  printed,
                  acceptedRight: count(
                    own,
                    (one) => accepted(one) && one.right,
                  ),
                  acceptedWrong: count(
                    own,
                    (one) => accepted(one) && one.verdict === "wrong",
                  ),
                  acceptedMadeUp: count(
                    own,
                    (one) =>
                      accepted(one) && !one.right && one.verdict !== "wrong",
                  ),
                  askedRight: count(own, (one) => !accepted(one) && one.right),
                  askedFaulty: count(
                    own,
                    (one) => !accepted(one) && !one.right,
                  ),
                  untold: count(values, (value) => value.untold),
                  neededBy: Object.entries(required)
                    .filter(([, names]) => (names as string[]).includes(field))
                    .map(([kind]) => kind),
                },
              ],
            ];
      }),
    ),
    withoutTheEasy: (() => {
      const hard = given.filter((one) => !(one.right && easy(one)));
      const taken = hard.filter(accepted);
      const printed =
        all.reduce((sum, one) => sum + printedOn(one), 0) -
        (given.length - hard.length);
      const right = count(taken, (one) => one.right);
      return {
        leftOut: given.length - hard.length,
        printed,
        coverage: share(right, printed),
        faultAmongAccepted: share(taken.length - right, taken.length),
      };
    })(),
    everyPaperAlike: {
      coverage: mean(all.map((one) => sharesOf([one]).coverage)),
      faultAmongAccepted: mean(all.map((one) => sharesOf([one]).faults)),
      furthest: { coverage: furthest("coverage"), faults: furthest("faults") },
    },
    faultsAccepted: given
      .filter((one) => accepted(one) && !one.right)
      .map(({ id, path, verdict, given: value, truth }) => ({
        id,
        path,
        verdict,
        given: value ?? null,
        truth: truth ?? null,
      })),
    curve: [
      ...askedShares,
      ...(given.length === 0 ? [] : [under.length / given.length]),
    ]
      .sort((one, other) => one - other)
      .map((at) => curve(at)),
    askedShare,
    thresholds: [
      ...ownThresholds.map((at) =>
        atThreshold(all, "agreement", ({ reading }) => reading.confidence, at),
      ),
      ...fitThresholds.map((at) =>
        atThreshold(
          all,
          "the fit, not chosen",
          (one) =>
            Object.fromEntries(
              Object.keys(one.reading.confidence).map((path) => [
                path,
                one.given.find((value) => value.path === path)?.fit ?? 0,
              ]),
            ),
          at,
        ),
      ),
    ],
    calibration: {
      agreement: eces(given, "confidence"),
      "the fit, not chosen": eces(given, "fit"),
    },
    kinds: Object.fromEntries(
      Object.entries(paperKinds).flatMap(([name, pattern]) => {
        const members = all.filter(({ paper }) => pattern.test(paper.entry.id));
        const own = members.flatMap((one) => one.given);
        const half = (alike: boolean) => {
          const some = own.filter((one) => one.alike === alike);
          return {
            values: some.length,
            confidence: mean(some.map((one) => one.confidence)),
            right: share(
              count(some, (one) => one.right),
              some.length,
            ),
          };
        };
        return members.length === 0
          ? []
          : [
              [
                name,
                {
                  papers: members.length,
                  alike: half(true),
                  others: half(false),
                  accepted: count(members, ({ card }) => card.scored.accepted),
                },
              ],
            ];
      }),
    ),
    questions: {
      median: middle(all.map(({ asked }) => asked)),
      most: Math.max(0, ...all.map(({ asked }) => asked)),
      without: count(all, ({ asked }) => asked === 0),
      right: count(under, (one) => one.right),
      faulty: count(under, (one) => !one.right),
      withoutALabel: count(
        unjudged,
        (one) => !one.accepted && one.why === "no label",
      ),
      doubtful: count(
        unjudged,
        (one) => !one.accepted && one.why === "doubtful",
      ),
      unsettled: count(
        unjudged,
        (one) => !one.accepted && one.why === "unsettled",
      ),
    },
    stops: Object.fromEntries(
      [...Object.values(reasons), ...Object.values(others)].map((reason) => [
        reason,
        {
          papers: count(all, ({ stops }) => stops.includes(reason)),
          alone: count(
            all,
            ({ stops }) => stops.length === 1 && stops[0] === reason,
          ),
        },
      ]),
    ),
  };
};

export const confidence = (split: string): Report =>
  reportOf(split, everyOne(split));

const plain = (value: unknown): string => {
  if (typeof value !== "object" || value === null) {
    return typeof value === "string" ? value : "";
  }
  if ("scheme" in value) {
    const { scheme, bankCode, number } = value as BankAccount;
    return [scheme, bankCode, number].filter((part) => part !== null).join(" ");
  }
  if ("id" in value) {
    return formatTaxId(value as TaxId);
  }
  return "minor" in value
    ? formatAmount(value as Money, "en-GB")
    : "micro" in value
      ? formatUnitPrice(value as UnitPrice, "en-GB", true)
      : "milli" in value
        ? formatQuantity(value as Quantity, "en-GB")
        : formatRate(value as Rate, "en-GB");
};

const madeOf = (field: string): string =>
  field
    .replace(
      /^lineItems\.(\d+)\./u,
      (_, index: string) => `line ${String(Number(index) + 1)}, `,
    )
    .replace(/^lineItems\./u, "a line's ");

export const confidenceTable = (report: Report): string => {
  const { fields, groups: found, questions, everyPaperAlike: alike } = report;
  const { furthest } = alike;
  const hard = report.withoutTheEasy;
  return `${[
    `# How sure the merge is, on ${report.split}`,
    "",
    `A's value, and B's where A gives none; accepted from a confidence of ${String(report.threshold)}, which a value has when both readers give the same (docs/merge.md). A fault is a value that is wrong, one in a place the paper leaves empty, or one in a line the paper does not have. Intervals as in docs/metrics.md.`,
    "",
    "## What becomes of the values",
    "",
    ...rows(
      ["", ...Object.keys(found)],
      (
        [
          ["papers", (one) => one.papers],
          ["values printed", (one) => one.values.of],
          ["given right, accepted or not", (one) => shown(one.values)],
          ["accepted, of those printed", (one) => shown(one.coverage)],
          ["accepted and right", (one) => one.acceptedRight],
          ["accepted and faulty", (one) => one.acceptedFaulty],
          ["faults among the accepted", (one) => shown(one.faultAmongAccepted)],
          [
            "silent error over the values printed, made-up ones in it",
            (one) => shown(one.silentWithMadeUp),
          ],
          ["the same, misread values alone", (one) => shown(one.fieldSilent)],
          ["asked, and it was right", (one) => one.askedRight],
          ["asked, and it was faulty", (one) => one.askedFaulty],
          ["printed, and left out without a word", (one) => one.untold],
          ["accepted where the key says nothing", (one) => one.unchecked],
          [
            "accepted on a place too damaged to judge, and of them another value than the key's",
            (one) =>
              `${String(one.acceptedDoubtful)} and ${String(one.acceptedDoubtfulDiffers)}`,
          ],
          ["right in either reader", (one) => one.eitherRight],
          ["of them not given by the merge", (one) => one.droppedByTheMerge],
          ["papers given wholly right", (one) => shown(one.whole)],
          ["papers accepted", (one) => one.papersAccepted],
          ["of them not wholly right", (one) => one.papersAcceptedNotWhole],
          [
            "of them with another value on a doubtful place",
            (one) => one.papersAcceptedDoubtfulDiffers,
          ],
        ] as [string, (one: Report["groups"][string]) => string | number][]
      ).map(([name, of]) => [name, ...Object.values(found).map(of)]),
    ),
    "",
    "## By field",
    "",
    "A printed value is left out without a word when neither reader gives anything in its place. Where one gives a text that is no value, the paper stops. The clerk is asked to look for a field that nobody gives only where the kind of paper needs it.",
    "",
    ...rows(
      [
        "Field",
        "Printed",
        "Accepted, right",
        "Accepted, wrong",
        "Accepted, made up",
        "Asked, right",
        "Asked, faulty",
        "Left out without a word",
        "Then the clerk is asked",
      ],
      Object.entries(fields).map(([field, one]) => [
        madeOf(field),
        one.printed,
        one.acceptedRight,
        one.acceptedWrong,
        one.acceptedMadeUp,
        one.askedRight,
        one.askedFaulty,
        one.untold,
        one.neededBy.length === 0
          ? "no"
          : `on an ${one.neededBy.join(" or a ")}`,
      ]),
    ),
    "",
    "## Every accepted fault",
    "",
    ...rows(
      ["Paper", "Place", "Fault", "Given by both", "Printed"],
      report.faultsAccepted.map((one) => [
        one.id,
        madeOf(one.path),
        one.verdict === "invented" ? "the paper has none" : one.verdict,
        plain(one.given),
        plain(one.truth),
      ]),
    ),
    "",
    "## Is it only the easy values, or one paper?",
    "",
    `- Without the ${String(hard.leftOut)} right values that are a currency, a quantity of 1 or a rate of 0%: ${percent(hard.coverage)} of ${String(hard.printed)} accepted, faults among the accepted ${percent(hard.faultAmongAccepted)}.`,
    `- With every paper weighing the same: ${percent(alike.coverage)} accepted, faults among the accepted ${percent(alike.faultAmongAccepted)}.`,
    `- One paper left out moves the coverage by at most ${percent(Math.abs(furthest.coverage.move))} (${furthest.coverage.id}) and the faults among the accepted by at most ${percent(Math.abs(furthest.faults.move))} (${furthest.faults.id}).`,
    "",
    "## Errors caught against values asked",
    "",
    "If a clerk is asked about this share of the values given, the least sure first, this share of the faults is among them. Random order and the reader's own figure (A's lowest score, or B's probability where only B gives the value) are the lines to beat; perfect knows the faults. Agreement has two levels, so between them its order is chance.",
    "",
    ...rows(
      [
        "Asked",
        "Random",
        "The reader's own figure",
        "The fit, not chosen",
        "Agreement",
        "Perfect",
      ],
      report.curve.map((one) => [
        `${percent(one.asked)}${one.asked === report.askedShare ? ", the frozen point" : ""}`,
        percent(one.random),
        percent(one["the reader's own figure"]),
        percent(one["the fit, not chosen"]),
        percent(one.agreement),
        percent(one.perfect),
      ]),
    ),
    "",
    "## At other thresholds",
    "",
    "For the reader; it decided nothing.",
    "",
    ...rows(
      [
        "Confidence",
        "Threshold",
        "Values accepted",
        "Right, of those printed",
        "Faults among the accepted",
        "Silent error, made-up ones in it",
        "Papers accepted",
        "Of them not wholly right",
      ],
      report.thresholds.map((one) => [
        one.confidence,
        one.threshold,
        one.accepted,
        percent(one.coverage),
        `${String(one.faults)}, ${percent(one.faultAmongAccepted)}`,
        percent(one.silentWithMadeUp),
        one.papers,
        one.papersNotWhole,
      ]),
    ),
    "",
    "## Is a confidence true?",
    "",
    "By kind of paper: the mean confidence beside the share that was right, a made-up value counted as a fault.",
    "",
    ...rows(
      [
        "Kind of paper",
        "Papers",
        "Both give the same",
        "Confidence",
        "Right",
        "All others",
        "Confidence",
        "Right",
        "Papers accepted",
      ],
      Object.entries(report.kinds).map(([name, one]) => [
        name,
        one.papers,
        one.alike.values,
        percent(one.alike.confidence),
        percent(one.alike.right),
        one.others.values,
        percent(one.others.confidence),
        percent(one.others.right),
        one.accepted,
      ]),
    ),
    "",
    `Mean gap between confidence and share right over ten bins (ECE): ${percent(report.calibration.agreement[1])} for agreement and ${percent(report.calibration["the fit, not chosen"][1])} for the fit with made-up values as faults; ${percent(report.calibration.agreement[0])} and ${percent(report.calibration["the fit, not chosen"][0])} on right and misread values alone, as the scorer counts it.`,
    "",
    "## The clerk's work",
    "",
    `Of ${String(questions.right + questions.faulty)} values asked that the key can judge, ${String(questions.right)} were right and ${String(questions.faulty)} faulty; ${String(questions.withoutALabel + questions.doubtful + questions.unsettled)} more it cannot: ${String(questions.withoutALabel)} have no label, ${String(questions.doubtful)} stand on a place too damaged to judge and ${String(questions.unsettled)} on an unsettled label. A paper has ${String(questions.median)} questions in the middle and ${String(questions.most)} at most; ${String(questions.without)} papers have none.`,
    "",
    ...rows(
      ["What stops a paper", "Papers", "By this alone"],
      Object.entries(report.stops).map(([reason, one]) => [
        reason,
        one.papers,
        one.alone,
      ]),
    ),
  ].join("\n")}\n`;
};

const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/confidence.ts")) {
  for (const split of argv.slice(2)) {
    if (split === "test") {
      refuseWhatMoved();
    }
    const report = confidence(split);
    const path = `evals/results/confidence-${split}`;
    writeFileSync(`${path}.json`, `${JSON.stringify(report, null, 1)}\n`);
    writeFileSync(`${path}.md`, confidenceTable(report));
  }
}
