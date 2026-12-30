import type { Scored } from "../evals/src/document.ts";
import type { KeyEntry } from "../evals/src/score.ts";
import { scorecards } from "../evals/src/score.ts";
import { type Prediction, readingsOf } from "../evals/src/prediction.ts";
import { mappedPrediction, threshold } from "./score.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
type Truths = {
  entries: KeyEntry[];
  doubtful: Record<string, string[]>;
};
export type Judged = {
  id: string;
  source: string;
  language: string;
  values: [string, string][];
  rows: { truth: number; predicted: number; right: number; invented: number };
  whole: boolean;
};

const filesWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);

export const verdictsOf = (scored: Scored): [string, string][] => [
  ...Object.entries(scored.fields).map(([name, one]): [string, string] => [
    name,
    one?.verdict ?? "none",
  ]),
  ...scored.cells.flatMap((row, index) =>
    Object.entries(row).map(([cell, one]): [string, string] => [
      `row-${String(index)}-${cell}`,
      one?.verdict ?? "none",
    ]),
  ),
];

export const judged = (prediction: Prediction, truths: Truths): Judged[] =>
  scorecards(
    truths.entries,
    readingsOf(prediction),
    new Map(
      Object.entries(truths.doubtful).map(([id, keys]) => [id, new Set(keys)]),
    ),
    threshold,
  ).map(({ id, source, language, scored }) => ({
    id,
    source,
    language,
    values: verdictsOf(scored),
    rows: scored.rows,
    whole: scored.whole,
  }));

const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/judge.ts")) {
  const [, , drafts, truths, out] = argv;
  if (drafts === undefined || truths === undefined || out === undefined) {
    throw new Error("node tools/judge.ts <drafts> <truths> <out>");
  }
  const prediction = mappedPrediction(drafts, "none", "A");
  const found = judged(
    prediction,
    JSON.parse(readFileSync(truths, "utf8")) as Truths,
  );
  writeFileSync(
    out,
    JSON.stringify({ judged: found, documents: prediction.documents }),
  );
}
