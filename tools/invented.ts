import type { Document } from "@fair-copy/core";
import { straight } from "../evals/src/bends.ts";
import {
  type AnyField,
  cellKinds,
  cellNames,
  fieldKinds,
  fieldNames,
  judge,
  type Kind,
} from "../evals/src/fields.ts";
import { readingsOf } from "../evals/src/prediction.ts";
import { type Row, scoreRows } from "../evals/src/rows.ts";
import type { KeyEntry } from "../evals/src/score.ts";
import { checkedPrediction, doubt, entries } from "./score.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);

export const kinds = [
  "right",
  "right, printed otherwise",
  "another value of the paper, where one is printed",
  "another value of the paper, where none is printed",
  "not on the paper, where one is printed",
  "not on the paper, where none is printed",
  "not judged, on the paper",
  "not judged, not on the paper",
] as const;
type Sort = (typeof kinds)[number];
export type Given = { field: string; sort: Sort };
type Counts = Record<Sort, number>;
type Group = {
  papers: number;
  leftOut?: string[];
  fields: Record<string, Counts>;
};
export type Report = {
  split: string;
  readers: Record<string, Record<string, Group>>;
};
export type Absent = {
  leftOut?: string[];
  documents: { id: string; paths: string[] }[];
};

const nothing: AnyField = { status: "not-looked-for" };
const empty: AnyField = { status: "absent" };

const rowsOf = (document: Document): Row[] =>
  document.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Row[])
    : [];

export const sortOf = (
  kind: Kind,
  truth: AnyField,
  given: AnyField,
  doubtful: boolean,
  printed: boolean,
): Sort => {
  const { verdict } = judge(kind, truth, given, doubtful, straight);
  if (verdict === "right") {
    return printed ? "right" : "right, printed otherwise";
  }
  if (truth.status === "absent") {
    return printed
      ? "another value of the paper, where none is printed"
      : "not on the paper, where none is printed";
  }
  if (verdict === "wrong" || verdict === "missing") {
    return printed
      ? "another value of the paper, where one is printed"
      : "not on the paper, where one is printed";
  }
  return printed ? "not judged, on the paper" : "not judged, not on the paper";
};

export const givenOn = (
  entry: KeyEntry,
  document: Document,
  notPrinted: ReadonlySet<string>,
  doubtful: ReadonlySet<string>,
): Given[] => {
  const header = fieldNames.flatMap((name) => {
    const given = document.fields[name] as AnyField;
    return given.status === "read"
      ? [
          {
            field: name,
            sort: sortOf(
              fieldKinds[name],
              entry.truth.fields[name] as AnyField,
              given,
              doubtful.has(name),
              !notPrinted.has(name),
            ),
          },
        ]
      : [];
  });
  const truth = rowsOf(entry.truth);
  const rows = rowsOf(document);
  const pairs = scoreRows(truth, rows, doubtful, straight).truth.map(
    ({ pair }) => pair,
  );
  const listed = entry.truth.lineItems.status !== "not-looked-for";
  const cells = rows.flatMap((row, index) => {
    const at = pairs.indexOf(index);
    return cellNames.flatMap((cell) => {
      const given = row[cell] ?? nothing;
      return given.status === "read"
        ? [
            {
              field: `lineItems.${cell}`,
              sort: sortOf(
                cellKinds[cell],
                at === -1
                  ? listed
                    ? empty
                    : nothing
                  : (truth[at]?.[cell] ?? nothing),
                given,
                doubtful.has(`row-${String(at)}-${cell}`),
                !notPrinted.has(`lineItems.${String(index)}.${cell}`),
              ),
            },
          ]
        : [];
    });
  });
  return [...header, ...cells];
};

const groups: Record<string, (entry: KeyEntry) => boolean> = {
  "our papers": (entry) => entry.source === "generated",
  "our held-out layout": (entry) => /^generated-vn2-/u.test(entry.id),
  "our Vietnamese papers": (entry) =>
    entry.source === "generated" && entry.language === "vi",
  FATURA: (entry) => entry.source === "fatura",
};
const everyField = [
  "total",
  ...fieldNames.filter((name) => name !== "total"),
  ...cellNames.map((name) => `lineItems.${name}`),
];

const counted = (given: readonly Given[]): Counts =>
  Object.fromEntries(
    kinds.map((sort) => [
      sort,
      given.filter((one) => one.sort === sort).length,
    ]),
  ) as Counts;

