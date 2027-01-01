import type { Place } from "./papers.ts";

export type Region = {
  page: number;
  left: number;
  top: number;
  width: number;
  height: number;
};

export const around = (places: readonly Place[]): Region | null => {
  const page = places[0]?.[0];
  if (page === undefined) {
    return null;
  }
  const corners = places
    .filter(([on]) => on === page)
    .flatMap(([, ...rest]) => rest);
  const [across, down] = [0, 1].map((side) =>
    corners.filter((_, at) => at % 2 === side),
  ) as [number[], number[]];
  const [left, top] = [Math.min(...across), Math.min(...down)];
  return {
    page,
    left,
    top,
    width: Math.max(...across) - left,
    height: Math.max(...down) - top,
  };
};

const leastWidth = 0.36;
const linesAround = 1.5;

const within = (start: number, size: number): number =>
  Math.min(Math.max(0, start), 1 - size);

export const withPrintAround = (region: Region, isWhole = false): Region => {
  const line = Math.min(region.height, 0.022);
  const width = isWhole
    ? 1
    : Math.min(1, Math.max(leastWidth, region.width + 0.08));
  const height = Math.min(1, region.height + 2 * linesAround * line);
  return {
    page: region.page,
    left: within(region.left + region.width / 2 - width / 2, width),
    top: within(region.top - linesAround * line, height),
    width,
    height,
  };
};
