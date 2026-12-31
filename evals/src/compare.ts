import type { Value } from "./document.ts";
import {
  draws,
  generator,
  hashed,
  percentiles,
  printable,
  seed,
  type Unit,
} from "./intervals.ts";
import type { Basis } from "./score.ts";
import {
  faultAmongAccepted,
  fieldOrder,
  type Scorecard,
  silentWithMadeUp,
  slices,
} from "./summary.ts";
import { straight } from "./bends.ts";

export const compareBendNames = [
  "pairing lost",
  "interval of the wrong figure",
  "document read by one dropped",
  "sign turned round",
  "threshold met by a rounding",
  "keys not checked",
  "readability not checked",
  "threshold not checked",
  "drop hidden by a field that rose",
  "party resampled by document",
  "lower is better read as higher",
  "small figures compared",
  "confidence not asked for",
  "document silent error left out",
  "other papers compared",
  "buyer resampled by document",
  "gate on every figure",
  "confidences dropped without a word",
] as const;

export type CompareBendName = (typeof compareBendNames)[number];
export type CompareBends = ReadonlySet<CompareBendName>;
export const level: CompareBends = new Set();

export type Run = {
  reader: string;
  basis: Basis;
  splits: Record<string, { cards: Scorecard[]; unread: string[] }>;
};

type Direction = "higher" | "lower";

type Definition = {
  name: string;
  direction: Direction;
  party: "supplier" | "buyer" | null;
  onConfidence?: true;
  unit: (card: Scorecard) => Unit | null;
};

export type Verdict =
  "no difference shown" | "b higher" | "b lower" | "not compared";

export type Line = {
  split: string;
  slice: string;
  figure: string;
  direction: Direction;
  a: number | null;
  b: number | null;
  difference: number | null;
  lower: number | null;
  upper: number | null;
  verdict: Verdict;
  reason: string | null;
  worse: boolean;
};

export type Comparison = {
  a: string;
  b: string;
  basis: Basis;
  leftOut: string[];
  lines: Line[];
  failing: Line[];
  gate: Line[];
};

export const gated = {
  slice: "source generated",
  figures: ["values", "fields.total", "cells", "coverage", "silentWithMadeUp"],
};
const lostConfidence = "b gives no confidence";

export type Refusal = { refused: string[] };

const counted = (value: Value): boolean =>
  value.verdict === "right" ||
  value.verdict === "wrong" ||
  value.verdict === "missing";

const supplierFields = new Set([
  "supplierName",
  "supplierTaxId",
  "supplierAddress",
  "bankAccount",
]);
const buyerFields = new Set(["buyerName", "buyerTaxId", "buyerAddress"]);

const valueUnit =
  (
    select: (value: Value) => boolean,
    success: (value: Value) => boolean,
  ): ((card: Scorecard) => Unit | null) =>
  (card) => {
    const values = card.scored.values.filter(select);
    return values.length === 0
      ? null
      : { right: values.filter(success).length, of: values.length };
  };

const right = (value: Value): boolean => value.verdict === "right";

