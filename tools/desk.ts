import { type Document, frozen } from "@fair-copy/core";
import type { Reconciled } from "@fair-copy/core/reconcile";
import { straight } from "../evals/src/bends.ts";
import type { Paper } from "../evals/src/choice.ts";
import { scoreDocument } from "../evals/src/document.ts";
import { scoreRows } from "../evals/src/rows.ts";
import {
  type Answer,
  columnsInDoubt,
  open,
  type Opened,
  settle,
  type Settled,
} from "../site/src/desk/clerk.ts";
import {
  fieldAt,
  hasValue,
  nameIn,
  rowIn,
  rowsOf,
} from "../site/src/desk/fields.ts";
import { fieldLabel, meaningOf } from "../site/src/desk/labels.ts";
import type {
  DeskPaper,
  Drawn,
  Place,
  Placed,
  Reader,
  Strip,
} from "../site/src/desk/papers.ts";
import { tableOf } from "../site/src/desk/places.ts";
import { papersOf, rows, told } from "./merge.ts";
import { recordsOf } from "./reconcile.ts";
import { sha256 } from "./score.ts";

type Files = {
  mkdirSync: (path: string, how: { recursive: true }) => void;
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { mkdirSync, readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);
declare const console: { log: (line: string) => void };
declare const process: { argv: string[] };
const json = <T>(path: string): T =>
  JSON.parse(readFileSync(path, "utf8")) as T;

export const drawnPath = "site/src/desk/drawn.json";
export const placedPath = "site/src/desk/placed.json";
export const everyPlacePath = "batch/runs/desk/every-place.json";
const split = "calibration";
const round = "calibration-1";

type Member = {
  id: string;
  source: string;
  split: string;
  paper?: string;
  damage?: { kind: string; level: string };
};

export const kinds: Record<string, string> = {
  cord: "real receipt, CORD",
  fatura: "FATURA invoice",
  invoice: "our English invoice",
  long: "our long invoice",
  vn1: "our Vietnamese invoice",
  receipt: "our till receipt",
  order: "our purchase order",
};
const inQueue = 24;

const kindOf = ({ source, paper }: Member): string =>
  source === "generated" ? (paper ?? source) : source;

export const members = (): Member[] =>
  json<Member[]>("docs/golden/sets.json").filter((one) => one.split === split);

export const shares = (all: readonly Member[]): Map<string, number> => {
  const exact = Object.keys(kinds).map((kind) => ({
    kind,
    of:
      (all.filter((one) => kindOf(one) === kind).length * inQueue) / all.length,
  }));
  const left = inQueue - exact.reduce((sum, { of }) => sum + Math.floor(of), 0);
  const largest = exact
    .toSorted((one, other) => (other.of % 1) - (one.of % 1))
    .slice(0, left)
    .map(({ kind }) => kind);
  return new Map(
    exact.map(({ kind, of }) => [
      kind,
      Math.floor(of) + (largest.includes(kind) ? 1 : 0),
    ]),
  );
};

export const draw = (all: readonly Member[]): Member[] =>
  [...shares(all)].flatMap(([kind, count]) =>
    all
      .filter((one) => kindOf(one) === kind)
      .map((one) => ({
        one,
        key: sha256(`fair-copy/queue/2027-01-01/${one.id}`),
      }))
      .toSorted((left, right) => (left.key < right.key ? -1 : 1))
      .slice(0, count)
      .map(({ one }) => one),
  );

type Refusals = { documents: { id: string; refused?: string }[] };
const refusals = (reader: "a" | "b"): Map<string, string> =>
  new Map(
    json<Refusals>(
      `evals/predictions/extractor-${reader}-${split}.json`,
    ).documents.flatMap(({ id, refused }) =>
      refused === undefined ? [] : [[id, refused] as const],
    ),
  );

export const deskPapers = (papers: readonly Paper[]): DeskPaper[] => {
  const known = new Map(members().map((one) => [one.id, one]));
  const [a, b] = [refusals("a"), refusals("b")];
  return papers.map(({ entry, a: inA, b: inB }) => {
    const member = known.get(entry.id);
    if (member === undefined) {
      throw new Error(`${entry.id} is no paper of ${split}`);
    }
    return {
      id: entry.id,
      source: entry.source as DeskPaper["source"],
      kind: kindOf(member),
      language: entry.language,
      damage:
        member.damage === undefined
          ? null
          : { kind: member.damage.kind, level: member.damage.level },
      hasRecords:
        entry.source === "generated" && entry.truth.kind === "invoice",
      readings: { a: inA.document, b: inB.document },
      refused: { a: a.get(entry.id) ?? null, b: b.get(entry.id) ?? null },
    };
  });
};

const attributionOf = (name: string): string => {
  const [, section = ""] = readFileSync("docs/data/licences.md", "utf8").split(
    `\n## ${name}`,
  );
  const line = /Attribution line the site shows:\*\* "([^"]+)"/u.exec(section);
  if (line?.[1] === undefined) {
    throw new Error(`docs/data/licences.md has no line for ${name}`);
  }
  return line[1];
};

