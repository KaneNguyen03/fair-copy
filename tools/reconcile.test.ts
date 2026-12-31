import {
  accountWithBank,
  type Decision,
  type Given,
  type Paper,
  paperOf,
  type Reason,
  reconcile,
  type Records,
} from "@fair-copy/core/reconcile";
import { normaliseIdentifier, normaliseName } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import { generator } from "../evals/src/intervals.ts";
import {
  gateFrom,
  gateLines,
  reasonNames,
  type Tally,
} from "../evals/src/reconciliation.ts";
import {
  type Account,
  decide,
  type Invoice,
  type Unreadable,
} from "../evals/src/second-decider.ts";
import {
  asItStands,
  casesOf,
  filesBehind,
  gate,
  holdsADoubt,
  moved,
  recordsOf,
  refusal,
  report,
  type Report,
  roundsOf,
  type Split,
  table,
} from "./reconcile.ts";
import { doubt, entries } from "./score.ts";

type Files = {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: "utf8") => string;
};
const filesWithoutNodeTypes = "node:fs";
const { existsSync, readFileSync }: Files = await import(filesWithoutNodeTypes);
const text = (path: string): string => readFileSync(path, "utf8");
const json = <T>(path: string): T => JSON.parse(text(path)) as T;
const resultOf = (split: string, kind: string): string =>
  `evals/results/reconcile-${split}.${kind}`;
const judged = ["calibration", "test"] as const;

const plain = (read: ReturnType<typeof normaliseName>): string =>
  read.kind === "ok" ? read.value : "";

type Facts = {
  supplier: string;
  taxId: string;
  bankAccount: string | null;
  number: string;
  issueDate: string;
  total: number;
  currency: string;
  poNumber: string | null;
  lines: [number, number][];
};

type Certain = {
  [Name in keyof Omit<Invoice, "quantities">]: Exclude<
    Invoice[Name],
    Unreadable
  >;
} & { quantities: number[] };

const invoiceOf = (facts: Facts): Certain => ({
  supplierTaxId: facts.taxId,
  supplierName: plain(normaliseName(facts.supplier)),
  bankAccount:
    facts.bankAccount === null
      ? null
      : { scheme: "iban", number: facts.bankAccount },
  number: plain(normaliseIdentifier(facts.number)),
  issueDate: facts.issueDate,
  total: { minor: facts.total, currency: facts.currency },
  poNumber:
    facts.poNumber === null ? null : plain(normaliseIdentifier(facts.poNumber)),
  quantities: facts.lines.map(([quantity]) => quantity),
});

const copied = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const isUnreadable = (value: unknown): value is Unreadable =>
  typeof value === "object" && value !== null && "unreadable" in value;

const given = <T>(value: T | Unreadable | null): Given<T> =>
  value === null
    ? { state: "nothing" }
    : isUnreadable(value)
      ? { state: "question", a: null, b: null }
      : { state: "accepted", value };

const accountOn = (account: Account): string =>
  accountWithBank({
    country: null,
    bankCode: null,
    bankName: null,
    ...account,
  });

const paperOn = ({ quantities, bankAccount, ...values }: Invoice): Paper =>
  ({
    ...Object.fromEntries(
      Object.entries(values).map(([name, value]) => [name, given(value)]),
    ),
    bankAccount: given(
      bankAccount === null || isUnreadable(bankAccount)
        ? bankAccount
        : accountOn(bankAccount),
    ),
    quantities: quantities.map((one) => given(one)),
  }) as Paper;

const rounds = ["dev", ...roundsOf.calibration];
const all = rounds.flatMap((round) => {
  const records = recordsOf(round);
  return casesOf(round).map((of) => ({
    round,
    of,
    records,
    invoice: invoiceOf(of.facts as unknown as Facts),
  }));
});

const decisionsBy = {
  hold: "on hold",
  look: "needs review",
  note: "auto-accepted",
} as const;

const worstOf = (reasons: readonly Reason[]): Decision =>
  decisionsBy[
    (["hold", "look"] as const).find((level) =>
      reasons.some((one) => one.level === level),
    ) ?? "note"
  ];

const mine = (
  invoice: Invoice,
  records: Records,
  counts: (rule: string) => boolean = () => true,
) => {
  const found = reconcile(paperOn(invoice), records);
  const reasons = found.reasons.filter(({ rule }) => counts(rule));
  return {
    decision:
      reasons.length === found.reasons.length
        ? found.decision
        : worstOf(reasons),
    isItsWorstReason: found.decision === worstOf(found.reasons),
    reasons: reasonNames(reasons),
    closed: reasons.some(
      ({ rule, record }) => rule === "purchase order" && record === "closed",
    ),
  };
};