export const definitions: Definition[] = [
  ...fieldOrder.map((field): Definition => ({
    name: `fields.${field}`,
    direction: "higher",
    party: supplierFields.has(field)
      ? "supplier"
      : buyerFields.has(field)
        ? "buyer"
        : null,
    unit: valueUnit((value) => value.field === field && counted(value), right),
  })),
  {
    name: "values",
    direction: "higher",
    party: null,
    unit: valueUnit(counted, right),
  },
  {
    name: "exact",
    direction: "higher",
    party: null,
    unit: valueUnit(counted, (value) => value.exact === "right"),
  },
  {
    name: "coverage",
    direction: "higher",
    party: null,
    onConfidence: true,
    unit: valueUnit(counted, (value) => value.accepted),
  },
  {
    name: "errorAtThreshold",
    direction: "lower",
    party: null,
    onConfidence: true,
    unit: valueUnit(
      (value) => counted(value) && value.accepted,
      (value) => value.verdict === "wrong",
    ),
  },
  {
    name: "fieldSilent",
    direction: "lower",
    party: null,
    onConfidence: true,
    unit: valueUnit(
      counted,
      (value) => value.accepted && value.verdict === "wrong",
    ),
  },
  {
    name: "faultAmongAccepted",
    direction: "lower",
    party: null,
    onConfidence: true,
    unit: (card) => {
      const unit = faultAmongAccepted(card, straight);
      return unit.of === 0 ? null : unit;
    },
  },
  {
    name: "silentWithMadeUp",
    direction: "lower",
    party: null,
    onConfidence: true,
    unit: (card) => {
      const unit = silentWithMadeUp(card, straight);
      return unit.of === 0 ? null : unit;
    },
  },
  {
    name: "cells",
    direction: "higher",
    party: null,
    unit: valueUnit(
      (value) => value.field.startsWith("lineItems.") && counted(value),
      right,
    ),
  },
  {
    name: "whole",
    direction: "higher",
    party: null,
    unit: (card) =>
      card.scored.values.some(counted)
        ? { right: card.scored.whole ? 1 : 0, of: 1 }
        : null,
  },
  {
    name: "documentSilent",
    direction: "lower",
    party: null,
    onConfidence: true,
    unit: (card) =>
      card.scored.accepted ? { right: card.scored.whole ? 0 : 1, of: 1 } : null,
  },
];

const sum = (units: readonly Unit[]): Unit => ({
  right: units.reduce((total, unit) => total + unit.right, 0),
  of: units.reduce((total, unit) => total + unit.of, 0),
});

const share = (unit: Unit): number => unit.right / unit.of;

type Side = { groups: Map<string, Unit>; perDocument: Unit[] };

const sideOf = (
  cards: readonly Scorecard[],
  definition: Definition,
  byParty: boolean,
): Side => {
  const groups = new Map<string, Unit>();
  const perDocument: Unit[] = [];
  for (const card of cards) {
    const unit = definition.unit(card);
    const key =
      byParty && definition.party !== null ? card[definition.party] : card.id;
    const before = groups.get(key) ?? { right: 0, of: 0 };
    if (unit !== null) {
      perDocument.push(unit);
      groups.set(key, sum([before, unit]));
    } else {
      groups.set(key, before);
    }
  }
  return { groups, perDocument };
};

const printedOf = (side: Side, definition: Definition): boolean => {
  const entered = side.perDocument.filter((unit) => unit.of > 0);
  const whole = sum(entered);
  const parties = [...side.groups.values()].filter((unit) => unit.of > 0);
  return (
    whole.of > 0 &&
    printable(
      {
        documents: entered.length,
        values: whole.of,
        largest: Math.max(0, ...entered.map((unit) => unit.of)),
        parties: definition.party === null ? null : parties.length,
      },
      straight,
    )
  );
};

const rounded = (value: number): number => Math.round(value * 10000) / 10000;

const pairedDraws = (
  keys: readonly string[],
  a: ReadonlyMap<string, Unit>,
  b: ReadonlyMap<string, Unit>,
  name: string,
  bends: CompareBends,
): number[] => {
  const random = generator(hashed(`${seed}/compare/${name}`));
  const other = generator(hashed(`${seed}/compare/${name}/other`));
  const found: number[] = [];
  let tries = 0;
  while (found.length < draws && tries < draws * 100) {
    tries += 1;
    const one = { right: 0, of: 0 };
    const two = { right: 0, of: 0 };
    for (let draw = 0; draw < keys.length; draw += 1) {
      const index = Math.floor(random() * keys.length);
      const elsewhere = bends.has("pairing lost")
        ? Math.floor(other() * keys.length)
        : index;
      const left = a.get(keys[index] ?? "") ?? { right: 0, of: 0 };
      const rightSide = b.get(keys[elsewhere] ?? "") ?? { right: 0, of: 0 };
      one.right += left.right;
      one.of += left.of;
      two.right += rightSide.right;
      two.of += rightSide.of;
    }
    if (one.of > 0 && two.of > 0) {
      const forward = share(two) - share(one);
      found.push(bends.has("sign turned round") ? -forward : forward);
    }
  }
  return found;
};

