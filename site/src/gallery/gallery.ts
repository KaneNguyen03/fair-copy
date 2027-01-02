import type { DeskPaper } from "../desk/papers.ts";

export type WrongPaper = Pick<
  DeskPaper,
  "id" | "source" | "kind" | "language" | "damage"
> & {
  path: string;
  inA: string;
  line: number | null;
  printed: string | null;
  a: string;
  b: string;
  twice: { label: string; amount: string } | null;
};

export type Gallery = {
  papers: WrongPaper[];
  of: {
    papers: number;
    passed: number;
    untold: number;
    withoutALabel: number;
    unsure: number;
    unsureAndOther: number;
  };
  numbered: { papers: number; passed: number; byOneReader: number };
  questions: { papers: number; half: number };
  receipts: {
    papers: number;
    wrong: number;
    passed: number;
    faults: number;
    printedAsAdditions: number;
  };
};

export type Picture = { picture: string; width: number; height: number };
export type Box = [left: number, top: number, width: number, height: number];

export type Cut = {
  id: string;
  page: Picture;
  cut: Picture;
  box: Box;
  centre: [across: number, down: number];
};

export type Damaged = {
  kind: string;
  level: string;
  small: Picture;
  large: Picture;
  isWhole: boolean;
  surely: number;
  isRead: boolean;
};
export type Damage = {
  id: string;
  values: number;
  clean: { small: Picture; large: Picture };
  pages: Damaged[];
};
