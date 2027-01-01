import type { Figures } from "./figures.ts";
import kept from "./figures.json" with { type: "json" };

export const figures = kept as unknown as Figures;