const isAccepted =
  ({ confidence }: ReturnType<typeof told>) =>
  ({ path }: { path: string }): boolean =>
    (confidence[path] ?? 0) >= frozen.threshold;

export const drawn = (): Drawn => {
  const chosen = new Set(draw(members()).map(({ id }) => id));
  const papers = papersOf(split).filter(({ entry }) => chosen.has(entry.id));
  const closed = papers
    .filter(({ entry }) => entry.source === "cord")
    .map((paper) => told(paper));
  const count = (of: (one: ReturnType<typeof told>) => number): number =>
    closed.reduce((sum, one) => sum + of(one), 0);
  const shown = deskPapers(
    papers.filter(({ entry }) => entry.source !== "cord"),
  );
  return {
    version: sha256(JSON.stringify(shown)).slice(0, 16),
    papers: shown,
    closed: {
      papers: closed.length,
      values: count(({ evidence }) => evidence.length),
      alike: count((one) => one.evidence.filter(isAccepted(one)).length),
    },
    records: recordsOf(round),
    attribution: {
      fatura: attributionOf("FATURA"),
      cord: attributionOf("CORD"),
    },
  };
};

export const drawnText = ({
  version,
  papers,
  closed,
  records,
  attribution,
}: Drawn): string =>
  [
    "{",
    ` "version": ${JSON.stringify(version)},`,
    ` "closed": ${JSON.stringify(closed)},`,
    ` "records": ${JSON.stringify(records)},`,
    ` "attribution": ${JSON.stringify(attribution)},`,
    ' "papers": [',
    papers.map((paper) => `  ${JSON.stringify(paper)}`).join(",\n"),
    " ]",
    "}",
    "",
  ].join("\n");

const percent = (part: number, whole: number): string =>
  `${((100 * part) / whole).toFixed(0)}%`;
const share = (part: number, whole: number): string =>
  `${String(part)} (${percent(part, whole)})`;
const partOf = (part: number, whole: number): string =>
  `${String(part)} of ${String(whole)} (${percent(part, whole)})`;

type Seen = { paper: Paper; opened: Opened; settled: Settled };

const seenOn = (papers: readonly Paper[]): Seen[] => {
  const records = recordsOf(round);
  return deskPapers(papers).flatMap((desk, at) => {
    const [opened, paper] = [open(desk), papers[at]];
    return opened === null || paper === undefined
      ? []
      : [{ paper, opened, settled: settle(opened, {}, records) }];
  });
};

const decisionIs =
  (decision: Reconciled["decision"]) =>
  ({ settled }: Seen): boolean =>
    settled.decided?.decision === decision;

export const middle = (numbers: readonly number[]): number =>
  numbers.toSorted((one, other) => one - other)[
    Math.floor((numbers.length - 1) / 2)
  ] ?? 0;

