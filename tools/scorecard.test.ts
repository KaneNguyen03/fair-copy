import { describe, expect, it } from "vitest";
import type { Figure, Figures, Share } from "../site/src/score/figures.ts";
import { additionsSaid, percent } from "../site/src/score/words.ts";
import {
  figures,
  figuresPath,
  figureOf,
  headlineOf,
  type Inputs,
  inputs,
  lineOf,
  opened,
  openedOn,
  openedPath,
  Refused,
  sideOf,
  written,
} from "./scorecard.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);
const text = (path: string): string => readFileSync(path, "utf8");

const withChange = (change: (given: Inputs) => void): Inputs => {
  const given = JSON.parse(JSON.stringify(inputs())) as Inputs;
  change(given);
  return given;
};
const some = <T>(value: T | undefined | null): T => {
  if (value === undefined || value === null) {
    throw new Error("the fixture has moved");
  }
  return value;
};
const blockOf = (
  { readers }: Inputs,
  reader: keyof Inputs["readers"],
  name: string,
) => some(readers[reader].splits["test"]?.blocks[name]);
const groupOf = ({ confidence }: Inputs, name: string) =>
  some(confidence.test.groups[name]);

const receipts = "CORD, possibly seen in training";
const shareWith = (
  right: number,
  of: number,
  lower: number,
  upper: number,
): Share => ({
  right,
  of,
  lower,
  upper,
  approximate: false,
});

const scored = ({ right, of, lower, upper }: Share) => ({
  right,
  of,
  documents: 42,
  parties: null,
  printed: true,
  approximate: false,
  share: right / of,
  interval: { lower, upper, by: "bootstrap" as const },
  wilson: null,
});
const withAdditions = (corrected: Share, faults = 18): Inputs =>
  withChange((given) => {
    given.additions = {
      splits: {
        test: {
          readers: {
            "a-and-b-merged-test": {
              parts: {
                "source cord": {
                  accepted: { values: 192, faults, printedAsAdditions: 13 },
                  figures: {
                    scorer: {
                      faultAmongAccepted: groupOf(given, receipts)
                        .faultAmongAccepted,
                    },
                    corrected: { faultAmongAccepted: scored(corrected) },
                  },
                },
              },
            },
          },
        },
      },
    };
  });

describe("the figures of the page", () => {
  const made = figures(inputs());

  it("stand in the committed file as the results give them", () => {
    expect(text(figuresPath)).toBe(written(made));
  });

  it("name the thirty papers of the plan that are sealed", () => {
    expect(made.papers.sealed).toBe(30);
  });

  it("stand in the README with what is known of the additions", () => {
    expect(text("README.md")).toContain(
      additionsSaid(made.sources.cord.faults, made.additions.test),
    );
  });

  it("stand in the results' own tables, digit for digit", () => {
    const inTable = (share: Share): string => {
      const ends = [share.lower, share.upper].map(
        (end) => `${(end * 100).toFixed(1)}%`,
      );
      return `${percent(share)} (${ends.join(" to ")}`;
    };
    const tables = {
      test: text("evals/results/confidence-test.md"),
      calibration: text("evals/results/confidence-calibration.md"),
      merged: text("evals/results/a-and-b-merged-test.md"),
    };
    let count = 0;
    const isIn = (table: keyof typeof tables, figure: Figure): void => {
      if ("lower" in figure) {
        expect(tables[table]).toContain(inTable(figure));
        count += 1;
      }
    };
    for (const source of Object.values(made.sources)) {
      isIn("test", source.read);
      isIn("test", source.passes);
      isIn("test", source.faults);
      isIn("test", source.whole);
      isIn("calibration", source.onCalibration);
    }
    isIn("test", made.overAll);
    for (const { in: on } of made.fields) {
      Object.values(on).forEach((figure) => {
        isIn("merged", figure);
      });
    }
    for (const { read, passes, faults } of Object.values(made.damage)) {
      [read, passes, faults].forEach((figure) => {
        isIn("merged", figure);
      });
    }
    expect(count).toBeGreaterThan(50);
  });

  it("bear that the additions are not counted, and take them when they are", () => {
    const without = figures(
      withChange((given) => {
        given.additions = null;
      }),
    );
    expect(without.additions).toEqual({ test: null, calibration: null });
    expect(without.sources.cord.line).toBe("over");
    const surely = figures(withAdditions(shareWith(601, 18877, 0.021, 0.06)));
    expect(surely.additions.test).toEqual({
      faults: 18,
      values: 192,
      printed: 13,
    });
    expect(surely.sources.cord.line).toBe("over");
    const notSurely = figures(
      withAdditions(shareWith(601, 18877, 0.005, 0.06)),
    );
    expect(notSurely.sources.cord.line).toBe("disputed");
    expect(JSON.stringify(notSurely)).not.toContain("18877");
  });
});