const oneAccount = "GB11EXMP00000100000001";
const decisionWithAnAccount = (
  invoice: Invoice,
  { suppliers, ...records }: Records,
) =>
  decide(
    { ...invoice, bankAccount: { scheme: "iban", number: oneAccount } },
    {
      ...records,
      suppliers: suppliers.map((one) => ({ ...one, bankAccount: oneAccount })),
    },
  ).decision;

type Answer = { decision: string; reasons: string[] };
const missingFrom = (one: Answer, other: Answer): string[] =>
  one.reasons.filter((name) => !other.reasons.includes(name));
const isAlike = (one: Answer, other: Answer): boolean =>
  one.decision === other.decision &&
  missingFrom(one, other).length + missingFrom(other, one).length === 0;

const differ = (invoice: Invoice, records: Records): string | null => {
  const second = decide(invoice, records);
  const unprinted = invoice.bankAccount === null;
  const counts = (rule: string): boolean =>
    !unprinted || rule !== "bank account";
  const one = mine(invoice, records, counts);
  const other: Answer = {
    decision: unprinted
      ? decisionWithAnAccount(invoice, records)
      : second.decision,
    reasons: second.reasons.filter(counts),
  };
  const [also, too] = [missingFrom(one, other), missingFrom(other, one)];
  const closed =
    one.closed &&
    too.length === 0 &&
    one.decision === other.decision &&
    also.every((name) => ["amount", "line items"].includes(name));
  const kinds = [
    unprinted &&
    !second.reasons.every(counts) &&
    !isAlike(mine(invoice, records), second)
      ? "the paper prints no account"
      : null,
    isAlike(one, other)
      ? null
      : closed
        ? "amount and lines against a closed order"
        : `${one.decision}, ${other.decision}, [${also.join()}], [${too.join()}]`,
    one.isItsWorstReason ? null : "the engine's word is not its worst reason's",
  ].filter((kind) => kind !== null);
  return kinds.length === 0 ? null : kinds.join("; ");
};

const counted = (found: readonly (string | null)[]): Record<string, number> => {
  const counts: Record<string, number> = {};
  for (const one of found) {
    counts[one ?? "alike"] = (counts[one ?? "alike"] ?? 0) + 1;
  }
  return counts;
};

describe("on true values", { timeout: 300_000 }, () => {
  it("the engine gives every decision and reason of dev and the rounds", () => {
    expect(all).toHaveLength(70 + 4 * 129);
    for (const { round, of, invoice, records } of all) {
      const { decision, reasons } = mine(invoice, records);
      expect({ decision, reasons }, `${round} ${of.id}`).toEqual({
        decision: of.decision,
        reasons: of.reasons,
      });
    }
  });

  it("the keys hold the facts the records were dealt from", () => {
    const truths = new Map(entries().map(({ id, truth }) => [id, truth]));
    for (const { of, invoice } of all.filter(({ round }) => round !== "dev")) {
      const truth = truths.get(of.id);
      expect(truth && paperOf(truth), of.id).toEqual(paperOn(invoice));
    }
  });

  it("the second decider reads two rules otherwise, and no other", () => {
    expect(
      counted(all.map(({ invoice, records }) => differ(invoice, records))),
    ).toEqual({
      alike: 438,
      "the paper prints no account": 144,
      "amount and lines against a closed order": 4,
    });
  });
});

