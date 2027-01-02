import type { Block, Figure as Scored } from "../evals/src/summary.ts";
import { fieldOrder } from "../evals/src/summary.ts";
import {
  draws,
  generator,
  hashed,
  type Interval,
  percentiles,
  seed,
  wilson,
} from "../evals/src/intervals.ts";
import {
  type Alone,
  aloneOn,
  type ByReader,
  damageLevels,
  type Figure,
  type Figures,
  type Line,
  type Opened,
  openedShares,
  type Reader,
  type Share,
  type Source,
  type SourceName,
  sourceNames,
  type WithoutShare,
} from "../site/src/score/figures.ts";
import type { Alone as AloneCounted } from "./alone.ts";
import { everyOne } from "./confidence.ts";

type Files = {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { existsSync, readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);
declare const console: { log: (line: string) => void };
declare const process: { argv: string[] };

export const figuresPath = "site/src/score/figures.json";
const results = "evals/results";
export const openedPath = `${results}/opened-calibration.json`;

type Results = {
  threshold: number;
  basis: { keys: Record<string, string> };
  splits: Record<
    string,
    { documents: number; withoutReading: number; blocks: Record<string, Block> }
  >;
};
type Group = {
  papers: number;
  values: Scored;
  coverage: Scored;
  faultAmongAccepted: Scored;
  whole: Scored;
  papersAccepted: number;
  untold: number;
  unchecked: number;
  acceptedDoubtful: number;
};
type Confidence = {
  threshold: number;
  stops: Record<string, { papers: number; alone: number }>;
  groups: Record<string, Group>;
  kinds: Record<string, { papers: number }>;
  questions: { median: number };
};
type Together = {
  groups: Record<string, { shares: Record<string, Scored> }>;
};
type BySupplier = Counted & {
  share: number | null;
  suppliers: number;
  bySupplier: Interval | null;
};
type Counted = { right: number; of: number };
type Decided = {
  papers: number;
  rightDecision: BySupplier;
  rightForWrongReasons: number;
  cases: { rule: string; caught: BySupplier; matched: number }[];
  falseHolds: BySupplier;
  wrongMatches: number;
  trueMatches: { found: number; of: number };
  withoutAQuestion: BySupplier;
};
type Reconciled = {
  papers: number;
  suppliers: number;
  papersOneByOne: {
    id: string;
    case: string;
    asked: string;
    atOnce: string;
  }[];
  atOnce: Record<string, { all: Decided }>;
  answers: Record<
    string,
    { all: { rightDecision: BySupplier; wrongMatches: number } }
  >;
};
type Part = {
  accepted: { values: number; faults: number; printedAsAdditions: number };
  figures: Record<"scorer" | "corrected", { faultAmongAccepted: Scored }>;
};
type AdditionsFile = {
  splits: Partial<
    Record<
      string,
      { readers: Record<string, { parts: Record<string, Part> } | undefined> }
    >
  >;
};

export type Inputs = {
  confidence: Record<"test" | "calibration", Confidence>;
  together: Together;
  readers: Record<Reader, Results>;
  reconciled: Reconciled;
  choice: {
    aim: number;
    choice: { tried: { all: { papers: number } }[] };
  };
  sets: { split: string; state?: string }[];
  alone: AloneCounted;
  bOnCalibration: Results;
  additions: AdditionsFile | null;
  opened: Figures["opened"];
};

const json = <T>(path: string): T =>
  JSON.parse(readFileSync(path, "utf8")) as T;
const result = <T>(name: string): T => json<T>(`${results}/${name}.json`);

export const inputs = (): Inputs => ({
  confidence: {
    test: result("confidence-test"),
    calibration: result("confidence-calibration"),
  },
  together: result("together-test"),
  readers: {
    a: result("extractor-a-test"),
    b: result("extractor-b-test"),
    merge: result("a-and-b-merged-test"),
  },
  reconciled: result("reconcile-test"),
  choice: result("merge-choice"),
  sets: json("docs/golden/sets.json"),
  alone: result("alone-calibration"),
  bOnCalibration: result("extractor-b-calibration"),
  additions: existsSync(`${results}/additions.json`)
    ? result("additions")
    : null,
  opened: json(openedPath),
});

export class Refused extends Error {}

const slices: Record<SourceName, { group: string; block: string }> = {
  cord: { group: "CORD, possibly seen in training", block: "source cord" },
  fatura: { group: "FATURA", block: "source fatura" },
  ours: { group: "our papers", block: "source generated" },
  vietnamese: { group: "our Vietnamese papers", block: "language vi" },
};
export const withheld = "a receipt's text, which this project withholds itself";
const engines: Record<Reader, string> = {
  a: "A alone",
  b: "B alone",
  merge: "the merge",
};

const found = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) {
    throw new Refused(`${what} is not in the results`);
  }
  return value;
};

