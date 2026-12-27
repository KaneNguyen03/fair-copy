import { describe, expect, it } from "vitest";
import type { CurrencyCode, Locale } from "./document.generated.ts";
import {
  formatAmount,
  formatDate,
  formatQuantity,
  formatRate,
  formatTaxId,
  formatUnitPrice,
} from "./format.ts";
import {
  bankAccountHolds,
  taxIdCheckDigitHolds,
  taxIdWellFormed,
} from "./check-digits.ts";
import {
  type Context,
  documentSeparators,
  normaliseIdentifier,
  normaliseName,
  parseAmount,
  parseBankAccount,
  parseCurrency,
  parseDate,
  parseDiscount,
  parseQuantity,
  parseRate,
  parseTaxId,
  parseUnitPrice,
  type Reading,
  type Separators,
  textLimit,
} from "./normalise.ts";
import {
  currencies,
  ibanLength,
  type KnownLocale,
  locales,
  monthNumber,
  ownValue,
} from "./reference.ts";
import { readField } from "./rules.ts";
import { errorsAgainst } from "./schema-check.ts";

const vietnam: Context = { locale: "vi-VN", currency: "VND", country: "VN" };
const indonesia: Context = { locale: "id-ID", currency: "IDR", country: "ID" };
const britain: Context = { locale: "en-GB", currency: "GBP", country: "GB" };
const america: Context = { locale: "en-US", currency: "USD", country: "US" };
const unknown: Context = { locale: null, currency: null, country: null };

const money = (minor: number, currency: CurrencyCode) => ({
  kind: "ok",
  value: { minor, currency },
});

describe("the two tests the plan names", () => {
  it('reads "1.234.567 ₫" as more than a million dong', () => {
    expect(parseAmount("1.234.567 ₫", vietnam)).toEqual(
      money(1_234_567, "VND"),
    );
  });

  it('reads "1,234.56" as more than a thousand', () => {
    expect(parseAmount("1,234.56", america)).toEqual(money(123_456, "USD"));
    expect(parseAmount("1,234.56", britain)).toEqual(money(123_456, "GBP"));
  });
});

describe("minor digits come from the currency", () => {
  it("scales dong by one and rupiah by a hundred", () => {
    expect(currencies.VND.minorDigits).toBe(0);
    expect(currencies.IDR.minorDigits).toBe(2);
    expect(parseAmount("1.234.567", vietnam)).toEqual(money(1_234_567, "VND"));
    expect(parseAmount("1.234.567", indonesia)).toEqual(
      money(123_456_700, "IDR"),
    );
  });

  it("refuses a decimal part the currency does not have", () => {
    expect(parseAmount("12,5 ₫", vietnam).kind).toBe("invalid");
    expect(parseAmount("1.234,56", vietnam).kind).toBe("invalid");
  });
});

describe("a text read in two ways is ambiguous unless the locale or the document decides", () => {
  it("leaves a numeric date ambiguous with no locale, and lets the locale decide", () => {
    expect(parseDate("03/04/2026", unknown)).toEqual({
      kind: "ambiguous",
      candidates: ["2026-04-03", "2026-03-04"],
    });
    expect(parseDate("03/04/2026", britain)).toEqual({
      kind: "ok",
      value: "2026-04-03",
    });
    expect(parseDate("03/04/2026", america)).toEqual({
      kind: "ok",
      value: "2026-03-04",
    });
  });

  it("needs no locale when only one reading is a date or both are the same day", () => {
    expect(parseDate("13/04/2026", unknown)).toEqual({
      kind: "ok",
      value: "2026-04-13",
    });
    expect(parseDate("04/13/2026", unknown)).toEqual({
      kind: "ok",
      value: "2026-04-13",
    });
    expect(parseDate("04/04/2026", unknown)).toEqual({
      kind: "ok",
      value: "2026-04-04",
    });
  });

  it('leaves "1.234" and "1,000" ambiguous as quantities with no locale', () => {
    expect(parseQuantity("1.234", unknown)).toEqual({
      kind: "ambiguous",
      candidates: [{ milli: 1_234_000 }, { milli: 1_234 }],
    });
    expect(parseQuantity("1,000", unknown).kind).toBe("ambiguous");
    expect(parseQuantity("1.234", vietnam)).toEqual({
      kind: "ok",
      value: { milli: 1_234_000 },
    });
    expect(parseQuantity("1.234", america)).toEqual({
      kind: "ok",
      value: { milli: 1_234 },
    });
  });

  it("lets the currency decide an amount whose other reading has too many decimals", () => {
    expect(parseAmount("1,000", vietnam)).toEqual(money(1_000, "VND"));
    expect(parseAmount("1.234", britain)).toEqual(money(123_400, "GBP"));
    expect(parseAmount("45,500", indonesia)).toEqual(money(4_550_000, "IDR"));
  });

  it("refuses an amount with no currency, or with two", () => {
    expect(parseAmount("45.500", unknown)).toEqual({
      kind: "invalid",
      reason: "names no currency, and the document gives none",
    });
    expect(parseAmount("£10 / $13", unknown).kind).toBe("invalid");
  });
});

