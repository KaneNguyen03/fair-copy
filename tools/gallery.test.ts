import { describe, expect, it } from "vitest";
import { fieldAt, rowsOf } from "../site/src/desk/fields.ts";
import { damage } from "../site/src/gallery/data.ts";
import { everyOne } from "./confidence.ts";
import {
  gallery,
  galleryText,
  type Inputs,
  inputs,
  Refused,
  wrongPath,
} from "./gallery.ts";

type Files = { readFileSync: (path: string, encoding: "utf8") => string };
const filesWithoutNodeTypes = "node:fs";
const { readFileSync }: Files = await import(filesWithoutNodeTypes);

const all = everyOne("calibration");
const withChange = (change: (given: Inputs) => void): Inputs => {
  const given = inputs();
  change(given);
  return given;
};
const some = <T>(value: T | undefined): T => {
  if (value === undefined) {
    throw new Error("the fixture has moved");
  }
  return value;
};

describe("the papers on which a wrong value passed", () => {
  const made = gallery(inputs(), all);

  it("stand in the committed file as the readings of calibration give them", () => {
    expect(readFileSync(wrongPath, "utf8")).toBe(galleryText(made));
  });

  it("are every one that the results name, but for the receipts", () => {
    const named = inputs()
      .confidence.faultsAccepted.filter(({ id }) => !id.startsWith("cord-"))
      .map(({ id, path }) => `${id} ${path}`);
    expect(made.papers.map(({ id, path }) => `${id} ${path}`).sort()).toEqual(
      named.sort(),
    );
  });

  it("are of calibration, and the damaged one of dev: nothing is of test", () => {
    const splits = new Map(
      (
        JSON.parse(readFileSync("docs/golden/sets.json", "utf8")) as {
          id: string;
          split: string;
        }[]
      ).map(({ id, split }) => [id, split]),
    );
    expect(new Set(made.papers.map(({ id }) => splits.get(id)))).toEqual(
      new Set(["calibration"]),
    );
    expect(splits.get(damage.id)).toBe("dev");
  });

  it("are told apart where both readers give the key's total a second time", () => {
    const twice = made.papers.filter((one) => one.twice !== null);
    expect(twice.map(({ id }) => id.slice(0, 9))).toEqual(
      twice.map(() => "fatura-48"),
    );
    expect(twice.map((one) => one.twice?.label)).toEqual(
      twice.map(() => "BALANCE DUE"),
    );
    expect(twice.map((one) => one.twice?.amount)).toContain("925.17 USD");
    const ours = made.papers.filter((one) => one.twice === null);
    expect(ours.map(({ printed, a }) => [printed, a])).toEqual([
      [
        "Pastries and biscuits, per person",
        "Pastries and biscuits, per.person",
      ],
      [null, "1"],
      [
        "Máy in đa năng (in, scan, photocopy)",
        "Máy in da năng (in, scan, photocopy)",
      ],
      ["2", "1"],
    ]);
    expect(ours.map(({ line }) => line)).toEqual([3, null, 8, 1]);
  });

  it("count on how many papers the number of a column was taken", () => {
    expect(made.numbered).toEqual({ papers: 46, passed: 2, byOneReader: 8 });
    expect(made.of.withoutALabel + made.of.unsure).toBe(715);
  });

  it("count a line of numbers also where a speck stands beside one", () => {
    const priceOf = (row: unknown): number =>
      Number(
        (row as { unitPrice?: { text?: string } }).unitPrice?.text?.replace(
          /\D/gu,
          "",
        ) || Infinity,
      );
    const forms = all.filter(({ paper }) => paper.entry.language === "vi");
    const least = Math.min(
      ...forms.flatMap(({ paper }) => rowsOf(paper.entry.truth).map(priceOf)),
    );
    expect(least).toBeGreaterThan(1000);
    const withALineOfNumbers = forms
      .filter(({ paper }) =>
        rowsOf(paper.a.document).some((row) => priceOf(row) < 10),
      )
      .map(({ paper }) => paper.entry.id);
    expect(withALineOfNumbers).toContain("generated-vn1-000029");
    expect(withALineOfNumbers).toHaveLength(7);
    const byB = ["15", "19", "87", "102", "105"].map(
      (number) => `generated-vn1-${number.padStart(6, "0")}`,
    );
    expect(new Set([...withALineOfNumbers, ...byB]).size).toBe(
      made.numbered.passed + made.numbered.byOneReader,
    );
    expect(
      forms.filter(
        ({ paper }) =>
          fieldAt(paper.entry.truth, "lineItems.0.quantity")?.text === "1",
      ),
    ).toHaveLength(9);
  });

  it("have one on which A made a line of the numbers and B did not", () => {
    const { entry, a, b } = some(
      all.find(({ paper }) => paper.entry.id === "generated-vn1-000015"),
    ).paper;
    const first = (document: typeof a.document, name: string) =>
      fieldAt(document, `lineItems.0.${name}`)?.text;
    expect(rowsOf(a.document)).toHaveLength(rowsOf(entry.truth).length + 1);
    expect([
      first(a.document, "quantity"),
      first(a.document, "unitPrice"),
    ]).toEqual(["1", "2"]);
    expect(rowsOf(b.document)).toHaveLength(rowsOf(entry.truth).length);
    expect(first(b.document, "quantity")).toBe("1");
    expect(first(entry.truth, "quantity")).not.toBe("1");
    expect(first(b.document, "unitPrice")).toBe(
      first(entry.truth, "unitPrice"),
    );
  });

  it("say how many questions half of our papers leave", () => {
    const asked = all
      .filter(({ paper }) => paper.entry.source === "generated")
      .map((one) => one.asked);
    const { papers, half } = made.questions;
    expect([papers, half]).toEqual([150, 8]);
    expect(asked).toHaveLength(papers);
    const withAtLeast = (count: number): number =>
      asked.filter((one) => one >= count).length;
    expect(withAtLeast(half)).toBeGreaterThanOrEqual(papers / 2);
    expect(withAtLeast(half + 1)).toBeLessThan(papers / 2);
  });
});

