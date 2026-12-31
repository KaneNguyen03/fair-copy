import { type Document, frozen } from "@fair-copy/core";
import {
  type Input,
  type Paper,
  paperFrom,
  paperOf,
  reconcile,
  type Reconciled,
  type Records,
} from "@fair-copy/core/reconcile";
import type { Paper as Read } from "../evals/src/choice.ts";
import {
  afterTheAnswers,
  type Answered,
  type Case,
  type Clerk,
  type Figure,
  type Gate,
  gateFrom,
  gateLines,
  type Outcome,
  percent,
  tally,
  type Tally,
  unread,
  waiting,
} from "../evals/src/reconciliation.ts";
import { papersOf, rows, told } from "./merge.ts";
import { sha256 } from "./score.ts";

type Files = {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: "utf8") => string;
  renameSync: (from: string, to: string) => void;
  writeFileSync: (path: string, data: string, how?: { flag: string }) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { existsSync, readFileSync, renameSync, writeFileSync }: Files =
  await import(filesWithoutNodeTypes);
type Database = {
  exec: (sql: string) => void;
  prepare: (sql: string) => { all: () => object[] };
  close: () => void;
};
const databaseWithoutNodeTypes = "node:sqlite";
const { DatabaseSync }: { DatabaseSync: new (path: string) => Database } =
  await import(databaseWithoutNodeTypes);

const text = (path: string): string => readFileSync(path, "utf8");
const json = <T>(path: string): T => JSON.parse(text(path)) as T;

export const roundsOf = {
  calibration: [1, 2, 3, 4].map((at) => `calibration-${String(at)}`),
  test: ["test"],
} as const;
export type Split = keyof typeof roundsOf;

const ending = (round: string): string => (round === "test" ? "" : `-${round}`);
const seedPath = (round: string): string => `db/seed${ending(round)}.sql`;
const casesPath = (round: string): string =>
  `docs/golden/cases${ending(round)}.json`;

export const recordsOf = (round: string): Records => {
  const database = new DatabaseSync(":memory:");
  database.exec(text(seedPath(round)));
  const all = <T>(sql: string): T[] =>
    database
      .prepare(sql)
      .all()
      .map((row) => ({ ...row })) as T[];
  const lines = all<{ order: number; ordered: number; received: number }>(
    'SELECT l.purchase_order_id AS "order", l.quantity_milli AS ordered, g.received_milli AS received FROM purchase_order_lines l JOIN goods_receipts g ON g.purchase_order_id = l.purchase_order_id AND g.line = l.line ORDER BY l.purchase_order_id, l.line',
  );
  const records: Records = {
    suppliers: all(
      'SELECT id, name, tax_id AS "taxId", bank_account AS "bankAccount" FROM suppliers ORDER BY id',
    ),
    orders: all<Omit<Records["orders"][number], "lines">>(
      "SELECT id, supplier_id AS supplier, number, status, currency, total_minor AS total FROM purchase_orders ORDER BY id",
    ).map((order) => ({
      ...order,
      lines: lines
        .filter((line) => line.order === order.id)
        .map(({ ordered, received }) => ({ ordered, received })),
    })),
    invoices: all(
      "SELECT id, supplier_id AS supplier, number, issue_date AS issued, currency, total_minor AS total FROM invoices ORDER BY id",
    ),
  };
  database.close();
  return records;
};

type Facts = { facts: { supplier: string } };
export const casesOf = (round: string): (Case & Facts)[] =>
  json(casesPath(round));

const ruleFields: Record<Input, RegExp> = {
  supplierTaxId: /^supplierTaxId$/u,
  supplierName: /^supplierName$/u,
  bankAccount: /^bankAccount$/u,
  number: /^number$/u,
  issueDate: /^issueDate$/u,
  total: /^total$/u,
  poNumber: /^poNumber$/u,
  quantities: /^row-\d+-quantity$/u,
};

export const holdsADoubt = (doubtful: Iterable<string>): boolean =>
  [...doubtful].some((path) =>
    Object.values(ruleFields).some((field) => field.test(path)),
  );

const layoutOf = ({ id, language }: Read["entry"]): string =>
  language === "en"
    ? "English letterheads"
    : id.startsWith("generated-vn2-")
      ? "Vietnamese, layout two"
      : "Vietnamese, layout one";
const layouts: Record<string, string> = {
  "English letterheads": "English",
  "Vietnamese, layout one": "Vietnamese",
  "Vietnamese, layout two": "Vietnamese, layout two",
};

