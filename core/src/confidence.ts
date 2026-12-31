import calibrator from "./calibrator.json" with { type: "json" };
import type { Merged, Place, Table } from "./merge.ts";
import type { Flag } from "./rules.ts";

export type Figures = Readonly<Record<string, readonly number[]>>;

export const signs = [
  "the readers differ",
  "only A gives it",
  "only B gives it",
  "A's lowest score",
  "B's lowest probability inside the value",
  "B's probability of opening a value",
  "the other reader's own figure, where they differ",
  "a mark with a part in dispute",
  "a mark whose parts both read alike",
  "a sum",
  "a text",
  "a code",
  "a date",
  "a rate",
  "a receipt",
  "an order",
  "a Vietnamese paper",
] as const;
export type Sign = (typeof signs)[number];

export type Trust = "agreement" | "three lines" | "fit";
export type Calibrator = {
  trust: Trust;
  passing: number;
  others: number;
  weights: { base: number } & Partial<Record<Sign, number>>;
};

export type Frozen = {
  chosen: string;
  threshold: number;
  table: Table;
  calibrator: Calibrator;
};
export const frozen = calibrator as Frozen;

export type Evidence = Place & {
  signs: Partial<Record<Sign, number>>;
  disputed: boolean;
};

export const placeOf = (flagged: string): string =>
  flagged
    .replace(/^fields\./u, "")
    .replace(/^lineItems\.rows\[(\d+)\]\./u, "lineItems.$1.");

const nearest = 0.001;
const spread = 3;

const scaled = (probability: number | undefined): number => {
  if (probability === undefined) {
    return 0;
  }
  const kept = Math.min(1 - nearest, Math.max(nearest, probability));
  return Math.log(kept / (1 - kept)) / spread;
};

const kindSigns: Partial<Record<Place["kind"], Sign>> = {
  sum: "a sum",
  text: "a text",
  code: "a code",
  date: "a date",
  rate: "a rate",
};

const situationSigns: Partial<Record<Place["situation"], Sign>> = {
  differ: "the readers differ",
  "only A": "only A gives it",
  "only B": "only B gives it",
};

const lowest = 0;
const opening = 2;

export const evidenceOf = (
  { document, places }: Merged,
  flags: readonly Flag[],
  figuresOfA: Figures,
  figuresOfB: Figures,
): Evidence[] => {
  const situations = new Map(
    places.map(({ path, situation }) => [path, situation]),
  );
  const marks = new Map<string, boolean>();
  for (const flag of flags) {
    const parts = flag.fields.map(placeOf);
    const disputed = parts.some((part) => {
      const situation = situations.get(part);
      return situation !== undefined && situation !== "same";
    });
    for (const part of parts) {
      marks.set(part, disputed || (marks.get(part) ?? false));
    }
  }
  const paper: Partial<Record<Sign, number>> = {
    ...(document.kind === "receipt" ? { "a receipt": 1 } : {}),
    ...(document.kind === "order" ? { "an order": 1 } : {}),
    ...(document.locale === "vi-VN" ? { "a Vietnamese paper": 1 } : {}),
  };
  return places.map((place) => {
    const a = place.a === null ? undefined : figuresOfA[place.a];
    const b = place.b === null ? undefined : figuresOfB[place.b];
    const [fromA, fromB] = [
      place.taken === "A" || place.situation === "same",
      place.taken === "B" || place.situation === "same",
    ];
    const mark = marks.get(place.path);
    const [situation, kind] = [
      situationSigns[place.situation],
      kindSigns[place.kind],
    ];
    return {
      ...place,
      disputed: mark === true,
      signs: {
        ...paper,
        ...(situation === undefined ? {} : { [situation]: 1 }),
        ...(kind === undefined ? {} : { [kind]: 1 }),
        ...(mark === undefined
          ? {}
          : mark
            ? { "a mark with a part in dispute": 1 }
            : { "a mark whose parts both read alike": 1 }),
        ...(fromA ? { "A's lowest score": scaled(a?.[lowest]) } : {}),
        ...(fromB
          ? {
              "B's lowest probability inside the value": scaled(b?.[lowest]),
              "B's probability of opening a value": scaled(b?.[opening]),
            }
          : {}),
        ...(place.situation === "differ"
          ? {
              "the other reader's own figure, where they differ": scaled(
                (fromA ? b : a)?.[lowest],
              ),
            }
          : {}),
      },
    };
  });
};

export const passes = (trust: Trust, evidence: Evidence): boolean =>
  evidence.situation === "same" &&
  (trust === "agreement" || !evidence.disputed);

export const confidenceOf = (
  { trust, passing, others, weights }: Calibrator,
  evidence: Evidence,
): number => {
  if (trust !== "fit") {
    return passes(trust, evidence) ? passing : others;
  }
  const { base, ...rest } = weights;
  const sum = Object.entries(evidence.signs).reduce(
    (total, [sign, value]) => total + (rest[sign as Sign] ?? 0) * value,
    base,
  );
  return 1 / (1 + Math.exp(-sum));
};

export const confidencesOf = (
  calibrator: Calibrator,
  evidence: readonly Evidence[],
): Record<string, number> =>
  Object.fromEntries(
    evidence
      .filter(({ taken }) => taken !== "ask")
      .map((one) => [one.path, confidenceOf(calibrator, one)]),
  );
