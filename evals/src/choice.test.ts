import type { Document } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import {
  casesOf,
  chosenFrom,
  countsOf,
  groupsOf,
  judging,
  knownIn,
  madeFrom,
  type Paper,
  type Shuffle,
  shuffledJudge,
  tableFrom,
} from "./choice.ts";
import { type AnyField, fieldNames } from "./fields.ts";
import type { KeyEntry } from "./score.ts";

const absent: AnyField = { status: "absent" };
const code = (value: string): AnyField => ({
  status: "read",
  text: value,
  value,
});

const paper = (fields: Record<string, AnyField>): Document =>
  ({
    kind: "invoice",
    locale: "en-GB",
    source: "generated",
    fields: {
      ...Object.fromEntries(fieldNames.map((name) => [name, absent])),
      ...fields,
    },
    lineItems: absent,
  }) as unknown as Document;

const texts = ["supplierName", "supplierAddress", "buyerName", "buyerAddress"];
const codes = ["series", "number", "poNumber"];
const every = [...texts, ...codes];
const figures = Object.fromEntries(
  every.map((name) => [name, [0.9, 0.9, 0.9]]),
);

type Given = (index: number, name: string) => string | null;

const papers = (count: number, a: Given, b: Given, truth?: Given): Paper[] =>
  Array.from({ length: count }, (_, index) => {
    const from = (given: Given): Document =>
      paper(
        Object.fromEntries(
          every.flatMap((name) => {
            const value = given(index, name);
            return value === null ? [] : [[name, code(value)]];
          }),
        ),
      );
    return {
      entry: {
        id: `generated-${String(index)}`,
        source: index % 3 === 0 ? "fatura" : "generated",
        truth: from(truth ?? ((_at, name) => `${name} ${String(index)}`)),
      } as unknown as KeyEntry,
      a: { document: from(a), figures },
      b: { document: from(b), figures },
      doubtful: new Set(),
      group: `group ${String(index % 6)}`,
    };
  });

const right: Given = (index, name) => `${name} ${String(index)}`;

describe("the choice among six candidates", () => {
  it("takes the first that is allowed and no later one without a lead", () => {
    const choice = chosenFrom(
      papers(60, right, right),
      judging(() => []),
    );
    expect(choice.chosen).toBe("M1, agreement");
    expect(choice.how).toBe("allowed");
    expect(choice.tried.map(({ allowed }) => allowed)).toEqual(
      new Array(6).fill(true),
    );
    expect(choice.tried[0]?.all).toMatchObject({
      printed: 420,
      right: 420,
      faults: 0,
    });
    expect(choice.tried[1]?.lead).toEqual({ lead: 0, lower: 0, upper: 0 });
  });

  it("accepts nothing it cannot be sure of, and says the aim is missed", () => {
    const wrongAlike: Given = (index, name) =>
      name === "number" || name === "supplierName"
        ? `the form's ${name}`
        : right(index, name);
    const choice = chosenFrom(
      papers(60, wrongAlike, wrongAlike),
      judging(() => []),
    );
    expect(choice.how).toBe("the aim is missed");
    expect(choice.chosen).toBe("M1, three lines");
    expect(choice.tried[0]?.all.faultAmongAccepted).toBeNull();
  });

  it("judges a paper by what was made without its group", () => {
    const known = papers(60, right, right);
    const judge = judging(() => []);
    const first = known[0] as Paper;
    const made = madeFrom(
      known.filter(({ group }) => group !== first.group),
      { merge: "M1", trust: "agreement" },
      judge,
    );
    expect(made.calibrator.passing).toBeCloseTo((350 + 1) / (350 + 2), 10);
    expect(countsOf(first, made, judge)).toMatchObject({ right: 7, faults: 0 });
  });
});

describe("the table of the second merge", () => {
  const judge = judging(() => []);
  const wrong: Given = (index, name) => `${name} misread ${String(index)}`;

  it("takes the reader that is more often right, or asks", () => {
    const known = papers(
      30,
      (index, name) =>
        texts.includes(name)
          ? wrong(index, name)
          : name === "number"
            ? right(index, name)
            : null,
      (index, name) =>
        texts.includes(name) || name === "series"
          ? right(index, name)
          : name === "number"
            ? wrong(index, name)
            : wrong(index, name),
    );
    const cells = casesOf(known, judge);
    const cell = (name: string) => cells.find((one) => one.cell === name);
    expect(cell("text, differ")).toEqual({
      cell: "text, differ",
      cases: 120,
      rightA: 0,
      rightB: 120,
    });
    expect(cell("code, differ")).toMatchObject({ cases: 30, rightA: 30 });
    expect(cell("code, only B")).toMatchObject({ cases: 60, rightB: 30 });
    expect(tableFrom(cells)).toEqual({
      "text, differ": "B",
      "code, differ": "A",
      "code, only B": "B",
    });
  });

  it("asks where neither is right half the time, and leaves few cases be", () => {
    const cells = [
      { cell: "sum, only B", cases: 20, rightA: 0, rightB: 9 },
      { cell: "sum, differ", cases: 19, rightA: 0, rightB: 19 },
      { cell: "date, only A", cases: 40, rightA: 20, rightB: 0 },
    ];
    expect(tableFrom(cells)).toEqual({
      "sum, only B": "ask",
      "date, only A": "A",
    });
  });
});

describe("the parts a check hangs on", () => {
  it("keep every paper that shares a party in one group", () => {
    const own = (id: string, supplier: string, buyer: string) =>
      ({ id, source: "generated", supplier, buyer }) as KeyEntry;
    const found = groupsOf([
      own("one", "s1", "b1"),
      own("two", "s2", "b1"),
      own("three", "s2", "b2"),
      own("four", "s3", "b3"),
      { id: "fatura-07-001", source: "fatura" } as KeyEntry,
      { id: "fatura-07-002", source: "fatura" } as KeyEntry,
    ]);
    expect(found.get("one")).toBe("ours 1, 3 papers");
    expect(found.get("three")).toBe(found.get("one"));
    expect(found.get("four")).toBe("ours 2, 1 papers");
    expect(found.get("fatura-07-001")).toBe(found.get("fatura-07-002"));
  });

  it("shuffle verdicts within a paper and between papers", () => {
    const known = papers(40, right, right, (index, name) =>
      name === "number" && index < 20 ? "another" : right(index, name),
    );
    const judge = judging(() => []);
    const wrongIn = (how: Shuffle): number[] => {
      const drawn = shuffledJudge(known, judge, how);
      return known.map(
        (one) => knownIn(drawn(one, {})).filter((value) => !value.right).length,
      );
    };
    expect(wrongIn("within a paper")).toEqual(
      known.map((_, index) => (index < 20 ? 1 : 0)),
    );
    const between = wrongIn("between papers");
    expect(between.reduce((sum, one) => sum + one, 0)).toBe(20);
    expect(between.slice(20).some((one) => one > 0)).toBe(true);
  });
});