describe("texts that stay refused", () => {
  it.each([
    ["31/04/2026", britain],
    ["29/02/2026", britain],
    ["15 Foo 2026", britain],
    ["12,5 ₫", vietnam],
    ["1.234.56", america],
    ["12 34", britain],
    ["about ten pounds", britain],
  ] as const)("refuses %j", (text, context) => {
    const reading = /\d{4}|foo/i.test(text)
      ? parseDate(text, context)
      : parseAmount(text, context);
    expect(reading.kind).toBe("invalid");
  });
});

describe("other normalisers", () => {
  it("reads quantities with units and multiplication signs", () => {
    expect(parseQuantity("x2", indonesia)).toEqual({
      kind: "ok",
      value: { milli: 2_000 },
    });
    expect(parseQuantity("3 pcs", britain)).toEqual({
      kind: "ok",
      value: { milli: 3_000 },
    });
    expect(parseQuantity("2,5 kg", vietnam)).toEqual({
      kind: "ok",
      value: { milli: 2_500 },
    });
    expect(parseQuantity("1.5", america)).toEqual({
      kind: "ok",
      value: { milli: 1_500 },
    });
  });

  it("reads tax rates in thousandths of a per cent, and the two Vietnamese words", () => {
    expect(parseRate("VAT 20%", britain)).toEqual({
      kind: "ok",
      value: { milliPercent: 20_000 },
    });
    expect(parseRate("Thuế suất: 8%", vietnam)).toEqual({
      kind: "ok",
      value: { milliPercent: 8_000 },
    });
    expect(parseRate("17,5 %", vietnam)).toEqual({
      kind: "ok",
      value: { milliPercent: 17_500 },
    });
    expect(parseRate("PPN 12% x 11/12", indonesia)).toEqual({
      kind: "ok",
      value: { milliPercent: 12_000 },
    });
    expect(parseRate("KCT", vietnam)).toEqual({ kind: "ok", value: "exempt" });
    expect(parseRate("8.875%", america)).toEqual({
      kind: "ok",
      value: { milliPercent: 8_875 },
    });
    expect(parseRate("10% or 8%", vietnam).kind).toBe("ambiguous");
  });

  it("reads currencies from their signs and codes", () => {
    expect(parseCurrency("VNĐ")).toEqual({ kind: "ok", value: "VND" });
    expect(parseCurrency("Rp")).toEqual({ kind: "ok", value: "IDR" });
    expect(parseCurrency("£")).toEqual({ kind: "ok", value: "GBP" });
    expect(parseCurrency("US$")).toEqual({ kind: "ok", value: "USD" });
    expect(parseCurrency("yen").kind).toBe("invalid");
  });

  it("case-folds names and strips separators from identifiers", () => {
    expect(normaliseName("  Công ty  TNHH Mẫu ")).toEqual({
      kind: "ok",
      value: "công ty tnhh mẫu",
    });
    expect(normaliseIdentifier("INV-2026/0042")).toEqual({
      kind: "ok",
      value: "INV20260042",
    });
    expect(normaliseName("   ").kind).toBe("invalid");
  });

  it("reads tax numbers with their labels and separators", () => {
    expect(parseTaxId("MST: 0100233488", vietnam)).toEqual({
      kind: "ok",
      value: { country: "VN", id: "0100233488" },
    });
    expect(parseTaxId("GB 980 7806 84", unknown)).toEqual({
      kind: "ok",
      value: { country: "GB", id: "980780684" },
    });
    expect(parseTaxId("01.312.166.0-091.000", indonesia)).toEqual({
      kind: "ok",
      value: { country: "ID", id: "013121660091000" },
    });
  });

  it("reads IBANs, sort codes, routing numbers and plain account numbers", () => {
    expect(
      parseBankAccount("IBAN GB82 WEST 1234 5698 7654 32", britain),
    ).toEqual({
      kind: "ok",
      value: {
        scheme: "iban",
        country: "GB",
        number: "GB82WEST12345698765432",
        bankCode: null,
        bankName: null,
      },
    });
    expect(
      parseBankAccount("Sort code 12-34-56 Account 12345678", britain),
    ).toEqual({
      kind: "ok",
      value: {
        scheme: "domestic",
        country: "GB",
        number: "12345678",
        bankCode: "123456",
        bankName: null,
      },
    });
    expect(
      parseBankAccount("Routing 111000025 Account 000123456789", america),
    ).toEqual({
      kind: "ok",
      value: {
        scheme: "domestic",
        country: "US",
        number: "000123456789",
        bankCode: "111000025",
        bankName: null,
      },
    });
    expect(parseBankAccount("STK 0071 0012 3456 7", vietnam)).toEqual({
      kind: "ok",
      value: {
        scheme: "domestic",
        country: "VN",
        number: "0071001234567",
        bankCode: null,
        bankName: null,
      },
    });
    expect(
      parseBankAccount("STK 0071 0012 3456 7 - Ngân hàng Alpha", vietnam),
    ).not.toEqual(
      parseBankAccount("STK 0071 0012 3456 7 - Ngân hàng Beta", vietnam),
    );
    expect(parseBankAccount("1234567890 or 9876543210", vietnam).kind).toBe(
      "ambiguous",
    );
  });
});

