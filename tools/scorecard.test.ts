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
  withheld,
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

  it("say what passes, or is left out, where nobody can judge it", () => {
    const { ours, cord, fatura } = made.sources;
    const passing = [cord, fatura, ours].map(
      ({ faults, beyondTheKey }) => faults.of + beyondTheKey,
    );
    expect(passing).toEqual([196, 409, 3892]);
    expect([cord.untold, fatura.untold, ours.untold]).toEqual([16, 0, 2]);
    expect(made.papers.untold).toBe(18);
    const table = text("evals/results/confidence-calibration.md");
    expect(table).toContain(
      `| printed, and left out without a word | ${String(made.papers.untoldOnCalibration)} |`,
    );
    expect(Object.values(made.damage).map(({ unsure }) => unsure)).toEqual([
      21, 45, 274,
    ]);
  });

  it("take the records' intervals by supplier, as the page says", () => {
    const { records } = made;
    const table = text("evals/results/reconcile-test.md").split("\n");
    const lineOfAll = (given: string): string =>
      some(table.find((line) => line.startsWith(`| ${given} | all |`)));
    for (const [reader, given] of [
      ["a", "A alone"],
      ["b", "B alone"],
      ["merge", "the merge"],
    ] as const) {
      for (const by of [
        records.right,
        records.wronglyHeld,
        records.withoutAQuestion,
      ]) {
        const { right, of, ...rest } = by[reader];
        const ends = "lower" in rest ? [rest.lower, rest.upper] : [];
        const interval = ends
          .map((end) => `${(end * 100).toFixed(1)}%`)
          .join(" to ");
        expect(lineOfAll(given)).toMatch(
          new RegExp(
            `\\| ${String(right)} of ${String(of)}, [^|]* \\| ${interval}, \\d \\|`,
            "u",
          ),
        );
      }
    }
  });

  it("give one reader alone by one threshold, and each source by its own", () => {
    const table = text("evals/results/alone-calibration.md");
    const counted = (reader: "a" | "b", drawnOn: string, papers: string) => {
      const name = {
        a: "A alone, by the lowest score of its lines",
        b: "B alone, by the lowest probability inside it",
      }[reader];
      const section = some(
        table.split("\n## ").find((one) => one.startsWith(name)),
      );
      const row = some(
        section
          .split("\n")
          .find((one) => one.startsWith(`| ${drawnOn} | ${papers} |`)),
      );
      return row
        .split(" | ")
        .slice(2, 4)
        .map(
          (cell) =>
            /(\d+) of (\d+)/u.exec(cell)?.slice(1).map(Number) ?? [0, 0],
        );
    };
    for (const [name, drawnOn, papers] of [
      ["all", "all papers", "all papers"],
      ["cord", "its own source", receipts],
      ["fatura", "its own source", "FATURA"],
      ["ours", "its own source", "our papers"],
    ] as const) {
      for (const reader of ["a", "b"] as const) {
        const { passes, faults } = made.alone[name];
        expect(
          [passes[reader], faults[reader]].map(({ right, of }) => [right, of]),
        ).toEqual(counted(reader, drawnOn, papers));
      }
    }
  });

  it("name the thirty papers of the plan that are sealed", () => {
    expect(made.papers.sealed).toBe(30);
  });

  it("stand in the README with what is known of the additions", () => {
    expect(text("README.md")).toContain(
      additionsSaid(made.sources.cord.faults, made.printedAsAdditions.test),
    );
    const { faults } = made.sources.cord;
    const atLeast = `at least ${String(some(made.printedAsAdditions.test))}`;
    for (const path of [
      "README.md",
      "docs/scorecard.md",
      "docs/merge.md",
      "docs/evals/results.md",
    ]) {
      const saying = text(path)
        .split(/\n|(?<=[.!?]\)?\**) (?=[A-Z*_[])/u)
        .filter(
          (one) => one.includes(percent(faults)) && /CORD|real/iu.test(one),
        );
      expect(saying.filter((one) => !one.includes(atLeast))).toEqual([]);
      expect(saying.length > 0 || path === "docs/scorecard.md").toBe(true);
    }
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
    expect(without.printedAsAdditions).toEqual({
      test: null,
      calibration: null,
    });
    expect(without.sources.cord.line).toBe("over");
    const surely = figures(withAdditions(shareWith(601, 18877, 0.021, 0.06)));
    expect(surely.printedAsAdditions.test).toBe(13);
    expect(surely.sources.cord.line).toBe("over");
    const notSurely = figures(
      withAdditions(shareWith(601, 18877, 0.005, 0.06)),
    );
    expect(notSurely.sources.cord.line).toBe("disputed");
    expect(JSON.stringify(notSurely)).not.toContain("18877");
  });
});

