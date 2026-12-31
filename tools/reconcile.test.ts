import {
  type Given,
  type Paper,
  paperOf,
  reconcile,
  type Records,
} from "@fair-copy/core/reconcile";
import { normaliseIdentifier, normaliseName } from "@fair-copy/core";
import { describe, expect, it } from "vitest";
import { generator } from "../evals/src/intervals.ts";
import { reasonNames } from "../evals/src/reconciliation.ts";
import { decide, type Invoice } from "../evals/src/second-decider.ts";
import { casesOf, recordsOf, roundsOf } from "./reconcile.ts";
import { entries } from "./score.ts";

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

const invoiceOf = (facts: Facts): Invoice => ({
  supplierTaxId: facts.taxId,
  supplierName: plain(normaliseName(facts.supplier)),
  bankAccount: facts.bankAccount,
  number: plain(normaliseIdentifier(facts.number)),
  issueDate: facts.issueDate,
  total: { minor: facts.total, currency: facts.currency },
  poNumber:
    facts.poNumber === null ? null : plain(normaliseIdentifier(facts.poNumber)),
  quantities: facts.lines.map(([quantity]) => quantity),
});

const copied = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const given = <T>(value: T | null): Given<T> =>
  value === null ? { state: "nothing" } : { state: "accepted", value };

const paperOn = ({ quantities, ...values }: Invoice): Paper =>
  ({
    ...Object.fromEntries(
      Object.entries(values).map(([name, value]) => [name, given(value)]),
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

const mine = (invoice: Invoice, records: Records) => {
  const { decision, reasons } = reconcile(paperOn(invoice), records);
  return {
    decision,
    reasons: reasonNames(reasons),
    closed: reasons.some(
      ({ rule, record }) => rule === "purchase order" && record === "closed",
    ),
  };
};

const differ = (invoice: Invoice, records: Records): string | null => {
  const [one, other] = [mine(invoice, records), decide(invoice, records)];
  const [also, too] = [
    one.reasons.filter((name) => !other.reasons.includes(name)),
    other.reasons.filter((name) => !one.reasons.includes(name)),
  ];
  if (one.decision === other.decision && also.length + too.length === 0) {
    return null;
  }
  if (invoice.bankAccount === null && other.reasons.includes("bank account")) {
    return "the paper prints no account";
  }
  return one.closed &&
    too.length === 0 &&
    one.decision === other.decision &&
    also.every((name) => ["amount", "line items"].includes(name))
    ? "amount and lines against a closed order"
    : `${one.decision}, ${other.decision}, [${also.join()}], [${too.join()}]`;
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
  const named = (invoice: Invoice, { orders }: Records) =>
    orders.find(
      ({ number }) =>
        number !== null &&
        plain(normaliseIdentifier(number)) === invoice.poNumber,
    ) ?? pick(orders);

  type Change = (invoice: Invoice, records: Records) => void;
  const changes: Change[] = [
    (invoice) => {
      invoice.bankAccount =
        invoice.bankAccount && otherDigit(invoice.bankAccount);
    },
    (invoice) => {
      invoice.bankAccount = null;
    },
    (_, { suppliers }) => {
      pick(suppliers).bankAccount = null;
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
      invoice.supplierName =
        name.slice(0, place) + pick(["", "x", "xy"]) + name.slice(place + 1);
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

  it("leave the two deciders apart on the same two rules alone", () => {
    const found = Array.from({ length: 4000 }, () => {
      const one = pick(all);
      const invoice = copied(one.invoice);
      const records = copied(one.records);
      for (let count = at(3); count >= 0; count -= 1) {
        pick(changes)(invoice, records);
      }
      return differ(invoice, records);
    });
    const kinds = counted(found);
    expect(kinds["alike"]).toBeGreaterThan(2500);
    expect(Object.keys(kinds).sort()).toEqual([
      "alike",
      "amount and lines against a closed order",
      "the paper prints no account",
    ]);
  });
});
