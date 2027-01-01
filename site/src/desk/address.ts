import type { Standing } from "./clerk.ts";

export const standings: readonly Standing[] = [
  "on hold",
  "needs review",
  "matches",
  "settled",
];

export type Address =
  | { screen: "queue"; only: Standing | null }
  | { screen: "paper"; id: string; path: string | null; isPageOpen: boolean }
  | { screen: "unknown" };

const spoken = (standing: Standing): string => standing.replaceAll(" ", "-");
const openPage = "page";

export const queueAt = (only: Standing | null = null): string =>
  only === null ? "#/" : `#/queue/${spoken(only)}`;

export const paperAt = (
  id: string,
  path: string | null = null,
  isPageOpen = false,
): string =>
  ["#/paper", id, ...(path === null ? [] : [path])]
    .concat(isPageOpen ? [openPage] : [])
    .join("/");

const path = /^(?:(?:column\.)?[a-zA-Z]+|lineItems\.\d{1,3}(?:\.[a-zA-Z]+)?)$/u;

export const addressIn = (hash: string, ids: readonly string[]): Address => {
  const [screen, name, ...rest] = hash
    .replace(/^#?\/?/u, "")
    .split("/")
    .filter((part) => part !== "");
  if (screen === undefined) {
    return { screen: "queue", only: null };
  }
  const only = standings.find((standing) => spoken(standing) === name);
  if (screen === "queue" && only !== undefined && rest.length === 0) {
    return { screen: "queue", only };
  }
  const isPageOpen = rest.at(-1) === openPage;
  const [field = null, ...more] = isPageOpen ? rest.slice(0, -1) : rest;
  return screen === "paper" &&
    name !== undefined &&
    ids.includes(name) &&
    more.length === 0 &&
    (field === null || path.test(field))
    ? { screen: "paper", id: name, path: field, isPageOpen }
    : { screen: "unknown" };
};
