import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../App.tsx";
import { queueAt, scorecardAt } from "../desk/address.ts";
import { drawn } from "../desk/data.ts";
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
const modelNames = /PP-OCRv5|Qwen3-VL-2B/gu;
const receiptsBy = drawn.attribution.cord;
const numbersIn = (html: string): string[] =>
  (
    wordsOf(html)
      .replace(modelNames, "")
      .replace(receiptsBy, "")
      .match(/\d[\d,.]*\d|\d/gu) ?? []
  ).map((one) => one.replaceAll(",", ""));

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

const some = <T,>(value: T | undefined | null): T => {
  if (value === undefined || value === null) {
    throw new Error("the page has moved");
  }
  return value;
};

describe("the scorecard", () => {
  const html = pageOf(figures);

  it("names the authors of the receipts that it counts, with their licence", () => {
    expect(wordsOf(html)).toContain(receiptsBy);
    expect(html).toContain(
      '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>',
    );
    expect(html).toContain('<a href="https://github.com/clovaai/cord">');
  });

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
    const { faults, passes } = all.sources.cord;
    const madeOfTwo = [String(faults.of - passes.right), "99.9"];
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
        `Papers on which nothing is left open ${printed(source.withoutAQuestion)}`,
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
    const open = "Held, released and decided";
    const folded = "Held and asked";
    for (const [table, title, says, by] of [
      [open, "A changed bank account is held", "", records.bank],
      [open, "Released, and must not be", "", records.wronglyReleased],
      [
        open,
        "The right decision at once",
        "A and B alone have more",
        records.right,
      ],
      [folded, "A second copy is held", "", records.copy],
      [
        folded,
        "Held, and need not be",
        "B alone has fewer",
        records.wronglyHeld,
      ],
      [
        folded,
        "Found to match the records, of those that do",
        "A and B alone have moreOn each of the 4 a reading is still in question",
        records.matched,
      ],
      [
        folded,
        "Decided without a question",
        "A and B alone have more",
        records.withoutAQuestion,
      ],
    ] as const) {
      expect(row(table, title).replaceAll(" one supplier alone", "")).toBe(
        `${title}${says} ${line(by)}`,
      );
    }
  });

  const page = wordsOf(html);
  const pageWith = (change: (all: Figures) => void): string => {
    const all = structuredClone(figures);
    change(all);
    return wordsOf(pageOf(all));
  };

  it("says that no paper goes through, and what the two are", () => {
    expect(page).toContain(
      "No paper of the 150 goes through without a person. On 2 nothing is left open, and both are on hold: their bank account is not the one on record. Half of the papers have 8 questions or fewer.",
    );
    expect(after('id="source-cord"', "</section>")).toContain(
      "0 of 42 None can pass: this project withholds their texts. On 1 nothing else is open.",
    );
    expect(page.split("None can pass").length).toBe(2);
    expect(page).not.toMatch(
      /need no person|need nobody|still go to a person|records hold/u,
    );
    const one = pageWith(({ papers, records }) => {
      papers.withoutAQuestion = 1;
      papers.questions = 1;
      records.wronglyReleasedAfterAnswers = 1;
      records.matched.merge.right = 1;
    });
    expect(one).toContain(
      "On 1 nothing is left open, and it is on hold: its bank account is not the one on record.",
    );
    expect(one).toContain("Half of the papers have 1 question or fewer.");
    expect(one).toContain("and 1 is released that must not be.");
    expect(one).toContain("On this one a reading is still in question");
    const none = pageWith(({ papers }) => {
      papers.withoutAQuestion = 0;
    });
    expect(none).not.toContain("nothing is left open, and");
  });

  it("names what nobody is asked about", () => {
    const silent = (name: string): string | undefined =>
      /Neither reader gives ([\d,]+) of those printed, and nobody is asked\./u.exec(
        after(`id="source-${name}"`, "</section>"),
      )?.[1];
    expect(sourceNames.map(silent)).toEqual(["16", undefined, "2", undefined]);
    expect(page).toContain(
      "misses those that passed, and the 6 printed values that neither reader gives",
    );
    expect(page).toContain(
      "neither reader gives 18 printed values, 16 of them on real receipts, and nobody is asked about those.",
    );
  });

  it("says what the key can judge wherever it counts what passes", () => {
    const said = {
      cord: "192 that the key can judge pass: the 177 above, and 15 where the key has nothing. 4 more pass that it cannot judge.",
      fatura:
        "151 that the key can judge pass: the 144 above, and 7 where the key has nothing. 258 more pass that it cannot judge.",
      ours: "3,700 that the key can judge pass. 192 more pass that it cannot judge.",
      vietnamese:
        "601 that the key can judge pass. 6 more pass that it cannot judge.",
    };
    for (const name of sourceNames) {
      expect(after(`id="source-${name}"`, "</section>")).toContain(said[name]);
    }
    expect(page).toContain("and that our answer key can judge");
    expect(page).toContain("not right of what passes and the key can judge");
    expect(after("<summary><h3>By level of damage", "</details>")).toContain(
      "Damage may have made more values unreadable. They are not counted here: 21 on the light papers, 45 on the medium and 274 on the heavy.",
    );
  });

  it("gives what one reader alone could let pass, source by source", () => {
    const fold = after(
      "<summary><h3>What one reader alone could let pass",
      "</details>",
    );
    const titles = {
      all: "All papers",
      cord: "Real receipts",
      fatura: "FATURA's invoices",
      ours: "Our own papers",
    };
    for (const [name, title] of Object.entries(titles)) {
      const { passes, faults } = figures.alone[name as keyof typeof titles];
      const line = (by: ByReader): string =>
        [by.a, by.b, by.merge]
          .map((one) => (one.of === 0 ? "nothing passes" : printed(one)))
          .join(" ");
      const plain = fold.replaceAll(" too few for a share", "");
      expect(plain).toContain(`${title}: would pass ${line(passes)}`);
      const added =
        name === "cord" && "lower" in faults.merge
          ? `Both: ${additionsSaid(faults.merge, figures.printedAsAdditions.calibration)}`
          : "";
      expect(plain).toContain(
        `${title}: not right of it${added} ${line(faults)}`,
      );
    }
    expect(fold).toContain("These are the 300 papers of calibration.");
    expect(fold).toContain(
      "Of A's 296 faults on our own papers 279 stand on the 46 Vietnamese invoices, which are read by a threshold drawn without them: of what passes there 21.7%, 279 of 1,288, 95% interval: 19.4 to 23.6%, is not right.",
    );
    expect(fold).toContain(
      "61.9%, 3,476 of 5,619, 95% interval: 58.6 to 64.7%, would pass, and of these 0.3%, 12 of 3,488, 95% interval: 0.1 to 0.6%, are not right. Both together need no threshold",
    );
    expect(fold).toContain("0.3%, 3 of 964, 95% interval: 0.0 to 0.7%");
    expect(fold).toContain("on other papers than it is read on");
  });

  it("says what weakens the figure for both, and who is taken at its word", () => {
    expect(page).toContain(
      "Of the 45 that both together decide rightly at once, 21 are right for another reason than their case's; of A's 46 it is 8, and of B's 60 it is 14.",
    );
    expect(page).toContain("One reader alone is taken at its word");
  });

  it("calls nothing real but the receipts, and says what may be memory", () => {
    const blocks = html.split('<section class="block').slice(1);
    const labels = blocks.map((one) => wordsOf(`<p${one}`).trim());
    expect(blocks.map((one) => one.startsWith(" block-real"))).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(labels.map((one) => one.startsWith("Real"))).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(labels.map((one) => one.startsWith("Synthetic"))).toEqual([
      false,
      true,
      true,
      true,
    ]);
    expect(after('id="source-cord"', "</section>")).toContain(
      "The readers may have seen these receipts in training",
    );
    expect(after('id="records"', "</section>")).toContain(
      "No real document has records.",
    );
  });

  it("names the models, the choice and where the counting is told", () => {
    expect(page).toContain("A is PP-OCRv5, a text recogniser, with our rules");
    expect(page).toContain("B is Qwen3-VL-2B, a vision model");
    expect(page).toContain(
      "That no value of one reader passes is our choice, and calibration bears it out: by its own scores and one threshold over all papers A alone lets less pass than both and misses the 2%, and B alone lets nothing pass.",
    );
    expect(page).not.toContain("was not measured");
    expect(html).toContain("docs/metrics.md");
    expect(page).toContain("the sealed papers, which are counted in");
    expect(html).toContain("docs/golden/sets.json");
    expect(page).toContain("a half drawn at random would find about half");
    expect(page).toContain("the dotted line is an order drawn at random");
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
    const lines = [...html.matchAll(/lane-aim" style="left:([\d.]+%)"/gu)];
    expect(lines.map(([, left]) => left)).toEqual(
      shares.map(() => along(figures.aim, top)),
    );
    const finer = pageWith(({ sources }) => {
      for (const { faults } of Object.values(sources)) {
        faults.upper = Math.min(faults.upper, 0.1);
      }
    });
    expect(finer).toContain("0% 2.5% 5% 7.5% 10%".replaceAll(" ", ""));
  });

  it("says aloud on which side of the line each source stands", () => {
    const lanes = html.split('<li class="lane').slice(1);
    const all = structuredClone(figures);
    all.sources.cord.line = "over";
    const surely = pageOf(all).split('<li class="lane').slice(1);
    expect(lanes.map((one) => wordsOf(`<li${one}`).trim())).toEqual([
      expect.stringContaining("Its side of the line depends on the additions."),
      expect.stringContaining("Its interval reaches across the line."),
      expect.stringContaining("Under the line."),
      expect.stringContaining("Under the line."),
    ]);
    expect(wordsOf(`<li${some(surely[0])}`)).toContain("Over the line.");
    expect(html.indexOf("The line stands at")).toBeLessThan(
      html.indexOf('<li class="lane'),
    );
    expect(html.indexOf("The line stands at")).toBeGreaterThan(0);
  });

  it("draws each curve from its own counts, from nought up and to the right", () => {
    const drawn = html.split('<figure class="curve">').slice(1);
    const inThree = ["cord", "fatura", "ours"] as const;
    expect(drawn).toHaveLength(inThree.length);
    for (const [at, name] of inThree.entries()) {
      const { papers, faults, found, at: marks } = figures.opened[name];
      const one = some(drawn[at]);
      expect(wordsOf(`<figure${one}`)).toContain(sourceTitles[name]);
      const line = some(/curve-line" d="M([^"]+)"/u.exec(one)?.[1])
        .split("L")
        .map((pair) => pair.split(" ").map(Number) as [number, number]);
      const grid = [...one.matchAll(/curve-grid"[^>]*y1="([\d.]+)"/gu)].map(
        ([, y]) => Number(y),
      );
      const [none, , all] = grid as [number, number, number];
      const [, left, right] = some(
        /curve-grid" x1="([\d.]+)" x2="([\d.]+)"/u.exec(one),
      ).map(Number) as [number, number, number];
      expect(right).toBeGreaterThan(left);
      expect(none).toBeGreaterThan(all);
      const shares = line.map(([x, y]) => [
        (x - left) / (right - left),
        (none - y) / (none - all),
      ]);
      expect(shares).toHaveLength(papers + 1);
      for (const [opens, count] of [0, ...found].entries()) {
        const [x, y] = some(shares[opens]) as [number, number];
        expect(x).toBeCloseTo(opens / papers, 2);
        expect(y).toBeCloseTo(count / faults, 2);
      }
      const dot = some(/<circle cx="([\d.]+)" cy="([\d.]+)"/u.exec(one));
      expect((Number(dot[1]) - left) / (right - left)).toBeCloseTo(0.5, 2);
      expect((none - Number(dot[2])) / (none - all)).toBeCloseTo(
        shareOf(some(marks[1])),
        2,
      );
    }
  });

  it("puts each level of damage under its own name", () => {
    const fold = html.slice(html.indexOf("<h3>By level of damage"));
    const heads = [...fold.matchAll(/<th scope="col">([^<]+)</gu)].map(
      ([, head]) => head,
    );
    const { light, medium, heavy } = figures.damage;
    expect(heads).toEqual([
      `Light, ${String(light.papers)} papers`,
      `Medium, ${String(medium.papers)} papers`,
      `Heavy, ${String(heavy.papers)} papers`,
    ]);
    expect(after("<h3>By level of damage", "</details>")).toContain(
      [light, medium, heavy].map(({ read }) => printed(read)).join(" "),
    );
  });

  it("names the column of every figure, in its cell and over it", () => {
    const readers = ["A alone", "B alone", "Both"];
    const sources = ["Real receipts", "FATURA's invoices", "Our own papers"];
    const levels = Object.entries(figures.damage).map(
      ([level, { papers }]) =>
        `${level[0]?.toUpperCase() ?? ""}${level.slice(1)}, ${String(papers)} papers`,
    );
    const tables = html.split('<table class="figures">').slice(1);
    const named = tables.map((table) => {
      const head = some(/<thead>(.*?)<\/thead>/u.exec(table)?.[1]);
      return [...head.matchAll(/<th scope="col">(.*?)<\/th>/gu)].map(
        ([, name]) => some(name).replace("&#x27;", "'"),
      );
    });
    expect(named).toEqual([
      ...Array.from({ length: 6 }, () => readers),
      sources,
      sources,
      levels,
    ]);
    for (const [at, table] of tables.entries()) {
      for (const row of table.split("<tr>").slice(2)) {
        const cells = [...row.matchAll(/<td data-head="([^"]*)"/gu)].map(
          ([, name]) => some(name).replace("&#x27;", "'"),
        );
        expect(cells).toEqual(named[at]);
      }
    }
  });

  it("never gives the receipts' share without what is known of additions", () => {
    const { faults } = figures.sources.cord;
    const places = (all: string): string[] => [
      some(all.split('<li class="lane').slice(1)[0]),
      some(
        all
          .slice(all.indexOf('id="source-cord"'))
          .split(">Not right, of what passes</dt>")[1]
          ?.split("</dd>")[0],
      ),
    ];
    for (const place of places(html)) {
      expect(wordsOf(`<p${place}`)).toContain(percent(faults));
      expect(wordsOf(`<p${place}`)).toContain(
        additionsSaid(faults, some(figures.printedAsAdditions.test)),
      );
    }
    expect(html.split(`>${percent(faults)}<`)).toHaveLength(
      places(html).length + 1,
    );
    const without = {
      ...figures,
      printedAsAdditions: { test: null, calibration: null },
    };
    for (const place of places(pageOf(without))) {
      expect(wordsOf(`<p${place}`)).toContain(additionsSaid(faults, null));
    }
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
    expect(withB).toHaveLength(6);
    expect(page).toContain("B has no reading of 2 of the 300 papers");
    const says =
      wordsOf(html).split("B has no reading of 2 of the 150 papers").length - 1;
    expect(says).toBe(4);
    const none = { ...figures, withoutB: { test: 0, calibration: 0 } };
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
