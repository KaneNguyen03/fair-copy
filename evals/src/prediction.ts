import { type Document, schemaErrors } from "@fair-copy/core";
import type { Reading } from "./document.ts";

export type PredictedDocument = {
  id: string;
  pages: { sha256: string; bytes: number }[];
  document?: Document;
  confidence?: Record<string, number>;
  flagged?: string[];
  refused?: string;
  seconds: number;
};

export type Prediction = {
  reader: {
    name: string;
    model: string;
    version: string;
    settings: Record<string, string>;
  };
  run: {
    commit: string;
    workflow: string;
    processor: string;
    loadSeconds: number;
  };
  documents: PredictedDocument[];
  sha256: string;
};

export const canonical = (value: unknown): string => {
  if (Array.isArray(value)) {
    return `[${value.map(canonical).join(",")}]`;
  }
  if (typeof value === "object" && value !== null) {
    return `{${Object.keys(value)
      .sort()
      .map(
        (key) =>
          `${JSON.stringify(key)}:${canonical((value as Record<string, unknown>)[key])}`,
      )
      .join(",")}}`;
  }
  return JSON.stringify(value);
};

export const hashInput = (prediction: Prediction): string =>
  canonical(
    Object.fromEntries(
      Object.entries(prediction).filter(([key]) => key !== "sha256"),
    ),
  );

const isText = (value: unknown): value is string => typeof value === "string";

const confidenceProblems = (one: PredictedDocument): string[] =>
  Object.entries(one.confidence ?? {}).flatMap(([path, confidence]) =>
    typeof confidence === "number" && confidence >= 0 && confidence <= 1
      ? []
      : [`${one.id}: confidence of ${path} is not between 0 and 1`],
  );

export const predictionProblems = (value: unknown): string[] => {
  const prediction = value as Partial<Prediction>;
  const problems: string[] = [];
  if (
    !isText(prediction.reader?.name) ||
    !isText(prediction.reader?.model) ||
    !isText(prediction.reader?.version)
  ) {
    problems.push("the reader's name, model and version are not all given");
  }
  if (!isText(prediction.run?.commit)) {
    problems.push("the run's commit is not given");
  }
  if (!isText(prediction.sha256)) {
    problems.push("the file carries no hash");
  }
  if (!Array.isArray(prediction.documents)) {
    return [...problems, "the file holds no list of documents"];
  }
  const seen = new Set<string>();
  for (const one of prediction.documents) {
    if (seen.has(one.id)) {
      problems.push(`${one.id}: read twice`);
    }
    seen.add(one.id);
    if (!Array.isArray(one.pages) || one.pages.length === 0) {
      problems.push(`${one.id}: no page it saw`);
    }
    if ((one.document === undefined) === (one.refused === undefined)) {
      problems.push(`${one.id}: neither a reading nor a refusal, or both`);
    }
    if (one.document !== undefined) {
      problems.push(
        ...schemaErrors(one.document).map((error) => `${one.id}: ${error}`),
      );
    }
    problems.push(...confidenceProblems(one));
  }
  return problems;
};

export const readingsOf = (prediction: Prediction): Map<string, Reading> =>
  new Map(
    prediction.documents.map((one) => [
      one.id,
      {
        document: one.document ?? null,
        confidence: one.confidence ?? {},
        flagged: one.flagged ?? [],
      },
    ]),
  );