const ownInterval = (
  keys: readonly string[],
  b: ReadonlyMap<string, Unit>,
  name: string,
): [number, number] => {
  const random = generator(hashed(`${seed}/compare/${name}/own`));
  const found: number[] = [];
  while (found.length < draws) {
    const one = { right: 0, of: 0 };
    for (let draw = 0; draw < keys.length; draw += 1) {
      const unit = b.get(keys[Math.floor(random() * keys.length)] ?? "") ?? {
        right: 0,
        of: 0,
      };
      one.right += unit.right;
      one.of += unit.of;
    }
    if (one.of > 0) {
      found.push(share(one));
    }
  }
  return percentiles(found);
};

export const worseBeyondHalfWidth = (
  line: Pick<Line, "a" | "b" | "lower" | "upper" | "direction">,
  bends: CompareBends = level,
): boolean => {
  if (
    line.a === null ||
    line.b === null ||
    line.lower === null ||
    line.upper === null
  ) {
    return false;
  }
  const at = (value: number): number =>
    bends.has("threshold met by a rounding") ? rounded(value) : value;
  const direction = bends.has("lower is better read as higher")
    ? "higher"
    : line.direction;
  const worse =
    direction === "higher" ? at(line.a) - at(line.b) : at(line.b) - at(line.a);
  const half = (at(line.upper) - at(line.lower)) / 2;
  return worse > half;
};

const everyDrawAlike = ({ difference, lower, upper }: Line): boolean =>
  difference !== 0 && lower === upper;

const confident = (cards: readonly Scorecard[]): boolean =>
  cards.some((card) =>
    card.scored.values.some((value) => value.confidence !== null),
  );

const withoutConfidence = (
  cardsA: readonly Scorecard[],
  cardsB: readonly Scorecard[],
): string | null => {
  const a = confident(cardsA);
  const b = confident(cardsB);
  return a && b
    ? null
    : a || b
      ? `${a ? "b" : "a"} gives no confidence`
      : "neither gives a confidence";
};

const compareOne = (
  split: string,
  slice: string,
  cardsA: readonly Scorecard[],
  cardsB: readonly Scorecard[],
  definition: Definition,
  unsure: string | null,
  bends: CompareBends,
): Line => {
  const byParty =
    !bends.has("party resampled by document") &&
    !(bends.has("buyer resampled by document") && definition.party === "buyer");
  const sideA = sideOf(cardsA, definition, byParty);
  const sideB = sideOf(cardsB, definition, byParty);
  const base = {
    split,
    slice,
    figure: definition.name,
    direction: definition.direction,
  };
  const wholeA = sum(sideA.perDocument);
  const wholeB = sum(sideB.perDocument);
  const shown =
    bends.has("small figures compared") ||
    (printedOf(sideA, definition) && printedOf(sideB, definition));
  const reason =
    definition.onConfidence && !bends.has("confidence not asked for")
      ? unsure
      : null;
  if (reason !== null || !shown || wholeA.of === 0 || wholeB.of === 0) {
    return {
      ...base,
      a: wholeA.of === 0 ? null : share(wholeA),
      b: wholeB.of === 0 ? null : share(wholeB),
      difference: null,
      lower: null,
      upper: null,
      verdict: "not compared",
      reason: reason ?? "too small to print",
      worse: false,
    };
  }
  const keys = [...new Set([...sideA.groups.keys(), ...sideB.groups.keys()])];
  const name = `${split}/${slice}/${definition.name}`;
  const [lower, upper] = bends.has("interval of the wrong figure")
    ? ownInterval(keys, sideB.groups, name)
    : percentiles(pairedDraws(keys, sideA.groups, sideB.groups, name, bends));
  const a = share(wholeA);
  const b = share(wholeB);
  const difference = bends.has("sign turned round") ? a - b : b - a;
  const verdict: Verdict =
    lower <= 0 && upper >= 0
      ? "no difference shown"
      : difference > 0
        ? "b higher"
        : "b lower";
  const line = {
    ...base,
    a,
    b,
    difference,
    lower,
    upper,
    verdict,
    reason: null,
    worse: false,
  };
  return { ...line, worse: worseBeyondHalfWidth(line, bends) };
};

