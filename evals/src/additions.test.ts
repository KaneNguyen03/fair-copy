import type { Document } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import fixture from "../fixtures/additions.json" with { type: "json" };
import { type Addition, corrected, type Correction } from "./additions.ts";
import { straight } from "./bends.ts";
import { type Reading, type Scored, scoreDocument } from "./document.ts";
import { fieldNames } from "./fields.ts";
import { faultAmongAccepted } from "./summary.ts";

type Count = number | "?" | null;
type Line = [Count, number | null, number | null];
type Case = {
  id: string;
  why: string;
  key: Line[];
  additions: [number, ...Line][];
  given: Line[];
  unsure?: number[];
  expect: {
    told: number;
    leaves: number;
    leftOver: number;
    linesMadeUp: [number, number];
    linesGiven: [number, number];
    faults: [number, number];
    acceptedValues: [number, number];
    whole: [boolean, boolean];
    elsewhere: number;
    stays?: string[];
  };
};

const cases = fixture.cases as unknown as Case[];
const currency = "IDR";

const read = (value: unknown) => ({
  status: "read",
  text: "withheld",
  value,
  at: [],
});
const cellsOf = ([count, unitPrice, amount]: Line, none: object) => ({
  quantity:
    count === null
      ? none
      : read(count === "?" ? null : { milli: count * 1000 }),
  unitPrice:
    unitPrice === null
      ? none
      : read({ micro: unitPrice * 1_000_000, currency }),
  amount: amount === null ? none : read({ minor: amount * 100, currency }),
});
const absent = { status: "absent" };
const unasked = { status: "not-looked-for" };

const receipt = (lines: readonly Line[]): Document =>
  ({
    schemaVersion: 1,
    id: "cord-made-up",
    source: "cord",
    kind: "receipt",
    locale: "id-ID",
    country: "ID",
    currency,
    pageCount: 1,
    fields: Object.fromEntries(
      fieldNames.map((name) => [
        name,
        name === "total" ? read({ minor: 100, currency }) : unasked,
      ]),
    ),
    lineItems: {
      status: "read",
      rows: lines.map((line) => ({
        description: unasked,
        discount: absent,
        taxRate: unasked,
        ...cellsOf(line, absent),
        at: [],
      })),
      at: [],
    },
  }) as unknown as Document;

const readingOf = (
  lines: readonly Line[],
  unsure: readonly number[],
): Reading => ({
  document: receipt(lines),
  confidence: {
    total: 0.9,
    ...Object.fromEntries(
      lines.flatMap((_, line) =>
        ["quantity", "unitPrice", "amount"].map((cell) => [
          `lineItems.${String(line)}.${cell}`,
          unsure.includes(line) ? 0.1 : 0.9,
        ]),
      ),
    ),
  },
  flagged: [],
});

const additionsOf = (one: Case): Addition[] =>
  one.additions.map(([under, ...line]) => ({
    under,
    cells: Object.fromEntries(
      Object.entries(cellsOf(line, absent)).filter(
        ([, cell]) => cell !== absent,
      ),
    ) as Addition["cells"],
  }));

const both = (one: Case): { before: Scored; after: Correction } => {
  const truth = receipt(one.key);
  const reading = readingOf(one.given, one.unsure ?? []);
  const before = scoreDocument(
    truth,
    reading,
    new Set(),
    fixture.threshold,
    straight,
  );
  return {
    before,
    after: corrected(truth, reading, before, additionsOf(one)),
  };
};

const figuresOf = (one: Case): Omit<Case["expect"], "stays"> => {
  const { before, after } = both(one);
  const pair = <T>(of: (scored: Scored) => T): [T, T] => [
    of(before),
    of(after.scored),
  ];
  return {
    told: after.told.length,
    leaves: after.leaves.length,
    leftOver: after.leftOver.length,
    linesMadeUp: pair(({ rows }) => rows.invented),
    linesGiven: pair(({ rows }) => rows.predicted),
    faults: pair((scored) => faultAmongAccepted({ scored }, straight).right),
    acceptedValues: pair(
      (scored) => faultAmongAccepted({ scored }, straight).of,
    ),
    whole: pair(({ whole }) => whole),
    elsewhere: after.elsewhere,
  };
};

describe("a receipt's additions, worked out by hand", () => {
  it.each(cases.map((one) => [one.id, one.why, one] as const))(
    "%s: %s",
    (_, __, one) => {
      const { stays, ...expected } = one.expect;
      expect(figuresOf(one)).toEqual(expected);
      if (stays !== undefined) {
        const left = both(one).after.scored.stray.map(({ path }) => path);
        expect(left.sort()).toEqual([...stays].sort());
      }
    },
  );
});
