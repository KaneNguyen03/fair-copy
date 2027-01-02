import type { Kept } from "./kept.ts";

export type Clearing = { says: string; undo: Kept | null };

export const isEmpty = (kept: Kept): boolean => Object.keys(kept).length === 0;

export const cleared = (answers: Kept): Clearing => ({
  says: "Your answers are cleared.",
  undo: answers,
});
export const undone: Clearing = { says: "Your answers are back.", undo: null };
const isOver: Clearing = { says: "What you cleared is gone.", undo: null };
const isReplaced: Clearing = {
  says: "Another tab's answers replaced yours.",
  undo: null,
};

export const answered = (before: Clearing | null): Clearing | null =>
  before === null || before.undo === null ? null : isOver;

export const elsewhere = (
  before: Clearing | null,
  theirs: Kept,
  mine: Kept,
  isKept: boolean,
): Clearing | null =>
  !isKept && !isEmpty(mine)
    ? isReplaced
    : !isEmpty(theirs)
      ? answered(before)
      : before === null || before.undo === null
        ? null
        : before;