type Seen = {
  read: Read;
  language: string;
  layout: string;
  doubtful: boolean;
  truth: Paper;
  merged: Paper;
  a: Paper;
  b: Paper;
  questions: number;
};

const alone = (document: Document | null): Paper =>
  document === null ? unread : paperOf(document);

const seen = (read: Read): Seen => {
  const { document, confidence, evidence } = told(read);
  const accepted = (path: string): boolean =>
    (confidence[path] ?? 0) >= frozen.threshold;
  return {
    read,
    language: read.entry.language,
    layout: layoutOf(read.entry),
    doubtful: holdsADoubt(read.doubtful),
    truth: paperOf(read.entry.truth),
    merged:
      document === null
        ? unread
        : paperFrom(
            { document, places: evidence },
            read.a.document,
            read.b.document,
            accepted,
          ),
    a: alone(read.a.document),
    b: alone(read.b.document),
    questions: evidence.filter(({ path }) => !accepted(path)).length,
  };
};

const decided = (decision: Reconciled["decision"]): Reconciled => ({
  decision,
  reasons: [],
});

export const engines = {
  "the merge": ({ merged }: Seen, records: Records) =>
    reconcile(merged, records),
  "true values": ({ truth }: Seen, records: Records) =>
    reconcile(truth, records),
  "A alone": ({ a }: Seen, records: Records) => reconcile(a, records),
  "B alone": ({ b }: Seen, records: Records) => reconcile(b, records),
  "hold everything": () => decided("on hold"),
  "hold nothing": () => decided("auto-accepted"),
  "hold when any question stands": ({ questions }: Seen) =>
    decided(questions > 0 ? "on hold" : "auto-accepted"),
} as const;

const groups: Record<string, (one: Outcome) => boolean> = {
  all: () => true,
  English: ({ language }) => language === "en",
  Vietnamese: ({ language }) => language === "vi",
};

type Dealt = { round: string; of: Case & Facts; seen: Seen; records: Records };

const dealtOn = (split: Split): Dealt[] => {
  const known = new Map(
    papersOf(split).map((read) => [read.entry.id, seen(read)]),
  );
  return roundsOf[split].flatMap((round) => {
    const records = recordsOf(round);
    return casesOf(round).flatMap((of) => {
      const one = known.get(of.id);
      return one === undefined ? [] : [{ round, of, seen: one, records }];
    });
  });
};

const outcomes = (
  dealt: readonly Dealt[],
  found: readonly Reconciled[],
): Outcome[] =>
  dealt.flatMap(({ round, of, seen: { language, layout, doubtful } }, at) => {
    const one = found[at];
    return one === undefined
      ? []
      : [
          {
            id: of.id,
            round,
            supplier: of.facts.supplier,
            language,
            layout,
            doubtful,
            of,
            found: one,
          },
        ];
  });

type Questions = {
  asked: Record<string, number>;
  neitherRight: Record<string, number>;
  middle: number;
  most: number;
  onThePaper: number;
};

const middleOf = (values: readonly number[]): number =>
  [...values].sort((one, other) => one - other)[
    Math.floor((values.length - 1) / 2)
  ] ?? 0;

const questionsIn = (
  found: readonly Answered[],
  dealt: readonly Dealt[],
): Questions => {
  const asked: Record<string, number> = {};
  const neitherRight: Record<string, number> = {};
  for (const one of found.flatMap((each) => each.asked)) {
    asked[one.input] = (asked[one.input] ?? 0) + one.questions;
    neitherRight[one.input] = (neitherRight[one.input] ?? 0) + one.neitherRight;
  }
  const each = found.map((one) =>
    one.asked.reduce((sum, { questions }) => sum + questions, 0),
  );
  return {
    asked,
    neitherRight,
    middle: middleOf(each),
    most: Math.max(0, ...each),
    onThePaper: middleOf(dealt.map((one) => one.seen.questions)),
  };
};

export type Report = {
  split: Split;
  rounds: number;
  papers: number;
  suppliers: number;
  cases: { dealt: number; read: number; unread: number; leftOut: number };
  atOnce: Record<string, Record<string, Tally>>;
  answers: Record<string, Record<string, Tally>>;
  questions: Record<string, Questions>;
  doubtful: Record<string, Tally>;
  byLayout: Record<string, Tally>;
  outcomesByLayout: {
    rule: string;
    outcome: string;
    layout: string;
    right: number;
    of: number;
  }[];
  decisions: Record<string, Record<string, number>>;
  papersOneByOne: {
    id: string;
    round: string;
    case: string;
    atOnce: string;
    asked: string;
    after: string;
  }[];
};

