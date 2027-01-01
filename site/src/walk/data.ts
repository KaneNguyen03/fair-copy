import { open, type Opened, settle, type Settled } from "../desk/clerk.ts";
import kept from "./walk.json" with { type: "json" };
import type { Walk } from "./walk.ts";

export const walk = kept as unknown as Walk;

export type Followed = Walk & {
  opened: Opened;
  settled: Settled;
  answered: Settled;
};

export const followed = (one: Walk = walk): Followed => {
  const opened = open(one.paper);
  if (opened === null) {
    throw new Error(`${one.paper.id} has no reading`);
  }
  const settled = settle(opened, {}, one.records);
  return {
    ...one,
    opened,
    settled,
    answered: settle(
      opened,
      Object.fromEntries(
        settled.open.map(({ path }) => [path, { from: "nobody" as const }]),
      ),
      one.records,
    ),
  };
};
