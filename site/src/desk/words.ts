import {
  type CurrencyCode,
  formatAmount,
  formatQuantity,
  homeLocale,
  type KnownLocale,
} from "@fair-copy/core";
import { inWords, type Reason, type RuleName } from "@fair-copy/core/reconcile";

const money = /(?<=^|total |reads )(-?\d+) (VND|IDR|GBP|USD|EUR)(?=$|[;,])/gu;
const whole = /-?\d+/gu;
const withoutAmounts: readonly RuleName[] = ["supplier", "bank account"];

const amounts = (text: string): string =>
  text.replace(money, (_, minor: string, code: string) => {
    const currency = code as CurrencyCode;
    return formatAmount(
      { minor: Number(minor), currency },
      homeLocale[currency],
    );
  });

const quantities = (text: string, locale: KnownLocale): string =>
  text.replace(whole, (milli) =>
    formatQuantity({ milli: Number(milli) }, locale),
  );

export const readable = (reason: Reason, locale: KnownLocale): Reason => {
  const { rule } = reason;
  const shown = (text: string): string =>
    rule === "line items"
      ? quantities(text, locale)
      : withoutAmounts.includes(rule)
        ? text
        : amounts(text);
  return {
    ...reason,
    paper: shown(reason.paper),
    record: shown(reason.record),
  };
};

export const sentenceOf = (reason: Reason, locale: KnownLocale): string =>
  inWords(readable(reason, locale));
