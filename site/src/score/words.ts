import { fieldLabel } from "../desk/labels.ts";
import { nameIn } from "../desk/fields.ts";
import type {
  ByReader,
  Figure,
  Figures,
  Line,
  Share,
  SourceName,
} from "./figures.ts";

export const level = "95%";

export const grouped = (count: number): string => count.toLocaleString("en-GB");

export const shareOf = ({ right, of }: Share): number => right / of;

const tenths = (share: number): string => (share * 100).toFixed(1);

export const percent = (figure: Share): string => {
  const { right, of } = figure;
  const shown = tenths(shareOf(figure));
  return right > 0 && shown === "0.0"
    ? "under 0.1%"
    : right < of && shown === "100.0"
      ? "over 99.9%"
      : `${shown}%`;
};

export const span = ({ lower, upper }: Share): string =>
  `${tenths(lower)} to ${tenths(upper)}%`;

export const inHundred = (share: number): string =>
  String(Number(tenths(share)));

export const counted = (count: number, one: string, many: string): string =>
  `${grouped(count)} ${count === 1 ? one : many}`;

export const shownOf = ({ right, of }: Figure): string =>
  `${grouped(right)} of ${grouped(of)}`;

const withoutShare = {
  "too few": "too few for a share",
  "one supplier": "one supplier alone",
  "a count": null,
  "no label": "no label",
  "not printed": "printed on none",
  "nothing passes": "nothing passes",
} as const;

export const whyNoShare = (figure: Figure): string | null =>
  "why" in figure ? withoutShare[figure.why] : null;

export const sourceTitles: Record<SourceName, string> = {
  cord: "Real receipts",
  fatura: "FATURA's invoices",
  ours: "Our own papers",
  vietnamese: "Of these, Vietnamese",
};

export const lineWords: Record<Line, string> = {
  over: "over the line",
  across: "its interval reaches across the line",
  under: "under the line",
  disputed: "its side of the line depends on the additions",
};

const noPlace = "for which our key has no place";

export const additionsSaid = (faults: Share, printed: number | null): string =>
  printed === null
    ? `${shownOf(faults)} count as faults; how many of these the receipt prints as additions, ${noPlace}, is not counted yet.`
    : `${shownOf(faults)} count as faults, and at least ${grouped(printed)} of these are printed on the receipt as additions, ${noPlace}.`;

const ahead = (
  by: ByReader,
  isBetter: (one: Figure, merge: Figure) => boolean,
): string[] =>
  (["a", "b"] as const)
    .filter((reader) => isBetter(by[reader], by.merge))
    .map((reader) => reader.toUpperCase());

const aloneSaid = (
  names: readonly string[],
  one: string,
  both: string,
): string | null =>
  names.length === 0
    ? null
    : `${names.join(" and ")} alone ${names.length === 1 ? one : both}`;

type Said = (by: ByReader) => string | null;
const more =
  (one: string, both: string): Said =>
  (by) =>
    aloneSaid(
      ahead(by, (alone, merge) => alone.right > merge.right),
      one,
      both,
    );
const fewer =
  (one: string, both: string): Said =>
  (by) =>
    aloneSaid(
      ahead(by, (alone, merge) => alone.right < merge.right),
      one,
      both,
    );

export const moreRead = more("reads more", "read more");
export const fewerWritten = fewer("writes fewer", "write fewer");
export const hasMore = more("has more", "have more");
export const hasFewer = fewer("has fewer", "have fewer");

export const between = (shares: readonly Share[]): string => {
  const all = shares.map((one) => Math.round(shareOf(one) * 100));
  const [least, most] = [Math.min(...all), Math.max(...all)];
  return least === most ? String(least) : `${String(least)} to ${String(most)}`;
};

const tops = [0.1, 0.2, 0.5, 1];
export const scaleTop = (shares: readonly Share[]): number =>
  tops.find((top) => shares.every(({ upper }) => upper <= top)) ?? 1;

export const along = (share: number, top: number): string =>
  `${((share / top) * 100).toFixed(2)}%`;

export const fieldTitle = (field: string): string => {
  const name = nameIn(field);
  const title = name === "number" ? "Number" : fieldLabel(name, "invoice");
  return field.startsWith("lineItems.")
    ? `Line, ${title.toLowerCase()}`
    : title;
};

export const withoutBSaid = (
  { withoutB, papers }: Figures,
  on: keyof Figures["withoutB"] = "test",
): string | null =>
  withoutB[on] === 0
    ? null
    : `B has no reading of ${grouped(withoutB[on])} of the ${grouped(on === "test" ? papers.read : papers.calibration)} papers; what they print counts as missed.`;
