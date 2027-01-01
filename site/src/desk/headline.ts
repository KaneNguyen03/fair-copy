import { capital, spelled } from "./labels.ts";
import { countsOf, type Row } from "./queue.ts";

export type Headline = { desk: string; next: string };

const wait = (count: number, forWhat: string): string =>
  `${capital(spelled(count))} ${count === 1 ? "waits" : "wait"} for ${forWhat}.`;

const atTheEnd = (rows: readonly Row[]): Headline => {
  const done = rows.filter(({ settled: { standing } }) =>
    ["matches", "settled"].includes(standing),
  ).length;
  const rest = rows.length - done;
  return {
    desk: "Every question is answered.",
    next: [
      ...(done === 0 ? [] : [`${capital(spelled(done))} released or settled.`]),
      ...(rest === 0
        ? []
        : [
            `${capital(spelled(rest))} ${rest === 1 ? "stays" : "stay"} for a closer look.`,
          ]),
    ].join(" "),
  };
};

export const headlineOf = (rows: readonly Row[]): Headline => {
  const left = rows.filter(({ settled }) => settled.open.length > 0);
  if (left.length === 0) {
    return atTheEnd(rows);
  }
  const { waitForOne, waitForMore } = countsOf(left);
  return {
    desk: `${capital(spelled(left.length))} ${left.length === 1 ? "paper is" : "papers are"} on the desk.`,
    next:
      waitForOne > 0
        ? wait(waitForOne, "a single answer")
        : waitForMore > 0
          ? wait(waitForMore, "your answers")
          : "No decision waits for an answer.",
  };
};
