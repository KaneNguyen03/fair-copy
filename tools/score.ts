import {
  type Document,
  type Draft,
  fillTruth,
  type Flag,
  validate,
} from "@fair-copy/core";
import { fieldKinds, fieldNames } from "../evals/src/fields.ts";
import { madeReaders } from "../evals/src/made.ts";
import {
  canonical,
  hashInput,
  type Prediction,
  predictionProblems,
  readingsOf,
} from "../evals/src/prediction.ts";
import {
  type Basis,
  doubtOf,
  type Key,
  type KeyEntry,
  type Readability,
  type Results,
  scoreRun,
  setsOf,
  stamped,
  table,
} from "../evals/src/score.ts";
import { type SpikeReceipt, spikeVerdicts } from "../evals/src/spike.ts";

type Files = {
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, encoding: "utf8") => string;
  writeFileSync: (path: string, data: string) => void;
  mkdirSync: (path: string, options: { recursive: boolean }) => void;
};
type Hashes = {
  createHash: (name: "sha256") => {
    update: (data: string) => { digest: (encoding: "hex") => string };
  };
};

const filesWithoutNodeTypes = "node:fs";
const hashesWithoutNodeTypes = "node:crypto";
const { readdirSync, readFileSync, writeFileSync, mkdirSync }: Files =
  await import(filesWithoutNodeTypes);
const { createHash }: Hashes = await import(hashesWithoutNodeTypes);

export const threshold = 0.5;
export const keyNames = [
  "generated-test",
  "cord-test",
  "fatura-test",
  "generated-calibration",
  "cord-calibration",
  "fatura-calibration",
];
const spikeFiles = [
  "docs/qa/spike-1/results/cord-dev-0/cord-dev-0.json",
  "docs/qa/spike-1/results/cord-dev-1/cord-dev-1.json",
];
const slugs: Record<string, string> = {
  "a perfect reader": "made-perfect",
  "a reader that says nothing": "made-silent",
  "a reader that says everything, sure, and errs once in ten":
    "made-overconfident",
};

const json = <T>(path: string): T =>
  JSON.parse(readFileSync(path, "utf8")) as T;

const written = (value: unknown): string =>
  `${JSON.stringify(value, null, 1)}\n`;

const oneBlockALine = (results: Results): string => {
  const { splits, ...head } = results;
  const splitLines = Object.entries(splits).map(([split, found]) => {
    const { blocks, ...counts } = found;
    const blockLines = Object.entries(blocks).map(
      ([name, block]) => `   ${JSON.stringify(name)}: ${JSON.stringify(block)}`,
    );
    return [
      `  ${JSON.stringify(split)}: {`,
      ...Object.entries(counts).map(
        ([key, value]) =>
          `   ${JSON.stringify(key)}: ${JSON.stringify(value)},`,
      ),
      '   "blocks": {',
      blockLines.map((line) => ` ${line}`).join(",\n"),
      "   }",
      "  }",
    ].join("\n");
  });
  return [
    "{",
    ...Object.entries(head).map(
      ([key, value]) => ` ${JSON.stringify(key)}: ${JSON.stringify(value)},`,
    ),
    ' "splits": {',
    splitLines.join(",\n"),
    " }",
    "}",
    "",
  ].join("\n");
};

const oneDocumentALine = (prediction: Prediction): string => {
  const { documents, ...head } = prediction;
  const lines = Object.entries(head).map(
    ([key, value]) => ` ${JSON.stringify(key)}: ${JSON.stringify(value)},`,
  );
  return [
    "{",
    ...lines,
    ' "documents": [',
    documents.map((one) => `  ${JSON.stringify(one)}`).join(",\n"),
    " ]",
    "}",
    "",
  ].join("\n");
};

export const entries = (): KeyEntry[] =>
  keyNames.flatMap((name) => json<Key>(`evals/keys/${name}.json`).documents);

const readabilityPath = "docs/golden/readability.json";

export const doubt = (): Map<string, Set<string>> =>
  doubtOf(json<Readability>(readabilityPath));

