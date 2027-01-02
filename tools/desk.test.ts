import {
  type CurrencyCode,
  frozen,
  homeLocale,
  parseAmount,
  parseQuantity,
  sameValue,
} from "@fair-copy/core";
import {
  paperFrom,
  paperOf,
  type Reason,
  reconcile,
  type Records,
  ruleNames,
  states,
} from "@fair-copy/core/reconcile";
import { build } from "vite";
import { describe, expect, it } from "vitest";
import { straight } from "../evals/src/bends.ts";
import type { Paper } from "../evals/src/choice.ts";
import { afterTheAnswers } from "../evals/src/reconciliation.ts";
import { scoreRows } from "../evals/src/rows.ts";
import {
  type Answer,
  type Answers,
  askedAgain,
  columnsInDoubt,
  lineFromB,
  open,
  type Opened,
  type Question,
  settle,
  type Settled,
  withoutColumn,
} from "../site/src/desk/clerk.ts";
import {
  fieldAt,
  hasValue,
  nameIn,
  pathsOf,
  rowIn,
  rowsOf,
  withFields,
  withoutRows,
} from "../site/src/desk/fields.ts";
import type { DeskPaper, Drawn, Placed } from "../site/src/desk/papers.ts";
import {
  fieldLabel,
  meaningOf,
  phraseOf,
  readerShown,
  reasonPhrases,
  shownOn,
} from "../site/src/desk/labels.ts";
import { shownFor } from "../site/src/desk/places.ts";
import { countsOf, deskOf, rowsOn } from "../site/src/desk/queue.ts";
import { readable, sentenceOf } from "../site/src/desk/words.ts";
import {
  deskPapers,
  draw,
  drawn,
  drawnPath,
  drawnText,
  isOurs,
  kinds,
  members,
  misplacedByB,
  placedPath,
  report,
  rightInQuestion,
  shares,
} from "./desk.ts";
import { papersOf, told } from "./merge.ts";
import { casesOf, recordsOf, roundsOf } from "./reconcile.ts";

type Files = {
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, encoding: "utf8") => string;
};
const filesWithoutNodeTypes = "node:fs";
const { readdirSync, readFileSync }: Files = await import(
  filesWithoutNodeTypes
);
type Commands = {
  execFileSync: (
    name: string,
    given: string[],
    how: { input: string },
  ) => object;
};
const commandsWithoutNodeTypes = "node:child_process";
const { execFileSync }: Commands = await import(commandsWithoutNodeTypes);
const text = (path: string): string => readFileSync(path, "utf8");

const once = <T>(make: () => T): (() => T) => {
  let made: { value: T } | undefined;
  return () => (made ??= { value: make() }).value;
};

const papers = papersOf("calibration");
const desks = deskPapers(papers);
const kept = JSON.parse(text(drawnPath)) as Drawn;
const placed = JSON.parse(text(placedPath)) as Placed[];
const onDesk = (id: string): DeskPaper => {
  const paper = kept.papers.find((one) => one.id === id);
  if (paper === undefined) {
    throw new Error(`${id} is not on the desk`);
  }
  return paper;
};
const opened = (paper: DeskPaper): Opened => {
  const one = open(paper);
  if (one === null) {
    throw new Error(`${paper.id} has no reading`);
  }
  return one;
};

describe("the papers of the queue", () => {
  it("are as many of each kind as the rule gives", () => {
    expect(Object.fromEntries(shares(members()))).toEqual({
      cord: 8,
      fatura: 4,
      invoice: 5,
      long: 1,
      vn1: 4,
      receipt: 1,
      order: 1,
    });
  });

  it("are all calibration's, each once", () => {
    const chosen = draw(members());
    expect(new Set(chosen.map(({ id }) => id)).size).toBe(24);
    expect(new Set(chosen.map(({ split }) => split))).toEqual(
      new Set(["calibration"]),
    );
  });

  it("stand in the committed file as the draw makes them", () => {
    expect(text(drawnPath)).toBe(drawnText(drawn()));
  });

  it("carry the line of each source with its authors, its licence and what was changed", () => {
    expect(kept.attribution.fatura).toMatch(
      /^FATURA by Mahmoud Limam.+CC BY 4\.0, https:.+converted.+scaled down or cut out\.$/u,
    );
    expect(kept.attribution.cord).toMatch(
      /^CORD v2 by Seunghyun Park et al\..+CC BY 4\.0, https:.+converted/u,
    );
  });

  it("have their places in the same order", () => {
    expect(placed.map(({ id }) => id)).toEqual(kept.papers.map(({ id }) => id));
  });
});

const squeezed = (line: string): string =>
  line.replace(/\s+/gu, " ").replace(/-{2,}/gu, "-").trim();

it("docs/screens.md holds every line of the report", () => {
  const page = text("docs/screens.md").split("\n").map(squeezed);
  expect(
    report()
      .map(squeezed)
      .filter((line) => !page.includes(line)),
  ).toEqual([]);
});

