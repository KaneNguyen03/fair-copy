import { type Document, formatAmount, type Money } from "@fair-copy/core";
import {
  type AnyField,
  fieldAt,
  nameIn,
  pathsInReadings,
  rowIn,
  rowsOf,
} from "../site/src/desk/fields.ts";
import type { Gallery, WrongPaper } from "../site/src/gallery/gallery.ts";
import { everyOne } from "./confidence.ts";
import { deskPapers, middle } from "./desk.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
};
const filesWithoutNodeTypes = "node:fs";
const { readFileSync, writeFileSync }: Files = await import(
  filesWithoutNodeTypes
);
declare const console: { log: (line: string) => void };
declare const process: { argv: string[] };
const json = <T>(path: string): T =>
  JSON.parse(readFileSync(path, "utf8")) as T;

export const wrongPath = "site/src/gallery/wrong.json";
const split = "calibration";

export type One = ReturnType<typeof everyOne>[number];
type Given = One["given"][number];

type Group = Record<
  | "papers"
  | "acceptedRight"
  | "acceptedFaulty"
  | "untold"
  | "unchecked"
  | "acceptedDoubtful"
  | "acceptedDoubtfulDiffers",
  number
>;
type Accepted = Record<"values" | "faults" | "printedAsAdditions", number>;
type Part = { parts: Record<string, { accepted: Accepted }> };
export type Inputs = {
  confidence: {
    groups: Record<string, Group>;
    faultsAccepted: { id: string; path: string }[];
    questions: { median: number };
  };
  additions: {
    splits: Record<string, { readers: Record<string, Part> }>;
  };
  words: {
    papers: { id: string; pages?: { lines: [string, ...unknown[]][] }[] }[];
  };
};

export const inputs = (): Inputs => ({
  confidence: json(`evals/results/confidence-${split}.json`),
  additions: json("evals/results/additions.json"),
  words: json(`evals/words/extractor-a-${split}.json`),
});

export class Refused extends Error {}

const known = <T>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) {
    throw new Refused(`${what} is not there`);
  }
  return value;
};

const alike = (one: unknown, other: unknown): boolean =>
  JSON.stringify(one) === JSON.stringify(other);

const printedFor = (
  truth: Document,
  { path, verdict, truth: value }: Given,
): { line: number | null; field: AnyField | null } => {
  if (verdict !== "wrong") {
    return { line: null, field: null };
  }
  if (rowIn(path) === null) {
    return { line: null, field: fieldAt(truth, path) };
  }
  const row = rowsOf(truth).findIndex((_, at) =>
    alike(
      fieldAt(truth, `lineItems.${String(at)}.${nameIn(path)}`)?.value,
      value,
    ),
  );
  return {
    line: row + 1,
    field: fieldAt(truth, `lineItems.${String(row)}.${nameIn(path)}`),
  };
};

const labelOn = ({ words }: Inputs, id: string, text: string): string => {
  const lines = words.papers
    .find((one) => one.id === id)
    ?.pages?.flatMap((page) => page.lines.map(([line]) => line));
  const line = lines?.find((one) => one.includes(text));
  return known(line?.split(text)[0], `${text} on ${id}`)
    .replace(/[\s:]+$/u, "")
    .trim();
};

const givenTwice = (
  given: Inputs,
  { paper }: One,
  value: Given,
  text: string,
): WrongPaper["twice"] => {
  const { id, truth } = paper.entry;
  const isTotal = (document: Document | null): boolean =>
    alike(fieldAt(document, "total")?.value, value.given);
  if (
    value.path !== "amountDue" ||
    value.verdict !== "invented" ||
    !isTotal(truth)
  ) {
    return null;
  }
  if (!isTotal(paper.a.document) || !isTotal(paper.b.document)) {
    throw new Refused(
      `the page says that both readers give the total of ${id} as well, and one does not`,
    );
  }
  const money = value.given as Money;
  return {
    label: labelOn(given, id, text),
    amount: `${formatAmount(money, "en-US", false)} ${money.currency}`,
  };
};

const wrongOn = (given: Inputs, one: One): WrongPaper[] => {
  const { paper } = one;
  const wrong = one.given.filter(
    ({ alike: isAlike, right }) => isAlike && !right,
  );
  if (wrong.length === 0) {
    return [];
  }
  const [desk] = deskPapers([paper]);
  const pathIn = pathsInReadings(paper.a.document, paper.b.document);
  return wrong.map((value) => {
    const places = pathIn(value.path);
    const what = `${value.path} of ${paper.entry.id}`;
    const [a, b] = [
      known(fieldAt(paper.a.document, places.a)?.text, `A's ${what}`),
      known(fieldAt(paper.b.document, places.b)?.text, `B's ${what}`),
    ];
    const { truth } = paper.entry;
    const { line, field } = printedFor(truth, value);
    const twice = givenTwice(given, one, value, a);
    const { id, source, kind, language, damage } = known(desk, what);
    return {
      id,
      source,
      kind,
      language,
      damage,
      path: value.path,
      inA: known(places.a, `A's place of ${what}`),
      line,
      printed:
        twice === null
          ? (field?.text ?? null)
          : known(fieldAt(truth, "total")?.text, `the total of ${id}`),
      a,
      b,
      twice,
    };
  });
};

