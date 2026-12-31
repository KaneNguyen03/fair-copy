import { type Document, frozen } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import { aim } from "../evals/src/choice.ts";
import {
  type Comparison,
  comparisonTable,
  gated,
} from "../evals/src/compare.ts";
import { fieldNames } from "../evals/src/fields.ts";
import { type Prediction } from "../evals/src/prediction.ts";
import type { Results } from "../evals/src/score.ts";
import { compared } from "./compare.ts";
import {
  caught,
  confidence,
  confidenceTable,
  everyOne,
  reportOf,
  type Report as Confidence,
} from "./confidence.ts";
import {
  asItStands,
  calibration,
  choiceTable,
  choose,
  mergedPrediction,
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
type Commands = {
  spawnSync: (
    name: string,
    given: string[],
    options: { encoding: "utf8" },
  ) => { status: number | null; stderr: string };
};
const commandsWithoutNodeTypes = "node:child_process";
const { spawnSync }: Commands = await import(commandsWithoutNodeTypes);

const text = (path: string): string => readFileSync(path, "utf8");
const json = <T>(path: string): T => JSON.parse(text(path)) as T;
const results = (name: string): string => `evals/results/${name}`;
const predictionOf = (split: string): string =>
  `evals/predictions/a-and-b-merged-${split}.json`;
const leastAccepted = 0.5;
const read = ["calibration", "test"].filter((split) =>
  existsSync(predictionOf(split)),
);

type Gated = {
  silentWithMadeUp: { share: number | null };
  coverage: { share: number | null };
  documentSilent: { right: number };
};

const missed = (
  { silentWithMadeUp, coverage, documentSilent }: Gated,
  worse: Record<string, string[]>,
): string[] =>
  [
    ...((silentWithMadeUp.share ?? 1) > aim
      ? ["threshold 3, silent error"]
      : []),
    ...((coverage.share ?? 0) <= leastAccepted
      ? ["threshold 3, coverage"]
      : []),
    ...(documentSilent.right > 0 ? ["threshold 3, accepted papers"] : []),
    ...Object.entries(worse).flatMap(([reader, figures]) =>
      figures.map(
        (figure) =>
          `threshold 4, ${figure} against extractor ${reader.toUpperCase()}`,
      ),
    ),
  ].sort();

const againstReader = (reader: string, split: string): Comparison => {
  const found = compared(
    results(`extractor-${reader}-${split}.json`),
    results(`a-and-b-merged-${split}.json`),
  );
  if ("refused" in found) {
    throw new Error(found.refused.join("; "));
  }
  return found;
};

const missedOn = (split: string): string[] => {
  const block = json<Results>(results(`a-and-b-merged-${split}.json`)).splits[
    split
  ]?.blocks["all"];
  if (block === undefined) {
    throw new Error(`no results on ${split}`);
  }
  const worse = ["a", "b"].map((reader) => [
    reader,
    againstReader(reader, split).gate.map(({ figure }) => figure),
  ]);
  return missed(block, Object.fromEntries(worse) as Record<string, string[]>);
};

const { test: told } = json<{ test: { gate: string; figure: string }[] }>(
  "evals/misses.json",
);
const planLines = text("docs/plan.md").split("\n");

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
    const { calibrator, inputs } = json<ReturnType<typeof asItStands>>(
      "evals/merge.frozen.json",
    );
    const now = asItStands();
    expect(now.calibrator).toBe(calibrator);
    expect(now.inputs).toEqual(inputs);
  });
});

