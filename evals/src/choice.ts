import {
  type Calibrator,
  confidencesOf,
  type Document,
  type Evidence,
  evidenceOf,
  type Figures,
  type Flag,
  merge,
  passes,
  signs,
  type Situation,
  type Table,
  tableKey,
  type Trust,
  type ValueKind,
} from "@fair-copy/core";
import { straight } from "./bends.ts";
import { type Reading, scoreDocument } from "./document.ts";
import {
  draws,
  generator,
  hashed,
  interval,
  percentiles,
  seed,
  type Unit,
} from "./intervals.ts";
import { earned, fewest, fitted, type Sample } from "./logistic.ts";
import type { KeyEntry } from "./score.ts";

export const sure = 0.98;
export const aim = 0.02;

export type Reader = { document: Document | null; figures: Figures };
export type Paper = {
  entry: KeyEntry;
  a: Reader;
  b: Reader;
  doubtful: ReadonlySet<string>;
  group: string;
};
export type Candidate = { merge: "M1" | "M2"; trust: Trust };

export const candidates: readonly Candidate[] = [
  { merge: "M1", trust: "agreement" },
  { merge: "M1", trust: "three lines" },
  { merge: "M1", trust: "fit" },
  { merge: "M2", trust: "agreement" },
  { merge: "M2", trust: "three lines" },
  { merge: "M2", trust: "fit" },
];

export const nameOf = ({ merge: way, trust }: Candidate): string =>
  `${way}, ${trust}`;

export type Judge = (paper: Paper, table: Table) => Seen;
export type Seen = {
  document: Document | null;
  evidence: Evidence[];
  flags: Flag[];
  verdicts: ReadonlyMap<string, string>;
  printed: number;
};

const printedVerdicts = new Set(["right", "wrong", "missing"]);

export const judging = (flagsOf: (document: Document) => Flag[]): Judge => {
  const kept = new Map<string, Seen>();
  return (paper, table) => {
    const key = `${paper.entry.id} ${JSON.stringify(Object.entries(table).sort())}`;
    const before = kept.get(key);
    if (before !== undefined) {
      return before;
    }
    const merged = merge(paper.a.document, paper.b.document, table);
    const flags = merged === null ? [] : flagsOf(merged.document);
    const reading: Reading = {
      document: merged?.document ?? null,
      confidence: {},
      flagged: [],
    };
    const { values, stray } = scoreDocument(
      paper.entry.truth,
      reading,
      paper.doubtful,
      sure,
      straight,
    );
    const seen: Seen = {
      document: merged?.document ?? null,
      evidence:
        merged === null
          ? []
          : evidenceOf(merged, flags, paper.a.figures, paper.b.figures),
      flags,
      verdicts: new Map([
        ...values.map(({ path, verdict }) => [path, verdict] as const),
        ...stray.map(({ path }) => [path, "stray"] as const),
      ]),
      printed: values.filter(({ verdict }) => printedVerdicts.has(verdict))
        .length,
    };
    kept.set(key, seen);
    return seen;
  };
};

const faulty = new Set(["wrong", "invented", "stray"]);

export type Known = Sample & { evidence: Evidence };

export const knownIn = ({ evidence, verdicts }: Seen): Known[] =>
  evidence.flatMap((one) => {
    const verdict = verdicts.get(one.path) ?? "";
    return one.taken !== "ask" && (verdict === "right" || faulty.has(verdict))
      ? [{ evidence: one, signs: one.signs, right: verdict === "right" }]
      : [];
  });

const kinds: ValueKind[] = [
  "sum",
  "line figure",
  "text",
  "code",
  "date",
  "rate",
];
const situations: Situation[] = ["differ", "only A", "only B"];
const allFromB: Table = Object.fromEntries(
  kinds.map((kind) => [tableKey(kind, "differ"), "B"]),
);

export type Cell = {
  cell: string;
  cases: number;
  rightA: number;
  rightB: number;
};