const spike = (): Record<string, unknown> => {
  const receipts = spikeFiles.flatMap(
    (path) => json<{ receipts: SpikeReceipt[] }>(path).receipts,
  );
  const verdicts = spikeVerdicts(receipts);
  const rows = ["A", "B"].flatMap((reader) =>
    ["total", "subtotal", "tax", "service"].map((field) => {
      const mine = verdicts.filter(
        (one) => one.reader === reader && one.field === field,
      );
      const count = (verdict: string): number =>
        mine.filter((one) => one.ours === verdict).length;
      const differ = (ours: string, theirs: boolean): number =>
        mine.filter((one) => one.ours === ours && one.theirs === theirs).length;
      return {
        reader,
        field,
        receipts: mine.length,
        ours: {
          right: count("right"),
          wrong: count("wrong"),
          missing: count("missing"),
          invented: count("invented"),
          empty: count("empty"),
          unsettled: count("unsettled"),
        },
        theirs: { right: mine.filter((one) => one.theirs).length },
        differences: {
          "right to the spike, rightly empty here": differ("empty", true),
          "wrong to the spike, invented here": differ("invented", false),
          "wrong to the spike, missing here": differ("missing", false),
          "right to both": differ("right", true),
          "wrong to both": differ("wrong", false),
          other: mine.filter(
            (one) =>
              !(
                (one.ours === "empty" && one.theirs) ||
                (one.ours === "invented" && !one.theirs) ||
                (one.ours === "missing" && !one.theirs) ||
                (one.ours === "right" && one.theirs) ||
                (one.ours === "wrong" && !one.theirs)
              ),
          ).length,
        },
      };
    }),
  );
  return {
    source:
      "The spike of entry 2 (docs/qa/spike-1.md): two readers on 20 receipts of CORD's official dev split, as committed; amounts only.",
    rows,
  };
};

const sha256 = (text: string): string =>
  createHash("sha256").update(text).digest("hex");

export const basisOf = (
  scored: readonly KeyEntry[],
  chosen: number = threshold,
): Basis => ({
  keys: Object.fromEntries(
    setsOf(scored).map((set) => [
      set,
      sha256(
        canonical(
          scored.filter((entry) => `${entry.split}/${entry.source}` === set),
        ),
      ),
    ]),
  ),
  readability: sha256(readFileSync(readabilityPath, "utf8")),
  threshold: chosen,
});

export const madeResults = (
  reader: string,
  all: readonly KeyEntry[] = entries(),
): Results => {
  const readings = madeReaders(all)[reader];
  if (readings === undefined) {
    throw new Error(`no made reader is called ${reader}`);
  }
  return stamped(
    scoreRun(reader, all, readings, doubt(), threshold),
    basisOf(all),
    { made: reader },
  );
};

export const committed = (): Record<string, string> => {
  const found: Record<string, string> = {};
  const all = entries();
  const doubtful = doubt();
  for (const [reader, readings] of Object.entries(madeReaders(all))) {
    const results = stamped(
      scoreRun(reader, all, readings, doubtful, threshold),
      basisOf(all),
      { made: reader },
    );
    const slug = slugs[reader] ?? reader;
    found[`evals/results/${slug}.sha256`] =
      `${sha256(oneBlockALine(results))}  ${slug}.json\n`;
    found[`evals/results/${slug}.md`] = table(results);
  }
  found["evals/results/spike.json"] = written(spike());
  for (const name of readdirSync("evals/predictions").sort()) {
    Object.assign(found, scorePrediction(`evals/predictions/${name}`));
  }
  return found;
};

export const touchedBy = (
  prediction: Prediction,
  all: readonly KeyEntry[] = entries(),
): KeyEntry[] => {
  const ids = new Set(prediction.documents.map((one) => one.id));
  const touched = new Set(
    all
      .filter((entry) => ids.has(entry.id))
      .map((entry) => `${entry.split}/${entry.source}`),
  );
  return all.filter((entry) => touched.has(`${entry.split}/${entry.source}`));
};

export const checkedPrediction = (path: string): Prediction => {
  const prediction = json<Prediction>(path);
  const problems = predictionProblems(prediction);
  if (sha256(hashInput(prediction)) !== prediction.sha256) {
    problems.push("the hash does not match the file");
  }
  if (problems.length > 0) {
    throw new Error(problems.join("\n"));
  }
  return prediction;
};

