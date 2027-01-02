import { describe, expect, it } from "vitest";
import { cellNames, fieldNames } from "../evals/src/fields.ts";
import { wilson } from "../evals/src/intervals.ts";

type Files = {
  readFileSync: (path: string, encoding: "utf8") => string;
  statSync: (path: string) => { size: number };
};
const filesWithoutNodeTypes = "node:fs";
const { readFileSync, statSync }: Files = await import(filesWithoutNodeTypes);
type Commands = {
  execFileSync: (
    name: string,
    given: string[],
    how: { encoding: "utf8" },
  ) => string;
};
const commandsWithoutNodeTypes = "node:child_process";
const { execFileSync }: Commands = await import(commandsWithoutNodeTypes);
const text = (path: string): string => readFileSync(path, "utf8");
const json = <T>(path: string): T => JSON.parse(text(path)) as T;
const some = <T>(value: T | undefined | null): T => {
  if (value === undefined || value === null) {
    throw new Error("a results file has moved");
  }
  return value;
};

const git = (...given: string[]): string[] =>
  execFileSync("git", given, { encoding: "utf8" }).trim().split("\n");
const filesOf = (pattern: string): string[] => git("ls-files", pattern);

const readme = text("README.md");
const licences = text("docs/data/licences.md");

type Share = {
  right: number;
  of: number;
  interval: { lower: number; upper: number } | null;
};
type Group = {
  papers: number;
  coverage: Share;
  faultAmongAccepted: Share;
  papersAccepted: number;
};
type Together = {
  shares: Record<"A right" | "B right", Share>;
  empty: Record<string, number>;
};
type Counted = { right: number; of: number };
type Reconciled = {
  atOnce: Record<
    string,
    {
      all: {
        rightDecision: Counted & { byPaper: Ends };
        falseHolds: Counted & { byPaper: Ends };
        withoutAQuestion: Counted;
        cases: {
          rule: string;
          caught: Counted & { suppliers: number };
          matched: number;
          silent: number;
        }[];
      };
    }
  >;
};
type Ends = { lower: number; upper: number };

const layouts = [
  "our papers",
  "our held-out layout",
  "CORD, possibly seen in training",
  "FATURA",
] as const;
type Layout = (typeof layouts)[number];
const ofLayout = <T>(groups: Record<string, T>, name: Layout): T =>
  some(groups[name]);

const plain = (count: number): string =>
  String(count).replace(/\B(?=(\d{3})+$)/gu, ",");
const hundredth = (share: number, digits = 1): string =>
  (share * 100).toFixed(digits);
const ends = ({ lower, upper }: Ends, digits = 1): string =>
  `${hundredth(lower, digits)} to ${hundredth(upper, digits)}`;
const printed = ({ right, of, interval }: Share): string =>
  interval === null
    ? `${String(right)} of ${String(of)}`
    : `${hundredth(right / of)}% (${ends(interval)})`;
const partOf = ({ right, of }: Counted): string =>
  `${plain(right)} of ${plain(of)}`;

