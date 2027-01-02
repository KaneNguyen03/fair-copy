import {
  type Document,
  formatAmount,
  homeLocale,
  type Money,
} from "@fair-copy/core";
import type { Reason } from "@fair-copy/core/reconcile";
import type {
  Opened,
  Problem,
  Question,
  Settled,
  Standing,
  Why,
} from "./clerk.ts";
import { type AnyField, fieldAt, hasValue, nameIn, rowIn } from "./fields.ts";
import type { DeskPaper, Reader } from "./papers.ts";

export const reasonPhrases: Record<
  Reason["rule"],
  Record<Reason["state"], string>
> = {
  supplier: {
    told: "supplier is not one on record, or not only one",
    "in doubt": "supplier on record, not yet certain",
    "not told": "supplier not settled",
  },
  "bank account": {
    told: "bank account is not on record for this supplier",
    "in doubt": "bank account may not be the supplier's",
    "not told": "bank account on record, none read",
  },
  duplicate: {
    told: "looks like an invoice already entered",
    "in doubt": "may be an invoice already entered",
    "not told": "not fully compared with earlier invoices",
  },
  "purchase order": {
    told: "purchase order cannot be used",
    "in doubt": "purchase order may not be usable",
    "not told": "purchase order not settled",
  },
  "no order named": {
    told: "names no order, and no single one fits",
    "in doubt": "names no order, and perhaps no single one fits",
    "not told": "names no order",
  },
  amount: {
    told: "amount differs from the order",
    "in doubt": "amount may differ from the order",
    "not told": "amount not settled",
  },
  "line items": {
    told: "ordered, received and invoiced quantities differ",
    "in doubt": "ordered, received and invoiced quantities may differ",
    "not told": "quantities not fully compared with the order",
  },
  "found by total": {
    told: "order found by its total",
    "in doubt": "order perhaps found by its total",
    "not told": "order not found by its total",
  },
};

export const phraseOf = ({ rule, state }: Reason): string =>
  reasonPhrases[rule][state];

export const readerShown: Record<string, Reader> = {
  supplierName: "b",
  number: "a",
  total: "b",
};

const numbers: Record<Document["kind"], string> = {
  invoice: "Invoice number",
  receipt: "Receipt number",
  order: "Order number",
} as Record<Document["kind"], string>;

const fields: Record<string, string> = {
  supplierName: "Supplier",
  supplierTaxId: "Supplier's tax number",
  supplierAddress: "Supplier's address",
  buyerName: "Buyer",
  buyerTaxId: "Buyer's tax number",
  buyerAddress: "Buyer's address",
  series: "Series",
  issueDate: "Date",
  dueDate: "Due date",
  poNumber: "Purchase order",
  periodStart: "Period from",
  periodEnd: "Period to",
  currency: "Currency",
  subtotal: "Subtotal",
  discount: "Discount",
  taxRate: "Tax rate",
  tax: "Tax",
  serviceCharge: "Service charge",
  rounding: "Rounding",
  total: "Total",
  amountDue: "Amount due",
  bankAccount: "Bank account",
  description: "Description",
  quantity: "Quantity",
  unitPrice: "Unit price",
  amount: "Amount",
};

export const fieldLabel = (path: string, kind: Document["kind"]): string => {
  const name = nameIn(path);
  return name === "number" ? numbers[kind] : (fields[name] ?? name);
};

const ofTheOrder =
  "A second number beside the order's own, which is asked for as “Purchase order”.";

const meanings: Record<string, string> = {
  taxRate:
    "The one tax rate of the whole paper. If it prints several, choose “The paper prints none, or several”.",
  amountDue: "What the paper itself calls the amount due, not its total again.",
  subtotal: "A sum that the paper prints before tax, not its total again.",
  series:
    "The symbol that Vietnamese VAT invoices print beside their number, not the number again.",
  periodStart:
    "The first day of the time that the paper bills for, not its own date.",
  periodEnd:
    "The last day of the time that the paper bills for, not the day by which to pay.",
  dueDate:
    "The day by which to pay, not the paper's own date or a day of delivery.",
  poNumber: "The number of the buyer's order, not a code of the tax office.",
};

