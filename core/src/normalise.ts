import type {
  BankAccount,
  Country,
  CurrencyCode,
  Locale,
  Money,
  Quantity,
  Rate,
  TaxId,
  UnitPrice,
} from "./document.generated.ts";
import schema from "./document.schema.json" with { type: "json" };
import { currencies, ibanLength, locales, monthNumber } from "./reference.ts";

export type Reading<T> =
  | { kind: "ok"; value: T }
  | { kind: "ambiguous"; candidates: T[] }
  | { kind: "invalid"; reason: string };

export type Separators = { group: "." | ","; decimal: "," | "." };

export type Context = {
  locale: Locale;
  currency: CurrencyCode | null;
  country: Country;
  separators?: Separators | null;
};

export const textLimit = schema.$defs.Text.maxLength;

const ok = <T>(value: T): Reading<T> => ({ kind: "ok", value });

const invalid = <T>(reason: string): Reading<T> => ({
  kind: "invalid",
  reason,
});

const tooLong = (text: string): boolean =>
  text.length > textLimit && [...text].length > textLimit;

const longText = <T>(): Reading<T> =>
  invalid(`is longer than ${textLimit} characters`);

export const sameValue = (left: unknown, right: unknown): boolean => {
  if (
    typeof left !== "object" ||
    typeof right !== "object" ||
    left === null ||
    right === null
  ) {
    return left === right;
  }
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every(
      (key) =>
        Object.hasOwn(right, key) &&
        sameValue(
          (left as Record<string, unknown>)[key],
          (right as Record<string, unknown>)[key],
        ),
    )
  );
};

export const fromCandidates = <T>(
  candidates: T[],
  reason: string,
): Reading<T> => {
  const unique = candidates.filter(
    (candidate, index) =>
      candidates.findIndex((other) => sameValue(other, candidate)) === index,
  );
  const [only] = unique;
  if (only === undefined) {
    return invalid(reason);
  }
  return unique.length === 1
    ? ok(only)
    : { kind: "ambiguous", candidates: unique };
};

const invisible = /[\u00ad\u200b\u200c\u200d\u2060\ufeff]/gu;
const dashes = /[\u2010-\u2015\u2212]/gu;

export const cleanText = (text: string): string =>
  text
    .normalize("NFC")
    .replace(invisible, "")
    .replace(/\u00d0/gu, "\u0110")
    .replace(/\u00f0/gu, "\u0111");

export const exactText = (text: string): string => cleanText(text).trim();

const folded = (text: string): string => cleanText(text).toLowerCase();

const tidy = (text: string): string => exactText(text).replace(/\s+/gu, " ");

type Decimal = {
  whole: string;
  fraction: string;
  separator: "none" | "group" | "decimal";
  char: string;
};

