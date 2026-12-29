import type { Document } from "@fair-copy/core";
import { fieldNames } from "../evals/src/fields.ts";
import { madeReaders } from "../evals/src/made.ts";
import {
  hashInput,
  type Prediction,
  predictionProblems,
  readingsOf,
} from "../evals/src/prediction.ts";
import {
  doubtOf,
  type Key,
  type KeyEntry,
  type Readability,
  scoreRun,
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

export const entries = (): KeyEntry[] =>
  keyNames.flatMap((name) => json<Key>(`evals/keys/${name}.json`).documents);

const doubt = (): Map<string, Set<string>> =>
  doubtOf(json<Readability>("docs/golden/readability.json"));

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

export const committed = (): Record<string, string> => {
  const found: Record<string, string> = {};
  const all = entries();
  const doubtful = doubt();
  for (const [reader, readings] of Object.entries(madeReaders(all))) {
    const results = scoreRun(reader, all, readings, doubtful, threshold);
    const slug = slugs[reader] ?? reader;
    found[`evals/results/${slug}.sha256`] =
      `${sha256(written(results))}  ${slug}.json\n`;
    found[`evals/results/${slug}.md`] = table(results);
  }
  found["evals/results/spike.json"] = written(spike());
  for (const name of readdirSync("evals/predictions").sort()) {
    Object.assign(found, scorePrediction(`evals/predictions/${name}`));
  }
  return found;
};

export const scorePrediction = (path: string): Record<string, string> => {
  const prediction = json<Prediction>(path);
  const problems = predictionProblems(prediction);
  if (sha256(hashInput(prediction)) !== prediction.sha256) {
    problems.push("the hash does not match the file");
  }
  if (problems.length > 0) {
    throw new Error(problems.join("\n"));
  }
  const ids = new Set(prediction.documents.map((one) => one.id));
  const all = entries();
  const touched = new Set(
    all
      .filter((entry) => ids.has(entry.id))
      .map((entry) => `${entry.split}/${entry.source}`),
  );
  const results = scoreRun(
    prediction.reader.name,
    all.filter((entry) => touched.has(`${entry.split}/${entry.source}`)),
    readingsOf(prediction),
    doubt(),
    threshold,
  );
  const slug = prediction.reader.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-");
  return {
    [`evals/results/${slug}.json`]: written(results),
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