describe("check digits, on numbers their own references publish", () => {
  it.each([
    [{ country: "VN", id: "0100233488" }, true],
    [{ country: "VN", id: "0314409058002" }, true],
    [{ country: "VN", id: "0100233480" }, false],
    [{ country: "ID", id: "013121660091000" }, true],
    [{ country: "ID", id: "016090524017000" }, true],
    [{ country: "ID", id: "013121661091000" }, false],
    [{ country: "GB", id: "980780684" }, true],
    [{ country: "GB", id: "802311781" }, false],
  ] as const)("%j holds its check digit: %s", (taxId, holds) => {
    expect(taxIdCheckDigitHolds(taxId)).toBe(holds);
  });

  it("has no check digit for an American EIN or a Vietnamese personal number", () => {
    expect(taxIdCheckDigitHolds({ country: "US", id: "123456789" })).toBeNull();
    expect(
      taxIdCheckDigitHolds({ country: "VN", id: "001099012345" }),
    ).toBeNull();
    expect(taxIdWellFormed({ country: "VN", id: "12345" })).toBe(false);
  });

  it("checks IBANs and routing numbers", () => {
    const account = {
      scheme: "iban",
      country: "GB",
      bankCode: null,
      bankName: null,
    } as const;
    expect(
      bankAccountHolds({ ...account, number: "GB82WEST12345698765432" }),
    ).toBe(true);
    expect(
      bankAccountHolds({ ...account, number: "GB83WEST12345698765432" }),
    ).toBe(false);
    const routed = {
      scheme: "domestic",
      country: "US",
      number: "000123456789",
      bankName: null,
    } as const;
    expect(bankAccountHolds({ ...routed, bankCode: "111000025" })).toBe(true);
    expect(bankAccountHolds({ ...routed, bankCode: "112000025" })).toBe(false);
  });
});

describe("the document's own amounts decide the separator when all of them agree", () => {
  it("reads a weight on a Vietnamese paper that groups with commas", () => {
    const commas = documentSeparators(["40,000", "50,000.00", "1,250,000"]);
    expect(commas).toEqual({ group: ",", decimal: "." });
    expect(parseQuantity("1.250", { ...vietnam, separators: commas })).toEqual({
      kind: "ok",
      value: { milli: 1_250 },
    });
    expect(parseQuantity("1.250", vietnam)).toEqual({
      kind: "ok",
      value: { milli: 1_250_000 },
    });
  });

  it("counts one mark before three digits as a group, except in a unit price in pounds, dollars or euros", () => {
    expect(documentSeparators(["40,000", "50,000"])).toEqual({
      group: ",",
      decimal: ".",
    });
    expect(documentSeparators(["£3,750"], ["£1.459"])).toEqual({
      group: ",",
      decimal: ".",
    });
    expect(documentSeparators(["£3,750", "£1,250"], ["£12,50"])).toBeNull();
  });

  it("gives no evidence when the amounts disagree", () => {
    expect(documentSeparators(["1.250.000", "1,250,000"])).toBeNull();
    expect(documentSeparators(["40,000", "50.000"])).toBeNull();
    expect(documentSeparators([])).toBeNull();
  });
});

