export type Counts = { right: number; of: number };
export type Share = Counts & {
  share: number;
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
export type Additions = { faults: number; values: number; printed: number };

export type Source = {
  papers: number;
  read: Share;
  passes: Share;
  faults: Share;
  line: Line;
  onCalibration: Share;
  whole: Figure;
  withoutAPerson: WithoutShare;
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
    toAPerson: number;
    questions: number;
    calibration: number;
    fitted: number;
    withAnInstruction: number;
    heldOut: number;
  };
  aim: number;
  headline: { ours: "nearly always right"; others: "wrong more often" };
  overAll: Share;
  sources: Record<SourceName, Source>;
  additions: { test: Additions | null; calibration: Additions | null };
  passingAlone: Record<"a" | "b", number>;
  withoutReading: Record<"a" | "b", number>;
  records: {
    papers: number;
    suppliers: number;
    bank: ByReader;
    copy: ByReader;
    wronglyReleased: ByReader;
    wronglyHeld: ByReader;
    withoutAQuestion: ByReader;
    right: ByReader;
    afterAnswers: Share;
  };
  opened: Record<Exclude<SourceName, "vietnamese">, Opened>;
  fields: {
    field: string;
    in: Record<Exclude<SourceName, "vietnamese">, Figure>;
  }[];
  damage: Record<
    (typeof damageLevels)[number],
    { papers: number; read: Share; passes: Share; faults: Share }
  >;
};
