import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../App.tsx";
import { queueAt, scorecardAt } from "../desk/address.ts";
import { figures } from "../score/data.ts";
import {
  type ByReader,
  type Figure,
  type Figures,
  type Share,
  sourceNames,
} from "../score/figures.ts";
import {
  additionsSaid,
  along,
  lineWords,
  moreRead,
  percent,
  scaleTop,
  shareOf,
  shownOf,
  sourceTitles,
  span,
} from "../score/words.ts";
import { Scorecard } from "./Scorecard.tsx";

const pageOf = (all: Figures): string =>
  renderToStaticMarkup(<Scorecard all={all} />);
const wordsOf = (html: string): string =>
  html
    .replace(
      /<(?:dt|dd|th|td|li|p|h\d|tr|caption|figcaption|summary)\b/gu,
      " <",
    )
    .replace(/<[^>]*>/gu, "")
    .replace(/&#x27;/gu, "'")
    .replace(/\s+/gu, " ");
const numbersIn = (html: string): string[] =>
  (wordsOf(html).match(/\d[\d,.]*\d|\d/gu) ?? []).map((one) =>
    one.replaceAll(",", ""),
  );

type Marked = { all: Figures; marks: Map<string, string> };
const marked = (): Marked => {
  const marks = new Map<string, string>();
  let at = 0;
  const mark = (value: unknown, path: string, key: string): unknown => {
    if (typeof value === "number") {
      at += 1;
      const isEnd = key === "lower" || key === "upper";
      marks.set(
        path,
        isEnd
          ? (at / 10).toFixed(1)
          : String(key === "aim" ? 37 : 10_000 + at * 7),
      );
      return isEnd ? at / 1000 : key === "aim" ? 0.37 : 10_000 + at * 7;
    }
    if (Array.isArray(value)) {
      return value.map((one, index) =>
        mark(one, `${path}.${String(index)}`, ""),
      );
    }
    return typeof value === "object" && value !== null
      ? Object.fromEntries(
          Object.entries(value).map(([name, one]) => [
            name,
            mark(one, `${path}.${name}`, name),
          ]),
        )
      : value;
  };
  const { opened, ...others } = figures;
  const all = {
    ...(mark(others, "", "") as Omit<Figures, "opened">),
    opened: mark(
      {
        cord: { ...opened.cord, found: [] },
        fatura: { ...opened.fatura, found: [] },
        ours: { ...opened.ours, found: [] },
      },
      ".opened",
      "",
    ) as Figures["opened"],
  };
  return { all, marks };
};

const counted = { faults: 18, values: 192, printed: 13 };

describe("the scorecard", () => {
  const html = pageOf(figures);

  it("shows every number of its file, and none that is not there", () => {
    const { all, marks } = marked();
    const shown = numbersIn(pageOf(all));
    const isShown = new Set(shown);
    const silent = [...marks]
      .filter(([, mark]) => !isShown.has(mark))
      .map(([path]) => path.replace(/^\./u, ""));
    expect(silent.toSorted()).toEqual([]);
    const known = new Set(marks.values());
    const others = shown.filter((one) => !known.has(one));
    const axis = ["0", "5", "10", "15", "20"];
    const curve = "0501000";
    const madeOfTwo = ["35", "99.9"];
    const level = "95";
    expect([...new Set(others)].toSorted()).toEqual(
      [...axis, curve, "100", ...madeOfTwo, level].toSorted(),
    );
  });

  it("prints no share without its count and its interval", () => {
    const cells = html.split('<span class="amount">').slice(1);
    let count = 0;
    for (const cell of cells) {
      const text = wordsOf(`<span>${cell}`);
      if (/^(?:under |over )?\d+\.\d%/u.test(text)) {
        expect(text).toMatch(
          /^(?:under |over )?\d+\.\d% [\d,]+ of [\d,]+ 95% interval: \d+\.\d to \d+\.\d%/u,
        );
        count += 1;
      } else {
        expect(text).toMatch(/^[\d,]+ of [\d,]+/u);
      }
    }
    expect(count).toBeGreaterThan(90);
  });

  const printed = (figure: Figure): string =>
    "lower" in figure
      ? `${percent(figure)} ${shownOf(figure)} 95% interval: ${span(figure)}`
      : shownOf(figure);
  const after = (mark: string, end: string): string => {
    const part = html.slice(html.indexOf(mark));
    return wordsOf(part.slice(0, part.indexOf(end)));
  };

  it("gives each source its own figures, in one order", () => {
    for (const name of sourceNames) {
      const source = figures.sources[name];
      const block = after(`aria-labelledby="source-${name}"`, "</section>");
      const places = [
        sourceTitles[name],
        `Printed values read right ${printed(source.read)}`,
        `Pass without a person ${printed(source.passes)}`,
        `Not right, of what passes ${printed(source.faults)}`,
        `On calibration ${percent(source.onCalibration)}`,
        `Papers read wholly right ${printed(source.whole)}`,
        `Papers that need no person ${printed(source.withoutAPerson)}`,
      ].map((one) => block.indexOf(one));
      expect(places).not.toContain(-1);
      expect(places).toEqual(places.toSorted((one, other) => one - other));
    }
  });

  it("gives A, B and both together their own figures, and says who is ahead", () => {
    const { ours, cord, fatura } = figures.sources;
    const row = (name: string, title: string): string => {
      const table = html.slice(html.indexOf(`<caption>${name}`));
      const line = table.slice(table.indexOf(`<th scope="row">${title}`));
      return wordsOf(line.slice(0, line.indexOf("</tr>"))).trim();
    };
    const line = (by: ByReader): string =>
      [by.a, by.b, by.merge].map(printed).join(" ");
    expect(row("Printed values read right", "Our own papers")).toBe(
      `Our own papersB alone reads more ${line(ours.readRight)}`,
    );
    expect(row("Printed values read right", "Real receipts")).toBe(
      `Real receipts ${line(cord.readRight)}`,
    );
    expect(row("Written where the key has nothing", "FATURA")).toBe(
      `FATURA's invoicesA and B alone write fewer ${line(fatura.writtenIn)}`,
    );
    expect(row("Papers read wholly right", "Real receipts")).toBe(
      `Real receiptsA alone has more ${line(cord.readWhole)}`,
    );
    const { records } = figures;
    for (const [title, by] of [
      ["A changed bank account is held", records.bank],
      ["Released, and must not be", records.wronglyReleased],
      ["The right decision at once", records.right],
    ] as const) {
      const cells = row("Held, released and decided", title);
      expect(cells.replaceAll(" one supplier alone", "")).toBe(
        `${title} ${line(by)}`,
      );
    }
  });

  it("says what right answers lead to, and what they release", () => {
    expect(wordsOf(html)).toContain(
      "71 of 71 decisions are right, 95% interval: 64.6 to 100.0%, and nothing is released that must not be.",
    );
    const other = {
      ...figures,
      records: { ...figures.records, wronglyReleasedAfterAnswers: 2 },
    };
    expect(wordsOf(pageOf(other))).toContain(
      "and 2 are released that must not be.",
    );
  });

  it("says approximate, too few, or one supplier wherever the file does", () => {
    const count = (word: string): number => html.split(word).length - 1;
    const all = JSON.stringify(figures);
    const inFile = (word: string): number => all.split(word).length - 1;
    expect(count(", approximate</span>")).toBe(inFile('"approximate":true'));
    expect(count("too few for a share</span>")).toBe(inFile('"too few"'));
    expect(count("one supplier alone</span>")).toBe(inFile('"one supplier"'));
  });

  it("draws every mark on a scale that begins at nought", () => {
    const shares = Object.values(figures.sources).map(({ faults }) => faults);
    const top = scaleTop(shares);
    expect(along(0, top)).toBe("0.00%");
    expect(along(top, top)).toBe("100.00%");
    const marks = [...html.matchAll(/lane-mark" style="left:([\d.]+%)"/gu)].map(
      ([, left]) => left,
    );
    expect(marks).toEqual(shares.map((one) => along(shareOf(one), top)));
    expect(html).toContain("<span>0%</span>");
    expect(shares.every(({ upper }) => upper <= top)).toBe(true);
  });

  it("never gives the receipts' share without what is known of additions", () => {
    const { faults } = figures.sources.cord;
    const without = {
      ...figures,
      additions: { test: null, calibration: null },
    };
    expect(wordsOf(pageOf(without))).toContain(additionsSaid(faults, null));
    const page = wordsOf(
      pageOf({
        ...figures,
        additions: { test: counted, calibration: counted },
      }),
    );
    expect(page).toContain(
      "18 of 192 count as faults, and at least 13 of these are printed on the receipt as additions, for which our key has no place.",
    );
    expect(page).not.toContain("is not counted yet");
    const head = wordsOf(html.slice(0, html.indexOf("</h1>")));
    expect(head).not.toMatch(/\d|receipt/u);
  });

  it("says across the line, and who is better, only where it is so", () => {
    const { ours, fatura } = figures.sources;
    expect(wordsOf(html)).toContain("Its interval reaches across the line.");
    const surely = structuredClone(figures);
    surely.sources.fatura.line = "over";
    expect(wordsOf(pageOf(surely))).not.toContain("reaches across the line");
    expect(new Set(Object.values(lineWords)).size).toBe(4);
    expect(moreRead(ours.readRight)).toBe("B alone reads more");
    expect(moreRead(fatura.readRight)).toBeNull();
    const { a, b, merge } = fatura.readRight;
    expect(moreRead({ a: merge, b: merge, merge: b })).toBe(
      "A and B alone read more",
    );
    expect(moreRead({ a, b: a, merge: a })).toBeNull();
  });

  it("names B's papers without a reading wherever B alone stands", () => {
    const tables = html.split("<table").slice(1);
    const withB = tables.filter((one) => one.includes("B alone</th>"));
    expect(withB).toHaveLength(5);
    const says =
      wordsOf(html).split("B has no reading of 2 of the 150 papers").length - 1;
    expect(says).toBe(4);
    const none = { ...figures, withoutB: 0 };
    expect(pageOf(none)).not.toContain("has no reading");
  });
});

describe("a share in words", () => {
  const one = (right: number, of: number): Share => ({
    right,
    of,
    lower: 0,
    upper: 1,
    approximate: false,
  });

  it("is nought or all only when it is", () => {
    expect(percent(one(0, 601))).toBe("0.0%");
    expect(percent(one(1, 9000))).toBe("under 0.1%");
    expect(percent(one(8999, 9000))).toBe("over 99.9%");
    expect(percent(one(71, 71))).toBe("100.0%");
    expect(span({ ...one(1, 2), lower: 0.0341, upper: 0.1676 })).toBe(
      "3.4 to 16.8%",
    );
  });
});

describe("the way to the scorecard", () => {
  const shelf = {
    getItem: () => null,
    setItem: () => undefined,
    removeItem: () => undefined,
  };
  const at = (hash: string): string =>
    renderToStaticMarkup(<App hash={hash} shelf={shelf} />);

  it("stands in the head of every page, and marks where one is", () => {
    for (const [hash, here] of [
      [queueAt, "Queue"],
      [scorecardAt, "Scorecard"],
      ["#/nowhere", null],
    ] as const) {
      const page = at(hash);
      const head = page.slice(0, page.indexOf("</header>"));
      expect(head).toContain(`href="${scorecardAt}"`);
      expect(head).toContain(`href="${queueAt}"`);
      const marked = [...head.matchAll(/aria-current="page">(\w+)/gu)].map(
        ([, name]) => name,
      );
      expect(marked).toEqual(here === null ? [] : [here]);
    }
    expect(at(queueAt)).toContain(`<a href="${scorecardAt}">the scorecard</a>`);
  });
});