describe("a discount and a unit price have their own readers", () => {
  it("records a discount as a positive amount whatever sign or bracket the paper prints", () => {
    for (const text of ["-5.000", "(5.000)", "5.000-", "(-) 5.000", "5.000"]) {
      expect(parseDiscount(text, indonesia)).toEqual(money(500_000, "IDR"));
    }
  });

  it("reads three decimals after the locale's mark as decimals in pounds, dollars and euros, and as a group in dong and rupiah", () => {
    expect(parseUnitPrice("£1.459", britain)).toEqual({
      kind: "ok",
      value: { micro: 1_459_000, currency: "GBP" },
    });
    expect(parseUnitPrice("1.459", vietnam)).toEqual({
      kind: "ok",
      value: { micro: 1_459_000_000, currency: "VND" },
    });
    expect(parseUnitPrice("4.545,45", vietnam)).toEqual({
      kind: "ok",
      value: { micro: 4_545_450_000, currency: "VND" },
    });
    expect(parseAmount("£1.459", britain)).toEqual(money(145_900, "GBP"));
  });
});

const prototypeKeys = [
  "constructor",
  "toString",
  "__proto__",
  "hasOwnProperty",
  "valueOf",
];

describe("a text never picks a key that a table does not own", () => {
  it.each(prototypeKeys)("%s", (key) => {
    expect(monthNumber(key)).toBe(0);
    expect(ibanLength(key)).toBeUndefined();
    expect(ownValue({ known: 1 }, key)).toBeUndefined();
    expect(parseDate(`12 ${key} 2024`, britain).kind).toBe("invalid");
    expect(parseDate(`${key} 12, 2024`, america).kind).toBe("invalid");
    expect(parseCurrency(key).kind).toBe("invalid");
    expect(readField(key, "12", vietnam, [])).toMatchObject({
      issue: "invalid",
      reason: "has no normaliser",
    });
  });
});

const parsers: [string, (text: string) => Reading<unknown>][] = [
  ["parseAmount", (text) => parseAmount(text, vietnam)],
  ["parseDiscount", (text) => parseDiscount(text, vietnam)],
  ["parseUnitPrice", (text) => parseUnitPrice(text, britain)],
  ["parseQuantity", (text) => parseQuantity(text, britain)],
  ["parseRate", (text) => parseRate(text, britain)],
  ["parseDate", (text) => parseDate(text, britain)],
  ["parseTaxId", (text) => parseTaxId(text, britain)],
  ["parseBankAccount", (text) => parseBankAccount(text, britain)],
  ["parseCurrency", (text) => parseCurrency(text)],
  ["normaliseName", (text) => normaliseName(text)],
  ["normaliseIdentifier", (text) => normaliseIdentifier(text)],
];

const worstShapes = (length: number): string[] => [
  `${" ".repeat(length - 1)}1`,
  "1".repeat(length),
  "1%".repeat(length / 2),
  "1.".repeat(length / 2),
  "*".repeat(length),
  `${"1 ".repeat(length / 2 - 1)}xx`,
  `${"1".repeat(length - 2)}x.`,
  `${"ab".repeat(length / 2 - 1)}1x`,
  `1234567 ${",".repeat(length - 8)}`,
  `1234567 ${", ".repeat(length / 2 - 4)}`,
];

declare const process: { cpuUsage: () => { user: number; system: number } };

const processorMilliseconds = (): number => {
  const { user, system } = process.cpuUsage();
  return (user + system) / 1_000;
};

describe("every parser refuses a text longer than the schema's own limit, and never backtracks", () => {
  it.each(parsers)(
    "%s refuses 100,000 characters as invalid within a second of processor time",
    (_, parse) => {
      const started = processorMilliseconds();
      for (const text of worstShapes(100_000)) {
        expect(parse(text)).toEqual({
          kind: "invalid",
          reason: `is longer than ${textLimit} characters`,
        });
      }
      expect(processorMilliseconds() - started).toBeLessThan(1_000);
    },
  );

  it.each(parsers)(
    "%s reads the worst shapes at the limit within half a second of processor time",
    (_, parse) => {
      const started = processorMilliseconds();
      for (const text of worstShapes(textLimit)) {
        parse(text);
      }
      expect(processorMilliseconds() - started).toBeLessThan(500);
    },
  );
});

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
};

const localeCurrencies: [KnownLocale, CurrencyCode][] = [
  ["vi-VN", "VND"],
  ["id-ID", "IDR"],
  ["en-GB", "GBP"],
  ["en-US", "USD"],
];

