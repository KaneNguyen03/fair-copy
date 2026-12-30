import { type Document, frozen } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import { aim } from "../evals/src/choice.ts";
import { gated } from "../evals/src/compare.ts";
import { fieldNames } from "../evals/src/fields.ts";
import { type Prediction } from "../evals/src/prediction.ts";
import type { Results } from "../evals/src/score.ts";
import { compared } from "./compare.ts";
import { caught, confidence, confidenceTable } from "./confidence.ts";
import {
  calibration,
  choiceTable,
  choose,
  mergedPrediction,
  moved,
  type Report,
  withoutAFigure,
} from "./merge.ts";
import { checkedPrediction } from "./score.ts";

type Files = {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: "utf8") => string;
};
const filesWithoutNodeTypes = "node:fs";
const { existsSync, readFileSync }: Files = await import(filesWithoutNodeTypes);

const text = (path: string): string => readFileSync(path, "utf8");
const json = <T>(path: string): T => JSON.parse(text(path)) as T;
const results = (name: string): string => `evals/results/${name}`;
const predictionOf = (split: string): string =>
  `evals/predictions/a-and-b-merged-${split}.json`;
const read = ["calibration", "test"].filter((split) =>
  existsSync(predictionOf(split)),
);

describe("the choice", { timeout: 900_000 }, () => {
  it("is what the rule gives on calibration, made again", () => {
    const report = choose();
    expect(JSON.parse(JSON.stringify(report))).toEqual(
      json(results("merge-choice.json")),
    );
    expect(choiceTable(report)).toBe(text(results("merge-choice.md")));
  });

  it("is what core holds, with the shares of the calibration papers", () => {
    const { choice } = json<Report>(results("merge-choice.json"));
    expect(calibration(choice)).toEqual(frozen);
  });

  it("wins nothing on shuffled verdicts", () => {
    const { shuffled } = json<Report>(results("merge-choice.json"));
    const between = shuffled.find(
      ({ verdicts }) => verdicts === "between papers",
    );
    expect(Math.abs((between?.ahead ?? 0) - 0.5)).toBeLessThan(0.05);
    expect(between?.accepted).toBe(0);
  });

  it("stands on the calibrator, the readings and the keys of the record", () => {
    expect(moved().filter((path) => !path.endsWith(".ts"))).toEqual([]);
  });
});

describe.each(read)("the merge on %s", { timeout: 900_000 }, (split) => {
  const merged = results(`a-and-b-merged-${split}.json`);

  it("is what core makes of the two committed readings", () => {
    const kept: Prediction = checkedPrediction(predictionOf(split));
    expect(mergedPrediction(split, kept.run.commit)).toEqual(kept);
  });

  it("has the committed tables", () => {
    const report = confidence(split);
    expect(JSON.parse(JSON.stringify(report))).toEqual(
      json(results(`confidence-${split}.json`)),
    );
    expect(confidenceTable(report)).toBe(
      text(results(`confidence-${split}.md`)),
    );
  });

  it("keeps the plan's threshold 3: silent errors, made-up values among them", () => {
    const block = json<Results>(merged).splits[split]?.blocks["all"];
    expect(block?.silentWithMadeUp.share).toBeLessThanOrEqual(aim);
    expect(block?.coverage.share).toBeGreaterThan(0.5);
    expect(block?.documentSilent.right).toBe(0);
  });

  it.each(["a", "b"])(
    "keeps the plan's threshold 4 against extractor %s alone",
    (reader) => {
      const found = compared(
        results(`extractor-${reader}-${split}.json`),
        merged,
      );
      expect("refused" in found ? found.refused : found.gate).toEqual([]);
      expect(
        "refused" in found
          ? []
          : found.lines
              .filter(
                (line) =>
                  line.slice === gated.slice &&
                  gated.figures.includes(line.figure) &&
                  line.verdict !== "not compared",
              )
              .map((line) => line.figure)
              .sort(),
      ).toEqual(["cells", "fields.total", "values"]);
    },
  );
});

describe("the parts of the tables", () => {
  const points = [
    { right: false, confidence: 0.1 },
    { right: true, confidence: 0.2 },
    { right: false, confidence: 0.5 },
    { right: true, confidence: 0.5 },
    { right: true, confidence: 0.9 },
  ];

  it("find the faults among the values asked first", () => {
    expect(caught(points, 0)).toBe(0);
    expect(caught(points, 0.2)).toBe(0.5);
    expect(caught(points, 0.4)).toBe(0.5);
    expect(caught(points, 0.6)).toBe(0.75);
    expect(caught(points, 0.8)).toBe(1);
    expect(caught(points, 1)).toBe(1);
  });

  it("miss no value that has no figure", () => {
    const document = {
      fields: Object.fromEntries(
        fieldNames.map((name) => [
          name,
          name === "number"
            ? { status: "read", text: "7", value: "7" }
            : { status: "absent" },
        ]),
      ),
      lineItems: {
        status: "read",
        rows: [
          { quantity: { status: "read", text: "2", value: { milli: 2000 } } },
        ],
      },
    } as unknown as Document;
    expect(withoutAFigure({ document, figures: { number: [1] } })).toEqual([
      "lineItems.0.quantity",
    ]);
  });
});