describe("the command refuses", () => {
  it.each<[string, () => Inputs, RegExp]>([
    [
      "a share without an interval",
      () =>
        withChange((given) => {
          groupOf(given, "FATURA").whole.interval = null;
        }),
      /a share without an interval/u,
    ],
    [
      "a share that its counts do not give",
      () =>
        withChange((given) => {
          groupOf(given, "FATURA").whole.share = 0.05;
        }),
      /a share that its counts do not give/u,
    ],
    [
      "a figure too small that the page leads with",
      () =>
        withChange((given) => {
          groupOf(given, "FATURA").values.printed = false;
        }),
      /too small to print/u,
    ],
    [
      "two files that disagree on the merge",
      () =>
        withChange((given) => {
          groupOf(given, "FATURA").faultAmongAccepted.right += 1;
        }),
      /two files disagree on the faults of what passes, fatura/u,
    ],
    [
      "two files that disagree on a reader",
      () =>
        withChange((given) => {
          blockOf(given, "b", "language vi").values.right -= 1;
        }),
      /two files disagree on the values read right, B alone, vietnamese/u,
    ],
    [
      "additions of other faults than the page's",
      () => withAdditions(shareWith(5, 179, 0.02, 0.06), 17),
      /two files disagree on the accepted faults of the receipts of test/u,
    ],
    [
      "readers scored on other keys",
      () =>
        withChange((given) => {
          given.readers.a.basis.keys["test/cord"] = "another";
        }),
      /scored on other keys/u,
    ],
    [
      "papers that A has no reading of",
      () =>
        withChange((given) => {
          some(given.readers.a.splits["test"]).withoutReading = 1;
        }),
      /without a reading of A/u,
    ],
    [
      "a value of one reader alone that passes",
      () =>
        withChange((given) => {
          blockOf(given, "a", "all").coverage.right = 1;
        }),
      /one reader alone passes/u,
    ],
    [
      "levels of damage that hold other papers than ours",
      () =>
        withChange((given) => {
          blockOf(given, "merge", "level heavy").documents += 1;
        }),
      /not our own papers alone/u,
    ],
    [
      "a slice that is gone",
      () =>
        withChange((given) => {
          delete given.confidence.test.groups["FATURA"];
        }),
      /is not in the results/u,
    ],
    [
      "the headline, when our own papers are wrong too",
      () =>
        withChange((given) => {
          const { faultAmongAccepted } = groupOf(given, "our papers");
          faultAmongAccepted.interval = {
            lower: 0,
            upper: 0.02,
            by: "bootstrap",
          };
        }),
      /nearly always right, and they are not/u,
    ],
    [
      "the headline, when the corrected figure does not bear it out",
      () => withAdditions(shareWith(0, 179, 0, 0.02)),
      /wrong more often, and one figure does not/u,
    ],
  ])("%s", (_, given, message) => {
    const broken = given();
    expect(() => figures(broken)).toThrow(Refused);
    expect(() => figures(broken)).toThrow(message);
  });

  it("prints counts and the reason where a figure is too small", () => {
    const small = { ...scored(shareWith(7, 16, 0.2, 0.7)), printed: false };
    expect(figureOf(small, "a small one")).toEqual({
      right: 7,
      of: 16,
      why: "too few",
    });
  });
});

describe("where a figure stands to the line", () => {
  const aim = 0.02;
  it("is told from its interval and not from its share", () => {
    expect(sideOf(shareWith(9, 100, 0.021, 0.2), aim)).toBe("over");
    expect(sideOf(shareWith(9, 100, 0.02, 0.2), aim)).toBe("across");
    expect(sideOf(shareWith(1, 100, 0, 0.021), aim)).toBe("across");
    expect(sideOf(shareWith(1, 100, 0, 0.02), aim)).toBe("under");
  });

  it("is in dispute when the corrected figure stands elsewhere", () => {
    const over = shareWith(9, 100, 0.03, 0.2);
    const across = shareWith(3, 94, 0.01, 0.06);
    expect(lineOf(over, null, aim)).toBe("over");
    expect(lineOf(over, over, aim)).toBe("over");
    expect(lineOf(over, across, aim)).toBe("disputed");
  });

  it("does not make the headline by itself", () => {
    const ours = shareWith(2, 3700, 0, 0.0018);
    const words: Figures["headline"] = {
      ours: "nearly always right",
      others: "wrong more often",
    };
    expect(headlineOf(ours, [shareWith(3, 94, 0.001, 0.06)])).toEqual(words);
    expect(() => headlineOf(ours, [shareWith(1, 900, 0, 0.01)])).toThrow(
      Refused,
    );
    expect(() => headlineOf(shareWith(6, 1000, 0.002, 0.009), [])).toThrow(
      Refused,
    );
  });
});

describe("the papers opened", () => {
  it("stand in the committed file as calibration gives them", () => {
    expect(text(openedPath)).toBe(written(opened()));
  }, 120_000);

  it("come in the order of their questions, and find what was asked", () => {
    const papers = [
      { id: "c", asked: 1, found: 1, passed: 2 },
      { id: "a", asked: 5, found: 4, passed: 0 },
      { id: "d", asked: 0, found: 0, passed: 1 },
      { id: "b", asked: 5, found: 2, passed: 0 },
    ];
    const { found, faults, at } = openedOn(papers, "made");
    expect(found).toEqual([4, 6, 7, 7]);
    expect(faults).toBe(10);
    expect(at.map(({ right, of }) => [right, of])).toEqual([
      [4, 10],
      [6, 10],
      [7, 10],
      [7, 10],
    ]);
    expect(
      at.every(
        ({ right, of, lower, upper }) =>
          lower <= right / of && right / of <= upper,
      ),
    ).toBe(true);
  });
});