const said = ({ decision, reasons }: Reconciled): string =>
  `${decision}: ${
    reasons
      .map(({ rule, state }) =>
        state === "told" ? rule : `${rule} (${state})`,
      )
      .join(", ") || "nothing"
  }`;

const clerks: readonly Clerk[] = ["answers rightly", "follows A", "follows B"];

const byGroup = (
  all: readonly Outcome[],
  name: string,
): Record<string, Tally> =>
  Object.fromEntries(
    Object.entries(groups).flatMap(([group, belongs]) => {
      const members = all.filter(belongs);
      return members.length === 0
        ? []
        : [[group, tally(members, `${name}/${group}`)]];
    }),
  );

const outcomeRules = {
  "purchase order": "po",
  amount: "amount",
  duplicate: "duplicate",
} as const;

const outcomesByLayout = (
  all: readonly Outcome[],
): Report["outcomesByLayout"] =>
  Object.entries(outcomeRules).flatMap(([rule, key]) =>
    [...new Set(all.map(({ of }) => of[key]))].sort().flatMap((outcome) =>
      Object.keys(layouts).flatMap((layout) => {
        const members = all.filter(
          (one) => one.of[key] === outcome && one.layout === layout,
        );
        return members.length === 0
          ? []
          : [
              {
                rule,
                outcome,
                layout,
                right: members.filter(
                  ({ of, found }) => of.decision === found.decision,
                ).length,
                of: members.length,
              },
            ];
      }),
    ),
  );

export const report = (split: Split): Report => {
  const dealt = dealtOn(split);
  const by = (engine: (seen: Seen, records: Records) => Reconciled) =>
    outcomes(
      dealt,
      dealt.map(({ seen: one, records }) => engine(one, records)),
    );
  const answers = Object.fromEntries(
    clerks.map((clerk) => [
      clerk,
      dealt.map(({ seen: one, records }) =>
        afterTheAnswers(one.merged, records, one.truth, clerk),
      ),
    ]),
  ) as Record<Clerk, Answered[]>;
  const rightly = answers["answers rightly"];
  const cases = roundsOf[split].flatMap(casesOf).length;
  const withoutAReading = dealt.filter(
    ({ seen: { read } }) =>
      read.a.document === null && read.b.document === null,
  ).length;
  const merged = by(engines["the merge"]);
  const decisions: Report["decisions"] = {};
  for (const { of, found } of merged) {
    const row = (decisions[of.decision] ??= {});
    row[found.decision] = (row[found.decision] ?? 0) + 1;
  }
  return {
    split,
    rounds: roundsOf[split].length,
    papers: new Set(dealt.map(({ of }) => of.id)).size,
    suppliers: new Set(dealt.map(({ of }) => of.facts.supplier)).size,
    cases: {
      dealt: cases,
      read: dealt.length - withoutAReading,
      unread: withoutAReading,
      leftOut: cases - dealt.length,
    },
    atOnce: Object.fromEntries(
      Object.entries(engines).map(([name, engine]) => [
        name,
        byGroup(by(engine), `${split}/${name}`),
      ]),
    ),
    answers: Object.fromEntries(
      clerks.map((clerk) => [
        clerk,
        byGroup(outcomes(dealt, answers[clerk]), `${split}/${clerk}`),
      ]),
    ),
    questions: Object.fromEntries(
      Object.entries(groups).flatMap(([group, belongs]) => {
        const kept = merged.flatMap((one, at) => (belongs(one) ? [at] : []));
        return kept.length === 0
          ? []
          : [
              [
                group,
                questionsIn(
                  rightly.filter((_, at) => kept.includes(at)),
                  dealt.filter((_, at) => kept.includes(at)),
                ),
              ],
            ];
      }),
    ),
    doubtful: Object.fromEntries(
      [true, false].map((doubtful) => [
        doubtful ? "one is" : "none is",
        tally(
          merged.filter((one) => one.doubtful === doubtful),
          `${split}/doubtful ${String(doubtful)}`,
        ),
      ]),
    ),
    byLayout: Object.fromEntries(
      Object.entries(layouts).flatMap(([layout, seed]) => {
        const members = merged.filter((one) => one.layout === layout);
        return members.length === 0
          ? []
          : [[layout, tally(members, `${split}/the merge/${seed}`)]];
      }),
    ),
    outcomesByLayout: outcomesByLayout(merged),
    decisions,
    papersOneByOne: merged.map(({ id, round, of, found }, at) => ({
      id,
      round,
      case: `${of.decision}: ${of.reasons.join(", ") || "nothing"}`,
      atOnce: said(found),
      asked: waiting(found.reasons).join(", ") || "nothing",
      after: said(rightly[at] ?? found),
    })),
  };
};

