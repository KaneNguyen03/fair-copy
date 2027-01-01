import { type Document, frozen } from "@fair-copy/core";
import { paperFrom, reconcile } from "@fair-copy/core/reconcile";
import { straight } from "../evals/src/bends.ts";
import type { Paper } from "../evals/src/choice.ts";
import { scoreDocument } from "../evals/src/document.ts";
import type { Placed, Reader } from "../site/src/desk/papers.ts";
import type { Door, Run, Walk } from "../site/src/walk/walk.ts";
import { told } from "./merge.ts";
import { recordsOf } from "./reconcile.ts";
import { mappedPrediction } from "./score.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);
declare const console: { log: (line: string) => void };
declare const process: { argv: string[] };
const json = <T>(path: string): T =>
  JSON.parse(readFileSync(path, "utf8")) as T;

export const walkPath = "site/src/walk/walk.json";
const folder = "evals/walk";

type Made = {
  id: string;
  door: Door;
  truth: Document;
  doubtful: string[];
  values: number;
  placed: Placed;
};
type Kept = Run & {
  paper: {
    pages?: { lines: unknown[] }[];
    answers?: { content: string }[];
  };
};
type Drafts = { documents: { features: Record<string, number[]> }[] };
type Member = {
  id: string;
  seed: number;
  language: string;
  supplier: string;
  buyer: string;
  damage: { kind: string; level: string };
};

const known = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) {
    throw new Error(`${what} is not there`);
  }
  return value;
};

const readingOf = (reader: Reader, commit: string) => {
  const path = `${folder}/drafts-${reader}.json`;
  const [one] = mappedPrediction(path, commit, `extractor ${reader}`).documents;
  const [draft] = json<Drafts>(path).documents;
  return {
    document: known(one?.document, `the reading of ${reader}`),
    figures: known(draft, `the scores of ${reader}`).features,
  };
};

export const walk = (): Walk => {
  const made = json<Made>(`${folder}/paper.json`);
  const member = known(
    json<Member[]>("docs/golden/sets.json").find(({ id }) => id === made.id),
    made.id,
  );
  const kept = {
    a: json<Kept>(`${folder}/extractor-a.json`),
    b: json<Kept>(`${folder}/extractor-b.json`),
  };
  const [a, b] = [readingOf("a", kept.a.commit), readingOf("b", kept.b.commit)];
  const paper: Paper = {
    entry: {
      id: made.id,
      source: "generated",
      split: "dev",
      language: member.language,
      damage: { kind: member.damage.kind, level: member.damage.level },
      supplier: member.supplier,
      buyer: member.buyer,
      fit: false,
      truth: made.truth,
    },
    a,
    b,
    doubtful: new Set(made.doubtful),
    group: made.id,
  };
  const { document, confidence, flagged, evidence } = told(paper);
  const merged = known(document ?? undefined, "the merged reading");
  const accepted = (path: string): boolean =>
    (confidence[path] ?? 0) >= frozen.threshold;
  const records = recordsOf("dev");
  const decided = reconcile(
    paperFrom(
      { document: merged, places: evidence },
      a.document,
      b.document,
      accepted,
    ),
    records,
  );
  const scored = scoreDocument(
    made.truth,
    { document: merged, confidence, flagged },
    paper.doubtful,
    frozen.threshold,
    straight,
  );
  const runOf = ({ run, commit, artefact, started }: Kept): Run => ({
    run,
    commit,
    artefact,
    started,
  });
  return {
    seed: member.seed,
    paper: {
      id: made.id,
      source: "generated",
      kind: "invoice",
      language: member.language,
      damage: paper.entry.damage,
      hasRecords: true,
      readings: { a: a.document, b: b.document },
      refused: { a: null, b: null },
    },
    runs: { a: runOf(kept.a), b: runOf(kept.b) },
    door: made.door,
    lines: known(kept.a.paper.pages?.[0], "A's page").lines.length,
    answer: known(kept.b.paper.answers?.[0], "B's answer").content,
    figures: { a: a.figures, b: b.figures },
    placed: made.placed,
    truth: made.truth,
    readable: { surely: made.values - made.doubtful.length, of: made.values },
    records,
    outcome: {
      decided,
      accepted: evidence.map(({ path }) => path).filter(accepted),
      asked: evidence.map(({ path }) => path).filter((path) => !accepted(path)),
      flagged,
      verdicts: [
        ...scored.values.map(({ path, verdict }) => ({ path, verdict })),
        ...scored.stray.map(({ path }) => ({
          path,
          verdict: "invented" as const,
        })),
      ],
    },
  };
};

export const walkText = (one: Walk): string => `${JSON.stringify(one)}\n`;

if (process.argv[1]?.endsWith("tools/walk.ts")) {
  writeFileSync(walkPath, walkText(walk()));
  console.log(`${walkPath} written`);
}
