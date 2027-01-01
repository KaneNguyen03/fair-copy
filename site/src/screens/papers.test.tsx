import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import allowed from "../../../tools/allowed_media.json" with { type: "json" };
import { App } from "../App.tsx";
import { paperAt, papersAt, queueAt } from "../desk/address.ts";
import { drawn } from "../desk/data.ts";
import { cutBy, damage, gallery, truth } from "../gallery/data.ts";
import type { Gallery } from "../gallery/gallery.ts";
import {
  differing,
  kindsOfDamage,
  notes,
  printedOn,
  spotOf,
} from "../gallery/words.ts";
import { LargePage, Papers } from "./Papers.tsx";

const shelf = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};
const at = (hash: string): string =>
  renderToStaticMarkup(<App hash={hash} shelf={shelf} />);
const wordsOf = (html: string): string =>
  html
    .replace(/<(?:dt|dd|th|td|li|p|h\d|tr|figcaption|summary)\b/gu, " <")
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
const html = at(papersAt);
const page = wordsOf(html);
const cards = html.split('<li class="wrong').slice(1);
const cardOf = (id: string): string =>
  some(cards.find((card) => card.includes(`gallery/${id}-cut.webp`))).split(
    "</li>",
  )[0] ?? "";

describe("the papers", () => {
  it("open with every fault, its bounds, and the worse figure beneath", () => {
    expect(page).toContain(
      "On ten of the 200 papers that may be shown, a value passed that our answer key calls wrong, and nobody was asked. Here are all ten.",
    );
    expect(page).toContain(
      "On 100 real receipts, which are not shown, it happened on 11: 15 of 503 values, and at least 10 of these are printed on the receipt as additions, for which our key has no place.",
    );
    expect(page).toContain(
      "Four are on papers of our own, misread or made up. Six are on papers of FATURA, a public set of invented invoices: the amount is read rightly and given under two names, and the key has one of them.",
    );
    expect(page).toContain(
      "Another 715 values passed there that the key cannot judge: 453 on FATURA, whose key has no label for them, such as the lines of its tables, and 262 on our own papers, where damage may have made the value unreadable.",
    );
    expect(page).toContain(
      "The ten are 10 of the 6,733 values that passed and that the key can judge. 3 printed values are given by neither program, and nobody is asked about them.",
    );
  });

  it("say what the programs and the key are before they use them", () => {
    const told = page.indexOf("Two programs, A and B, read every paper.");
    expect(told).toBeGreaterThan(0);
    expect(told).toBeLessThan(page.indexOf("A reads"));
    expect(page).toContain("The key is the list of right answers.");
    expect(page).toContain(
      "These are calibration papers: on these 200 it was chosen when a value may pass.",
    );
  });

  it("count with the file, and not with what was true once", () => {
    const fewer: Gallery = { ...gallery, papers: gallery.papers.slice(2, 7) };
    expect(wordsOf(renderToStaticMarkup(<Papers all={fewer} />))).toContain(
      "Two are on papers of our own, misread or made up. Three are on papers of FATURA",
    );
  });

  it("name the cause first, and give what is printed beside what was read", () => {
    const ours = gallery.papers.filter(({ twice }) => twice === null);
    expect(cards).toHaveLength(ours.length + 1);
    for (const { id, printed, a, b } of ours) {
      const { cause, says } = some(notes[id]);
      const card = wordsOf(cardOf(id)).trim();
      expect(card).toContain(cause);
      expect(card.indexOf(cause)).toBeLessThan(card.indexOf("·"));
      expect(card).toContain(`Printed ${printed ?? "no such line"}`);
      expect(card).toContain(`A reads ${a}`);
      expect(card).toContain(`B reads ${b}`);
      expect(card).toContain(says ?? cause);
    }
    expect(Object.keys(notes).sort()).toEqual(ours.map(({ id }) => id).sort());
  });

  it("mark what was read otherwise", () => {
    const marksOn = (id: string): string[] =>
      [...cardOf(id).matchAll(/<mark>([^<]*)<\/mark>/gu)].map(
        ([, text]) => text ?? "",
      );
    expect(marksOn("generated-000312")).toEqual([".", "."]);
    expect(marksOn("generated-vn1-000087")).toEqual(["d", "d"]);
    expect(marksOn("generated-vn1-000102")).toEqual(["1", "1"]);
    expect(marksOn("generated-vn1-000015")).toEqual([]);
    expect(marksOn("fatura-48-053")).toEqual([]);
    expect(differing("aab", "ab")).toEqual({
      before: "a",
      other: "",
      after: "b",
    });
    expect(differing("a", "a")).toEqual({ before: "a", other: "", after: "" });
  });

  it("show one of the six in full, and each of the others with its amount", () => {
    const [first, ...others] = gallery.papers.filter(
      ({ twice }) => twice !== null,
    );
    const { id, a, b, twice } = some(first);
    const card = wordsOf(cardOf(id));
    expect(card).toContain("Printed BALANCE DUE 95.87 $");
    expect(card).toContain(`A reads ${a}, as the total and as the amount due`);
    expect(card).toContain(`B reads ${b}, as the total and as the amount due`);
    expect(card).toContain(
      `What is compared is the value, here ${some(twice).amount}.`,
    );
    const list = wordsOf(some(html.split('<ul class="others">')[1]));
    expect(others).toHaveLength(5);
    for (const { printed } of others) {
      expect(list).toContain(
        `BALANCE DUE ${some(printed)}Open the page large: Invoice, ${some(printed)}`,
      );
    }
    expect(page).toContain("The same on five more");
  });

  it("say of the form, and not of the language, where its numbers were taken", () => {
    expect(page).toContain(
      "The row is printed on all 46 of these invoices in calibration. On 2 both programs took its 1 for a quantity, so it passed. On 7 more one of them did, and it did not pass.",
    );
  });

  it("say to whom does not see the cut where on the page it is", () => {
    expect(cardOf("fatura-48-053")).toContain(
      'alt="The bottom right of the page, around amount due"',
    );
    expect(cardOf("generated-000312")).toContain(
      'alt="The middle left of the page, around line 3, description"',
    );
    const cut = some(cutBy.get("generated-000312"));
    expect(spotOf({ ...cut, centre: [0.5, 0.5] })).toBe(
      "the middle of the page",
    );
    expect(spotOf({ ...cut, centre: [1, 0] })).toBe(
      "the top right of the page",
    );
  });

  it("show no receipt, and say why, and what passed on them", () => {
    expect(html).not.toMatch(/cord-/u);
    expect(page).toContain(
      "They are photographs of real purchases, and Kane Nguyen, whose project this is, has not yet approved showing any of them. On 11 of them a value passed that counts as a fault: 15 of 503 values, and at least 10 of these are printed on the receipt as additions, such as a choice of sauce, for which our key has no place.",
    );
  });
});

