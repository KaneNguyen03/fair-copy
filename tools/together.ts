import type { Document } from "@fair-copy/core";
import { straight } from "../evals/src/bends.ts";
import type { Reading } from "../evals/src/document.ts";
import {
  type AnyField,
  cellKinds,
  cellNames,
  fieldKinds,
  fieldNames,
  hasValue,
  judge,
  type Kind,
} from "../evals/src/fields.ts";
import { readingsOf } from "../evals/src/prediction.ts";
import { type Row, scoreRows } from "../evals/src/rows.ts";
import { type KeyEntry, shown } from "../evals/src/score.ts";
import { type Figure, figure } from "../evals/src/summary.ts";
import { checkedPrediction, doubt, entries } from "./score.ts";

type Files = { writeFileSync: (path: string, data: string) => void };
const filesWithoutNodeTypes = "node:fs";
const { writeFileSync }: Files = await import(filesWithoutNodeTypes);

export const printedOutcomes = [
  "both right",
  "A alone right",
  "B alone right",
  "both wrong, the same value",
  "both wrong, two values",
  "one wrong, the other silent",
  "both silent",
] as const;
export const emptyOutcomes = [
  "both leave it empty",
  "A alone fills it",
  "B alone fills it",
  "both fill it, the same value",
  "both fill it, two values",
] as const;
type Outcome =
  (typeof printedOutcomes)[number] | (typeof emptyOutcomes)[number];
export type Pair = { path: string; field: string; outcome: Outcome };
type Counts = Record<string, number>;
type Group = {
  papers: number;
  printed: Counts;
  empty: Counts;
  shares: Record<string, Figure>;
  fields: Record<string, Counts>;
};
export type Report = { split: string; groups: Record<string, Group> };
type Paper = { entry: KeyEntry; pairs: Pair[] };

const nothing: AnyField = { status: "not-looked-for" };
type Choice = { reader: string; outcomes: readonly string[] };

const choices: Record<string, Choice> = {
  "A right": {
    reader: "extractor A",
    outcomes: ["both right", "A alone right"],
  },
  "B right": {
    reader: "extractor B",
    outcomes: ["both right", "B alone right"],
  },
  "a perfect choice": {
    reader: "a perfect choice",
    outcomes: ["both right", "A alone right", "B alone right"],
  },
};

const rowsOf = (document: Document | null): Row[] =>
  document?.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Row[])
    : [];

const outcome = (
  kind: Kind,
  truth: AnyField,
  ofA: AnyField,
  ofB: AnyField,
  doubtful: boolean,
): Outcome | null => {
  const a = judge(kind, truth, ofA, doubtful, straight).verdict;
  const b = judge(kind, truth, ofB, doubtful, straight).verdict;
  const same =
    hasValue(ofA) &&
    hasValue(ofB) &&
    judge(kind, ofA, ofB, false, straight).verdict === "right";
  if (a === "invented" || b === "invented" || a === "empty") {
    return a !== b
      ? a === "invented"
        ? "A alone fills it"
        : "B alone fills it"
      : a === "empty"
        ? "both leave it empty"
        : same
          ? "both fill it, the same value"
          : "both fill it, two values";
  }
  if (a === "right" || b === "right") {
    return a === b
      ? "both right"
      : a === "right"
        ? "A alone right"
        : "B alone right";
  }
  if (a === "missing" || b === "missing") {
    return a === b ? "both silent" : "one wrong, the other silent";
  }
  return a === "wrong"
    ? same
      ? "both wrong, the same value"
      : "both wrong, two values"
    : null;
};

export const pairsOf = (
  entry: KeyEntry,
  ofA: Reading | undefined,
  ofB: Reading | undefined,
  doubtful: ReadonlySet<string>,
): Pair[] => {
  const [a, b] = [ofA?.document ?? null, ofB?.document ?? null];
  const pairs: Pair[] = [];
  const add = (path: string, field: string, found: Outcome | null): void => {
    if (found !== null) {
      pairs.push({ path, field, outcome: found });
    }
  };
  for (const name of fieldNames) {
    add(
      name,
      name,
      outcome(
        fieldKinds[name],
        entry.truth.fields[name] as AnyField,
        (a?.fields[name] ?? nothing) as AnyField,
        (b?.fields[name] ?? nothing) as AnyField,
        doubtful.has(name),
      ),
    );
  }
  const truth = rowsOf(entry.truth);
  const [pairedA, pairedB] = [a, b].map((document) => {
    const given = rowsOf(document);
    return scoreRows(truth, given, doubtful, straight).truth.map((row) =>
      row.pair === null ? {} : (given[row.pair] ?? {}),
    );
  });
  truth.forEach((row, index) => {
    for (const cell of cellNames) {
      const path = `row-${String(index)}-${cell}`;
      add(
        path,
        `lineItems.${cell}`,
        outcome(
          cellKinds[cell],
          row[cell] ?? nothing,
          pairedA?.[index]?.[cell] ?? nothing,
          pairedB?.[index]?.[cell] ?? nothing,
          doubtful.has(path),
        ),
      );
    }
  });
  return pairs;
};

type Slice = { slice: string; belongs: (entry: KeyEntry) => boolean };

