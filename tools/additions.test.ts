import { describe, expect, it } from "vitest";
import { type Addition, corrected, rowsOf } from "../evals/src/additions.ts";
import { straight } from "../evals/src/bends.ts";
import { hasValue, sameValue, cellKinds } from "../evals/src/fields.ts";
import { readingsOf } from "../evals/src/prediction.ts";
import type { Results } from "../evals/src/score.ts";
import { scorecards } from "../evals/src/score.ts";
import { type Block, faultAmongAccepted } from "../evals/src/summary.ts";
import {
  additionsTable,
  blocksOf,
  refusal,
  type Report,
  reported,
  splits,
} from "./additions.ts";
import { checkedPrediction, doubt, threshold, touchedBy } from "./score.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

const text = (path: string): string => readFileSync(path, "utf8");
const json = <T>(path: string): T => JSON.parse(text(path)) as T;
const kept = json<Report>("evals/results/additions.json");
const counted = splits.filter((split) => kept.splits[split] !== undefined);

describe("the count of additions", { timeout: 600_000 }, () => {
  it("is what the command makes of the committed keys and readings", () => {
    const report = reported();
    expect(JSON.parse(JSON.stringify(report))).toEqual(kept);
    expect(additionsTable(report)).toBe(text("evals/results/additions.md"));
  });

  it("counts test once", () => {
    expect(refusal("calibration", true)).toBeNull();
    expect(refusal("test", false)).toBeNull();
    expect(refusal("test", true)).toContain("counted once");
    expect(refusal("dev", false)).toContain("calibration|test");
  });
});

const moved = ({
  rows,
  whole,
  documentSilent,
  faultAmongAccepted: faults,
  silentWithMadeUp,
  ...rest
}: Block) => ({
  moving: { rows, whole, documentSilent, faults, silentWithMadeUp },
  rest,
});

describe.each(counted)("on %s", { timeout: 600_000 }, (split) => {
  const labelled = json<{
    documents: { id: string; additions: Addition[] }[];
  }>(`evals/additions/cord-${split}.json`).documents;
  const additions = new Map(labelled.map((one) => [one.id, one.additions]));
  const readers = Object.entries(kept.splits[split]?.readers ?? {});

  it.each(readers)("%s keeps the scorer's own figures", (_, reader) => {
    const slug = reader.reader.toLowerCase().replace(/[^a-z0-9]+/gu, "-");
    const results = json<Results>(`evals/results/${slug}.json`);
    for (const [name, part] of Object.entries(reader.parts)) {
      const own = results.splits[split]?.blocks[name] as Block;
      const { rows, whole, documentSilent, silentWithMadeUp } = own;
      expect(part.figures.scorer).toEqual({
        rows,
        whole,
        documentSilent,
        faultAmongAccepted: own.faultAmongAccepted,
        silentWithMadeUp,
      });
    }
  });

  it.each(readers)(
    "%s: what leaves is the label's, one by one",
    (_, reader) => {
      const prediction = checkedPrediction(reader.prediction);
      const readings = readingsOf(prediction);
      const members = touchedBy(prediction).filter(
        (entry) => entry.split === split && entry.source === "cord",
      );
      const cards = scorecards(members, readings, doubt(), threshold);
      const papers = members.map((entry, at) => {
        const card = cards[at];
        const reading = readings.get(entry.id);
        if (card === undefined || reading === undefined) {
          throw new Error(`${entry.id}: no reading`);
        }
        const own = additions.get(entry.id) ?? [];
        const correction = corrected(entry.truth, reading, card.scored, own);
        return { entry, card, reading, own, correction };
      });
      for (const { entry, card, reading, own, correction } of papers) {
        const { scored, told, leaves, leftOver } = correction;
        if (own.length === 0) {
          expect(scored, entry.id).toEqual(card.scored);
        }
        const given = rowsOf(reading.document);
        for (const { line, addition, same } of told) {
          for (const path of same) {
            const cell = path.split(".")[2] as "amount";
            const label = own[addition]?.cells[cell];
            const value = given[line]?.[cell];
            expect(
              label !== undefined &&
                value !== undefined &&
                hasValue(label) &&
                hasValue(value) &&
                sameValue(cellKinds[cell], label.value, value.value, straight),
              `${entry.id} ${path}`,
            ).toBe(true);
          }
        }
        const before = card.scored.stray.map(({ path }) => path);
        const after = scored.stray.map(({ path }) => path);
        expect([...after, ...leaves].sort()).toEqual([...before].sort());
        expect(after).toEqual(expect.arrayContaining(leftOver));
        const accepted = card.scored.stray.filter(
          (one) => one.accepted && leaves.includes(one.path),
        ).length;
        const faults = faultAmongAccepted(card, straight);
        expect(faultAmongAccepted({ scored }, straight)).toEqual({
          right: faults.right - accepted,
          of: faults.of - accepted,
        });
      }
      const blocks = blocksOf(papers, "any");
      expect(moved(blocks.corrected).rest).toEqual(moved(blocks.scorer).rest);
    },
  );
});