const firstDay = Date.UTC(1900, 0, 1);
const lastDay = Date.UTC(2100, 11, 31);

describe("property: a value formatted in a locale reads back as itself", () => {
  const random = seeded(20_261_226);
  const below = (limit: number) => Math.floor(random() * limit);

  it.each(localeCurrencies)("in %s with %s", (locale, currency) => {
    const context: Context = {
      locale,
      currency,
      country: locales[locale].country,
    };
    for (let round = 0; round < 400; round += 1) {
      const minor = below(10 ** below(13)) * (below(4) === 0 ? -1 : 1);
      const value = { minor: Object.is(minor, -0) ? 0 : minor, currency };
      expect(
        parseAmount(formatAmount(value, locale), {
          ...context,
          currency: null,
        }),
      ).toEqual({ kind: "ok", value });
      expect(parseAmount(formatAmount(value, locale, false), context)).toEqual({
        kind: "ok",
        value,
      });
      const day = new Date(
        firstDay + below((lastDay - firstDay) / 86_400_000 + 1) * 86_400_000,
      )
        .toISOString()
        .slice(0, 10);
      for (const style of ["numeric", "long"] as const) {
        expect(parseDate(formatDate(day, locale, style), context)).toEqual({
          kind: "ok",
          value: day,
        });
      }
      const quantity = { milli: below(10 ** below(9)) };
      expect(parseQuantity(formatQuantity(quantity, locale), context)).toEqual({
        kind: "ok",
        value: quantity,
      });
      const rate = { milliPercent: below(100_001) };
      expect(parseRate(formatRate(rate, locale), context)).toEqual({
        kind: "ok",
        value: rate,
      });
      const grain = currencies[currency].threeDigitsGroup ? 10_000 : 1;
      const price = {
        micro: below(10 ** below(grain === 1 ? 13 : 11)) * grain,
        currency,
      };
      expect(parseUnitPrice(formatUnitPrice(price, locale), context)).toEqual({
        kind: "ok",
        value: price,
      });
    }
  });

  it("reads formatted tax numbers and the two rate words back", () => {
    for (const taxId of [
      { country: "VN", id: "0100233488" },
      { country: "VN", id: "0314409058002" },
      { country: "ID", id: "013121660091000" },
      { country: "GB", id: "980780684" },
      { country: "US", id: "123456789" },
    ] as const) {
      const context: Context = {
        locale: null,
        currency: null,
        country: taxId.country,
      };
      expect(parseTaxId(formatTaxId(taxId), context)).toEqual({
        kind: "ok",
        value: taxId,
      });
    }
    for (const locale of ["vi-VN", "en-GB"] as const) {
      for (const rate of ["exempt", "not-declared"] as const) {
        expect(parseRate(formatRate(rate, locale), unknown)).toEqual({
          kind: "ok",
          value: rate,
        });
      }
    }
  });
});

const allLocales: Locale[] = [null, "vi-VN", "id-ID", "en-GB", "en-US"];
const allCurrencies: CurrencyCode[] = ["VND", "IDR", "GBP", "USD", "EUR"];
const allSeparators: (Separators | null)[] = [
  null,
  { group: ".", decimal: "," },
  { group: ",", decimal: "." },
];

const schemaShape: [
  string,
  string,
  (text: string, context: Context) => Reading<unknown>,
][] = [
  ["parseAmount", "Money", parseAmount],
  ["parseDiscount", "Money", parseDiscount],
  ["parseUnitPrice", "UnitPrice", parseUnitPrice],
  ["parseQuantity", "Quantity", parseQuantity],
  ["parseRate", "Rate", parseRate],
  ["parseDate", "IsoDate", parseDate],
  ["parseTaxId", "TaxId", parseTaxId],
  ["parseBankAccount", "BankAccount", parseBankAccount],
  ["parseCurrency", "CurrencyCode", (text) => parseCurrency(text)],
  ["normaliseName", "Text", (text) => normaliseName(text)],
  ["normaliseIdentifier", "Text", (text) => normaliseIdentifier(text)],
];

const propertyTimeLimit = 180_000;

