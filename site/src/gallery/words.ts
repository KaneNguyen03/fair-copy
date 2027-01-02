import {
  type Document,
  formatAmount,
  formatDate,
  formatQuantity,
  formatRate,
  formatTaxId,
  formatUnitPrice,
  type KnownLocale,
  type Money,
  type UnitPrice,
} from "@fair-copy/core";
import { type AnyField, nameIn, rowsOf } from "../desk/fields.ts";
import type { Cut } from "./gallery.ts";

export type Note = { cause: string; says: string | null };

export const notes: Readonly<Record<string, Note>> = {
  "generated-000312": {
    cause: "A speck of noise read as a full stop",
    says: null,
  },
  "generated-vn1-000087": { cause: "One letter, đ read as d", says: null },
  "generated-vn1-000015": {
    cause: "A column's number read as a quantity",
    says: "The boxed 1 numbers the column, and no line of the table stands there. A made a line of it. B made none, and gave the 1 as the quantity of the first real line.",
  },
  "generated-vn1-000102": {
    cause: "A column's number read as a quantity, again",
    says: "The quantity itself stands one row below the box.",
  },
};

export const kindsOfDamage: Readonly<Record<string, [string, string]>> = {
  blur: ["Blur", "a soft focus or a shake"],
  tilt: ["Tilt", "fed into the scanner crooked"],
  camera: ["Camera", "photographed from above, not square on"],
  fold: ["Fold", "folded for an envelope"],
  stain: ["Stain", "a cup set down on it"],
  stamp: ["Stamp", "stamped as paid"],
  fade: ["Fade", "toner running low"],
  shadow: ["Shadow", "a hand or a phone over the page"],
  noise: ["Noise", "a cheap scanner, or a fax"],
};

export const spotOf = ({ centre: [across, down] }: Cut): string => {
  const third = (share: number, names: readonly string[]): string =>
    names[Math.min(2, Math.floor(share * 3))] ?? "";
  const [row, column] = [
    third(down, ["top", "middle", "bottom"]),
    third(across, ["left", "centre", "right"]),
  ];
  return row === "middle" && column === "centre"
    ? "the middle of the page"
    : `the ${row} ${column} of the page`;
};

export type Differing = { before: string; other: string; after: string };

export const differing = (printed: string, read: string): Differing => {
  const [one, other] = [[...printed], [...read]];
  const least = Math.min(one.length, other.length);
  let first = 0;
  while (first < least && one[first] === other[first]) {
    first += 1;
  }
  let last = 0;
  while (
    last < least - first &&
    one[one.length - 1 - last] === other[other.length - 1 - last]
  ) {
    last += 1;
  }
  const end = other.length - last;
  return {
    before: other.slice(0, first).join(""),
    other: other.slice(first, end).join(""),
    after: other.slice(end).join(""),
  };
};

const written: Readonly<
  Record<string, (value: never, locale: KnownLocale) => string>
> = {
  money: (value: Money, locale) =>
    `${formatAmount(value, locale, false)} ${value.currency}`,
  unitPrice: (value: UnitPrice, locale) =>
    `${formatUnitPrice(value, locale)} ${value.currency}`,
  quantity: formatQuantity,
  rate: formatRate,
  date: (value: string, locale) => formatDate(value, locale, "long"),
  taxId: formatTaxId,
  bank: ({ number }: { number: string }) => number,
};
const kindOfValue: Readonly<Record<string, string>> = {
  supplierTaxId: "taxId",
  buyerTaxId: "taxId",
  issueDate: "date",
  dueDate: "date",
  subtotal: "money",
  discount: "money",
  taxRate: "rate",
  tax: "money",
  total: "money",
  amountDue: "money",
  bankAccount: "bank",
  unitPrice: "unitPrice",
  amount: "money",
  quantity: "quantity",
};

export const valueOf = (
  path: string,
  { value }: AnyField,
  { locale }: Pick<Document, "locale">,
): string | null =>
  written[kindOfValue[nameIn(path)] ?? ""]?.(
    value as never,
    (locale ?? "en-GB") as KnownLocale,
  ) ?? null;

export type Printed = { path: string; text: string; value: string | null };

export const printedOn = (truth: Document): Printed[] =>
  [
    ...Object.entries(truth.fields),
    ...rowsOf(truth).flatMap((row, at) =>
      Object.entries(row)
        .filter(([name]) => name !== "at")
        .map(
          ([name, field]) =>
            [`lineItems.${String(at)}.${name}`, field] as const,
        ),
    ),
  ].flatMap(([path, field]) => {
    const one = field as AnyField;
    if (one.status !== "read" || one.text === undefined) {
      return [];
    }
    const value = valueOf(path, one, truth);
    const isAsPrinted =
      value?.replaceAll(" ", "") === one.text.replaceAll(" ", "");
    return [{ path, text: one.text, value: isAsPrinted ? null : value }];
  });
