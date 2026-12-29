import { describe, expect, it } from "vitest";
import {
  canonical,
  type Prediction,
  predictionProblems,
} from "./prediction.ts";

const good = (): Prediction => ({
  reader: { name: "A", model: "rules", version: "1", settings: {} },
  run: { commit: "abc", workflow: "1", processor: "x86", loadSeconds: 1 },
  documents: [
    {
      id: "generated-000001",
      pages: [{ sha256: "00", bytes: 1 }],
      refused: "a time-out",
      seconds: 1,
    },
  ],
  sha256: "00",
});

describe("the shape of a prediction", () => {
  it("takes a well-formed file", () => {
    expect(predictionProblems(good())).toEqual([]);
  });

  it("refuses a file without its reader, a document read twice, neither reading nor refusal, and a confidence above one", () => {
    const bad = good();
    const [first] = bad.documents;
    if (first === undefined) {
      throw new Error("no document");
    }
    bad.documents.push(
      { ...first },
      {
        id: "generated-000002",
        pages: [],
        seconds: 1,
        confidence: { total: 1.5 },
      },
    );
    const problems = predictionProblems({ ...bad, reader: { name: "A" } });
    expect(problems).toEqual([
      "the reader's name, model and version are not all given",
      "generated-000001: read twice",
      "generated-000002: no page it saw",
      "generated-000002: neither a reading nor a refusal, or both",
      "generated-000002: confidence of total is not between 0 and 1",
    ]);
  });

  it("writes canonical JSON whatever the order of keys", () => {
    expect(canonical({ b: [2, { d: 1, c: 0 }], a: "x" })).toBe(
      canonical({ a: "x", b: [2, { c: 0, d: 1 }] }),
    );
  });
});
