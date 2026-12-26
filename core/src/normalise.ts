import type {
  BankAccount,
  Country,
  CurrencyCode,
  Locale,
  Money,
  Quantity,
  Rate,
  TaxId,
} from "./document.generated.ts";
import { currencies, locales, months } from "./reference.ts";

export type Reading<T> =
  | { kind: "ok"; value: T }
  | { kind: "ambiguous"; candidates: T[] }
  | { kind: "invalid"; reason: string };

export type Context = {
  locale: Locale;
  currency: CurrencyCode | null;
  country: Country;
};

const ok = <T>(value: T): Reading<T> => ({ kind: "ok", value });

const invalid = <T>(reason: string): Reading<T> => ({
  kind: "invalid",
  reason,
});

export const fromCandidates = <T>(
  candidates: T[],
  reason: string,
): Reading<T> => {
  const keys = candidates.map((candidate) => JSON.stringify(candidate));
  const unique = candidates.filter(
    (_, index) => keys.indexOf(keys[index] ?? "") === index,
  );
  const [only] = unique;
  if (only === undefined) {
    return invalid(reason);
  }
  return unique.length === 1
    ? ok(only)
    : { kind: "ambiguous", candidates: unique };
};

const folded = (text: string): string => text.normalize("NFC").toLowerCase();

export const exactText = (text: string): string => text.normalize("NFC").trim();

const tidy = (text: string): string => exactText(text).replace(/\s+/gu, " ");

type Decimal = {
  whole: string;
  fraction: string;
  separator: "none" | "group" | "decimal";
  char: string;
};

const decimalReadings = (digits: string, maxFraction: number): Decimal[] => {
  const groups = digits.split(/[., ]/);
  const separators = digits.match(/[., ]/g) ?? [];
  if (!groups.every((group) => /^\d+$/.test(group))) {
    return [];
  }
  const [first = "", ...rest] = groups;
  const [firstSeparator] = separators;
  if (firstSeparator === undefined) {
    return [{ whole: digits, fraction: "", separator: "none", char: "" }];
  }
  const readings: Decimal[] = [];
  const shortFirst = first.length <= 3;
  if (
    shortFirst &&
    separators.every((separator) => separator === firstSeparator) &&
    rest.every((group) => group.length === 3)
  ) {
    readings.push({
      whole: groups.join(""),
      fraction: "",
      separator: "group",
      char: firstSeparator,
    });
  }
  const last = separators[separators.length - 1] ?? "";
  const others = separators.slice(0, -1);
  const fraction = groups[groups.length - 1] ?? "";
  const middle = groups.slice(1, -1);
  const zerosBeyond =
    others.length > 0 && /^0*$/.test(fraction.slice(maxFraction));
  if (
    last !== " " &&
    (fraction.length <= maxFraction || zerosBeyond) &&
    others.every(
      (separator) => separator !== last && separator === others[0],
    ) &&
    (others.length === 0 ||
      (shortFirst && middle.every((group) => group.length === 3)))
  ) {
    readings.push({
      whole: groups.slice(0, -1).join(""),
      fraction: fraction.slice(0, maxFraction),
      separator: "decimal",
      char: last,
    });
  }
  return readings;
};

const byLocale = (readings: Decimal[], locale: Locale): Decimal[] => {
  if (readings.length < 2 || locale === null) {
    return readings;
  }
  const { group, decimal } = locales[locale];
  const kept = readings.filter((reading) =>
    reading.separator === "group"
      ? reading.char === group || reading.char === " "
      : reading.char === decimal,
  );
  return kept.length > 0 ? kept : readings;
};

const scaled = (
  reading: Decimal,
  digits: number,
  negative: boolean,
): number | null => {
  const written =
    `${reading.whole}${reading.fraction.padEnd(digits, "0")}`.replace(
      /^0+(?=\d)/,
      "",
    );
  if (written.length > 15) {
    return null;
  }
  const value = Number(written);
  return negative && value !== 0 ? -value : value;
};

type NumberCore = { digits: string; negative: boolean };

const numberCore = (raw: string): NumberCore | null => {
  let text = raw.replace(/[\s\u00a0\u202f\u2009]+/gu, " ").trim();
  let negative = false;
  const parenthesised = /^\((.*)\)$/u.exec(text);
  if (parenthesised) {
    negative = true;
    text = (parenthesised[1] ?? "").trim();
  }
  text = text
    .replace(/^[\s:]+/u, "")
    .replace(/[.,]\s*[-–—]+$/u, "")
    .trim();
  if (/^[-−]/u.test(text)) {
    negative = true;
    text = text.slice(1).trim();
  }
  return /^\d(?:[\d., ]*\d)?$/u.test(text) ? { digits: text, negative } : null;
};