export const groups: Record<string, Slice> = {
  "all papers": { slice: "all", belongs: () => true },
  "our papers": {
    slice: "source generated",
    belongs: (entry) => entry.source === "generated",
  },
  "our held-out layout": {
    slice: "held out",
    belongs: (entry) => /^generated-vn2-/u.test(entry.id),
  },
  "our Vietnamese papers": {
    slice: "our Vietnamese papers",
    belongs: (entry) => entry.source === "generated" && entry.language === "vi",
  },
  "CORD, possibly seen in training": {
    slice: "source cord",
    belongs: (entry) => entry.source === "cord",
  },
  FATURA: {
    slice: "source fatura",
    belongs: (entry) => entry.source === "fatura",
  },
};

const counted = (names: readonly string[], pairs: readonly Pair[]): Counts =>
  Object.fromEntries(
    names.map((name) => [
      name,
      pairs.filter((pair) => pair.outcome === name).length,
    ]),
  );

const shareOf = (
  papers: readonly Paper[],
  outcomes: readonly string[],
  name: string,
): Figure => {
  const units = papers.flatMap(({ entry, pairs }) => {
    const printed = pairs.filter((pair) =>
      (printedOutcomes as readonly string[]).includes(pair.outcome),
    );
    const right = printed.filter((pair) => outcomes.includes(pair.outcome));
    return printed.length === 0
      ? []
      : [[entry.id, { right: right.length, of: printed.length }] as const];
  });
  return figure(
    new Map(units.map(([id, unit]) => [id, [unit]])),
    units.length,
    false,
    name,
    straight,
    units.map(([, unit]) => unit),
  );
};

export const together = (split: string): Report => {
  const [a, b] = ["a", "b"].map((reader) =>
    readingsOf(
      checkedPrediction(`evals/predictions/extractor-${reader}-${split}.json`),
    ),
  );
  const doubtful = doubt();
  const papers = entries()
    .filter((entry) => entry.split === split)
    .map((entry) => ({
      entry,
      pairs: pairsOf(
        entry,
        a?.get(entry.id),
        b?.get(entry.id),
        doubtful.get(entry.id) ?? new Set(),
      ),
    }));
  return {
    split,
    groups: Object.fromEntries(
      Object.entries(groups).flatMap(([name, { slice, belongs }]) => {
        const members = papers.filter(({ entry }) => belongs(entry));
        const pairs = members.flatMap((paper) => paper.pairs);
        const fields = [
          ...fieldNames,
          ...cellNames.map((c) => `lineItems.${c}`),
        ];
        return members.length === 0
          ? []
          : [
              [
                name,
                {
                  papers: members.length,
                  printed: counted(printedOutcomes, pairs),
                  empty: counted(emptyOutcomes, pairs),
                  shares: Object.fromEntries(
                    Object.entries(choices).map(
                      ([choice, { reader, outcomes }]) => [
                        choice,
                        shareOf(
                          members,
                          outcomes,
                          `${reader}, ${split}/${split}/${slice}/values`,
                        ),
                      ],
                    ),
                  ),
                  fields: Object.fromEntries(
                    fields.map((field) => [
                      field,
                      counted(
                        [...printedOutcomes, ...emptyOutcomes],
                        pairs.filter((pair) => pair.field === field),
                      ),
                    ]),
                  ),
                } satisfies Group,
              ],
            ];
      }),
    ),
  };
};

const sum = (counts: Counts): number =>
  Object.values(counts).reduce((total, count) => total + count, 0);

export const togetherTable = (report: Report): string => {
  const found = Object.entries(report.groups);
  const line = (cells: (string | number)[]): string =>
    `| ${cells.map(String).join(" | ")} |`;
  const table = (
    title: string,
    names: readonly string[],
    of: (group: Group) => Counts,
  ): string[] => [
    line([title, ...found.map(([name]) => name)]),
    line(["---", ...found.map(() => "---")]),
    ...names.map((name) =>
      line([name, ...found.map(([, group]) => of(group)[name] ?? 0)]),
    ),
    line(["all", ...found.map(([, group]) => sum(of(group)))]),
  ];
  const byField = found.flatMap(([name, group]) => [
    "",
    `### ${name}: ${String(group.papers)} papers`,
    "",
    line(["Field", ...printedOutcomes, ...emptyOutcomes.slice(1)]),
    line(["---", ...printedOutcomes, ...emptyOutcomes.slice(1)].fill("---")),
    ...Object.entries(group.fields)
      .filter(([, counts]) => sum(counts) > 0)
      .map(([field, counts]) =>
        line([
          field,
          ...[...printedOutcomes, ...emptyOutcomes.slice(1)].map(
            (outcomeName) => counts[outcomeName] ?? 0,
          ),
        ]),
      ),
  ]);
  return `${[
    `# Extractors A and B on ${report.split}, value by value`,
    "",
    "Counted, not merged. A value is the same when the scorer's rule for its field says so. A perfect choice takes the right one of the two wherever one of them is right; no rule for choosing exists yet.",
    "",
    "## Values the paper prints",
    "",
    ...table("Outcome", printedOutcomes, (group) => group.printed),
    ...Object.keys(choices).map((choice) =>
      line([
        choice,
        ...found.map(([, group]) => {
          const figureOf = group.shares[choice];
          return figureOf === undefined ? "" : shown(figureOf);
        }),
      ]),
    ),
    "",
    "## Places the paper leaves empty",
    "",
    ...table("Outcome", emptyOutcomes, (group) => group.empty),
    "",
    "## By field",
    ...byField,
  ].join("\n")}\n`;
};

const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/together.ts")) {
  for (const split of argv.slice(2)) {
    const report = together(split);
    const path = `evals/results/together-${split}`;
    writeFileSync(`${path}.json`, `${JSON.stringify(report, null, 1)}\n`);
    writeFileSync(`${path}.md`, togetherTable(report));
  }
}