describe("nothing of a CORD receipt is in what the site is built from", () => {
  const strings = (value: unknown): string[] =>
    typeof value === "string"
      ? [value]
      : typeof value === "object" && value !== null
        ? Object.values(value).flatMap(strings)
        : [];
  const receipts = papers.filter(({ entry }) => entry.source === "cord");
  const ofOthers = new Set(
    papers
      .filter(({ entry }) => entry.source !== "cord")
      .flatMap(({ a, b }) => strings([a.document, b.document])),
  );
  const wordsOfCore = ["document.schema.json", "reference.json"]
    .map((name) => text(`core/src/${name}`))
    .join("");
  const onlyTheirs = [
    ...new Set(
      receipts.flatMap(({ entry, a, b }) => [
        entry.id,
        ...strings([a.document, b.document, entry.truth]),
      ]),
    ),
  ].filter(
    (one) => !ofOthers.has(one) && !wordsOfCore.includes(JSON.stringify(one)),
  );
  const findingsIn = (built: string): string[] =>
    [/cord-(train|valid|test)/u, /currency\W{1,4}IDR/u]
      .filter((one) => one.test(built))
      .map(String)
      .concat(onlyTheirs.filter((one) => built.includes(JSON.stringify(one))));

  it("knows what is theirs", () => {
    expect(receipts).toHaveLength(100);
    expect(onlyTheirs.length).toBeGreaterThan(100);
    const [receipt] = receipts;
    expect(findingsIn(JSON.stringify(receipt?.a.document))).not.toEqual([]);
  });

  it("only three counts of them and their authors' line stand in the data", () => {
    expect(Object.keys(kept)).toEqual([
      "version",
      "closed",
      "records",
      "attribution",
      "papers",
    ]);
    expect(Object.values(kept.closed).every(Number.isInteger)).toBe(true);
    expect(new Set(kept.papers.map(({ source }) => source))).toEqual(
      new Set(["generated", "fatura"]),
    );
    expect(findingsIn(text(drawnPath))).toEqual([]);
    expect(findingsIn(text(placedPath))).toEqual([]);
  });

  it("no picture is there but of a paper that can be opened", () => {
    expect(readdirSync("site/public/papers").toSorted()).toEqual(
      placed
        .flatMap(({ pages, small }) => [
          ...pages.map(({ picture }) => picture),
          small,
        ])
        .toSorted(),
    );
  });

  it("the built files hold none of it, and the desk runs in a browser", async () => {
    const result = await build({
      root: "site",
      configFile: "site/vite.config.ts",
      logLevel: "silent",
      build: {
        write: false,
        rollupOptions: {
          input: ["index.html", "src/desk/data.ts", "src/desk/queue.ts"].map(
            (name) => `site/${name}`,
          ),
          preserveEntrySignatures: "strict",
        },
      },
    });
    const files = "output" in result ? result.output : [];
    const built = files
      .map((file) => (file.type === "chunk" ? file.code : String(file.source)))
      .join("\n");
    expect(built).toContain("generated-vn1-000107");
    expect(built).not.toMatch(/["'`]node:|browser-external/u);
    expect(findingsIn(built)).toEqual([]);
    expect(
      String(
        execFileSync(
          "uv",
          ["run", "python", "tools/cord_lines.py", "--stdin"],
          { input: built },
        ),
      ),
    ).toBe("no line of CORD\n");
  });
});

const truthIn = (
  { merged }: Opened,
  { entry, doubtful }: Paper,
): { hasTheSameLines: boolean; of: (path: string) => string | null } => {
  const [mine, theirs] = [rowsOf(merged.document), rowsOf(entry.truth)];
  const hasTheSameLines = mine.length === theirs.length;
  const partners = new Map(
    hasTheSameLines
      ? mine.map((_, row) => [row, row])
      : scoreRows(
          theirs as Parameters<typeof scoreRows>[0],
          mine as Parameters<typeof scoreRows>[1],
          doubtful,
          straight,
        ).truth.flatMap(({ pair }, row) =>
          pair === null ? [] : [[pair, row]],
        ),
  );
  return {
    hasTheSameLines,
    of: (path) => {
      const row = rowIn(path);
      if (row === null) {
        return path;
      }
      const partner = partners.get(row);
      return partner === undefined
        ? null
        : `lineItems.${String(partner)}.${nameIn(path)}`;
    },
  };
};

const rightAnswer = (
  { paper, pathIn }: Opened,
  path: string,
  truth: ReturnType<typeof fieldAt>,
): Answer => {
  if (!hasValue(truth)) {
    return { from: "nobody" };
  }
  const reader = (["a", "b"] as const).find((one) => {
    const field = fieldAt(paper.readings[one], pathIn(path)[one]);
    return hasValue(field) && sameValue(field.value, truth.value);
  });
  return reader === undefined ? { typed: truth.text ?? "" } : { from: reader };
};

const answeredRightly = (
  one: Opened,
  paper: Paper,
  records: Records,
  asked: (settled: Settled) => Question[] = ({ waitsFor }) => waitsFor,
): { answers: Answers; settled: Settled } => {
  const inTruth = truthIn(one, paper);
  const everyQuantity = rowsOf(one.merged.document).map(
    (_, row) => `lineItems.${String(row)}.quantity`,
  );
  const lookedAt = (paths: readonly string[]): readonly string[] =>
    !inTruth.hasTheSameLines && paths.some((path) => rowIn(path) !== null)
      ? [...new Set([...paths, ...everyQuantity])]
      : paths;
  let answers: Answers = {};
  for (;;) {
    const settled = settle(one, answers, records);
    const questions = asked(settled);
    if (questions.length === 0) {
      return { answers, settled };
    }
    if (settled.problems.size > 0) {
      throw new Error(
        `${paper.entry.id}: ${[...settled.problems.keys()].join(", ")}`,
      );
    }
    answers = {
      ...answers,
      ...Object.fromEntries(
        lookedAt(questions.map(({ path }) => path)).map((path) => {
          const there = inTruth.of(path);
          return there === null
            ? [`lineItems.${String(rowIn(path))}`, { from: "nobody" } as const]
            : [path, rightAnswer(one, path, fieldAt(paper.entry.truth, there))];
        }),
      ),
    };
  }
};

const withRecords = new Map(
  papers.flatMap((paper, at) => {
    const desk = desks[at];
    return desk?.hasRecords === true
      ? [[paper.entry.id, { paper, desk, one: opened(desk) }] as const]
      : [];
  }),
);
const cases = roundsOf.calibration.flatMap((round) => {
  const records = recordsOf(round);
  return casesOf(round).flatMap(({ id }) => {
    const found = withRecords.get(id);
    return found === undefined ? [] : [{ id, round, records, ...found }];
  });
});
const merged = (paper: Paper): Parameters<typeof reconcile>[0] => {
  const { document, confidence, evidence } = told(paper);
  if (document === null) {
    throw new Error(`${paper.entry.id} has no reading`);
  }
  return paperFrom(
    { document, places: evidence },
    paper.a.document,
    paper.b.document,
    (path) => (confidence[path] ?? 0) >= frozen.threshold,
  );
};
const settledCases = once(() =>
  cases.map(({ one, paper, records, ...rest }) => ({
    ...rest,
    one,
    paper,
    records,
    atOnce: settle(one, {}, records),
    after: answeredRightly(one, paper, records),
  })),
);

describe("the desk decides as core does", () => {
  it("accepts what the merge accepts, without the readers' own figures", () => {
    expect(
      papers.flatMap((paper, at) => {
        const { evidence, confidence } = told(paper);
        const desk = desks[at];
        const mine = desk === undefined ? null : open(desk);
        const theirs = evidence
          .map(({ path }) => path)
          .filter((path) => (confidence[path] ?? 0) >= frozen.threshold);
        return JSON.stringify([...(mine?.accepted ?? [])]) ===
          JSON.stringify(theirs)
          ? []
          : [paper.entry.id];
      }),
    ).toEqual([]);
  });

  it("over every dealt case of calibration, before any answer", () => {
    expect(settledCases()).toHaveLength(516);
    expect(
      settledCases().flatMap(({ id, round, paper, records, atOnce }) =>
        JSON.stringify(atOnce.decided) ===
        JSON.stringify(reconcile(merged(paper), records))
          ? []
          : [`${id} in ${round}`],
      ),
    ).toEqual([]);
  });

  it("and after a clerk who answers rightly", () => {
    expect(
      settledCases().flatMap(({ id, round, paper, records, after }) => {
        const { decision, reasons } = afterTheAnswers(
          merged(paper),
          records,
          paperOf(paper.entry.truth),
          "answers rightly",
        );
        return JSON.stringify(after.settled.decided) ===
          JSON.stringify({ decision, reasons })
          ? []
          : [`${id} in ${round}`];
      }),
    ).toEqual([]);
  });

  it("lets one paper pass without a person, and only against round 2", () => {
    const passing = roundsOf.calibration.flatMap((round) => {
      const records = recordsOf(round);
      return desks.flatMap((desk) =>
        ["matches", "settled"].includes(
          settle(opened(desk), {}, records).standing,
        )
          ? [`${desk.id} against ${round}`]
          : [],
      );
    });
    expect(passing).toEqual(["generated-000457 against calibration-2"]);
  });

  it("with every way to answer used", () => {
    const given = settledCases().flatMap(({ after }) =>
      Object.entries(after.answers).map(([path, answer]) =>
        "typed" in answer
          ? "typed"
          : path === `lineItems.${String(rowIn(path))}`
            ? "line dropped"
            : answer.from,
      ),
    );
    expect(new Set(given)).toEqual(
      new Set(["a", "b", "typed", "nobody", "line dropped"]),
    );
  });
});

const reasonsSeen = once((): Reason[] =>
  settledCases().flatMap(({ atOnce, after }) => [
    ...(atOnce.decided?.reasons ?? []),
    ...(after.settled.decided?.reasons ?? []),
  ]),
);

const pieces = (
  told: string,
  shown: string,
  number: RegExp,
): [string[], string][] | null => {
  const found: [string[], string][] = [];
  let [from, at] = [0, 0];
  const between = (upTo: number): boolean => {
    const same = told.slice(from, upTo);
    const is = shown.startsWith(same, at);
    at += same.length;
    return is;
  };
  for (const match of told.matchAll(number)) {
    if (!between(match.index)) {
      return null;
    }
    from = match.index + match[0].length;
    const [next = ""] = told.slice(from).split(number);
    const end = next === "" ? shown.length : shown.indexOf(next, at + 1);
    found.push([[...match], shown.slice(at, end)]);
    at = end;
  }
  return between(told.length) && at === shown.length ? found : null;
};

const readBack = (rule: Reason["rule"], [found, shown]: [string[], string]) => {
  const [whole = "", minor = "", code = ""] = found;
  if (rule === "line items") {
    const read = parseQuantity(shown, {
      locale: "en-GB",
      currency: null,
      country: "GB",
    });
    return read.kind === "ok" && read.value.milli === Number(whole);
  }
  const currency = code as CurrencyCode;
  const read = parseAmount(shown, {
    locale: homeLocale[currency],
    currency,
    country: null,
  });
  return (
    read.kind === "ok" &&
    sameValue(read.value, { minor: Number(minor), currency })
  );
};

describe("the numbers in core's reasons", () => {
  const numbersIn: Record<string, RegExp> = {
    "line items": /-?\d+/gu,
    supplier: /(?!)/gu,
    "bank account": /(?!)/gu,
  };
  const amounts = /(-?\d+) (VND|IDR|GBP|USD|EUR)\b/gu;

  it("are the only thing that changes, and each reads back as it was", () => {
    let numbers = 0;
    const wrong = reasonsSeen().flatMap((reason) => {
      const shown = readable(reason, "en-GB");
      const { rule } = reason;
      const sides = (["paper", "record"] as const).map((side) =>
        pieces(reason[side], shown[side], numbersIn[rule] ?? amounts),
      );
      numbers += sides.flatMap((side) => side ?? []).length;
      const isWhole =
        JSON.stringify({ ...shown, paper: "", record: "" }) ===
        JSON.stringify({ ...reason, paper: "", record: "" });
      return isWhole &&
        sides.every(
          (side) => side?.every((piece) => readBack(rule, piece)) === true,
        )
        ? []
        : [[reason, shown]];
    });
    expect(wrong).toEqual([]);
    expect(reasonsSeen().length).toBeGreaterThan(1000);
    expect(numbers).toBeGreaterThan(1000);
    expect(new Set(reasonsSeen().map(({ rule }) => rule)).size).toBe(8);
  });

  it("are written as the paper's own country writes them", () => {
    const reason: Reason = {
      rule: "line items",
      level: "look",
      state: "told",
      paper: "5500, 1250000",
      record: "5000 ordered, 5500 received",
      id: "order 1",
      waitsFor: [],
      unchecked: [],
      oneReadingFits: false,
    };
    expect(readable(reason, "vi-VN")).toMatchObject({
      paper: "5,5, 1.250",
      record: "5 ordered, 5,5 received",
    });
    expect(readable(reason, "en-GB")).toMatchObject({
      paper: "5.5, 1,250",
      record: "5 ordered, 5.5 received",
    });
  });

  it("read as a person writes them", () => {
    const reason: Reason = {
      rule: "duplicate",
      level: "hold",
      state: "in doubt",
      paper:
        "number A reads 12 USD-9, B reads 12; total A reads 418000 GBP, B reads 34920720 VND",
      record: "number 12 USD; total 413000 GBP; date 2026-07-09",
      id: "invoice 3",
      waitsFor: ["total"],
      unchecked: [],
      oneReadingFits: false,
    };
    expect(sentenceOf(reason, "en-GB")).toBe(
      "duplicate, in doubt. The paper: number A reads 12 USD-9, B reads 12; total A reads £4,180.00, B reads 34.920.720 ₫. The record: number 12 USD; total £4,130.00; date 2026-07-09 (invoice 3). Please check the total.",
    );
  });
});

describe("the clerk", () => {
  const { records } = kept;
  const waitingForOne = opened(onDesk("generated-vn1-000095"));
  const settledWith = (one: Opened, answers: Answers): Settled =>
    settle(one, answers, records);

  it("releases a paper only when it matches and nothing is left to ask", () => {
    const ends = kept.papers
      .filter(({ hasRecords }) => hasRecords)
      .map((desk) => {
        const found = withRecords.get(desk.id);
        if (found === undefined) {
          throw new Error(desk.id);
        }
        const { one, paper } = found;
        const standing = (asked?: (settled: Settled) => Question[]) =>
          answeredRightly(one, paper, records, asked).settled.standing;
        const { decided } = answeredRightly(one, paper, records).settled;
        return [
          decided?.decision,
          standing(),
          standing(({ open: left }) => left),
        ].join(", then ");
      });
    const times = <T>(count: number, one: T): T[] =>
      Array.from({ length: count }, () => one);
    expect(ends.toSorted()).toEqual([
      ...times(3, "auto-accepted, then needs review, then matches"),
      ...times(2, "needs review, then needs review, then needs review"),
      ...times(5, "on hold, then on hold, then on hold"),
    ]);
  });

  it("is asked first for what the decision waits for, and each answer moves it", () => {
    const before = settledWith(waitingForOne, {});
    const [first] = before.waitsFor;
    expect(before.open.slice(0, before.waitsFor.length)).toEqual(
      before.waitsFor,
    );
    const after = settledWith(waitingForOne, {
      [first?.path ?? ""]: { from: "b" },
    });
    expect(after.open).toHaveLength(before.open.length - 1);
    expect(after.waitsFor.map(({ path }) => path)).not.toContain(first?.path);
    expect(before.decided).not.toEqual(after.decided);
  });

  it("keeps a question open when what was typed is no value, and says why", () => {
    const before = settledWith(waitingForOne, {});
    const typed = (text: string) =>
      settledWith(waitingForOne, { total: { typed: text } });
    for (const text of ["", "twelve", "12,34.56,7", "9".repeat(4000)]) {
      const { problems, decided, document } = typed(text);
      expect(problems.get("total")?.kind).toBe("invalid");
      expect(decided).toEqual(before.decided);
      expect(document).toEqual(before.document);
    }
    const { problems, document } = typed(" 34.920.720 ");
    expect(problems.size).toBe(0);
    expect(fieldAt(document, "total")?.value).toEqual({
      minor: 34920720,
      currency: "VND",
    });
  });

  const end = (
    one: Opened,
    from: Records,
    answer: (question: Question) => Answer,
  ): { answers: Answers; settled: Settled } => {
    let answers: Answers = {};
    for (;;) {
      const settled = settle(one, answers, from);
      const asked = settled.open.filter(({ path }) => !(path in answers));
      if (asked.length === 0) {
        return { answers, settled };
      }
      answers = {
        ...answers,
        ...Object.fromEntries(asked.map((one) => [one.path, answer(one)])),
      };
    }
  };
  const takesB = ({ b }: Question): Answer => ({
    from: hasValue(b) ? "b" : "nobody",
  });

  it.each([
    ["generated-000338", "total", "banana", "matches", "invalid"],
    ["generated-000338", "issueDate", "31/02/2026", "matches", "invalid"],
    ["fatura-42-185", "issueDate", "03/04/2016", "settled", "ambiguous"],
  ] as const)(
    "%s: an accepted %s that is disputed with %s holds the paper",
    (id, path, typed, before, kind) => {
      const one = opened(onDesk(id));
      const { answers, settled } =
        before === "matches"
          ? end(one, records, takesB)
          : end(one, records, () => ({ from: "nobody" }));
      expect(one.accepted.has(path)).toBe(true);
      expect(settled.standing).toBe(before);
      const disputed = settle(one, { ...answers, [path]: { typed } }, records);
      expect(disputed.standing).toBe("needs review");
      expect(disputed.problems.get(path)?.kind).toBe(kind);
      expect(disputed.open).toMatchObject([
        { path, why: "an answer that is not taken" },
      ]);
      expect(disputed.decided).toEqual(settled.decided);
      expect(disputed.document).toEqual(settled.document);
      expect(settle(one, answers, records)).toEqual(settled);
      const typedRight = settle(
        one,
        { ...answers, [path]: { from: "a" } },
        records,
      );
      expect(typedRight.open).toEqual([]);
      expect(typedRight.standing).toBe(before);
    },
  );

  it("asks about a disputed value once, behind what the decision waits for", () => {
    const one = opened(onDesk("generated-000372"));
    const before = settledWith(one, {});
    const accepted = "total";
    const [waiting] = before.waitsFor;
    const [other] = before.open.filter(({ path }) => path !== waiting?.path);
    expect(one.accepted.has(accepted)).toBe(true);
    const disputed = settledWith(one, {
      [accepted]: { typed: "banana" },
      [waiting?.path ?? ""]: { typed: "banana" },
      [other?.path ?? ""]: { typed: "" },
    });
    expect([...disputed.problems.keys()].toSorted()).toEqual(
      [accepted, waiting?.path, other?.path].toSorted(),
    );
    expect(disputed.waitsFor).toEqual(before.waitsFor);
    expect(disputed.open.map(({ path }) => path)).toEqual([
      ...before.waitsFor.map(({ path }) => path),
      accepted,
      ...before.open.slice(before.waitsFor.length).map(({ path }) => path),
    ]);
  });

  it("asks nothing about a line that is left out, whatever was typed there", () => {
    const one = opened(onDesk("generated-000372"));
    const accepted = "lineItems.1.amount";
    expect(one.accepted.has(accepted)).toBe(true);
    const typed = { [accepted]: { typed: "banana" } };
    const open = (answers: Answers): string[] =>
      settledWith(one, answers).open.map(({ path }) => path);
    expect(open(typed)).toContain(accepted);
    expect(open({ ...typed, "lineItems.1": { from: "nobody" } })).toEqual(
      open({ "lineItems.1": { from: "nobody" } }),
    );
  });

  const ratesInLines = (one: Opened): Set<string> =>
    new Set(
      rowsOf(one.merged.document).flatMap((row, at) =>
        one.accepted.has(`lineItems.${String(at)}.taxRate`)
          ? [row.taxRate.text ?? ""]
          : [],
      ),
    );

  it("releases a paper of several rates when no single one is given, and core marks nothing when one is", () => {
    const asked = papers.flatMap((paper, at) => {
      const desk = desks[at];
      const one = desk === undefined ? null : open(desk);
      return one !== null &&
        isOurs(paper) &&
        fieldAt(paper.entry.truth, "taxRate")?.status === "absent" &&
        one.questions.some(({ path, b }) => path === "taxRate" && hasValue(b))
        ? [one]
        : [];
    });
    expect(asked).toHaveLength(31);
    expect(asked.filter((one) => ratesInLines(one).size > 1).length).toBe(30);
    for (const one of asked) {
      const marked = (from: "b" | "nobody") =>
        settledWith(one, { taxRate: { from } }).marks.map(
          ({ flag: { rule, detail } }) => `${rule}: ${detail}`,
        );
      expect(marked("b")).toEqual(marked("nobody"));
    }
    for (const id of ["generated-000372", "generated-000338"]) {
      const found = withRecords.get(id);
      if (found === undefined) {
        throw new Error(id);
      }
      const { answers, settled } = answeredRightly(
        found.one,
        found.paper,
        records,
        ({ open: left }) => left,
      );
      expect(answers["taxRate"]).toEqual({ from: "nobody" });
      expect(settled.standing).toBe("matches");
      const taken = settledWith(found.one, {
        ...answers,
        taxRate: { from: "b" },
      });
      expect([taken.standing, taken.marks]).toEqual(["matches", []]);
    }
  });

  it("gives one wrong answer to each field of a paper that may be released, and docs/screens.md says what becomes of it", () => {
    type Value = { text: string; value: unknown };
    const ours = papers.filter(isOurs);
    const standIn: Record<string, string> = {
      amountDue: "total",
      buyerTaxId: "supplierTaxId",
      discount: "tax",
      dueDate: "issueDate",
      periodEnd: "issueDate",
      periodStart: "issueDate",
      poNumber: "number",
      rounding: "tax",
      series: "number",
      serviceCharge: "tax",
    };
    const inLines: Record<string, string> = { discount: "amount" };
    const valuesIn = (language: string, name: string, row: boolean): Value[] =>
      ours
        .filter(({ entry }) => entry.language === language)
        .flatMap(({ entry }) =>
          row
            ? rowsOf(entry.truth).map(
                (cells) => cells[name as keyof typeof cells],
              )
            : [fieldAt(entry.truth, name)],
        )
        .flatMap((field) =>
          field !== null && hasValue(field)
            ? [{ text: field.text ?? "", value: field.value }]
            : [],
        );
    const known = new Map<string, Value[]>();
    const anotherValue = (
      language: string,
      path: string,
      truth: ReturnType<typeof fieldAt>,
      turn: number,
    ): string => {
      const [name, isRow] = [nameIn(path), rowIn(path) !== null];
      if (name === "currency") {
        return language === "en" ? "USD" : "GBP";
      }
      const key = `${language} ${String(isRow || name === "taxRate")} ${name}`;
      const values =
        known.get(key) ??
        [language, language === "en" ? "vi" : "en"]
          .map((each) =>
            valuesIn(
              each,
              (isRow ? inLines : standIn)[name] ?? name,
              isRow || name === "taxRate",
            ),
          )
          .find((some) => some.length > 0) ??
        [];
      known.set(key, values);
      const from = (turn * 7) % values.length;
      const other = [...values.slice(from), ...values.slice(0, from)].find(
        ({ value }) => !hasValue(truth) || !sameValue(value, truth.value),
      );
      if (other === undefined) {
        throw new Error(`there is no other value for ${path}`);
      }
      return other.text;
    };
    const wronglyReleased = new Map<string, number>();
    let released = 0;
    for (const [turn, { one, paper, records: from }] of cases.entries()) {
      const { answers, settled } = answeredRightly(
        one,
        paper,
        from,
        ({ open: left }) => left,
      );
      if (settled.standing !== "matches") {
        continue;
      }
      released += 1;
      const row = rowsOf(one.merged.document).findIndex(
        (_, at) => answers[`lineItems.${String(at)}`] === undefined,
      );
      for (const path of pathsOf(one.merged.document).filter((each) =>
        [null, row].includes(rowIn(each)),
      )) {
        const typed = anotherValue(
          paper.entry.language,
          path,
          fieldAt(settled.document, path),
          turn,
        );
        const after = settle(one, { ...answers, [path]: { typed } }, from);
        expect(after.problems.size).toBe(0);
        const label = `${rowIn(path) === null ? "" : "a line's "}${fieldLabel(path, "invoice").toLowerCase()}`;
        wronglyReleased.set(
          label,
          (wronglyReleased.get(label) ?? 0) +
            (after.standing === "matches" ? 1 : 0),
        );
      }
    }
    expect(released).toBe(120);
    const those = (is: (count: number) => boolean) =>
      [...wronglyReleased].filter(([, count]) => is(count));
    const page = text("docs/screens.md").split("\n").map(squeezed);
    for (const [when, named] of [
      ["in all 120 cases", those((count) => count === released)],
      ["in none", those((count) => count === 0)],
    ] as const) {
      expect(page).toContain(
        `| ${when} | ${named.map(([label]) => label).join(", ")} |`,
      );
    }
    const some = those((count) => count > 0 && count < released)
      .sort(([, one], [, other]) => other - one)
      .map(([label, count]) => `${label} ${String(count)}`);
    expect(page).toContain(`| in some of them | ${some.join(", ")} |`);
  });

  it("is told what a field means wherever its name leads B to something else", () => {
    const namesThatTell = [
      "Buyer",
      "Buyer's address",
      "Buyer's tax number",
      "Supplier's tax number",
    ];
    const misled = misplacedByB(papers.filter(isOurs)).filter(
      ({ times, printed }) => printed > times / 2,
    );
    expect(
      misled.flatMap(({ label, hasMeaning }) => (hasMeaning ? [] : [label])),
    ).toEqual(expect.arrayContaining(namesThatTell));
    expect(misled.filter(({ hasMeaning }) => !hasMeaning)).toHaveLength(
      namesThatTell.length,
    );
  });

  it("is told that the rate of a line stands in the line, where a table of one line has none", () => {
    const ofOneLine = papers.filter((paper, at) => {
      const desk = desks[at];
      const one = desk === undefined ? null : open(desk);
      return (
        one !== null &&
        isOurs(paper) &&
        rowsOf(one.merged.document).length === 1 &&
        one.questions.some(
          ({ path, b }) => path === "lineItems.0.taxRate" && hasValue(b),
        )
      );
    });
    expect(ofOneLine).toHaveLength(17);
    expect(
      ofOneLine.filter(
        ({ entry }) =>
          fieldAt(entry.truth, "lineItems.0.taxRate")?.status !== "absent",
      ),
    ).toEqual([]);
    expect(meaningOf("lineItems.0.taxRate", "invoice")).not.toBeNull();
  });

  it("sees an order by its own number", () => {
    const one = opened(onDesk("generated-order-000021"));
    const { b } = one.questions.find(({ path }) => path === "poNumber") ?? {};
    const answered = settledWith(one, {
      number: { from: "nobody" },
      poNumber: { from: "b" },
    });
    expect(shownOn(answered, "number")).toEqual({
      text: b?.text,
      isAsked: false,
    });
  });

  it("does not release what does not add up", () => {
    const held = cases.flatMap(({ id, one, records: from }) => {
      const { settled } = end(one, from, takesB);
      return settled.decided?.decision === "auto-accepted" &&
        settled.open.length === 0 &&
        settled.marks.length > 0
        ? [{ id, standing: settled.standing }]
        : [];
    });
    expect(held).toHaveLength(11);
    expect(new Set(held.map(({ id }) => id)).size).toBe(7);
    expect(new Set(held.map(({ standing }) => standing))).toEqual(
      new Set(["needs review"]),
    );
  });

  it("calls a paper without records settled and never a match", () => {
    const ends = desks
      .filter(({ hasRecords }) => !hasRecords)
      .map((desk) => end(opened(desk), records, takesB).settled.standing);
    expect(new Set(ends)).toEqual(new Set(["settled", "needs review"]));
  });

  it("asks for a field the paper needs and neither reader gives", () => {
    const desk = onDesk("generated-000049");
    const without = (document: DeskPaper["readings"]["a"]) =>
      document === null
        ? null
        : withFields(document, new Map([["total", { status: "absent" }]]));
    const { a, b } = desk.readings;
    const one = opened({
      ...desk,
      readings: { a: without(a), b: without(b) },
    });
    expect(one.questions.filter(({ path }) => path === "total")).toMatchObject([
      { why: "neither reader gives it" },
    ]);
    expect(opened(desk).questions.some(({ path }) => path === "total")).toBe(
      false,
    );
  });

  it("gives the ways in which a text can be read", () => {
    const one = opened(onDesk("fatura-42-185"));
    const { problems } = settledWith(one, {
      issueDate: { typed: "03/04/2016" },
    });
    expect(problems.get("issueDate")).toEqual({
      kind: "ambiguous",
      candidates: ["2016-04-03", "2016-03-04"],
    });
  });

  it("cannot take a reading that a reader did not give", () => {
    const missing = waitingForOne.questions.find(({ a }) => !hasValue(a));
    expect(missing).toBeDefined();
    const { problems, open: left } = settledWith(waitingForOne, {
      [missing?.path ?? ""]: { from: "a" },
    });
    expect(problems.get(missing?.path ?? "")?.kind).toBe("invalid");
    expect(left.map(({ path }) => path)).toContain(missing?.path);
  });

  it("leaves the marks of the other lines where they were when one is dropped", () => {
    const ofOneLine = ({ marks }: Settled): string[] =>
      marks.flatMap(({ flag, paths }) => {
        const [row, ...others] = new Set(paths.map(rowIn));
        return typeof row === "number" && row > 0 && others.length === 0
          ? [`${flag.rule} ${paths.join(" ")}`]
          : [];
      });
    const marked = desks
      .map(opened)
      .filter((one) => ofOneLine(settledWith(one, {})).length > 0);
    expect(marked.length).toBeGreaterThan(5);
    for (const one of marked) {
      const after = settledWith(one, { "lineItems.0": { from: "nobody" } });
      expect(ofOneLine(after)).toEqual(ofOneLine(settledWith(one, {})));
    }
  });

  it("drops a line with all its questions", () => {
    const one = opened(onDesk("generated-000070"));
    const before = settledWith(one, {});
    const row = rowIn(
      before.open.find(({ path }) => rowIn(path) !== null)?.path ?? "",
    );
    const after = settledWith(one, {
      [`lineItems.${String(row)}`]: { from: "nobody" },
    });
    expect(rowsOf(after.document)).toHaveLength(
      rowsOf(before.document).length - 1,
    );
    expect(after.open.map(({ path }) => rowIn(path))).not.toContain(row);
    expect(after.marks.flatMap(({ paths }) => paths.map(rowIn))).not.toContain(
      row,
    );
  });

  it("works on a paper that one reader gave nothing for", () => {
    const silent = desks.filter(
      ({ readings }) => readings.a === null || readings.b === null,
    );
    expect(silent.map(({ refused }) => refused.b)).toEqual([
      "the answer was cut off at the limit",
      "the answer was cut off at the limit",
    ]);
    for (const desk of silent) {
      const one = opened(desk);
      expect(one.accepted.size).toBe(0);
      expect(one.questions.length).toBeGreaterThan(0);
      expect(one.questions.every(({ b }) => b === null)).toBe(true);
    }
    const [desk] = silent;
    expect(
      desk === undefined
        ? undefined
        : open({ ...desk, readings: { a: null, b: null } }),
    ).toBeNull();
  });
});

describe("the queue", () => {
  const { records } = kept;
  const desk = deskOf(kept);
  const before = rowsOn(desk, records, {});

  it("stands with the sure holds first, then the others, then those with records", () => {
    const groups = before.map(({ paper, settled }) =>
      settled.standing === "on hold"
        ? settled.decided?.reasons.some(
            ({ level, state }) => level === "hold" && state === "told",
          )
          ? 0
          : 1
        : paper.hasRecords
          ? 2
          : 3,
    );
    expect(groups).toEqual(groups.toSorted());
    expect(new Set(groups)).toEqual(new Set([0, 1, 2, 3]));
    expect(before.map(({ paper }) => paper.id)).toHaveLength(16);
  });

  it("counts what the page says", () => {
    expect(countsOf(before)).toEqual({
      papers: 16,
      values: 729,
      alike: 520,
      open: before.reduce((sum, { settled }) => sum + settled.open.length, 0),
      onHold: 3,
      withRecords: 10,
      waitForNothing: 2,
      waitForOne: 6,
      waitForMore: 2,
    });
    expect(kept.closed).toEqual({ papers: 8, values: 126, alike: 47 });
  });

  it("counts anew with one paper fewer, and after one answer more", () => {
    const fewer = countsOf(rowsOn(desk.slice(1), records, {}));
    expect(fewer.papers).toBe(15);
    expect(fewer.values).toBeLessThan(729);
    const one = before.find(({ settled }) => settled.waitsFor.length === 1);
    const path = one?.settled.waitsFor[0]?.path ?? "";
    const answer: Answer = hasValue(one?.settled.waitsFor[0]?.b ?? null)
      ? { from: "b" }
      : { from: "nobody" };
    const after = rowsOn(desk, records, {
      [one?.paper.id ?? ""]: { [path]: answer },
    });
    expect(countsOf(after).waitForOne).toBe(5);
    expect(after.map(({ paper }) => paper.id)).toEqual(
      before.map(({ paper }) => paper.id),
    );
  });
});

describe("one tap for more than one question", () => {
  const { records } = kept;
  const columnsOf = (one: Opened, answers: Answers = {}) =>
    columnsInDoubt(one, answers, settle(one, answers, records));

  it("says of a whole column that the paper has none", () => {
    const one = opened(onDesk("generated-vn1-000095"));
    const before = settle(one, {}, records);
    const [column, ...others] = columnsOf(one);
    expect(others).toEqual([]);
    expect(column?.name).toBe("taxRate");
    expect(column?.open).toHaveLength(11);
    const answers = withoutColumn(column ?? { name: "", open: [] });
    const after = settle(one, answers, records);
    expect(after.open).toHaveLength(before.open.length - 11);
    expect(after.marks).toHaveLength(before.marks.length - 11);
    expect(columnsOf(one, answers)).toEqual([]);
    const but = {
      ...answers,
      "lineItems.3.taxRate": { typed: "8%" } as Answer,
    };
    expect(
      fieldAt(settle(one, but, records).document, "lineItems.3.taxRate"),
    ).toMatchObject({ value: { milliPercent: 8000 } });
  });

  it("is not offered for a column that both readers or the clerk have seen", () => {
    let offered = 0;
    for (const desk of desks) {
      const one = opened(desk);
      const given = (path: string, reader: "a" | "b"): boolean =>
        hasValue(fieldAt(desk.readings[reader], one.pathIn(path)[reader]));
      for (const { name } of columnsOf(one)) {
        offered += 1;
        expect(
          one.merged.places
            .map(({ path }) => path)
            .filter(
              (path) =>
                rowIn(path) !== null &&
                nameIn(path) === name &&
                given(path, "a") &&
                given(path, "b"),
            ),
        ).toEqual([]);
      }
    }
    expect(offered).toBeGreaterThan(50);
    const one = opened(onDesk("generated-vn1-000095"));
    const names = columnsOf(one, {
      "lineItems.0.taxRate": { typed: "8%" },
    }).map(({ name }) => name);
    expect(names).toEqual([]);
  });

  it("takes B's for the open cells of one line and no other", () => {
    const one = opened(onDesk("generated-receipt-000016"));
    const before = settle(one, {}, records);
    const line = rowIn(
      before.open.find(({ path, b }) => rowIn(path) !== null && hasValue(b))
        ?.path ?? "",
    );
    const taken = lineFromB(before, line ?? -1);
    expect(Object.keys(taken).length).toBeGreaterThan(1);
    expect(new Set(Object.keys(taken).map(rowIn))).toEqual(new Set([line]));
    const after = settle(one, taken, records);
    expect(after.problems.size).toBe(0);
    expect(
      after.open.filter(({ path, b }) => rowIn(path) === line && hasValue(b)),
    ).toEqual([]);
  });
});

describe("where a question points", () => {
  const kindsShown = kept.papers.map((desk) => {
    const one = opened(desk);
    const places = placed.find(({ id }) => id === desk.id);
    if (places === undefined) {
      throw new Error(`${desk.id} has no places`);
    }
    return { one, places };
  });

  it("is A's place, the table's strip or the page, and never B's", () => {
    const shown = kindsShown.flatMap(({ one, places }) =>
      one.questions.map(({ path, a }) => ({
        path,
        a,
        how: shownFor(one, places, path),
      })),
    );
    expect(new Set(shown.map(({ how }) => how.kind))).toEqual(
      new Set(["place", "table", "page"]),
    );
    expect(
      shown.filter(({ how, a }) => how.kind === "place" && a === null),
    ).toEqual([]);
    expect(
      shown.filter(
        ({ how, path }) => how.kind === "table" && rowIn(path) === null,
      ),
    ).toEqual([]);
  });

  it("is found by A's own number of the line, where the merge has another", () => {
    const [first] = kindsShown.filter(({ places }) => places.table.length > 0);
    if (first === undefined) {
      throw new Error("no paper has a table");
    }
    const { paper } = first.one;
    const { a, b } = paper.readings;
    if (a === null) {
      throw new Error(`${paper.id} has no reading of A`);
    }
    const one = opened({
      ...paper,
      readings: { a: withoutRows(a, new Set([0])), b },
    });
    const inA = "lineItems.0.amount";
    const path = one.merged.places
      .map((place) => place.path)
      .find((merged) => one.pathIn(merged).a === inA);
    expect(path).toBe("lineItems.1.amount");
    const place = [1, 0.1, 0.1, 0.2, 0.1, 0.2, 0.2, 0.1, 0.2];
    const placesOfA = { ...first.places, values: { [inA]: [place] } };
    expect(shownFor(one, placesOfA, path ?? "")).toEqual({
      kind: "place",
      places: [place],
    });
    expect(shownFor(one, placesOfA, inA).kind).not.toBe("place");
  });

  it("names the value that each reader gave, on every paper", () => {
    const wrong = desks.flatMap((desk) => {
      const { merged, pathIn } = opened(desk);
      return merged.places.flatMap(({ path, situation }) => {
        const shown = fieldAt(merged.document, path)?.value;
        const given = (reader: "a" | "b"): "shown" | "another" | "none" => {
          const field = fieldAt(desk.readings[reader], pathIn(path)[reader]);
          return !hasValue(field)
            ? "none"
            : sameValue(field.value, shown)
              ? "shown"
              : "another";
        };
        const both = [given("a"), given("b")].join(" and ");
        const isRight = {
          same: ["shown and shown", "shown and another", "another and shown"],
          differ: ["shown and another", "another and shown"],
          "only A": ["shown and none"],
          "only B": ["none and shown"],
        }[situation].includes(both);
        return isRight ? [] : [`${desk.id} ${path} ${situation}`];
      });
    });
    expect(wrong).toEqual([]);
  });

  it("says of every value who gives it, as the two readings have it", () => {
    const wrong = desks.flatMap((desk) => {
      const one = opened(desk);
      return pathsOf(one.merged.document).flatMap((path) => {
        const question = askedAgain(one, path);
        const given = [question?.a ?? null, question?.b ?? null].map((field) =>
          hasValue(field) ? "a value" : field?.text === undefined ? "" : "text",
        );
        const isRight =
          {
            "the readers differ": given.every((side) => side === "a value"),
            "both readers give it": given.every((side) => side === "a value"),
            "only A gives it": given[0] === "a value" && given[1] !== "a value",
            "only B gives it": given[1] === "a value" && given[0] !== "a value",
            "a text that is no value":
              !given.includes("a value") && given.includes("text"),
            "neither reader gives it": given.every((side) => side === ""),
            "an answer that is not taken": false,
          }[question?.why ?? "an answer that is not taken"] &&
          (question?.why === "both readers give it") === one.accepted.has(path);
        return isRight ? [] : [`${desk.id} ${path} ${String(question?.why)}`];
      });
    });
    expect(wrong).toEqual([]);
  });

  it("carries the readings of its own line, on every paper", () => {
    let elsewhere = 0;
    const wrong = desks.flatMap((desk) => {
      const one = opened(desk);
      const situations = new Map(
        one.merged.places.map(({ path, situation }) => [path, situation]),
      );
      return one.questions.flatMap(({ path, a, b }) => {
        const inA = one.pathIn(path).a;
        elsewhere += inA !== path || one.pathIn(path).b !== path ? 1 : 0;
        const shown = fieldAt(one.merged.document, path)?.value;
        const has = [a, b].map(
          (field) => hasValue(field) && sameValue(field.value, shown),
        );
        const isRight = {
          differ: has[0] !== has[1] && hasValue(a) && hasValue(b),
          "only A": has[0] === true && !hasValue(b),
          "only B": has[1] === true && !hasValue(a),
          same: false,
          none: !hasValue(a) && !hasValue(b),
        }[situations.get(path) ?? "none"];
        return isRight ? [] : [`${desk.id} ${path}`];
      });
    });
    expect(wrong).toEqual([]);
    expect(elsewhere).toBeGreaterThan(500);
  });

  it("shows every box of a value that stands on several lines", () => {
    const several = kindsShown.flatMap(({ one, places }) =>
      one.merged.places.flatMap(({ path }) => {
        const inA = places.values[one.pathIn(path).a ?? ""] ?? [];
        return inA.length > 1 ? [[shownFor(one, places, path), inA]] : [];
      }),
    );
    expect(several.length).toBeGreaterThan(20);
    for (const [shown, inA] of several) {
      expect(shown).toEqual({ kind: "place", places: inA });
    }
  });

  it("lies on the page", () => {
    const edges = placed.flatMap(({ pages, values, table }) =>
      [...Object.values(values).flat(), ...table].map(
        ([page = 0, ...rest]) => ({
          isPage: page >= 1 && page <= pages.length,
          rest,
        }),
      ),
    );
    expect(edges.every(({ isPage }) => isPage)).toBe(true);
    expect(
      edges.flatMap(({ rest }) => rest).filter((edge) => edge < 0 || edge > 1),
    ).toEqual([]);
  });

  it("is the page when the table's first or last line has no place", () => {
    const found = kindsShown.find(({ places }) => places.table.length > 0);
    if (found === undefined) {
      throw new Error("no paper has a table");
    }
    const { one, places } = found;
    const last = Math.max(
      ...one.merged.places.map(({ path }) => rowIn(path) ?? 0),
    );
    const inA = one.merged.places
      .filter(({ path }) => rowIn(path) === last)
      .map(({ path }) => one.pathIn(path).a);
    const values = Object.fromEntries(
      Object.entries(places.values).filter(([path]) => !inA.includes(path)),
    );
    const path = `lineItems.${String(last)}.quantity`;
    expect(shownFor(one, { ...places, values }, path).kind).toBe("page");
    expect(
      shownFor(
        one,
        { ...places, values: { ...values, [inA[0] ?? ""]: [] } },
        path,
      ).kind,
    ).toBe("page");
  });
});

it("names every kind of paper", () => {
  expect(new Set(desks.map(({ kind }) => kind))).toEqual(
    new Set(Object.keys(kinds)),
  );
});

describe("what a row says", () => {
  it("has a phrase for every rule and state that core can give", () => {
    expect(Object.keys(reasonPhrases).toSorted()).toEqual(
      [...ruleNames].toSorted(),
    );
    const phrases = Object.values(reasonPhrases).flatMap((byState) => {
      expect(Object.keys(byState).toSorted()).toEqual([...states].toSorted());
      return Object.values(byState);
    });
    expect(new Set(phrases).size).toBe(ruleNames.length * states.length);
    expect(reasonsSeen().filter((reason) => phraseOf(reason) === "")).toEqual(
      [],
    );
  });

  it.each<[string, string, string, Answers, Reason["rule"], RegExp, string]>([
    [
      "two suppliers share the name",
      "calibration-1",
      "generated-000360",
      { supplierName: { from: "b" }, supplierTaxId: { from: "nobody" } },
      "supplier",
      /^several fit: /u,
      "supplier is not one on record, or not only one",
    ],
    [
      "only the delivery differs",
      "calibration-1",
      "generated-000039",
      {},
      "line items",
      /; 12000 ordered, 11000 received$/u,
      "ordered, received and invoiced quantities differ",
    ],
    [
      "core compared what was read",
      "calibration-1",
      "generated-000070",
      { number: { typed: "X-1" } },
      "duplicate",
      /^no earlier invoice with what was read$/u,
      "not fully compared with earlier invoices",
    ],
    [
      "two orders fit",
      "calibration-3",
      "generated-000468",
      {},
      "no order named",
      /^2 open orders near this total$/u,
      "names no order, and perhaps no single one fits",
    ],
    [
      "every quantity is sure and a line is missing",
      "calibration-1",
      "generated-000338",
      { "lineItems.0": { from: "nobody" } },
      "line items",
      /^1000 ordered, /u,
      "quantities not fully compared with the order",
    ],
    [
      "the supplier has no account on record",
      "calibration-1",
      "generated-vn1-000113",
      {
        supplierTaxId: { from: "nobody" },
        supplierName: { typed: "Công ty Cổ phần Wận tải Thạch Vĩ" },
        bankAccount: { from: "b" },
      },
      "bank account",
      /^no account$/u,
      "bank account is not on record for this supplier",
    ],
  ])(
    "says no more than core found: %s",
    (_, round, id, answers, rule, record, phrase) => {
      const found = withRecords.get(id);
      const reason =
        found === undefined
          ? undefined
          : settle(found.one, answers, recordsOf(round)).decided?.reasons.find(
              (one) => one.rule === rule,
            );
      expect(reason?.record).toMatch(record);
      expect(reason === undefined ? "" : phraseOf(reason)).toBe(phrase);
    },
  );

  it("shows, of a value in question, the reading that is right more often", () => {
    const found = rightInQuestion(papers.filter(isOurs));
    expect(
      Object.fromEntries(
        Object.entries(found).map(([name, { a, b }]) => [
          name,
          a > b ? "a" : "b",
        ]),
      ),
    ).toEqual(readerShown);
  });
});
