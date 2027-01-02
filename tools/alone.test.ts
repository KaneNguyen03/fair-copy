import { describe, expect, it } from "vitest";
import {
  alone,
  alonePath,
  aloneTable,
  boundOf,
  groupsOfOurs,
  parts,
  partsOf,
  type Read,
  rowOf,
  scores,
} from "./alone.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

const values = (score: number, right: number, faults: number) => [
  ...Array.from({ length: right }, () => ({ score, right: true })),
  ...Array.from({ length: faults }, () => ({ score, right: false })),
];

describe("a threshold is drawn", () => {
  it("as low as it lets most right values pass with one fault in fifty", () => {
    const all = [...values(0.9, 49, 1), ...values(0.8, 49, 1)];
    expect(boundOf(all)).toBe(0.8);
    expect(boundOf([...all, ...values(0.7, 9, 1)])).toBe(0.8);
    expect(boundOf([...all, ...values(0.7, 99, 1)])).toBe(0.7);
  });

  it("past a stretch where too much is at fault, when more right ones follow", () => {
    const all = [...values(0.9, 5, 0), ...values(0.8, 0, 1)];
    expect(boundOf(all)).toBe(0.9);
    expect(boundOf([...all, ...values(0.7, 44, 0)])).toBe(0.7);
    expect(boundOf([...all, ...values(0.7, 43, 0)])).toBe(0.9);
  });

  it("never through the middle of values with one score", () => {
    expect(boundOf(values(1, 48, 1))).toBeNull();
    expect(boundOf(values(1, 49, 1))).toBe(1);
  });

  it("as none where nothing is right, or nothing is given", () => {
    expect(boundOf(values(1, 0, 3))).toBeNull();
    expect(boundOf([])).toBeNull();
  });
});

describe("the five parts", () => {
  const named = (source: string, sizes: Record<string, number>) =>
    Object.entries(sizes).flatMap(([group, size]) =>
      Array.from({ length: size }, () => ({ source, group })),
    );

  it("keep a group whole, and give the next to the smallest of its source", () => {
    const part = partsOf([
      ...named("generated", { small: 5, one: 90, middle: 9, two: 46 }),
      ...named("fatura", { f: 6, a: 7, b: 7, c: 6, d: 6, e: 6, g: 6, h: 6 }),
    ]);
    expect(Object.fromEntries(part)).toEqual({
      one: 0,
      two: 1,
      middle: 2,
      small: 3,
      a: 0,
      b: 1,
      c: 2,
      d: 3,
      e: 4,
      f: 2,
      g: 3,
      h: 4,
    });
  });
});

const paper = (
  source: string,
  group: string,
  given: [number, boolean][],
  printed: number,
): Read => ({
  source,
  language: "en",
  group,
  printed,
  given: given.map(([score, right]) => ({ figures: [score], right })),
});
const lowest = scores.a["lowest score of its lines"];
const names = { reader: "a", score: "made" } as const;

describe("what a reader lets pass", () => {
  const many = (score: number, right: boolean, count: number) =>
    Array.from({ length: count }, (): [number, boolean] => [score, right]);
  const good = ["a", "b", "c", "d"].map((group) =>
    paper("fatura", group, many(0.9, true, 10), 12),
  );
  const bad = paper("fatura", "e", many(0.9, false, 4), 12);
  const papers = [...good, bad];

  it("is read by the threshold of the other parts, and never by its own", () => {
    const row = rowOf(papers, lowest, {
      ...names,
      drawnOn: "all papers",
      papers: "FATURA",
    });
    expect(partsOf(papers).get("e")).toBe(parts - 1);
    expect(row.bounds).toEqual({
      parts: [null, null, null, null, 0.9],
      whole: null,
    });
    const { passes, faults } = row.inParts;
    expect([passes.right, passes.of]).toEqual([0, 60]);
    expect([faults.right, faults.of]).toEqual([4, 4]);
    expect([row.onTheSame.passes.right, row.onTheSame.faults.of]).toEqual([
      0, 0,
    ]);
  });

  it("is told group by group, each by the threshold drawn without it", () => {
    const ours = [
      paper("generated", "large", many(0.5, true, 10), 20),
      paper("generated", "large", many(0.9, true, 10), 20),
      {
        ...paper("generated", "small", many(0.9, false, 4), 9),
        language: "vi",
      },
      paper("fatura", "x", many(0.9, true, 1), 1),
    ];
    const groups = groupsOfOurs(ours, {
      bounds: { parts: [0.9, 0.5, null, null, null], whole: null },
    });
    expect(
      groups.map(({ papers: size, languages, bound, passes, faults }) => [
        size,
        languages,
        bound,
        [passes.right, passes.of],
        [faults.right, faults.of],
      ]),
    ).toEqual([
      [2, ["en"], 0.9, [10, 40], [0, 10]],
      [1, ["vi"], 0.5, [0, 9], [4, 4]],
    ]);
  });

  it("is drawn on its own source when that is asked, and read there alone", () => {
    const other = paper("cord", "r", many(0.5, true, 200), 200);
    const on = (drawnOn: "all papers" | "its own source") =>
      rowOf([...papers, other], lowest, {
        ...names,
        drawnOn,
        papers: "FATURA",
      });
    expect(on("all papers").bounds.whole).toBe(0.5);
    expect(on("all papers").onTheSame.passes.right).toBe(40);
    expect(on("its own source").bounds.whole).toBeNull();
    expect(on("its own source").onTheSame.passes.of).toBe(60);
  });
});

describe("the committed count", () => {
  it("is what the readings of calibration give", () => {
    const report = alone();
    expect(readFileSync(`${alonePath}.json`, "utf8")).toBe(
      `${JSON.stringify(report, null, 1)}\n`,
    );
    expect(readFileSync(`${alonePath}.md`, "utf8")).toBe(aloneTable(report));
  }, 120_000);
});

describe("a reader's own scores", () => {
  it("are the ones its features name", () => {
    const figures = [0.4, 0.6, 0.3, 7, 1];
    const all = Object.values({ ...scores.a, ...scores.b });
    expect(all.map((of) => of(figures))).toEqual([
      0.4, 0.6, 0.4, 0.6, 0.3, 0.3,
    ]);
    expect(all.at(-1)?.([0.2, 0.5, 0.9])).toBe(0.2);
  });
});
