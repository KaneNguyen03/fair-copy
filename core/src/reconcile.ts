import type { BankAccount, Document, Money } from "./document.generated.ts";
import { type Merged, pairedLines } from "./merge.ts";
import { normaliseIdentifier, normaliseName } from "./normalise.ts";

export type Unusable = "a text that is no value" | "something unreadable";
export type Given<T> =
  | { state: "accepted"; value: T }
  | {
      state: "question";
      a: T | null;
      b: T | null;
      unusable?: { a: Unusable | null; b: Unusable | null };
    }
  | { state: "nothing" };

export type Paper = {
  supplierTaxId: Given<string>;
  supplierName: Given<string>;
  bankAccount: Given<string>;
  number: Given<string>;
  issueDate: Given<string>;
  total: Given<Money>;
  poNumber: Given<string>;
  quantities: Given<number>[];
};
export type Input = keyof Paper;

export type Supplier = {
  id: number;
  name: string;
  taxId: string | null;
  bankAccount: string | null;
};
export type Order = {
  id: number;
  supplier: number;
  number: string | null;
  status: "open" | "closed";
  currency: string;
  total: number;
  lines: { ordered: number; received: number }[];
};
export type EarlierInvoice = {
  id: number;
  supplier: number;
  number: string;
  issued: string;
  currency: string;
  total: number;
};
export type Records = {
  suppliers: Supplier[];
  orders: Order[];
  invoices: EarlierInvoice[];
};

export const levels = ["hold", "look", "note"] as const;
export const ruleNames = [
  "supplier",
  "bank account",
  "duplicate",
  "purchase order",
  "no order named",
  "amount",
  "line items",
  "found by total",
] as const;
export type RuleName = (typeof ruleNames)[number];
export const states = ["told", "in doubt", "not told"] as const;

export type Reason = {
  rule: RuleName;
  level: (typeof levels)[number];
  state: (typeof states)[number];
  paper: string;
  record: string;
  id: string | null;
  waitsFor: Input[];
  unchecked: RuleName[];
  oneReadingFits: boolean;
};
export type Decision = "auto-accepted" | "needs review" | "on hold";
export type Reconciled = { decision: Decision; reasons: Reason[] };

const decisions: Record<Reason["level"], Decision> = {
  hold: "on hold",
  look: "needs review",
  note: "auto-accepted",
};

const day = 86_400_000;
const window = 7;
const capOf = (currency: string): number => (currency === "VND" ? 10_000 : 100);

const nothing = { state: "nothing" } as const;

const readings = <T>(given: Given<T>): T[] =>
  given.state === "accepted"
    ? [given.value]
    : given.state === "question"
      ? [given.a, given.b].filter((one) => one !== null)
      : [];

const shown = (value: unknown): string =>
  value === null
    ? "nothing"
    : typeof value === "object"
      ? `${String((value as Money).minor)} ${(value as Money).currency}`
      : String(value);

const said = <T>(given: Given<T>): string => {
  if (given.state !== "question") {
    return given.state === "accepted" ? shown(given.value) : "nothing";
  }
  const [a, b] = [
    shown(given.a ?? given.unusable?.a ?? null),
    shown(given.b ?? given.unusable?.b ?? null),
  ];
  return readings(given).length === 0 && a === b
    ? a
    : `A reads ${a}, B reads ${b}`;
};

const dashes = /[\u2010-\u2015\u2212]/gu;
const identifier = (text: string): string => {
  const read = normaliseIdentifier(text.replace(dashes, "-"));
  return read.kind === "ok" ? read.value : text;
};
const nameOf = (text: string): string => {
  const read = normaliseName(text);
  return read.kind === "ok" ? read.value : text;
};
const bare = (text: string): string => text.replace(/\s+/gu, "").toUpperCase();
export const accountWithBank = ({
  scheme,
  number,
  bankCode,
  bankName,
}: BankAccount): string =>
  scheme === "iban"
    ? number
    : nameOf(`${bankCode ?? bankName ?? "(no bank)"} ${number}`);

const isKept = (account: string, record: string | null): boolean =>
  record !== null && [bare(record), nameOf(record)].includes(account);