const withInterval = (
  { right, of }: Counted,
  share: number | null,
  interval: Interval | null,
  what: string,
): Interval => {
  if (share === null || interval === null) {
    throw new Refused(`${what} is a share without an interval`);
  }
  if (Math.abs(share - right / of) > 0.0001) {
    throw new Refused(`${what} is a share that its counts do not give`);
  }
  return interval;
};

export const figureOf = (
  { right, of, printed, share, interval, approximate }: Scored,
  what: string,
): Figure => {
  if (!printed) {
    return { right, of, why: "too few" };
  }
  const { lower, upper } = withInterval({ right, of }, share, interval, what);
  return { right, of, lower, upper, approximate };
};

const shareOf = (figure: Scored, what: string): Share => {
  const one = figureOf(figure, what);
  if (!("lower" in one)) {
    throw new Refused(
      `${what} is too small to print, and the page leads with it`,
    );
  }
  return one;
};

const bySupplier = (
  { right, of, share, suppliers, bySupplier: interval }: BySupplier,
  what: string,
): Figure => {
  if (suppliers < 2) {
    return { right, of, why: "one supplier" };
  }
  const { lower, upper } = withInterval({ right, of }, share, interval, what);
  return { right, of, lower, upper, approximate: false };
};

const count = (right: number, of: number): WithoutShare => ({
  right,
  of,
  why: "a count",
});

const agree = (one: Counted, other: Counted, what: string): void => {
  if (one.right !== other.right || one.of !== other.of) {
    throw new Refused(
      `two files disagree on ${what}: ${String(one.right)} of ${String(one.of)} and ${String(other.right)} of ${String(other.of)}`,
    );
  }
};

export const sideOf = ({ lower, upper }: Share, aim: number): Line =>
  lower > aim ? "over" : upper <= aim ? "under" : "across";

export const lineOf = (
  frozen: Share,
  corrected: Share | null,
  aim: number,
): Line => {
  const side = sideOf(frozen, aim);
  return corrected === null || sideOf(corrected, aim) === side
    ? side
    : "disputed";
};

const partOf = ({ right, of }: Counted): number => right / of;
const mostOfOurs = { share: 0.005, upper: 0.01 };

export const headlineOf = (
  ours: Share,
  others: readonly Share[],
): Figures["headline"] => {
  if (partOf(ours) > mostOfOurs.share || ours.upper > mostOfOurs.upper) {
    throw new Refused(
      "the headline calls our own papers nearly always right, and they are not",
    );
  }
  if (others.some((one) => partOf(one) <= ours.upper)) {
    throw new Refused(
      "the headline says that the program errs more often on others' papers, and one figure does not",
    );
  }
  return { ours: "nearly always right", others: "errs more often" };
};

type Told = { printed: number; corrected: Share };

const additionsOn = (
  { additions, confidence }: Inputs,
  split: "test" | "calibration",
): Told | null => {
  const part =
    additions?.splits[split]?.readers[`a-and-b-merged-${split}`]?.parts[
      slices.cord.block
    ];
  if (part === undefined) {
    return null;
  }
  const { values, faults, printedAsAdditions } = part.accepted;
  const what = `the accepted faults of the receipts of ${split}`;
  const frozen = found(
    confidence[split].groups[slices.cord.group],
    what,
  ).faultAmongAccepted;
  agree({ right: faults, of: values }, frozen, what);
  agree(part.figures.scorer.faultAmongAccepted, frozen, what);
  return {
    printed: printedAsAdditions,
    corrected: shareOf(part.figures.corrected.faultAmongAccepted, what),
  };
};