export const casesOf = (papers: readonly Paper[], judge: Judge): Cell[] => {
  const cells = new Map<string, Cell>(
    kinds.flatMap((kind) =>
      situations.map((situation) => {
        const cell = tableKey(kind, situation);
        return [cell, { cell, cases: 0, rightA: 0, rightB: 0 }] as const;
      }),
    ),
  );
  for (const paper of papers) {
    const usual = knownIn(judge(paper, {}));
    const other = new Map(
      knownIn(judge(paper, allFromB)).map((one) => [one.evidence.path, one]),
    );
    for (const { evidence, right } of usual) {
      const cell = cells.get(tableKey(evidence.kind, evidence.situation));
      if (cell === undefined) {
        continue;
      }
      const fromB = other.get(evidence.path)?.right ?? false;
      cell.cases += 1;
      cell.rightA += evidence.situation !== "only B" && right ? 1 : 0;
      cell.rightB +=
        (evidence.situation === "only B" && right) ||
        (evidence.situation === "differ" && fromB)
          ? 1
          : 0;
    }
  }
  return [...cells.values()];
};

export const tableFrom = (cells: readonly Cell[]): Table =>
  Object.fromEntries(
    cells.flatMap(({ cell, cases, rightA, rightB }) =>
      cases < fewest
        ? []
        : [
            [
              cell,
              Math.max(rightA, rightB) < cases / 2
                ? "ask"
                : rightB > rightA
                  ? "B"
                  : "A",
            ],
          ],
    ),
  );

export type Made = { table: Table; calibrator: Calibrator };

const smoothed = (samples: readonly Sample[]): number =>
  (samples.filter(({ right }) => right).length + 1) / (samples.length + 2);

export const calibrated = (
  known: readonly Known[],
  trust: Trust,
): Calibrator => ({
  trust,
  passing: smoothed(known.filter(({ evidence }) => passes(trust, evidence))),
  others: smoothed(known.filter(({ evidence }) => !passes(trust, evidence))),
  weights: trust === "fit" ? fitted(known, signs) : { base: 0 },
});

export const madeFrom = (
  papers: readonly Paper[],
  { merge: way, trust }: Candidate,
  judge: Judge,
): Made => {
  const table = way === "M2" ? tableFrom(casesOf(papers, judge)) : {};
  return {
    table,
    calibrator: calibrated(
      papers.flatMap((paper) => knownIn(judge(paper, table))),
      trust,
    ),
  };
};

export type Weighed = Known & { confidence: number };

export const weighedIn = (
  paper: Paper,
  { table, calibrator }: Made,
  judge: Judge,
): Weighed[] => {
  const seen = judge(paper, table);
  const confidence = confidencesOf(calibrator, seen.evidence);
  return knownIn(seen).map((one) => ({
    ...one,
    confidence: confidence[one.evidence.path] ?? 0,
  }));
};

export type Counts = {
  id: string;
  source: string;
  group: string;
  printed: number;
  right: number;
  faults: number;
};

export const countsOf = (
  paper: Paper,
  made: Made,
  judge: Judge,
  threshold = sure,
): Counts => {
  const accepted = weighedIn(paper, made, judge).filter(
    ({ confidence }) => confidence >= threshold,
  );
  return {
    id: paper.entry.id,
    source: paper.entry.source,
    group: paper.group,
    printed: judge(paper, made.table).printed,
    right: accepted.filter(({ right }) => right).length,
    faults: accepted.filter(({ right }) => !right).length,
  };
};

export const inFolds = (
  papers: readonly Paper[],
  candidate: Candidate,
  judge: Judge,
): Map<string, Made> =>
  new Map(
    [...new Set(papers.map(({ group }) => group))].map((group) => [
      group,
      madeFrom(
        papers.filter((paper) => paper.group !== group),
        candidate,
        judge,
      ),
    ]),
  );

const total = (counts: readonly Counts[], of: (one: Counts) => number) =>
  counts.reduce((sum, one) => sum + of(one), 0);

