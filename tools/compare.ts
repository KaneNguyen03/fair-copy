import {
  type Comparison,
  compareRuns,
  comparisonTable,
  type Refusal,
  type Run,
} from "../evals/src/compare.ts";
import { madeReaders } from "../evals/src/made.ts";
import type { Reading } from "../evals/src/document.ts";
import { readingsOf } from "../evals/src/prediction.ts";
import {
  type KeyEntry,
  type Results,
  scorecards,
  splitsOf,
} from "../evals/src/score.ts";
import {
  basisOf,
  checkedPrediction,
  doubt,
  entries,
  threshold,
  touchedBy,
} from "./score.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string | number, data: string) => void;
  existsSync: (path: string) => boolean;
};
type Running = { argv: string[]; exitCode: number | undefined };

const filesWithoutNodeTypes = "node:fs";
const processWithoutNodeTypes = "node:process";
const { readFileSync, writeFileSync, existsSync }: Files = await import(
  filesWithoutNodeTypes
);
const { default: running }: { default: Running } = await import(
  processWithoutNodeTypes
);

export const emptyReader = "a reader that says nothing";

export class Refused extends Error {}

const runFrom = (
  reader: string,
  scored: readonly KeyEntry[],
  readings: ReadonlyMap<string, Reading>,
  basis: Run["basis"],
): Run => {
  const doubtful = doubt();
  return {
    reader,
    basis,
    splits: Object.fromEntries(
      splitsOf(scored).map((split) => {
        const members = scored.filter((entry) => entry.split === split);
        return [
          split,
          {
            cards: scorecards(members, readings, doubtful, basis.threshold),
            unread: members
              .filter(
                (entry) => (readings.get(entry.id)?.document ?? null) === null,
              )
              .map((entry) => entry.id),
          },
        ];
      }),
    ),
  };
};

const same = (one: unknown, other: unknown): boolean =>
  JSON.stringify(one) === JSON.stringify(other);

export const runOf = (argument: string): Run => {
  if (argument === "empty") {
    const all = entries();
    const readings = madeReaders(all)[emptyReader];
    if (readings === undefined) {
      throw new Refused(`no made reader is called ${emptyReader}`);
    }
    return runFrom(emptyReader, all, readings, basisOf(all, threshold));
  }
  if (!existsSync(argument)) {
    throw new Refused(
      `${argument} is neither a results file nor "empty", the reader that says nothing`,
    );
  }
  const results = JSON.parse(readFileSync(argument, "utf8")) as Results;
  if (results.basis === undefined || results.origin === undefined) {
    throw new Refused(
      `${argument} says neither which keys, doubtful values and threshold it was scored on nor whose readings it holds; score it again with npm run score`,
    );
  }
  const { basis, origin } = results;
  const all = entries();
  let scored: KeyEntry[];
  let readings: ReadonlyMap<string, Reading>;
  if ("prediction" in origin) {
    const prediction = checkedPrediction(origin.prediction);
    if (prediction.sha256 !== origin.sha256) {
      throw new Refused(
        `${origin.prediction} has changed since ${argument} was scored (${origin.sha256.slice(0, 12)} then, ${prediction.sha256.slice(0, 12)} now); score it again`,
      );
    }
    scored = touchedBy(prediction, all);
    readings = readingsOf(prediction);
  } else {
    const made = madeReaders(all)[origin.made];
    if (made === undefined) {
      throw new Refused(`no made reader is called ${origin.made}`);
    }
    scored = all;
    readings = made;
  }
  const now = basisOf(scored, basis.threshold);
  if (!same(now.keys, basis.keys)) {
    throw new Refused(
      `${argument} was scored on answer keys that evals/keys no longer holds; score it again before comparing`,
    );
  }
  if (now.readability !== basis.readability) {
    throw new Refused(
      `${argument} was scored with doubtful values that docs/golden/readability.json no longer holds; score it again before comparing`,
    );
  }
  return runFrom(results.reader, scored, readings, basis);
};

export const compared = (a: string, b: string): Comparison | Refusal => {
  try {
    return compareRuns(runOf(a), runOf(b));
  } catch (error) {
    if (error instanceof Refused) {
      return { refused: [error.message] };
    }
    throw error;
  }
};

if (running.argv[1]?.endsWith("tools/compare.ts")) {
  const [, , a, b, flag, out] = running.argv;
  if (a === undefined || b === undefined) {
    writeFileSync(
      2,
      "npm run compare -- <a> <b> [--out <file.json>]: a and b are results files of evals/results/ or empty, the reader that says nothing\n",
    );
    running.exitCode = 2;
  } else {
    const found = compared(a, b);
    if ("refused" in found) {
      writeFileSync(
        2,
        `Not compared:\n${found.refused.map((one) => `- ${one}`).join("\n")}\n`,
      );
      running.exitCode = 2;
    } else {
      writeFileSync(1, comparisonTable(found));
      if (flag === "--out" && out !== undefined) {
        writeFileSync(out, `${JSON.stringify(found, null, 1)}\n`);
      }
      running.exitCode = found.failing.length > 0 ? 1 : 0;
    }
  }
}
