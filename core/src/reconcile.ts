import type { Document, Money } from "./document.generated.ts";
import type { Merged } from "./merge.ts";
import { normaliseIdentifier, normaliseName } from "./normalise.ts";

export type Given<T> =
  | { state: "accepted"; value: T }
  | { state: "question"; a: T | null; b: T | null }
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

const said = <T>(given: Given<T>): string =>
  given.state === "accepted"
    ? shown(given.value)
    : given.state === "question"
      ? `A reads ${shown(given.a)}, B reads ${shown(given.b)}`
      : "nothing";

const identifier = (text: string): string => {
  const read = normaliseIdentifier(text);
  return read.kind === "ok" ? read.value : text;
};
const nameOf = (text: string): string => {
  const read = normaliseName(text);
  return read.kind === "ok" ? read.value : text;
};
const bare = (text: string): string => text.replace(/\s+/gu, "").toUpperCase();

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

const byTaxId = (id: string, { suppliers }: Records): Supplier | null =>
  only(suppliers.filter(({ taxId }) => taxId !== null && bare(taxId) === id));

const byName = (name: string, { suppliers }: Records): Supplier | null =>
  only(suppliers.filter((one) => withinOneLetter(nameOf(one.name), name)));

type Found = { suppliers: Supplier[]; sure: boolean };

const suppliersOf = (
  { supplierTaxId, supplierName }: Paper,
  records: Records,
): Found => {
  if (supplierTaxId.state === "accepted") {
    const found = byTaxId(supplierTaxId.value, records);
    if (found !== null) {
      return { suppliers: [found], sure: true };
    }
  }
  const found = [
    ...readings(supplierTaxId).map((id) => byTaxId(id, records)),
    ...readings(supplierName).map((name) => byName(name, records)),
  ].filter((one) => one !== null);
  return {
    suppliers: [...new Set(found)],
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

const supplierReasons = (
  paper: Paper,
  { suppliers, sure }: Found,
): Reason[] => {
  const { supplierTaxId, supplierName, bankAccount } = paper;
  const told = {
    paper: `tax number ${said(supplierTaxId)}; name ${said(supplierName)}`,
    record: suppliers.map(({ name }) => name).join("; ") || "nobody",
    id: suppliers.map(({ id }) => `supplier ${String(id)}`).join(", ") || null,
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
  const accounts = suppliers.flatMap((one) =>
    one.bankAccount === null ? [] : [bare(one.bankAccount)],
  );
  return [
    reason("bank account", "hold", "in doubt", {
      paper: said(bankAccount),
      record: accounts.join("; ") || "no account",
      id:
        suppliers.map(({ id }) => `supplier ${String(id)}`).join(", ") || null,
      waitsFor: ["bankAccount"],
      oneReadingFits: readings(bankAccount).some((one) =>
        accounts.includes(one),
      ),
    }),
  ];
};

const accountReasons = (
  { bankAccount }: Paper,
  supplier: Supplier,
): Reason[] => {
  const kept =
    supplier.bankAccount === null ? null : bare(supplier.bankAccount);
  const told = {
    paper: said(bankAccount),
    record: kept ?? "no account",
    id: `supplier ${String(supplier.id)}`,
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
  return bankAccount.state === "question" || bankAccount.value === kept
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
  const hits = [
    ...mine
      .filter((one) => readings(number).includes(identifier(one.number)))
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
    const named = orders.filter(
      (one) => one.number !== null && identifier(one.number) === poNumber.value,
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
    bankAccount: look("bankAccount", ({ number }: { number: string }) =>
      bare(number),
    ),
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

export const paperOf = (document: Document): Paper =>
  paperBy(document, (path, as) => {
    const value = valueAt(document, path, as);
    return value !== null
      ? { state: "accepted", value }
      : fieldAt(document, path)?.status === "read"
        ? { state: "question", a: null, b: null }
        : nothing;
  });

export const paperFrom = (
  { document, places }: Merged,
  a: Document | null,
  b: Document | null,
  accepted: (path: string) => boolean,
): Paper => {
  const known = new Map(places.map((place) => [place.path, place]));
  return paperBy(document, (path, as) => {
    const place = known.get(path);
    if (place === undefined) {
      return fieldAt(document, path)?.status === "read"
        ? { state: "question", a: null, b: null }
        : nothing;
    }
    const value = accepted(path) ? valueAt(document, path, as) : null;
    return value !== null
      ? { state: "accepted", value }
      : {
          state: "question",
          a: valueAt(a, place.a, as),
          b: valueAt(b, place.b, as),
        };
  });
};
