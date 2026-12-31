import type { Bends } from "./bends.ts";
import { type Scored, tally, type Value } from "./document.ts";
import { fieldNames } from "./fields.ts";
import {
  binned,
  documentSilent,
  ece,
  type Interval,
  interval,
  mostApproximateParties,
  type Point,
  printable,
  type Unit,
  wilson,
} from "./intervals.ts";

export type Scorecard = {
  id: string;
  source: string;
  language: string;
  damage: { kind: string; level: string } | null;
  supplier: string;
  buyer: string;
  scored: Scored;
};

export type Figure = {
  right: number;
  of: number;
  documents: number;
  parties: number | null;
  printed: boolean;
  approximate: boolean;
  share: number | null;
  interval: Interval | null;
  wilson: Interval | null;
};

const supplierFields = new Set([
  "supplierName",
  "supplierTaxId",
  "supplierAddress",
  "bankAccount",
]);
const buyerFields = new Set(["buyerName", "buyerTaxId", "buyerAddress"]);

export const fieldOrder = [
  ...fieldNames,
  "lineItems.description",
  "lineItems.quantity",
  "lineItems.unitPrice",
  "lineItems.discount",
  "lineItems.taxRate",
  "lineItems.amount",
];

const rounded = (value: number): number => Math.round(value * 10000) / 10000;

const roundedInterval = (found: Interval | null): Interval | null =>
  found === null
    ? null
    : {
        lower: rounded(found.lower),
        upper: rounded(found.upper),
        by: found.by,
      };

const counted = (value: Value): boolean =>
  value.verdict === "right" ||
  value.verdict === "wrong" ||
  value.verdict === "missing";

type OnlyScored = { scored: Scored };

const faultsAccepted = (
  { scored: { values, stray } }: OnlyScored,
  bends: Bends,
): number => {
  const accepted = (verdict: string): number =>
    values.filter((value) => value.accepted && value.verdict === verdict)
      .length;
  return bends.has("made up forgiven among the accepted")
    ? accepted("wrong")
    : accepted("wrong") +
        accepted("invented") +
        stray.filter((one) => one.accepted).length;
};

export const faultAmongAccepted = (card: OnlyScored, bends: Bends): Unit => {
  const faults = faultsAccepted(card, bends);
  const right = card.scored.values.filter(
    (value) => value.accepted && value.verdict === "right",
  ).length;
  return { right: faults, of: faults + right };
};

export const silentWithMadeUp = (card: OnlyScored, bends: Bends): Unit => ({
  right: faultsAccepted(card, bends),
  of: card.scored.values.filter(counted).length,
});

export const figure = (
  groups: ReadonlyMap<string, Unit[]>,
  documents: number,
  partyField: boolean,
  name: string,
  bends: Bends,
  valueUnits: Unit[],
): Figure => {
  const units = [...groups.values()].map((members) => ({
    right: members.reduce((sum, unit) => sum + unit.right, 0),
    of: members.reduce((sum, unit) => sum + unit.of, 0),
  }));
  const right = units.reduce((sum, unit) => sum + unit.right, 0);
  const of = units.reduce((sum, unit) => sum + unit.of, 0);
  const printed =
    of > 0 &&
    right <= of &&
    printable(
      {
        documents,
        values: of,
        largest: Math.max(0, ...valueUnits.map((unit) => unit.of)),
        parties: partyField ? groups.size : null,
      },
      bends,
    );
  if (!printed) {
    return {
      right,
      of,
      documents,
      parties: partyField ? groups.size : null,
      printed: false,
      approximate: false,
      share: null,
      interval: null,
      wilson: null,
    };
  }
  const resampledUnits = bends.has("bootstrap over values")
    ? valueUnits.flatMap((unit) => [
        ...Array.from({ length: unit.right }, () => ({ right: 1, of: 1 })),
        ...Array.from({ length: unit.of - unit.right }, () => ({
          right: 0,
          of: 1,
        })),
      ])
    : units;
  const everyPartyAlike = partyField && (right === 0 || right === of);
  return {
    right,
    of,
    documents,
    parties: partyField ? groups.size : null,
    printed: true,
    approximate: partyField && groups.size <= mostApproximateParties,
    share: rounded(right / of),
    interval: roundedInterval(
      everyPartyAlike
        ? wilson(right === 0 ? 0 : groups.size, groups.size)
        : interval(resampledUnits, name, bends),
    ),
    wilson: roundedInterval(wilson(right, of)),
  };
};