export const scorePrediction = (path: string): Record<string, string> => {
  const prediction = checkedPrediction(path);
  const scored = touchedBy(prediction);
  const results = stamped(
    scoreRun(
      prediction.reader.name,
      scored,
      readingsOf(prediction),
      doubt(),
      threshold,
    ),
    basisOf(scored),
    { prediction: path, sha256: prediction.sha256 },
  );
  const slug = prediction.reader.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-");
  return {
    [`evals/results/${slug}.json`]: oneBlockALine(results),
    [`evals/results/${slug}.md`]: table(results),
  };
};

type Nota = {
  total: number | null;
  discount: number | null;
  tax: number | null;
  service: number | null;
  items:
    | { qty: number | null; unit_price: number | null; sub: number | null }[]
    | null;
};
type NotaRow = {
  id: string;
  status: string;
  target: Nota;
  pred: Nota | null;
  meta: { model: string; ms: number; image?: { bytes: number } };
};

const notaSource = "https://github.com/putranst/kolektif-notabench";
const notaCommit = "8b78f8540058373fdb8b17f9e3a809f526519381";
const notaFields = {
  total: "total",
  discount: "discount",
  tax: "tax",
  service: "serviceCharge",
} as const;

const idOf = (row: NotaRow): string =>
  `cord-valid-${row.id.split("/").at(-1)?.padStart(4, "0").slice(-4) ?? ""}`;

const rupiah = (value: number | null): Record<string, unknown> =>
  value === null
    ? { status: "absent" }
    : {
        status: "read",
        text: "withheld",
        value: { minor: Math.round(value * 100), currency: "IDR" },
        at: [],
      };

const amountOf = (
  value: number | null,
  read: (found: number) => Record<string, unknown>,
): Record<string, unknown> =>
  value === null
    ? { status: "absent" }
    : { status: "read", text: "withheld", value: read(value), at: [] };

const notaDocument = (id: string, nota: Nota): Document => {
  const fields: Record<string, unknown> = Object.fromEntries(
    fieldNames.map((name) => [name, { status: "not-looked-for" }]),
  );
  for (const [theirs, ours] of Object.entries(notaFields)) {
    fields[ours] = rupiah(nota[theirs as keyof typeof notaFields]);
  }
  return {
    schemaVersion: 1,
    id,
    source: "cord",
    kind: "receipt",
    locale: "id-ID",
    country: "ID",
    currency: "IDR",
    pageCount: 1,
    fields,
    lineItems:
      nota.items === null || nota.items.length === 0
        ? { status: "absent" }
        : {
            status: "read",
            rows: nota.items.map((item) => ({
              description: {
                status: "read",
                text: "withheld",
                value: null,
                issue: "invalid",
                reason: "withheld",
                at: [],
              },
              quantity: amountOf(item.qty, (found) => ({
                milli: Math.round(found * 1000),
              })),
              unitPrice: amountOf(item.unit_price, (found) => ({
                micro: Math.round(found * 1000000),
                currency: "IDR",
              })),
              discount: { status: "not-looked-for" },
              taxRate: { status: "not-looked-for" },
              amount: rupiah(item.sub),
              at: [],
            })),
            at: [],
          },
  } as unknown as Document;
};

export const notaPrediction = (path: string): Prediction => {
  const text = readFileSync(path, "utf8");
  const rows = text
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as NotaRow);
  const model = rows[0]?.meta.model ?? "unknown";
  const documents = rows
    .map((row) => ({
      id: idOf(row),
      pages: [{ sha256: "not published", bytes: row.meta.image?.bytes ?? 0 }],
      seconds: row.meta.ms / 1000,
      ...(row.status === "ok" && row.pred !== null
        ? { document: notaDocument(idOf(row), row.pred) }
        : { refused: `their status: ${row.status}` }),
    }))
    .sort((one, other) => (one.id < other.id ? -1 : 1));
  const prediction: Prediction = {
    reader: {
      name: `NotaBench ${model}`,
      model,
      version: `kolektif-notabench ${notaCommit.slice(0, 7)}`,
      settings: {
        source: notaSource,
        licence: "MIT",
        file: `predictions/${path.split("/").at(-1)?.replace(".validation.jsonl", "") ?? ""}/validation.jsonl`,
        sha256: sha256(text),
        kept: "amounts, quantities and unit prices; descriptions withheld; merchant and date left out",
      },
    },
    run: {
      commit: notaCommit,
      workflow: "their run_baseline.py, 23 December 2026",
      processor: "their reader endpoint",
      loadSeconds: 0,
    },
    documents,
    sha256: "",
  };
  return { ...prediction, sha256: sha256(hashInput(prediction)) };
};