export type Tally = {
  papers: number;
  printed: number;
  right: number;
  faults: number;
  acceptedRight: number;
  faultAmongAccepted: number | null;
  upper: number | null;
  upperByGroup: number | null;
  silent: number;
};

const rounded = (value: number): number => Math.round(value * 100000) / 100000;

const acceptedUnits = (counts: readonly Counts[]): Unit[] =>
  counts.flatMap(({ right, faults }) =>
    right + faults > 0 ? [{ right: faults, of: right + faults }] : [],
  );

export const tallied = (counts: readonly Counts[], name: string): Tally => {
  const [printed, right, faults] = [
    total(counts, (one) => one.printed),
    total(counts, (one) => one.right),
    total(counts, (one) => one.faults),
  ];
  const byGroup = [...new Set(counts.map(({ group }) => group))].map(
    (group) => {
      const members = counts.filter((one) => one.group === group);
      return {
        ...(members[0] as Counts),
        right: total(members, (one) => one.right),
        faults: total(members, (one) => one.faults),
      };
    },
  );
  const upper = (units: Unit[], drawn: string): number | null =>
    units.length === 0
      ? null
      : rounded(interval(units, `choice/${name}/${drawn}`, straight).upper);
  return {
    papers: counts.length,
    printed,
    right,
    faults,
    acceptedRight: rounded(right / printed),
    faultAmongAccepted:
      right + faults === 0 ? null : rounded(faults / (right + faults)),
    upper: upper(acceptedUnits(counts), "papers"),
    upperByGroup: upper(acceptedUnits(byGroup), "groups"),
    silent: rounded(faults / printed),
  };
};

export type Lead = { lead: number; lower: number; upper: number };

export const leadOf = (
  counts: readonly Counts[],
  before: readonly Counts[],
  name: string,
): Lead => {
  const random = generator(hashed(`${seed}/choice/${name}/lead`));
  const share = (of: readonly number[]): number => {
    const printed = of.reduce((sum, at) => sum + (counts[at]?.printed ?? 0), 0);
    return (
      of.reduce(
        (sum, at) => sum + (counts[at]?.right ?? 0) - (before[at]?.right ?? 0),
        0,
      ) / printed
    );
  };
  const every = counts.map((_, at) => at);
  const [lower, upper] = percentiles(
    Array.from({ length: draws }, () =>
      share(every.map(() => Math.floor(random() * counts.length))),
    ),
  );
  return {
    lead: rounded(share(every)),
    lower: rounded(lower),
    upper: rounded(upper),
  };
};

export type Tried = {
  candidate: string;
  all: Tally;
  sources: Record<string, Tally>;
  allowed: boolean;
  why: string;
  lead: Lead | null;
};
export type Choice = {
  tried: Tried[];
  chosen: string;
  how: "allowed" | "the first at the aim" | "the aim is missed";
  missing: string[];
};

const within = (value: number | null): boolean =>
  value !== null && value <= aim;