const blockOf = ({ readers }: Inputs, reader: Reader, name: string): Block =>
  found(readers[reader].splits["test"]?.blocks[name], `${reader}, ${name}`);

const byReader = (figure: (reader: Reader) => Figure): ByReader => ({
  a: figure("a"),
  b: figure("b"),
  merge: figure("merge"),
});

const readRight = (given: Inputs, name: SourceName): ByReader => {
  const { group, block } = slices[name];
  const shares = found(given.together.groups[group], group).shares;
  return byReader((reader) => {
    const what = `the values read right, ${engines[reader]}, ${name}`;
    const figure =
      reader === "merge"
        ? found(given.confidence.test.groups[group], group).values
        : found(shares[reader === "a" ? "A right" : "B right"], what);
    agree(figure, blockOf(given, reader, block).values, what);
    return shareOf(figure, what);
  });
};

const withoutAnyQuestion = ({ reconciled }: Inputs): Decided =>
  found(
    reconciled.atOnce["hold when any question stands"],
    "the papers without a question",
  ).all;

const heldForTheirAccount = (
  given: Inputs,
  { papersAccepted }: Group,
): number => {
  const changed = withoutAnyQuestion(given).cases.find(
    ({ rule }) => rule === "bank account",
  )?.matched;
  const isHeld = given.reconciled.papersOneByOne
    .filter((one) => one.case.includes("bank account"))
    .filter(({ asked }) => asked === "nothing")
    .every(({ atOnce }) =>
      /^on hold: (?:.*, )?bank account(?:,|$)/u.test(atOnce),
    );
  if (changed !== papersAccepted || !isHeld) {
    throw new Refused(
      "the page says that each paper on which nothing is left open is on hold for its bank account, and one is not",
    );
  }
  return papersAccepted;
};

const openForTheirTextsAlone = ({ confidence: { test } }: Inputs): number => {
  const { papers, alone } = found(test.stops[withheld], withheld);
  if (papers !== test.groups[slices.cord.group]?.papers) {
    throw new Refused("the page says that no receipt can pass, and one may");
  }
  return alone;
};

const sourceOf = (
  given: Inputs,
  name: SourceName,
  corrected: Share | null,
): Source => {
  const { group, block } = slices[name];
  const on = found(given.confidence.test.groups[group], group);
  const before = found(given.confidence.calibration.groups[group], group);
  const scored = blockOf(given, "merge", block);
  agree(on.coverage, scored.coverage, `what passes, ${name}`);
  agree(
    on.faultAmongAccepted,
    scored.faultAmongAccepted,
    `the faults of what passes, ${name}`,
  );
  agree(on.whole, scored.whole, `the papers wholly right, ${name}`);
  const faults = shareOf(on.faultAmongAccepted, `the faults, ${name}`);
  return {
    papers: on.papers,
    read: shareOf(on.values, `the values, ${name}`),
    passes: shareOf(on.coverage, `what passes, ${name}`),
    untold: on.untold,
    faults,
    beyondTheKey: on.unchecked + on.acceptedDoubtful,
    line: lineOf(faults, corrected, given.choice.aim),
    onCalibration: shareOf(
      before.faultAmongAccepted,
      `the faults on calibration, ${name}`,
    ),
    whole: figureOf(on.whole, `the papers wholly right, ${name}`),
    withoutAQuestion: count(on.papersAccepted, on.papers),
    readRight: readRight(given, name),
    writtenIn: byReader((reader) => {
      const { invented, of } = blockOf(given, reader, block).invented;
      return count(invented, of);
    }),
    readWhole: byReader((reader) =>
      figureOf(
        blockOf(given, reader, block).whole,
        `the papers wholly right, ${engines[reader]}, ${name}`,
      ),
    ),
  };
};

