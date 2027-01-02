import drawnPapers from "./drawn.json" with { type: "json" };
import type { Drawn, Placed } from "./papers.ts";
import placedPapers from "./placed.json" with { type: "json" };

export const drawn = drawnPapers as unknown as Drawn;
export const placedBy: ReadonlyMap<string, Placed> = new Map(
  (placedPapers as unknown as Placed[]).map((one) => [one.id, one]),
);

export const smallPicture = (placed: Placed | undefined) => {
  const { width, height } = placed?.pages[0] ?? {};
  return {
    src: `papers/${placed?.small ?? ""}`,
    width,
    height,
    style: { aspectRatio: `${String(width)} / ${String(height)}` },
  };
};