const sharesTable = (columns: readonly (readonly Seen[])[]): string[] => {
  const line = (name: string, of: (some: readonly Seen[]) => string) => [
    name,
    ...columns.map(of),
  ];
  const standing = (is: (one: Settled) => boolean) => (some: readonly Seen[]) =>
    share(some.filter(({ settled }) => is(settled)).length, some.length);
  const sum = (some: readonly Seen[], of: (one: Seen) => number): number =>
    some.reduce((total, one) => total + of(one), 0);
  const decided = (some: readonly Seen[]): Seen[] =>
    some.filter(({ settled }) => settled.decided !== null);
  const waits = (some: readonly Seen[]): number[] =>
    decided(some).map(({ settled }) => settled.waitsFor.length);
  const forNone = (
    some: readonly Seen[],
    is: (decision: Reconciled["decision"]) => boolean,
  ): string =>
    partOf(
      decided(some).filter(
        ({ settled }) =>
          settled.waitsFor.length === 0 &&
          settled.decided !== null &&
          is(settled.decided.decision),
      ).length,
      decided(some).length,
    );
  return rows(
    ["", "The 24", "The 300"],
    [
      line(
        "passes without a person",
        standing(({ standing: one }) => ["matches", "settled"].includes(one)),
      ),
      line(
        "somebody has to look",
        standing(({ standing: one }) => one === "needs review"),
      ),
      line(
        "on hold",
        standing(({ standing: one }) => one === "on hold"),
      ),
      line("on hold, of the papers with records", (some) =>
        partOf(some.filter(decisionIs("on hold")).length, decided(some).length),
      ),
      line("values both readers give alike", (some) =>
        partOf(
          sum(some, ({ opened }) => opened.accepted.size),
          sum(some, ({ opened }) => opened.values),
        ),
      ),
      line("questions on a paper but for CORD's, middle and most", (some) => {
        const asked = some
          .filter(({ paper }) => paper.entry.source !== "cord")
          .map(({ settled }) => settled.open.length);
        return `${String(middle(asked))}, ${String(Math.max(...asked))}`;
      }),
      line("papers with records whose decision waits for one answer", (some) =>
        partOf(
          waits(some).filter((count) => count === 1).length,
          waits(some).length,
        ),
      ),
      line("for none, and core finds what holds or stops it", (some) =>
        forNone(some, (decision) => decision !== "auto-accepted"),
      ),
      line("for none, and core finds nothing", (some) =>
        forNone(some, (decision) => decision === "auto-accepted"),
      ),
    ],
  );
};

const fromB: Answer = { from: "b" };

export type Taken = Record<"right" | "wrong" | "not on the paper", number> & {
  doubtful: number;
};

const tableAnswersOfB = (papers: readonly Paper[]) => {
  const taken: Taken = {
    right: 0,
    wrong: 0,
    "not on the paper": 0,
    doubtful: 0,
  };
  const lines = { judged: 0, right: 0 };
  const columns = { cells: 0, inNoColumn: 0 };
  let tables = 0;
  for (const { paper, opened } of seenOn(papers)) {
    const asked = opened.questions.filter(
      ({ path, why }) =>
        rowIn(path) !== null &&
        ["the readers differ", "only B gives it"].includes(why),
    );
    tables += asked.length > 0 ? 1 : 0;
    const { document } = settle(
      opened,
      Object.fromEntries(asked.map(({ path }) => [path, fromB])),
      { suppliers: [], orders: [], invoices: [] },
    );
    const { values, stray } = scoreDocument(
      paper.entry.truth,
      { document, confidence: {}, flagged: [] },
      paper.doubtful,
      frozen.threshold,
      straight,
    );
    const verdicts = new Map<string, keyof Taken>([
      ...values.map(
        ({ path, verdict }) =>
          [
            path,
            verdict === "right" || verdict === "doubtful"
              ? verdict
              : verdict === "invented"
                ? "not on the paper"
                : "wrong",
          ] as const,
      ),
      ...stray.map(({ path }) => [path, "not on the paper"] as const),
    ]);
    const byLine = new Map<number | null, (keyof Taken)[]>();
    for (const { path, why } of asked) {
      const verdict = verdicts.get(path) ?? "not on the paper";
      taken[verdict] += 1;
      byLine.set(rowIn(path), [...(byLine.get(rowIn(path)) ?? []), verdict]);
      if (why === "only B gives it") {
        columns.cells += 1;
        columns.inNoColumn += rowsOf(paper.entry.truth).every((row) =>
          ["absent", "not-looked-for"].includes(
            row[nameIn(path) as keyof typeof row].status,
          ),
        )
          ? 1
          : 0;
      }
    }
    for (const line of byLine.values()) {
      const judged = line.filter((verdict) => verdict !== "doubtful");
      lines.judged += judged.length > 0 ? 1 : 0;
      lines.right +=
        judged.length > 0 && judged.every((verdict) => verdict === "right")
          ? 1
          : 0;
    }
  }
  return { tables, taken, lines, columns };
};

