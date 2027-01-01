import {
  type Document,
  formatAmount,
  homeLocale,
  type Money,
} from "@fair-copy/core";
import type { Opened, Question, Settled, Standing, Why } from "./clerk.ts";
import { type AnyField, fieldAt, hasValue, nameIn, rowIn } from "./fields.ts";
import type { DeskPaper } from "./papers.ts";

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
  "only A gives it": "Only reader A gives it",
  "only B gives it": "Only reader B gives it",
  "a text that is no value": "What was read is no value",
  "neither reader gives it": "Neither reader gives it",
};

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

const readingIn = ({ a, b }: Question): AnyField | null =>
  [b, a].find((field) => hasValue(field)) ?? null;

export const shownOn = (settled: Settled, path: string): Shown | null => {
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