const quantityOf = (document: Document | null, row: number): string | null =>
  fieldAt(document, `lineItems.${String(row)}.quantity`)?.text ?? null;

const digitsOf = (text: string | null | undefined): string =>
  (text ?? "").replace(/\D/gu, "");

const numberedOn = (all: readonly One[]): Gallery["numbered"] => {
  const papers = all.filter(({ paper }) => paper.entry.language === "vi");
  const took = papers.map(({ paper: { entry, a, b }, given }) => {
    const isLineOfA = rowsOf(a.document).some(
      ({ quantity, unitPrice }) =>
        digitsOf((quantity as AnyField | undefined)?.text) === "1" &&
        digitsOf((unitPrice as AnyField | undefined)?.text) === "2",
    );
    const isFirstOfB =
      digitsOf(quantityOf(b.document, 0)) === "1" &&
      quantityOf(entry.truth, 0) !== "1";
    const passed = given.some(
      ({ path, alike: isAlike, right }) =>
        nameIn(path) === "quantity" && isAlike && !right,
    );
    return { readers: Number(isLineOfA) + Number(isFirstOfB), passed };
  });
  if (took.some(({ readers, passed }) => passed !== (readers === 2))) {
    throw new Refused(
      "the page says that the column's number passed where both took it, and alone there",
    );
  }
  return {
    papers: papers.length,
    passed: took.filter(({ readers }) => readers === 2).length,
    byOneReader: took.filter(({ readers }) => readers === 1).length,
  };
};

const questionsOn = (
  { confidence }: Inputs,
  all: readonly One[],
): Gallery["questions"] => {
  if (middle(all.map(({ asked }) => asked)) !== confidence.questions.median) {
    throw new Refused(
      "the questions of the middle paper are not as many as the results say",
    );
  }
  const ours = all.filter(({ paper }) => paper.entry.source === "generated");
  return {
    papers: ours.length,
    half: middle(ours.map(({ asked }) => asked)),
  };
};

const shownGroups = ["our papers", "FATURA"] as const;
const receipts = "CORD, possibly seen in training";

export const gallery = (
  given: Inputs = inputs(),
  all: readonly One[] = everyOne(split),
): Gallery => {
  const { groups, faultsAccepted } = given.confidence;
  const shown = shownGroups.map((name) => known(groups[name], name));
  const sum = (of: (group: Group) => number): number =>
    shown.reduce((total, group) => total + of(group), 0);
  const papers = all
    .filter(({ paper }) => paper.entry.source !== "cord")
    .flatMap((one) => wrongOn(given, one));
  if (papers.length !== sum(({ acceptedFaulty }) => acceptedFaulty)) {
    throw new Refused("the faults are not as many as the results say");
  }
  if (new Set(papers.map(({ id }) => id)).size !== papers.length) {
    throw new Refused("one paper has two faults, and the page counts papers");
  }
  const cord = known(groups[receipts], receipts);
  const { accepted } = known(
    given.additions.splits[split]?.readers[`a-and-b-merged-${split}`]?.parts[
      "source cord"
    ],
    "the receipts' additions",
  );
  if (
    accepted.faults !== cord.acceptedFaulty ||
    accepted.values !== cord.acceptedRight + cord.acceptedFaulty
  ) {
    throw new Refused("two files disagree on the receipts");
  }
  return {
    papers,
    of: {
      papers: sum((group) => group.papers),
      passed: sum((group) => group.acceptedRight + group.acceptedFaulty),
      untold: sum((group) => group.untold),
      withoutALabel: sum((group) => group.unchecked),
      unsure: sum((group) => group.acceptedDoubtful),
      unsureAndOther: sum((group) => group.acceptedDoubtfulDiffers),
    },
    numbered: numberedOn(all),
    questions: questionsOn(given, all),
    receipts: {
      papers: cord.papers,
      wrong: new Set(
        faultsAccepted
          .map(({ id }) => id)
          .filter((id) => id.startsWith("cord-")),
      ).size,
      passed: accepted.values,
      faults: accepted.faults,
      printedAsAdditions: accepted.printedAsAdditions,
    },
  };
};

export const galleryText = (one: Gallery): string =>
  `${JSON.stringify(one, null, 1)}\n`;

if (process.argv[1]?.endsWith("tools/gallery.ts")) {
  writeFileSync(wrongPath, galleryText(gallery()));
  console.log(`${wrongPath} written`);
}