describe("the command refuses", () => {
  const everyBank = /on hold for its bank account, and one is not/u;
  const aloneRow = (
    { alone }: Inputs,
    reader: "a" | "b",
    score: string,
    source?: string,
  ) =>
    some(
      alone.rows.find(
        (row) =>
          row.reader === reader &&
          row.score === score &&
          row.papers === (source ?? "all papers") &&
          row.drawnOn === (source ? "its own source" : "all papers"),
      ),
    );
  const without = ({ reconciled }: Inputs) =>
    some(reconciled.atOnce["hold when any question stands"]).all;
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
      "another threshold in one file",
      () =>
        withChange((given) => {
          given.confidence.test.threshold = 0.9;
        }),
      /another threshold/u,
    ],
    [
      "a reader scored at another threshold",
      () =>
        withChange((given) => {
          given.readers.b.threshold = 0.9;
        }),
      /scored on other keys/u,
    ],
    [
      "two files that disagree on what passes",
      () =>
        withChange((given) => {
          groupOf(given, "FATURA").coverage.right -= 1;
        }),
      /two files disagree on what passes, fatura/u,
    ],
    [
      "two files that disagree on the papers wholly right",
      () =>
        withChange((given) => {
          groupOf(given, "our papers").whole.right += 1;
        }),
      /two files disagree on the papers wholly right, ours/u,
    ],
    [
      "right answers that lead to a share without an interval",
      () =>
        withChange((given) => {
          some(
            given.reconciled.answers["answers rightly"],
          ).all.rightDecision.suppliers = 1;
        }),
      /after right answers have no interval/u,
    ],
    [
      "a paper without a question that the records do not hold",
      () =>
        withChange((given) => {
          groupOf(given, "all papers").papersAccepted += 1;
        }),
      everyBank,
    ],
    [
      "more papers on hold than have no question",
      () =>
        withChange((given) => {
          groupOf(given, "all papers").papersAccepted -= 1;
        }),
      everyBank,
    ],
    [
      "a paper without a question that somebody only has to look at",
      () =>
        withChange((given) => {
          some(
            given.reconciled.papersOneByOne.find(
              ({ id }) => id === "generated-hi-000001",
            ),
          ).atOnce = "needs review: bank account";
        }),
      everyBank,
    ],
    [
      "a paper without a question that is on hold for something else",
      () =>
        withChange((given) => {
          some(
            given.reconciled.papersOneByOne.find(
              ({ id }) => id === "generated-hi-000001",
            ),
          ).atOnce = "on hold: duplicate";
        }),
      everyBank,
    ],
    [
      "a paper without a question whose account is only in doubt",
      () =>
        withChange((given) => {
          some(
            given.reconciled.papersOneByOne.find(
              ({ id }) => id === "generated-hi-000001",
            ),
          ).atOnce = "on hold: bank account (in doubt)";
        }),
      everyBank,
    ],
    [
      "a paper without a question that is a second copy and no changed account",
      () =>
        withChange((given) => {
          const [bank, copy] = without(given).cases;
          some(bank).matched -= 1;
          some(copy).matched += 1;
        }),
      everyBank,
    ],
    [
      "a paper that matches the records and has no question",
      () =>
        withChange((given) => {
          without(given).trueMatches.found = 1;
        }),
      /on each paper found to match a reading is in question, and on one none is/u,
    ],
    [
      "a receipt that is not stopped by its withheld texts",
      () =>
        withChange((given) => {
          some(given.confidence.test.stops[withheld]).papers -= 1;
        }),
      /no receipt can pass, and one may/u,
    ],
    [
      "A alone, when it keeps the 2% by one of its scores",
      () =>
        withChange((given) => {
          aloneRow(given, "a", "mean score of its lines").inParts.faults.right =
            70;
        }),
      /A alone misses the aim and B alone lets nothing pass, and one does not/u,
    ],
    [
      "B alone, when it lets a value pass by one of its scores",
      () =>
        withChange((given) => {
          aloneRow(
            given,
            "b",
            "probability that it opens",
          ).inParts.passes.right = 1;
        }),
      /A alone misses the aim and B alone lets nothing pass, and one does not/u,
    ],
    [
      "one reader alone that could let nearly as much pass on one source",
      () =>
        withChange((given) => {
          const { passes } = aloneRow(
            given,
            "a",
            "lowest score of its lines",
            "FATURA",
          ).inParts;
          passes.right = 275;
        }),
      /could let nearly as much pass as both/u,
    ],
    [
      "one reader alone that was counted on other values",
      () =>
        withChange((given) => {
          aloneRow(given, "a", "lowest score of its lines").inParts.passes.of -=
            1;
        }),
      /one reader alone was counted on other values/u,
    ],
    [
      "another group of ours with a Vietnamese paper",
      () =>
        withChange((given) => {
          some(given.alone.aOnOurGroups[0]).languages = ["en", "vi"];
        }),
      /the groups are others/u,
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
      "a value of A alone that passes",
      () =>
        withChange((given) => {
          blockOf(given, "a", "all").coverage.right = 1;
        }),
      /one reader alone passes/u,
    ],
    [
      "a value of B alone that passes",
      () =>
        withChange((given) => {
          blockOf(given, "b", "all").coverage.right = 1;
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
      /errs more often on others' papers, and one figure does not/u,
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
      others: "errs more often",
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
