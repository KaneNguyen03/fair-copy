import { describe, expect, it } from "vitest";
import type { Results } from "../evals/src/score.ts";
import { compared, emptyReader, runOf } from "./compare.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
  mkdtempSync: (prefix: string) => string;
};
type Paths = { join: (...parts: string[]) => string };
type System = { tmpdir: () => string };

const filesWithoutNodeTypes = "node:fs";
const pathsWithoutNodeTypes = "node:path";
const systemWithoutNodeTypes = "node:os";
const { readFileSync, writeFileSync, mkdtempSync }: Files = await import(
  filesWithoutNodeTypes
);
const { join }: Paths = await import(pathsWithoutNodeTypes);
const { tmpdir }: System = await import(systemWithoutNodeTypes);

const deepseek = "evals/results/notabench-deepseek-v4-1-flash-free.json";
const mimo = "evals/results/notabench-mimo-v2-5-free.json";

const changed = (path: string, change: (results: Results) => void): string => {
  const results = JSON.parse(readFileSync(path, "utf8")) as Results;
  change(results);
  const target = join(mkdtempSync(join(tmpdir(), "compare-")), "changed.json");
  writeFileSync(target, JSON.stringify(results));
  return target;
};

describe("npm run compare", { timeout: 600_000 }, () => {
  it("finds no difference between a run and itself, and never says equal", () => {
    const found = compared(deepseek, deepseek);
    expect("refused" in found).toBe(false);
    if (!("refused" in found)) {
      const shown = found.lines.filter(
        (line) => line.verdict !== "not compared",
      );
      expect(shown.length).toBeGreaterThan(0);
      expect(
        shown.every(
          (line) =>
            line.verdict === "no difference shown" && line.difference === 0,
        ),
      ).toBe(true);
      expect(found.failing).toEqual([]);
    }
  });

  it("gives the scorer's own share for every figure it compares", () => {
    const results = JSON.parse(readFileSync(deepseek, "utf8")) as Results;
    const block = results.splits["calibration"]?.blocks["all"];
    const run = runOf(deepseek);
    const found = compared(mimo, deepseek);
    expect("refused" in found).toBe(false);
    if (!("refused" in found) && block !== undefined) {
      const printedOf = (figure: string): number | null | undefined =>
        figure.startsWith("fields.")
          ? block.fields[figure.slice(7)]?.share
          : (
              block as unknown as Record<
                string,
                { share: number | null } | undefined
              >
            )[figure]?.share;
      const lines = found.lines.filter(
        (line) => line.slice === "all" && line.verdict !== "not compared",
      );
      expect(lines.length).toBeGreaterThan(5);
      for (const line of lines) {
        expect(
          Math.round((line.b ?? Number.NaN) * 10000) / 10000,
          line.figure,
        ).toBe(printedOf(line.figure));
      }
      expect(run.splits["calibration"]?.cards).toHaveLength(100);
    }
  });

  it("shows a drop beyond the half-width when a reader falls to the empty one", () => {
    const found = compared(deepseek, "empty");
    expect("refused" in found).toBe(false);
    if (!("refused" in found)) {
      expect(found.b).toBe(emptyReader);
      expect(found.failing.map((line) => line.figure)).toContain(
        "fields.total",
      );
      expect(found.leftOut.length).toBeGreaterThan(0);
    }
  });

  it("refuses a results file that does not say what it was scored on", () => {
    const old = changed(deepseek, (results) => {
      delete results.basis;
    });
    expect(compared(old, deepseek)).toEqual({
      refused: [
        `${old} says neither which keys, doubtful values and threshold it was scored on nor whose readings it holds; score it again with npm run score`,
      ],
    });
  });

  it("refuses a results file scored on other keys, other doubtful values or another threshold", () => {
    const keys = changed(deepseek, (results) => {
      if (results.basis !== undefined) {
        results.basis.keys["calibration/cord"] = "0".repeat(64);
      }
    });
    const doubt = changed(deepseek, (results) => {
      if (results.basis !== undefined) {
        results.basis.readability = "0".repeat(64);
      }
    });
    const threshold = changed(deepseek, (results) => {
      if (results.basis !== undefined) {
        results.basis.threshold = 0.6;
      }
    });
    const refusal = (path: string): string => {
      const found = compared(path, deepseek);
      return "refused" in found ? found.refused.join(" ") : "";
    };
    expect(refusal(keys)).toContain("answer keys");
    expect(refusal(doubt)).toContain("doubtful values");
    expect(refusal(threshold)).toContain("threshold");
  });

  it("refuses a results file whose prediction has changed since", () => {
    const stale = changed(deepseek, (results) => {
      if (results.origin !== undefined && "prediction" in results.origin) {
        results.origin.sha256 = "0".repeat(64);
      }
    });
    const found = compared(stale, deepseek);
    expect("refused" in found && found.refused[0]).toContain(
      "has changed since",
    );
  });
});