export const refusals = (
  a: Run,
  b: Run,
  bends: CompareBends = level,
): string[] => {
  const found: string[] = [];
  if (
    !bends.has("readability not checked") &&
    a.basis.readability !== b.basis.readability
  ) {
    found.push(
      `${a.reader} and ${b.reader} were scored with different doubtful values (docs/golden/readability.json ${a.basis.readability.slice(0, 12)} and ${b.basis.readability.slice(0, 12)}); score both again on one`,
    );
  }
  if (
    !bends.has("threshold not checked") &&
    a.basis.threshold !== b.basis.threshold
  ) {
    found.push(
      `${a.reader} was scored at the threshold ${a.basis.threshold} and ${b.reader} at ${b.basis.threshold}; a figure at a threshold compares only at one threshold`,
    );
  }
  for (const set of Object.keys(a.basis.keys).sort()) {
    const other = b.basis.keys[set];
    if (
      !bends.has("keys not checked") &&
      other !== undefined &&
      other !== a.basis.keys[set]
    ) {
      found.push(
        `the answer keys of ${set} differ (${a.basis.keys[set]?.slice(0, 12) ?? ""} for ${a.reader}, ${other.slice(0, 12)} for ${b.reader}); compare only runs scored on the same keys`,
      );
    }
  }
  const common = Object.keys(a.basis.keys).filter(
    (set) => b.basis.keys[set] !== undefined,
  );
  if (common.length === 0) {
    found.push(
      `${a.reader} and ${b.reader} share no split and source: nothing to compare`,
    );
  }
  const shared = new Set(common);
  for (const split of Object.keys(a.splits)) {
    const one = a.splits[split];
    const two = b.splits[split];
    if (one === undefined || two === undefined) {
      continue;
    }
    const ids = (cards: readonly Scorecard[]): Set<string> =>
      new Set(
        cards
          .filter((card) => shared.has(`${split}/${card.source}`))
          .map((card) => card.id),
      );
    const idsA = ids(one.cards);
    const idsB = ids(two.cards);
    const onlyOne = [...idsA].filter((id) => !idsB.has(id)).length;
    const onlyOther = [...idsB].filter((id) => !idsA.has(id)).length;
    if ((onlyOne > 0 || onlyOther > 0) && !bends.has("other papers compared")) {
      found.push(
        `the ${split} split holds ${onlyOne} documents scored for ${a.reader} alone and ${onlyOther} for ${b.reader} alone in what both read; both runs must score every document of what they share, a document left unread counting as missing`,
      );
    }
  }
  return found;
};

export const compareRuns = (
  a: Run,
  b: Run,
  bends: CompareBends = level,
): Comparison | Refusal => {
  const refused = refusals(a, b, bends);
  if (refused.length > 0) {
    return { refused };
  }
  const setsA = Object.keys(a.basis.keys);
  const setsB = Object.keys(b.basis.keys);
  const common = new Set(setsA.filter((set) => setsB.includes(set)));
  const leftOut = [...new Set([...setsA, ...setsB])]
    .filter((set) => !common.has(set))
    .sort()
    .map(
      (set) =>
        `${set}: scored for ${setsA.includes(set) ? a.reader : b.reader} alone`,
    );
  const lines: Line[] = [];
  for (const split of Object.keys(a.splits).sort()) {
    const one = a.splits[split];
    const two = b.splits[split];
    if (one === undefined || two === undefined) {
      continue;
    }
    const inCommon = (card: Scorecard): boolean =>
      common.has(`${split}/${card.source}`);
    const dropped = new Set(
      bends.has("document read by one dropped")
        ? [...one.unread, ...two.unread]
        : [],
    );
    const kept = (card: Scorecard): boolean =>
      inCommon(card) && !dropped.has(card.id);
    const cardsA = one.cards.filter(kept);
    const cardsB = two.cards.filter(kept);
    const byId = new Map(cardsB.map((card) => [card.id, card]));
    for (const [slice, members] of slices(cardsA)) {
      const pairedA = members.filter((card) => byId.has(card.id));
      const pairedB = pairedA.flatMap((card) => {
        const found = byId.get(card.id);
        return found === undefined ? [] : [found];
      });
      const unsure = withoutConfidence(pairedA, pairedB);
      for (const definition of definitions) {
        if (
          bends.has("document silent error left out") &&
          definition.name === "documentSilent"
        ) {
          continue;
        }
        lines.push(
          compareOne(split, slice, pairedA, pairedB, definition, unsure, bends),
        );
      }
    }
  }
  const looked = bends.has("drop hidden by a field that rose")
    ? lines.filter((line) => line.figure === "values")
    : lines;
  return {
    a: a.reader,
    b: b.reader,
    basis: a.basis,
    leftOut,
    lines,
    failing: looked.filter((line) => line.worse),
    gate: lines.filter(
      (line) =>
        (bends.has("gate on every figure") ||
          (line.slice === gated.slice &&
            gated.figures.includes(line.figure))) &&
        (line.worse ||
          (line.reason === lostConfidence &&
            !bends.has("confidences dropped without a word"))),
    ),
  };
};

