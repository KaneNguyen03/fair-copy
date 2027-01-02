import type { Address } from "./address.ts";
import {
  capital,
  counted,
  kindOf,
  type Shown,
  shownOn,
  spelled,
} from "./labels.ts";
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

const leftOf = (rows: readonly Row[]): Row[] =>
  rows.filter(({ settled }) => settled.open.length > 0);

export const headlineOf = (rows: readonly Row[]): Headline => {
  const left = leftOf(rows);
  if (left.length === 0) {
    return atTheEnd(rows);
  }
  const { waitForOne, waitForMore } = countsOf(left);
  return {
    desk: `${capital(spelled(left.length))} ${left.length === 1 ? "paper is" : "papers are"} on the desk.`,
    next:
      waitForOne > 0
        ? wait(waitForOne, "one answer first")
        : waitForMore > 0
          ? wait(waitForMore, "your answers")
          : "No decision waits for an answer.",
  };
};

const named = ({ text, isAsked }: Shown): string =>
  isAsked ? `${text}?` : text;

const pageName = (address: Address, rows: readonly Row[]): string => {
  if (address.screen === "queue") {
    const { length } = leftOf(rows);
    return `Queue, ${length === 0 ? "every question answered" : `${counted(length, "paper")} left`}`;
  }
  if (address.screen === "scorecard" || address.screen === "papers") {
    return capital(address.screen);
  }
  if (address.screen === "how") {
    return "How it works";
  }
  const row =
    address.screen === "paper"
      ? rows.find(({ paper }) => paper.id === address.id)
      : undefined;
  if (row === undefined) {
    return "No such page";
  }
  const [supplier, number] = [
    shownOn(row.settled, "supplierName"),
    shownOn(row.settled, "number"),
  ];
  return [
    supplier === null ? kindOf(row.paper) : named(supplier),
    ...(number === null ? [] : [named(number)]),
  ].join(", ");
};

export const titleOf = (address: Address, rows: readonly Row[]): string =>
  `${pageName(address, rows)} · Fair Copy`;
