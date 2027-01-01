import { describe, expect, it } from "vitest";
import { type Addition, corrected, rowsOf } from "../evals/src/additions.ts";
import { straight } from "../evals/src/bends.ts";
import { hasValue, sameValue, cellKinds } from "../evals/src/fields.ts";
import { canonical, readingsOf } from "../evals/src/prediction.ts";
import type { Results } from "../evals/src/score.ts";
import { scorecards } from "../evals/src/score.ts";
import { type Block, faultAmongAccepted } from "../evals/src/summary.ts";
import {
  additionsTable,
  afterCounting,
  blocksOf,
  complaint,
  type Counted,
  counted,
  type Lies,
  lying,
  mayBeWithoutAPrice,
  refusal,
  type Report,
  splits,
} from "./additions.ts";
import { checkedPrediction, doubt, threshold, touchedBy } from "./score.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

const text = (path: string): string => readFileSync(path, "utf8");
const json = <T>(path: string): T => JSON.parse(text(path)) as T;
const lies = lying();
const kept = lies.kept as Report;
const isCounted = splits.filter((split) => kept.splits[split] !== undefined);

const holds = (
  split: string,
  found: unknown,
  wanted: unknown,
  what: string,
): void => {
  const plain = (value: unknown): unknown => JSON.parse(JSON.stringify(value));
  if (split === "test") {
    expect(canonical(plain(found)) === canonical(plain(wanted)), what).toBe(
      true,
    );
  } else {
    expect(plain(found), what).toEqual(plain(wanted));
  }
};

const unlessSomethingIsWrong = (split: string): void => {
  const said = complaint(lies);
  if (split === "test" && said !== null) {
    throw new Error(said);
  }
};

describe("what lies there", () => {
  it("is a count by the rule as it is, and no key of test without a count", () => {
    expect(complaint(lies)).toBeNull();
  });

  it("is a page made from the file", () => {
    expect(
      additionsTable(kept) === text("evals/results/additions.md"),
      "evals/results/additions.md is not made from additions.json",
    ).toBe(true);
  });
});

describe("the one look at test, on made-up counts", () => {
  const made = (receipts: number): Counted =>
    ({ receipts, readers: {}, madeToWin: {} }) as unknown as Counted;
  const files = { "the rule": "1", "its maker": "2" };
  const report = (counts: Report["splits"], by = files): Report => ({
    rule: "any",
    files: by,
    threshold,
    splits: counts,
  });
  const both = report({ calibration: made(1), test: made(2) });
  const asking = (asked: string, lie: Lies) => {
    const done: string[] = [];
    const count = (): Report =>
      afterCounting(
        asked,
        lie,
        (split) => done.push(`key of ${split}`),
        (split) => {
          done.push(`count of ${split}`);
          return made(9);
        },
      );
    return { count, done };
  };

  it("counts the split that is asked for and takes the other as it stands", () => {
    const keys = ["calibration", "test"];
    const again = asking("calibration", { kept: both, files, keys });
    expect(again.count().splits).toEqual({
      calibration: made(9),
      test: made(2),
    });
    expect(again.done).toEqual(["key of calibration", "count of calibration"]);
    const first = asking("test", {
      kept: report({ calibration: made(1) }),
      files,
      keys: ["calibration"],
    });
    expect(first.count().splits).toEqual({
      calibration: made(1),
      test: made(9),
    });
    expect(first.done).toEqual(["key of test", "count of test"]);
  });

  it("does not count test by asking for calibration after a broken run", () => {
    const broken = {
      kept: report({ calibration: made(1) }),
      files,
      keys: ["calibration", "test"],
    };
    const other = asking("calibration", broken);
    expect(other.count).toThrow("is there and test is not counted");
    expect(other.done).toEqual([]);
    expect(complaint(broken)).toContain("evals/additions/cord-test.json");
    const same = asking("test", broken);
    expect(Object.keys(same.count().splits)).toEqual(["calibration", "test"]);
  });

  it.each(["calibration", "test"])(
    "refuses %s once test was counted by another rule",
    (asked) => {
      const lie = {
        kept: both,
        files: { ...files, "the rule": "another" },
        keys: ["calibration", "test"],
      };
      const { count, done } = asking(asked, lie);
      expect(count).toThrow(
        asked === "test"
          ? "counted once"
          : "test was counted with another the rule",
      );
      expect(done).toEqual([]);
      expect(complaint(lie)).toBe("test was counted with another the rule");
    },
  );

  it("does not count test beside a calibration by another rule", () => {
    const { count, done } = asking("test", {
      kept: report({ calibration: made(1) }, { ...files, "its maker": "3" }),
      files,
      keys: ["calibration"],
    });
    expect(count).toThrow("calibration was counted with another its maker");
    expect(done).toEqual([]);
  });

  it("counts calibration by another rule as long as test is not counted", () => {
    const { count } = asking("calibration", {
      kept: report({ calibration: made(1) }, { ...files, "its maker": "3" }),
      files,
      keys: ["calibration"],
    });
    expect(count().files).toEqual(files);
  });

  it("knows two splits, and names a count whose key is gone", () => {
    const keys = ["calibration"];
    expect(refusal("dev", { kept: both, files, keys })).toContain(
      "calibration|test",
    );
    expect(complaint({ kept: both, files, keys })).toContain("is not there");
  });
});