const isIban = (account: string): boolean => !account.includes(" ");
const keptAccount = (printed: Given<string>, record: string): string => {
  const [accounts, kept] = [readings(printed), nameOf(record)];
  return /^[a-z]{2}\d{2}/u.test(kept) &&
    (accounts.length === 0 || accounts.some(isIban))
    ? bare(record)
    : kept;
};

export const withinOneLetter = (one: string, other: string): boolean => {
  const [a, b] = [Array.from(one), Array.from(other)];
  let start = 0;
  while (start < Math.min(a.length, b.length) && a[start] === b[start]) {
    start += 1;
  }
  let end = 0;
  while (
    end < Math.min(a.length, b.length) - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  ) {
    end += 1;
  }
  return Math.max(a.length, b.length) - start - end <= 1;
};

const only = <T>(found: readonly T[]): T | null =>
  found.length === 1 ? (found[0] ?? null) : null;

const byTaxId = (id: string, { suppliers }: Records): Supplier[] =>
  suppliers.filter(({ taxId }) => taxId !== null && bare(taxId) === id);

const byName = (name: string, { suppliers }: Records): Supplier[] =>
  suppliers.filter((one) => withinOneLetter(nameOf(one.name), name));

type Found = { suppliers: Supplier[]; several: Supplier[]; sure: boolean };

const suppliersOf = (
  { supplierTaxId, supplierName }: Paper,
  records: Records,
): Found => {
  if (supplierTaxId.state === "accepted") {
    const found = only(byTaxId(supplierTaxId.value, records));
    if (found !== null) {
      return { suppliers: [found], several: [], sure: true };
    }
  }
  const fitting = [
    ...readings(supplierTaxId).map((id) => byTaxId(id, records)),
    ...readings(supplierName).map((name) => byName(name, records)),
  ];
  const each = (some: Supplier[][]): Supplier[] => [...new Set(some.flat())];
  return {
    suppliers: each(fitting.filter(({ length }) => length === 1)),
    several: each(fitting.filter(({ length }) => length > 1)),
    sure:
      supplierTaxId.state !== "question" && supplierName.state !== "question",
  };
};

const reason = (
  rule: RuleName,
  level: Reason["level"],
  state: Reason["state"],
  more: Partial<Reason>,
): Reason => ({
  rule,
  level,
  state,
  paper: "",
  record: "",
  id: null,
  waitsFor: [],
  unchecked: [],
  oneReadingFits: false,
  ...more,
});

const notAccepted = (paper: Paper, inputs: readonly Input[]): Input[] =>
  inputs.filter((name) => {
    const given = paper[name];
    return Array.isArray(given)
      ? given.some(({ state }) => state !== "accepted")
      : given.state !== "accepted";
  });

const idsOf = (suppliers: readonly Supplier[]): string | null =>
  suppliers.map(({ id }) => `supplier ${String(id)}`).join(", ") || null;
const namesOf = (suppliers: readonly Supplier[]): string =>
  suppliers.map(({ name }) => name).join("; ");

const supplierReasons = (
  paper: Paper,
  { suppliers, several, sure }: Found,
): Reason[] => {
  const { supplierTaxId, supplierName, bankAccount } = paper;
  const told = {
    paper: `tax number ${said(supplierTaxId)}; name ${said(supplierName)}`,
    ...(suppliers.length > 0
      ? { record: namesOf(suppliers), id: idsOf(suppliers) }
      : several.length > 0
        ? { record: `several fit: ${namesOf(several)}`, id: idsOf(several) }
        : { record: "nobody", id: null }),
  };
  const inputs = ["supplierTaxId", "supplierName"] as const;
  if (suppliers.length > 0) {
    return sure
      ? []
      : [
          reason("supplier", "look", "in doubt", {
            ...told,
            waitsFor: inputs.filter((name) => paper[name].state === "question"),
          }),
        ];
  }
  const anything = inputs.some((name) => paper[name].state !== "nothing");
  const unchecked: RuleName[] = [
    ...(bankAccount.state === "question" ? [] : (["bank account"] as const)),
    "duplicate",
    "purchase order",
    "amount",
    "line items",
  ];
  return sure && anything
    ? [reason("supplier", "hold", "told", { ...told, unchecked })]
    : [
        reason("supplier", "look", "not told", {
          ...told,
          waitsFor: notAccepted(paper, inputs),
          unchecked,
        }),
      ];
};

