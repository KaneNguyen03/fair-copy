import { readingsOf } from "../evals/src/prediction.ts";
import { type KeyEntry, scorecards } from "../evals/src/score.ts";
import { checkedPrediction, doubt, entries, threshold } from "./score.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);

type Features = {
  features: string[];
  documents: { id: string; fields: Record<string, number[]> }[];
};
type Value = { verdict: string; figures: number[]; flagged: boolean };
type Group = {
  given: Record<string, number>;
  marked: Record<string, number>;
  ahead: Record<string, Record<string, number | null>>;
  caught: Record<string, Record<string, number>>;
};
export type Report = { split: string; groups: Record<string, Group> };

const probabilities = 3;
export const keptOfRight = 0.95;
const faults = ["wrong", "invented"];
const verdicts = ["right", ...faults];

const groups: Record<string, (entry: KeyEntry) => boolean> = {
  "our papers": (entry) => entry.source === "generated",
  "CORD, possibly seen in training": (entry) => entry.source === "cord",
  FATURA: (entry) => entry.source === "fatura",
};

export const inOrder = (
  higher: readonly number[],
  lower: readonly number[],
): number | null => {
  if (higher.length === 0 || lower.length === 0) {
    return null;
  }
  const won = higher.reduce(
    (sum, one) =>
      sum +
      lower.filter((other) => other < one).length +
      lower.filter((other) => other === one).length / 2,
    0,
  );
  return Math.round((won / (higher.length * lower.length)) * 1000) / 1000;
};

export const bound = (right: readonly number[]): number =>
  [...right].sort((one, other) => one - other)[
    Math.floor(right.length * (1 - keptOfRight))
  ] ?? 0;

const grouped = (values: readonly Value[], names: readonly string[]): Group => {
  const of = (verdict: string): Value[] =>
    values.filter((value) => value.verdict === verdict);
  const figures = (verdict: string, at: number): number[] =>
    of(verdict).map((value) => value.figures[at] ?? 0);
  const over = <T>(what: (at: number) => T): Record<string, T> =>
    Object.fromEntries(
      names.slice(0, probabilities).map((name, at) => [name, what(at)]),
    );
  return {
    given: Object.fromEntries(
      verdicts.map((verdict) => [verdict, of(verdict).length]),
    ),
    marked: Object.fromEntries(
      verdicts.map((verdict) => [
        verdict,
        of(verdict).filter((value) => value.flagged).length,
      ]),
    ),
    ahead: over((at) =>
      Object.fromEntries(
        faults.map((fault) => [
          fault,
          inOrder(figures("right", at), figures(fault, at)),
        ]),
      ),
    ),
    caught: over((at) => {
      const least = bound(figures("right", at));
      return Object.fromEntries(
        verdicts.map((verdict) => [
          verdict,
          figures(verdict, at).filter((figure) => figure < least).length,
        ]),
      );
    }),
  };
};

export const signals = (split: string): Report => {
  const prediction = checkedPrediction(
    `evals/predictions/extractor-b-${split}.json`,
  );
  const kept = JSON.parse(
    readFileSync(`evals/features/extractor-b-${split}.json`, "utf8"),
  ) as Features;
  const figures = new Map(kept.documents.map((one) => [one.id, one.fields]));
  const readings = readingsOf(prediction);
  const members = entries().filter((entry) => entry.split === split);
  const cards = scorecards(members, readings, doubt(), threshold);
  const valuesOf = (entry: KeyEntry): Value[] => {
    const flagged = new Set(readings.get(entry.id)?.flagged ?? []);
    const values =
      cards.find((card) => card.id === entry.id)?.scored.values ?? [];
    return values.flatMap(({ path, verdict }) => {
      const own = figures.get(entry.id)?.[path];
      return verdicts.includes(verdict) && own !== undefined
        ? [{ verdict, figures: own, flagged: flagged.has(path) }]
        : [];
    });
  };
  return {
    split,
    groups: Object.fromEntries(
      Object.entries(groups).map(([name, belongs]) => [
        name,
        grouped(members.filter(belongs).flatMap(valuesOf), kept.features),
      ]),
    ),
  };
};

export const signalsTable = (report: Report): string => {
  const line = (cells: (string | number)[]): string =>
    `| ${cells.map(String).join(" | ")} |`;
  return `${[
    `# Does anything in B's answer say that a value is wrong? ${report.split}`,
    "",
    `"In order" is how often, of a right value and a wrong or invented one drawn at random, the right one has the higher probability: 1 always, 0.5 a coin. "Below the bound" counts the values under the probability that keeps ${String(keptOfRight * 100)}% of the right ones; the bound is drawn on this same split and is no threshold for use. "Marked" counts the values a rule of core flags. A value given on a line the key does not hold is not among them.`,
    ...Object.entries(report.groups).flatMap(([name, group]) => [
      "",
      `## ${name}: ${verdicts.map((verdict) => `${String(group.given[verdict])} ${verdict}`).join(", ")}`,
      "",
      line([
        "Figure",
        ...faults.map((fault) => `right and ${fault}, in order`),
        ...verdicts.map((verdict) => `${verdict}, below the bound`),
      ]),
      line(["---", ...faults, ...verdicts].map(() => "---")),
      ...Object.entries(group.ahead).map(([figure, ahead]) =>
        line([
          figure,
          ...faults.map((fault) => ahead[fault] ?? "none"),
          ...verdicts.map((verdict) => group.caught[figure]?.[verdict] ?? 0),
        ]),
      ),
      line([
        "a rule of core",
        ...faults.map(() => ""),
        ...verdicts.map((verdict) => group.marked[verdict] ?? 0),
      ]),
    ]),
  ].join("\n")}\n`;
};

const processWithoutNodeTypes = "node:process";
const { argv }: { argv: string[] } = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/signals.ts")) {
  for (const split of argv.slice(2)) {
    const report = signals(split);
    const path = `evals/results/signals-${split}`;
    writeFileSync(`${path}.json`, `${JSON.stringify(report, null, 1)}\n`);
    writeFileSync(`${path}.md`, signalsTable(report));
  }
}