const recordsOn = (given: Inputs): Figures["records"] => {
  const { papers, suppliers, atOnce, answers } = given.reconciled;
  const of = (reader: Reader): Decided =>
    found(atOnce[engines[reader]], engines[reader]).all;
  const caught = (rule: string): ByReader =>
    byReader((reader) =>
      bySupplier(
        found(
          of(reader).cases.find((one) => one.rule === rule),
          `${rule}, ${engines[reader]}`,
        ).caught,
        `${rule}, ${engines[reader]}`,
      ),
    );
  const by = (
    name: "falseHolds" | "withoutAQuestion" | "rightDecision",
  ): ByReader =>
    byReader((reader) =>
      bySupplier(of(reader)[name], `${name}, ${engines[reader]}`),
    );
  const clerk = found(
    answers["answers rightly"],
    "the clerk who answers rightly",
  ).all;
  const after = bySupplier(
    clerk.rightDecision,
    "the decisions after right answers",
  );
  if (!("lower" in after)) {
    throw new Refused("the decisions after right answers have no interval");
  }
  if (withoutAnyQuestion(given).trueMatches.found > 0) {
    throw new Refused(
      "the page says that on each paper found to match a reading is in question, and on one none is",
    );
  }
  return {
    papers,
    suppliers,
    bank: caught("bank account"),
    copy: caught("duplicate"),
    wronglyReleased: byReader((reader) =>
      count(of(reader).wrongMatches, of(reader).papers),
    ),
    wronglyHeld: by("falseHolds"),
    withoutAQuestion: by("withoutAQuestion"),
    matched: byReader((reader) => {
      const { found: matched, of: all } = of(reader).trueMatches;
      return count(matched, all);
    }),
    right: by("rightDecision"),
    rightForOtherReasons: {
      a: of("a").rightForWrongReasons,
      b: of("b").rightForWrongReasons,
      merge: of("merge").rightForWrongReasons,
    },
    rightAfterAnswers: after,
    wronglyReleasedAfterAnswers: clerk.wrongMatches,
  };
};

const allPapers = "all papers";
const ownScores = {
  a: "lowest score of its lines",
  b: "lowest probability inside it",
} as const;
const nearlyAsMuch = 0.9;

const aloneBesideBoth = (given: Inputs): Alone => {
  const { rows } = given.alone;
  const both = (group: string): Group =>
    found(given.confidence.calibration.groups[group], group);
  const misses = ({ right, of }: Counted): boolean =>
    of > 0 && right / of > given.choice.aim;
  for (const { reader, papers, drawnOn, inParts } of rows) {
    const { coverage } = both(papers);
    const { passes, faults } = inParts;
    if (passes.of !== coverage.of) {
      throw new Refused("one reader alone was counted on other values");
    }
    if (!misses(faults) && passes.right >= nearlyAsMuch * coverage.right) {
      throw new Refused(
        "one reader alone could let nearly as much pass as both, and the page does not say so",
      );
    }
    const isAsSaid =
      reader === "a"
        ? misses(faults) && passes.right < coverage.right
        : passes.right === 0;
    if (drawnOn === allPapers && papers === allPapers && !isAsSaid) {
      throw new Refused(
        "the page says that A alone misses the aim and B alone lets nothing pass, and one does not",
      );
    }
  }
  const on = (name: (typeof aloneOn)[number]): Alone["all"] => {
    const group = name === "all" ? allPapers : slices[name].group;
    const drawnOn = name === "all" ? allPapers : "its own source";
    const beside = (
      what: "passes" | "faults",
      scored: "coverage" | "faultAmongAccepted",
    ): ByReader =>
      byReader((reader) => {
        const which = `${what}, ${engines[reader]}, on calibration, ${name}`;
        const figure =
          reader === "merge"
            ? both(group)[scored]
            : found(
                rows.find(
                  (row) =>
                    row.reader === reader &&
                    row.score === ownScores[reader] &&
                    row.papers === group &&
                    row.drawnOn === drawnOn,
                ),
                which,
              ).inParts[what];
        return figure.of === 0
          ? { right: 0, of: 0, why: "nothing passes" }
          : figureOf(figure, which);
      });
    return {
      passes: beside("passes", "coverage"),
      faults: beside("faults", "faultAmongAccepted"),
    };
  };
  return {
    all: on("all"),
    cord: on("cord"),
    fatura: on("fatura"),
    ours: on("ours"),
  };
};

