import type { Document } from "@fair-copy/core";
import { type Bends, straight } from "./bends.ts";
import { type Reading, scoreDocument } from "./document.ts";
import {
  type Block,
  block,
  type Figure,
  fieldOrder,
  type Scorecard,
  slices,
} from "./summary.ts";

export type KeyEntry = {
  id: string;
  source: string;
  split: string;
  language: string;
  damage: { kind: string; level: string } | null;
  supplier: string;
  buyer: string;
  fit: boolean;
  truth: Document;
};

export type Key = {
  source: string;
  split: string;
  attribution: string;
  documents: KeyEntry[];
};

export type Readability = {
  documents: { id: string; values: Record<string, [boolean, boolean]> }[];
};

export type Basis = {
  keys: Record<string, string>;
  readability: string;
  threshold: number;
};

export type Origin = { prediction: string; sha256: string } | { made: string };

export type Results = {
  reader: string;
  threshold: number;
  basis?: Basis;
  origin?: Origin;
  splits: Record<
    string,
    {
      documents: number;
      withoutReading: number;
      blocks: Record<string, Block>;
    }
  >;
};

export const doubtOf = (readability: Readability): Map<string, Set<string>> =>
  new Map(
    readability.documents.map((document) => [
      document.id,
      new Set(
        Object.entries(document.values).flatMap(([key, [, doubtful]]) =>
          doubtful ? [key] : [],
        ),
      ),
    ]),
  );

export const fitting = (entries: readonly KeyEntry[]): KeyEntry[] =>
  entries.filter((entry) => entry.fit);

const silence: Reading = { document: null, confidence: {}, flagged: [] };

export const splitsOf = (entries: readonly KeyEntry[]): string[] =>
  [...new Set(entries.map((entry) => entry.split))].sort();

export const scorecards = (
  members: readonly KeyEntry[],
  readings: ReadonlyMap<string, Reading>,
  doubt: ReadonlyMap<string, ReadonlySet<string>>,
  threshold: number,
  bends: Bends = straight,
): Scorecard[] =>
  members.map((entry) => ({
    id: entry.id,
    source: entry.source,
    language: entry.language,
    damage: entry.damage,
    supplier: entry.supplier,
    buyer: entry.buyer,
    scored: scoreDocument(
      entry.truth,
      readings.get(entry.id) ?? silence,
      doubt.get(entry.id) ?? new Set(),
      threshold,
      bends,
    ),
  }));

export const scoreRun = (
  reader: string,
  entries: readonly KeyEntry[],
  readings: ReadonlyMap<string, Reading>,
  doubt: ReadonlyMap<string, ReadonlySet<string>>,
  threshold: number,
  bends: Bends = straight,
): Results => {
  const splits: Results["splits"] = {};
  for (const split of splitsOf(entries)) {
    const members = entries.filter((entry) => entry.split === split);
    const read = bends.has("document without a reading dropped")
      ? members.filter((entry) => readings.has(entry.id))
      : members;
    const cards = scorecards(read, readings, doubt, threshold, bends);
    splits[split] = {
      documents: members.length,
      withoutReading: members.filter(
        (entry) => (readings.get(entry.id) ?? silence).document === null,
      ).length,
      blocks: Object.fromEntries(
        slices(cards).map(([name, members]) => [
          name,
          block(members, `${reader}/${split}/${name}`, bends),
        ]),
      ),
    };
  }
  return { reader, threshold, splits };
};

export const stamped = (
  results: Results,
  basis: Basis,
  origin: Origin,
): Results => ({
  reader: results.reader,
  threshold: results.threshold,
  basis,
  origin,
  splits: results.splits,
});

export const setsOf = (entries: readonly KeyEntry[]): string[] =>
  [...new Set(entries.map((entry) => `${entry.split}/${entry.source}`))].sort();

const percent = (value: number): string => `${(value * 100).toFixed(1)}%`;

export const shown = (figure: Figure): string =>
  figure.printed && figure.share !== null && figure.interval !== null
    ? `${percent(figure.right / figure.of)} (${percent(figure.interval.lower)} to ${percent(figure.interval.upper)}${figure.interval.by === "wilson" ? ", Wilson" : ""}${figure.approximate ? ", approximate" : ""})`
    : `${figure.right} of ${figure.of}, too few to print`;

export const table = (results: Results): string => {
  const lines = [
    `# ${results.reader}`,
    "",
    `Threshold ${results.threshold}. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.`,
  ];
  for (const [split, found] of Object.entries(results.splits)) {
    lines.push("", `## ${split}: ${found.documents} documents`);
    for (const [name, one] of Object.entries(found.blocks).filter(([name]) =>
      /^(all|source |level )/u.test(name),
    )) {
      lines.push(
        "",
        `### ${name}: ${one.documents} documents`,
        "",
        "| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |",
        "| --- | --- | --- | --- | --- | --- | --- |",
        ...fieldOrder.flatMap((field) => {
          const figure = one.fields[field];
          return figure === undefined
            ? []
            : [
                `| ${field} | ${figure.of} | ${shown(figure)} | ${figure.wrong} | ${figure.missing} | ${figure.exact} | ${figure.doubtful} |`,
              ];
        }),
        `| all values | ${one.values.of} | ${shown(one.values)} | | | ${one.exact.right} | ${one.doubtful} |`,
        "",
        `- Invented: ${one.invented.invented} of ${one.invented.of} fields the paper does not print.`,
        `- Whole documents right: ${shown(one.whole)}.`,
        `- Documents accepted: ${one.accepted.documents} of ${one.accepted.of}; of them not wholly right: ${shown(one.documentSilent)}.`,
        `- Coverage: ${shown(one.coverage)}; error among accepted values: ${shown(one.errorAtThreshold)}; silent error over all values: ${shown(one.fieldSilent)}.`,
        `- With what is made up counted in: faults among accepted values ${shown(one.faultAmongAccepted)}; silent error over all values ${shown(one.silentWithMadeUp)}. Printed and left out without a word: ${one.untold.untold} of ${one.untold.of}. Accepted where the key says nothing: ${one.unchecked}. Papers accepted with another value than the truth on a doubtful place: ${one.acceptedThoughDoubtfulDiffers}.`,
        `- Rows: ${one.rows.right} right of ${one.rows.truth} on the paper and ${one.rows.predicted} given (precision ${one.rows.precision ?? "none"}, recall ${one.rows.recall ?? "none"}, F1 ${one.rows.f1 ?? "none"}); ${one.rows.invented} invented; cells ${shown(one.cells)}.`,
        `- Calibration: ${one.calibration.values} values with a confidence, ${one.calibration.withoutConfidence} without; ECE ${one.calibration.ece ?? "none"} over ${one.calibration.bins.length} non-empty bins.`,
      );
    }
  }
  return `${lines.join("\n")}\n`;
};