const tableUnder = (head: string): string[][] => {
  const lines = readme.split("\n");
  const at = lines.findIndex((line) => line.startsWith(head));
  if (at === -1) {
    throw new Error(`the README has no table ${head}`);
  }
  const rest = lines.slice(at + 2);
  return rest
    .slice(
      0,
      rest.findIndex((line) => !line.startsWith("|")),
    )
    .map((line) =>
      line
        .replaceAll("**", "")
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
};

const filled = ({ empty }: Together, reader: "A" | "B"): number =>
  Object.entries(empty)
    .filter(
      ([how]) => how === `${reader} alone fills it` || /^both f/u.test(how),
    )
    .reduce((sum, [, count]) => sum + count, 0);

describe("the README's tables are those of the results files", () => {
  it("and so is its first paragraph", () => {
    const [, , first = ""] = readme.split("\n");
    const { groups } = json<{ groups: Record<string, Group> }>(
      "evals/results/confidence-test.json",
    );
    const faultsOn = (name: Layout) =>
      ofLayout(groups, name).faultAmongAccepted;
    const receipts = faultsOn("CORD, possibly seen in training");
    const { printedAsAdditions } = json<{
      printedAsAdditions: { test: number };
    }>("site/src/score/figures.json");
    expect(first).toContain(
      `${partOf(faultsOn("our papers"))} are wrong on the test papers that we made`,
    );
    expect(first).toContain(
      `${partOf(receipts)} on real receipts, where at least ${String(printedAsAdditions.test)} of the ${String(receipts.right)} are additions`,
    );
    expect(first).toContain(
      `none of the ${String(some(groups["all papers"]).papers)} test papers goes through without a person`,
    );
  });

  const together = json<{ groups: Record<string, Together> }>(
    "evals/results/together-test.json",
  ).groups;

  it("extractor A by source", () => {
    const losses = json<{
      groups: Record<string, { papers: number; whole: number }>;
    }>("evals/results/extractor-a-test-losses.json").groups;
    const { blocks } = some(
      json<{
        splits: Record<string, { blocks: Record<string, { whole: Share }> }>;
      }>("evals/results/extractor-a-test.json").splits["test"],
    );
    const wholeIn: Partial<Record<Layout, string>> = {
      "our papers": "source generated",
      "CORD, possibly seen in training": "source cord",
      FATURA: "source fatura",
    };
    expect(
      tableUnder(
        "| Source                                               | Papers",
      ).map(([, ...cells]) => cells),
    ).toEqual(
      layouts.map((name) => {
        const { papers, whole } = ofLayout(losses, name);
        const block = wholeIn[name];
        return [
          String(papers),
          printed(ofLayout(together, name).shares["A right"]),
          block === undefined
            ? `${String(whole)} of ${String(papers)}`
            : printed(some(blocks[block]).whole),
        ];
      }),
    );
  });

  it("extractor B beside A", () => {
    expect(
      tableUnder(
        "| Source                                               | Values read",
      ).map(([, ...cells]) => cells),
    ).toEqual(
      layouts.map((name) => {
        const one = ofLayout(together, name);
        const places = Object.values(one.empty).reduce((sum, n) => sum + n, 0);
        return [
          printed(one.shares["B right"]),
          printed(one.shares["A right"]),
          `${plain(filled(one, "B"))} of ${plain(places)}`,
          String(filled(one, "A")),
        ];
      }),
    );
  });

  it("the two merged", () => {
    const groupsOn = (split: string) =>
      json<{ groups: Record<string, Group> }>(
        `evals/results/confidence-${split}.json`,
      ).groups;
    const [test, calibration] = [groupsOn("test"), groupsOn("calibration")];
    const rows = tableUnder(
      "| Source                                               | Values that pass",
    );
    const shown = layouts.filter((name) => name !== "our held-out layout");
    expect(rows).toHaveLength(shown.length);
    shown.forEach((name, at) => {
      const [, passes, faults, before, whole] = some(rows[at]);
      const one = ofLayout(test, name);
      const earlier = ofLayout(calibration, name).faultAmongAccepted;
      expect(passes).toBe(printed(one.coverage));
      expect(faults?.split(", and ")[0]).toBe(
        `${partOf(one.faultAmongAccepted)}, ${printed(one.faultAmongAccepted)}`,
      );
      expect(before?.split(", ")[0]).toBe(
        `${hundredth(earlier.right / earlier.of)}%`,
      );
      if (before?.includes(" of ") === true) {
        expect(before).toContain(`, ${partOf(earlier)}, and at least`);
      }
      expect(whole?.split(", ")[0]).toBe(
        `${String(one.papersAccepted)} of ${String(one.papers)}`,
      );
    });
  });

  it("against the shop's records", () => {
    const column = (split: string): string[] => {
      const { all } = some(
        json<Reconciled>(`evals/results/reconcile-${split}.json`).atOnce[
          "the merge"
        ],
      );
      const caught = (rule: string) =>
        some(all.cases.find((one) => one.rule === rule)).caught;
      const withEnds = (one: Counted & { byPaper: Ends }): string =>
        `${partOf(one)}, ${hundredth(one.right / one.of, 0)}% (${ends(one.byPaper, 0)})`;
      const bank = caught("bank account");
      return [
        `${partOf(bank)}${bank.suppliers === 1 ? ", of one supplier" : ""}`,
        partOf(caught("duplicate")),
        String(
          all.cases.reduce((sum, one) => sum + one.matched + one.silent, 0),
        ),
        withEnds(all.falseHolds),
        partOf(all.withoutAQuestion),
        withEnds(all.rightDecision),
      ];
    };
    const rows = tableUnder("| At once, before a person answers");
    expect(rows.map(([, test]) => test)).toEqual(column("test"));
    expect(rows.map(([, , calibration]) => calibration)).toEqual(
      column("calibration"),
    );
  });

  it("the spike", () => {
    const { rows } = json<{
      rows: {
        reader: string;
        field: string;
        receipts: number;
        theirs: { right: number };
      }[];
    }>("evals/results/spike.json");
    const right = (reader: string, field: string): string => {
      const { receipts, theirs } = some(
        rows.find((one) => one.reader === reader && one.field === field),
      );
      const { lower, upper } = wilson(theirs.right, receipts);
      return `${String(theirs.right)} of ${String(receipts)} (${hundredth(lower, 0)}% to ${hundredth(upper, 0)}%)`;
    };
    const [total, subtotal, minutes] = tableUnder("| Measure");
    expect(total?.slice(1, 3)).toEqual([
      right("A", "total"),
      right("B", "total"),
    ]);
    expect(subtotal?.slice(1, 3)).toEqual([
      right("A", "subtotal"),
      right("B", "subtotal"),
    ]);
    const spike = text("docs/qa/spike-1.md");
    const slower = (name: string): string =>
      some(
        new RegExp(`\\| ${name} *\\|.*\\| (\\d\\.\\d\\d) *\\|`, "u").exec(
          spike,
        )?.[1],
      );
    expect(minutes?.slice(1, 3)).toEqual([
      slower("A: PP-StructureV3 tables, OCR inside"),
      slower("B: whole page"),
    ]);
  });
});

const identifiers = {
  cord: "cord-(valid|test|train)-[0-9]{4}",
  fatura: "fatura-[0-9]{2}-[0-9]{3}|Template[0-9]+_Instance[0-9]+",
};
const namedAlone = [
  "batch/tests/test_additions.py",
  "batch/tests/test_desk.py",
  "batch/tests/test_guard.py",
  "batch/tests/test_public.py",
  "batch/tests/test_reader.py",
  "batch/tests/test_vision.py",
  "evals/src/choice.test.ts",
  "site/desk.test.ts",
  "site/src/screens/papers.test.tsx",
  "site/src/screens/screens.test.tsx",
  "tools/additions.test.ts",
  "tools/desk.test.ts",
  "tools/gallery.test.ts",
  "tools/site_run.py",
  "tools/together.test.ts",
];
const ourFields = [...fieldNames, ...cellNames].join("|");
const ourWords = [
  ...["withheld", "read", "absent", "not-looked-for", "invalid"],
  ...["cord", "receipt", "calibration", "test", "dev", "train", "spike-1"],
  ...["id", "ID", "IDR", "USD", "id-ID", "latin", "stop", "length", "a"],
  ...["is not an amount", "not published", "their status: failed"],
  ...["the answer was cut off at the limit", "the word was not found"],
  ...["the word was read wrong", "the words were right and the mapper failed"],
  "the words were right and the paper's language was taken wrongly",
  ...["wrong", "invented", "in a line not there"],
  ...["no-keyword", "no-amount", "same-row", "largest-amount"],
  ...["rule", "reader", "label-sum", "unread-value"],
];
const stringsIn = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : typeof value === "object" && value !== null
      ? Object.values(value).flatMap(stringsIn)
      : [];
const receiptsIn = (value: unknown): unknown[] => {
  if (typeof value !== "object" || value === null) {
    return [];
  }
  const { id, kind } = value as { id?: unknown; kind?: unknown };
  return (typeof id === "string" && id.startsWith("cord-")) || kind === "cord"
    ? [value]
    : Object.values(value).flatMap(receiptsIn);
};

type Media = { path: string; source: string };
type Keys = { documents: { truth: unknown }[] };

describe("what stands here of CORD and of FATURA is said where the licences are", () => {
  const media = json<Media[]>("tools/allowed_media.json");
  const keysOf = (source: string): Keys[] =>
    ["calibration", "test"].map((split) =>
      json<Keys>(`evals/keys/${source}-${split}.json`),
    );
  const labels = (source: string): number =>
    keysOf(source).reduce((sum, { documents }) => sum + documents.length, 0);
  const [head = ""] = licences.split("\n## ");
  const ofReadme = some(readme.split("\n## Licences\n")[1]);

  it("with the counts of the allow list and of the keys", () => {
    const fatura = media.filter(({ source }) => source === "FATURA");
    const inSite = fatura.filter(({ path }) => path.startsWith("site/public/"));
    const whole = inSite.filter(({ path }) => path.endsWith("-1.jpg"));
    const ours = fatura.filter(({ path }) => path.startsWith("docs/screens/"));
    expect(whole.length + (inSite.length - whole.length) + ours.length).toBe(
      fatura.length,
    );
    const said = [
      `${String(whole.length)} whole pages, ${String(inSite.length - whole.length)} small copies and cuts of them and ${String(ours.length)} pictures of our site that show some of them, the labels of ${String(labels("fatura"))} invoices`,
      "amounts, quantities, rates and dates",
      `the amounts and quantities of the labels of ${String(labels("cord"))} receipts`,
    ];
    for (const place of [head, ofReadme]) {
      for (const sentence of said) {
        expect(place).toContain(sentence);
      }
      for (const words of [
        "**CORD v2** by Seunghyun Park et al. (NAVER Clova AI), <https://github.com/clovaai/cord>",
        "**FATURA** by Mahmoud Limam, Marwa Dhiaf and Yousri Kessentini (Digital Research Center of Sfax), <https://doi.org/10.5281/zenodo.10371464>",
        "[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)",
      ]) {
        expect(place).toContain(words);
      }
    }
    const spiked = new Set(
      filesOf("docs/qa/spike-1/results/*cord-*.json")
        .map((path) =>
          json<{ kind?: string; receipts?: { id: string }[] }>(path),
        )
        .filter(({ kind }) => kind === "cord")
        .flatMap(({ receipts = [] }) => receipts.map(({ id }) => id)),
    );
    const keyed = new Set(
      ["calibration", "test"].flatMap((split) =>
        json<{
          papers: { source: string; pictures: { sha256: string }[] }[];
        }>(`evals/words/extractor-a-${split}.json`)
          .papers.filter(({ source }) => source === "cord")
          .flatMap(({ pictures }) =>
            pictures.map(({ sha256 }) => sha256.slice(0, 12)),
          ),
      ),
    );
    expect(keyed.size).toBe(labels("cord"));
    const more = [...spiked].filter((id) => !keyed.has(id)).length;
    for (const place of [head, ofReadme]) {
      expect(place).toContain(
        `the sums of ${String(more)} more from the spike`,
      );
    }
    expect(licences).toContain(
      `of ${String(spiked.size)} receipts, as labelled and as read; ${String(spiked.size - more)} of them are among the ${String(labels("cord"))}`,
    );
    const dated = new Set(
      filesOf("evals/predictions/*.json").flatMap((path) =>
        receiptsIn(json<unknown>(path))
          .filter((one) =>
            stringsIn(one).some((text) => /^\d{4}-\d\d-\d\d$/u.test(text)),
          )
          .map((one) => (one as { id: string }).id),
      ),
    );
    expect(licences).toContain(`what B read on ${String(dated.size)} of them`);
    expect(readme).toContain(`allow list of ${String(media.length)} files`);
  });

  it("and no picture of a receipt is among it", () => {
    expect(new Set(media.map(({ source }) => source))).toEqual(
      new Set(["FATURA", "generated"]),
    );
  });

  it("and no text of one, in no file that has an entry of a receipt", () => {
    const isOurs = new RegExp(
      [
        "[0-9a-f]{8,64}",
        identifiers.cord,
        "\\d{4}-\\d\\d-\\d\\d",
        "cord/\\d/\\d",
        `(?:lineItems\\.(?:rows\\.)?\\d+\\.)?(?:${ourFields})`,
        "wrong-row:(?:menu|sub_total|total)\\.[a-z_]+",
      ]
        .map((one) => `^(?:${one})$`)
        .join("|"),
      "u",
    );
    const isWord = new Set(ourWords);
    const withEntries = git(
      ...["grep", "--untracked", "-lE"],
      `${identifiers.cord}|"kind": ?"cord"`,
      ...["--", "*.json"],
    );
    expect(withEntries.length).toBeGreaterThan(30);
    const found = withEntries.flatMap((path) =>
      receiptsIn(json<unknown>(path))
        .flatMap(stringsIn)
        .filter((one) => !isWord.has(one) && !isOurs.test(one))
        .map(() => path),
    );
    expect([...new Set(found)]).toEqual([]);
  });

  it("nor in the rows of the results that name one", () => {
    const rows = git(
      ...["grep", "--untracked", "-hE", `^\\|.*${identifiers.cord}`],
      ...["--", "evals/*.md"],
    );
    const isOurs = new RegExp(
      `^(?:|${identifiers.cord}|\\d+|(?:Rp |\\$)[\\d,.]+|(?:line \\d+, )?(?:${ourFields}))$`,
      "u",
    );
    const words = new Set([
      "wrong",
      "in a line not there",
      "the paper has none",
    ]);
    expect(rows.length).toBeGreaterThan(20);
    expect(
      rows.filter((row) =>
        row
          .split("|")
          .map((cell) => cell.trim())
          .some((cell) => !words.has(cell) && !isOurs.test(cell)),
      ),
    ).toHaveLength(0);
  });

  describe.each(["CORD", "FATURA"] as const)("of %s", (name) => {
    const identifier = identifiers[name === "CORD" ? "cord" : "fatura"];
    const [, section = ""] = licences.split(`\n## ${name}`);
    const [committed = ""] = some(
      /\*\*What is committed\.\*\*[\s\S]*?(?=\n- \*\*|\n## |$)/u.exec(
        section,
      )?.[0],
    ).split("\n  Never:");
    const places = [...committed.matchAll(/`([^`]+\/[^`]*)`/gu)].map(
      ([, one]) => some(one),
    );
    const holding = [
      ...git("grep", "--untracked", "-lE", identifier),
      ...media.filter(({ source }) => source === name).map(({ path }) => path),
      ...(name === "CORD"
        ? git(
            ...[
              "grep",
              "--untracked",
              "-lE",
              '"(kind|dataset)": "[a-z/-]*cord',
            ],
            ...["--", "*.json"],
          )
        : []),
      ...(name === "CORD" ? ["tools/cord_lines.json"] : []),
    ];
    const isIn = (place: string, path: string): boolean =>
      place === "docs/"
        ? /^docs\/.*\.md$/u.test(path)
        : place === path || (place.endsWith("/") && path.startsWith(place));

    it("every file that holds something lies in a named place", () => {
      expect(holding.length).toBeGreaterThan(20);
      expect(
        holding.filter(
          (path) =>
            !namedAlone.includes(path) &&
            !places.some((place) => isIn(place, path)),
        ),
      ).toEqual([]);
    });

    it("every named place holds something", () => {
      expect(places.length).toBeGreaterThan(8);
      expect(
        places.filter((place) => !holding.some((path) => isIn(place, path))),
      ).toEqual([]);
    });
  });

  it("and the old sentences stand nowhere", () => {
    for (const page of [readme, licences]) {
      expect(page).not.toMatch(
        /Neither is (?:in the repository|committed)|What was fetched is not/u,
      );
    }
  });
});

it("every npm command that the README names is there", () => {
  const { scripts } = json<{ scripts: Record<string, string> }>("package.json");
  const named = [...readme.matchAll(/npm run ([\w:]+)/gu)].map(
    ([, one]) => one,
  );
  expect(named).toContain("site");
  expect(named.filter((one) => scripts[one ?? ""] === undefined)).toEqual([]);
});

it("the sizes that the pages give of the site's data are the files' own", () => {
  const sizeOn = (page: string, file: string): string =>
    some(
      text(page)
        .split("\n")
        .find((line) => line.startsWith("|") && line.includes(`\`${file}\``)),
    );
  for (const file of [
    "site/src/desk/drawn.json",
    "site/src/desk/placed.json",
  ]) {
    expect(sizeOn("docs/screens.md", file)).toContain(
      `| ${plain(statSync(file).size)} `,
    );
  }
  const figures = "site/src/score/figures.json";
  expect(text("docs/scorecard.md")).toContain(
    `\`${figures}\` (${(statSync(figures).size / 1000).toFixed(1)} kB,`,
  );
});