const columnsAsked = (papers: readonly Paper[]) => {
  const asked = { columns: 0, papers: 0, cells: 0 };
  const missing = { columns: 0, cells: 0 };
  for (const { paper, opened, settled } of seenOn(papers)) {
    const columns = columnsInDoubt(opened, {}, settled).filter(
      ({ open: cells }) => cells.length > 1,
    );
    asked.papers += columns.length > 0 ? 1 : 0;
    for (const { name, open: cells } of columns) {
      const isMissing = rowsOf(paper.entry.truth).every((row) =>
        ["absent", "not-looked-for"].includes(
          row[name as keyof typeof row].status,
        ),
      );
      asked.columns += 1;
      asked.cells += cells.length;
      missing.columns += isMissing ? 1 : 0;
      missing.cells += isMissing ? cells.length : 0;
    }
  }
  return { asked, missing };
};

export const inARow = ["supplierName", "number", "total"] as const;
type Right = Record<Reader, number> & { of: number };

export const rightInQuestion = (
  papers: readonly Paper[],
): Record<(typeof inARow)[number], Right> => {
  const rightIn = (
    { entry, doubtful }: Paper,
    document: Document | null,
    name: string,
  ): boolean =>
    scoreDocument(
      entry.truth,
      { document, confidence: {}, flagged: [] },
      doubtful,
      frozen.threshold,
      straight,
    ).values.some(({ path, verdict }) => path === name && verdict === "right");
  const found = Object.fromEntries(
    inARow.map((name) => [name, { a: 0, b: 0, of: 0 }]),
  ) as Record<(typeof inARow)[number], Right>;
  for (const { paper, settled } of seenOn(papers)) {
    for (const name of inARow) {
      if (
        settled.open.some(({ path }) => path === name) &&
        !paper.doubtful.has(name)
      ) {
        found[name].of += 1;
        found[name].a += rightIn(paper, paper.a.document, name) ? 1 : 0;
        found[name].b += rightIn(paper, paper.b.document, name) ? 1 : 0;
      }
    }
  }
  return found;
};

export const isOurs = ({ entry }: Paper): boolean =>
  entry.source === "generated";

type NotPrinted = { documents: { id: string; paths: string[] }[] };
export type Misplaced = {
  label: string;
  hasMeaning: boolean;
  times: number;
  printed: number;
};

export const misplacedByB = (papers: readonly Paper[]): Misplaced[] => {
  const notPrinted = new Map(
    json<NotPrinted>(`evals/invented/extractor-b-${split}.json`).documents.map(
      ({ id, paths }) => [id, new Set(paths)],
    ),
  );
  const found = new Map<string, Misplaced>();
  for (const { paper, opened } of seenOn(papers)) {
    const { truth, id } = paper.entry;
    for (const { path, b, in: places } of opened.questions) {
      if (
        rowIn(path) !== null ||
        !hasValue(b) ||
        fieldAt(truth, path)?.status !== "absent"
      ) {
        continue;
      }
      const label = fieldLabel(path, truth.kind);
      const one = found.get(label) ?? {
        label,
        hasMeaning: meaningOf(path, truth.kind) !== null,
        times: 0,
        printed: 0,
      };
      const isPrinted = notPrinted.get(id)?.has(places.b ?? path) === false;
      found.set(label, {
        ...one,
        times: one.times + 1,
        printed: one.printed + (isPrinted ? 1 : 0),
      });
    }
  }
  return [...found.values()].sort(
    (one, other) => other.printed - one.printed || other.times - one.times,
  );
};

const numbersOnThePages = (placed: readonly Placed[]): string[] => {
  const count = (of: (one: Placed) => object): number =>
    placed.reduce((total, one) => total + Object.keys(of(one)).length, 0);
  const values = count((one) => one.values);
  return rows(
    [`A value with a place, on the ${String(placed.length)} papers`, "Of"],
    [
      [
        "a side of its box is free of print, so a number can stand there",
        partOf(
          count(({ sides }) => sides),
          values,
        ),
      ],
    ],
  );
};

