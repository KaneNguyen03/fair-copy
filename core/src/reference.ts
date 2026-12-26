import type {
  Country,
  CurrencyCode,
  Document,
  Fields,
  LineItem,
  Source,
} from "./document.generated.ts";
import reference from "./reference.json" with { type: "json" };

export type KnownLocale = NonNullable<Document["locale"]>;
export type KnownCountry = NonNullable<Country>;

export type Currency = {
  minorDigits: number;
  roundingUnit: number;
  threeDigitsGroup: boolean;
  markers: readonly string[];
  bound: Record<Document["kind"], number>;
};

export type LocaleData = {
  group: "." | ",";
  decimal: "," | ".";
  dateOrder: "dmy" | "mdy";
  country: KnownCountry;
};

export type TaxRates = {
  milliPercent: readonly number[];
  windows: readonly { milliPercent: number; from: string; to: string }[];
};

export type NotLookedFor = {
  fields: readonly (keyof Fields)[];
  merged: readonly (keyof Fields)[];
  line: readonly (keyof LineItem)[];
  lineItems: boolean;
};

type Reference = {
  currencies: Record<CurrencyCode, Currency>;
  locales: Record<KnownLocale, LocaleData>;
  taxRates: Record<KnownCountry, TaxRates | null>;
  ibanLengths: Record<string, number>;
  months: Record<string, number>;
  notLookedFor: Record<Source, NotLookedFor>;
};

const table = reference as Reference;

export const currencies = table.currencies;
export const locales = table.locales;
export const taxRates = table.taxRates;
export const notLookedFor = table.notLookedFor;

export const ownValue = <T>(
  record: Record<string, T>,
  key: string,
): T | undefined => (Object.hasOwn(record, key) ? record[key] : undefined);

export const monthNumber = (name: string): number =>
  ownValue(table.months, name) ?? 0;

export const ibanLength = (country: string): number | undefined =>
  ownValue(table.ibanLengths, country);

export const homeLocale: Record<CurrencyCode, KnownLocale> = {
  VND: "vi-VN",
  IDR: "id-ID",
  GBP: "en-GB",
  USD: "en-US",
  EUR: "en-GB",
};
