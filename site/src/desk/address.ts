export type Address =
  | { screen: "queue" }
  | { screen: "papers" }
  | { screen: "how" }
  | { screen: "scorecard" }
  | { screen: "paper"; id: string; path: string | null; isPageOpen: boolean }
  | { screen: "unknown" };

const openPage = "page";

export const queueAt = "#/";
export const papersAt = "#/papers";
export const howAt = "#/how";
export const scorecardAt = "#/scorecard";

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
    return { screen: "queue" };
  }
  if (
    (screen === "scorecard" || screen === "papers" || screen === "how") &&
    name === undefined
  ) {
    return { screen };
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