const valueFigure = (
  cards: readonly Scorecard[],
  select: (value: Value) => boolean,
  success: (value: Value) => boolean,
  party: "supplier" | "buyer" | null,
  name: string,
  bends: Bends,
): Figure => {
  const groups = new Map<string, Unit[]>();
  const perDocument: Unit[] = [];
  let documents = 0;
  for (const card of cards) {
    const values = card.scored.values.filter(select);
    if (values.length === 0) {
      continue;
    }
    documents += 1;
    const unit = { right: values.filter(success).length, of: values.length };
    perDocument.push(unit);
    const key = party === null ? card.id : card[party];
    groups.set(key, [...(groups.get(key) ?? []), unit]);
  }
  return figure(groups, documents, party !== null, name, bends, perDocument);
};

const documentFigure = (
  cards: readonly Scorecard[],
  unitOf: (card: Scorecard) => Unit | null,
  name: string,
  bends: Bends,
): Figure => {
  const groups = new Map<string, Unit[]>();
  const units: Unit[] = [];
  for (const card of cards) {
    const unit = unitOf(card);
    if (unit !== null && unit.of + unit.right > 0) {
      groups.set(card.id, [unit]);
      units.push(unit);
    }
  }
  return figure(groups, groups.size, false, name, bends, units);
};

const partyOf = (field: string): "supplier" | "buyer" | null =>
  supplierFields.has(field)
    ? "supplier"
    : buyerFields.has(field)
      ? "buyer"
      : null;

export type Block = {
  documents: number;
  fields: Record<
    string,
    Figure & {
      exact: number;
      wrong: number;
      missing: number;
      refused: number;
      untold: number;
      doubtful: number;
    }
  >;
  values: Figure;
  exact: Figure;
  invented: { invented: number; of: number };
  whole: Figure;
  accepted: { documents: number; of: number };
  documentSilent: Figure;
  coverage: Figure;
  errorAtThreshold: Figure;
  fieldSilent: Figure;
  faultAmongAccepted: Figure;
  silentWithMadeUp: Figure;
  untold: { untold: number; of: number };
  unchecked: number;
  acceptedThoughDoubtfulDiffers: number;
  rows: {
    truth: number;
    predicted: number;
    right: number;
    invented: number;
    precision: number | null;
    recall: number | null;
    f1: number | null;
  };
  cells: Figure;
  calibration: {
    values: number;
    withoutConfidence: number;
    ece: number | null;
    bins: { bin: number; n: number; confidence: number; right: number }[];
  };
  doubtful: number;
};