describe.each(read)("the merge on %s", { timeout: 900_000 }, (split) => {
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

  it("misses no gate of the plan that is not told", () => {
    const listed = split === "test" ? told : [];
    expect(missedOn(split)).toEqual(listed.map(({ gate }) => gate).sort());
    for (const { gate, figure } of listed) {
      expect(
        planLines.some((line) => line.includes(gate) && line.includes(figure)),
        gate,
      ).toBe(true);
    }
  });

  it.each(["a", "b"])(
    "is compared with extractor %s on the three figures both have",
    (reader) => {
      const found = againstReader(reader, split);
      expect(comparisonTable(found)).toBe(
        text(results(`a-and-b-merged-${split}-against-${reader}.md`)),
      );
      expect(
        found.lines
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

describe("the test split", { timeout: 60_000 }, () => {
  it("is not predicted a second time", () => {
    const path = predictionOf("test");
    const committed = text(path);
    const { status, stderr } = spawnSync(
      "node",
      ["tools/merge.ts", "predict", "test"],
      { encoding: "utf8" },
    );
    expect(stderr).toContain(
      `${path} is there already: the test split is read once`,
    );
    expect(status).toBe(1);
    expect(text(path)).toBe(committed);
  });
});

describe("a gate that is missed", () => {
  const met = {
    silentWithMadeUp: { share: 0.003 },
    coverage: { share: 0.87 },
    documentSilent: { right: 0 },
  };

  it("is named", () => {
    expect(missed(met, {})).toEqual([]);
    expect(
      missed(
        {
          silentWithMadeUp: { share: 0.0201 },
          coverage: { share: 0.5 },
          documentSilent: { right: 1 },
        },
        { b: ["values", "cells"] },
      ),
    ).toEqual([
      "threshold 3, accepted papers",
      "threshold 3, coverage",
      "threshold 3, silent error",
      "threshold 4, cells against extractor B",
      "threshold 4, values against extractor B",
    ]);
  });

  it("is one whose figure is too small to print", () => {
    expect(missed({ ...met, silentWithMadeUp: { share: null } }, {})).toEqual([
      "threshold 3, silent error",
    ]);
  });
});

describe("the tables", { timeout: 300_000 }, () => {
  const committed = json<Confidence>(results("confidence-calibration.json"));
  const fault = (
    path: string,
    given: object | string,
    truth: object | string,
  ) => ({
    id: "generated-000001",
    path,
    verdict: "wrong",
    given,
    truth,
  });
  const money = (minor: number) => ({ minor, currency: "GBP" });
  const bank = (number: string) => ({
    scheme: "domestic",
    country: "GB",
    number,
    bankCode: "20-00-00",
    bankName: "A Bank",
  });

  it("print an accepted fault of every kind as what it is", () => {
    const kinds: [string, object | string, object | string, string, string][] =
      [
        [
          "supplierName",
          "harbor row",
          "harbour row",
          "harbor row",
          "harbour row",
        ],
        ["number", "INV7", "INV1", "INV7", "INV1"],
        ["issueDate", "2026-05-01", "2026-05-07", "2026-05-01", "2026-05-07"],
        ["currency", "USD", "GBP", "USD", "GBP"],
        ["taxRate", "exempt", { milliPercent: 0 }, "exempt", "0%"],
        ["total", money(123456), money(123450), "£1,234.56", "£1,234.50"],
        [
          "supplierTaxId",
          { country: "GB", id: "123456789" },
          { country: null, id: "123456780" },
          "GB 123 4567 89",
          "123456780",
        ],
        [
          "bankAccount",
          bank("12345678"),
          { ...bank("GB00TEST"), scheme: "iban", bankCode: null },
          "domestic 20-00-00 12345678",
          "iban GB00TEST",
        ],
        [
          "lineItems.0.unitPrice",
          { micro: 1250000, currency: "GBP" },
          { micro: 1200000, currency: "GBP" },
          "£1.25",
          "£1.20",
        ],
        ["lineItems.0.quantity", { milli: 1500 }, { milli: 2000 }, "1.5", "2"],
      ];
    const printed = confidenceTable({
      ...committed,
      faultsAccepted: kinds.map(([path, given, truth]) =>
        fault(path, given, truth),
      ),
    });
    expect(printed).not.toMatch(/NaN|undefined|\[object/u);
    for (const [, , , given, truth] of kinds) {
      expect(printed).toContain(`| wrong | ${given} | ${truth} |`);
    }
  });

  it("say none where nothing is counted", () => {
    const some = everyOne("calibration").slice(0, 3);
    const unsure = some.map((one) => ({
      ...one,
      given: one.given.map((value) => ({ ...value, confidence: 0 })),
    }));
    const alike = some.map((one) => ({
      ...one,
      given: one.given.filter((value) => value.alike),
    }));
    const empty = some.map((one) => ({ ...one, given: [] }));
    for (const members of [unsure, alike, empty, []]) {
      const printed = confidenceTable(reportOf("calibration", members));
      expect(printed).not.toMatch(/NaN|Infinity|undefined/u);
    }
    const [first] = Object.values(reportOf("calibration", alike).kinds);
    expect(first?.others).toEqual({ values: 0, confidence: null, right: null });
  });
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
