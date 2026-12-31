import { describe, expect, it } from "vitest";
import { earned, fitted, type Sample } from "./logistic.ts";

const many = (
  right: number,
  wrong: number,
  signs: Record<string, number>,
): Sample[] => [
  ...Array.from({ length: right }, () => ({ signs, right: true })),
  ...Array.from({ length: wrong }, () => ({ signs, right: false })),
];

const likely = (sum: number): number => 1 / (1 + Math.exp(-sum));

describe("the logistic fit", () => {
  it("gives a group without a sign its share, one right and one faulty value added", () => {
    const { base } = fitted(many(300, 100, {}), ["alike"]);
    expect(likely(base)).toBeCloseTo(301 / 402, 6);
  });

  it("is never certain, not even where nothing was wrong", () => {
    const { base } = fitted(many(5000, 0, {}), ["alike"]);
    expect(likely(base)).toBeCloseTo(5001 / 5002, 8);
  });

  it("comes near the share of each of two large groups", () => {
    const samples = [...many(9900, 100, { alike: 1 }), ...many(6000, 4000, {})];
    const weights = fitted(samples, ["alike"]);
    expect(likely(weights.base)).toBeCloseTo(0.6, 2);
    expect(likely(weights.base + (weights["alike"] ?? 0))).toBeCloseTo(0.99, 2);
  });

  it("stands where its slope is nought, the ridge counted in", () => {
    const samples = [
      ...many(70, 30, { alike: 1, score: 0.4 }),
      ...many(20, 60, { score: -1.1 }),
      ...many(30, 25, { alike: 1 }),
    ];
    const weights = fitted(samples, ["alike", "score"]);
    const slope = (sign: string): number =>
      samples.reduce((sum, sample) => {
        const total =
          weights.base +
          (weights["alike"] ?? 0) * (sample.signs["alike"] ?? 0) +
          (weights["score"] ?? 0) * (sample.signs["score"] ?? 0);
        return (
          sum +
          (sample.signs[sign] ?? 0) * ((sample.right ? 1 : 0) - likely(total))
        );
      }, 0) - (weights[sign] ?? 0);
    expect(slope("alike")).toBeCloseTo(0, 8);
    expect(slope("score")).toBeCloseTo(0, 8);
  });

  it("gives no weight to a sign with fewer than twenty of either", () => {
    const samples = [
      ...many(500, 19, { rare: 1 }),
      ...many(20, 20, { enough: 1 }),
      ...many(100, 100, {}),
    ];
    expect(earned(samples, ["rare", "enough"])).toEqual(["enough"]);
    expect(Object.keys(fitted(samples, ["rare", "enough"]))).toEqual([
      "base",
      "enough",
    ]);
  });
});