export const chosenFrom = (
  papers: readonly Paper[],
  judge: Judge,
  among: readonly Candidate[] = candidates,
): Choice => {
  const sources = [...new Set(papers.map(({ entry }) => entry.source))];
  const found = among.map((candidate) => {
    const made = inFolds(papers, candidate, judge);
    const counts = papers.map((paper) =>
      countsOf(paper, made.get(paper.group) as Made, judge),
    );
    const name = nameOf(candidate);
    const all = tallied(counts, name);
    const bySource = Object.fromEntries(
      sources.map((source) => [
        source,
        tallied(
          counts.filter((one) => one.source === source),
          `${name}/${source}`,
        ),
      ]),
    );
    const over = Object.entries(bySource)
      .filter(([, tally]) => !within(tally.faultAmongAccepted))
      .map(([source]) => source);
    const why = !within(all.upper)
      ? "over all, the upper end is above the aim"
      : over.length > 0
        ? `above the aim on ${over.join(" and ")}`
        : "allowed";
    return {
      name,
      counts,
      all,
      bySource,
      over,
      allowed: why === "allowed",
      why,
    };
  });
  let best: (typeof found)[number] | null = null;
  const leads = new Map<string, Lead>();
  for (const one of found.filter(({ allowed }) => allowed)) {
    if (best === null) {
      best = one;
      continue;
    }
    const lead = leadOf(one.counts, best.counts, `${one.name}/${best.name}`);
    leads.set(one.name, lead);
    if (lead.lead > (lead.upper - lead.lower) / 2) {
      best = one;
    }
  }
  const accepted = (tally: Tally | undefined): number =>
    (tally?.right ?? 0) + (tally?.faults ?? 0);
  const half = accepted(found[0]?.all) / 2;
  const fallback = found.find(
    ({ all }) => within(all.faultAmongAccepted) && accepted(all) >= half,
  );
  const taken = best ?? fallback ?? found[1];
  return {
    tried: found.map(({ name, all, bySource, allowed, why }) => ({
      candidate: name,
      all,
      sources: bySource,
      allowed,
      why,
      lead: leads.get(name) ?? null,
    })),
    chosen: taken?.name ?? "",
    how:
      best !== null
        ? "allowed"
        : fallback !== undefined
          ? "the first at the aim"
          : "the aim is missed",
    missing: taken?.over ?? [],
  };
};

export type Shuffle = "within a paper" | "between papers";

export const shuffledJudge = (
  papers: readonly Paper[],
  judge: Judge,
  how: Shuffle,
): Judge => {
  const random = generator(hashed(`${seed}/choice/shuffled/${how}`));
  const places = papers.flatMap((paper) =>
    knownIn(judge(paper, {})).map(({ evidence, right }) => ({
      id: paper.entry.id,
      path: evidence.path,
      right,
    })),
  );
  const decks =
    how === "between papers"
      ? [places]
      : papers.map(({ entry }) => places.filter(({ id }) => id === entry.id));
  const verdicts = new Map<string, Map<string, string>>();
  for (const deck of decks) {
    const drawn = deck.map(({ right }) => right);
    for (let at = drawn.length - 1; at > 0; at -= 1) {
      const other = Math.floor(random() * (at + 1));
      [drawn[at], drawn[other]] = [drawn[other] ?? false, drawn[at] ?? false];
    }
    deck.forEach(({ id, path }, at) => {
      const own = verdicts.get(id) ?? new Map<string, string>();
      verdicts.set(id, own.set(path, drawn[at] === true ? "right" : "wrong"));
    });
  }
  return (paper) => ({
    ...judge(paper, {}),
    verdicts: verdicts.get(paper.entry.id) ?? new Map<string, string>(),
  });
};

export const groupsOf = (entries: readonly KeyEntry[]): Map<string, string> => {
  const parent = new Map<string, string>();
  const root = (name: string): string => {
    const above = parent.get(name) ?? name;
    return above === name ? name : root(above);
  };
  const own = entries.filter(({ source }) => source === "generated");
  for (const { supplier, buyer } of own) {
    parent.set(root(`supplier ${supplier}`), root(`buyer ${buyer}`));
  }
  const members = new Map<string, string[]>();
  for (const { id, supplier } of own) {
    const group = root(`supplier ${supplier}`);
    members.set(group, [...(members.get(group) ?? []), id]);
  }
  const named = [...members.values()]
    .sort((one, other) => other.length - one.length)
    .flatMap((ids, at) =>
      ids.map(
        (id) =>
          [id, `ours ${String(at + 1)}, ${String(ids.length)} papers`] as const,
      ),
    );
  return new Map([
    ...named,
    ...entries
      .filter(({ source }) => source !== "generated")
      .map(
        ({ id, source }) =>
          [
            id,
            source === "fatura"
              ? `FATURA layout ${id.split("-")[1] ?? ""}`
              : id,
          ] as const,
      ),
  ]);
};

export const withoutWeight = (known: readonly Known[]): string[] => {
  const kept = new Set(earned(known, signs));
  return signs.filter((sign) => !kept.has(sign));
};
