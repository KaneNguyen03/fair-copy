import drawnPapers from "./drawn.json" with { type: "json" };
import type { Drawn, Placed } from "./papers.ts";
import placedPapers from "./placed.json" with { type: "json" };

export const drawn = drawnPapers as unknown as Drawn;
export const placedBy: ReadonlyMap<string, Placed> = new Map(
  (placedPapers as unknown as Placed[]).map((one) => [one.id, one]),
);

export const smallPicture = (placed: Placed | undefined) => ({
  src: `papers/${placed?.small ?? ""}`,
  width: placed?.pages[0]?.width,
  height: placed?.pages[0]?.height,
});