const withInterval = ({ right, of, share, byPaper }: Figure): string =>
  share === null || byPaper === null
    ? "none"
    : `${String(right)} of ${String(of)}, ${percent(share)} (${percent(byPaper.lower)} to ${percent(byPaper.upper)})`;

const suppliersInterval = ({ suppliers, bySupplier }: Figure): string =>
  bySupplier === null
    ? "none"
    : suppliers === 1
      ? "one supplier alone"
      : `${percent(bySupplier.lower)} to ${percent(bySupplier.upper)}, ${String(suppliers)}`;

const counted = (found: Record<string, number>): string =>
  Object.entries(found)
    .map(([name, count]) => `${name} ${String(count)}`)
    .join("; ") || "none";

const both = (figure: Figure): string[] => [
  withInterval(figure),
  suppliersInterval(figure),
];

export const summary = (found: Report, gate: Gate): string[] => {
  const { dealt, read, unread: nobody, leftOut } = found.cases;
  const missed = gateLines(
    found.atOnce["the merge"]?.["all"] as Tally,
    found.answers["answers rightly"]?.["all"] as Tally,
    gate,
  ).filter((one) => one.missed);
  return [
    `${String(dealt)} cases: ${String(read)} with a reading, ${String(nobody)} without one, ${String(leftOut)} sealed and left out.`,
    `Gates missed: ${missed.map((one) => `${one.gate}, ${one.figure}`).join("; ") || "none"}.`,
  ];
};