type OneOfAll = (typeof all)[number];
const withoutTheTotal = (one: OneOfAll): OneOfAll => {
  const document = some(one.paper.b.document ?? undefined);
  return {
    ...one,
    paper: {
      ...one.paper,
      b: {
        ...one.paper.b,
        document: {
          ...document,
          fields: { ...document.fields, total: { status: "absent" } },
        },
      },
    },
  };
};
const withFirstQuantity = (
  { paper }: OneOfAll,
  text: string,
): OneOfAll["paper"]["b"] => {
  const document = some(paper.b.document ?? undefined);
  const { lineItems } = document;
  if (lineItems.status !== "read") {
    throw new Error("the fixture has moved");
  }
  const [first, ...rest] = lineItems.rows;
  return {
    ...paper.b,
    document: {
      ...document,
      lineItems: {
        ...lineItems,
        rows: [
          {
            ...some(first),
            quantity: { ...some(first).quantity, text } as never,
          },
          ...rest,
        ],
      },
    },
  };
};

describe("the command refuses", () => {
  const faulty = all.find(
    ({ paper, given }) =>
      paper.entry.source === "generated" &&
      given.some(({ alike, right }) => alike && !right),
  );
  it.each<[string, () => [Inputs, typeof all], RegExp]>([
    [
      "another number of faults than the results have",
      () => [
        withChange((given) => {
          some(given.confidence.groups["FATURA"]).acceptedFaulty += 1;
        }),
        all,
      ],
      /not as many as the results say/u,
    ],
    [
      "two faults on one paper",
      () => [
        withChange((given) => {
          some(given.confidence.groups["our papers"]).acceptedFaulty += 1;
        }),
        [...all, some(faulty)],
      ],
      /one paper has two faults/u,
    ],
    [
      "receipts on whose faults two files disagree, of as many values",
      () => [
        withChange((given) => {
          const cord = some(
            given.confidence.groups["CORD, possibly seen in training"],
          );
          cord.acceptedFaulty -= 1;
          cord.acceptedRight += 1;
        }),
        all,
      ],
      /two files disagree on the receipts/u,
    ],
    [
      "receipts on whose values two files disagree, with as many faults",
      () => [
        withChange((given) => {
          some(
            given.confidence.groups["CORD, possibly seen in training"],
          ).acceptedRight += 1;
        }),
        all,
      ],
      /two files disagree on the receipts/u,
    ],
    [
      "a total that one reader does not give as well",
      () => [
        inputs(),
        all.map((one) =>
          one.paper.entry.id === "fatura-48-053" ? withoutTheTotal(one) : one,
        ),
      ],
      /both readers give the total of fatura-48-053 as well, and one does not/u,
    ],
    [
      "a column's number that one reader took, and that passed",
      () => [
        inputs(),
        all.map((one) =>
          one.paper.entry.id === "generated-vn1-000015"
            ? {
                ...one,
                paper: { ...one.paper, b: withFirstQuantity(one, "5") },
              }
            : one,
        ),
      ],
      /passed where both took it, and alone there/u,
    ],
    [
      "a column's number that both took, and that did not pass",
      () => [
        inputs(),
        all.map((one) =>
          one.paper.entry.id === "generated-vn1-000064"
            ? {
                ...one,
                paper: { ...one.paper, b: withFirstQuantity(one, "1") },
              }
            : one,
        ),
      ],
      /passed where both took it, and alone there/u,
    ],
    [
      "another middle number of questions than the results have",
      () => [
        withChange((given) => {
          given.confidence.questions.median += 1;
        }),
        all,
      ],
      /questions .* not as many as the results say/u,
    ],
  ])("%s", (_, broken, message) => {
    const [given, papers] = broken();
    expect(() => gallery(given, papers)).toThrow(Refused);
    expect(() => gallery(given, papers)).toThrow(message);
  });
});
