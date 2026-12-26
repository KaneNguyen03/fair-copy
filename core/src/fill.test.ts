import { describe, expect, it } from "vitest";
import type { Document } from "./document.generated.ts";
import cordReceipt from "./examples/cord-receipt.json" with { type: "json" };
import ownReceipt from "./examples/own-receipt.json" with { type: "json" };
import { type Draft, fillTruth } from "./fill.ts";

const draftOf = (document: Document): Draft =>
  JSON.parse(
    JSON.stringify(document, (key, value: unknown) =>
      key === "value" ||
      key === "issue" ||
      key === "candidates" ||
      key === "reason"
        ? undefined
        : value,
    ),
  ) as Draft;

describe("the Node step fills a draft with the project's own readers", () => {
  it.each([
    ["own-receipt", ownReceipt],
    ["cord-receipt", cordReceipt],
  ] as const)("gives back the example %s from its texts", (_, example) => {
    const { document, errors, flags } = fillTruth(draftOf(example as Document));
    expect(document).toEqual(example);
    expect(errors).toEqual([]);
    expect(flags).toEqual([]);
  });

  it("keeps the three kinds of missing as they are", () => {
    const draft = draftOf(cordReceipt as Document);
    expect(fillTruth(draft).document.fields.issueDate).toEqual({
      status: "not-looked-for",
    });
    expect(fillTruth(draft).document.fields.discount).toEqual({
      status: "absent",
    });
  });

  it("reports the schema errors of a draft that breaks the schema", () => {
    const draft = {
      ...draftOf(ownReceipt as Document),
      schemaVersion: 2,
    } as unknown as Draft;
    const { errors, flags } = fillTruth(draft);
    expect(errors).not.toEqual([]);
    expect(flags).toEqual([]);
  });

  it("reports the flag of a text that disagrees with the rest of the paper", () => {
    const draft = draftOf(ownReceipt as Document);
    draft.fields.total = {
      status: "read",
      text: "126.000 ₫",
      at: [{ page: 1, box: [0.55, 0.7, 0.9, 0.74] }],
    };
    expect(fillTruth(draft).flags.map((flag) => flag.rule)).toContain(
      "total-arithmetic",
    );
  });
});