describe("the damaged invoice", () => {
  const section = some(html.split('aria-labelledby="damaged"')[1]);

  it("says first that nobody has read its pages", () => {
    const said = wordsOf(section);
    expect(said.indexOf("No program has read these 27 pages.")).toBeLessThan(
      said.indexOf("22 values"),
    );
    expect(said).toContain(
      "The number under four of them is our rule's estimate of how many of the 22 values can surely still be read. It may be too strict. All the others keep 22.",
    );
  });

  it("has a number where it is lower, and no other", () => {
    const thumbs = section.split('<button type="button" class="thumb-page">');
    const shown = thumbs.flatMap((thumb) => {
      const name = /generated-001207-([a-z]+)-([a-z]+)-small/u.exec(thumb);
      return name === null
        ? []
        : [
            [
              name[1],
              name[2],
              /(\d+) of 22/u.exec(wordsOf(thumb))?.[1] ?? null,
            ],
          ];
    });
    expect(shown).toEqual(
      damage.pages.map(({ kind, level, surely }) => [
        kind,
        level,
        surely === damage.values ? null : String(surely),
      ]),
    );
    expect(shown).toHaveLength(27);
  });

  it("names each kind above its pictures", () => {
    const kinds = section.split("<h3>").slice(1);
    for (const [kind, [name]] of Object.entries(kindsOfDamage)) {
      const own = some(kinds.find((one) => one.startsWith(`${name}, `)));
      expect(
        [...own.matchAll(/generated-001207-([a-z]+)-[a-z]+-small/gu)].map(
          ([, shown]) => shown,
        ),
      ).toEqual([kind, kind, kind]);
    }
    expect(new Set(damage.pages.map(({ kind }) => kind))).toEqual(
      new Set(Object.keys(kindsOfDamage)),
    );
  });

  it("has all its 22 values beside it, as a person writes them", () => {
    const values = printedOn(truth);
    expect(values).toHaveLength(damage.values);
    const table = wordsOf(some(html.split('<table class="truth-table">')[1]));
    for (const { text, value } of values) {
      expect(table).toContain(`${text} ${value ?? "as printed"}`);
    }
    for (const row of [
      "Total total £83.51 83.51 GBP",
      "Date issueDate 03/06/2026 3 June 2026",
      "Tax rate taxRate 20% as printed",
      "Supplier's tax number supplierTaxId GB 502 6368 66 as printed",
      "Line 1, unit price unitPrice £26.53 26.53 GBP",
      "Line 1, quantity quantity 3 as printed",
    ]) {
      expect(table).toContain(row);
    }
    expect(table).toContain(
      "Not printed: series, period from, period to, service charge, rounding.",
    );
    expect(table).toContain('"lineItems": {');
  });
});