export const heldTo = (
  reader: string,
  split: string,
  kept: Absent,
): Record<string, Group> => {
  const readings = readingsOf(
    checkedPrediction(`evals/predictions/extractor-${reader}-${split}.json`),
  );
  const absent = new Map(
    kept.documents.map(({ id, paths }) => [id, new Set(paths)]),
  );
  const away = new Set(kept.leftOut ?? []);
  const doubtful = doubt();
  const every = entries().filter(
    (entry) => entry.split === split && entry.source !== "cord",
  );
  const papers = every
    .filter((entry) => !away.has(entry.id))
    .map((entry) => {
      const document = readings.get(entry.id)?.document ?? null;
      const notPrinted = absent.get(entry.id);
      if ((document === null) !== (notPrinted === undefined)) {
        throw new Error(`${entry.id}: its values were not held to its paper`);
      }
      return {
        entry,
        given:
          document === null || notPrinted === undefined
            ? []
            : givenOn(
                entry,
                document,
                notPrinted,
                doubtful.get(entry.id) ?? new Set(),
              ),
      };
    });
  return Object.fromEntries(
    Object.entries(groups).flatMap(([name, belongs]) => {
      const members = papers.filter(({ entry }) => belongs(entry));
      const given = members.flatMap((paper) => paper.given);
      const leftOut = every
        .filter((entry) => belongs(entry) && away.has(entry.id))
        .map((entry) => entry.id);
      return members.length === 0
        ? []
        : [
            [
              name,
              {
                papers: members.length,
                ...(leftOut.length > 0 ? { leftOut } : {}),
                fields: Object.fromEntries(
                  everyField
                    .filter((field) => given.some((one) => one.field === field))
                    .map((field) => [
                      field,
                      counted(given.filter((one) => one.field === field)),
                    ]),
                ),
              },
            ],
          ];
    }),
  );
};

const reported = (reader: string, split: string): Record<string, Group> =>
  heldTo(
    reader,
    split,
    JSON.parse(
      readFileSync(`evals/invented/extractor-${reader}-${split}.json`, "utf8"),
    ) as Absent,
  );

export const inventedReport = (split: string): Report => ({
  split,
  readers: { A: reported("a", split), B: reported("b", split) },
});

const sum = (all: readonly Counts[], sort: Sort): number =>
  all.reduce((total, counts) => total + counts[sort], 0);

export const inventedTable = (report: Report): string => {
  const line = (cells: (string | number)[]): string =>
    `| ${cells.map(String).join(" | ")} |`;
  const head = [
    line(["Field", "Given", ...kinds.map((sort) => sort)]),
    line(["---", "---", ...kinds.map(() => "---")]),
  ];
  const row = (title: string, all: readonly Counts[]): string => {
    const counts = kinds.map((sort) => sum(all, sort));
    return line([
      title,
      counts.reduce((total, count) => total + count, 0),
      ...counts,
    ]);
  };
  return `${[
    `# What A and B give on ${report.split}, held to the words of the paper`,
    "",
    "Every value a reader gives on our papers and on FATURA, by whether the scorer calls it right and whether each of its words is printed on that paper (docs/extractor-b.md, the rule for what is on the paper). The receipts of CORD are left out: their label holds a part of their words only.",
    ...Object.keys(groups).flatMap((name) => {
      const [a, b] = [report.readers["A"]?.[name], report.readers["B"]?.[name]];
      if (a === undefined || b === undefined) {
        return [];
      }
      return [
        "",
        `## ${name}: ${String(b.papers)} papers`,
        "",
        ...(b.leftOut === undefined
          ? []
          : [
              `Left out of B's count, since A has no reading of them and nobody can say what is printed there: ${b.leftOut.join(", ")}.`,
              "",
            ]),
        ...head,
        row("all, extractor A", Object.values(a.fields)),
        row("all, extractor B", Object.values(b.fields)),
        ...Object.entries(b.fields).map(([field, counts]) =>
          row(`${field}, B`, [counts]),
        ),
      ];
    }),
  ].join("\n")}\n`;
};

const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/invented.ts")) {
  for (const split of argv.slice(2)) {
    const report = inventedReport(split);
    const path = `evals/results/invented-${split}`;
    writeFileSync(`${path}.json`, `${JSON.stringify(report, null, 1)}\n`);
    writeFileSync(`${path}.md`, inventedTable(report));
  }
}
