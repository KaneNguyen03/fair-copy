import type { Bends } from "./bends.ts";

export const seed = "fair-copy/entry-11";
export const draws = 1000;
export const z = 1.959964;
export const fewestDocuments = 10;
export const fewestValues = 20;
export const fewestParties = 5;
export const mostApproximateParties = 11;
export const largestShare = 1 / 3;
export const bins = 10;

export type Unit = { right: number; of: number };
export type Interval = {
  lower: number;
  upper: number;
  by: "bootstrap" | "wilson";
};

export const hashed = (text: string): number => {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
};

export const generator = (start: number): (() => number) => {
  let state = start >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

const randomFor = (name: string, bends: Bends): (() => number) =>
  generator(
    bends.has("seed drawn anew")
      ? Math.floor(Math.random() * 4294967296)
      : hashed(`${seed}/${name}`),
  );

export const share = (units: readonly Unit[]): number => {
  const right = units.reduce((sum, unit) => sum + unit.right, 0);
  const of = units.reduce((sum, unit) => sum + unit.of, 0);
  return of === 0 ? Number.NaN : right / of;
};

export const resampled = (
  units: readonly Unit[],
  name: string,
  bends: Bends,
): number[] => {
  const random = randomFor(name, bends);
  const found: number[] = [];
  while (found.length < draws) {
    let right = 0;
    let of = 0;
    for (let draw = 0; draw < units.length; draw += 1) {
      const unit = units[Math.floor(random() * units.length)];
      right += unit?.right ?? 0;
      of += unit?.of ?? 0;
    }
    if (of > 0) {
      found.push(right / of);
    }
  }
  return found;
};

export const percentiles = (values: readonly number[]): [number, number] => {
  const sorted = [...values].sort((one, other) => one - other);
  const rank = (share: number): number =>
    sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)] ?? Number.NaN;
  return [rank(0.025), rank(0.975)];
};

export const wilson = (right: number, n: number): Interval => {
  const p = right / n;
  const squared = z * z;
  const denominator = 1 + squared / n;
  const centre = (p + squared / (2 * n)) / denominator;
  const half =
    (z * Math.sqrt((p * (1 - p)) / n + squared / (4 * n * n))) / denominator;
  return {
    lower: Math.max(0, centre - half),
    upper: Math.min(1, centre + half),
    by: "wilson",
  };
};

export const interval = (
  units: readonly Unit[],
  name: string,
  bends: Bends,
): Interval => {
  const right = units.reduce((sum, unit) => sum + unit.right, 0);
  const of = units.reduce((sum, unit) => sum + unit.of, 0);
  if (right === 0 || right === of) {
    return wilson(right, of);
  }
  const [lower, upper] = percentiles(resampled(units, name, bends));
  return { lower, upper, by: "bootstrap" };
};

export type Size = {
  documents: number;
  values: number;
  largest: number;
  parties: number | null;
};

export const printable = (size: Size, bends: Bends): boolean =>
  bends.has("small figures printed") ||
  (size.documents >= fewestDocuments &&
    size.values >= fewestValues &&
    size.largest <= size.values * largestShare &&
    (size.parties === null || size.parties >= fewestParties));

export type Point = { confidence: number; right: boolean };

export type Bin = {
  bin: number;
  n: number;
  confidence: number;
  right: number;
};

export const binned = (points: readonly Point[]): Bin[] => {
  const found = new Map<number, Point[]>();
  for (const point of points) {
    const bin = Math.min(bins - 1, Math.floor(point.confidence * bins));
    found.set(bin, [...(found.get(bin) ?? []), point]);
  }
  return [...found.entries()]
    .sort(([one], [other]) => one - other)
    .map(([bin, members]) => ({
      bin,
      n: members.length,
      confidence:
        members.reduce((sum, member) => sum + member.confidence, 0) /
        members.length,
      right: members.filter((member) => member.right).length / members.length,
    }));
};

export const ece = (points: readonly Point[], bends: Bends): number => {
  const filled = binned(points);
  if (bends.has("empty bins as nought")) {
    return (
      filled.reduce(
        (sum, bin) => sum + Math.abs(bin.right - bin.confidence),
        0,
      ) / bins
    );
  }
  return filled.reduce(
    (sum, bin) =>
      sum + (bin.n / points.length) * Math.abs(bin.right - bin.confidence),
    0,
  );
};

export type Passage = { accepted: boolean; whole: boolean };

export const documentSilent = (
  documents: readonly Passage[],
  bends: Bends,
): Unit => {
  const accepted = documents.filter((document) => document.accepted);
  return {
    right: accepted.filter((document) => !document.whole).length,
    of: bends.has("silent error over all documents")
      ? documents.length
      : accepted.length,
  };
};