describe("papers and records changed at random", { timeout: 300_000 }, () => {
  const random = generator(16);
  const at = (length: number): number => Math.floor(random() * length);
  const pick = <T>(from: readonly T[]): T => from[at(from.length)] as T;
  const otherDigit = (text: string): string => {
    const places = [...text].flatMap((one, place) =>
      /\d/u.test(one) ? [place] : [],
    );
    const place = pick(places);
    const digit = (Number(text[place]) + 1 + at(9)) % 10;
    return text.slice(0, place) + String(digit) + text.slice(place + 1);
  };
  const shifted = (day: string, days: number): string =>
    new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10);
  const named = (invoice: Certain, { orders }: Records) =>
    orders.find(
      ({ number }) =>
        number !== null &&
        plain(normaliseIdentifier(number)) === invoice.poNumber,
    ) ?? pick(orders);

  const dashed = (text: string): string => {
    const place = at(text.length + 1);
    return text.slice(0, place) + pick(["–", "—", "−"]) + text.slice(place);
  };

  type Change = (invoice: Certain, records: Records) => void;
  const changes: Change[] = [
    (invoice) => {
      invoice.bankAccount = invoice.bankAccount && {
        ...invoice.bankAccount,
        number: otherDigit(invoice.bankAccount.number),
      };
    },
    (invoice) => {
      invoice.bankAccount = null;
    },
    (_, { suppliers }) => {
      pick(suppliers).bankAccount = null;
    },
    (invoice, { suppliers }) => {
      invoice.bankAccount = {
        scheme: "domestic",
        number: pick(["55779911", "0855779911"]),
        bankCode: pick([null, null, "200000", "040075"]),
        bankName: pick([null, "ngân hàng vietcombank", "mb", "mb 08", "vp"]),
      };
      for (const one of suppliers) {
        one.bankAccount = pick([
          "200000 55779911",
          "Ngân hàng  Vietcombank 55779911",
          "55779911",
          "20000055779911",
          "MB 0855779911",
          "MB 08 55779911",
          "MB0855779911",
          "MB 0855 779911",
        ]);
      }
    },
    (invoice, { invoices }) => {
      invoice.number = dashed(invoice.number);
      const one = pick(invoices);
      one.number = dashed(pick([one.number, invoice.number]));
    },
    (invoice, records) => {
      const order = named(invoice, records);
      order.number = order.number && dashed(order.number);
      invoice.poNumber = invoice.poNumber && dashed(invoice.poNumber);
    },
    (invoice) => {
      invoice.supplierTaxId =
        invoice.supplierTaxId && otherDigit(invoice.supplierTaxId);
    },
    (invoice) => {
      invoice.supplierTaxId = null;
    },
    (invoice) => {
      const name = invoice.supplierName ?? "";
      const place = at(name.length);
      invoice.supplierName = plain(
        normaliseName(
          name.slice(0, place) + pick(["", "x", "xy"]) + name.slice(place + 1),
        ),
      );
    },
    (_, { suppliers }) => {
      const one = pick(suppliers);
      const name = pick([one.name, `${one.name}s`]);
      suppliers.push({ ...one, id: 900, taxId: null, name });
    },
    (invoice, { suppliers, invoices }) => {
      invoices.push({
        id: 900,
        supplier: pick(suppliers).id,
        number: pick([invoice.number, "Z1"]),
        issued: shifted(invoice.issueDate, at(19) - 9),
        currency: invoice.total.currency,
        total: invoice.total.minor + pick([0, 0, 1]),
      });
    },
    ({ total }) => {
      const by = pick([-10001, -10000, -101, -100, -1, 1, 100, 101, 10000]);
      total.minor = Math.max(1, total.minor + by);
    },
    ({ total }) => {
      total.currency = pick(["USD", "EUR", "VND", "GBP"]);
    },
    (invoice) => {
      invoice.poNumber = null;
    },
    (invoice, { orders }) => {
      const { number } = pick(orders);
      invoice.poNumber =
        number === null ? "PO0" : plain(normaliseIdentifier(number));
    },
    (invoice, records) => {
      const status = pick(["open", "closed"] as const);
      records.orders.push({ ...named(invoice, records), id: 901, status });
    },
    (_, { orders }) => {
      pick(orders).status = "closed";
    },
    ({ quantities }) => {
      quantities.pop();
    },
    ({ quantities }) => {
      quantities.push(1000);
    },
    ({ quantities }) => {
      const place = at(quantities.length);
      quantities[place] = (quantities[place] ?? 0) + pick([-1000, 1000]);
    },
    (invoice, records) => {
      pick(named(invoice, records).lines).received += pick([-1000, 1000]);
    },
    (invoice, records) => {
      pick(named(invoice, records).lines).ordered += pick([-1000, 1000]);
    },
  ];

  const unreadable: Unreadable = { unreadable: true };
  const partlyUnread = ({ quantities, ...values }: Certain): Invoice => {
    const names = Object.keys(values) as (keyof typeof values)[];
    const lost = new Set(
      Array.from({ length: at(3) }, () => pick([...names, "quantities"])),
    );
    const place = lost.has("quantities") ? at(quantities.length) : null;
    return {
      ...values,
      ...Object.fromEntries(
        names.filter((one) => lost.has(one)).map((one) => [one, unreadable]),
      ),
      quantities: quantities.map((one, line) =>
        line === place ? unreadable : one,
      ),
    };
  };

  it("leave the two deciders apart on the same two rules alone", () => {
    const found = Array.from({ length: 20_000 }, () => {
      const one = pick(all);
      const invoice = copied(one.invoice);
      const records = copied(one.records);
      for (let count = at(3); count >= 0; count -= 1) {
        pick(changes)(invoice, records);
      }
      return differ(
        pick([true, false]) ? invoice : partlyUnread(invoice),
        records,
      );
    });
    const kinds = counted(found);
    expect(kinds["alike"]).toBeGreaterThan(12_500);
    expect(Object.keys(kinds).sort()).toEqual([
      "alike",
      "amount and lines against a closed order",
      "the paper prints no account",
      "the paper prints no account; amount and lines against a closed order",
    ]);
  });
});