const accountInQuestion = (
  { bankAccount }: Paper,
  suppliers: readonly Supplier[],
): Reason[] => {
  if (bankAccount.state !== "question") {
    return [];
  }
  const accounts = suppliers.flatMap(({ bankAccount: kept }) =>
    kept === null ? [] : [kept],
  );
  return [
    reason("bank account", "hold", "in doubt", {
      paper: said(bankAccount),
      record:
        suppliers.length === 0
          ? "no supplier found"
          : accounts.map((kept) => keptAccount(bankAccount, kept)).join("; ") ||
            "no account",
      id: idsOf(suppliers),
      waitsFor: ["bankAccount"],
      oneReadingFits: readings(bankAccount).some((one) =>
        accounts.some((kept) => isKept(one, kept)),
      ),
    }),
  ];
};

const accountReasons = (
  { bankAccount }: Paper,
  { id, bankAccount: kept }: Supplier,
): Reason[] => {
  const told = {
    paper: said(bankAccount),
    record: kept === null ? "no account" : keptAccount(bankAccount, kept),
    id: `supplier ${String(id)}`,
  };
  if (bankAccount.state === "nothing") {
    return kept === null
      ? []
      : [
          reason("bank account", "look", "not told", {
            ...told,
            waitsFor: ["bankAccount"],
          }),
        ];
  }
  return bankAccount.state === "question" || isKept(bankAccount.value, kept)
    ? []
    : [reason("bank account", "hold", "told", told)];
};

const daysApart = (one: string, other: string): number =>
  Math.abs(Date.parse(one) - Date.parse(other)) / day;

const duplicateReasons = (
  paper: Paper,
  supplier: Supplier,
  { invoices }: Records,
): Reason[] => {
  const { number, total, issueDate } = paper;
  const mine = invoices.filter((one) => one.supplier === supplier.id);
  const numbers = readings(number).map(identifier);
  const hits = [
    ...mine
      .filter((one) => numbers.includes(identifier(one.number)))
      .map((one) => ({ one, sure: number.state === "accepted" })),
    ...mine
      .filter(
        (one) =>
          readings(total).some(
            ({ minor, currency }) =>
              minor === one.total && currency === one.currency,
          ) &&
          readings(issueDate).some(
            (date) => daysApart(date, one.issued) <= window,
          ),
      )
      .map((one) => ({
        one,
        sure: total.state === "accepted" && issueDate.state === "accepted",
      })),
  ];
  const hit = hits.find(({ sure }) => sure) ?? hits[0];
  const told = `number ${said(number)}; total ${said(total)}; date ${said(issueDate)}`;
  const open = notAccepted(paper, ["number", "total", "issueDate"]);
  if (hit === undefined) {
    return open.length === 0
      ? []
      : [
          reason("duplicate", "look", "not told", {
            paper: told,
            record: "no earlier invoice with what was read",
            waitsFor: open,
          }),
        ];
  }
  const { one, sure } = hit;
  return [
    reason("duplicate", "hold", sure ? "told" : "in doubt", {
      paper: told,
      record: `number ${one.number}; total ${String(one.total)} ${one.currency}; date ${one.issued}`,
      id: `invoice ${String(one.id)}`,
      waitsFor: sure ? [] : open,
    }),
  ];
};

const within = (total: Money, order: Order): boolean => {
  const apart = Math.abs(total.minor - order.total);
  return (
    total.currency === order.currency &&
    100 * apart <= order.total &&
    apart <= capOf(order.currency)
  );
};

const linesReasons = (paper: Paper, order: Order): Reason[] => {
  const { quantities } = paper;
  const told = {
    paper: quantities.map((one) => said(one)).join(", "),
    record: order.lines
      .map(
        ({ ordered, received }) =>
          `${String(ordered)} ordered, ${String(received)} received`,
      )
      .join("; "),
    id: `order ${String(order.id)}`,
  };
  const unequal = (given: Given<number>, line: number): boolean => {
    const kept = order.lines[line];
    return (
      kept !== undefined &&
      (kept.ordered !== kept.received ||
        (given.state === "accepted" && given.value !== kept.ordered))
    );
  };
  if (quantities.length === order.lines.length && quantities.some(unequal)) {
    return [reason("line items", "look", "told", told)];
  }
  return quantities.length === order.lines.length &&
    notAccepted(paper, ["quantities"]).length === 0
    ? []
    : [
        reason("line items", "look", "not told", {
          ...told,
          waitsFor: ["quantities"],
        }),
      ];
};

