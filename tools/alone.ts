import { straight } from "../evals/src/bends.ts";
import { aim, type Paper } from "../evals/src/choice.ts";
import { scoreDocument } from "../evals/src/document.ts";
import type { Unit } from "../evals/src/intervals.ts";
import { type Figure, figure } from "../evals/src/summary.ts";
import { papersOf } from "./merge.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);
declare const process: { argv: string[] };

export const alonePath = "evals/results/alone-calibration";
export const parts = 5;

export const scores = {
  a: {
    "lowest score of its lines": ([lowest = 0]: readonly number[]) => lowest,
    "mean score of its lines": ([, mean = 0]: readonly number[]) => mean,
  },
  b: {
    "lowest probability inside it": ([lowest = 0]: readonly number[]) => lowest,
    "mean probability inside it": ([, mean = 0]: readonly number[]) => mean,
    "probability that it opens": ([, , opens = 0]: readonly number[]) => opens,
    "the lower of the lowest and of its opening": ([
      lowest = 0,
      ,
      opens = 0,
    ]: readonly number[]) => Math.min(lowest, opens),
  },
} as const;
export type ReaderName = keyof typeof scores;

const slices = {
  "all papers": () => true,
  "our papers": (source: string) => source === "generated",
  "CORD, possibly seen in training": (source: string) => source === "cord",
  FATURA: (source: string) => source === "fatura",
} as const;
type Slice = keyof typeof slices;

export type Given = { figures: readonly number[]; right: boolean };
export type Read = {
  source: string;
  language: string;
  group: string;
  printed: number;
  given: readonly Given[];
};
type Scored = { score: number; right: boolean };

const printed = new Set(["right", "wrong", "missing"]);
const faulty = new Set(["wrong", "invented"]);

export const readBy = (reader: ReaderName, paper: Paper): Read => {
  const { document, figures } = paper[reader];
  const { values, stray } = scoreDocument(
    paper.entry.truth,
    { document, confidence: {}, flagged: [] },
    paper.doubtful,
    1,
    straight,
  );
  const given = (path: string, right: boolean): Given => ({
    figures: figures[path] ?? [],
    right,
  });
  return {
    source: paper.entry.source,
    language: paper.entry.language,
    group: paper.group,
    printed: values.filter(({ verdict }) => printed.has(verdict)).length,
    given: [
      ...values
        .filter(({ verdict }) => verdict === "right" || faulty.has(verdict))
        .map(({ path, verdict }) => given(path, verdict === "right")),
      ...stray.map(({ path }) => given(path, false)),
    ],
  };
};

export const boundOf = (values: readonly Scored[]): number | null => {
  const falling = [...values].sort((one, other) => other.score - one.score);
  let [right, faults, most] = [0, 0, 0];
  let bound: number | null = null;
  for (const [at, one] of falling.entries()) {
    right += one.right ? 1 : 0;
    faults += one.right ? 0 : 1;
    const isWhole = falling[at + 1]?.score !== one.score;
    if (isWhole && right > most && faults / (right + faults) <= aim) {
      [most, bound] = [right, one.score];
    }
  }
  return bound;
};

export const partsOf = (
  papers: readonly Pick<Read, "source" | "group">[],
): Map<string, number> => {
  const sizes = new Map<string, { source: string; papers: number }>();
  for (const { source, group } of papers) {
    const { papers: before } = sizes.get(group) ?? { papers: 0 };
    sizes.set(group, { source, papers: before + 1 });
  }
  const held = new Map<string, number[]>();
  return new Map(
    [...sizes]
      .sort(
        ([one, { papers: size }], [other, { papers: otherSize }]) =>
          otherSize - size || (one < other ? -1 : 1),
      )
      .map(([group, { source, papers: size }]) => {
        const all = held.get(source) ?? new Array<number>(parts).fill(0);
        const part = all.indexOf(Math.min(...all));
        held.set(
          source,
          all.map((one, at) => (at === part ? one + size : one)),
        );
        return [group, part] as const;
      }),
  );
};

type Outcome = { passes: Figure; faults: Figure };
export type Row = {
  reader: ReaderName;
  score: string;
  drawnOn: "all papers" | "its own source";
  papers: Slice;
  bounds: { parts: (number | null)[]; whole: number | null };
  inParts: Outcome;
  onTheSame: Outcome;
};
export type GroupOfOurs = Outcome & {
  papers: number;
  languages: string[];
  bound: number | null;
};
export type Alone = {
  split: "calibration";
  aim: number;
  parts: Record<string, number[]>;
  rows: Row[];
  aOnOurGroups: GroupOfOurs[];
};

