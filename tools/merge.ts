import {
  confidencesOf,
  type Document,
  evidenceOf,
  type Evidence,
  frozen,
  type Frozen,
  merge,
} from "@fair-copy/core";
import {
  aim,
  calibrated,
  type Candidate,
  candidates,
  casesOf,
  type Cell,
  type Choice,
  chosenFrom,
  countsOf,
  groupsOf,
  inFolds,
  type Judge,
  judging,
  knownIn,
  type Made,
  madeFrom,
  nameOf,
  type Paper,
  type Shuffle,
  shuffledJudge,
  sure,
  tableFrom,
  type Tally,
  tallied,
  type Weighed,
  weighedIn,
  withoutWeight,
} from "../evals/src/choice.ts";
import { type AnyField, fieldNames, hasValue } from "../evals/src/fields.ts";
import { fewest } from "../evals/src/logistic.ts";
import type { Reading } from "../evals/src/document.ts";
import {
  hashInput,
  type PredictedDocument,
  type Prediction,
  readingsOf,
} from "../evals/src/prediction.ts";
import {
  checkedPrediction,
  doubt,
  entries,
  flaggedAgain,
  flagsAgain,
  oneDocumentALine,
  sha256,
} from "./score.ts";
import { inOrder } from "./signals.ts";

type Files = {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { existsSync, readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);
type Commands = { execFileSync: (name: string, given: string[]) => object };
const commandsWithoutNodeTypes = "node:child_process";
const { execFileSync }: Commands = await import(commandsWithoutNodeTypes);

type Features = {
  documents: { id: string; fields: Record<string, number[]> }[];
};
type Row = Record<string, AnyField>;

const valuesIn = (document: Document | null): string[] => {
  if (document === null) {
    return [];
  }
  const rows =
    document.lineItems.status === "read"
      ? (document.lineItems.rows as unknown as Row[])
      : [];
  return [
    ...fieldNames.filter((name) => hasValue(document.fields[name] as AnyField)),
    ...rows.flatMap((row, index) =>
      Object.entries(row).flatMap(([cell, field]) =>
        cell !== "at" && hasValue(field)
          ? [`lineItems.${String(index)}.${cell}`]
          : [],
      ),
    ),
  ];
};

export const withoutAFigure = ({ document, figures }: Paper["a"]): string[] =>
  valuesIn(document).filter((path) => figures[path] === undefined);

const readerOf = (
  reader: "a" | "b",
  split: string,
): ((id: string) => Paper["a"]) => {
  const readings = readingsOf(
    checkedPrediction(`evals/predictions/extractor-${reader}-${split}.json`),
  );
  const kept = JSON.parse(
    readFileSync(`evals/features/extractor-${reader}-${split}.json`, "utf8"),
  ) as Features;
  const figures = new Map(kept.documents.map((one) => [one.id, one.fields]));
  return (id) => {
    const own = {
      document: readings.get(id)?.document ?? null,
      figures: figures.get(id) ?? {},
    };
    const without = withoutAFigure(own);
    if (without.length > 0) {
      throw new Error(
        `${id}: extractor ${reader} gives ${without.join(", ")} without a figure`,
      );
    }
    return own;
  };
};

export const papersOf = (split: string): Paper[] => {
  const members = entries().filter((entry) => entry.split === split);
  const [a, b] = [readerOf("a", split), readerOf("b", split)];
  const groups = groupsOf(members);
  const doubtful = doubt();
  return members.map((entry) => ({
    entry,
    a: a(entry.id),
    b: b(entry.id),
    doubtful: doubtful.get(entry.id) ?? new Set(),
    group: groups.get(entry.id) ?? entry.id,
  }));
};

export const isCord = ({ entry }: Paper): boolean => entry.source === "cord";
const isOurs = ({ entry }: Paper): boolean => entry.source === "generated";
const isFatura = ({ entry }: Paper): boolean => entry.source === "fatura";

type Shuffled = {
  verdicts: string;
  ahead: number | null;
  accepted: number;
  faultAmongAccepted: number | null;
  faultAmongAll: number;
  chosen: string;
  how: Choice["how"];
};
type Across = {
  fitted: string;
  on: string;
  candidate: string;
  tally: Tally;
};
export type Report = {
  split: string;
  sure: number;
  aim: number;
  choice: Choice;
  withoutAGroup: { group: string; chosen: string; how: Choice["how"] }[];
  cells: (Cell & { taken: string; folds: number })[];
  shuffled: Shuffled[];
  weights: Record<string, number>;
  withoutWeight: string[];
  readAsAnother: Record<
    string,
    { papers: number; kind: number; vietnamese: number }
  >;
  across: Across[];
};

const weighedInFolds = (
  papers: readonly Paper[],
  candidate: Candidate,
  judge: Judge,
): Weighed[] => {
  const made = inFolds(papers, candidate, judge);
  return papers.flatMap((paper) =>
    weighedIn(paper, made.get(paper.group) as Made, judge),
  );
};

export const theFit: Candidate = { merge: "M1", trust: "fit" };
const firstMerge = candidates.filter((one) => one.merge === "M1");

const shuffledLine = (
  papers: readonly Paper[],
  judge: Judge,
  verdicts: string,
): Shuffled => {
  const weighed = weighedInFolds(papers, theFit, judge);
  const accepted = weighed.filter(({ confidence }) => confidence >= sure);
  const faults = (some: readonly Weighed[]): number =>
    some.filter(({ right }) => !right).length;
  const figures = (right: boolean): number[] =>
    weighed
      .filter((one) => one.right === right)
      .map(({ confidence }) => confidence);
  const share = (some: readonly Weighed[]): number =>
    Math.round((faults(some) / some.length) * 100000) / 100000;
  const { chosen, how } = chosenFrom(papers, judge, firstMerge);
  return {
    verdicts,
    ahead: inOrder(figures(true), figures(false)),
    accepted: accepted.length,
    faultAmongAccepted: accepted.length === 0 ? null : share(accepted),
    faultAmongAll: share(weighed),
    chosen,
    how,
  };
};

const shuffles: Shuffle[] = ["within a paper", "between papers"];

export const choose = (): Report => {
  const split = "calibration";
  const every = papersOf(split).filter(({ entry }) => entry.fit);
  const papers = every.filter((paper) => !isCord(paper));
  const judge = judging(flagsAgain);
  const choice = chosenFrom(papers, judge);
  const chosen = candidates.find((one) => nameOf(one) === choice.chosen);
  if (chosen === undefined) {
    throw new Error("nothing is chosen");
  }
  const groups = [...new Set(papers.map(({ group }) => group))];
  const without = (group: string): Paper[] =>
    papers.filter((paper) => paper.group !== group);
  const cells = casesOf(papers, judge);
  const table = tableFrom(cells);
  const tables = groups.map((group) =>
    tableFrom(casesOf(without(group), judge)),
  );
  const known = papers.flatMap((paper) => knownIn(judge(paper, {})));
  const across = (
    fitted: string,
    from: readonly Paper[],
    on: string,
    to: readonly Paper[],
  ): Across[] =>
    candidates.map((candidate) => {
      const made = madeFrom(from, candidate, judge);
      const name = nameOf(candidate);
      return {
        fitted,
        on,
        candidate: name,
        tally: tallied(
          to.map((paper) => countsOf(paper, made, judge)),
          `${name}/${fitted}/${on}`,
        ),
      };
    });
  return {
    split,
    sure,
    aim,
    choice,
    withoutAGroup: groups.map((group) => {
      const found = chosenFrom(without(group), judge);
      return { group, chosen: found.chosen, how: found.how };
    }),
    cells: cells.map((cell) => ({
      ...cell,
      taken: table[cell.cell] ?? "as M1",
      folds: tables.filter((one) => one[cell.cell] === table[cell.cell]).length,
    })),
    shuffled: [
      shuffledLine(papers, judge, "as they are"),
      ...shuffles.map((how) =>
        shuffledLine(papers, shuffledJudge(papers, judge, how), how),
      ),
    ],
    weights: calibrated(known, "fit").weights,
    withoutWeight: withoutWeight(known),
    readAsAnother: Object.fromEntries(
      [
        ["ours", isOurs] as const,
        ["FATURA", isFatura] as const,
        ["CORD", isCord] as const,
      ].map(([name, belongs]) => {
        const members = every.filter(belongs).flatMap((paper) => {
          const { document } = judge(paper, {});
          return document === null ? [] : [{ entry: paper.entry, document }];
        });
        return [
          name,
          {
            papers: members.length,
            kind: members.filter(
              ({ entry, document }) => document.kind !== entry.truth.kind,
            ).length,
            vietnamese: members.filter(
              ({ entry, document }) =>
                (document.locale === "vi-VN") !== (entry.language === "vi"),
            ).length,
          },
        ];
      }),
    ),
    across: [
      ...across(
        "ours",
        papers.filter(isOurs),
        "FATURA",
        papers.filter(isFatura),
      ),
      ...across(
        "FATURA",
        papers.filter(isFatura),
        "ours",
        papers.filter(isOurs),
      ),
      ...across("ours and FATURA", papers, "CORD", every.filter(isCord)),
      ...candidates.map((candidate) => {
        const made = inFolds(every, candidate, judge);
        const name = nameOf(candidate);
        return {
          fitted: "ours, FATURA and CORD, in folds",
          on: "CORD",
          candidate: name,
          tally: tallied(
            every
              .filter(isCord)
              .map((paper) =>
                countsOf(paper, made.get(paper.group) as Made, judge),
              ),
            `${name}/with CORD`,
          ),
        };
      }),
    ],
  };
};

export const percent = (value: number | null): string =>
  value === null ? "none" : `${(value * 100).toFixed(2)}%`;

const line = (cells: readonly (string | number | null)[]): string =>
  `| ${cells.map((cell) => String(cell ?? "none")).join(" | ")} |`;

export const rows = (
  head: readonly string[],
  body: readonly (readonly (string | number | null)[])[],
): string[] => [line(head), line(head.map(() => "---")), ...body.map(line)];

const accepts = ({ right, faults, printed }: Tally): string =>
  `${String(right)} right and ${String(faults)} faulty, ${percent(right / printed)} of ${String(printed)}`;

export const choiceTable = (report: Report): string => {
  const { choice } = report;
  const lead = (of: Choice["tried"][number]): string =>
    of.lead === null
      ? ""
      : `${percent(of.lead.lead)} (${percent(of.lead.lower)} to ${percent(of.lead.upper)})`;
  return `${[
    "# The choice of merge and confidence, on calibration",
    "",
    `Six candidates, in the order and by the rule of docs/merge.md, on our papers and FATURA's, each paper judged by what was made without its group. A value is accepted from a confidence of ${String(report.sure)}. The aim is ${percent(report.aim)} of the accepted values at fault, what is made up counted in.`,
    "",
    `**Chosen: ${choice.chosen}** (${choice.how}${choice.missing.length > 0 ? `; above the aim on ${choice.missing.join(" and ")}` : ""}).`,
    "",
    ...rows(
      [
        "Candidate",
        "Accepted over all",
        "At fault among them",
        "Upper end, papers drawn",
        "Upper end, groups drawn",
        "Silent, over the values printed",
        "Lead over the best before it",
        "Verdict",
      ],
      choice.tried.map((one) => [
        one.candidate,
        accepts(one.all),
        percent(one.all.faultAmongAccepted),
        percent(one.all.upper),
        percent(one.all.upperByGroup),
        percent(one.all.silent),
        lead(one),
        one.why,
      ]),
    ),
    "",
    "## In each source",
    "",
    ...rows(
      ["Candidate", "Source", "Papers", "Accepted", "At fault among them"],
      choice.tried.flatMap((one) =>
        Object.entries(one.sources).map(([source, tally]) => [
          one.candidate,
          source,
          tally.papers,
          accepts(tally),
          percent(tally.faultAmongAccepted),
        ]),
      ),
    ),
    "",
    "## The choice with one group left out",
    "",
    ...rows(
      ["Left out", "Chosen", "How"],
      report.withoutAGroup.map((one) => [one.group, one.chosen, one.how]),
    ),
    "",
    "## What M2 takes",
    "",
    `Cells with fewer than ${String(fewest)} cases do as M1 does. The last column counts the ${String(report.withoutAGroup.length)} folds whose table says the same as the table of all.`,
    "",
    ...rows(
      ["Kind and situation", "Cases", "A right", "B right", "Takes", "Folds"],
      report.cells.map((one) => [
        one.cell,
        one.cases,
        one.rightA,
        one.rightB,
        one.taken,
        one.folds,
      ]),
    ),
    "",
    "## Shuffled verdicts",
    "",
    "The logistic fit of M1 in the same folds, on the verdicts as they are and on verdicts dealt out anew. Ahead: how often a right value has the higher confidence of two, one right and one at fault; 0.5 is a coin.",
    "",
    ...rows(
      [
        "Verdicts",
        "Ahead",
        "Accepted",
        "At fault among them",
        "At fault among all",
        "Chosen among M1's three",
      ],
      report.shuffled.map((one) => [
        one.verdicts,
        one.ahead,
        one.accepted,
        percent(one.faultAmongAccepted),
        percent(one.faultAmongAll),
        `${one.chosen} (${one.how})`,
      ]),
    ),
    "",
    "## The weights of the fit over M1",
    "",
    ...rows(
      ["Sign", "Weight"],
      Object.entries(report.weights).map(([sign, weight]) => [
        sign,
        weight.toFixed(3),
      ]),
    ),
    "",
    `Without a weight, for want of ${String(fewest)} right and ${String(fewest)} faulty values: ${report.withoutWeight.length === 0 ? "none" : report.withoutWeight.join("; ")}.`,
    "",
    "## Read as another kind or language",
    "",
    ...rows(
      [
        "Source",
        "Papers",
        "Kind read is not the key's",
        "Vietnamese read is not the key's",
      ],
      Object.entries(report.readAsAnother).map(([source, one]) => [
        source,
        one.papers,
        one.kind,
        one.vietnamese,
      ]),
    ),
    "",
    "## From one source to another",
    "",
    "CORD may have been seen in training by both readers. It takes no part in the choice.",
    "",
    ...rows(
      ["Made on", "Tried on", "Candidate", "Accepted", "At fault among them"],
      report.across.map((one) => [
        one.fitted,
        one.on,
        one.candidate,
        accepts(one.tally),
        percent(one.tally.faultAmongAccepted),
      ]),
    ),
  ].join("\n")}\n`;
};

const calibratorPath = "core/src/calibrator.json";
const recordPath = "evals/merge.frozen.json";
const splits = ["calibration", "test"];
const readers = ["extractor-a", "extractor-b"];
const code = [
  ...[
    "assignment",
    "check-digits",
    "confidence",
    "fill",
    "format",
    "index",
    "merge",
    "normalise",
    "reference",
    "rules",
    "schema-check",
  ].map((name) => `core/src/${name}.ts`),
  "core/src/document.schema.json",
  "core/src/reference.json",
  ...[
    "bends",
    "choice",
    "compare",
    "document",
    "fields",
    "intervals",
    "logistic",
    "made",
    "prediction",
    "rows",
    "score",
    "spike",
    "summary",
  ].map((name) => `evals/src/${name}.ts`),
  ...["compare", "confidence", "merge", "score", "signals", "together"].map(
    (name) => `tools/${name}.ts`,
  ),
];
const inputs = [
  "docs/golden/readability.json",
  "evals/results/merge-choice.json",
  ...splits.flatMap((split) => [
    ...["generated", "cord", "fatura"].map(
      (source) => `evals/keys/${source}-${split}.json`,
    ),
    ...readers.flatMap((reader) => [
      `evals/predictions/${reader}-${split}.json`,
      `evals/features/${reader}-${split}.json`,
    ]),
  ]),
];

type FrozenRecord = {
  chosen: string;
  threshold: number;
  calibrator: string;
  code: Record<string, string>;
  inputs: Record<string, string>;
};

const hashes = (paths: readonly string[]): Record<string, string> =>
  Object.fromEntries(
    paths.map((path) => [path, sha256(readFileSync(path, "utf8"))]),
  );

export const asItStands = (): FrozenRecord => ({
  chosen: frozen.chosen,
  threshold: frozen.threshold,
  calibrator: sha256(readFileSync(calibratorPath, "utf8")),
  code: hashes(code),
  inputs: hashes(inputs),
});

export const moved = (): string[] => {
  const kept = JSON.parse(readFileSync(recordPath, "utf8")) as FrozenRecord;
  const now = asItStands();
  const changed = (what: "code" | "inputs"): string[] =>
    [
      ...new Set([...Object.keys(kept[what]), ...Object.keys(now[what])]),
    ].filter((path) => kept[what][path] !== now[what][path]);
  return [
    ...(kept.chosen === now.chosen &&
    kept.threshold === now.threshold &&
    kept.calibrator === now.calibrator
      ? []
      : [calibratorPath]),
    ...changed("code"),
    ...changed("inputs"),
  ];
};

export const refuseWhatMoved = (): void => {
  const found = moved();
  if (found.length > 0) {
    throw new Error(`not the frozen one: ${found.join(", ")}`);
  }
};

const predictionPath = (split: string): string =>
  `evals/predictions/a-and-b-merged-${split}.json`;

const refuseASecondLook = (split: string): void => {
  if (split === "test" && existsSync(predictionPath(split))) {
    throw new Error(
      `${predictionPath(split)} is there already: the test split is read once`,
    );
  }
};

const head = (): string =>
  String(execFileSync("git", ["rev-parse", "HEAD"])).trim();

export const calibration = (choice: Choice): Frozen => {
  const chosen = candidates.find((one) => nameOf(one) === choice.chosen);
  if (chosen === undefined) {
    throw new Error("nothing is chosen");
  }
  const papers = papersOf("calibration").filter(
    (paper) => paper.entry.fit && !isCord(paper),
  );
  const made = madeFrom(papers, chosen, judging(flagsAgain));
  return { chosen: choice.chosen, threshold: sure, ...made };
};

export type Told = Reading & { evidence: Evidence[] };

export const told = (paper: Paper, by: Frozen = frozen): Told => {
  const merged = merge(paper.a.document, paper.b.document, by.table);
  if (merged === null) {
    return { document: null, confidence: {}, flagged: [], evidence: [] };
  }
  const evidence = evidenceOf(
    merged,
    flagsAgain(merged.document),
    paper.a.figures,
    paper.b.figures,
  );
  return {
    document: merged.document,
    confidence: confidencesOf(by.calibrator, evidence),
    flagged: flaggedAgain(merged.document),
    evidence,
  };
};

export const mergedPrediction = (split: string, commit: string): Prediction => {
  const [a, b] = ["a", "b"].map((reader) =>
    checkedPrediction(`evals/predictions/extractor-${reader}-${split}.json`),
  );
  const seconds = new Map(b?.documents.map((one) => [one.id, one.seconds]));
  const papers = new Map(papersOf(split).map((one) => [one.entry.id, one]));
  const documents = (a?.documents ?? []).map((one): PredictedDocument => {
    const paper = papers.get(one.id);
    if (paper === undefined) {
      throw new Error(`${one.id}: no key`);
    }
    const { document, confidence, flagged } = told(paper);
    const head = {
      id: one.id,
      pages: one.pages,
      seconds: one.seconds + (seconds.get(one.id) ?? 0),
    };
    return document === null
      ? { ...head, refused: "neither reader has a reading" }
      : {
          ...head,
          document,
          confidence: { ...confidence },
          flagged: [...flagged],
        };
  });
  const prediction: Prediction = {
    reader: {
      name: `A and B merged, ${split}`,
      model: "extractors A and B",
      version: `${frozen.chosen}, ${sha256(readFileSync(calibratorPath, "utf8")).slice(0, 12)}`,
      settings: {
        "extractor A": a?.sha256 ?? "",
        "extractor B": b?.sha256 ?? "",
        kept: "every text of a CORD receipt withheld; no places kept",
      },
    },
    run: {
      commit,
      workflow: "node tools/merge.ts predict; no model runs",
      processor: "any",
      loadSeconds: 0,
    },
    documents,
    sha256: "",
  };
  return { ...prediction, sha256: sha256(hashInput(prediction)) };
};

const written = (value: unknown): string =>
  `${JSON.stringify(value, null, 1)}\n`;

const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/merge.ts")) {
  const [, , step, split] = argv;
  if (step === "choose") {
    const report = choose();
    writeFileSync("evals/results/merge-choice.json", written(report));
    writeFileSync("evals/results/merge-choice.md", choiceTable(report));
  } else if (step === "calibrate") {
    const { choice } = JSON.parse(
      readFileSync("evals/results/merge-choice.json", "utf8"),
    ) as Report;
    writeFileSync(
      calibratorPath,
      `${JSON.stringify(calibration(choice), null, 2)}\n`,
    );
  } else if (step === "freeze") {
    writeFileSync(recordPath, `${JSON.stringify(asItStands(), null, 2)}\n`);
  } else if (step === "predict" && split !== undefined) {
    refuseWhatMoved();
    refuseASecondLook(split);
    writeFileSync(
      predictionPath(split),
      oneDocumentALine(mergedPrediction(split, head())),
    );
  } else {
    throw new Error(
      "node tools/merge.ts choose | calibrate | freeze | predict <split>",
    );
  }
}
