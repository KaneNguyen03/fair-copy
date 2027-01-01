import { describe, expect, it } from "vitest";
import { addressIn, paperAt, queueAt } from "./src/desk/address.ts";
import { type Answers, settle } from "./src/desk/clerk.ts";
import { drawn } from "./src/desk/data.ts";
import { fieldAt, hasValue } from "./src/desk/fields.ts";
import { headlineOf } from "./src/desk/headline.ts";
import {
  keptIn,
  putOn,
  type Shelf,
  shelfKey,
  takeFrom,
  withAnswers,
} from "./src/desk/kept.ts";
import { spelled } from "./src/desk/labels.ts";
import { deskOf, rowsOn } from "./src/desk/queue.ts";

const papers = deskOf(drawn).map(({ opened }) => opened);
const ids = papers.map(({ paper }) => paper.id);
const { version } = drawn;
const id = "generated-vn1-000095";
const long = "generated-long-000026";

const shelfWith = (
  text: string | null,
): Shelf & { text: () => string | null } => {
  let held = text;
  return {
    getItem: (key) => (key === shelfKey ? held : null),
    setItem: (_, value) => {
      held = value;
    },
    removeItem: () => {
      held = null;
    },
    text: () => held,
  };
};
const broken = (): never => {
  throw new Error("no storage here");
};

describe("the answers in the browser's storage", () => {
  const good = {
    [id]: {
      supplierName: { from: "b" },
      supplierAddress: { typed: "S\u1ed1 214" },
      "lineItems.0.taxRate": { from: "nobody" },
      "lineItems.2": { from: "nobody" },
    },
  } as const;
  const text = (answers: unknown, of = version): string =>
    JSON.stringify({ version: of, answers });

  it("come back as they were put there", () => {
    const shelf = shelfWith(null);
    expect(putOn(shelf, version, good)).toBe(true);
    expect(takeFrom(shelf, version, papers)).toEqual(good);
    expect(putOn(shelf, version, {})).toBe(true);
    expect(shelf.text()).toBeNull();
  });

  it("are dropped whole when they are old, cut off or something else", () => {
    for (const one of [
      null,
      "",
      text(good).slice(0, -3),
      text(good, "another"),
      "[]",
      "null",
      "7",
      text(null),
      text([good]),
      text({ [id]: [] }),
      text({ [id]: "b" }),
      `"${"x".repeat(2_000_000)}"`,
      JSON.stringify(good),
    ]) {
      expect(keptIn(one, version, papers)).toEqual({});
    }
  });

  it("lose what does not fit and keep the rest", () => {
    const madeUp = {
      ...good,
      "cord-none": { total: { from: "a" } },
      toString: { total: { from: "a" } },
      [id]: {
        ...good[id],
        nowhere: { from: "a" },
        nope: { typed: "1" },
        "lineItems.99.amount": { typed: "1" },
        total: { from: "c" },
        number: { typed: "9".repeat(5000) },
        buyerName: null,
        poNumber: { from: "a" },
        currency: [],
        "lineItems.1": { from: "b" },
        "lineItems.99": { from: "nobody" },
        "lineItems.99.quantity": { from: "nobody" },
        "__proto__.total": { from: "nobody" },
        constructor: { from: "nobody" },
      },
    };
    expect(keptIn(text(madeUp), version, papers)).toEqual(good);
    const poisoned = `{"version":"${version}","answers":{"__proto__":{"total":{"from":"a"}},"${id}":{"__proto__":{"from":"nobody"},"supplierName":{"from":"b"}}}}`;
    expect(keptIn(poisoned, version, papers)).toEqual({
      [id]: { supplierName: { from: "b" } },
    });
  });

  it("keep a typed text that core refuses, so that a dispute stands", () => {
    const disputed = { [id]: { total: { typed: "banana" } } };
    const kept = keptIn(text(disputed), version, papers);
    expect(kept).toEqual(disputed);
    const row = rowsOn(deskOf(drawn), drawn.records, kept).find(
      ({ paper }) => paper.id === id,
    );
    expect(row?.settled.open).toContainEqual(
      expect.objectContaining({
        path: "total",
        why: "an answer that is not taken",
      }),
    );
  });

  it("never break the queue, whatever stands there", () => {
    const parts = [null, 1, "", "a", [], {}, { from: "a" }, { typed: "1" }];
    const paths = ["total", "lineItems.0", "lineItems.0.quantity", "x", "0"];
    for (const part of parts) {
      for (const path of paths) {
        const kept = keptIn(
          text(Object.fromEntries(ids.map((one) => [one, { [path]: part }]))),
          version,
          papers,
        );
        const rows = rowsOn(deskOf(drawn), drawn.records, kept);
        expect(rows).toHaveLength(16);
        expect(
          rows.every(
            ({ settled }) =>
              settled.problems.size === 0 ||
              JSON.stringify(part).includes("typed"),
          ),
        ).toBe(true);
      }
    }
  });

  it("are not needed: the page goes on without a storage", () => {
    const none: Shelf = {
      getItem: broken,
      setItem: broken,
      removeItem: broken,
    };
    expect(takeFrom(null, version, papers)).toEqual({});
    expect(takeFrom(none, version, papers)).toEqual({});
    expect(putOn(null, version, good)).toBe(false);
    expect(putOn(none, version, good)).toBe(false);
  });

  it("are given, changed and taken back one at a time", () => {
    const one = withAnswers({}, id, { total: { from: "a" } });
    const two = withAnswers(one, long, { bankAccount: { from: "a" } });
    const changed = withAnswers(two, id, { total: { from: "b" } });
    expect(changed).toEqual({
      [id]: { total: { from: "b" } },
      [long]: { bankAccount: { from: "a" } },
    });
    expect(withAnswers(changed, id, { total: null })).toEqual({
      [long]: { bankAccount: { from: "a" } },
    });
  });
});