const shareOf = (units: readonly Unit[], name: string): Figure => {
  const counted = units.filter(({ of }) => of > 0);
  return figure(
    new Map(counted.map((unit, at) => [String(at), [unit]])),
    counted.length,
    false,
    `alone/${name}`,
    straight,
    counted,
  );
};

type ScoreOf = (figures: readonly number[]) => number;

const outcomeOf = (
  papers: readonly Read[],
  score: ScoreOf,
  boundFor: (one: Read) => number | null,
  name: string,
): Outcome => {
  const counts = papers.map((one) => {
    const least = boundFor(one) ?? Number.POSITIVE_INFINITY;
    const passing = one.given.filter(({ figures }) => score(figures) >= least);
    const right = passing.filter((value) => value.right).length;
    return { right, passing: passing.length, printed: one.printed };
  });
  return {
    passes: shareOf(
      counts.map((one) => ({ right: one.right, of: one.printed })),
      `${name}/passes`,
    ),
    faults: shareOf(
      counts.map(({ right, passing }) => ({
        right: passing - right,
        of: passing,
      })),
      `${name}/faults`,
    ),
  };
};

const lowestOfA = "lowest score of its lines";

export const groupsOfOurs = (
  papers: readonly Read[],
  { bounds }: Pick<Row, "bounds">,
): GroupOfOurs[] => {
  const part = partsOf(papers);
  const ours = papers.filter(({ source }) => source === "generated");
  return [...new Set(ours.map(({ group }) => group))]
    .map((name) => {
      const members = ours.filter(({ group }) => group === name);
      const bound = bounds.parts[part.get(name) ?? 0] ?? null;
      return {
        papers: members.length,
        languages: [...new Set(members.map(({ language }) => language))].sort(),
        bound,
        ...outcomeOf(
          members,
          scores.a[lowestOfA],
          () => bound,
          `a/${lowestOfA}/our groups/${String(members.length)}`,
        ),
      };
    })
    .sort((one, other) => other.papers - one.papers);
};

export const rowOf = (
  papers: readonly Read[],
  score: ScoreOf,
  {
    drawnOn,
    papers: slice,
    ...names
  }: Omit<Row, "bounds" | "inParts" | "onTheSame">,
): Row => {
  const part = partsOf(papers);
  const isRead = slices[slice];
  const isDrawnOn = drawnOn === "all papers" ? () => true : isRead;
  const drawn = papers.filter(({ source }) => isDrawnOn(source));
  const bound = (from: readonly Read[]): number | null =>
    boundOf(
      from.flatMap(({ given }) =>
        given.map(({ figures, right }) => ({ score: score(figures), right })),
      ),
    );
  const bounds = {
    parts: Array.from({ length: parts }, (_, at) =>
      bound(drawn.filter(({ group }) => part.get(group) !== at)),
    ),
    whole: bound(drawn),
  };
  const outcome = (of: (one: Read) => number | null, name: string): Outcome =>
    outcomeOf(
      papers.filter(({ source }) => isRead(source)),
      score,
      of,
      `${names.reader}/${names.score}/${drawnOn}/${slice}/${name}`,
    );
  return {
    ...names,
    drawnOn,
    papers: slice,
    bounds,
    inParts: outcome(
      ({ group }) => bounds.parts[part.get(group) ?? 0] ?? null,
      "in parts",
    ),
    onTheSame: outcome(() => bounds.whole, "on the same"),
  };
};

const readings = (): Record<ReaderName, Read[]> => {
  const papers = papersOf("calibration");
  return {
    a: papers.map((paper) => readBy("a", paper)),
    b: papers.map((paper) => readBy("b", paper)),
  };
};

export const alone = (): Alone => {
  const read = readings();
  const part = partsOf(read.a);
  const held: Record<string, number[]> = {};
  for (const { source, group } of read.a) {
    const all = (held[source] ??= new Array<number>(parts).fill(0));
    const at = part.get(group) ?? 0;
    all[at] = (all[at] ?? 0) + 1;
  }
  const names = Object.keys(slices) as Slice[];
  const rows = (Object.keys(scores) as ReaderName[]).flatMap((reader) =>
    Object.entries(scores[reader]).flatMap(([name, score]) => [
      ...names.map((papers) =>
        rowOf(read[reader], score, {
          reader,
          score: name,
          drawnOn: "all papers",
          papers,
        }),
      ),
      ...names.slice(1).map((papers) =>
        rowOf(read[reader], score, {
          reader,
          score: name,
          drawnOn: "its own source",
          papers,
        }),
      ),
    ]),
  );
  const ownOfOurs = rowOf(read.a, scores.a[lowestOfA], {
    reader: "a",
    score: lowestOfA,
    drawnOn: "its own source",
    papers: "our papers",
  });
  return {
    split: "calibration",
    aim,
    parts: held,
    rows,
    aOnOurGroups: groupsOfOurs(read.a, ownOfOurs),
  };
};

