import { straight } from "../evals/src/bends.ts";
import { readingsOf } from "../evals/src/prediction.ts";
import { scorecards, shown } from "../evals/src/score.ts";
import { block, type Scorecard } from "../evals/src/summary.ts";
import { verdictsOf } from "./judge.ts";
import { checkedPrediction, doubt, entries, threshold } from "./score.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
type Lost = {
  documents: { id: string; source: string; lost: Record<string, string> }[];
};
type Counts = Record<string, number>;
type Group = {
  papers: number;
  whole: number;
  values: number;
  right: number;
  lost: Counts;
  mapper: {
    "lost on perfect words too": number;
    "right on perfect words": number;
  };
  wrong: Counts;
  invented: Counts;
  inventedRows: number;
};
export type Report = { split: string; groups: Record<string, Group> };

const filesWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);

export const parts = [
  "the word was not found",
  "the word was read wrong",
  "the word was read wrong: it holds a letter the model cannot write",
  "the words were right and the mapper failed",
  "the words were right and the paper's language was taken wrongly",
  "the reader gave no result",
  "the label gives no place",
];
const mapperFailed = parts[3] ?? "";
const lostVerdicts = new Set(["wrong", "missing"]);
const heldOut = /^generated-vn2-/u;

const cardsOf = (path: string, split: string): Scorecard[] => {
  const members = entries().filter((entry) => entry.split === split);
  return scorecards(
    members,
    readingsOf(checkedPrediction(path)),
    doubt(),
    threshold,
  );
};

const groups: Record<string, (card: Scorecard) => boolean> = {
  "all papers": () => true,
  "our papers": (card) => card.source === "generated",
  "our held-out layout": (card) => heldOut.test(card.id),
  "CORD, possibly seen in training": (card) => card.source === "cord",
  FATURA: (card) => card.source === "fatura",
};

const fieldOf = (path: string): string =>
  path.startsWith("row-") ? `line ${path.split("-")[2] ?? ""}` : path;

const add = (counts: Counts, name: string): void => {
  counts[name] = (counts[name] ?? 0) + 1;
};

const ordered = (counts: Counts): Counts =>
  Object.fromEntries(
    Object.entries(counts).sort(
      ([one, less], [other, more]) =>
        Number(other === "total") - Number(one === "total") ||
        more - less ||
        (one < other ? -1 : 1),
    ),
  );

export const lossReport = (split: string): Report => {
  const cards = cardsOf(`evals/predictions/extractor-a-${split}.json`, split);
  const perfect = new Map(
    cardsOf(
      `evals/predictions/oracle-words-our-rules-${split}.json`,
      split,
    ).map((card) => [card.id, new Map(verdictsOf(card.scored))]),
  );
  const kept = JSON.parse(
    readFileSync(`evals/losses/extractor-a-${split}.json`, "utf8"),
  ) as Lost;
  const causes = new Map(kept.documents.map((one) => [one.id, one.lost]));
  const found = Object.entries(groups).flatMap(([name, belongs]) => {
    const members = cards.filter(belongs);
    if (members.length === 0) {
      return [];
    }
    const group: Group = {
      papers: members.length,
      whole: members.filter((card) => card.scored.whole).length,
      values: 0,
      right: 0,
      lost: Object.fromEntries(parts.map((part) => [part, 0])),
      mapper: { "lost on perfect words too": 0, "right on perfect words": 0 },
      wrong: {},
      invented: {},
      inventedRows: 0,
    };
    for (const card of members) {
      group.inventedRows += card.scored.rows.invented;
      for (const [path, verdict] of verdictsOf(card.scored)) {
        if (verdict === "right" || lostVerdicts.has(verdict)) {
          group.values += 1;
        }
        if (verdict === "right") {
          group.right += 1;
        }
        if (verdict === "wrong") {
          add(group.wrong, fieldOf(path));
        }
        if (verdict === "invented") {
          add(group.invented, fieldOf(path));
        }
        if (lostVerdicts.has(verdict)) {
          const cause = causes.get(card.id)?.[path];
          if (cause === undefined || !parts.includes(cause)) {
            throw new Error(`${card.id} ${path}: a loss without a cause`);
          }
          add(group.lost, cause);
          if (cause === mapperFailed) {
            const other = perfect.get(card.id)?.get(path) ?? "missing";
            group.mapper[
              lostVerdicts.has(other)
                ? "lost on perfect words too"
                : "right on perfect words"
            ] += 1;
          }
        }
      }
    }
    group.wrong = ordered(group.wrong);
    group.invented = ordered(group.invented);
    return [[name, group] as const];
  });
  return { split, groups: Object.fromEntries(found) };
};

