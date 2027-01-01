import { nameIn, rowIn } from "./fields.ts";
import type { Opened } from "./clerk.ts";
import type { Place, Placed, Strip } from "./papers.ts";

export type Shown =
  | { kind: "place"; places: Place[] }
  | { kind: "table"; strips: Strip[] }
  | { kind: "page" };

const placesOf = ({ pathIn }: Opened, placed: Placed, path: string): Place[] =>
  placed.values[pathIn(path).a ?? ""] ?? [];

const rowHasAPlace = (opened: Opened, placed: Placed, row: number): boolean =>
  opened.merged.places.some(
    ({ path }) =>
      rowIn(path) === row &&
      nameIn(path) !== path &&
      placesOf(opened, placed, path).length > 0,
  );

export const tableOf = (opened: Opened, placed: Placed): Strip[] => {
  const rows = opened.merged.places.flatMap(({ path }) => rowIn(path) ?? []);
  const ends = [Math.min(...rows), Math.max(...rows)];
  return rows.length > 0 &&
    ends.every((row) => rowHasAPlace(opened, placed, row))
    ? placed.table
    : [];
};

export const shownFor = (
  opened: Opened,
  placed: Placed,
  path: string,
): Shown => {
  const places = placesOf(opened, placed, path);
  if (places.length > 0) {
    return { kind: "place", places };
  }
  const strips = rowIn(path) === null ? [] : tableOf(opened, placed);
  return strips.length > 0 ? { kind: "table", strips } : { kind: "page" };
};