type MappedDocument = {
  id: string;
  source: string;
  pages: { sha256: string; bytes: number }[];
  seconds?: number;
} & (
  | { draft: Draft }
  | { refused: string }
  | { document: Document; flagged: string[] }
);
type MappedRun = {
  mode: string;
  rules: string;
  rulesVersion: number;
  breakRate: number;
  settings?: Record<string, string>;
  run?: Omit<Prediction["run"], "commit">;
  documents: MappedDocument[];
};

const oracleRun = {
  workflow:
    "npm run score -- mapped, from uv run python -m fair_copy_batch.mapper",
  processor: "this machine",
  loadSeconds: 0,
};

const withheldReason = {
  status: "read",
  text: "withheld",
  value: null,
  issue: "invalid",
  reason: "withheld",
  at: [],
};
const valueKinds = new Set(["money", "unitPrice", "quantity", "rate", "date"]);

const placeless = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(placeless)
    : typeof value === "object" && value !== null
      ? Object.fromEntries(
          Object.entries(value).map(([key, inner]) => [
            key,
            key === "at" ? [] : placeless(inner),
          ]),
        )
      : value;

const mostRupiah = 100_000_000;

const plausible = (value: unknown): boolean => {
  const { minor, micro } = value as { minor?: number; micro?: number };
  return (
    Math.abs(minor ?? 0) < mostRupiah * 100 &&
    Math.abs(micro ?? 0) < mostRupiah * 1_000_000
  );
};

const withheldField = (kind: string, field: unknown): unknown => {
  const found = field as { status: string; value?: unknown };
  return found.status !== "read"
    ? field
    : valueKinds.has(kind) &&
        found.value !== null &&
        found.value !== undefined &&
        plausible(found.value)
      ? { ...found, text: "withheld" }
      : withheldReason;
};

const withheldDocument = (document: Document): Document => {
  const lines = document.lineItems;
  return {
    ...document,
    fields: Object.fromEntries(
      fieldNames.map((name) => [
        name,
        withheldField(fieldKinds[name], document.fields[name]),
      ]),
    ) as Document["fields"],
    lineItems:
      lines.status === "read"
        ? {
            ...lines,
            rows: lines.rows.map((row) => ({
              ...row,
              description: withheldField("name", row.description),
              quantity: withheldField("quantity", row.quantity),
              unitPrice: withheldField("unitPrice", row.unitPrice),
              discount: withheldField("money", row.discount),
              taxRate: withheldField("rate", row.taxRate),
              amount: withheldField("money", row.amount),
            })) as typeof lines.rows,
          }
        : lines,
  };
};

const flagPaths = /^(?:[a-zA-Z]+|lineItems\.\d+\.[a-zA-Z]+)$/u;

const scorerPath = (path: string): string =>
  path
    .replace(/^fields\./u, "")
    .replace(/^lineItems\.rows\[(\d+)\]\./u, "lineItems.$1.");

const flaggedBy = (flags: readonly Flag[]): string[] =>
  [...new Set(flags.flatMap((flag) => flag.fields.map(scorerPath)))].filter(
    (field) => flagPaths.test(field),
  );

const readATextAgain = new Set([
  "value-ambiguous",
  "value-invalid",
  "value-matches-text",
]);

export const flaggedAgain = (document: Document): string[] =>
  flaggedBy(
    validate(document).filter(
      (flag) => document.source !== "cord" || !readATextAgain.has(flag.rule),
    ),
  );

const models: Record<string, string> = {
  rules: "the rule mapper",
  nearest: "the nearest number",
  form: "Qwen3-VL-2B-Instruct, filling in a form",
};

