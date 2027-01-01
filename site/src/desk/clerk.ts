import {
  confidencesOf,
  contextOf,
  type Document,
  evidenceOf,
  type Flag,
  frozen,
  merge,
  type Merged,
  placeOf,
  readField,
  validate,
} from "@fair-copy/core";
import {
  type Input,
  type Paper,
  paperFrom,
  reconcile,
  type Reconciled,
  type Records,
} from "@fair-copy/core/reconcile";
import { required } from "@fair-copy/evals";
import {
  absent,
  type AnyField,
  fieldAt,
  hasValue,
  isUnusable,
  nameIn,
  type PathIn,
  pathsInReadings,
  pathsOf,
  rowIn,
  rowsOf,
  withFields,
  withoutRows,
} from "./fields.ts";
import type { DeskPaper, Reader } from "./papers.ts";

export type Why =
  | "the readers differ"
  | "only A gives it"
  | "only B gives it"
  | "a text that is no value"
  | "neither reader gives it"
  | "an answer that is not taken"
  | "both readers give it";

export type Question = {
  path: string;
  why: Why;
  in: Record<Reader, string | null>;
  a: AnyField | null;
  b: AnyField | null;
};

export type Answer = { from: Reader } | { typed: string } | { from: "nobody" };
export type Answers = Readonly<Record<string, Answer>>;

export type Problem =
  | { kind: "invalid"; reason: string }
  | { kind: "ambiguous"; candidates: unknown[] };

export type Opened = {
  paper: DeskPaper;
  merged: Merged;
  accepted: ReadonlySet<string>;
  values: number;
  questions: Question[];
  pathIn: PathIn;
};

export type Mark = { flag: Flag; paths: string[] };
export type Standing = "on hold" | "needs review" | "matches" | "settled";

export type Settled = {
  document: Document;
  decided: Reconciled | null;
  waitsFor: Question[];
  open: Question[];
  problems: ReadonlyMap<string, Problem>;
  marks: Mark[];
  standing: Standing;
};

const whyOf = {
  differ: "the readers differ",
  "only A": "only A gives it",
  "only B": "only B gives it",
} as const;

const headerInputs: Record<Exclude<Input, "quantities">, true> = {
  supplierTaxId: true,
  supplierName: true,
  bankAccount: true,
  number: true,
  issueDate: true,
  total: true,
  poNumber: true,
};

const isMissing = (field: AnyField | null): boolean =>
  field === null || ["absent", "not-looked-for"].includes(field.status);

export const questionAt = (
  { readings }: DeskPaper,
  pathIn: PathIn,
  path: string,
  why: Why,
): Question => {
  const places = pathIn(path);
  return {
    path,
    why,
    in: places,
    a: fieldAt(readings.a, places.a),
    b: fieldAt(readings.b, places.b),
  };
};

export const askedAgain = (
  { paper, merged, pathIn, questions }: Opened,
  path: string,
): Question | null => {
  if (fieldAt(merged.document, path) === null) {
    return null;
  }
  const again = questionAt(paper, pathIn, path, "neither reader gives it");
  return (
    questions.find((one) => one.path === path) ??
    (hasValue(again.a) && hasValue(again.b)
      ? { ...again, why: "both readers give it" }
      : again)
  );
};

export const open = (paper: DeskPaper): Opened | null => {
  const { a, b } = paper.readings;
  const merged = merge(a, b, frozen.table);
  if (merged === null) {
    return null;
  }
  const { document, places } = merged;
  const evidence = evidenceOf(merged, validate(document), {}, {});
  const confidences = confidencesOf(frozen.calibrator, evidence);
  const accepted = new Set(
    places
      .map(({ path }) => path)
      .filter((path) => (confidences[path] ?? 0) >= frozen.threshold),
  );
  const pathIn = pathsInReadings(a, b);
  const asked = (path: string, why: Why): Question =>
    questionAt(paper, pathIn, path, why);
  return {
    paper,
    merged,
    accepted,
    values: places.length,
    pathIn,
    questions: [
      ...places.flatMap(({ path, situation }) =>
        accepted.has(path) || situation === "same"
          ? []
          : [asked(path, whyOf[situation])],
      ),
      ...pathsOf(document).flatMap((path) => {
        const field = fieldAt(document, path);
        return field !== null && isUnusable(field)
          ? [asked(path, "a text that is no value")]
          : [];
      }),
      ...required[document.kind].flatMap((name) =>
        isMissing(fieldAt(document, name))
          ? [asked(name, "neither reader gives it")]
          : [],
      ),
    ],
  };
};

const typedField = (
  path: string,
  typed: string,
  document: Document,
): AnyField | Problem => {
  const field: AnyField = readField(
    nameIn(path),
    typed.trim(),
    contextOf(document),
    [],
  );
  return hasValue(field)
    ? field
    : field.issue === "ambiguous"
      ? { kind: "ambiguous", candidates: field.candidates ?? [] }
      : { kind: "invalid", reason: field.reason ?? "is no value" };
};

const answerTo = (
  { paper, merged, pathIn }: Opened,
  path: string,
  answer: Answer,
): AnyField | Problem => {
  if ("typed" in answer) {
    return typedField(path, answer.typed, merged.document);
  }
  if (answer.from === "nobody") {
    return absent;
  }
  const field = fieldAt(paper.readings[answer.from], pathIn(path)[answer.from]);
  return hasValue(field)
    ? field
    : { kind: "invalid", reason: "is not given by this reader" };
};

const isProblem = (given: AnyField | Problem): given is Problem =>
  "kind" in given;

type Said = {
  given: Map<string, AnyField>;
  problems: Map<string, Problem>;
  dropped: Set<number>;
};