export const report = (): string[] => {
  const papers = papersOf(split);
  const chosen = new Set(draw(members()).map(({ id }) => id));
  const { tables, taken, lines, columns } = tableAnswersOfB(
    papers.filter(isOurs),
  );
  const judged = taken.right + taken.wrong + taken["not on the paper"];
  const { asked, missing } = columnsAsked(papers.filter(isOurs));
  return [
    ...sharesTable([
      seenOn(papers.filter(({ entry }) => chosen.has(entry.id))),
      seenOn(papers),
    ]),
    "",
    ...rows(
      [
        `B's reading in a question about the table, on ${String(tables)} papers of ours`,
        "Of",
      ],
      [
        ["is right", partOf(taken.right, judged)],
        ["is wrong", partOf(taken.wrong, judged)],
        ["is not on the paper", partOf(taken["not on the paper"], judged)],
        [
          "stands where the damage leaves nobody to judge",
          String(taken.doubtful),
        ],
        ["fills a whole line rightly", partOf(lines.right, lines.judged)],
        [
          "given by B alone, in a column the paper does not have",
          partOf(columns.inNoColumn, columns.cells),
        ],
      ],
    ),
    "",
    ...rows(
      [
        `A whole column in question, on ${String(asked.papers)} papers of ours`,
        "Of",
      ],
      [
        [
          "the paper has no such column",
          partOf(missing.columns, asked.columns),
        ],
        ["cells that one tap then answers", partOf(missing.cells, asked.cells)],
      ],
    ),
    "",
    ...rows(
      [
        "A value of a row in question, on papers of ours",
        "A is right",
        "B is right",
      ],
      Object.entries(rightInQuestion(papers.filter(isOurs))).map(
        ([name, { a, b, of }]) => [
          fieldLabel(name, "invoice").toLowerCase(),
          partOf(a, of),
          partOf(b, of),
        ],
      ),
    ),
    "",
    ...rows(
      [
        "A field that the paper of ours does not have, and B gives a value",
        "It is printed there as something else",
      ],
      misplacedByB(papers.filter(isOurs))
        .filter(({ hasMeaning }) => hasMeaning)
        .map(({ label, times, printed }) => [
          label.toLowerCase(),
          partOf(printed, times),
        ]),
    ),
    "",
    ...numbersOnThePages(json<Placed[]>(placedPath)),
  ];
};

type Box = { page: number; box: number[] };
type Truth = {
  fields: Record<string, { at?: Box[] }>;
  rows: Record<string, { at?: Box[] }>[];
};
export type EveryPlace = Omit<Placed, "small" | "pages" | "sides"> & {
  truth: Truth;
};

const bounds = (place: readonly number[]): [number, number, number, number] => {
  const [across, down] = [0, 1].map((side) =>
    place.slice(1).filter((_, at) => at % 2 === side),
  ) as [number[], number[]];
  return [
    Math.min(...across),
    Math.min(...down),
    Math.max(...across),
    Math.max(...down),
  ];
};

const leastShared = 0.25;
const meets = (place: readonly number[], { page, box }: Box): boolean => {
  const [mine, its] = [bounds(place), box as [number, number, number, number]];
  const area = ([left, top, right, bottom]: typeof its): number =>
    Math.max(0, right - left) * Math.max(0, bottom - top);
  const shared = area([
    Math.max(mine[0], its[0]),
    Math.max(mine[1], its[1]),
    Math.min(mine[2], its[2]),
    Math.min(mine[3], its[3]),
  ]);
  return (
    place[0] === page &&
    shared > 0 &&
    shared >= leastShared * Math.min(area(mine), area(its))
  );
};

const leftOut = (
  places: readonly Place[],
  { page, box }: Box,
  along: "width" | "height",
): { first: number; last: number } => {
  const over = places.filter((place) => meets(place, { page, box }));
  const [start, end] = along === "width" ? [0, 2] : [1, 3];
  const [first, last] = [box[start] ?? 0, box[end] ?? 0];
  const edges = over.map(bounds);
  const share = (missing: number): number =>
    over.length === 0 ? 0 : Math.max(0, missing) / (last - first);
  return {
    first: share(Math.min(...edges.map((one) => one[start] ?? 0)) - first),
    last: share(last - Math.max(...edges.map((one) => one[end] ?? 0))),
  };
};
const cuts = [
  ["width", "a twentieth", 0.05],
  ["height", "a twentieth", 0.05],
  ["height", "a fifth", 0.2],
] as const;

const rounding = 0.0001;
const isInside = (strips: readonly Strip[], boxes: readonly Box[]): boolean =>
  boxes.every(({ page, box: [, top = 0, , bottom = 1] }) =>
    strips.some(
      ([on, first = 0, last = 0]) =>
        on === page && first <= top + rounding && bottom <= last + rounding,
    ),
  );

