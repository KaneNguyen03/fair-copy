import type { Document } from "@fair-copy/core";
import walked from "../walk/walk.json" with { type: "json" };
import cutPapers from "./cuts.json" with { type: "json" };
import damaged from "./damage.json" with { type: "json" };
import type { Cut, Damage, Gallery } from "./gallery.ts";
import wrong from "./wrong.json" with { type: "json" };

export const gallery = wrong as unknown as Gallery;
export const cutBy: ReadonlyMap<string, Cut> = new Map(
  (cutPapers as unknown as Cut[]).map((one) => [one.id, one]),
);
export const damage = damaged as unknown as Damage;
export const truth = walked.truth as unknown as Document;
