import type {
  CurrencyCode,
  Money,
  Quantity,
  Rate,
  TaxId,
  UnitPrice,
} from "./document.generated.ts";
import { currencies, type KnownLocale, locales } from "./reference.ts";

const symbols: Record<CurrencyCode, { before: string; after: string }> = {
  VND: { before: "", after: " ₫" },
  IDR: { before: "Rp ", after: "" },
  GBP: { before: "£", after: "" },
  USD: { before: "$", after: "" },
  EUR: { before: "€", after: "" },
};

const grouped = (whole: number, group: string): string =>
  String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, group);

const decimalText = (
  units: number,
  digits: number,
  locale: KnownLocale,
  keptDigits: number,
): string => {
  const { group, decimal } = locales[locale];
  const scale = 10 ** digits;
  const absolute = Math.abs(units);
  const whole = grouped(Math.floor(absolute / scale), group);
  const fraction =
    digits > 0 ? String(absolute % scale).padStart(digits, "0") : "";
  const trimmed = fraction.replace(/0+$/, "");
  const shown =
    trimmed.length >= keptDigits ? trimmed : fraction.slice(0, keptDigits);
  return `${whole}${shown ? decimal + shown : ""}`;
};

const signed = (
  units: number,
  text: string,
  currency: CurrencyCode,
  withCurrency: boolean,
): string => {
  const { before, after } = symbols[currency];
  const sign = units < 0 ? "-" : "";
  return withCurrency ? `${before}${sign}${text}${after}` : `${sign}${text}`;
};

export const formatAmount = (
  money: Money,
  locale: KnownLocale,
  withCurrency = true,
): string => {
  const digits = currencies[money.currency].minorDigits;
  const text = decimalText(money.minor, digits, locale, digits);
  return signed(money.minor, text, money.currency, withCurrency);
};

export const formatUnitPrice = (
  price: UnitPrice,
  locale: KnownLocale,
  withCurrency = false,
): string => {
  const digits = currencies[price.currency].minorDigits;
  const text = decimalText(price.micro, 6, locale, digits);
  return signed(price.micro, text, price.currency, withCurrency);
};

export const formatQuantity = (
  quantity: Quantity,
  locale: KnownLocale,
): string =>
  `${quantity.milli < 0 ? "-" : ""}${decimalText(quantity.milli, 3, locale, 0)}`;

export const formatRate = (rate: Rate, locale: KnownLocale): string => {
  if (rate === "exempt") {
    return locale === "vi-VN" ? "KCT" : "exempt";
  }
  if (rate === "not-declared") {
    return locale === "vi-VN" ? "KKKNT" : "not declared";
  }
  return `${decimalText(rate.milliPercent, 3, locale, 0)}%`;
};

const monthNames = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  id: [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
};

export const formatDate = (
  iso: string,
  locale: KnownLocale,
  style: "numeric" | "long",
): string => {
  const [year = "", month = "", day = ""] = iso.split("-");
  const monthNumber = Number(month);
  if (style === "numeric") {
    return locales[locale].dateOrder === "dmy"
      ? `${day}/${month}/${year}`
      : `${month}/${day}/${year}`;
  }
  if (locale === "vi-VN") {
    return `ngày ${day} tháng ${month} năm ${year}`;
  }
  const names = locale === "id-ID" ? monthNames.id : monthNames.en;
  const name = names[monthNumber - 1] ?? "";
  return locale === "en-US"
    ? `${name} ${Number(day)}, ${year}`
    : `${Number(day)} ${name} ${year}`;
};

export const formatTaxId = (taxId: TaxId): string => {
  const { id } = taxId;
  if (taxId.country === "VN" && id.length === 13) {
    return `${id.slice(0, 10)}-${id.slice(10)}`;
  }
  if (taxId.country === "ID" && id.length === 15) {
    return `${id.slice(0, 2)}.${id.slice(2, 5)}.${id.slice(5, 8)}.${id[8]}-${id.slice(9, 12)}.${id.slice(12)}`;
  }
  if (taxId.country === "GB" && /^\d{9}$/.test(id)) {
    return `GB ${id.slice(0, 3)} ${id.slice(3, 7)} ${id.slice(7)}`;
  }
  if (taxId.country === "US" && id.length === 9) {
    return `${id.slice(0, 2)}-${id.slice(2)}`;
  }
  return id;
};
