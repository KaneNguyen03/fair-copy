import type { Document } from "@fair-copy/core";
import {
  type Addition,
  corrected,
  type Correction,
  itemsAbove,
  rowsOf,
} from "../evals/src/additions.ts";
import { straight } from "../evals/src/bends.ts";
import type { Reading } from "../evals/src/document.ts";
import { type AnyField, hasValue, sameValue } from "../evals/src/fields.ts";
import { perfect } from "../evals/src/made.ts";
import { type Prediction, readingsOf } from "../evals/src/prediction.ts";
import type { Row } from "../evals/src/rows.ts";
import { type KeyEntry, scorecards, shown } from "../evals/src/score.ts";
import {
  type Block,
  block,
  type Figure,
  type Scorecard,
} from "../evals/src/summary.ts";
import {
  checkedPrediction,
  doubt,
  entries,
  sha256,
  threshold,
  touchedBy,
} from "./score.ts";

type Files = {
  existsSync: (path: string) => boolean;
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { existsSync, readdirSync, readFileSync, writeFileSync }: Files =
  await import(filesWithoutNodeTypes);

export const splits = ["calibration", "test"] as const;
export type Split = (typeof splits)[number];
type Labelled = { id: string; additions: Addition[] };
type Key = { receipts: number; documents: Labelled[] };
type Pair<T> = { scorer: T; corrected: T };

const keyPath = (split: string): string => `evals/additions/cord-${split}.json`;
const resultPath = (ending: string): string =>
  `evals/results/additions.${ending}`;
const ruleFiles = [
  "evals/src/additions.ts",
  "evals/fixtures/additions.json",
  "batch/src/fair_copy_batch/golden/additions.py",
];

const moving = [
  "rows",
  "whole",
  "documentSilent",
  "faultAmongAccepted",
  "silentWithMadeUp",
] as const;
type Moving = Pick<Block, (typeof moving)[number]>;
export type Part = {
  accepted: { values: number; faults: number; printedAsAdditions: number };
  lines: { given: number; madeUp: number; printedAsAdditions: number };
  papersWhole: { of: number; scorer: number; corrected: number };
  ifCountedRight: { faults: number; of: number };
  figures: Pair<Moving>;
};
export type Reader = {
  reader: string;
  prediction: string;
  parts: Record<string, Part>;
  additions: {
    told: number;
    atAPrice: number;
    atNought: number;
    valuesThatLeave: number;
    valuesTheLabelLacks: number;
    toldIfThePlaceDidNotMatter: number;
    mayBeWithoutAPrice: number;
  };
  repeatsOfTheItem: { lines: number; told: number };
  strangeReceipts: { tries: number; told: number[]; acceptedFaults: number[] };
};
export type Counted = {
  receipts: number;
  withAdditions: number;
  additions: number;
  atAPrice: number;
  atNought: number;
  withoutAPrice: number;
  readers: Record<string, Reader>;
  madeToWin: Record<string, Part>;
};
export type Report = {
  rule: string;
  files: Record<string, string>;
  threshold: number;
  splits: Partial<Record<Split, Counted>>;
};

const json = <T>(path: string): T =>
  JSON.parse(readFileSync(path, "utf8")) as T;
const silence: Reading = { document: null, confidence: {}, flagged: [] };
const nothing: AnyField = { status: "not-looked-for" };
const sum = (values: readonly number[]): number =>
  values.reduce((total, value) => total + value, 0);

const noughtOrPrice = ({ cells }: Addition): "price" | "nought" | null => {
  const amounts = [cells.amount, cells.unitPrice].flatMap((cell) =>
    cell !== undefined && hasValue(cell)
      ? [(cell as { value: { minor?: number; micro?: number } }).value]
      : [],
  );
  return amounts.length === 0
    ? null
    : amounts.some(({ minor, micro }) => (minor ?? micro) !== 0)
      ? "price"
      : "nought";
};

type Paper = { entry: KeyEntry; reading: Reading; card: Scorecard };
type Put = Paper & { correction: Correction };

const papersOf = (
  members: readonly KeyEntry[],
  readings: ReadonlyMap<string, Reading>,
  doubtful: ReadonlyMap<string, ReadonlySet<string>>,
): Paper[] =>
  scorecards(members, readings, doubtful, threshold).map((card, at) => {
    const entry = members[at] as KeyEntry;
    return { entry, reading: readings.get(entry.id) ?? silence, card };
  });

const put = (
  papers: readonly Paper[],
  additionsOf: (id: string) => readonly Addition[],
): Put[] =>
  papers.map((paper) => ({
    ...paper,
    correction: corrected(
      paper.entry.truth,
      paper.reading,
      paper.card.scored,
      additionsOf(paper.entry.id),
    ),
  }));

const isCord = ({ entry }: Paper): boolean => entry.source === "cord";

const movingOf = (one: Block): Moving =>
  Object.fromEntries(moving.map((name) => [name, one[name]])) as Moving;

export const blocksOf = (
  papers: readonly Put[],
  name: string,
): Pair<Block> => ({
  scorer: block(
    papers.map(({ card }) => card),
    name,
    straight,
  ),
  corrected: block(
    papers.map(({ card, correction }) => ({
      ...card,
      scored: correction.scored,
    })),
    name,
    straight,
  ),
});

const partOf = (papers: readonly Put[], name: string): Part => {
  const blocks = blocksOf(papers, name);
  const { scorer, corrected: after } = blocks;
  const { right: faults, of: values } = scorer.faultAmongAccepted;
  return {
    accepted: {
      values,
      faults,
      printedAsAdditions: faults - after.faultAmongAccepted.right,
    },
    lines: {
      given: scorer.rows.predicted,
      madeUp: scorer.rows.invented,
      printedAsAdditions: scorer.rows.invented - after.rows.invented,
    },
    papersWhole: {
      of: scorer.whole.of,
      scorer: scorer.whole.right,
      corrected: after.whole.right,
    },
    ifCountedRight: { faults: after.faultAmongAccepted.right, of: values },
    figures: { scorer: movingOf(scorer), corrected: movingOf(after) },
  };
};

const repeatsOn = ({ entry, reading, correction }: Put): number[] => {
  const key = rowsOf(entry.truth);
  const given = rowsOf(reading.document);
  const { madeUp, itemOf } = itemsAbove(entry.truth, reading);
  const told = new Set(correction.told.map(({ line }) => line));
  const isARepeat = (line: number): boolean => {
    const item = itemOf(line);
    const own = (item === null ? undefined : key[item]?.amount) ?? nothing;
    const mine = given[line]?.amount ?? nothing;
    return (
      hasValue(own) &&
      hasValue(mine) &&
      sameValue("money", own.value, mine.value, straight)
    );
  };
  const repeats = madeUp.filter(isARepeat);
  return [repeats.length, repeats.filter((line) => told.has(line)).length];
};

export const mayBeWithoutAPrice = (
  { entry, reading, correction }: Put,
  additions: readonly Addition[],
): number => {
  const { madeUp, itemOf } = itemsAbove(entry.truth, reading);
  const told = new Set(correction.told.map(({ line }) => line));
  const items = madeUp.filter((line) => !told.has(line)).map(itemOf);
  const under = (item: number): number =>
    Math.min(
      items.filter((one) => one === item).length,
      additions.filter(
        (one) => one.under === item && noughtOrPrice(one) === null,
      ).length,
    );
  return sum(rowsOf(entry.truth).map((_, item) => under(item)));
};

const strangeTo = (
  papers: readonly Paper[],
  labelled: readonly Labelled[],
): Reader["strangeReceipts"] => {
  const own = new Map(labelled.map(({ id }, at) => [id, at]));
  const tries = labelled.slice(1).map((_, shift) =>
    put(papers, (id) => {
      const at = own.get(id);
      return at === undefined
        ? []
        : (labelled[(at + shift + 1) % labelled.length]?.additions ?? []);
    }),
  );
  return {
    tries: tries.length,
    told: tries.map((some) =>
      sum(some.map(({ correction }) => correction.told.length)),
    ),
    acceptedFaults: tries.map((some) =>
      sum(
        some.flatMap(({ correction }) =>
          correction.told.map(({ accepted }) => accepted),
        ),
      ),
    ),
  };
};

const readerOf = (
  prediction: Prediction,
  path: string,
  members: readonly KeyEntry[],
  labelled: readonly Labelled[],
  doubtful: ReadonlyMap<string, ReadonlySet<string>>,
  split: string,
): Reader => {
  const name = prediction.reader.name;
  const additions = new Map(labelled.map((one) => [one.id, one.additions]));
  const every = put(
    papersOf(members, readingsOf(prediction), doubtful),
    (id) => additions.get(id) ?? [],
  );
  const receipts = every.filter(isCord);
  const told = receipts.flatMap(({ correction }) => correction.told);
  const repeats = receipts.map(repeatsOn);
  const count = (of: (one: Correction) => number): number =>
    sum(receipts.map(({ correction }) => of(correction)));
  return {
    reader: name,
    prediction: path,
    parts: {
      "source cord": partOf(receipts, `${name}/${split}/source cord`),
      all: partOf(every, `${name}/${split}/all`),
    },
    additions: {
      told: told.length,
      atAPrice: told.filter(({ money }) => money).length,
      atNought: told.filter(({ money }) => !money).length,
      valuesThatLeave: count(({ leaves }) => leaves.length),
      valuesTheLabelLacks: count(({ leftOver }) => leftOver.length),
      toldIfThePlaceDidNotMatter: count(({ elsewhere }) => elsewhere),
      mayBeWithoutAPrice: sum(
        receipts.map((paper) =>
          mayBeWithoutAPrice(paper, additions.get(paper.entry.id) ?? []),
        ),
      ),
    },
    repeatsOfTheItem: {
      lines: sum(repeats.map(([lines]) => lines ?? 0)),
      told: sum(repeats.map(([, one]) => one ?? 0)),
    },
    strangeReceipts: strangeTo(receipts, labelled),
  };
};

const read = (value: unknown): AnyField =>
  ({ status: "read", text: "withheld", value, at: [] }) as AnyField;
const one = read({ milli: 1000 });
const nought = read({ minor: 0, currency: "IDR" });
type Trick = (row: Row, additions: readonly Addition[]) => Row[];
const tricks: Record<string, Trick> = {
  "every addition, rightly": (_, additions) =>
    additions.map(({ cells }) => cells),
  "a 1 under every item": () => [{ quantity: one }],
  "a nought under every item": () => [{ amount: nought }],
  "a 1 at nought under every item": () => [{ quantity: one, amount: nought }],
  "every item's own price again under it": (row) => [
    { quantity: one, amount: row.amount ?? nothing },
  ],
};

const tricked = (
  entry: KeyEntry,
  additions: readonly Addition[],
  trick: Trick,
): Reading => {
  const { document } = perfect(entry);
  const rows = rowsOf(document).flatMap((row, item) => [
    row,
    ...trick(
      row,
      additions.filter(({ under }) => under === item),
    ),
  ]);
  const given = {
    ...document,
    lineItems:
      rows.length === 0
        ? { status: "absent" }
        : { status: "read", rows, at: [] },
  } as unknown as Document;
  return {
    document: given,
    confidence: Object.fromEntries([
      ...Object.keys(given.fields).map((name) => [name, 1]),
      ...rows.flatMap((row, line) =>
        Object.keys(row).map((cell) => [`lineItems.${line}.${cell}`, 1]),
      ),
    ]) as Record<string, number>,
    flagged: [],
  };
};

const madeToWin = (
  receipts: readonly KeyEntry[],
  labelled: readonly Labelled[],
): Record<string, Part> => {
  const additions = new Map(labelled.map((each) => [each.id, each.additions]));
  return Object.fromEntries(
    Object.entries(tricks).map(([name, trick]) => {
      const readings = new Map(
        receipts.map((entry) => [
          entry.id,
          tricked(entry, additions.get(entry.id) ?? [], trick),
        ]),
      );
      return [
        name,
        partOf(
          put(
            papersOf(receipts, readings, new Map()),
            (id) => additions.get(id) ?? [],
          ),
          `a perfect reader with ${name}`,
        ),
      ];
    }),
  );
};

const predictionsWith = (): { path: string; prediction: Prediction }[] =>
  readdirSync("evals/predictions")
    .sort()
    .map((name) => `evals/predictions/${name}`)
    .map((path) => ({ path, prediction: checkedPrediction(path) }));

const membersOf = (prediction: Prediction, split: string): KeyEntry[] =>
  touchedBy(prediction).filter((entry) => entry.split === split);

export const counted = (split: string): Counted => {
  const { receipts, documents } = json<Key>(keyPath(split));
  const kinds = documents.flatMap(({ additions }) =>
    additions.map(noughtOrPrice),
  );
  const count = (kind: ReturnType<typeof noughtOrPrice>): number =>
    kinds.filter((each) => each === kind).length;
  const doubtful = doubt();
  return {
    receipts,
    withAdditions: documents.length,
    additions: kinds.length,
    atAPrice: count("price"),
    atNought: count("nought"),
    withoutAPrice: count(null),
    readers: Object.fromEntries(
      predictionsWith().flatMap(({ path, prediction }) => {
        const members = membersOf(prediction, split);
        return members.some(({ source }) => source === "cord")
          ? [
              [
                path.replace(/^.*\/|\.json$/gu, ""),
                readerOf(prediction, path, members, documents, doubtful, split),
              ],
            ]
          : [];
      }),
    ),
    madeToWin: madeToWin(
      entries().filter(
        (entry) => entry.split === split && entry.source === "cord",
      ),
      documents,
    ),
  };
};

export type Lies = {
  kept: Report | null;
  files: Record<string, string>;
  keys: readonly string[];
};

export const lying = (): Lies => ({
  kept: existsSync(resultPath("json"))
    ? json<Report>(resultPath("json"))
    : null,
  files: Object.fromEntries(
    ruleFiles.map((path) => [path, sha256(readFileSync(path, "utf8"))]),
  ),
  keys: splits.filter((split) => existsSync(keyPath(split))),
});

const byAnotherRule = (split: Split, { kept, files }: Lies): string | null => {
  const before = kept?.files ?? {};
  const other = Object.keys({ ...before, ...files }).filter(
    (path) => before[path] !== files[path],
  );
  return kept?.splits[split] === undefined || other.length === 0
    ? null
    : `${split} was counted with another ${other.join(" and another ")}`;
};

export const complaint = (lies: Lies): string | null => {
  const isCounted = lies.kept?.splits.test !== undefined;
  return lies.keys.includes("test") === isCounted
    ? byAnotherRule("test", lies)
    : isCounted
      ? `test is counted and ${keyPath("test")} is not there`
      : `${keyPath("test")} is there and test is not counted: only "npm run additions -- test" may go on from here`;
};

export const refusal = (asked: string, lies: Lies): string | null =>
  asked === "calibration"
    ? complaint(lies)
    : asked !== "test"
      ? "npm run additions -- calibration|test"
      : lies.kept?.splits.test === undefined
        ? byAnotherRule("calibration", lies)
        : `${resultPath("json")} holds test already: it is counted once`;

export const afterCounting = (
  asked: string,
  lies: Lies,
  makeTheKey: (split: string) => void,
  count: (split: string) => Counted,
): Report => {
  const refused = refusal(asked, lies);
  if (refused !== null) {
    throw new Error(refused);
  }
  makeTheKey(asked);
  const found = { ...lies.kept?.splits, [asked]: count(asked) };
  return {
    rule: 'docs/metrics.md, "A receipt\'s additions"',
    files: lies.files,
    threshold,
    splits: Object.fromEntries(
      splits.flatMap((split) =>
        found[split] === undefined ? [] : [[split, found[split]]],
      ),
    ),
  };
};

const line = (cells: readonly (string | number)[]): string =>
  `| ${cells.map(String).join(" | ")} |`;
const head = (...names: string[]): string[] => [
  line(names),
  line(names.map(() => "---")),
];
const beside = (before: number, after: number): string =>
  before === after ? String(before) : `${before}, corrected ${after}`;
const share = (one: Figure): string =>
  one.of === 0 ? "none accepted" : shown(one);

const meanAndMost = (tries: readonly number[]): string =>
  `${(sum(tries) / Math.max(1, tries.length)).toFixed(1)}, ${Math.max(0, ...tries)}`;

const sentence = ({ accepted }: Part): string =>
  accepted.values === 0
    ? "It gives no confidence, so nothing is accepted."
    : `${accepted.faults} of ${accepted.values} accepted values count as faults, and at least ${accepted.printedAsAdditions} of these are printed on the receipt as additions, for which our key has no place.`;

const tableOf = (split: string, found: Counted): string[] => [
  "",
  `## ${split}: ${found.receipts} receipts of CORD`,
  "",
  `${found.withAdditions} of them have additions, ${found.additions} in all: ${found.atAPrice} at a price, ${found.atNought} at nought, ${found.withoutAPrice} without a readable price in the label, which can never be told.`,
  "",
  ...head(
    "Reader, on CORD",
    "Accepted values",
    "Lines it makes up, of those it gives",
    "Of them additions: at a price, at nought",
    "Of those that stay made up, as many may be additions without a price",
    "Papers wholly right",
  ),
  ...Object.values(found.readers).map(({ reader, parts, additions }) => {
    const part = parts["source cord"] as Part;
    return line([
      reader,
      sentence(part),
      `${part.lines.madeUp} of ${part.lines.given}`,
      `${additions.told}: ${additions.atAPrice}, ${additions.atNought}`,
      `${additions.mayBeWithoutAPrice} of ${part.lines.madeUp - part.lines.printedAsAdditions}`,
      `${beside(part.papersWhole.scorer, part.papersWhole.corrected)} of ${part.papersWhole.of}`,
    ]);
  }),
  "",
  "The shares, the scorer's own first. The corrected one never stands alone.",
  "",
  ...head(
    "Reader",
    "Papers",
    "Faults among accepted values",
    "The same, corrected",
    "Faults over all printed values",
    "The same, corrected",
  ),
  ...Object.values(found.readers).flatMap(({ reader, parts }) =>
    Object.entries(parts).flatMap(([name, { figures, accepted }]) =>
      accepted.values === 0
        ? []
        : [
            line([
              reader,
              name === "all" ? "all" : "CORD",
              share(figures.scorer.faultAmongAccepted),
              share(figures.corrected.faultAmongAccepted),
              share(figures.scorer.silentWithMadeUp),
              share(figures.corrected.silentWithMadeUp),
            ]),
          ],
    ),
  ),
  "",
  "### What the rule leaves standing, and what it could let through",
  "",
  ...head(
    "Reader, on CORD",
    "Values that leave the faults",
    "Values on told lines that the label lacks, still faults",
    "Lines more that would be told if the place did not matter",
    "Made-up lines that repeat the item's own price, and how many are told",
    "Lines told with a strange receipt's additions, over every other receipt: the mean and the most",
    "Accepted faults that would leave by it: the mean and the most",
  ),
  ...Object.values(found.readers).map(
    ({ reader, additions, repeatsOfTheItem, strangeReceipts }) =>
      line([
        reader,
        additions.valuesThatLeave,
        additions.valuesTheLabelLacks,
        additions.toldIfThePlaceDidNotMatter,
        `${repeatsOfTheItem.lines}, ${repeatsOfTheItem.told}`,
        meanAndMost(strangeReceipts.told),
        meanAndMost(strangeReceipts.acceptedFaults),
      ]),
  ),
  "",
  ...head(
    "A perfect reader that also gives",
    "Lines it makes up",
    "Faults among accepted values",
    "Papers wholly right",
  ),
  ...Object.entries(found.madeToWin).map(
    ([name, { lines, accepted, papersWhole }]) =>
      line([
        name,
        beside(lines.madeUp, lines.madeUp - lines.printedAsAdditions),
        `${beside(accepted.faults, accepted.faults - accepted.printedAsAdditions)} of ${beside(accepted.values, accepted.values - accepted.printedAsAdditions)}`,
        beside(papersWhole.scorer, papersWhole.corrected),
      ]),
  ),
];

export const additionsTable = (report: Report): string =>
  `${[
    "# A receipt's additions: what the scorer calls made up and CORD's label has",
    "",
    "The rule stands in docs/metrics.md, \"A receipt's additions\". It corrects our key and is no gain of a reader: calibration and test had been seen before it was written. The scorer's own figure leads, and the keys and results it stands on are as they were. Made by `npm run additions -- <split>`.",
    ...Object.entries(report.splits).flatMap(([split, found]) =>
      tableOf(split, found),
    ),
  ].join("\n")}\n`;

export const linesForTheSecondCount = (
  split: string,
): Record<string, Record<string, [number, number | null][]>> =>
  Object.fromEntries(
    predictionsWith().flatMap(({ path, prediction }) => {
      const readings = readingsOf(prediction);
      const receipts = membersOf(prediction, split).filter(
        ({ source }) => source === "cord",
      );
      return receipts.length === 0
        ? []
        : [
            [
              path.replace(/^.*\/|\.json$/gu, ""),
              Object.fromEntries(
                receipts.map((entry) => {
                  const { madeUp, itemOf } = itemsAbove(
                    entry.truth,
                    readings.get(entry.id) ?? silence,
                  );
                  return [entry.id, madeUp.map((each) => [each, itemOf(each)])];
                }),
              ),
            ],
          ];
    }),
  );

type Runs = {
  execFileSync: (
    command: string,
    args: string[],
    options: { stdio: "inherit" },
  ) => void;
};
const runsWithoutNodeTypes = "node:child_process";
const { execFileSync }: Runs = await import(runsWithoutNodeTypes);
const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/additions.ts")) {
  const [, , what, which] = argv;
  if (what === "lines" && which !== undefined) {
    writeFileSync(
      1 as unknown as string,
      JSON.stringify(linesForTheSecondCount(which)),
    );
  } else {
    const report = afterCounting(
      what ?? "",
      lying(),
      (split) => {
        execFileSync(
          "uv",
          [
            "run",
            "python",
            "-m",
            "fair_copy_batch.golden.additions",
            "--split",
            split,
          ],
          { stdio: "inherit" },
        );
      },
      counted,
    );
    writeFileSync(resultPath("json"), `${JSON.stringify(report, null, 1)}\n`);
    writeFileSync(resultPath("md"), additionsTable(report));
  }
}
