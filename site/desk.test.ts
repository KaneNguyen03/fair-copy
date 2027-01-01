import { describe, expect, it } from "vitest";
import { addressIn, paperAt, queueAt } from "./src/desk/address.ts";
import {
  answered as afterAnAnswer,
  cleared,
  elsewhere,
  undone,
} from "./src/desk/clearing.ts";
import { type Answers, settle } from "./src/desk/clerk.ts";
import { drawn } from "./src/desk/data.ts";
import { fieldAt, hasValue, rowIn } from "./src/desk/fields.ts";
import { headlineOf, titleOf } from "./src/desk/headline.ts";
import { itemsOf, nextAfter, takenBackTo } from "./src/desk/items.ts";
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
    expect(takeFrom(shelf, version, papers)).toEqual({});
  });

  it("are none of ours when they are old, cut off or something else", () => {
    for (const one of [
      "",
      text(good).slice(0, -3),
      text(good, "another"),
      "[]",
      "null",
      "7",
      `"${"x".repeat(2_000_000)}"`,
      JSON.stringify(good),
    ]) {
      expect(keptIn(one, version, papers)).toBeNull();
    }
    for (const one of [
      null,
      text(null),
      text([good]),
      text({ [id]: [] }),
      text({ [id]: "b" }),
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
        number: { typed: 9 },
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
    for (const typed of ["banana", "9".repeat(5000)]) {
      const disputed = { [id]: { total: { typed } } };
      const kept = keptIn(text(disputed), version, papers);
      expect(kept).toEqual(disputed);
      const row = rowsOn(deskOf(drawn), drawn.records, kept ?? {}).find(
        ({ paper }) => paper.id === id,
      );
      expect(row?.settled.open).toContainEqual(
        expect.objectContaining({
          path: "total",
          why: "an answer that is not taken",
        }),
      );
    }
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
        const rows = rowsOn(deskOf(drawn), drawn.records, kept ?? {});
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
    expect(takeFrom(null, version, papers)).toBeNull();
    expect(takeFrom(none, version, papers)).toBeNull();
    expect(putOn(null, version, good)).toBe(false);
    expect(putOn(none, version, good)).toBe(false);
  });

  it("are not kept when nobody would read them again", () => {
    const shelf = shelfWith(text(good));
    const tooMuch = { [id]: { total: { typed: "9".repeat(1_000_000) } } };
    expect(putOn(shelf, version, tooMuch)).toBe(false);
    expect(takeFrom(shelf, version, papers)).toEqual(good);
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

describe("cleared answers", () => {
  const mine = { [id]: { total: { from: "a" } } } as const;
  const theirs = { [long]: { total: { from: "b" } } } as const;

  it("can be undone until somebody answers, and then the page says so", () => {
    const offered = cleared(mine);
    expect(offered).toEqual({ says: "Your answers are cleared.", undo: mine });
    const over = { says: "What you cleared is gone.", undo: null };
    expect(afterAnAnswer(offered)).toEqual(over);
    expect(elsewhere(offered, theirs, {}, true)).toEqual(over);
    expect(elsewhere(offered, {}, {}, true)).toEqual(offered);
    expect(afterAnAnswer(over)).toBeNull();
    expect(afterAnAnswer(null)).toBeNull();
  });

  it("are not called back when another tab has cleared them", () => {
    expect(undone.says).toBe("Your answers are back.");
    expect(elsewhere(undone, {}, mine, true)).toBeNull();
    expect(elsewhere(undone, theirs, mine, true)).toBeNull();
  });

  it("that were never kept are not lost without a word", () => {
    const lost = { says: "Another tab's answers replaced yours.", undo: null };
    expect(elsewhere(null, theirs, mine, false)).toEqual(lost);
    expect(elsewhere(null, theirs, {}, false)).toBeNull();
    expect(elsewhere(null, theirs, mine, true)).toBeNull();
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
      next: "Six wait for one answer first.",
    });
    expect(headlineOf(answered(3)).desk).toBe(
      "Thirteen papers are on the desk.",
    );
    expect(headlineOf(answered(15)).desk).toBe("One paper is on the desk.");
  });

  it("says what waits when nothing waits for one answer", () => {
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
      "One waits for one answer first.",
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

describe("the title of the page", () => {
  const rows = rowsOn(deskOf(drawn), drawn.records, {});
  const at = (hash: string, some = rows): string =>
    titleOf(addressIn(hash, ids), some);

  it("names the paper, and marks a name or number in question", () => {
    expect(at(paperAt("generated-000372"))).toBe(
      "Penwick & Dale Printing Ltd, B15925 · Fair Copy",
    );
    expect(at(paperAt(id))).toBe(
      "CÔNG TY CỔ PHẦN VẬN TẢI THẠCH VÍ?, 00024894 · Fair Copy",
    );
    expect(new Set(ids.map((one) => at(paperAt(one)))).size).toBe(16);
  });

  it("is the queue with what is left, or says that there is no such page", () => {
    expect(at(queueAt)).toBe("Queue, 16 papers left · Fair Copy");
    expect(at(queueAt, rows.slice(0, 1))).toBe(
      "Queue, 1 paper left · Fair Copy",
    );
    expect(at(queueAt, [])).toBe("Queue, every question answered · Fair Copy");
    expect(at("#/paper/generated-0")).toBe("No such page · Fair Copy");
  });
});

describe("the next question", () => {
  const openedAt = (name: string) => {
    const opened = papers.find(({ paper }) => paper.id === name);
    if (opened === undefined) {
      throw new Error(`${name} is not on the desk`);
    }
    return opened;
  };
  const standsAt = (name: string, answers: Answers) => {
    const opened = openedAt(name);
    const settled = settle(opened, answers, drawn.records);
    return { settled, items: itemsOf(opened, answers, settled) };
  };
  const walk = (name: string, from: string) => {
    let answers: Answers = {};
    let at: string | null = from;
    const order: string[] = [];
    while (at !== null && order.length < 99) {
      const before = standsAt(name, answers);
      const cell: string =
        rowIn(at) !== null && at.split(".").length === 2
          ? (before.settled.open.find(({ path }) =>
              path.startsWith(`${String(at)}.`),
            )?.path ?? "")
          : at;
      order.push(cell);
      answers = { ...answers, [cell]: { from: "nobody" } };
      at = nextAfter([cell], before.items, standsAt(name, answers).items);
    }
    return { order, left: standsAt(name, answers).items.lines };
  };

  it("is the next cell of the line, then the next line, to the table's end", () => {
    const first = "lineItems.0.taxRate";
    const { order, left } = walk("generated-receipt-000016", first);
    expect(left).toEqual([]);
    const lines = order.map((path) => rowIn(path) ?? -1);
    expect(lines).toEqual(lines.toSorted((one, other) => one - other));
    expect(new Set(order).size).toBe(order.length);
    expect(order).toHaveLength(36);
  });

  it("goes back to the first open cell of a line only when none follows", () => {
    const name = "fatura-42-185";
    const before = standsAt(name, {}).items;
    const given = (cells: string[]): Answers =>
      Object.fromEntries(
        cells.map((cell) => [`lineItems.0.${cell}`, { from: "nobody" }]),
      );
    const next = (cells: string[], last: string) =>
      nextAfter(
        [`lineItems.0.${last}`],
        before,
        standsAt(name, given([...cells, last])).items,
      );
    expect(next([], "unitPrice")).toBe("lineItems.0.amount");
    expect(next([], "taxRate")).toBe("lineItems.0.unitPrice");
    expect(next(["unitPrice", "amount"], "taxRate")).toBe("lineItems.1");
    expect(
      nextAfter(
        ["lineItems.0"],
        before,
        standsAt(name, { "lineItems.0": { from: "nobody" } }).items,
      ),
    ).toBe("lineItems.1");
  });

  it("is the line below, and not an open one above", () => {
    const name = "generated-receipt-000016";
    const [before, after] = [
      standsAt(name, {}).items,
      standsAt(name, { "lineItems.2": { from: "nobody" } }).items,
    ];
    expect(after.lines[0]?.path).toBe("lineItems.0");
    expect(nextAfter(["lineItems.2"], before, after)).toBe("lineItems.3");
  });

  it("is the one that was taken back, in the table its cell", () => {
    const { items } = standsAt("fatura-42-185", {});
    const rates = ["lineItems.0.taxRate", "lineItems.1.taxRate"];
    expect(takenBackTo(["total"], items)).toBe("total");
    expect(takenBackTo(["lineItems.1.amount"], items)).toBe(
      "lineItems.1.amount",
    );
    expect(takenBackTo(["lineItems.1"], items)).toBe("lineItems.1");
    expect(takenBackTo(rates, items)).toBe("column.taxRate");
    expect(takenBackTo(rates, { first: [], rest: [], lines: [] })).toBe(
      rates[0],
    );
  });

  it("is the first of the list after a field, a column or the last line", () => {
    const name = "fatura-42-185";
    const { items } = standsAt(name, {});
    expect(nextAfter(["total"], items, items)).toBeNull();
    expect(
      nextAfter(
        ["lineItems.0.taxRate", "lineItems.1.taxRate"],
        items,
        standsAt(name, {
          "lineItems.0.taxRate": { from: "nobody" },
          "lineItems.1.taxRate": { from: "nobody" },
        }).items,
      ),
    ).toBeNull();
    expect(
      nextAfter(["lineItems.1"], items, { first: [], rest: [], lines: [] }),
    ).toBeNull();
  });
});

describe("the questions in their groups", () => {
  it("have the lines in the paper's order", () => {
    for (const opened of papers) {
      const settled = settle(opened, {}, drawn.records);
      const lines = itemsOf(opened, {}, settled).lines.flatMap((item) =>
        item.kind === "line" ? [item.line] : [],
      );
      expect(lines).toEqual(lines.toSorted((one, other) => one - other));
    }
  });

  it("ask about a column only where it is open on two lines or more", () => {
    const opened = papers.find(({ paper }) => paper.id === "fatura-42-185");
    if (opened === undefined) {
      throw new Error("the paper is gone");
    }
    const columns = (answers: Answers): string[] =>
      itemsOf(opened, answers, settle(opened, answers, drawn.records))
        .rest.filter(({ kind }) => kind === "column")
        .map(({ path }) => path);
    const [both, one] = [
      columns({}),
      columns({ "lineItems.0.taxRate": { from: "nobody" } }),
    ];
    expect(both).toContain("column.taxRate");
    expect(one).toEqual(both.filter((path) => path !== "column.taxRate"));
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
      "#/scorecard/more",
      "#/%",
    ]) {
      expect(addressIn(hash, ids)).toEqual({ screen: "unknown" });
    }
  });
});
