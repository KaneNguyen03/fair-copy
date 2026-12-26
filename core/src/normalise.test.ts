import { describe, expect, it } from "vitest";
import type { CurrencyCode, Locale } from "./document.generated.ts";
import {
  formatAmount,
  formatDate,
  formatQuantity,
  formatRate,
  formatTaxId,
} from "./format.ts";
import {
  bankAccountHolds,
  taxIdCheckDigitHolds,
  taxIdWellFormed,
} from "./check-digits.ts";
import {
  type Context,
  normaliseIdentifier,
  normaliseName,
  parseAmount,
  parseBankAccount,
  parseCurrency,
  parseDate,
  parseQuantity,
  parseRate,
  parseTaxId,
} from "./normalise.ts";
import { currencies, type KnownLocale, locales } from "./reference.ts";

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

const papers: [string, Context, CurrencyCode | null, number | string][] = [
  ["1.234.567 ₫", vietnam, "VND", 1_234_567],
  ["1.234.567đ", vietnam, "VND", 1_234_567],
  ["1.234.567 VNĐ", vietnam, "VND", 1_234_567],
  ["125,000", vietnam, "VND", 125_000],
  ["125.000", vietnam, "VND", 125_000],
  ["25.000 đ", vietnam, "VND", 25_000],
  ["2.500.000 VND", vietnam, "VND", 2_500_000],
  ["1 250 000 ₫", vietnam, "VND", 1_250_000],
  ["50.000,00", vietnam, "VND", 50_000],
  ["-15.000", vietnam, "VND", -15_000],
  ["(15.000)", vietnam, "VND", -15_000],
  ["87.000 đồng", vietnam, "VND", 87_000],
  ["Rp 45.500", indonesia, "IDR", 4_550_000],
  ["Rp45.500,00", indonesia, "IDR", 4_550_000],
  ["Rp. 1.250.000", indonesia, "IDR", 125_000_000],
  ["45.500,-", indonesia, "IDR", 4_550_000],
  ["Rp 12.500,-", indonesia, "IDR", 1_250_000],
  ["IDR 3.000.000", indonesia, "IDR", 300_000_000],
  ["45,500", indonesia, "IDR", 4_550_000],
  ["45.500", indonesia, "IDR", 4_550_000],
  ["1.234.567,89", indonesia, "IDR", 123_456_789],
  ["Rp 0", indonesia, "IDR", 0],
  ["135.000", indonesia, "IDR", 13_500_000],
  ["Rp 7.350", indonesia, "IDR", 735_000],
  ["£1,234.56", britain, "GBP", 123_456],
  ["£12.50", britain, "GBP", 1_250],
  ["1,250.00", britain, "GBP", 125_000],
  ["£0.99", britain, "GBP", 99],
  ["GBP 2,500.00", britain, "GBP", 250_000],
  ["£1,000", britain, "GBP", 100_000],
  ["-£5.00", britain, "GBP", -500],
  ["(£45.00)", britain, "GBP", -4_500],
  ["£ 15", britain, "GBP", 1_500],
  ["$1,234.56", america, "USD", 123_456],
  ["$12,500", america, "USD", 1_250_000],
  ["USD 45.00", america, "USD", 4_500],
  ["$0.50", america, "USD", 50],
  ["US$ 3,000.00", america, "USD", 300_000],
  ["$1,000,000.00", america, "USD", 100_000_000],
  ["($250.00)", america, "USD", -25_000],
  ["$725.30", unknown, "USD", 72_530],
  ["€1.234,56", unknown, "EUR", 123_456],
  ["15/04/2026", vietnam, null, "2026-04-15"],
  ["Ngày 15 tháng 04 năm 2026", vietnam, null, "2026-04-15"],
  ["ngày 5 tháng 1 năm 2026", vietnam, null, "2026-01-05"],
  ["03/04/2026", vietnam, null, "2026-04-03"],
  ["15-04-2026", vietnam, null, "2026-04-15"],
  ["15.04.2026", vietnam, null, "2026-04-15"],
  ["15/04/2026", indonesia, null, "2026-04-15"],
  ["15 April 2026", indonesia, null, "2026-04-15"],
  ["15 Agustus 2026", indonesia, null, "2026-08-15"],
  ["01 Mei 2026", indonesia, null, "2026-05-01"],
  ["Tgl: 03/04/26", indonesia, null, "2026-04-03"],
  ["15 Des 2026", indonesia, null, "2026-12-15"],
  ["2026-04-15", indonesia, null, "2026-04-15"],
  ["15/04/2026", britain, null, "2026-04-15"],
  ["03/04/2026", britain, null, "2026-04-03"],
  ["15th April 2026", britain, null, "2026-04-15"],
  ["15 Apr 2026", britain, null, "2026-04-15"],
  ["15-Apr-2026", britain, null, "2026-04-15"],
  ["1 Sept 2026", britain, null, "2026-09-01"],
  ["04/15/2026", america, null, "2026-04-15"],
  ["03/04/2026", america, null, "2026-03-04"],
  ["April 15, 2026", america, null, "2026-04-15"],
  ["Apr 15, 2026", america, null, "2026-04-15"],
  ["4/15/26", america, null, "2026-04-15"],
  ["20-Mar-2008", unknown, null, "2008-03-20"],
  ["31-May-1999", unknown, null, "1999-05-31"],
  ["29/02/2028", britain, null, "2028-02-29"],
];