describe("the lines that may be additions without a price", () => {
  const id = "cord-valid-0036";
  const reader = "evals/predictions/extractor-b-calibration.json";
  const prediction = checkedPrediction(reader);
  const entry = touchedBy(prediction).find((one) => one.id === id);
  const reading = readingsOf(prediction).get(id);
  const own = json<{ documents: { id: string; additions: Addition[] }[] }>(
    "evals/additions/cord-calibration.json",
  ).documents.find((one) => one.id === id)?.additions;
  const among = (additions: readonly Addition[]): number => {
    if (entry === undefined || reading === undefined) {
      throw new Error(`${id} is not there`);
    }
    const [card] = scorecards([entry], new Map([[id, reading]]), doubt(), 1);
    if (card === undefined) {
      throw new Error(`${id} has no card`);
    }
    const { truth } = entry;
    const correction = corrected(truth, reading, card.scored, additions);
    return mayBeWithoutAPrice({ entry, reading, card, correction }, additions);
  };
  const unpriced: Addition = { under: 0, cells: {} };

  it("are none that is told, and no more than there are such additions", () => {
    const [first, second, third] = own ?? [];
    const priced = [first, second, third] as Addition[];
    expect(among(priced)).toBe(0);
    expect(among([...priced, unpriced])).toBe(0);
    expect(among([...priced.slice(0, 2), unpriced, unpriced])).toBe(1);
    expect(among([unpriced, unpriced])).toBe(2);
    expect(among([{ under: 1, cells: {} }])).toBe(0);
  });
});

const moved = ({
  rows,
  whole,
  documentSilent,
  faultAmongAccepted: faults,
  silentWithMadeUp,
  ...rest
}: Block) => ({
  moving: { rows, whole, documentSilent, faults, silentWithMadeUp },
  rest,
});

describe.each(isCounted)("on %s", { timeout: 600_000 }, (split) => {
  it("the count made again is the one that lies there", () => {
    unlessSomethingIsWrong(split);
    holds(split, counted(split), kept.splits[split], `the count of ${split}`);
  });
  const labelled = json<{
    documents: { id: string; additions: Addition[] }[];
  }>(`evals/additions/cord-${split}.json`).documents;
  const additions = new Map(labelled.map((one) => [one.id, one.additions]));
  const readers = Object.entries(kept.splits[split]?.readers ?? {});

  it.each(readers)("%s keeps the scorer's own figures", (_, reader) => {
    const slug = reader.reader.toLowerCase().replace(/[^a-z0-9]+/gu, "-");
    const results = json<Results>(`evals/results/${slug}.json`);
    for (const [name, part] of Object.entries(reader.parts)) {
      const own = results.splits[split]?.blocks[name] as Block;
      const { rows, whole, documentSilent, silentWithMadeUp } = own;
      const figures = {
        rows,
        whole,
        documentSilent,
        faultAmongAccepted: own.faultAmongAccepted,
        silentWithMadeUp,
      };
      holds(split, part.figures.scorer, figures, `${name} of ${slug}`);
    }
  });

  it.each(readers)(
    "%s: what leaves is the label's, one by one",
    (_, reader) => {
      unlessSomethingIsWrong(split);
      const prediction = checkedPrediction(reader.prediction);
      const readings = readingsOf(prediction);
      const members = touchedBy(prediction).filter(
        (entry) => entry.split === split && entry.source === "cord",
      );
      const cards = scorecards(members, readings, doubt(), threshold);
      const papers = members.map((entry, at) => {
        const card = cards[at];
        const reading = readings.get(entry.id);
        if (card === undefined || reading === undefined) {
          throw new Error(`${entry.id}: no reading`);
        }
        const own = additions.get(entry.id) ?? [];
        const correction = corrected(entry.truth, reading, card.scored, own);
        return { entry, card, reading, own, correction };
      });
      for (const { entry, card, reading, own, correction } of papers) {
        const { scored, told, leaves, leftOver } = correction;
        if (own.length === 0) {
          holds(split, scored, card.scored, entry.id);
        }
        const given = rowsOf(reading.document);
        for (const { line, addition, same } of told) {
          for (const path of same) {
            const cell = path.split(".")[2] as "amount";
            const label = own[addition]?.cells[cell];
            const value = given[line]?.[cell];
            expect(
              label !== undefined &&
                value !== undefined &&
                hasValue(label) &&
                hasValue(value) &&
                sameValue(cellKinds[cell], label.value, value.value, straight),
              `${entry.id} ${path}`,
            ).toBe(true);
          }
        }
        const before = card.scored.stray.map(({ path }) => path);
        const after = scored.stray.map(({ path }) => path);
        holds(
          split,
          [...after, ...leaves].sort(),
          [...before].sort(),
          entry.id,
        );
        expect(
          leftOver.every((path) => after.includes(path)),
          entry.id,
        ).toBe(true);
        const accepted = card.scored.stray.filter(
          (one) => one.accepted && leaves.includes(one.path),
        ).length;
        const faults = faultAmongAccepted(card, straight);
        holds(
          split,
          faultAmongAccepted({ scored }, straight),
          { right: faults.right - accepted, of: faults.of - accepted },
          entry.id,
        );
      }
      const blocks = blocksOf(papers, "any");
      holds(
        split,
        moved(blocks.corrected).rest,
        moved(blocks.scorer).rest,
        "a figure that the rule does not touch",
      );
    },
  );
});