const meaningsInLines: Record<string, string> = {
  taxRate:
    "The tax rate that stands in the line itself, not one that stands below the table.",
};

export const meaningOf = (
  path: string,
  kind: Document["kind"],
): string | null =>
  rowIn(path) !== null
    ? (meaningsInLines[nameIn(path)] ?? null)
    : path === "number" && kind === "order"
      ? ofTheOrder
      : (meanings[path] ?? null);

export const noneOn = (path: string): string =>
  path === "taxRate" ? "prints none, or several" : "prints none";

export const pathLabel = (path: string, kind: Document["kind"]): string => {
  const row = rowIn(path);
  if (row === null) {
    return fieldLabel(path, kind);
  }
  const line = `Line ${String(row + 1)}`;
  return path === `lineItems.${String(row)}`
    ? line
    : `${line}, ${fieldLabel(path, kind).toLowerCase()}`;
};

export const kindNames: Record<string, string> = {
  invoice: "Invoice",
  long: "Long invoice",
  vn1: "Vietnamese VAT invoice",
  receipt: "Till receipt",
  order: "Purchase order",
  fatura: "Invoice",
};

export const kindOf = ({ kind }: DeskPaper): string => kindNames[kind] ?? kind;

export const damageOf = ({ damage }: DeskPaper): string | null =>
  damage === null ? null : `${damage.kind}, ${damage.level}`;

export const whyWords: Record<Why, string> = {
  "the readers differ": "The two readers differ",
  "only A gives it": "Only reader A gives a value",
  "only B gives it": "Only reader B gives a value",
  "a text that is no value": "What was read is no value",
  "neither reader gives it": "Neither reader gives it",
  "an answer that is not taken": "Your answer is not taken",
  "both readers give it": "Both readers give it",
};

export const refusalOf = (problem: Problem): string =>
  problem.kind === "ambiguous"
    ? `it can be read as ${problem.candidates.map((one) => (typeof one === "string" ? one : JSON.stringify(one))).join(" or ")}`
    : `it ${problem.reason}`;

export const noValueIn = (field: AnyField): string =>
  field.status === "unreadable"
    ? "no value: it is unreadable"
    : field.reason === undefined
      ? "no value: it can be read in more than one way"
      : `no value: it ${field.reason}`;

export const standingWords: Record<Standing, string> = {
  "on hold": "On hold",
  "needs review": "Needs review",
  matches: "Released",
  settled: "Settled",
};

const words =
  "no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen".split(
    " ",
  );
export const spelled = (count: number): string => words[count] ?? String(count);
export const capital = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);
export const counted = (count: number, one: string, more = `${one}s`): string =>
  `${String(count)} ${count === 1 ? one : more}`;

export type Shown = { text: string; isAsked: boolean };

const questionOn = ({ open }: Settled, path: string): Question | undefined =>
  open.find((one) => one.path === path);

const readingIn = (question: Question): AnyField | null => {
  const first = readerShown[question.path] ?? "b";
  return hasValue(question[first])
    ? question[first]
    : question[first === "a" ? "b" : "a"];
};

export const shownOn = (settled: Settled, name: string): Shown | null => {
  const path =
    name === "number" && settled.document.kind === "order" ? "poNumber" : name;
  const question = questionOn(settled, path);
  const field =
    question === undefined
      ? fieldAt(settled.document, path)
      : readingIn(question);
  return hasValue(field) && field.text !== undefined
    ? { text: field.text, isAsked: question !== undefined }
    : null;
};

const isMoney = (value: unknown): value is Money =>
  typeof value === "object" && value !== null && "minor" in value;

export const totalOn = (settled: Settled): Shown | null => {
  const question = questionOn(settled, "total");
  const field =
    question === undefined
      ? fieldAt(settled.document, "total")
      : readingIn(question);
  return hasValue(field) && isMoney(field.value)
    ? {
        text: formatAmount(field.value, homeLocale[field.value.currency]),
        isAsked: question !== undefined,
      }
    : null;
};

export const languageOf = ({ paper }: Opened): string | undefined =>
  paper.language === "en" ? undefined : paper.language;