describe("property: every reading of any string fits the schema", () => {
  const random = seeded(7);
  const pool = [
    ..."0123456789.,-–—−()%/: x×*@=$£€₫đĐÐRrpPVNDdIBAN#\u00a0\u202f\u200b\u00ad\t\n",
    "tháng",
    "năm",
    "ngày",
    "Ngày (Date)",
    "Mei",
    "Nopember",
    "April",
    "Thứ 7, ",
    "14:30",
    "PM",
    "GB",
    "GB29 NWBK",
    "BIC",
    "Sort code",
    "Rp.",
    "VNĐ",
    "US $",
    "(-)",
    "KCT",
    "kg",
    "m²",
    "constructor",
    "__proto__",
    "toString",
    "🧾",
    "\u0301",
    "9".repeat(40),
    "0".repeat(12),
  ];
  const text = () =>
    Array.from(
      { length: Math.floor(random() * 300) },
      () => pool[Math.floor(random() * pool.length)],
    ).join("");

  it(
    "for ten thousand strings of up to 300 pieces, in every locale and currency",
    () => {
      const kinds = new Set<string>();
      for (let round = 0; round < 10_000; round += 1) {
        const context: Context = {
          locale: allLocales[round % allLocales.length] ?? null,
          currency: round % 6 === 5 ? null : (allCurrencies[round % 6] ?? null),
          country: null,
          separators: allSeparators[round % allSeparators.length] ?? null,
        };
        const sample = text();
        for (const [name, definition, parse] of schemaShape) {
          const reading = parse(sample, context);
          kinds.add(reading.kind);
          const values =
            reading.kind === "ok"
              ? [reading.value]
              : reading.kind === "ambiguous"
                ? reading.candidates
                : [];
          for (const value of values) {
            expect(
              errorsAgainst(definition, value),
              `${name} ${JSON.stringify(sample)}`,
            ).toEqual([]);
          }
        }
      }
      expect([...kinds].sort()).toEqual(["ambiguous", "invalid", "ok"]);
    },
    propertyTimeLimit,
  );
});

describe("property: an amount depends only on its text, the locale, the currency and the document's separators", () => {
  const random = seeded(1_000);
  const pieces = [
    "1",
    "12",
    "123",
    "0",
    "05",
    "000",
    "250",
    "9999",
    ".",
    ",",
    " ",
    ".",
    ",",
    "-",
    "(",
    ")",
    "₫",
    "Rp",
    "£",
    "$",
    "€",
    "đ",
    "USD",
    "@",
    "x",
  ];
  const text = () =>
    Array.from(
      { length: 1 + Math.floor(random() * 10) },
      () => pieces[Math.floor(random() * pieces.length)],
    ).join("");

  const readingsOf = (
    sample: string,
    currency: CurrencyCode,
    parse: (text: string, context: Context) => Reading<unknown>,
  ) =>
    allLocales.flatMap((locale) =>
      allSeparators.map((separators) => ({
        locale,
        separators,
        reading: parse(sample, { locale, currency, country: null, separators }),
      })),
    );

  it(
    "gives one value for an amount in every locale and with any separators, or none",
    () => {
      let read = 0;
      for (let round = 0; round < 4_000; round += 1) {
        const sample = text();
        for (const currency of allCurrencies) {
          for (const parse of [parseAmount, parseDiscount]) {
            const values = new Set(
              readingsOf(sample, currency, parse).flatMap(({ reading }) =>
                reading.kind === "ok" ? [JSON.stringify(reading.value)] : [],
              ),
            );
            expect(values.size, `${sample} in ${currency}`).toBeLessThanOrEqual(
              1,
            );
            read += values.size;
            for (const country of ["VN", "ID", "GB", "US"] as const) {
              expect(
                parse(sample, {
                  locale: null,
                  currency,
                  country,
                  separators: null,
                }),
              ).toEqual(
                parse(sample, {
                  locale: null,
                  currency,
                  country: null,
                  separators: null,
                }),
              );
            }
          }
        }
      }
      expect(read).toBeGreaterThan(1_000);
    },
    propertyTimeLimit,
  );

  it("never reads a unit price or a quantity a thousand times apart without a flag when nothing decides", () => {
    for (let round = 0; round < 4_000; round += 1) {
      const sample = text();
      for (const currency of allCurrencies) {
        for (const parse of [parseUnitPrice, parseQuantity] as ((
          text: string,
          context: Context,
        ) => Reading<unknown>)[]) {
          const undecided = parse(sample, {
            locale: null,
            currency,
            country: null,
            separators: null,
          });
          if (undecided.kind !== "ok") {
            continue;
          }
          for (const { reading } of readingsOf(sample, currency, parse)) {
            if (reading.kind === "ok") {
              expect(reading.value, `${sample} in ${currency}`).toEqual(
                undecided.value,
              );
            }
          }
        }
      }
    }
  });
});