const saidBy = (opened: Opened, answers: Answers): Said => {
  const said: Said = {
    given: new Map(),
    problems: new Map(),
    dropped: new Set(),
  };
  for (const [path, answer] of Object.entries(answers)) {
    const row = rowIn(path);
    if (row !== null && path === `lineItems.${String(row)}`) {
      said.dropped.add(row);
      continue;
    }
    const given = answerTo(opened, path, answer);
    if (isProblem(given)) {
      said.problems.set(path, given);
    } else {
      said.given.set(path, given);
    }
  }
  return said;
};

const nothing = { state: "nothing" } as const;

const paperSaid = (
  { paper, merged, accepted }: Opened,
  document: Document,
  { given, dropped }: Said,
): Paper => {
  const { a, b } = paper.readings;
  const read = paperFrom(
    { document, places: merged.places },
    a,
    b,
    (path) => accepted.has(path) || given.has(path),
  );
  const isSaidAbsent = (path: string): boolean =>
    given.has(path) && !hasValue(given.get(path) ?? null);
  return {
    ...read,
    ...Object.fromEntries(
      Object.keys(headerInputs)
        .filter(isSaidAbsent)
        .map((name) => [name, nothing]),
    ),
    quantities: read.quantities
      .map((quantity, row) =>
        isSaidAbsent(`lineItems.${String(row)}.quantity`) ? nothing : quantity,
      )
      .filter((_, row) => !dropped.has(row)),
  };
};

const marksOn = (document: Document, { dropped }: Said): Mark[] => {
  const kept = rowsOf(document).flatMap((_, row) =>
    dropped.has(row) ? [] : [row],
  );
  return validate(withoutRows(document, dropped)).map((flag) => ({
    flag,
    paths: flag.fields.map((field) =>
      placeOf(field).replace(
        /^lineItems\.(\d+)/u,
        (_, row: string) => `lineItems.${String(kept[Number(row)])}`,
      ),
    ),
  }));
};

const standingOf = (
  decided: Reconciled | null,
  isOpen: boolean,
  isMarked: boolean,
): Standing => {
  if (decided?.decision === "on hold") {
    return "on hold";
  }
  return decided?.decision === "needs review" || isOpen || isMarked
    ? "needs review"
    : decided === null
      ? "settled"
      : "matches";
};

export const settle = (
  opened: Opened,
  answers: Answers,
  records: Records,
): Settled => {
  const { paper, merged, accepted, questions, pathIn } = opened;
  const said = saidBy(opened, answers);
  const document = withFields(merged.document, said.given);
  const decided = paper.hasRecords
    ? reconcile(paperSaid(opened, document, said), records)
    : null;
  const isOpen = (path: string): boolean => {
    const row = rowIn(path);
    return !said.given.has(path) && (row === null || !said.dropped.has(row));
  };
  const waiting = new Set(
    decided?.reasons
      .flatMap(({ waitsFor }) => waitsFor)
      .flatMap((input) =>
        input === "quantities"
          ? rowsOf(document).map(
              (_, row) => `lineItems.${String(row)}.quantity`,
            )
          : [input],
      )
      .filter((path) => isOpen(path) && !accepted.has(path)),
  );
  const waitsFor = [...waiting].map(
    (path) =>
      questions.find((one) => one.path === path) ??
      questionAt(paper, pathIn, path, "neither reader gives it"),
  );
  const rest = questions.filter(
    ({ path }) => isOpen(path) && !waiting.has(path),
  );
  const marks = marksOn(document, said);
  const asked = new Set([...waitsFor, ...rest].map(({ path }) => path));
  const disputed = [...said.problems.keys()]
    .filter((path) => isOpen(path) && !asked.has(path))
    .map((path) =>
      questionAt(paper, pathIn, path, "an answer that is not taken"),
    );
  const stillOpen = [...waitsFor, ...disputed, ...rest];
  return {
    document: withoutRows(document, said.dropped),
    decided,
    waitsFor,
    open: stillOpen,
    problems: said.problems,
    marks,
    standing: standingOf(decided, stillOpen.length > 0, marks.length > 0),
  };
};

export type Column = { name: string; open: string[] };

export const columnsInDoubt = (
  { merged, accepted }: Opened,
  answers: Answers,
  { open: questions }: Settled,
): Column[] => {
  const isThere = (path: string): boolean => {
    const answer = answers[path];
    return answer === undefined
      ? accepted.has(path)
      : "typed" in answer || answer.from !== "nobody";
  };
  const printed = new Set([
    ...pathsOf(merged.document)
      .filter((path) => rowIn(path) !== null && isThere(path))
      .map(nameIn),
    ...questions
      .filter(
        ({ path, a, b }) => rowIn(path) !== null && hasValue(a) && hasValue(b),
      )
      .map(({ path }) => nameIn(path)),
  ]);
  const open = new Map<string, string[]>();
  for (const { path } of questions) {
    if (rowIn(path) !== null && !printed.has(nameIn(path))) {
      open.set(nameIn(path), [...(open.get(nameIn(path)) ?? []), path]);
    }
  }
  return [...open].map(([name, paths]) => ({ name, open: paths }));
};

const nobody: Answer = { from: "nobody" };

export const withoutColumn = ({ open: paths }: Column): Answers =>
  Object.fromEntries(paths.map((path) => [path, nobody]));

export const lineFromB = (
  { open: questions }: Settled,
  line: number,
): Answers =>
  Object.fromEntries(
    questions
      .filter(({ path, b }) => rowIn(path) === line && hasValue(b))
      .map(({ path }) => [path, { from: "b" }]),
  );