export const mappedPrediction = (
  path: string,
  commit: string,
  name: string,
): Prediction => {
  const run = json<MappedRun>(path);
  const documents = run.documents.map((one) => {
    if ("refused" in one) {
      return {
        id: one.id,
        pages: one.pages,
        seconds: one.seconds ?? 0,
        refused: one.refused,
      };
    }
    if ("document" in one) {
      return {
        id: one.id,
        pages: one.pages,
        seconds: one.seconds ?? 0,
        document: one.document,
        flagged: one.flagged,
      };
    }
    const { document, errors, flags } = fillTruth(one.draft);
    if (errors.length > 0) {
      return {
        id: one.id,
        pages: one.pages,
        seconds: one.seconds ?? 0,
        refused: "the reading breaks the schema",
      };
    }
    const plain = placeless(document) as Document;
    return {
      id: one.id,
      pages: one.pages,
      seconds: one.seconds ?? 0,
      document: one.source === "cord" ? withheldDocument(plain) : plain,
      flagged: flaggedBy(flags),
    };
  });
  const prediction: Prediction = {
    reader: {
      name,
      model: models[run.mode] ?? run.mode,
      version: `${run.mode === "form" ? "form" : "mapper rules"} ${run.rulesVersion}, ${run.rules.slice(0, 12)}`,
      settings: run.settings ?? {
        words:
          "the paper's words as printed, read without error: the PDF text layer of the generated papers, the labelled words of CORD, the region texts of FATURA",
        rules: run.rules,
        breakRate: String(run.breakRate),
        kept: "every text of a CORD receipt withheld; no places kept",
        pages:
          "no image was read; the hash is the PDF's or the label's, whose words were read",
      },
    },
    run: {
      commit,
      ...(run.run ?? oracleRun),
    },
    documents,
    sha256: "",
  };
  return { ...prediction, sha256: sha256(hashInput(prediction)) };
};

export const notaComparison = (path: string): Record<string, unknown> => {
  const rows = readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as NotaRow);
  const truths = new Map(entries().map((entry) => [entry.id, entry.truth]));
  const prediction = notaPrediction(path);
  const results = new Map(
    prediction.documents.flatMap((one) =>
      one.document === undefined ? [] : [[one.id, one.document] as const],
    ),
  );
  const fields = Object.fromEntries(
    Object.entries(notaFields).map(([theirs, ours]) => {
      let labelDiffers = 0;
      let theirsRight = 0;
      let theirsOf = 0;
      for (const row of rows) {
        const truth = truths.get(idOf(row))?.fields[ours as "total"] as
          { status: string; value?: { minor: number } } | undefined;
        const target = row.target[theirs as keyof typeof notaFields];
        const mine =
          truth?.status === "read" && truth.value ? truth.value.minor : null;
        if ((target === null ? null : Math.round(target * 100)) !== mine) {
          labelDiffers += 1;
        }
        if (row.status === "ok" && row.pred !== null && target !== null) {
          theirsOf += 1;
          theirsRight +=
            row.pred[theirs as keyof typeof notaFields] === target ? 1 : 0;
        }
      }
      return [
        ours,
        { labelDiffers, theirsRight, theirsOf, answered: results.size },
      ];
    }),
  );
  return {
    model: prediction.reader.model,
    rows: rows.length,
    answered: results.size,
    fields,
  };
};

type Arguments = { argv: string[] };
const processWithoutNodeTypes = "node:process";
const { argv }: Arguments = await import(processWithoutNodeTypes);

if (argv[1]?.endsWith("tools/score.ts")) {
  const [, , what, path] = argv;
  const outputs: Record<string, string> = {};
  if (what === "notabench" && path !== undefined) {
    const prediction = notaPrediction(path);
    const slug = prediction.reader.model.replace(/[^a-z0-9.]+/gu, "-");
    outputs[`evals/predictions/notabench-${slug}.json`] = written(prediction);
    outputs[`evals/results/notabench-${slug}-comparison.json`] = written(
      notaComparison(path),
    );
  } else if (what === "mapped" && path !== undefined) {
    const [, , , , commit, name] = argv;
    if (commit === undefined || name === undefined) {
      throw new Error(
        "npm run score -- mapped <file> <commit> <name>: the commit the mapper ran at and the reader's name",
      );
    }
    const prediction = mappedPrediction(path, commit, name);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/gu, "-");
    outputs[`evals/predictions/${slug}.json`] = oneDocumentALine(prediction);
  } else {
    Object.assign(
      outputs,
      what === undefined || what === "made"
        ? committed()
        : scorePrediction(what),
    );
  }
  mkdirSync("evals/results", { recursive: true });
  mkdirSync("evals/predictions", { recursive: true });
  for (const [path, text] of Object.entries(outputs)) {
    writeFileSync(path, text);
    writeFileSync(1 as unknown as string, `${path}\n`);
  }
}
