import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import allowed from "../../../tools/allowed_media.json" with { type: "json" };
import { App } from "../App.tsx";
import { howAt } from "../desk/address.ts";
import { open, settle } from "../desk/clerk.ts";
import { fieldAt } from "../desk/fields.ts";
import { pathLabel } from "../desk/labels.ts";
import { damage } from "../gallery/data.ts";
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
const linksOf = (title: string): string[] =>
  [
    ...some(
      html.split("<li><h2>").find((step) => step.startsWith(title)),
    ).matchAll(/href="([^"]+)"/gu),
  ].map(([, address]) => some(address));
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
    expect(page).toContain(
      "Once the person has answered that none is printed Released",
    );
    expect(page).not.toContain("made up for this page");
    expect(page).toContain(
      "The invoice and the shop's records are invented. What each step gave is what the programs really gave, though not all on one day.",
    );
  });

  it("says at the top why a person is asked, and what a series is", () => {
    const asked =
      "B also gave a series, the symbol that Vietnamese VAT invoices print beside their number. This invoice prints none, and A gave none. So a person is asked.";
    expect(page).toContain(asked);
    expect(page.indexOf(asked)).toBeLessThan(page.indexOf("The decision"));
    expect(
      pageOf(({ paper }) => {
        const { b } = paper.readings;
        some(b).fields.series = structuredClone(
          some(paper.readings.a).fields.series,
        );
      }),
    ).not.toContain("gave a series");
  });

  it("has every step, one after the other, each with its code and document", () => {
    expect(
      steps.map(
        (step) =>
          step.split(/ (?=An |A f|A is|B is|Where|Rules|A s|One r|The g)/u)[0],
      ),
    ).toEqual([
      "The paper",
      "The file is checked",
      "Program A reads the print",
      "Program B looks at the page",
      "The two are laid side by side",
      "The values are checked against each other",
      "The paper is held against the shop's records",
      "The decision",
      "Against the truth",
    ]);
    for (const step of steps) {
      expect(step).toContain("Code of this step, notes on this step.");
    }
  });

  it.each([
    ["The paper", "batch/src/fair_copy_batch/damage/kinds.py", "damage"],
    ["The file is", "batch/src/fair_copy_batch/guard/door.py", "guard"],
    ["Program A", "batch/src/fair_copy_batch/mapper/rules.py", "extractor-a"],
    ["Program B", "batch/src/fair_copy_batch/vision/form.py", "extractor-b"],
    ["The two are", "core/src/merge.ts", "merge"],
    ["The values are", "core/src/rules.ts", "schema"],
    ["The paper is held", "core/src/reconcile.ts", "reconcile"],
    ["The decision", "site/src/desk/clerk.ts", "screens"],
    ["Against", "evals/src/document.ts", "metrics"],
  ])("%s: its links lead to its own code and notes", (title, code, notes) => {
    const main = "https://github.com/KaneNguyen03/fair-copy/blob/main/";
    expect(linksOf(title === "The paper" ? "The paper<" : title)).toEqual(
      expect.arrayContaining([`${main}${code}`, `${main}docs/${notes}.md`]),
    );
  });

  it("says how the paper was taken, and that no score counts it", () => {
    expect(steps[0]).toContain(
      "A hash picked it among the development invoices that both programs had read, before anybody had looked at how it came out.",
    );
    expect(steps[0]).toContain(
      "No score of this site counts it. Our rule's estimate is that all of its 22 values can surely still be read.",
    );
  });

  it("shows at the top the page that both programs read", () => {
    const [top] = html.split('<ol class="steps">');
    const pictures = [...some(top).matchAll(/<img src="([^"]+)"/gu)];
    const read = some(damage.pages.find(({ isRead }) => isRead));
    expect(read).toMatchObject(some(walk.paper.damage));
    expect(pictures.map(([, src]) => src)).toEqual([
      `gallery/${some(walk.placed.pages[0]).picture}`,
    ]);
    expect(some(walk.placed.pages[0]).picture).toBe(`${walk.paper.id}-1.webp`);
  });

  it("says what the check of the file is for, and that it came later", () => {
    expect(steps[1]).toContain(
      "A file can be broken, enormous or something else than it says. So its first bytes, its size and its measures are looked at before any program opens it, and it is opened in a process of its own first. This one is a PNG of 266,603 bytes and 1,240 by 1,754 pixels; up to 25,000,000 bytes and 64,000,000 pixels may pass.",
    );
    expect(steps[1]).toContain(
      "This check was built on 31 December 2026, after both programs had read the invoice. It has let the same picture in since.",
    );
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
      "It was least sure of the series: the lowest probability in it is 0.60, where 1 is certain. That figure plays no part in the decision.",
    );
    expect(steps[3]).toContain('"series": "INV-2026-9522"');
  });

  it("gives B's answer with the names that B was asked for", () => {
    expect(steps[3]).toContain(
      '"supplier_name": "Harrowmere Office Supplies Ltd"',
    );
    expect(steps[3]).toContain('"order_number": "PO-14578"');
    expect(steps[3]).toContain('"unit_price": "26.53"');
    expect(steps[3]).not.toMatch(/"[a-z]+[A-Z][A-Za-z]*":/u);
  });

  it("links the run of each program beside that program", () => {
    const runs = "https://github.com/KaneNguyen03/fair-copy/actions/runs/";
    expect(linksOf("Program A")).toContain(`${runs}52566420167`);
    expect(linksOf("Program A")).not.toContain(`${runs}52696995667`);
    expect(linksOf("Program B")).toContain(`${runs}52696995667`);
    expect(linksOf("Program B")).not.toContain(`${runs}52566420167`);
  });

  it("lays both readings side by side, and names what is asked", () => {
    expect(steps[4]).toContain("22 of 23. A person is asked about the rest.");
    expect(steps[4]).toContain(
      "Series, asked A gives none, B gives INV-2026-9522. That is the invoice number once more, and no series. The person answers that none is printed.",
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
    const ofAll = walk.records.invoices;
    expect(earlier).toEqual(
      ofAll.filter((one) => one.supplier === some(supplier).id),
    );
    expect(earlier.length).toBeGreaterThan(0);
    expect(earlier.length).toBeLessThan(ofAll.length);
    expect(steps[6]).toContain(
      "The names differ, and the rule lets that pass, since the tax number and the bank account are the ones on record. We set this trap on purpose. It tests that a supplier is found by its number and not by its name, and the right outcome is a match. The other name is reported nowhere, and a bookkeeper may want to know of it.",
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
    expect(steps[6]).toContain("None of the rules objects.");
    const held = pageOf(({ records }) => {
      for (const one of records.suppliers) {
        one.bankAccount = "GB00OTHER";
      }
    });
    expect(held).toContain("The decision On hold");
    expect(held).toContain("One of the rules objects.");
    expect(held).not.toContain("the rule lets that pass");
    expect(held).not.toContain("that alone sends the invoice to a person");
  });

  it("has a step that decides, and says what decided it", () => {
    expect(steps[7]).toContain(
      "One reading is open, and that alone sends the invoice to a person. A mark in step 6 or an objection in step 7 would have done the same. The gravest objections, such as another bank account than the one on record, put an invoice on hold.",
    );
    expect(steps[7]).toContain(
      "Now Needs review Once the person has answered that none is printed Released",
    );
    const { answered } = followed();
    expect(fieldAt(answered.document, "series")?.status).toBe("absent");
    expect(steps[5]).toMatch(/^The values are checked/u);
    expect(steps[6]).toMatch(/^The paper is held/u);
  });

  it("ends with what it cost, and sends on to where something went wrong", () => {
    expect(steps[8]).toContain("All 22 values that passed are right.");
    expect(steps[8]).toContain(
      "B also gives a series, which the paper does not print. A gives none, so it did not pass, and a person is asked once.",
    );
    expect(steps[8]).toContain(
      "That is what it costs on an easy paper. Half of the 150 calibration papers that we drew ourselves leave 8 questions or more.",
    );
    expect(steps[8]).toContain(
      "One paper proves nothing. The scorecard counts 150 others. The papers show ten others, from calibration, on which a value passed that our key calls wrong. Those on real receipts are counted there and not shown.",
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