const againstOrder = (paper: Paper, order: Order): Reason[] => {
  const { total } = paper;
  const told = {
    paper: said(total),
    record: `${String(order.total)} ${order.currency}`,
    id: `order ${String(order.id)}`,
  };
  const amount =
    total.state !== "accepted"
      ? [reason("amount", "look", "not told", { ...told, waitsFor: ["total"] })]
      : within(total.value, order)
        ? []
        : [reason("amount", "look", "told", told)];
  return [...amount, ...linesReasons(paper, order)];
};

const orderReasons = (
  paper: Paper,
  supplier: Supplier,
  { orders }: Records,
): Reason[] => {
  const { poNumber, total } = paper;
  const unchecked: RuleName[] = ["amount", "line items"];
  if (poNumber.state === "question") {
    return [
      reason("purchase order", "look", "not told", {
        paper: said(poNumber),
        record: "not looked up",
        waitsFor: ["poNumber"],
        unchecked,
      }),
    ];
  }
  if (poNumber.state === "accepted") {
    const printed = identifier(poNumber.value);
    const named = orders.filter(
      (one) => one.number !== null && identifier(one.number) === printed,
    );
    const mine = named.filter((one) => one.supplier === supplier.id);
    const open = mine.filter((one) => one.status === "open");
    const order = open.length > 0 ? only(open) : only(mine);
    const refused =
      open.length === 1
        ? null
        : open.length > 1
          ? "several open orders of this number"
          : mine.length > 0
            ? "closed"
            : named.length > 0
              ? "another supplier's"
              : "no such order";
    return [
      ...(refused === null
        ? []
        : [
            reason("purchase order", "look", "told", {
              paper: said(poNumber),
              record: refused,
              id:
                named.map(({ id }) => `order ${String(id)}`).join(", ") || null,
            }),
          ]),
      ...(order === null ? [] : againstOrder(paper, order)),
    ];
  }
  if (total.state !== "accepted") {
    return [
      reason("purchase order", "look", "not told", {
        paper: `no order number; total ${said(total)}`,
        record: "not looked up",
        waitsFor: ["total"],
        unchecked,
      }),
    ];
  }
  const near = orders.filter(
    (one) =>
      one.supplier === supplier.id &&
      one.status === "open" &&
      within(total.value, one),
  );
  const order = only(near);
  if (order === null) {
    return [
      reason("no order named", "look", "told", {
        paper: `no order number; total ${said(total)}`,
        record: `${String(near.length)} open orders near this total`,
        id: near.map(({ id }) => `order ${String(id)}`).join(", ") || null,
      }),
    ];
  }
  return [
    ...againstOrder(paper, order),
    reason("found by total", "note", "told", {
      paper: `no order number; total ${said(total)}`,
      record: `${String(order.total)} ${order.currency}`,
      id: `order ${String(order.id)}`,
    }),
  ];
};

const doubted = (one: Reason): Reason =>
  one.state === "told" ? { ...one, state: "in doubt" } : one;

const inOrder = (one: Reason, other: Reason): number =>
  levels.indexOf(one.level) - levels.indexOf(other.level) ||
  ruleNames.indexOf(one.rule) - ruleNames.indexOf(other.rule) ||
  states.indexOf(one.state) - states.indexOf(other.state);

export const reconcile = (paper: Paper, records: Records): Reconciled => {
  const found = suppliersOf(paper, records);
  const held = found.suppliers.flatMap((supplier) => [
    ...accountReasons(paper, supplier),
    ...duplicateReasons(paper, supplier, records),
    ...orderReasons(paper, supplier, records),
  ]);
  const reasons = [
    ...supplierReasons(paper, found),
    ...accountInQuestion(paper, found.suppliers),
    ...(found.sure ? held : held.map(doubted)),
  ].sort(inOrder);
  return { decision: decisions[reasons[0]?.level ?? "note"], reasons };
};

const inputNames: Record<Input, string> = {
  supplierTaxId: "the supplier's tax number",
  supplierName: "the supplier's name",
  bankAccount: "the bank account",
  number: "the invoice number",
  issueDate: "the date",
  total: "the total",
  poNumber: "the order number",
  quantities: "the quantities",
};