describe("amounts and dates as they stand on Vietnamese, Indonesian, British and American papers", () => {
  it("holds at least sixty rows", () => {
    expect(papers.length).toBeGreaterThanOrEqual(60);
  });

  it.each(papers)("reads %j", (text, context, currency, expected) => {
    expect(
      currency === null ? parseDate(text, context) : parseAmount(text, context),
    ).toEqual(
      currency === null
        ? { kind: "ok", value: expected }
        : money(expected as number, currency),
    );
  });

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

  it("reads tax rates in basis points", () => {
    expect(parseRate("VAT 20%", britain)).toEqual({
      kind: "ok",
      value: { basisPoints: 2_000 },
    });
    expect(parseRate("Thuế suất: 8%", vietnam)).toEqual({
      kind: "ok",
      value: { basisPoints: 800 },
    });
    expect(parseRate("17,5 %", vietnam)).toEqual({
      kind: "ok",
      value: { basisPoints: 1_750 },
    });
    expect(parseRate("PPN 12% x 11/12", indonesia)).toEqual({
      kind: "ok",
      value: { basisPoints: 1_200 },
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
      },
    });
    expect(parseBankAccount("STK 0071 0012 3456 7", vietnam)).toEqual({
      kind: "ok",
      value: {
        scheme: "domestic",
        country: "VN",
        number: "0071001234567",
        bankCode: null,
      },
    });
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
    const account = { scheme: "iban", country: "GB", bankCode: null } as const;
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
    } as const;
    expect(bankAccountHolds({ ...routed, bankCode: "111000025" })).toBe(true);
    expect(bankAccountHolds({ ...routed, bankCode: "112000025" })).toBe(false);
  });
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
      const amount = {
        minor: below(10 ** below(13)) * (below(4) === 0 ? -1 : 1),
        currency,
      };
      const minor = Object.is(amount.minor, -0) ? 0 : amount.minor;
      const value = { minor, currency };
      expect(
        parseAmount(formatAmount(value, locale), {
          ...context,
          currency: null,
        }),
      ).toEqual({
        kind: "ok",
        value,
      });
      expect(parseAmount(formatAmount(value, locale, false), context)).toEqual({
        kind: "ok",
        value,
      });
      const day = new Date(Date.UTC(1990 + below(40), below(12), 1 + below(28)))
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
      const rate = { basisPoints: below(3_001) };
      expect(parseRate(formatRate(rate, locale), context)).toEqual({
        kind: "ok",
        value: rate,
      });
    }
  });

  it("reads formatted tax numbers back", () => {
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
  });
});

describe("property: a normaliser never throws on any string", () => {
  const random = seeded(7);
  const pool = [
    ..."0123456789.,-–()%/: x×$£€₫đRrpPVNDdIBAN#\u00a0\u202f\t\n",
    "tháng",
    "năm",
    "ngày",
    "Mei",
    "April",
    "GB",
    "Rp.",
    "VNĐ",
    "🧾",
    "\u0301",
    "9".repeat(40),
  ];
  const text = () =>
    Array.from(
      { length: Math.floor(random() * 30) },
      () => pool[Math.floor(random() * pool.length)],
    ).join("");
  const locales: Locale[] = [null, "vi-VN", "id-ID", "en-GB", "en-US"];
  const currencyCodes: (CurrencyCode | null)[] = [
    null,
    "VND",
    "IDR",
    "GBP",
    "USD",
    "EUR",
  ];

  it("returns ok, ambiguous or invalid for ten thousand random strings", () => {
    const kinds = new Set<string>();
    for (let round = 0; round < 10_000; round += 1) {
      const context: Context = {
        locale: locales[round % locales.length] ?? null,
        currency: currencyCodes[round % currencyCodes.length] ?? null,
        country: null,
      };
      const sample = text();
      for (const read of [
        () => parseAmount(sample, context),
        () => parseDate(sample, context),
        () => parseQuantity(sample, context),
        () => parseRate(sample, context),
        () => parseTaxId(sample, context),
        () => parseBankAccount(sample, context),
        () => parseCurrency(sample),
        () => normaliseName(sample),
        () => normaliseIdentifier(sample),
      ]) {
        kinds.add(read().kind);
      }
    }
    expect([...kinds].sort()).toEqual(["ambiguous", "invalid", "ok"]);
  });
});
