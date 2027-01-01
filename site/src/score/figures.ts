export type Counts = { right: number; of: number };
export type Share = Counts & {
  lower: number;
  upper: number;
  approximate: boolean;
};
export type WithoutShare = Counts & {
  why: "too few" | "one supplier" | "a count" | "no label" | "not printed";
};
export type Figure = Share | WithoutShare;

export const sourceNames = ["cord", "fatura", "ours", "vietnamese"] as const;
export type SourceName = (typeof sourceNames)[number];
export type Reader = "a" | "b" | "merge";
export type ByReader = Record<Reader, Figure>;
export type Line = "over" | "across" | "under" | "disputed";

export type Source = {
  papers: number;
  read: Share;
  passes: Share;
  untold: number;
  faults: Share;
  beyondTheKey: number;
  line: Line;
  onCalibration: Share;
  whole: Figure;
  withoutAQuestion: WithoutShare;
  readRight: ByReader;
  writtenIn: ByReader;
  readWhole: ByReader;
};

export const openedShares = [0.25, 0.5, 0.75, 1] as const;
export type Opened = {
  papers: number;
  faults: number;
  found: number[];
  at: Share[];
};
export const damageLevels = ["light", "medium", "heavy"] as const;

export type Figures = {
  papers: {
    read: number;
    sealed: number;
    withoutAQuestion: number;
    openForTheirTextsAlone: number;
    untold: number;
    untoldOnCalibration: number;
    questions: number;
    calibration: number;
    fitted: number;
    withAnInstruction: number;
    heldOut: number;
  };
  aim: number;
  headline: { ours: "nearly always right"; others: "errs more often" };
  overAll: Share;
  sources: Record<SourceName, Source>;
  printedAsAdditions: { test: number | null; calibration: number | null };
  withoutB: number;
  records: {
    papers: number;
    suppliers: number;
    bank: ByReader;
    copy: ByReader;
    wronglyReleased: ByReader;
    wronglyHeld: ByReader;
    withoutAQuestion: ByReader;
    released: ByReader;
    right: ByReader;
    rightForOtherReasons: Record<Reader, number>;
    rightAfterAnswers: Share;
    wronglyReleasedAfterAnswers: number;
  };
  opened: Record<Exclude<SourceName, "vietnamese">, Opened>;
  fields: {
    field: string;
    in: Record<Exclude<SourceName, "vietnamese">, Figure>;
  }[];
  damage: Record<
    (typeof damageLevels)[number],
    {
      papers: number;
      read: Share;
      passes: Share;
      faults: Share;
      unsure: number;
    }
  >;
};