export const block = (
  cards: readonly Scorecard[],
  name: string,
  bends: Bends,
): Block => {
  const all = (value: Value): boolean => counted(value);
  const right = (value: Value): boolean => value.verdict === "right";
  const valuesFigure = valueFigure(
    cards,
    all,
    right,
    null,
    `${name}/values`,
    bends,
  );
  const fields: Block["fields"] = {};
  for (const field of fieldOrder) {
    const values = cards.flatMap((card) =>
      card.scored.values.filter((value) => value.field === field),
    );
    if (values.length === 0) {
      continue;
    }
    const count = (verdict: string): number =>
      values.filter((value) => value.verdict === verdict).length;
    const own = valueFigure(
      cards,
      (value) => value.field === field && counted(value),
      right,
      partyOf(field),
      `${name}/${field}`,
      bends,
    );
    fields[field] = {
      ...own,
      interval: bends.has("fields given the values' interval")
        ? valuesFigure.interval
        : own.interval,
      exact: values.filter((value) => counted(value) && value.exact === "right")
        .length,
      wrong: count("wrong"),
      missing: count("missing"),
      refused: values.filter((value) => value.refused).length,
      untold: values.filter((value) => value.untold).length,
      doubtful: count("doubtful"),
    };
  }
  const values = cards.flatMap((card) => card.scored.values);
  const { right: tallied, scored } = tally(values, bends);
  const points: Point[] = values.flatMap((value) =>
    (value.verdict === "right" || value.verdict === "wrong") &&
    value.confidence !== null
      ? [{ confidence: value.confidence, right: value.verdict === "right" }]
      : [],
  );
  const rows = cards.reduce(
    (sum, card) => ({
      truth: sum.truth + card.scored.rows.truth,
      predicted: sum.predicted + card.scored.rows.predicted,
      right: sum.right + card.scored.rows.right,
      invented: sum.invented + card.scored.rows.invented,
    }),
    { truth: 0, predicted: 0, right: 0, invented: 0 },
  );
  const precision = rows.predicted === 0 ? null : rows.right / rows.predicted;
  const recall = rows.truth === 0 ? null : rows.right / rows.truth;
  const silent = documentSilent(
    cards.map((card) => ({
      accepted: card.scored.accepted,
      whole: card.scored.whole,
    })),
    bends,
  );
  const scoredCards = cards.filter((card) => card.scored.values.some(counted));
  return {
    documents: cards.length,
    fields,
    values: { ...valuesFigure, right: tallied, of: scored },
    exact: valueFigure(
      cards,
      all,
      (value) => value.exact === "right",
      null,
      `${name}/exact`,
      bends,
    ),
    invented: {
      invented: values.filter((value) => value.verdict === "invented").length,
      of: bends.has("invented rate over every value")
        ? values.length
        : values.filter(
            (value) =>
              value.verdict === "invented" || value.verdict === "empty",
          ).length,
    },
    whole: documentFigure(
      scoredCards,
      (card) => ({ right: card.scored.whole ? 1 : 0, of: 1 }),
      `${name}/whole`,
      bends,
    ),
    accepted: {
      documents: cards.filter((card) => card.scored.accepted).length,
      of: cards.length,
    },
    documentSilent:
      silent.of === 0
        ? figure(new Map(), 0, false, `${name}/document-silent`, bends, [])
        : documentFigure(
            bends.has("silent error over all documents")
              ? cards
              : cards.filter((card) => card.scored.accepted),
            (card) => ({
              right: card.scored.accepted && !card.scored.whole ? 1 : 0,
              of: 1,
            }),
            `${name}/document-silent`,
            bends,
          ),
    coverage: valueFigure(
      cards,
      all,
      (value) => value.accepted,
      null,
      `${name}/coverage`,
      bends,
    ),
    errorAtThreshold: valueFigure(
      cards,
      (value) => counted(value) && value.accepted,
      (value) => value.verdict === "wrong",
      null,
      `${name}/error`,
      bends,
    ),
    fieldSilent: valueFigure(
      cards,
      all,
      (value) => value.accepted && value.verdict === "wrong",
      null,
      `${name}/field-silent`,
      bends,
    ),
    faultAmongAccepted: documentFigure(
      cards,
      (card) => faultAmongAccepted(card, bends),
      `${name}/fault-among-accepted`,
      bends,
    ),
    silentWithMadeUp: documentFigure(
      cards,
      (card) => silentWithMadeUp(card, bends),
      `${name}/silent-with-made-up`,
      bends,
    ),
    untold: {
      untold: values.filter((value) => value.untold).length,
      of: scored,
    },
    unchecked: cards.reduce((sum, card) => sum + card.scored.unchecked, 0),
    acceptedThoughDoubtfulDiffers: cards.filter(
      (card) =>
        card.scored.accepted &&
        card.scored.values.some((value) => value.differs),
    ).length,
    rows: {
      ...rows,
      precision: precision === null ? null : rounded(precision),
      recall: recall === null ? null : rounded(recall),
      f1:
        precision === null || recall === null || precision + recall === 0
          ? null
          : rounded((2 * precision * recall) / (precision + recall)),
    },
    cells: valueFigure(
      cards,
      (value) => value.field.startsWith("lineItems.") && counted(value),
      right,
      null,
      `${name}/cells`,
      bends,
    ),
    calibration: {
      values: points.length,
      withoutConfidence: values.filter(
        (value) =>
          (value.verdict === "right" || value.verdict === "wrong") &&
          value.confidence === null,
      ).length,
      ece: points.length === 0 ? null : rounded(ece(points, bends)),
      bins: binned(points).map((bin) => ({
        bin: bin.bin,
        n: bin.n,
        confidence: rounded(bin.confidence),
        right: rounded(bin.right),
      })),
    },
    doubtful: values.filter((value) => value.verdict === "doubtful").length,
  };
};

export const slices = (
  cards: readonly Scorecard[],
): [string, Scorecard[]][] => {
  const found = new Map<string, Scorecard[]>([["all", [...cards]]]);
  const add = (key: string, card: Scorecard): void => {
    found.set(key, [...(found.get(key) ?? []), card]);
  };
  for (const card of cards) {
    add(`source ${card.source}`, card);
    add(`language ${card.language}`, card);
    add(`level ${card.damage?.level ?? "none"}`, card);
    if (card.damage !== null) {
      add(`kind ${card.damage.kind}`, card);
    }
  }
  return [...found.entries()].sort(([one], [other]) =>
    one === "all" ? -1 : other === "all" ? 1 : one < other ? -1 : 1,
  );
};