export const measure = (every: readonly EveryPlace[]): string[] => {
  const placed = new Map(every.map((one) => [one.id, one]));
  const at = {
    accepted: { there: 0, of: 0 },
    cut: cuts.map(() => ({ there: 0, of: 0 })),
    below: { there: 0, of: 0 },
    asked: { there: 0, of: 0 },
  };
  const strip = {
    papers: 0,
    cells: { there: 0, of: 0 },
    asked: { there: 0, of: 0 },
    withoutTheRule: { there: 0, of: 0 },
  };
  const count = (into: { there: number; of: number }, is: boolean): void => {
    into.of += 1;
    into.there += is ? 1 : 0;
  };
  const seen = seenOn(papersOf(split).filter(isOurs));
  for (const { paper, opened } of seen) {
    const one = placed.get(paper.entry.id);
    if (one === undefined) {
      throw new Error(`${paper.entry.id} was not placed`);
    }
    const partners = new Map(
      scoreRows(
        rowsOf(paper.entry.truth) as Parameters<typeof scoreRows>[0],
        rowsOf(opened.merged.document) as Parameters<typeof scoreRows>[1],
        paper.doubtful,
        straight,
      ).truth.flatMap(({ pair }, row) => (pair === null ? [] : [[pair, row]])),
    );
    const printedAt = (path: string): Box[] => {
      const row = rowIn(path);
      return (
        (row === null
          ? one.truth.fields[path]
          : one.truth.rows[partners.get(row) ?? -1]?.[nameIn(path)]
        )?.at ?? []
      );
    };
    const strips = tableOf(opened, {
      ...one,
      pages: [],
      small: "",
      sides: {},
    });
    strip.papers += strips.length > 0 ? 1 : 0;
    if (strips.length > 0) {
      for (const cell of one.truth.rows.flatMap((row) => Object.values(row))) {
        if (cell.at !== undefined && cell.at.length > 0) {
          count(strip.cells, isInside(strips, cell.at));
        }
      }
    }
    for (const { path } of opened.merged.places) {
      const places = one.values[opened.pathIn(path).a ?? ""] ?? [];
      const boxes = printedAt(path);
      if (boxes.length === 0) {
        continue;
      }
      if (places.length > 0) {
        if (opened.accepted.has(path)) {
          for (const [which, [along, , least]] of cuts.entries()) {
            count(
              at.cut[which] ?? { there: 0, of: 0 },
              boxes.some((box) => {
                const { first, last } = leftOut(places, box, along);
                return first + last > least;
              }),
            );
          }
          const inHeight = boxes
            .map((box) => leftOut(places, box, "height"))
            .filter(({ first, last }) => first + last > cuts[1][2]);
          if (inHeight.length > 0) {
            count(
              at.below,
              inHeight.every(({ first, last }) => last > first),
            );
          }
        }
        count(
          opened.accepted.has(path) ? at.accepted : at.asked,
          places.some((place) => boxes.some((box) => meets(place, box))),
        );
      } else if (rowIn(path) !== null) {
        count(strip.withoutTheRule, isInside(one.table, boxes));
        if (strips.length > 0) {
          count(strip.asked, isInside(strips, boxes));
        }
      }
    }
  }
  const told = ({ there, of }: { there: number; of: number }): string =>
    `${String(there)} of ${String(of)}`;
  return rows(
    [`On the ${String(seen.length)} papers of ours`, "Of"],
    [
      ["an accepted value stands where A's place says", told(at.accepted)],
      ...cuts.map(([along, share], which) => [
        `an accepted value whose box leaves out more than ${share} of its ${along}`,
        told(at.cut[which] ?? { there: 0, of: 0 }),
      ]),
      [
        "of those cut by more than a twentieth of their height, more below than above",
        told(at.below),
      ],
      ["a value in question that A gives stands there", told(at.asked)],
      [
        "papers that have a strip of the table",
        `${String(strip.papers)} of ${String(seen.length)}`,
      ],
      ["cells of the table inside the strip", told(strip.cells)],
      [
        "cells asked about without a place, inside the strip",
        told(strip.asked),
      ],
      [
        "the same if the strip stood on every paper",
        told(strip.withoutTheRule),
      ],
    ],
  );
};

const commands: Record<string, () => void> = {
  draw: () => {
    mkdirSync("site/src/desk", { recursive: true });
    writeFileSync(drawnPath, drawnText(drawn()));
    console.log(`${drawnPath} written`);
  },
  report: () => {
    console.log(report().join("\n"));
  },
  measure: () => {
    console.log(measure(json<EveryPlace[]>(everyPlacePath)).join("\n"));
  },
};

if (process.argv[1]?.endsWith("tools/desk.ts")) {
  const command = commands[process.argv[2] ?? ""];
  if (command === undefined) {
    throw new Error(`node tools/desk.ts ${Object.keys(commands).join(" | ")}`);
  }
  command();
}