describe("the headline", () => {
  const desk = deskOf(drawn);
  const answered = (most: number, hold = 0): ReturnType<typeof rowsOn> => {
    let kept = {};
    for (const { opened } of desk.slice(hold, hold + most)) {
      for (;;) {
        const { open } = settle(
          opened,
          (kept as Record<string, Answers>)[opened.paper.id] ?? {},
          drawn.records,
        );
        if (open.length === 0) {
          break;
        }
        kept = withAnswers(
          kept,
          opened.paper.id,
          Object.fromEntries(
            open.map(({ path, b }) => [
              path,
              { from: hasValue(b) ? "b" : "nobody" } as const,
            ]),
          ),
        );
      }
    }
    return rowsOn(desk, drawn.records, kept);
  };

  it("counts what is still to be done", () => {
    expect(headlineOf(answered(0))).toEqual({
      desk: "Sixteen papers are on the desk.",
      next: "Six wait for a single answer.",
    });
    expect(headlineOf(answered(3)).desk).toBe(
      "Thirteen papers are on the desk.",
    );
    expect(headlineOf(answered(15)).desk).toBe("One paper is on the desk.");
  });

  it("says what waits when nothing waits for a single answer", () => {
    const rows = answered(0);
    const waiting = (count: (waits: number) => boolean) =>
      rows.filter(
        ({ paper, settled }) =>
          paper.hasRecords && count(settled.waitsFor.length),
      );
    expect(headlineOf(waiting((waits) => waits > 1)).next).toBe(
      "Two wait for your answers.",
    );
    expect(headlineOf(waiting((waits) => waits === 0)).next).toBe(
      "No decision waits for an answer.",
    );
    expect(headlineOf(waiting((waits) => waits === 1).slice(0, 1)).next).toBe(
      "One waits for a single answer.",
    );
  });

  it("tells the end as it is", () => {
    const rows = answered(16);
    const done = rows.filter(({ settled: { standing } }) =>
      ["matches", "settled"].includes(standing),
    );
    expect(done.length).toBeGreaterThan(0);
    expect(done.length).toBeLessThan(16);
    const { desk: first, next } = headlineOf(rows);
    expect(first).toBe("Every question is answered.");
    expect(next.toLowerCase()).toBe(
      `${spelled(done.length)} released or settled. ${spelled(16 - done.length)} stay for a closer look.`,
    );
    expect(headlineOf(done).next.toLowerCase()).toBe(
      `${spelled(done.length)} released or settled.`,
    );
  });
});

describe("a path that is none", () => {
  it("names no field", () => {
    const [opened] = papers;
    for (const path of ["column.taxRate", "toString", "lineItems.99.amount"]) {
      expect(fieldAt(opened?.merged.document ?? null, path)).toBeNull();
    }
  });
});

describe("the addresses", () => {
  it("lead back to what made them", () => {
    expect(addressIn(queueAt, ids)).toEqual({ screen: "queue" });
    for (const one of ids) {
      for (const path of [null, "total", "lineItems.3", "lineItems.3.amount"]) {
        for (const isPageOpen of [false, true]) {
          expect(addressIn(paperAt(one, path, isPageOpen), ids)).toEqual({
            screen: "paper",
            id: one,
            path,
            isPageOpen,
          });
        }
      }
    }
  });

  it("are the queue when they say nothing", () => {
    for (const hash of ["", "#", "#/", "/"]) {
      expect(addressIn(hash, ids)).toEqual({ screen: "queue" });
    }
  });

  it("are unknown when nobody here made them", () => {
    for (const hash of [
      "#/paper",
      "#/paper/",
      "#/paper/generated-0",
      "#/paper/cord-valid-0000",
      `#/paper/${id}/total/more`,
      `#/paper/${id}/lineItems.x`,
      `#/paper/${id}/%3Cimg%3E`,
      "#/queue",
      "#main",
      "#/scorecard",
      "#/%",
    ]) {
      expect(addressIn(hash, ids)).toEqual({ screen: "unknown" });
    }
  });
});