type Both = {
  groups: Record<string, { coverage: Figure; faultAmongAccepted: Figure }>;
};

const percent = (share: number): string => `${(share * 100).toFixed(1)}%`;

const said = ({ right, of, interval }: Figure): string =>
  of === 0
    ? "nothing passes"
    : interval === null
      ? `${String(right)} of ${String(of)}, too few to print`
      : `${percent(right / of)}, ${String(right)} of ${String(of)} (${percent(interval.lower)} to ${percent(interval.upper)})`;

const line = (cells: readonly string[]): string => `| ${cells.join(" | ")} |`;

export const aloneTable = ({
  aim: most,
  parts: held,
  rows,
  aOnOurGroups,
}: Alone): string => {
  const both = JSON.parse(
    readFileSync("evals/results/confidence-calibration.json", "utf8"),
  ) as Both;
  const heads = [
    "Threshold drawn on",
    "Papers",
    "Passes, read in parts",
    "At fault of it",
    "Passes, drawn on the same papers",
    "At fault of it",
    "Thresholds of the five parts, and of all",
  ];
  const sections = [
    ...new Set(rows.map(({ reader, score }) => `${reader}|${score}`)),
  ];
  return `${[
    "# What one reader alone could let pass, on calibration",
    "",
    `By its own scores, with at most ${percent(most)} of what passes at fault. How a threshold is drawn stands in docs/merge.md, "One reader alone". "In parts" is the figure to go by: each paper is read by the threshold of the other four parts. "Drawn on the same papers" is the kinder one. A share of what passes is the right values that pass, of all that are printed. Made by \`node tools/alone.ts\`.`,
    "",
    `Papers in each part: ${Object.entries(held)
      .map(([source, counts]) => `${source} ${counts.join(", ")}`)
      .join("; ")}.`,
    "",
    "## Both readers, as the merge lets pass",
    "",
    line(["Papers", "Passes", "At fault of it"]),
    line(["---", "---", "---"]),
    ...Object.keys(slices).map((name) => {
      const group = both.groups[name];
      return line([
        name,
        ...(group === undefined
          ? []
          : [said(group.coverage), said(group.faultAmongAccepted)]),
      ]);
    }),
    ...sections.flatMap((section) => {
      const [reader = "", score = ""] = section.split("|");
      return [
        "",
        `## ${reader.toUpperCase()} alone, by the ${score}`.replace(
          "by the the",
          "by the",
        ),
        "",
        line(heads),
        line(heads.map(() => "---")),
        ...rows
          .filter((row) => row.reader === reader && row.score === score)
          .map((row) =>
            line([
              row.drawnOn,
              row.papers,
              said(row.inParts.passes),
              said(row.inParts.faults),
              said(row.onTheSame.passes),
              said(row.onTheSame.faults),
              [...row.bounds.parts, row.bounds.whole]
                .map((bound) => (bound === null ? "none" : String(bound)))
                .join(", "),
            ]),
          ),
      ];
    }),
    "",
    "## A alone on our papers, group by group",
    "",
    "By the lowest score of its lines and the threshold of our own papers, read in parts. A group holds the papers that share a supplier or a buyer, and its threshold is drawn without it.",
    "",
    line(["Papers", "Language", "Threshold", "Passes", "At fault of it"]),
    line(["---", "---", "---", "---", "---"]),
    ...aOnOurGroups.map(({ papers, languages, bound, passes, faults }) =>
      line([
        String(papers),
        languages.join(", "),
        String(bound ?? "none"),
        said(passes),
        said(faults),
      ]),
    ),
  ].join("\n")}\n`;
};

if (process.argv[1]?.endsWith("tools/alone.ts")) {
  const report = alone();
  writeFileSync(`${alonePath}.json`, `${JSON.stringify(report, null, 1)}\n`);
  writeFileSync(`${alonePath}.md`, aloneTable(report));
}
