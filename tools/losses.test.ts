import { describe, expect, it } from "vitest";
import type { Results } from "../evals/src/score.ts";
import { lossReport, lossTable } from "./losses.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

const blockOf: Record<string, string> = {
  "all papers": "all",
  "our papers": "source generated",
  "CORD, possibly seen in training": "source cord",
  FATURA: "source fatura",
};

describe.each(["calibration", "test"])("what A loses on %s", (split) => {
  const report = lossReport(split);
  const path = `evals/results/extractor-a-${split}`;

  it("comes out again from what is committed", () => {
    expect(readFileSync(`${path}-losses.json`, "utf8")).toBe(
      `${JSON.stringify(report, null, 1)}\n`,
    );
    expect(readFileSync(`${path}-losses.md`, "utf8")).toBe(lossTable(report));
  }, 600_000);

  it("adds up to every value the results call wrong or missing", () => {
    const results = JSON.parse(readFileSync(`${path}.json`, "utf8")) as Results;
    for (const [name, block] of Object.entries(blockOf)) {
      const values = results.splits[split]?.blocks[block]?.values;
      const group = report.groups[name];
      const lost = Object.values(group?.lost ?? {}).reduce(
        (sum, count) => sum + count,
        0,
      );
      expect(lost, name).toBe((values?.of ?? 0) - (values?.right ?? 0));
      expect(group?.values, name).toBe(values?.of);
    }
  });

  it("leaves out no paper", () => {
    const papers = report.groups["all papers"]?.papers;
    expect(papers).toBe(split === "test" ? 150 : 300);
    expect(report.groups["all papers"]?.lost["the reader gave no result"]).toBe(
      0,
    );
  });
});

describe("the committed words of a receipt", () => {
  it.each(["calibration", "test"])("hold no text on %s", (split) => {
    const { papers } = JSON.parse(
      readFileSync(`evals/words/extractor-a-${split}.json`, "utf8"),
    ) as {
      papers: { source: string; pages: { lines: [string, number][] }[] }[];
    };
    const texts = papers
      .filter((paper) => paper.source === "cord")
      .flatMap((paper) => paper.pages)
      .flatMap((page) => page.lines.map(([text]) => text));
    expect(texts.length).toBeGreaterThan(500);
    expect(new Set(texts)).toEqual(new Set(["withheld"]));
  });
});