const decimalReadings = (
  digits: string,
  maxFraction: number,
  threeDigitsGroup = false,
): Decimal[] => {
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
  const allZero = /^[0., ]+$/.test(digits);
  const shortFirst = first.length <= 3 && (!first.startsWith("0") || allZero);
  const readings: Decimal[] = [];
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
    others.length > 0 &&
    fraction.length !== 3 &&
    /^0*$/.test(fraction.slice(maxFraction));
  const groupsOnly =
    threeDigitsGroup && others.length === 0 && fraction.length === 3;
  if (
    last !== " " &&
    !groupsOnly &&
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

const separatorsOf = (context: Context): Separators | null =>
  context.separators ?? (context.locale ? locales[context.locale] : null);

const decided = (
  readings: Decimal[],
  digits: string,
  context: Context,
): Decimal[] => {
  const english = context.locale === "en-GB" || context.locale === "en-US";
  const kept = english
    ? readings.filter(
        (reading) => !(reading.separator === "decimal" && digits.includes(" ")),
      )
    : readings;
  const chosen = separatorsOf(context);
  if (kept.length < 2 || !chosen) {
    return kept;
  }
  const fitting = kept.filter((reading) =>
    reading.separator === "group"
      ? reading.char === chosen.group || reading.char === " "
      : reading.char === chosen.decimal,
  );
  return fitting.length > 0 ? fitting : kept;
};

const scaled = (
  reading: Decimal,
  digits: number,
  negative: boolean,
  limit = 999_999_999_999_999,
): number | null => {
  const written =
    `${reading.whole}${reading.fraction.padEnd(digits, "0")}`.replace(
      /^0+(?=\d)/,
      "",
    );
  const value = Number(written);
  if (value > limit) {
    return null;
  }
  return negative && value !== 0 ? -value : value;
};

const leadingZero = (reading: Decimal): boolean =>
  /^0\d/.test(reading.whole) && !/^0+$/.test(reading.whole);

type NumberCore = { digits: string; negative: boolean };

const numberCore = (raw: string): NumberCore | null => {
  let text = raw
    .replace(/[\s\u00a0\u202f\u2009]+/gu, " ")
    .replace(dashes, "-")
    .trim();
  let negative = false;
  const parenthesised = /^\((.*)\)$/u.exec(text);
  if (parenthesised) {
    negative = true;
    text = (parenthesised[1] ?? "").trim();
  }
  text = text.replace(/^[@=*:\s]+/u, "");
  while (text.endsWith("*") || text.endsWith(" ")) {
    text = text.slice(0, -1);
  }
  text = text.replace(/[.,]\s*-+$/u, "").trim();
  if (text.startsWith("-")) {
    negative = true;
    text = text.slice(1).trim();
  }
  if (/\d\s*-$/u.test(text)) {
    negative = true;
    text = text.replace(/\s*-$/u, "");
  }
  text = text.replace(/\s*[x×]$/u, "").replace(/(\d)\s*\.$/u, "$1");
  return /^\d(?:[\d., ]*\d)?$/u.test(text) ? { digits: text, negative } : null;
};

type Marker = { code: CurrencyCode; marker: string };

const markers: Marker[] = Object.entries(currencies)
  .flatMap(([code, currency]) =>
    currency.markers.map((marker) => ({ code: code as CurrencyCode, marker })),
  )
  .sort((left, right) => right.marker.length - left.marker.length);

const isLetter = (character: string | undefined): boolean =>
  character !== undefined && /\p{L}/u.test(character);

type Found = { rest: string; named: Marker[]; between: boolean };

const takeCurrency = (text: string): Found => {
  let rest = text;
  const named: Marker[] = [];
  let between = false;
  for (const found of markers) {
    let index = rest.indexOf(found.marker);
    while (index !== -1) {
      const end = index + found.marker.length;
      named.push(found);
      if (/\d/u.test(rest.slice(0, index)) && /\d/u.test(rest.slice(end))) {
        between = true;
      }
      rest = `${rest.slice(0, index)}${" ".repeat(found.marker.length)}${rest.slice(end)}`;
      index = rest.indexOf(found.marker, end);
    }
  }
  return { rest, named, between };
};

const currencyNamed = (named: Marker[]): CurrencyCode | null | "conflict" => {
  const codes = new Set(named.map((found) => found.code));
  const [only] = codes;
  return codes.size > 1 ? "conflict" : (only ?? null);
};

export const parseCurrency = (text: string): Reading<CurrencyCode> => {
  if (tooLong(text)) {
    return longText();
  }
  const named = currencyNamed(takeCurrency(folded(text)).named);
  if (named === "conflict") {
    return invalid("names more than one currency");
  }
  return named ? ok(named) : invalid("names no currency this project knows");
};

type NumberText =
  { core: NumberCore; currency: CurrencyCode } | { reason: string };

const numberText = (text: string, context: Context): NumberText => {
  const { rest, named, between } = takeCurrency(folded(text));
  if (between) {
    return { reason: "holds two numbers, or a currency between digits" };
  }
  const resolved = currencyNamed(named);
  if (resolved === "conflict") {
    return { reason: "names more than one currency" };
  }
  const currency = resolved ?? context.currency;
  if (!currency) {
    return { reason: "names no currency, and the document gives none" };
  }
  const core = numberCore(rest);
  return core ? { core, currency } : { reason: "is not an amount" };
};

export const parseAmount = (text: string, context: Context): Reading<Money> => {
  if (tooLong(text)) {
    return longText();
  }
  const read = numberText(text, context);
  if ("reason" in read) {
    return invalid(read.reason);
  }
  const { core, currency } = read;
  const digits = currencies[currency].minorDigits;
  const readings = decided(
    decimalReadings(core.digits, digits),
    core.digits,
    context,
  );
  return fromCandidates(
    readings.flatMap((reading) => {
      const minor = leadingZero(reading)
        ? null
        : scaled(reading, digits, core.negative);
      return minor === null ? [] : [{ minor, currency }];
    }),
    `is not an amount in ${currency}, which has ${digits} minor digits`,
  );
};

export const parseDiscount = (
  text: string,
  context: Context,
): Reading<Money> => {
  if (tooLong(text)) {
    return longText();
  }
  const reading = parseAmount(
    text.replace(/^\s*\(\s*[-\u2010-\u2015\u2212]\s*\)\s*/u, ""),
    context,
  );
  const positive = (money: Money): Money => ({
    ...money,
    minor: Math.abs(money.minor),
  });
  if (reading.kind === "ok") {
    return ok(positive(reading.value));
  }
  return reading.kind === "ambiguous"
    ? fromCandidates(reading.candidates.map(positive), "is not a discount")
    : reading;
};

export const parseUnitPrice = (
  text: string,
  context: Context,
): Reading<UnitPrice> => {
  if (tooLong(text)) {
    return longText();
  }
  const read = numberText(text, context);
  if ("reason" in read) {
    return invalid(read.reason.replace("an amount", "a unit price"));
  }
  const { core, currency } = read;
  const { threeDigitsGroup } = currencies[currency];
  const marks = core.digits.match(/[., ]/gu) ?? [];
  const [first] = marks;
  const last = marks[marks.length - 1];
  const chosen = separatorsOf(context);
  if (
    threeDigitsGroup &&
    first !== last &&
    /[.,]\d{3}$/u.test(core.digits) &&
    !(first === chosen?.group && last === chosen?.decimal)
  ) {
    return invalid(
      "ends in three digits after a mark that is not this document's decimal mark",
    );
  }
  const readings = decided(
    decimalReadings(core.digits, 6, threeDigitsGroup),
    core.digits,
    context,
  );
  return fromCandidates(
    readings.flatMap((reading) => {
      const micro = leadingZero(reading)
        ? null
        : scaled(reading, 6, core.negative, Number.MAX_SAFE_INTEGER);
      return micro === null ? [] : [{ micro, currency }];
    }),
    `is not a unit price in ${currency} with at most six decimals`,
  );
};

const withoutUnit = (text: string): string => {
  let end = text.length;
  if (text[end - 1] === ".") {
    end -= 1;
  }
  let start = end;
  while (start > 0 && isLetter(text[start - 1])) {
    start -= 1;
  }
  return start === end ? text : text.slice(0, start).trim();
};

export const parseQuantity = (
  text: string,
  context: Context,
): Reading<Quantity> => {
  if (tooLong(text)) {
    return longText();
  }
  const trimmed = folded(text)
    .trim()
    .replace(/^[×x*]\s*/u, "");
  const signless = "×*".includes(trimmed[trimmed.length - 1] ?? "")
    ? trimmed.slice(0, -1).trimEnd()
    : trimmed;
  const stripped = withoutUnit(signless);
  const core = numberCore(stripped);
  if (!core) {
    return invalid("is not a quantity");
  }
  const readings = decided(
    decimalReadings(core.digits, 3),
    core.digits,
    context,
  );
  return fromCandidates(
    readings.flatMap((reading) => {
      const milli = scaled(reading, 3, core.negative);
      return milli === null ? [] : [{ milli }];
    }),
    "is not a quantity with at most three decimals",
  );
};

export const parseRate = (text: string, context: Context): Reading<Rate> => {
  if (tooLong(text)) {
    return longText();
  }
  const lower = folded(text);
  const candidates: Rate[] = [];
  if (/(?<!\p{L})(?:kct|exempt)(?!\p{L})|không chịu thuế/u.test(lower)) {
    candidates.push("exempt");
  }
  if (/(?<!\p{L})(?:kkknt|not declared)(?!\p{L})|không kê khai/u.test(lower)) {
    candidates.push("not-declared");
  }
  let percent = lower.indexOf("%");
  while (percent !== -1) {
    const window = lower.slice(Math.max(0, percent - 24), percent);
    const written = /(\d+(?:[.,]\d+)*)\s*$/u.exec(window)?.[1];
    if (written) {
      const trimmed = written.replace(/([.,]\d{3})0+$/u, "$1");
      for (const reading of decided(
        decimalReadings(trimmed, 3),
        trimmed,
        context,
      )) {
        const milliPercent = scaled(reading, 3, false);
        if (milliPercent !== null && milliPercent <= 100_000) {
          candidates.push({ milliPercent });
        }
      }
    }
    percent = lower.indexOf("%", percent + 1);
  }
  return fromCandidates(
    candidates,
    "names no percentage up to 100 with at most three decimals, nor an exempt mark",
  );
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

const weekday =
  /^(?:thứ\s*(?:[2-7]|hai|ba|tư|năm|sáu|bảy)|chủ\s*nhật|cn|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tues|tue|wed|thurs|thur|thu|fri|sat|sun|senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu)\.?,?\s+/u;

const dateShape = /\d{4}|\d\s*[-/.]\s*\d/u;

const dateCore = (text: string): string => {
  let date = folded(text).replace(/\s+/gu, " ").trim();
  if (date.match(/\([^()]{0,40}\)/gu)?.some((part) => dateShape.test(part))) {
    return "";
  }
  date = date.replace(/\([^()]{0,40}\)/gu, " ");
  date = date.replace(/(\d)t(?=\d{1,2}:)/gu, "$1 ");
  date = date.replace(
    /(?<!\d)\d{1,2}[:h]\d{2}(?::\d{2})?(?:\s*(?:am|pm|a\.m\.|p\.m\.|sa|ch))?(?![\d\p{L}])/gu,
    " ",
  );
  if (dateShape.test(date.slice(0, date.lastIndexOf(":") + 1))) {
    return "";
  }
  date = date.slice(date.lastIndexOf(":") + 1);
  date = date.replace(/\s+/gu, " ").trim().replace(/[.,]$/u, "").trim();
  date = date.replace(weekday, "");
  date = date.replace(/^[^\d,]*,\s*/u, "");
  date = date.replace(/^(?:date|due|tanggal|tgl|ngày)\s*[.]?\s*/u, "");
  return date.replace(/\s*([/.-])\s*/gu, "$1");
};

export const parseDate = (text: string, context: Context): Reading<string> => {
  if (tooLong(text)) {
    return longText();
  }
  const date = dateCore(text);
  const reason = "is not a calendar date";
  const vietnamese =
    /^(\d{1,2})\s*tháng\s*(\d{1,2})\s*(?:năm|,)\s*(\d{4})$/u.exec(date);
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
  const joined = /^(\d{1,2})(\p{L}{3,9})(\d{4})$/u.exec(date);
  const dayMonth =
    joined ??
    /^(\d{1,2})(?:st|nd|rd|th)?[ \-./,]+(\p{L}+)\.?[ \-./,]+(\d{4}|\d{2})$/u.exec(
      date,
    );
  if (dayMonth) {
    const [, day, month = "", written = ""] = dayMonth;
    return fromCandidates(
      isoDate(fullYear(written), monthNumber(month), Number(day)),
      reason,
    );
  }
  const monthDay =
    /^(\p{L}+)\.?[ \-./]?(\d{1,2})(?:st|nd|rd|th)?,?[ \-./]?(\d{4})$/u.exec(
      date,
    );
  if (monthDay) {
    const [, month = "", day, year] = monthDay;
    return fromCandidates(
      isoDate(Number(year), monthNumber(month), Number(day)),
      reason,
    );
  }
  return invalid(reason);
};

export const normaliseName = (text: string): Reading<string> => {
  if (tooLong(text)) {
    return longText();
  }
  const name = tidy(text).toLowerCase();
  return name ? ok(name) : invalid("is empty");
};

export const normaliseIdentifier = (text: string): Reading<string> => {
  if (tooLong(text)) {
    return longText();
  }
  const identifier = tidy(text)
    .toUpperCase()
    .replace(/[\s\-./\\_#:]/gu, "");
  return identifier ? ok(identifier) : invalid("is empty");
};

export const parseTaxId = (text: string, context: Context): Reading<TaxId> => {
  if (tooLong(text)) {
    return longText();
  }
  const upper = cleanText(text).toUpperCase().replace(dashes, "-");
  if (
    context.country === "VN" &&
    /\d\s*-\s*\d/u.test(upper) &&
    !/(?<!\d)\d{10}\s*-\s*\d{3}(?!\d)/u.test(upper)
  ) {
    return invalid(
      "has a hyphen, and a Vietnamese tax number with one is ten digits, a hyphen and three",
    );
  }
  const runs = [
    ...upper.matchAll(/(?:GB\s?)?(?:GD|HA)?\d[\d\s./-]*\d|(?:GD|HA)\d{3}|\d/gu),
  ].map((run) => run[0].replace(/[\s./-]/gu, ""));
  if (new Set(runs.filter((run) => /\d{9}/u.test(run))).size > 1) {
    return invalid("holds two numbers");
  }
  let id: string;
  if (context.country) {
    id = runs[runs.length - 1] ?? "";
  } else {
    id = upper
      .slice(Math.max(upper.lastIndexOf(":"), upper.lastIndexOf("#")) + 1)
      .replace(/[\s./-]/gu, "");
  }
  let country = context.country;
  if (/^GB(?=\d|GD|HA)/u.test(id)) {
    country = "GB";
    id = id.slice(2);
  }
  return /^[0-9A-Z]{1,20}$/u.test(id) && /\d/u.test(id)
    ? ok({ country, id })
    : invalid("is not a tax number");
};

const otherCaption =
  /(?<!\p{L})(?:ref(?:erence)?|iban|bic|swift|sort\s*code|s\/c|acc(?:oun)?t?|a\/c|payment|nội\s+dung|a(?:\.\s?\/?|\s?\/\s?)n\.?|an\.?(?=\s+(?:pt|cv)(?!\p{L}))|atas\s+nama|chủ\s+(?:tk|tài\s+khoản))(?!\p{L}).*$/isu;
const leadingMarks = /^[\s,;:.|-]+/u;
const bankIntroduced = /^(?:(?:tại|at|di)(?!\p{L})[\s:.]*(?=\p{L})|bank\s*:)/iu;
const bankWord = /bank|ngân\s+hàng|(?<!\p{L})nh(?!\p{L})/iu;

const bankNameAfter = (rest: string): string | null => {
  const whole = tidy(rest.replace(otherCaption, "")).replace(leadingMarks, "");
  const bare = whole
    .replace(/^(?:\([^()]*\)|vnd|idr)/iu, "")
    .replace(leadingMarks, "");
  const text = [bare, whole].find(
    (part) => bankIntroduced.test(part) || bankWord.test(part),
  );
  if (text === undefined) {
    return null;
  }
  const name = text
    .replace(bankIntroduced, "")
    .replace(/[\s,;:.|(-]+$/u, "")
    .trim()
    .toLowerCase();
  return /\p{L}/u.test(name) ? name : null;
};

type Run = { number: string; start: number; end: number };

const digitRuns = (text: string): Run[] =>
  [...text.matchAll(/\d[\d .-]{4,}\d/gu)]
    .map((match) => ({
      number: match[0].replace(/[ .-]/gu, ""),
      start: match.index,
      end: match.index + match[0].length,
    }))
    .filter((run) => run.number.length >= 6 && run.number.length <= 20);

const ibanIn = (text: string): BankAccount | null => {
  for (const match of text.matchAll(/(?<![A-Za-z0-9])([A-Za-z]{2})(\d{2})/gu)) {
    const country = (match[1] ?? "").toUpperCase();
    const length = ibanLength(country);
    if (!length) {
      continue;
    }
    let number = "";
    let index = match.index;
    while (index < text.length && number.length < length) {
      const character = text[index] ?? "";
      if (/[A-Za-z0-9]/u.test(character)) {
        number += character.toUpperCase();
      } else if (
        character !== " " ||
        !/[A-Za-z0-9]/u.test(text[index + 1] ?? "")
      ) {
        break;
      }
      index += 1;
    }
    if (number.length === length && !/[A-Za-z0-9]/u.test(text[index] ?? "")) {
      return {
        scheme: "iban",
        country: country === "GB" ? "GB" : null,
        number,
        bankCode: null,
        bankName: bankNameAfter(text.slice(index)),
      };
    }
  }
  return null;
};

export const parseBankAccount = (
  text: string,
  context: Context,
): Reading<BankAccount> => {
  if (tooLong(text)) {
    return longText();
  }
  const clean = cleanText(text).replace(dashes, "-");
  const iban = ibanIn(clean);
  if (iban) {
    return ok(iban);
  }
  if (/(?<![A-Za-z])iban(?![A-Za-z])/iu.test(clean)) {
    return invalid("names an IBAN that does not have its country's length");
  }
  if (
    /^\s*(?:[a-z]+\d|\d+[a-z])/iu.test(clean) ||
    /(?<![\p{L}\d])[a-z]{2}\d{2}(?=[a-z\d]{10}| [a-z\d]{4}(?![a-z\d])| \d{4}|[a-z]{4} \d{4})/iu.test(
      clean,
    )
  ) {
    return invalid("begins like an IBAN and is not one");
  }
  const sortLabel = /(?:sort\s*code|s\/c)\D{0,6}(\d{6})(?!\d)/iu.exec(clean);
  const sortShape =
    /(?:(?:sort\s*code|s\/c)\D{0,6})?(?<!\d)(\d{2})[-. ](\d{2})[-. ](\d{2})(?!\d)/iu.exec(
      clean,
    );
  const sortAllowed =
    context.country === "GB" ||
    context.country === null ||
    /sort\s*code|s\/c/iu.test(clean);
  const sort = sortLabel ?? (sortAllowed ? sortShape : null);
  if (sort) {
    const code = sortLabel ? (sortLabel[1] ?? "") : sort.slice(1, 4).join("");
    const left = clean.replace(sort[0], " ");
    const accounts = digitRuns(left).filter((run) => run.number.length === 8);
    const [account] = accounts;
    return account && accounts.length === 1
      ? ok({
          scheme: "domestic",
          country: "GB",
          number: account.number,
          bankCode: code,
          bankName: bankNameAfter(left.slice(account.end)),
        })
      : invalid("has a sort code but no single eight-digit account");
  }
  const routing =
    /(?:routing(?:\s+transit)?(?:\s+number)?|transit\s+number|aba|rtn|rt)\s*#?\s*[:.]?\s*(\d{9})(?!\d)/iu.exec(
      clean,
    );
  const left = routing ? clean.replace(routing[0], " ") : clean;
  const runs = digitRuns(left);
  return fromCandidates(
    runs.map((run, index) => ({
      scheme: "domestic" as const,
      country: context.country,
      number: run.number,
      bankCode: routing?.[1] ?? null,
      bankName: bankNameAfter(left.slice(run.end, runs[index + 1]?.start)),
    })),
    "holds no account number",
  );
};

export const printedDecimals = (
  text: string,
  context: Context,
  maxFraction: number,
  threeDigitsGroup = false,
): number => {
  const core = tooLong(text)
    ? null
    : numberCore(withoutUnit(takeCurrency(folded(text)).rest.trim()));
  if (!core) {
    return 0;
  }
  const readings = decided(
    decimalReadings(core.digits, maxFraction, threeDigitsGroup),
    core.digits,
    context,
  );
  const [only] = readings;
  return readings.length === 1 && only?.separator === "decimal"
    ? only.fraction.length
    : 0;
};

export const documentSeparators = (
  texts: string[],
  textsWithThreeDecimals: string[] = [],
): Separators | null => {
  const styles = new Set<string>();
  const single = new Set<string>();
  let severalMarks = false;
  for (const [index, text] of [...texts, ...textsWithThreeDecimals].entries()) {
    const core = tooLong(text)
      ? null
      : numberCore(takeCurrency(folded(text)).rest);
    const digits = core?.digits.replace(/ /gu, "") ?? "";
    const marks = digits.match(/[.,]/gu) ?? [];
    const last = marks[marks.length - 1];
    if (!last) {
      continue;
    }
    const fraction = digits.slice(digits.lastIndexOf(last) + 1);
    if (marks.some((mark) => mark !== last)) {
      severalMarks = true;
      styles.add(last);
    } else if (marks.length > 1) {
      severalMarks = true;
      styles.add(last === "." ? "," : ".");
    } else if (fraction.length === 3 && index < texts.length) {
      single.add(last === "." ? "," : ".");
    } else if (fraction.length !== 3) {
      styles.add(last);
    }
  }
  if (!severalMarks) {
    single.forEach((style) => styles.add(style));
  }
  const [decimal] = styles;
  if (styles.size !== 1 || !decimal) {
    return null;
  }
  return decimal === "."
    ? { group: ",", decimal: "." }
    : { group: ".", decimal: "," };
};