export const inWords = ({
  rule,
  state,
  paper,
  record,
  id,
  waitsFor,
  unchecked,
  oneReadingFits,
}: Reason): string =>
  [
    `${rule}${state === "told" ? "" : `, ${state}`}${oneReadingFits ? ": one reading is the record's account" : ""}.`,
    `The paper: ${paper}.`,
    `The record: ${record}${id === null ? "" : ` (${id})`}.`,
    ...(waitsFor.length === 0
      ? []
      : [`Please check ${waitsFor.map((one) => inputNames[one]).join(", ")}.`]),
    ...(unchecked.length === 0
      ? []
      : [`Not checked: ${unchecked.join(", ")}.`]),
  ].join(" ");

type AnyField = { status: string; value?: unknown };
type Cells = { quantity: AnyField };

const fieldAt = (document: Document | null, path: string): AnyField | null => {
  const [name, index] = path.split(".");
  if (document === null) {
    return null;
  }
  return index === undefined
    ? (document.fields[name as "total"] as AnyField)
    : (rowsOf(document)[Number(index)]?.quantity ?? null);
};

const rowsOf = (document: Document): Cells[] =>
  document.lineItems.status === "read"
    ? (document.lineItems.rows as unknown as Cells[])
    : [];

type Line = Parameters<typeof pairedLines>[0][number];
const linesOf = (document: Document | null): Line[] =>
  document === null ? [] : (rowsOf(document) as unknown as Line[]);

const valueAt = <T>(
  document: Document | null,
  path: string | null,
  as: (value: never) => T,
): T | null => {
  const value = path === null ? null : fieldAt(document, path)?.value;
  return value === null || value === undefined ? null : as(value as never);
};

type Look = <T>(path: string, as: (value: never) => T) => Given<T>;

const paperBy = (document: Document, look: Look): Paper => {
  const same = <T>(value: T): T => value;
  return {
    supplierTaxId: look("supplierTaxId", ({ id }: { id: string }) => id),
    supplierName: look("supplierName", same<string>),
    bankAccount: look("bankAccount", accountWithBank),
    number: look("number", same<string>),
    issueDate: look("issueDate", same<string>),
    total: look("total", same<Money>),
    poNumber: look("poNumber", same<string>),
    quantities: rowsOf(document).map((_, row) =>
      look(
        `lineItems.${String(row)}.quantity`,
        ({ milli }: { milli: number }) => milli,
      ),
    ),
  };
};

const unusableAt = (
  document: Document | null,
  path: string | null,
): Unusable | null => {
  const field = path === null ? null : fieldAt(document, path);
  return field?.status === "unreadable"
    ? "something unreadable"
    : field?.status === "read" && (field.value ?? null) === null
      ? "a text that is no value"
      : null;
};

export const paperOf = (document: Document): Paper =>
  paperBy(document, (path, as) => {
    const value = valueAt(document, path, as);
    const unusable = unusableAt(document, path);
    return value !== null
      ? { state: "accepted", value }
      : unusable !== null
        ? {
            state: "question",
            a: null,
            b: null,
            unusable: { a: unusable, b: unusable },
          }
        : nothing;
  });

export const paperFrom = (
  { document }: Merged,
  a: Document | null,
  b: Document | null,
  accepted: (path: string) => boolean,
): Paper => {
  const lines = pairedLines(linesOf(a), linesOf(b));
  const pathIn = (reader: "a" | "b", path: string): string | null => {
    const row = /^lineItems\.(\d+)\./u.exec(path)?.[1];
    if (row === undefined) {
      return path;
    }
    const line = lines[Number(row)]?.[reader] ?? null;
    return line === null ? null : `lineItems.${String(line)}.quantity`;
  };
  return paperBy(document, (path, as) => {
    const value = accepted(path) ? valueAt(document, path, as) : null;
    if (value !== null) {
      return { state: "accepted", value };
    }
    const [inA, inB] = [pathIn("a", path), pathIn("b", path)];
    const given = { a: valueAt(a, inA, as), b: valueAt(b, inB, as) };
    const unusable = { a: unusableAt(a, inA), b: unusableAt(b, inB) };
    return [...Object.values(given), ...Object.values(unusable)].some(
      (one) => one !== null,
    )
      ? { state: "question", ...given, unusable }
      : nothing;
  });
};
