import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import allowed from "../../../tools/allowed_media.json" with { type: "json" };
import { App } from "../App.tsx";
import { howAt } from "../desk/address.ts";
import { open, settle } from "../desk/clerk.ts";
import { fieldAt } from "../desk/fields.ts";
import { pathLabel } from "../desk/labels.ts";
import { followed, walk } from "../walk/data.ts";
import type { Walk } from "../walk/walk.ts";
import { How, recordsFor } from "./How.tsx";

const shelf = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};
const wordsOf = (html: string): string =>
  html
    .replace(/<(?:dt|dd|th|td|li|p|h\d|tr|figcaption|summary|ol)\b/gu, " <")
    .replace(/<[^>]*>/gu, "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replace(/\s+/gu, " ");
const some = <T,>(value: T | undefined | null): T => {
  if (value === undefined || value === null) {
    throw new Error("the page has moved");
  }
  return value;
};
const html = renderToStaticMarkup(<App hash={howAt} shelf={shelf} />);
const page = wordsOf(html);
const steps = some(html.split('<ol class="steps">')[1])
  .split(/<li><h2>/u)
  .slice(1)
  .map((step) => wordsOf(`<h2>${step}`).trim());
const pageOf = (change: (one: Walk) => void): string => {
  const one = structuredClone(walk);
  change(one);
  return wordsOf(renderToStaticMarkup(<How one={followed(one)} />));
};

describe("how it works", () => {
  it("begins with what came out, and what it costs", () => {
    expect(page).toContain(
      "One invoice, from its picture to the decision. All 22 printed values passed and are right, and still a person is asked once.",
    );
    expect(page).toContain("The decision Needs review");
    expect(page).toContain("When the person has answered Released");
  });

  it("has every step, one after the other, each with its code and document", () => {
    expect(
      steps.map(
        (step) =>
          step.split(/ (?=An|A f|A is|B is|Where|Rules|The s|The g)/u)[0],
      ),
    ).toEqual([
      "The paper",
      "The door",
      "Program A reads the print",
      "Program B looks at the page",
      "The two are laid side by side",
      "The values are checked against each other",
      "The paper is held against the shop's records",
      "Against the truth",
    ]);
    for (const step of steps) {
      expect(step).toContain("Its code · Its document");
    }
  });

  it("says that the door came later, and what it saw of this picture", () => {
    expect(steps[1]).toContain(
      "This door was built on 31 December 2026, after both programs had read this paper. Shown the same picture since, it let it in.",
    );
    expect(steps[1]).toContain("266,603 bytes, of at most 25,000,000");
    expect(steps[1]).toContain("1,240 by 1,754, of at most 64,000,000 in all");
  });

  it("gives what each program gave, and when", () => {
    expect(steps[2]).toContain(
      "It found 50 pieces of print. Rules of ours made 22 values of them",
    );
    expect(steps[2]).toContain("It read the paper on 29 December, in a run");
    const boxes = some(html.split('<ol class="steps">')[1]).match(
      /class="cut-mark"/gu,
    );
    expect(boxes).toHaveLength(Object.values(walk.placed.values).flat().length);
    expect(steps[3]).toContain("It gave 23 values.");
    expect(steps[3]).toContain(
      "It was least sure of the series: the lowest probability in it is 0.60, where 1 is certain.",
    );
    expect(steps[3]).toContain('"series": "INV-2026-9522"');
  });

  it("lays both readings side by side, and names what is asked", () => {
    expect(steps[4]).toContain("22 of 23. A person is asked about the rest.");
    expect(steps[4]).toContain(
      "Series, asked A gives none, B gives INV-2026-9522",
    );
    const { opened } = followed();
    for (const { path } of opened.merged.places) {
      const a = fieldAt(walk.paper.readings.a, path)?.text ?? "none";
      const b = fieldAt(walk.paper.readings.b, path)?.text ?? "none";
      expect(steps[4]).toContain(
        `${pathLabel(path, "invoice")} ${opened.accepted.has(path) ? "passes" : "asked"} ${a} ${b}`,
      );
    }
  });

  it("does not leave a step out in which nothing happens", () => {
    expect(steps[5]).toContain(
      "On this paper none of them has anything to say.",
    );
    const marked = pageOf(({ paper }) => {
      for (const reading of Object.values(paper.readings)) {
        const { total } = some(reading).fields;
        if (total.status === "read" && total.value !== null) {
          total.value.minor += 100;
        }
      }
    });
    expect(marked).not.toContain("none of them has anything to say");
    expect(marked).toMatch(/On this paper \w+ of them objects?:/u);
  });

  it("says that the record has another name, and lets the records speak", () => {
    const { supplier, order, earlier } = recordsFor(followed());
    expect(steps[6]).toContain(
      "Here the number is on record under another firm's name, and that is one of the traps we set. The rule goes by the number.",
    );
    expect(steps[6]).toContain(
      `Harrowmere Office Supplies Ltd, GB 502 6368 66 ${some(supplier).name}, GB 502 6368 66`,
    );
    expect(steps[6]).toContain(
      "GB63 EXMP 4000 0001 2345 67 GB63 EXMP 4000 0001 2345 67",
    );
    expect(steps[6]).toContain("PO-14578, £83.51 PO-14578, open, £83.51");
    expect(some(order).lines).toHaveLength(1);
    expect(steps[6]).toContain("3 ordered 3, received 3");
    expect(steps[6]).toContain(`${String(earlier.length)} earlier invoices`);
    expect(steps[6]).toContain("Nothing in the records speaks against it.");
    const held = pageOf(({ records }) => {
      for (const one of records.suppliers) {
        one.bankAccount = "GB00OTHER";
      }
    });
    expect(held).toContain("The decision On hold");
    expect(held).toContain("One of the rules speaks against it.");
  });

  it("ends with what it cost, and sends on to where something went wrong", () => {
    expect(steps[7]).toContain("All 22 values that passed are right.");
    expect(steps[7]).toContain(
      "B also gives a series, which the paper does not print. A gives none, so it did not pass, and a person is asked once.",
    );
    expect(steps[7]).toContain(
      "That is what the program costs on a good paper.",
    );
    expect(steps[7]).toContain(
      "One paper proves nothing. The scorecard counts 150 others, and the papers show every one on which something wrong did pass.",
    );
    const wrong = pageOf(({ outcome }) => {
      some(outcome.verdicts.find(({ path }) => path === "total")).verdict =
        "wrong";
    });
    expect(wrong).toContain("22 values passed, and one of them is wrong.");
    expect(wrong).toContain("one is wrong: total.");
  });

  it("is decided by the same core as the queue", () => {
    const opened = some(open(walk.paper));
    const settled = settle(opened, {}, walk.records);
    expect(settled.decided).toEqual(walk.outcome.decided);
    expect([...opened.accepted].sort()).toEqual(
      [...walk.outcome.accepted].sort(),
    );
  });

  it("has the source of each of its pictures in its own caption", () => {
    const listed = new Map(allowed.map((one) => [one.path, one]));
    const figures = html.split("<figure").slice(1);
    expect(figures).toHaveLength(2);
    for (const figure of figures) {
      const src = some(/<img src="([^"]+)"/u.exec(figure)?.[1]);
      expect(listed.get(`site/public/${src}`)?.source).toBe("generated");
      expect(wordsOf(figure)).toContain("Drawn by this project, MIT");
    }
  });
});