const currencyMarkers = Object.entries(currencies)
  .flatMap(([code, currency]) =>
    currency.markers.map((marker) => ({ code: code as CurrencyCode, marker })),
  )
  .concat([{ code: "IDR", marker: "rp." }])
  .sort((left, right) => right.marker.length - left.marker.length);

const takeCurrency = (
  text: string,
): { rest: string; named: CurrencyCode[] } => {
  let rest = text;
  const named = new Set<CurrencyCode>();
  for (const { code, marker } of currencyMarkers) {
    if (rest.includes(marker)) {
      named.add(code);
      rest = rest.split(marker).join(" ");
    }
  }
  return { rest, named: [...named] };
};

export const parseCurrency = (text: string): Reading<CurrencyCode> => {
  const { named } = takeCurrency(folded(text));
  if (named.length > 1) {
    return invalid("names more than one currency");
  }
  const [code] = named;
  return code ? ok(code) : invalid("names no currency this project knows");
};

export const parseAmount = (text: string, context: Context): Reading<Money> => {
  const { rest, named } = takeCurrency(folded(text));
  if (named.length > 1) {
    return invalid("names more than one currency");
  }
  const currency = named[0] ?? context.currency;
  if (!currency) {
    return invalid("names no currency, and the document gives none");
  }
  const core = numberCore(rest);
  if (!core) {
    return invalid("is not an amount");
  }
  const digits = currencies[currency].minorDigits;
  const readings = byLocale(
    decimalReadings(core.digits, digits),
    context.locale,
  );
  return fromCandidates(
    readings.flatMap((reading) => {
      const minor = scaled(reading, digits, core.negative);
      return minor === null ? [] : [{ minor, currency }];
    }),
    `is not an amount in ${currency}, which has ${digits} minor digits`,
  );
};

export const parseQuantity = (
  text: string,
  context: Context,
): Reading<Quantity> => {
  const stripped = folded(text)
    .replace(/^\s*[×x*]\s*/u, "")
    .replace(/\s*[×x*]\s*$/u, "")
    .replace(/\s*\p{L}+\.?\s*$/u, "");
  const core = numberCore(stripped);
  if (!core) {
    return invalid("is not a quantity");
  }
  const readings = byLocale(decimalReadings(core.digits, 3), context.locale);
  return fromCandidates(
    readings.flatMap((reading) => {
      const milli = scaled(reading, 3, core.negative);
      return milli === null ? [] : [{ milli }];
    }),
    "is not a quantity with at most three decimals",
  );
};

export const parseRate = (text: string, context: Context): Reading<Rate> => {
  const found = [...folded(text).matchAll(/(\d+(?:[.,]\d+)?)\s*%/gu)];
  const candidates = found.flatMap((match) =>
    byLocale(decimalReadings(match[1] ?? "", 2), context.locale).flatMap(
      (reading) => {
        const basisPoints = scaled(reading, 2, false);
        return basisPoints !== null && basisPoints <= 10_000
          ? [{ basisPoints }]
          : [];
      },
    ),
  );
  return fromCandidates(candidates, "names no percentage");
};

const pad = (value: number): string => String(value).padStart(2, "0");

const isoDate = (year: number, month: number, day: number): string[] => {
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1) {
    return [];
  }
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day > days ? [] : [`${year}-${pad(month)}-${pad(day)}`];
};

const fullYear = (written: string): number =>
  written.length === 2 ? 2000 + Number(written) : Number(written);

const monthOf = (name: string): number => months[name.replace(/\.$/u, "")] ?? 0;

