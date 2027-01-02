import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../App.tsx";
import { paperAt, queueAt } from "../desk/address.ts";
import { type Answers, settle } from "../desk/clerk.ts";
import { drawn, placedBy } from "../desk/data.ts";
import { type AnyField, hasValue, rowIn } from "../desk/fields.ts";
import { itemAt } from "../desk/items.ts";
import { shelfKey } from "../desk/kept.ts";
import {
  capital,
  fieldLabel,
  meaningOf,
  noValueIn,
  phraseOf,
  reasonPhrases,
  shownOn,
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
    .replace(/\s+/gu, " ")
    .replace(/ ([,.])/gu, "$1");
const flat = (text: string): string =>
  text
    .replace(/\s+/gu, " ")
    .replace(/ ([,.])/gu, "$1")
    .trim();

const openedOn = (id: string) => {
  const row = rows.find(({ paper }) => paper.id === id);
  if (row === undefined) {
    throw new Error(`${id} is not on the desk`);
  }
  return row.opened;
};
const answeredToTheEnd = (id: string, start: Answers = {}): Answers => {
  let answers = start;
  for (;;) {
    const { open } = settle(openedOn(id), answers, drawn.records);
    if (open.length === 0) {
      return answers;
    }
    answers = {
      ...answers,
      ...Object.fromEntries(
        open.map(({ path, b }) => [
          path,
          { from: hasValue(b) ? ("b" as const) : ("nobody" as const) },
        ]),
      ),
    };
  }
};
const rightName = { typed: "CÔNG TY CỔ PHẦN VẬN TẢI THẠCH VĨ" };
const paperPage = (
  id: string,
  answers: Answers = {},
  path: string | null = null,
): string => {
  const [row] = rowsOn([{ opened: openedOn(id), turn: 0 }], drawn.records, {
    [id]: answers,
  });
  return row === undefined
    ? ""
    : renderToStaticMarkup(
        <Paper
          row={row}
          rows={rows}
          answers={answers}
          path={path}
          isPageOpen={false}
          give={() => ({})}
        />,
      );
};

const currentCard = (html: string): string => {
  const card = html.slice(html.indexOf('<article class="card card-current"'));
  return card.slice(0, card.indexOf("</article>"));
};

type Said = { text: string; language: string | undefined };
const textsIn = (html: string): Said[] => {
  const languages: (string | undefined)[] = [undefined];
  return html.split(/(<[^>]*>)/u).flatMap((part) => {
    if (!part.startsWith("<")) {
      return part.trim() === ""
        ? []
        : [{ text: wordsOf(part), language: languages.at(-1) }];
    }
    if (part.startsWith("</")) {
      languages.pop();
    } else if (!/^<(?:img|input|br)\b/u.test(part)) {
      languages.push(/ lang="(\w+)"/u.exec(part)?.[1] ?? languages.at(-1));
    }
    return [];
  });
};

describe("the queue's page", () => {
  it("marks each name, number and total in question, and no other", () => {
    const html = pageAt(queueAt);
    for (const { paper, settled } of rows) {
      const row =
        html
          .split('<li class="row">')
          .slice(1)
          .find((part) => part.includes(`href="${paperAt(paper.id)}"`)) ?? "";
      const name = shownOn(settled, "supplierName");
      const number = shownOn(settled, "number");
      const heading = wordsOf(row.slice(0, row.indexOf("</h4>")));
      expect(heading.includes("in question")).toBe(name?.isAsked === true);
      const meta = wordsOf(
        row.slice(row.indexOf("row-meta"), row.indexOf("row-total")),
      );
      expect(meta.includes("in question")).toBe(number?.isAsked === true);
    }
    expect(
      rows.some(
        ({ settled }) => shownOn(settled, "supplierName")?.isAsked === true,
      ),
    ).toBe(true);
  });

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
          give={() => ({})}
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

  it("says of every value that stands that both readers give it", () => {
    let count = 0;
    for (const { paper, opened } of rows) {
      for (const path of opened.accepted) {
        const card = currentCard(paperPage(paper.id, {}, path));
        expect(card).toContain("Both readers give it");
        expect(card).not.toContain("Neither reader");
        expect(card).not.toContain("card-number");
        count += 1;
      }
    }
    expect(count).toBe(520);
  });

  it("says that no value was made of a text, and why", () => {
    let count = 0;
    for (const { paper, settled } of rows) {
      for (const { path, a, b } of settled.open) {
        for (const field of [a, b]) {
          if (field?.text !== undefined && !hasValue(field)) {
            const card = wordsOf(currentCard(paperPage(paper.id, {}, path)));
            expect(card).toContain(`${flat(field.text)}, ${noValueIn(field)}`);
            count += 1;
          }
        }
      }
    }
    expect(count).toBe(44);
  });

  it("has a sentence of its own for each way a text is no value", () => {
    const fields = rows.flatMap(({ settled }) =>
      settled.open.flatMap(({ a, b }) => [a, b]),
    );
    const said = new Map<string, number>();
    for (const field of fields) {
      if (field?.text !== undefined && !hasValue(field)) {
        const one = noValueIn(field);
        said.set(one, (said.get(one) ?? 0) + 1);
      }
    }
    expect(Object.fromEntries(said)).toEqual({
      "no value: it begins like an IBAN and is not one": 1,
      "no value: it holds no account number": 1,
      "no value: it is not a calendar date": 1,
      "no value: it names no currency, and the document gives none": 4,
      "no value: it names no percentage up to 100 with at most three decimals, nor an exempt mark": 37,
    });
    expect(noValueIn({ status: "unreadable" } as AnyField)).toBe(
      "no value: it is unreadable",
    );
    expect(noValueIn({ status: "read", issue: "ambiguous" } as AnyField)).toBe(
      "no value: it can be read in more than one way",
    );
  });

  it("says how many are open, and for how many the decision waits", () => {
    let fewer = 0;
    for (const { paper, settled } of rows) {
      const [open, waits] = [settled.open.length, settled.waitsFor.length];
      const head = wordsOf(pageAt(paperAt(paper.id)));
      expect(head).toContain(
        waits === 0
          ? `${String(open)} to answer `
          : `${String(open)} to answer, the decision waits for ${String(waits)} `,
      );
      fewer += waits > 0 && waits < open ? 1 : 0;
    }
    expect(fewer).toBeGreaterThan(5);
  });

  it("says of an account only what both of its doubts have in common", () => {
    const id = "generated-000070";
    const [, other] = drawn.records.suppliers.filter(
      ({ bankAccount }) => bankAccount !== null,
    );
    const answers = { bankAccount: { typed: other?.bankAccount ?? "" } };
    const { decided, open } = settle(openedOn(id), answers, drawn.records);
    const reason = decided?.reasons.find(({ rule }) => rule === "bank account");
    expect(reason?.state).toBe("in doubt");
    expect(open.map(({ path }) => path)).not.toContain("bankAccount");
    expect(wordsOf(paperPage(id, answers))).toContain(
      "Bank account may not be the supplier's",
    );
  });

  it("heads and ends each paper with how it stands", () => {
    const standings = {
      "on hold": [/On hold for \w+ reasons?/u, /It stays on hold: /u],
      "needs review": [
        /Held against the shop's records|No records are kept for this paper/u,
        /It stays to be looked at: /u,
      ],
      matches: [
        /Nothing in the shop's records speaks against it/u,
        /Nothing in the records speaks against it, so the paper is released\./u,
      ],
      settled: [
        /No records are kept for this paper/u,
        /The paper is settled\. There is no record to hold it against\./u,
      ],
    } as const;
    const seen = new Map<string, number>();
    const starts = (id: string): Answers[] => [
      {},
      { "lineItems.0": { from: "nobody" } },
      ...(id.includes("-vn1-") ? [{ supplierName: rightName }] : []),
      ...(openedOn(id).paper.hasRecords
        ? [{ bankAccount: { from: "a" as const } }]
        : []),
    ];
    for (const { paper, opened } of rows) {
      for (const start of starts(paper.id)) {
        for (const answers of [start, answeredToTheEnd(paper.id, start)]) {
          const { standing, open, decided, marks } = settle(
            opened,
            answers,
            drawn.records,
          );
          const page = wordsOf(paperPage(paper.id, answers));
          for (const [other, [heading, end]] of Object.entries(standings)) {
            const isThis = other === standing;
            const isSameHeading =
              other === "settled" && standing === "needs review";
            if (isThis || !isSameHeading) {
              expect(
                heading.test(page) &&
                  !(other === "needs review" && standing === "settled"),
              ).toBe(isThis);
            }
            expect(end.test(page)).toBe(isThis && open.length === 0);
          }
          const level = { "on hold": "hold", "needs review": "look" }[
            standing as string
          ];
          if (open.length === 0 && level !== undefined) {
            const end = page.slice(page.indexOf("It stays "));
            for (const reason of decided?.reasons ?? []) {
              if (reason.level === level) {
                expect(end).toContain(phraseOf(reason));
              }
            }
            expect(end.includes("it does not add up")).toBe(marks.length > 0);
          }
          seen.set(standing, (seen.get(standing) ?? 0) + 1);
        }
      }
    }
    expect([...seen.keys()].toSorted()).toEqual(
      Object.keys(standings).toSorted(),
    );
  });

  it("waits for nothing when nothing is left to ask", () => {
    const id = "generated-000338";
    const answers = {
      ...answeredToTheEnd(id),
      "lineItems.0": { from: "nobody" as const },
    };
    const { decided } = settle(openedOn(id), answers, drawn.records);
    expect(decided?.reasons[0]?.waitsFor).toEqual(["quantities"]);
    const page = wordsOf(paperPage(id, answers));
    expect(page).toContain("Nothing is left to ask.");
    expect(page).not.toContain("Waits for");
    expect(page).toContain(
      `It stays to be looked at: ${reasonPhrases["line items"]["not told"]}; it does not add up.`,
    );
    expect(wordsOf(paperPage("generated-vn1-000095"))).toContain(
      "Waits for supplier",
    );
  });

  it("names beside an answer the reader whose reading it is", () => {
    for (const reader of ["a", "b"] as const) {
      for (const { paper, settled } of rows) {
        const given = settled.open.filter((question) =>
          hasValue(question[reader]),
        );
        const page = wordsOf(
          paperPage(
            paper.id,
            Object.fromEntries(
              given.map(({ path }) => [path, { from: reader }]),
            ),
          ),
        );
        for (const question of given) {
          expect(page).toContain(
            `${flat(question[reader]?.text ?? "")}, as reader ${reader.toUpperCase()} has it`,
          );
        }
        expect(page).not.toContain(
          `as reader ${reader === "a" ? "B" : "A"} has it`,
        );
      }
    }
  });

  it("marks what is Vietnamese, and nothing else, as Vietnamese", () => {
    const own = /[\u1ea0-\u1ef9ăđơư]/iu;
    const english =
      /in question|typed by you|as reader|no value|Line \d|Description|Tax rate|Supplier/u;
    const pages = rows
      .filter(({ paper }) => paper.language === "vi")
      .flatMap(({ paper, settled }) => [
        paperPage(paper.id),
        paperPage(
          paper.id,
          {
            ...answeredToTheEnd(paper.id, { supplierName: rightName }),
            total: { typed: "Một trăm" },
          },
          "supplierName",
        ),
        ...settled.open.map(({ path }) => paperPage(paper.id, {}, path)),
      ]);
    expect(pages.length).toBeGreaterThan(20);
    for (const { text, language } of [pageAt(queueAt), ...pages].flatMap(
      textsIn,
    )) {
      if (own.test(text)) {
        expect([text, language]).toEqual([text, "vi"]);
      }
      if (english.test(text)) {
        expect([text, language]).toEqual([text, undefined]);
      }
    }
  });

  it("offers both answers to a column, and the second opens the table", () => {
    const html = pageAt(paperAt("fatura-42-185"));
    const card = currentCard(html);
    expect(wordsOf(card)).toContain("Is there a column “Unit price”?");
    const cell = paperAt("fatura-42-185", "lineItems.0.unitPrice");
    expect(card).toMatch(
      new RegExp(`<a class="button" href="${cell}">There is one</a>`, "u"),
    );
    expect(html).not.toContain('<details class="lines" open');
    const table = pageAt(cell);
    expect(table).toContain('<details class="lines" open');
    expect(wordsOf(table.slice(table.indexOf("cell-chosen")))).toMatch(
      /^cell-chosen"> Unit price/u,
    );
  });

  it("shows the record's account on the card of the bank account", () => {
    const html = pageAt(paperAt("generated-000372", "bankAccount"));
    expect(wordsOf(currentCard(html))).toContain(
      "On record GB84EXMP41375301242486 (supplier 3)",
    );
  });

  it("cuts a place on page two out of page two", () => {
    const id = "generated-long-000026";
    const { accepted, pathIn } = openedOn(id);
    const placed = placedBy.get(id);
    let second = 0;
    for (const path of accepted) {
      const [place] = placed?.values[pathIn(path).a ?? ""] ?? [];
      const picture = placed?.pages[(place?.[0] ?? 0) - 1]?.picture;
      if (picture !== undefined && (place?.[0] === 2 || rowIn(path) === null)) {
        const card = currentCard(paperPage(id, {}, path));
        expect(card).toContain(`<img src="papers/${picture}"`);
        second += place?.[0] === 2 ? 1 : 0;
      }
    }
    expect(second).toBe(20);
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
          give={() => ({})}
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
        taxRate: { from: "nobody" },
        total: { typed: "banana" },
      },
    });
    const page = wordsOf(html);
    expect(page).toContain("Needs review");
    expect(page).toContain("1 to answer");
    expect(page).toContain("Your answer is not taken");
    expect(html).toContain('value="banana"');
    expect(page).toContain("Not taken: it is not an amount.");
    expect(page).not.toContain("Released");
  });

  it("says what a field means where its name does not, and nowhere else", () => {
    const htmlOn = (path: string, kind: "invoice" | "order"): string => {
      const id =
        kind === "order" ? "generated-order-000021" : "generated-000372";
      return pageAt(paperAt(id, path));
    };
    const meaningsOn = (path: string, kind: "invoice" | "order"): string =>
      wordsOf(htmlOn(path, kind));
    expect(meaningOf("lineItems.0.amount", "invoice")).toBeNull();
    expect(meaningOf("number", "invoice")).toBeNull();
    for (const [path, kind] of [
      ["taxRate", "invoice"],
      ["series", "invoice"],
      ["amountDue", "invoice"],
      ["number", "order"],
      ["poNumber", "order"],
      ["lineItems.0.taxRate", "order"],
    ] as const) {
      const meaning = meaningOf(path, kind);
      expect(meaning).not.toBeNull();
      expect(meaningsOn(path, kind)).toContain(meaning);
      const tied = `aria-describedby="meaning-${path}"`;
      const html = htmlOn(path, kind);
      expect(html.split(tied)).toHaveLength(2);
      expect(html).toContain(`<p class="small" id="meaning-${path}">`);
    }
    const rate = meaningsOn("taxRate", "invoice");
    expect(rate.split("The paper prints none, or several")).toHaveLength(3);
    expect(meaningsOn("bankAccount", "invoice")).not.toContain("or several");
    expect(
      wordsOf(paperPage("generated-000372", { taxRate: { from: "nobody" } })),
    ).toContain("Tax rate the paper prints none, or several");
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

  it("names the authors of the receipts wherever it counts them", () => {
    for (const address of [queueAt, "#/papers", "#/scorecard"]) {
      const html = pageAt(address);
      expect(wordsOf(html)).toContain(flat(drawn.attribution.cord));
      expect(html).toContain('<a href="https://github.com/clovaai/cord">');
    }
  });

  it("credits FATURA beside its picture, with a link to the licence", () => {
    for (const { paper } of rows) {
      const html = pageAt(paperAt(paper.id));
      const credit = '<a href="https://creativecommons.org/licenses/by/4.0/">';
      expect(html.includes(credit)).toBe(paper.source === "fatura");
      if (paper.source === "fatura") {
        expect(wordsOf(html).replace(/ ([,.])/gu, "$1")).toContain(
          drawn.attribution.fatura,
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