describe("a paper with a doubtful value among those the rules need", () => {
  it("is one whose only doubtful value is a quantity too", () => {
    expect(holdsADoubt(["row-2-quantity"])).toBe(true);
    expect(holdsADoubt(["bankAccount"])).toBe(true);
    expect(holdsADoubt(["row-2-unitPrice", "buyerName"])).toBe(false);
  });

  it("is found by the names that the list of doubtful values uses", () => {
    const quantities = [...(doubt().get("generated-000768") ?? [])].filter(
      (name) => name.endsWith("quantity"),
    );
    expect(quantities).toHaveLength(3);
    expect(holdsADoubt(quantities)).toBe(true);
  });
});

describe.each(judged)("the decisions on %s", { timeout: 300_000 }, (split) => {
  const found = report(split);
  const [atOnce, answers] = [
    found.atOnce["the merge"]?.["all"] as Tally,
    found.answers["answers rightly"]?.["all"] as Tally,
  ];

  it("are the committed ones, and so are their tables", () => {
    expect(JSON.parse(JSON.stringify(found))).toEqual(
      json(resultOf(split, "json")),
    );
    expect(table(json<Report>(resultOf(split, "json")), gate())).toBe(
      text(resultOf(split, "md")),
    );
  });

  it("miss no gate that is not told with its figure", () => {
    const { reconciliation } = json<{
      reconciliation: { gate: string; figure: string }[];
    }>("evals/misses.json");
    const listed = split === "test" ? reconciliation : [];
    expect(
      gateLines(atOnce, answers, gate())
        .filter(({ missed }) => missed)
        .map((one) => ({ gate: one.gate, figure: one.figure })),
    ).toEqual(listed);
    const [, first = ""] = text("docs/reconcile.md").split("\n\n");
    const places = {
      "a line of the plan": text("docs/plan.md").split("\n"),
      "the first paragraph of the page": [first],
    };
    for (const one of listed) {
      for (const [place, lines] of Object.entries(places)) {
        expect(
          lines.some(
            (line) => line.includes(one.gate) && line.includes(one.figure),
          ),
          `${one.gate}, ${one.figure} in ${place}`,
        ).toBe(true);
      }
    }
  });

  it("set the gate by the rule, on calibration alone", () => {
    if (split === "calibration") {
      expect(gateFrom(atOnce)).toEqual(gate());
    }
  });
});

describe("the frozen record", () => {
  const kept = json<Record<string, string>>("evals/reconcile.frozen.json");

  it("holds the gate, the records, the readings and the keys as they are", () => {
    const now = asItStands();
    const held = Object.keys(kept).filter((path) => !path.endsWith(".ts"));
    for (const path of [
      "db/seed.sql",
      "core/package.json",
      "evals/reconcile.gate.json",
      "evals/keys/cord-test.json",
      "evals/keys/fatura-test.json",
    ]) {
      expect(held).toContain(path);
    }
    for (const path of held) {
      expect(now[path], path).toBe(kept[path]);
    }
  });

  it("follows every file the command loads", () => {
    const files = filesBehind("tools/reconcile.ts");
    for (const path of [
      "core/src/reconcile.ts",
      "core/src/calibrator.json",
      "core/src/merge.ts",
      "evals/src/reconciliation.ts",
      "tools/merge.ts",
    ]) {
      expect(files).toContain(path);
    }
    expect(files.filter((path) => !existsSync(path))).toEqual([]);
  });

  it("names what has moved, what is new and what is gone", () => {
    const now = asItStands();
    const { "db/seed.sql": seed, ...without } = now;
    expect(moved(now)).toEqual([]);
    expect(moved({ ...now, "db/seed.sql": "0" })).toEqual(["db/seed.sql"]);
    expect(moved(without)).toEqual(["db/seed.sql"]);
    expect(moved({ ...now, gone: seed ?? "" })).toEqual(["gone"]);
  });

  it("lets test be decided once, and only as frozen", () => {
    const asked = (split: Split, isDecided: boolean, changed: string[]) =>
      refusal(split, isDecided, changed);
    expect(asked("test", false, [])).toBeNull();
    expect(asked("test", true, [])).toContain("decided once");
    expect(asked("test", false, ["core/src/reconcile.ts"])).toContain(
      "not the frozen one: core/src/reconcile.ts",
    );
    expect(asked("calibration", true, ["core/src/reconcile.ts"])).toBeNull();
  });
});
