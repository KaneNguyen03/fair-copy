export const bendNames = [
  "decimal place forgiven",
  "sign forgiven",
  "currency ignored",
  "last tax digit forgiven",
  "case not folded",
  "variants not folded",
  "rows paired by position",
  "invented row not counted",
  "invented not counted",
  "both empty counted right",
  "doubtful counted",
  "sealed counted",
  "denominator the predicted",
  "not-looked-for scored",
  "ambiguous counted right",
  "bootstrap over values",
  "seed drawn anew",
  "empty bins as nought",
  "silent error over all documents",
  "small figures printed",
  "invented cell forgiven in whole",
  "leading zeros dropped",
  "fields given the values' interval",
  "document without a reading dropped",
  "invented rate over every value",
  "mark stops a value",
  "made up forgiven among the accepted",
  "asked counted as left out",
] as const;

export type BendName = (typeof bendNames)[number];

export type Bends = ReadonlySet<BendName>;

export const straight: Bends = new Set();
