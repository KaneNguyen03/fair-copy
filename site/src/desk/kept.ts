import { type Answer, type Answers, type Opened, settle } from "./clerk.ts";
import { pathsOf, rowsOf } from "./fields.ts";

export type Shelf = {
  getItem: (key: string) => string | null;
  setItem: (key: string, text: string) => void;
  removeItem: (key: string) => void;
};
export type Kept = Readonly<Record<string, Answers>>;

export const shelfKey = "fair-copy/desk";
const mostKept = 1_000_000;
const noRecords = { suppliers: [], orders: [], invoices: [] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const answerIn = (value: unknown): Answer | null => {
  if (!isRecord(value)) {
    return null;
  }
  const { from, typed } = value;
  return typeof typed === "string"
    ? { typed }
    : from === "a" || from === "b" || from === "nobody"
      ? { from }
      : null;
};

const answersFor = (opened: Opened, value: unknown): Answers => {
  const { document } = opened.merged;
  const fields = new Set(pathsOf(document));
  const lines = new Set(
    rowsOf(document).map((_, line) => `lineItems.${String(line)}`),
  );
  const answers = Object.fromEntries(
    Object.entries(isRecord(value) ? value : {}).flatMap(([path, one]) => {
      const answer = answerIn(one);
      const fits =
        answer !== null &&
        (fields.has(path) ||
          (lines.has(path) && "from" in answer && answer.from === "nobody"));
      return fits ? [[path, answer]] : [];
    }),
  );
  const { problems } = settle(opened, answers, noRecords);
  return Object.fromEntries(
    Object.entries(answers).filter(
      ([path, answer]) => "typed" in answer || !problems.has(path),
    ),
  );
};

export const keptIn = (
  text: string | null,
  version: string,
  papers: readonly Opened[],
): Kept | null => {
  if (text === null) {
    return {};
  }
  if (text.length > mostKept) {
    return null;
  }
  try {
    const value: unknown = JSON.parse(text);
    if (!isRecord(value) || value["version"] !== version) {
      return null;
    }
    const answers = value["answers"];
    return Object.fromEntries(
      papers.flatMap((opened) => {
        const { id } = opened.paper;
        const fitting =
          isRecord(answers) && Object.hasOwn(answers, id)
            ? answersFor(opened, answers[id])
            : {};
        return Object.keys(fitting).length > 0 ? [[id, fitting]] : [];
      }),
    );
  } catch {
    return null;
  }
};

export const takeFrom = (
  shelf: Shelf | null,
  version: string,
  papers: readonly Opened[],
): Kept | null => {
  try {
    return shelf === null
      ? null
      : keptIn(shelf.getItem(shelfKey), version, papers);
  } catch {
    return null;
  }
};

export const putOn = (
  shelf: Shelf | null,
  version: string,
  answers: Kept,
): boolean => {
  try {
    if (Object.keys(answers).length === 0) {
      shelf?.removeItem(shelfKey);
    } else {
      const text = JSON.stringify({ version, answers });
      if (text.length > mostKept) {
        return false;
      }
      shelf?.setItem(shelfKey, text);
    }
    return shelf !== null;
  } catch {
    return false;
  }
};

export const withAnswers = (
  kept: Kept,
  id: string,
  given: Readonly<Record<string, Answer | null>>,
): Kept => {
  const answers = Object.fromEntries(
    Object.entries({ ...kept[id], ...given }).filter(
      (entry): entry is [string, Answer] => entry[1] !== null,
    ),
  );
  const others = Object.entries(kept).filter(([other]) => other !== id);
  return Object.fromEntries(
    Object.keys(answers).length > 0 ? [...others, [id, answers]] : others,
  );
};