const percent = (value: number): string => `${(value * 100).toFixed(1)}%`;

const points = (value: number): string =>
  `${value >= 0 ? "+" : "−"}${Math.abs(value * 100).toFixed(1)}`;

export const comparisonTable = (comparison: Comparison): string => {
  const lines = [
    `# ${comparison.b} against ${comparison.a}`,
    "",
    `Threshold ${comparison.basis.threshold}. For each figure both readers print, the difference b − a in points with its 95% paired interval: the same documents, or for a party field the same parties, drawn for both readers 1,000 times from the seed of evals/src/intervals.ts. "No difference shown" where the interval holds nought; a figure too small to print for either reader is not compared, nor, where a reader gives no confidence, are the coverage, the error at the threshold and the two silent errors, which stand on confidences. A figure is worse beyond its half-width when it drops, or for an error rises, by more than half its interval's width: the plan's threshold 4. It makes the command exit 1 on five figures, named before the merge was scored on test, on our own papers: all values, the total, the cells of the lines, and the coverage together with the silent error. By source and by level of damage here; every slice in the JSON written with --out.`,
  ];
  if (comparison.leftOut.length > 0) {
    lines.push("", `Left out: ${comparison.leftOut.join("; ")}.`);
  }
  const shown = comparison.lines.filter((line) =>
    /^(all|source |level )/u.test(line.slice),
  );
  for (const split of [...new Set(shown.map((line) => line.split))]) {
    for (const slice of [
      ...new Set(
        shown.filter((line) => line.split === split).map((line) => line.slice),
      ),
    ]) {
      lines.push(
        "",
        `## ${split}, ${slice}`,
        "",
        "| Figure | a | b | b − a (95% paired interval) | Verdict |",
        "| --- | --- | --- | --- | --- |",
        ...shown
          .filter(
            (line) =>
              line.split === split &&
              line.slice === slice &&
              (line.a !== null || line.b !== null),
          )
          .map((line) =>
            line.verdict === "not compared" ||
            line.a === null ||
            line.b === null ||
            line.difference === null ||
            line.lower === null ||
            line.upper === null
              ? `| ${line.figure} | | | | not compared: ${line.reason ?? ""} |`
              : `| ${line.figure} | ${percent(line.a)} | ${percent(line.b)} | ${points(line.difference)} (${everyDrawAlike(line) ? "every draw alike, no interval" : `${points(line.lower)} to ${points(line.upper)}`}) | ${line.verdict}${line.worse ? `, ${line.direction === "higher" ? "drops" : "rises"} beyond its half-width` : ""} |`,
          ),
      );
    }
  }
  lines.push(
    "",
    comparison.failing.length === 0
      ? "No figure is worse beyond its half-width."
      : `${comparison.failing.length} figures are worse beyond their half-width: ${comparison.failing.map((line) => `${line.split}, ${line.slice}, ${line.figure}`).join("; ")}.`,
    "",
    comparison.gate.length === 0
      ? "Threshold 4 holds: none of the five figures it looks at is among them."
      : `Threshold 4 fails: ${comparison.gate.map((line) => `${line.split}, ${line.figure}${line.worse ? "" : ` (${line.reason ?? ""})`}`).join("; ")}.`,
  );
  return `${lines.join("\n")}\n`;
};