const heldOutTable = (split: string): string[] => {
  const cards = cardsOf(`evals/predictions/extractor-a-${split}.json`, split);
  const own = cards.filter((card) => card.source === "generated");
  const alone = own.filter((card) => heldOut.test(card.id));
  if (alone.length === 0) {
    return [];
  }
  const ours = block(
    own,
    `extractor A, ${split}/${split}/source generated`,
    straight,
  );
  const theirs = block(
    alone,
    `extractor A, ${split}/${split}/held out`,
    straight,
  );
  return [
    "",
    "## Our papers, and beside them the layout no rule has seen",
    "",
    `| Figure | Our papers (${String(own.length)}) | The held-out layout alone (${String(alone.length)}) |`,
    "| --- | --- | --- |",
    `| all values | ${shown(ours.values)} | ${shown(theirs.values)} |`,
    `| papers wholly right | ${shown(ours.whole)} | ${shown(theirs.whole)} |`,
    ...Object.entries(ours.fields).map(([field, figure]) => {
      const beside = theirs.fields[field];
      return `| ${field} | ${shown(figure)} | ${beside === undefined ? "not on it" : shown(beside)} |`;
    }),
  ];
};

export const lossTable = (report: Report): string => {
  const names = Object.keys(report.groups);
  const row = (
    title: string,
    cell: (group: Group) => number | string,
  ): string =>
    `| ${title} | ${names
      .map((name) => {
        const group = report.groups[name];
        return group === undefined ? "" : String(cell(group));
      })
      .join(" | ")} |`;
  const fields = (which: "wrong" | "invented"): string[] =>
    Object.keys(report.groups["all papers"]?.[which] ?? {});
  const head = [
    `| | ${names.join(" | ")} |`,
    `|${" --- |".repeat(names.length + 1)}`,
  ];
  return `${[
    `# Extractor A on ${report.split}: what it loses, and what it makes up`,
    "",
    "Every value a person can read on the paper that A has wrong or leaves out, by the first cause of the rule in docs/extractor-a.md. Made again from the committed readings by `node tools/losses.ts`.",
    "",
    "## What the losses are made of",
    "",
    ...head,
    row("papers", (group) => group.papers),
    row("papers wholly right", (group) => group.whole),
    row("values on them", (group) => group.values),
    row("values right", (group) => group.right),
    ...parts.map((part) => row(part, (group) => group.lost[part] ?? 0)),
    row(
      "of the mapper's: lost on perfect words too",
      (group) => group.mapper["lost on perfect words too"],
    ),
    row(
      "of the mapper's: right on perfect words",
      (group) => group.mapper["right on perfect words"],
    ),
    "",
    "## What A gives that is not so",
    "",
    ...head,
    ...fields("wrong").map((field) =>
      row(`${field}: a wrong value`, (group) => group.wrong[field] ?? 0),
    ),
    ...fields("invented").map((field) =>
      row(
        `${field}: given where the paper has none`,
        (group) => group.invented[field] ?? 0,
      ),
    ),
    row("lines made up", (group) => group.inventedRows),
    ...heldOutTable(report.split),
  ].join("\n")}\n`;
};

const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/losses.ts")) {
  for (const split of argv.slice(2)) {
    const report = lossReport(split);
    const path = `evals/results/extractor-a-${split}-losses`;
    writeFileSync(`${path}.json`, `${JSON.stringify(report, null, 1)}\n`);
    writeFileSync(`${path}.md`, lossTable(report));
  }
}
