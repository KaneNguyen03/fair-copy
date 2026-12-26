import type { Country, CurrencyCode, Document } from "./document.generated.ts";

export type KnownLocale = NonNullable<Document["locale"]>;
export type KnownCountry = NonNullable<Country>;

export type Currency = {
  minorDigits: number;
  roundingUnit: number;
  markers: readonly string[];
  bound: Record<Document["kind"], number>;
};

export const currencies: Record<CurrencyCode, Currency> = {
  VND: {
    minorDigits: 0,
    roundingUnit: 1,
    markers: ["vnđ", "vnd", "đồng", "₫", "đ"],
    bound: { receipt: 100_000_000, invoice: 100_000_000_000 },
  },
  IDR: {
    minorDigits: 2,
    roundingUnit: 100,
    markers: ["rupiah", "idr", "rp"],
    bound: { receipt: 100_000_000, invoice: 100_000_000_000 },
  },
  GBP: {
    minorDigits: 2,
    roundingUnit: 1,
    markers: ["gbp", "£"],
    bound: { receipt: 10_000, invoice: 10_000_000 },
  },
  USD: {
    minorDigits: 2,
    roundingUnit: 1,
    markers: ["us$", "usd", "$"],
    bound: { receipt: 10_000, invoice: 10_000_000 },
  },
  EUR: {
    minorDigits: 2,
    roundingUnit: 1,
    markers: ["eur", "€"],
    bound: { receipt: 10_000, invoice: 10_000_000 },
  },
};

export type LocaleData = {
  group: "." | ",";
  decimal: "," | ".";
  dateOrder: "dmy" | "mdy";
  country: KnownCountry;
};

export const locales: Record<KnownLocale, LocaleData> = {
  "vi-VN": { group: ".", decimal: ",", dateOrder: "dmy", country: "VN" },
  "id-ID": { group: ".", decimal: ",", dateOrder: "dmy", country: "ID" },
  "en-GB": { group: ",", decimal: ".", dateOrder: "dmy", country: "GB" },
  "en-US": { group: ",", decimal: ".", dateOrder: "mdy", country: "US" },
};

export type TaxRates = {
  basisPoints: readonly number[];
  until?: { basisPoints: number; from: string; to: string };
};

export const taxRates: Record<KnownCountry, TaxRates | null> = {
  VN: {
    basisPoints: [0, 500, 1000],
    until: { basisPoints: 800, from: "2022-02-01", to: "2026-12-31" },
  },
  ID: { basisPoints: [1000, 1100, 1200] },
  GB: { basisPoints: [0, 500, 2000] },
  US: null,
};

export const months: Record<string, number> = {
  january: 1,
  jan: 1,
  januari: 1,
  february: 2,
  feb: 2,
  februari: 2,
  peb: 2,
  march: 3,
  mar: 3,
  maret: 3,
  april: 4,
  apr: 4,
  may: 5,
  mei: 5,
  june: 6,
  jun: 6,
  juni: 6,
  july: 7,
  jul: 7,
  juli: 7,
  august: 8,
  aug: 8,
  agustus: 8,
  agu: 8,
  agt: 8,
  ags: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  oktober: 10,
  okt: 10,
  november: 11,
  nov: 11,
  nop: 11,
  december: 12,
  dec: 12,
  desember: 12,
  des: 12,
};
