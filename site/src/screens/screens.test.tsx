import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../App.tsx";
import { paperAt, queueAt } from "../desk/address.ts";
import { drawn } from "../desk/data.ts";
import { itemAt } from "../desk/items.ts";
import { shelfKey } from "../desk/kept.ts";
import {
  capital,
  fieldLabel,
  phraseOf,
  reasonPhrases,
  whyWords,
} from "../desk/labels.ts";
import { countsOf, deskOf, rowsOn } from "../desk/queue.ts";
import { readable } from "../desk/words.ts";
import { Paper } from "./Paper.tsx";
import { Queue } from "./Queue.tsx";

const desk = deskOf(drawn);
const rows = rowsOn(desk, drawn.records, {});

const shelfWith = (answers: unknown) => ({
  getItem: (key: string) =>
    key === shelfKey
      ? JSON.stringify({ version: drawn.version, answers })
      : null,
  setItem: () => undefined,
  removeItem: () => undefined,
});
const pageAt = (hash: string, answers: unknown = {}): string =>
  renderToStaticMarkup(<App hash={hash} shelf={shelfWith(answers)} />);

const entities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
};
const wordsOf = (html: string): string =>
  html
    .replace(/<[^>]*>/gu, " ")
    .replace(/&(?:amp|lt|gt|quot|#x27);/gu, (one) => entities[one] ?? one)
    .replace(/\s+/gu, " ");
const flat = (text: string): string => text.replace(/\s+/gu, " ").trim();

describe("the queue's page", () => {
  it("counts what the rows hold, and moves with them", () => {
    for (const some of [rows, rows.slice(1), rows.slice(9)]) {
      const { alike, values, open } = countsOf(some);
      const page = wordsOf(renderToStaticMarkup(<Queue rows={some} />));
      expect(page).toContain(`${String(alike)} of ${String(values)} values`);
      expect(page).toContain(`${String(open)} questions open`);
    }
  });

  it("gives each paper one link, and says why it is held", () => {
    const html = pageAt(queueAt);
    for (const { paper, settled } of rows) {
      expect(
        html
          .split("<h4")
          .slice(1)
          .filter((part) => part.includes(`href="${paperAt(paper.id)}"`)),
      ).toHaveLength(1);
      for (const reason of settled.decided?.reasons ?? []) {
        if (reason.level !== "note") {
          expect(wordsOf(html).toLowerCase()).toContain(phraseOf(reason));
        }
      }
    }
  });

  it("says three counts of the closed receipts and nothing else", () => {
    const html = pageAt(queueAt);
    const closed = html.slice(html.indexOf("row-closed"));
    const row = closed.slice(0, closed.indexOf("</li>"));
    expect(row).not.toMatch(/<a|<img|cord-/u);
    expect(wordsOf(row)).toContain("Eight real receipts, closed");
    expect(wordsOf(row)).toContain("47 of their 126 values");
  });

  it("does not offer a hold that is none", () => {
    const withoutHolds = rows.filter(
      ({ settled }) => settled.standing !== "on hold",
    );
    const page = renderToStaticMarkup(<Queue rows={withoutHolds} />);
    expect(page).not.toContain("Open an invoice on hold");
    expect(page).toContain("Open the next paper");
  });
});

describe("a paper's page", () => {
  it("shows every reason of core, its two sides and what it waits for", () => {
    for (const { paper, settled } of rows) {
      const page = wordsOf(pageAt(paperAt(paper.id)));
      for (const reason of settled.decided?.reasons ?? []) {
        const shown = readable(reason, "en-GB");
        expect(page).toContain(capital(phraseOf(reason)));
        for (const part of [shown.paper, shown.record].flatMap((side) =>
          side.split("; "),
        )) {
          expect(page).toContain(flat(part));
        }
        for (const rule of reason.unchecked) {
          expect(page).toContain(rule);
        }
      }
    }
  });

  it("shows what core shows, when core shows something else", () => {
    const [first] = rows;
    const reason = first?.settled.decided?.reasons[0];
    if (first === undefined || reason === undefined) {
      throw new Error("the first paper has no reason");
    }
    const other = {
      ...first,
      settled: {
        ...first.settled,
        decided: {
          decision: "on hold" as const,
          reasons: [{ ...reason, rule: "amount" as const, paper: "planted" }],
        },
      },
    };
    const page = wordsOf(renderToStaticMarkup(<Queue rows={[other]} />));
    expect(page.toLowerCase()).toContain(reasonPhrases.amount[reason.state]);
    const own = wordsOf(
      renderToStaticMarkup(
        <Paper
          row={other}
          rows={[other]}
          answers={{}}
          path={null}
          isPageOpen={false}
          give={() => undefined}
        />,
      ),
    );
    expect(own).toContain("planted");
    expect(own).toContain("On hold for one reason");
  });

  it("opens each question at its address, with both readings", () => {
    for (const { paper, opened, settled } of rows) {
      const { kind } = opened.merged.document;
      const some = settled.open.filter((_, at) => at % 7 === 0);
      for (const { path, a, b, why } of some) {
        const html = pageAt(paperAt(paper.id, path));
        const card = wordsOf(html.slice(html.indexOf("card-current")));
        expect(card).toContain(whyWords[why]);
        expect(card.toLowerCase()).toContain(
          fieldLabel(path, kind).toLowerCase(),
        );
        for (const field of [a, b]) {
          if (field?.text !== undefined) {
            expect(card).toContain(flat(field.text));
          }
        }
        expect(html).toContain(paperAt(paper.id, itemAt(path)));
      }
    }
  });

  it("says which reader is silent, and why", () => {
    const [paper] = drawn.papers;
    if (paper === undefined) {
      throw new Error("no paper");
    }
    const why = "the answer was cut off at the limit";
    const silent = {
      ...drawn,
      papers: [
        {
          ...paper,
          readings: { ...paper.readings, b: null },
          refused: { a: null, b: why },
        },
      ],
    };
    const [row] = rowsOn(deskOf(silent), drawn.records, {});
    if (row === undefined) {
      throw new Error("the paper is gone");
    }
    const page = wordsOf(
      renderToStaticMarkup(
        <Paper
          row={row}
          rows={[row]}
          answers={{}}
          path={null}
          isPageOpen={false}
          give={() => undefined}
        />,
      ),
    );
    expect(page).toContain(
      `Reader B has no reading of this paper : ${why}. So nothing stands without you.`,
    );
    expect(page).toContain("Both readers agree on 0 of");
  });

  it("leads to every header field, asked, settled or given by nobody", () => {
    for (const { paper, opened } of rows) {
      const html = pageAt(paperAt(paper.id));
      const unreached = Object.keys(opened.merged.document.fields).filter(
        (path) => !html.includes(`href="${paperAt(paper.id, path)}"`),
      );
      const current = /card-current/u.test(html) ? 1 : 0;
      expect(unreached.length).toBeLessThanOrEqual(current);
    }
  });

  it("keeps a refused answer in sight and the question open", () => {
    const html = pageAt(paperAt("generated-000338", "total"), {
      "generated-000338": {
        supplierAddress: { from: "b" },
        taxRate: { from: "b" },
        total: { typed: "banana" },
      },
    });
    const page = wordsOf(html);
    expect(page).toContain("Needs review");
    expect(page).toContain("1 to answer");
    expect(page).toContain("Your answer is not taken");
    expect(html).toContain('value="banana"');
    expect(page).not.toContain("Released");
  });

  it("writes what was typed as text and never as markup", () => {
    const planted = '<img src=x onerror="alert(1)">';
    const html = pageAt(paperAt("generated-vn1-000095"), {
      "generated-vn1-000095": {
        supplierName: { typed: planted },
        supplierAddress: { typed: planted },
      },
    });
    expect(wordsOf(html)).toContain(planted);
    expect(html).not.toContain("<img src=x");
  });

  it("credits FATURA beside its picture, with a link to the licence", () => {
    for (const { paper } of rows) {
      const html = pageAt(paperAt(paper.id));
      const credit = '<a href="https://creativecommons.org/licenses/by/4.0/">';
      expect(html.includes(credit)).toBe(paper.source === "fatura");
      if (paper.source === "fatura") {
        expect(wordsOf(html).replace(/ ([,.])/gu, "$1")).toContain(
          drawn.attribution,
        );
      }
    }
  });
});

it("an address that leads nowhere leads to the queue", () => {
  const html = pageAt("#/paper/generated-0");
  expect(wordsOf(html)).toContain("There is no such page");
  expect(html).toContain(`href="${queueAt}"`);
});