export const parseDate = (text: string, context: Context): Reading<string> => {
  const date = folded(text)
    .replace(/\s+/gu, " ")
    .trim()
    .replace(/^(?:date|tanggal|tgl)\s*[:.]?\s*/u, "");
  const reason = "is not a calendar date";
  const vietnamese =
    /^(?:ngày\s*)?(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{4})$/u.exec(date);
  if (vietnamese) {
    const [, day, month, year] = vietnamese;
    return fromCandidates(
      isoDate(Number(year), Number(month), Number(day)),
      reason,
    );
  }
  const yearFirst = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/u.exec(date);
  if (yearFirst) {
    const [, year, month, day] = yearFirst;
    return fromCandidates(
      isoDate(Number(year), Number(month), Number(day)),
      reason,
    );
  }
  const numeric = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/u.exec(date);
  if (numeric) {
    const [, first = "", second = "", written = ""] = numeric;
    const year = fullYear(written);
    const dayFirst = isoDate(year, Number(second), Number(first));
    const monthFirst = isoDate(year, Number(first), Number(second));
    const order = context.locale ? locales[context.locale].dateOrder : null;
    const both = [...dayFirst, ...monthFirst];
    if (new Set(both).size === 2 && order) {
      return fromCandidates(order === "dmy" ? dayFirst : monthFirst, reason);
    }
    return fromCandidates(both, reason);
  }
  const dayMonth =
    /^(\d{1,2})(?:st|nd|rd|th)?[ \-./,]+(\p{L}+\.?)[ \-./,]+(\d{4}|\d{2})$/u.exec(
      date,
    );
  if (dayMonth) {
    const [, day, month = "", written = ""] = dayMonth;
    return fromCandidates(
      isoDate(fullYear(written), monthOf(month), Number(day)),
      reason,
    );
  }
  const monthDay =
    /^(\p{L}+\.?)[ \-./]+(\d{1,2})(?:st|nd|rd|th)?,?[ \-./]+(\d{4})$/u.exec(
      date,
    );
  if (monthDay) {
    const [, month = "", day, year] = monthDay;
    return fromCandidates(
      isoDate(Number(year), monthOf(month), Number(day)),
      reason,
    );
  }
  return invalid(reason);
};

export const normaliseName = (text: string): Reading<string> => {
  const name = tidy(text).toLowerCase();
  return name ? ok(name) : invalid("is empty");
};

export const normaliseIdentifier = (text: string): Reading<string> => {
  const identifier = tidy(text)
    .toUpperCase()
    .replace(/[\s\-./\\_#:]/gu, "");
  return identifier ? ok(identifier) : invalid("is empty");
};

const taxLabel =
  /^(?:mãsốthuế|masothue|mst|npwp|gstin|gst|vatregistrationnumber|vatregno|vatreg|vatno|vat|ein|taxid|tin)/u;

export const parseTaxId = (text: string, context: Context): Reading<TaxId> => {
  let id = folded(text)
    .replace(/[\s.\-/:]/gu, "")
    .replace(taxLabel, "")
    .toUpperCase();
  let country = context.country;
  if (/^GB(?=\d|GD|HA)/u.test(id)) {
    country = "GB";
    id = id.slice(2);
  }
  return /^[0-9A-Z]{1,20}$/u.test(id) && /\d/u.test(id)
    ? ok({ country, id })
    : invalid("is not a tax number");
};

const ibanLengths: Record<string, number> = {
  GB: 22,
  IE: 22,
  DE: 22,
  FR: 27,
  NL: 18,
  BE: 16,
  ES: 24,
  IT: 27,
};

const sortCode = /\b(\d{2})[- ](\d{2})[- ](\d{2})\b/u;

const digitRuns = (text: string): string[] =>
  [...text.matchAll(/\d[\d -]{4,}\d/gu)]
    .map((match) => match[0].replace(/[ -]/gu, ""))
    .filter((run) => run.length >= 6 && run.length <= 20);

export const parseBankAccount = (
  text: string,
  context: Context,
): Reading<BankAccount> => {
  const upper = text.normalize("NFC").toUpperCase();
  for (const match of upper.matchAll(
    /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]){10,30}\b/gu,
  )) {
    const number = match[0].replace(/ /gu, "");
    const country = number.slice(0, 2);
    if (ibanLengths[country] === number.length) {
      return ok({
        scheme: "iban",
        country: country === "GB" ? "GB" : null,
        number,
        bankCode: null,
      });
    }
  }
  const sort = sortCode.exec(upper);
  if (sort) {
    const accounts = digitRuns(upper.replace(sortCode, " ")).filter(
      (run) => run.length === 8,
    );
    const [account] = accounts;
    return account && accounts.length === 1
      ? ok({
          scheme: "domestic",
          country: "GB",
          number: account,
          bankCode: sort.slice(1, 4).join(""),
        })
      : invalid("has a sort code but no single eight-digit account");
  }
  const routing = /\b(?:ROUTING|ABA|RTN)\D{0,12}(\d{9})\b/u.exec(upper);
  const runs = digitRuns(
    routing ? upper.replace(routing[1] ?? "", " ") : upper,
  );
  return fromCandidates(
    runs.map((number) => ({
      scheme: "domestic" as const,
      country: context.country,
      number,
      bankCode: routing?.[1] ?? null,
    })),
    "holds no account number",
  );
};