const aOnOurs = ({ alone, confidence }: Inputs): Figures["aOnOurs"] => {
  const groups = alone.aOnOurGroups;
  const [largest] = groups;
  const vietnamese = groups.filter(({ languages }) => languages.includes("vi"));
  const [only] = vietnamese;
  const { papers } = found(
    confidence.calibration.groups[slices.vietnamese.group],
    slices.vietnamese.group,
  );
  if (
    largest?.languages.join() !== "en" ||
    only?.languages.join() !== "vi" ||
    only.papers !== papers
  ) {
    throw new Refused(
      "the page tells A's faults by a Vietnamese and an English group, and the groups are others",
    );
  }
  const faultsOn = ({ faults }: typeof only): Share =>
    shareOf(faults, "A's faults on a group of ours");
  return {
    vietnamese: { papers, faults: faultsOn(only) },
    largest: {
      papers: largest.papers,
      passes: shareOf(largest.passes, "what A alone lets pass of a group"),
      faults: faultsOn(largest),
    },
  };
};

const fieldsOn = (given: Inputs): Figures["fields"] =>
  fieldOrder.flatMap((field) => {
    const on = (name: SourceName): Figure => {
      const one = blockOf(given, "merge", slices[name].block).fields[field];
      return one === undefined || one.of === 0
        ? {
            right: 0,
            of: 0,
            why: one === undefined ? "no label" : "not printed",
          }
        : figureOf(one, `${field}, ${name}`);
    };
    const all = { cord: on("cord"), fatura: on("fatura"), ours: on("ours") };
    return Object.values(all).every(({ of }) => of === 0)
      ? []
      : [{ field, in: all }];
  });

const damageOn = (given: Inputs): Figures["damage"] => {
  const on = (level: (typeof damageLevels)[number]) => {
    const block = blockOf(given, "merge", `level ${level}`);
    return {
      papers: block.documents,
      read: shareOf(block.values, `the values, ${level}`),
      passes: shareOf(block.coverage, `what passes, ${level}`),
      faults: shareOf(block.faultAmongAccepted, `the faults, ${level}`),
      unsure: block.doubtful,
    };
  };
  const all = { light: on("light"), medium: on("medium"), heavy: on("heavy") };
  const ours = blockOf(given, "merge", slices.ours.block).documents;
  if (
    Object.values(all).reduce((sum, { papers }) => sum + papers, 0) !== ours
  ) {
    throw new Refused("the levels of damage are not our own papers alone");
  }
  return all;
};

const sameBasis = ({ readers, confidence }: Inputs): void => {
  const { threshold, basis } = readers.merge;
  for (const other of [readers.a, readers.b]) {
    if (
      other.threshold !== threshold ||
      JSON.stringify(other.basis.keys) !== JSON.stringify(basis.keys)
    ) {
      throw new Refused("two readers were scored on other keys");
    }
  }
  if (confidence.test.threshold !== threshold) {
    throw new Refused("two files have another threshold");
  }
};

export const figures = (given: Inputs): Figures => {
  sameBasis(given);
  const { confidence, readers, choice, sets } = given;
  const all = found(confidence.test.groups["all papers"], "all papers");
  const before = found(
    confidence.calibration.groups["all papers"],
    "calibration",
  );
  const told = {
    test: additionsOn(given, "test"),
    calibration: additionsOn(given, "calibration"),
  };
  const corrected = told.test?.corrected ?? null;
  const sources = Object.fromEntries(
    sourceNames.map((name) => [
      name,
      sourceOf(given, name, name === "cord" ? corrected : null),
    ]),
  ) as Figures["sources"];
  const without = (reader: Reader): number =>
    found(readers[reader].splits["test"], `test, ${reader}`).withoutReading;
  if (without("merge") + without("a") > 0) {
    throw new Refused("papers without a reading of A are named nowhere");
  }
  const passing = (reader: "a" | "b"): number =>
    blockOf(given, reader, "all").coverage.right;
  if (passing("a") + passing("b") > 0) {
    throw new Refused(
      "a value of one reader alone passes, and the page says none",
    );
  }
  return {
    papers: {
      read: all.papers,
      sealed:
        sets.filter(({ split, state }) => split === "test" && state !== "empty")
          .length - all.papers,
      withoutAQuestion: heldForTheirAccount(given, all),
      openForTheirTextsAlone: openForTheirTextsAlone(given),
      untold: all.untold,
      untoldOnCalibration: before.untold,
      questions: confidence.test.questions.median,
      calibration: before.papers,
      fitted: found(choice.choice.tried[0], "the choice").all.papers,
      withAnInstruction: found(
        confidence.test.kinds["English invoice with a hidden instruction"],
        "the papers with an instruction",
      ).papers,
      heldOut: found(
        confidence.test.groups["our held-out layout"],
        "the held-out layout",
      ).papers,
    },
    aim: choice.aim,
    headline: headlineOf(sources.ours.faults, [
      sources.cord.faults,
      sources.fatura.faults,
      ...(corrected === null ? [] : [corrected]),
    ]),
    overAll: shareOf(all.faultAmongAccepted, "the faults over all papers"),
    sources,
    printedAsAdditions: {
      test: told.test?.printed ?? null,
      calibration: told.calibration?.printed ?? null,
    },
    withoutB: {
      test: without("b"),
      calibration: found(
        given.bOnCalibration.splits["calibration"],
        "calibration, b",
      ).withoutReading,
    },
    alone: aloneBesideBoth(given),
    aOnOurs: aOnOurs(given),
    records: recordsOn(given),
    opened: given.opened,
    fields: fieldsOn(given),
    damage: damageOn(given),
  };
};