describe("every picture has its source and its licence", () => {
  const listed = new Map(allowed.map((one) => [one.path, one]));
  const says: Record<string, RegExp> = {
    FATURA: /FATURA.*CC BY 4\.0/u,
    generated: /[Dd]rawn by this project, MIT/u,
  };
  const pictures = (of: string): { src: string; at: number }[] =>
    [...of.matchAll(/<img[^>]*src="([^"]+)"/gu)].map(({ 1: src, index }) => ({
      src: some(src),
      at: index,
    }));
  const creditOf = (src: string): RegExp =>
    some(says[some(listed.get(`site/public/${src}`)).source]);

  it("in the caption of its own figure, on the page of the papers", () => {
    const large = renderToStaticMarkup(
      <LargePage
        page={{
          picture: damage.clean.large,
          name: "Clean",
          source: "generated",
        }}
        close={() => undefined}
      />,
    );
    for (const some_page of [html, large]) {
      for (const { src, at: place } of pictures(some_page)) {
        const start = some_page.lastIndexOf("<figure", place);
        const end = some_page.indexOf("</figure>", place);
        const figure = some_page.slice(start, end);
        expect(figure).not.toContain("</figure>");
        const caption = some(figure.split("<figcaption")[1]);
        expect(wordsOf(`<p${caption}`)).toMatch(creditOf(src));
      }
    }
    expect(pictures(html)).toHaveLength(cards.length + 27 + 1);
  });

  it("on the queue, in the row of what comes from outside", () => {
    const queue = at(queueAt);
    for (const { src, at: place } of pictures(queue)) {
      const isOutside = listed.get(`site/public/${src}`)?.source === "FATURA";
      const row = queue.slice(place, queue.indexOf("</li>", place));
      expect(wordsOf(isOutside ? row : queue)).toMatch(creditOf(src));
    }
  });

  it("on each paper that is opened, and on its page alone", () => {
    for (const { id } of drawn.papers) {
      for (const isLarge of [false, true]) {
        const opened = at(paperAt(id, null, isLarge));
        const shown = pictures(opened);
        expect(shown.length).toBeGreaterThan(0);
        for (const { src } of shown) {
          expect(wordsOf(opened)).toMatch(creditOf(src));
        }
      }
    }
  });
});
