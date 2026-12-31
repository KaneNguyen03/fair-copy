import {
  type Paper,
  type Reason,
  reconcile,
  type Records,
} from "@fair-copy/core/reconcile";
import { describe, expect, it } from "vitest";
import {
  afterTheAnswers,
  type Case,
  caseTally,
  figure,
  gateFrom,
  gateLines,
  missedGates,
  type Outcome,
  tally,
  unread,
} from "./reconciliation.ts";

const reason = (
  rule: Reason["rule"],
  level: Reason["level"],
  state: Reason["state"] = "told",
  more: Partial<Reason> = {},
): Reason => ({
  rule,
  level,
  state,
  paper: "",
  record: "",
  id: null,
  waitsFor: [],
  unchecked: [],
  oneReadingFits: false,
  ...more,
});

const levels = {
  hold: "on hold",
  look: "needs review",
  note: "auto-accepted",
} as const;

const outcome = (
  id: string,
  of: Partial<Case>,
  reasons: Reason[],
  supplier = "one",
): Outcome => ({
  id,
  round: "1",
  supplier,
  language: "en",
  layout: "English letterheads",
  doubtful: false,
  of: {
    id,
    po: "open",
    amount: "exact",
    bank: "same",
    duplicate: "none",
    decision: "auto-accepted",
    reasons: [],
    ...of,
  },
  found: { decision: levels[reasons[0]?.level ?? "note"], reasons },
});

const copy: Partial<Case> = {
  duplicate: "number",
  decision: "on hold",
  reasons: ["duplicate"],
};

describe("a case that must not go through", () => {
  const cases = [
    outcome("a", copy, [reason("duplicate", "hold")]),
    outcome("b", copy, [reason("duplicate", "hold", "in doubt")]),
    outcome("c", copy, [reason("bank account", "hold")]),
    outcome("d", copy, [
      reason("supplier", "look", "not told", { unchecked: ["duplicate"] }),
    ]),
    outcome("e", copy, [reason("amount", "look")]),
    outcome("f", copy, []),
    outcome("g", {}, [reason("duplicate", "hold")]),
  ];

  it("is held by its own rule, held for something else, a look or a match", () => {
    const found = caseTally(cases, "duplicate", "made");
    expect(found.caught).toMatchObject({ right: 2, of: 6 });
    expect(found).toMatchObject({
      inDoubt: 1,
      heldByAnother: 1,
      looked: 2,
      matched: 1,
      silent: 2,
    });
  });

  it("misses each line of the gate by name", () => {
    const wide = { target: 1, floor: 0 };
    const at = (one: Outcome[]) => tally(one, "made");
    const [a, , c, , , f] = cases as [
      Outcome,
      Outcome,
      Outcome,
      Outcome,
      Outcome,
      Outcome,
    ];
    expect(missedGates(at([a]), at([a]), wide)).toEqual([]);
    expect(missedGates(at([f]), at([a]), wide)).toEqual([
      "threshold 5, a case that ends in a match",
      "threshold 5, a match that is none",
    ]);
    expect(missedGates(at([c]), at([a]), wide)).toEqual([
      "threshold 5, a rule that did not run and is not named",
    ]);
    expect(missedGates(at([a]), at([c]), wide)).toEqual([
      "threshold 5, a case not held by its own rule after the answers",
    ]);
    const stranger = outcome(
      "i",
      { decision: "on hold", reasons: ["supplier"] },
      [],
    );
    for (const [atOnce, after] of [
      [stranger, a],
      [a, stranger],
    ] as const) {
      expect(missedGates(at([atOnce]), at([after]), wide)).toEqual([
        "threshold 5, a match that is none",
      ]);
    }
    const falsely = outcome("h", {}, [
      reason("bank account", "hold", "in doubt", { waitsFor: ["bankAccount"] }),
    ]);
    const narrow = { target: 0.3, floor: 0.2 };
    expect(missedGates(at([falsely]), at([a]), narrow)).toEqual([
      "threshold 5, false holds",
      "threshold 5, decided without a question",
    ]);
    expect(
      gateLines(at([falsely]), at([c]), narrow).map(({ figure }) => figure),
    ).toEqual(["0 of 0", "0 of 0", "1 of 1", "0 of 2", "100.0%", "0.0%"]);
  });
});