export const table = (found: Report, gate: Gate): string => {
  const merged = found.atOnce["the merge"] ?? {};
  const [cases, missed] = summary(found, gate);
  return `${[
    `# Against the shop's records, on ${found.split}`,
    "",
    `${String(found.papers)} invoices we drew ourselves, ${String(found.suppliers)} suppliers, ${String(found.rounds)} ${found.rounds === 1 ? "set" : "rounds"} of records (docs/reconcile.md). No real document has records. An interval is drawn by paper, each with all its rounds; beside it stands the one by supplier with the number of suppliers.`,
    "",
    cases,
    "",
    `Target for false holds ${percent(gate.target)}, floor for papers decided without a question ${percent(gate.floor)}. ${String(missed)}`,
    "",
    "## The cases that must not go through",
    "",
    "At once, on the merged reading. In doubt: the hold rests on a reading in question. A case is held by its own rule, on hold for something else, a look, or a match. The last two columns have to be nought.",
    "",
    ...rows(
      [
        "Papers",
        "Case",
        "Held by its own rule",
        "By supplier",
        "Of these in doubt",
        "On hold for something else",
        "A look",
        "Its rule did not hold it and is not named",
        "A match",
      ],
      Object.entries(merged).flatMap(([group, { cases }]) =>
        cases.map((one) => [
          group,
          one.rule,
          ...both(one.caught),
          one.inDoubt,
          one.heldByAnother,
          one.looked,
          one.silent,
          one.matched,
        ]),
      ),
    ),
    "",
    "## After the answers",
    "",
    "The one who answers rightly gives the true value of what the rules ask for. The one who can only choose takes the right reading where it is shown and follows one reader where it is not.",
    "",
    ...rows(
      [
        "Clerk",
        "Papers",
        "Bank cases held by their rule",
        "Duplicate cases held by theirs",
        "Not held by their rule, and it is not named",
        "Cases that end in a match",
        "Matches that are none",
        "Right decision",
        "By supplier",
        "Right, for wrong reasons",
        "False holds",
      ],
      Object.entries(found.answers).flatMap(([clerk, byGroup]) =>
        Object.entries(byGroup).map(([group, one]) => [
          clerk,
          group,
          ...one.cases.map(
            ({ caught: { right, of } }) => `${String(right)} of ${String(of)}`,
          ),
          one.cases.reduce((sum, { silent }) => sum + silent, 0),
          one.cases.reduce((sum, { matched }) => sum + matched, 0),
          one.wrongMatches,
          ...both(one.rightDecision),
          one.rightForWrongReasons,
          `${String(one.falseHolds.right)} of ${String(one.falseHolds.of)}`,
        ]),
      ),
    ),
    "",
    "## Beside the engines that know less",
    "",
    ...rows(
      [
        "Given",
        "Papers",
        "Right decision",
        "By supplier",
        "Right, for wrong reasons",
        "Cases held by their own rule",
        "Its rule did not hold it and is not named",
        "Cases that end in a match",
        "Matches that are none",
        "True matches found",
        "False holds",
        "By supplier",
        "Decided without a question",
        "By supplier",
      ],
      Object.entries(found.atOnce).flatMap(([name, byGroup]) =>
        Object.entries(byGroup).map(([group, one]) => [
          name,
          group,
          ...both(one.rightDecision),
          one.rightForWrongReasons,
          `${String(one.cases.reduce((sum, { caught }) => sum + caught.right, 0))} of ${String(one.cases.reduce((sum, { caught }) => sum + caught.of, 0))}`,
          one.cases.reduce((sum, { silent }) => sum + silent, 0),
          one.cases.reduce((sum, { matched }) => sum + matched, 0),
          one.wrongMatches,
          `${String(one.trueMatches.found)} of ${String(one.trueMatches.of)}`,
          ...both(one.falseHolds),
          ...both(one.withoutAQuestion),
        ]),
      ),
    ),
    "",
    "## What holds a paper that need not be held",
    "",
    ...rows(
      [
        "Papers",
        "False holds",
        "By rule",
        "An account in question with one reading that is the record's",
      ],
      Object.entries(merged).map(([group, one]) => [
        group,
        one.falseHolds.right,
        counted(one.falseHoldsByRule),
        one.oneReadingFits,
      ]),
    ),
    "",
    "## What the rules ask",
    "",
    ...rows(
      [
        "Papers",
        "Questions on a paper in the middle, of all it has",
        "At most",
        "Asked for",
        "Neither reading is right",
      ],
      Object.entries(found.questions).map(([group, one]) => [
        group,
        `${String(one.middle)} of ${String(one.onThePaper)}`,
        one.most,
        counted(one.asked),
        counted(one.neitherRight),
      ]),
    ),
    "",
    "## The case and the decision",
    "",
    ...rows(
      ["The case", "Decided at once"],
      Object.entries(found.decisions).map(([name, row]) => [
        name,
        counted(row),
      ]),
    ),
    "",
    "## Papers with a doubtful value among those the rules need",
    "",
    ...rows(
      [
        "Papers",
        "Right decision",
        "By supplier",
        "False holds",
        "By supplier",
        "Matches that are none",
      ],
      Object.entries(found.doubtful).map(([name, one]) => [
        name,
        ...both(one.rightDecision),
        ...both(one.falseHolds),
        one.wrongMatches,
      ]),
    ),
    "",
    "## By layout",
    "",
    "At once, on the merged reading. The three English letterheads stand in every split; the second Vietnamese layout stands in test alone, so on calibration the first is every Vietnamese paper.",
    "",
    ...rows(
      [
        "Layout",
        "Bank cases held by their rule",
        "Duplicate cases held by theirs",
        "Matches that are none",
        "True matches found",
        "Right decision",
        "By supplier",
        "False holds",
        "By supplier",
        "Decided without a question",
        "By supplier",
      ],
      Object.entries(found.byLayout).map(([layout, one]) => [
        layout,
        ...one.cases.map(
          ({ caught: { right, of } }) => `${String(right)} of ${String(of)}`,
        ),
        one.wrongMatches,
        `${String(one.trueMatches.found)} of ${String(one.trueMatches.of)}`,
        ...both(one.rightDecision),
        ...both(one.falseHolds),
        ...both(one.withoutAQuestion),
      ]),
    ),
    "",
    "The outcomes of three rules as the records were dealt, by layout: how many of the papers that carry one are decided rightly.",
    "",
    ...rows(
      ["Rule", "Outcome", ...Object.keys(found.byLayout)],
      [
        ...new Set(
          found.outcomesByLayout.map(
            ({ rule, outcome }) => `${rule}|${outcome}`,
          ),
        ),
      ].map((name) => [
        ...name.split("|"),
        ...Object.keys(found.byLayout).map((layout) => {
          const one = found.outcomesByLayout.find(
            (member) =>
              `${member.rule}|${member.outcome}` === name &&
              member.layout === layout,
          );
          return one === undefined
            ? "none"
            : `${String(one.right)} of ${String(one.of)}`;
        }),
      ]),
    ),
  ].join("\n")}\n`;
};

const gatePath = "evals/reconcile.gate.json";
const recordPath = "evals/reconcile.frozen.json";
const resultPath = (split: Split, kind: "json" | "md"): string =>
  `evals/results/reconcile-${split}.${kind}`;

export const gate = (): Gate => json<Gate>(gatePath);

const writtenWhole = (path: string, data: string): void => {
  writeFileSync(`${path}.part`, data, { flag: "wx" });
  renameSync(`${path}.part`, path);
};

const doors: Record<string, string> = {
  "@fair-copy/core": "core/src/index.ts",
  "@fair-copy/core/reconcile": "core/src/reconcile.ts",
};
const imported = /\bfrom\s+"((?:\.|@fair-copy\/)[^"]+)"/gu;

export const filesBehind = (start: string): string[] => {
  const found = [start];
  for (const path of found) {
    const folder = path.split("/").slice(0, -1).join("/");
    const next = path.endsWith(".ts")
      ? [...text(path).matchAll(imported)].map(([, name = ""]) => {
          const [steps, file] = [
            name.split("../").length - 1,
            name.replace(/^(?:\.\.?\/)+/u, ""),
          ];
          return (
            doors[name] ??
            [
              ...folder.split("/").slice(0, folder.split("/").length - steps),
              file,
            ].join("/")
          );
        })
      : [];
    found.push(...new Set(next.filter((one) => !found.includes(one))));
  }
  return found.sort();
};

const inputs = (["calibration", "test"] as const).flatMap((split) => [
  ...roundsOf[split].flatMap((round) => [seedPath(round), casesPath(round)]),
  ...["generated", "cord", "fatura"].map(
    (source) => `evals/keys/${source}-${split}.json`,
  ),
  ...["extractor-a", "extractor-b"].flatMap((reader) => [
    `evals/predictions/${reader}-${split}.json`,
    `evals/features/${reader}-${split}.json`,
  ]),
]);

type FrozenRecord = Record<string, string>;
export const asItStands = (): FrozenRecord =>
  Object.fromEntries(
    [
      ...filesBehind("tools/reconcile.ts"),
      "core/package.json",
      gatePath,
      ...inputs,
      "docs/golden/readability.json",
    ].map((path) => [path, sha256(text(path))]),
  );

export const moved = (
  kept: FrozenRecord = json<FrozenRecord>(recordPath),
): string[] => {
  const now = asItStands();
  return [...new Set([...Object.keys(kept), ...Object.keys(now)])].filter(
    (path) => kept[path] !== now[path],
  );
};

export const refusal = (
  split: Split,
  isDecided: boolean,
  changed: readonly string[],
): string | null =>
  split !== "test"
    ? null
    : isDecided
      ? `${resultPath("test", "json")} is there already: the test cases are decided once`
      : changed.length > 0
        ? `not the frozen one: ${changed.join(", ")}`
        : null;

const written = (value: unknown, indent = 1): string =>
  `${JSON.stringify(value, null, indent)}\n`;

type Process = { argv: string[]; stdout: { write: (text: string) => void } };
const processWithoutNodeTypes = "node:process";
const { argv, stdout }: Process = await import(processWithoutNodeTypes);

const tabled = (split: Split): void => {
  const found = json<Report>(resultPath(split, "json"));
  stdout.write(`${summary(found, gate()).join("\n")}\n`);
  writtenWhole(resultPath(split, "md"), table(found, gate()));
};

if (argv[1]?.endsWith("tools/reconcile.ts")) {
  const [, , step, split] = argv;
  if (step === "gate") {
    const found = report("calibration");
    writeFileSync(
      gatePath,
      written(gateFrom(found.atOnce["the merge"]?.["all"] as Tally), 2),
    );
  } else if (step === "freeze") {
    writeFileSync(recordPath, written(asItStands(), 2));
  } else if (
    step === "table" &&
    (split === "calibration" || split === "test")
  ) {
    tabled(split);
  } else if (
    step === "judge" &&
    (split === "calibration" || split === "test")
  ) {
    const refused = refusal(
      split,
      existsSync(resultPath(split, "json")),
      split === "test" ? moved() : [],
    );
    if (refused !== null) {
      throw new Error(refused);
    }
    writtenWhole(resultPath(split, "json"), written(report(split)));
    tabled(split);
  } else {
    throw new Error(
      "node tools/reconcile.ts gate | freeze | judge <split> | table <split>",
    );
  }
}
