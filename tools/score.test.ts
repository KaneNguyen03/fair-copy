import { describe, expect, it } from "vitest";
import { fitting } from "../evals/src/score.ts";
import { committed, entries } from "./score.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

describe("every printed number comes out again from what is committed", () => {
  it("scores the made readers, the spike and every committed prediction to the committed results", () => {
    for (const [path, text] of Object.entries(committed())) {
      expect(readFileSync(path, "utf8"), path).toBe(text);
    }
  }, 600_000);
});

describe("the answer keys", () => {
  const all = entries();

  it("keep the 29 receipts of the spike out of every fit", () => {
    const left = all.filter((entry) => !entry.fit);
    expect(left).toHaveLength(29);
    expect(
      new Set(left.map((entry) => `${entry.source} ${entry.split}`)),
    ).toEqual(new Set(["cord calibration"]));
    expect(fitting(all)).toHaveLength(all.length - 29);
  });

  it("hold no text of a CORD receipt but numbers", () => {
    const texts = all
      .filter((entry) => entry.source === "cord")
      .flatMap(
        (entry) => JSON.stringify(entry.truth).match(/"text":"[^"]*"/gu) ?? [],
      );
    const worded = texts.filter(
      (text) =>
        !/^"text":"(withheld|-?\(?(Rp\.? ?)?[\d.,\s]+\)?( ?[xX])?|[xX] ?\d+)"$/u.test(
          text,
        ),
    );
    expect(worded).toEqual([]);
    expect(texts.length).toBeGreaterThan(0);
  });
});