describe("a figure over rounds", () => {
  const rounds = (id: string, right: boolean, supplier: string): Outcome[] =>
    Array.from({ length: 4 }, () =>
      outcome(id, {}, right ? [] : [reason("amount", "look")], supplier),
    );
  const isMatch = ({ found }: Outcome): boolean =>
    found.decision === "auto-accepted";

  it("counts a paper once in its interval, however many rounds it has", () => {
    const alike = [...rounds("a", true, "one"), ...rounds("b", true, "two")];
    const found = figure(alike, isMatch, "made");
    expect(found).toMatchObject({ right: 8, of: 8, papers: 2, suppliers: 2 });
    expect(found.byPaper?.lower).toBeCloseTo(0.342, 3);
  });

  it("says nothing of nothing", () => {
    expect(figure([], isMatch, "made")).toMatchObject({
      share: null,
      byPaper: null,
    });
  });

  it("rounds the target up and the floor down", () => {
    const some = tally(
      Array.from({ length: 40 }, (_, at) =>
        outcome(
          `p${String(at)}`,
          {},
          at % 3 === 0
            ? [
                reason("bank account", "hold", "in doubt", {
                  waitsFor: ["bankAccount"],
                }),
              ]
            : [],
        ),
      ),
      "made",
    );
    const { target, floor } = gateFrom(some);
    const [upper, lower] = [
      some.falseHolds.byPaper?.upper ?? 0,
      some.withoutAQuestion.byPaper?.lower ?? 0,
    ];
    expect(target).toBeGreaterThanOrEqual(upper);
    expect(target - upper).toBeLessThan(0.01);
    expect(floor).toBeLessThanOrEqual(lower);
    expect(lower - floor).toBeLessThan(0.01);
  });
});

describe("the clerks", () => {
  const records: Records = {
    suppliers: [{ id: 1, name: "Alder", taxId: "1", bankAccount: "GB11" }],
    orders: [
      {
        id: 1,
        supplier: 1,
        number: "P1",
        status: "open",
        currency: "GBP",
        total: 500,
        lines: [{ ordered: 1000, received: 1000 }],
      },
    ],
    invoices: [
      {
        id: 1,
        supplier: 1,
        number: "N7",
        issued: "2026-01-01",
        currency: "GBP",
        total: 9,
      },
    ],
  };
  const is = <T>(value: T) => ({ state: "accepted" as const, value });
  const asks = <T>(a: T | null, b: T | null) => ({
    state: "question" as const,
    a,
    b,
  });
  const truth: Paper = {
    supplierTaxId: is("1"),
    supplierName: is("alder"),
    bankAccount: is("GB11"),
    number: is("N7"),
    issueDate: is("2026-06-01"),
    total: is({ minor: 500, currency: "GBP" }),
    poNumber: is("P1"),
    quantities: [is(1000)],
  };
  const after = (
    paper: Partial<Paper>,
    clerk: "answers rightly" | "follows A",
  ) => afterTheAnswers({ ...truth, ...paper }, records, truth, clerk);

  it("who answers rightly turns every question into the true decision", () => {
    const { decision, asked } = after(
      { number: asks("N1", "N2"), quantities: [asks(2000, null)] },
      "answers rightly",
    );
    expect(decision).toBe("on hold");
    expect(asked).toEqual([
      { input: "number", questions: 1, neitherRight: 1 },
      { input: "quantities", questions: 1, neitherRight: 1 },
    ]);
  });

  it("is asked again for what comes up once the supplier is told", () => {
    const paper = {
      supplierTaxId: asks("2", null),
      supplierName: asks("x", null),
      number: asks("N1", "N7"),
    };
    expect(
      after(paper, "answers rightly").asked.map(({ input }) => input),
    ).toEqual(["supplierTaxId", "supplierName", "number"]);
  });

  it("who can only choose lets a copy through where neither reading is right", () => {
    const wrong = { number: asks("N1", "N2") };
    expect(after(wrong, "follows A").decision).toBe("auto-accepted");
    expect(after({ number: asks("N1", "N7") }, "follows A").decision).toBe(
      "on hold",
    );
  });

  it("find nothing on a paper nobody could read", () => {
    const { decision, reasons } = reconcile(unread, records);
    expect(decision).toBe("needs review");
    expect(reasons[0]?.unchecked).toContain("bank account");
  });
});