type Paper = { id: string; asked: number; found: number; passed: number };

const inOrder = (papers: readonly Paper[]): Paper[] =>
  [...papers].sort(
    (one, other) =>
      other.asked - one.asked ||
      (one.id < other.id ? -1 : one.id > other.id ? 1 : 0),
  );

const foundBy = (papers: readonly Paper[]): number[] => {
  let sum = 0;
  return inOrder(papers).map((one) => (sum += one.found));
};

const faultsIn = (papers: readonly Paper[]): number =>
  papers.reduce((sum, one) => sum + one.found + one.passed, 0);

const at = (by: readonly number[], share: number): number =>
  by[Math.round(share * by.length) - 1] ?? 0;

const rounded = (value: number): number => Math.round(value * 10000) / 10000;

export const openedOn = (papers: readonly Paper[], name: string): Opened => {
  const by = foundBy(papers);
  const faults = faultsIn(papers);
  const random = generator(hashed(`${seed}/opened/${name}`));
  const drawn = Array.from({ length: draws }, () =>
    papers.map(() => papers[Math.floor(random() * papers.length)] as Paper),
  ).map((some) => ({ by: foundBy(some), faults: faultsIn(some) }));
  return {
    papers: papers.length,
    faults,
    found: by,
    at: openedShares.map((share) => {
      const right = at(by, share);
      const [lower, upper] =
        right === faults
          ? [wilson(right, faults).lower, 1]
          : percentiles(drawn.map((one) => at(one.by, share) / one.faults));
      return {
        right,
        of: faults,
        lower: rounded(lower),
        upper: rounded(upper),
        approximate: false,
      };
    }),
  };
};

const sourceIn = { cord: "cord", fatura: "fatura", ours: "generated" } as const;

export const opened = (): Figures["opened"] => {
  const papers = everyOne("calibration").map(({ paper, asked, given }) => ({
    id: paper.entry.id,
    source: paper.entry.source,
    asked,
    found: given.filter((one) => !one.right && !one.alike).length,
    passed: given.filter((one) => !one.right && one.alike).length,
  }));
  const on = (name: keyof typeof sourceIn): Opened =>
    openedOn(
      papers.filter(({ source }) => source === sourceIn[name]),
      name,
    );
  return { cord: on("cord"), fatura: on("fatura"), ours: on("ours") };
};

export const written = (value: unknown): string => `${JSON.stringify(value)}\n`;

const commands: Record<string, () => void> = {
  opened: () => {
    writeFileSync(openedPath, written(opened()));
    console.log(`${openedPath} written`);
  },
  page: () => {
    writeFileSync(figuresPath, written(figures(inputs())));
    console.log(`${figuresPath} written`);
  },
};

if (process.argv[1]?.endsWith("tools/scorecard.ts")) {
  const command = commands[process.argv[2] ?? ""];
  if (command === undefined) {
    throw new Error(
      `node tools/scorecard.ts ${Object.keys(commands).join(" | ")}`,
    );
  }
  command();
}
