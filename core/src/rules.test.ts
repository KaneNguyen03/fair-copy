import { describe, expect, it } from "vitest";
import {
  britishVatChecksum,
  ibanValid,
  luhnValid,
  vietnamCheckDigit,
} from "./check-digits.ts";
import type {
  CurrencyCode,
  Document,
  Fields,
  LineItem,
  Money,
  MoneyField,
  TaxId,
} from "./document.generated.ts";
import cordReceipt from "./examples/cord-receipt.json" with { type: "json" };
import cordTotalOnly from "./examples/cord-total-only.json" with { type: "json" };
import fatura from "./examples/fatura-invoice.json" with { type: "json" };
import fcc from "./examples/fcc-invoice.json" with { type: "json" };
import generated from "./examples/generated-invoice.json" with { type: "json" };
import ownReceipt from "./examples/own-receipt.json" with { type: "json" };
import printCapture from "./examples/print-capture-invoice.json" with { type: "json" };
import {
  formatAmount,
  formatDate,
  formatQuantity,
  formatRate,
  formatTaxId,
} from "./format.ts";
import {
  currencies,
  type KnownLocale,
  locales,
  taxRates,
} from "./reference.ts";
import { rules, validate } from "./rules.ts";

const examples = [
  cordReceipt,
  cordTotalOnly,
  fatura,
  fcc,
  generated,
  ownReceipt,
  printCapture,
];

const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
};

const random = seeded(4);
const below = (limit: number) => Math.floor(random() * limit);
const digits = (count: number) =>
  Array.from({ length: count }, () => String(below(10))).join("");
const pick = <T>(items: readonly T[]): T => items[below(items.length)] as T;

const nowhere = { page: 1, box: [0, 0, 1, 1] };
const read = <T>(text: string, value: T) => ({
  status: "read" as const,
  text,
  value,
  at: [nowhere],
});

const validTaxId = (country: "VN" | "ID" | "GB" | "US"): TaxId => {
  if (country === "VN") {
    for (;;) {
      const nine = `0${digits(8)}`;
      const check = vietnamCheckDigit(nine);
      if (check !== null && nine.slice(2) !== "0000000") {
        return { country, id: `${nine}${check}` };
      }
    }
  }
  if (country === "ID") {
    const eight = digits(8);
    const check =
      [..."0123456789"].find((digit) => luhnValid(`${eight}${digit}`)) ?? "0";
    return { country, id: `${eight}${check}${digits(6)}` };
  }
  if (country === "GB") {
    const seven = `${1 + below(9)}${digits(6)}`;
    const last = String((97 - britishVatChecksum(`${seven}00`)) % 97).padStart(
      2,
      "0",
    );
    return { country, id: `${seven}${last}` };
  }
  return { country, id: digits(9) };
};

const validIban = (): string => {
  const rest = `EXMP${digits(14)}`;
  for (let check = 2; check < 99; check += 1) {
    const iban = `GB${String(check).padStart(2, "0")}${rest}`;
    if (ibanValid(iban)) {
      return iban;
    }
  }
  return "";
};

const settings: [KnownLocale, CurrencyCode, "VN" | "ID" | "GB" | "US"][] = [
  ["vi-VN", "VND", "VN"],
  ["id-ID", "IDR", "ID"],
  ["en-GB", "GBP", "GB"],
  ["en-US", "USD", "US"],
];

type Built = {
  document: Document;
  locale: KnownLocale;
  currency: CurrencyCode;
  country: "VN" | "ID" | "GB" | "US";
};

const absent = { status: "absent" as const };

const isoPlus = (iso: string, days: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);

const build = (): Built => {
  const [locale, currency, country] = pick(settings);
  const unit = 10 ** currencies[currency].minorDigits;
  const amountText = (minor: number, withCurrency = true) =>
    formatAmount({ minor, currency }, locale, withCurrency);
  const moneyField = (minor: number, withCurrency = true): MoneyField =>
    read(amountText(minor, withCurrency), { minor, currency });
  const rows: LineItem[] = Array.from({ length: 1 + below(4) }, (_, index) => {
    const quantity = 1 + below(20);
    const price =
      (1 + below(2_000)) *
      unit *
      (currency === "VND" || currency === "IDR" ? 100 : 1);
    return {
      description: read(
        `Example item ${index + 1}`,
        `example item ${index + 1}`,
      ),
      quantity: read(formatQuantity({ milli: quantity * 1000 }, locale), {
        milli: quantity * 1000,
      }),
      unitPrice: moneyField(price, false),
      amount: moneyField(quantity * price, false),
      at: [nowhere],
    };
  });
  const subtotal = rows.reduce(
    (total, row) =>
      total +
      (row.amount.status === "read" && row.amount.value
        ? row.amount.value.minor
        : 0),
    0,
  );
  const listed = taxRates[country];
  const rate = listed ? pick(listed.basisPoints) : 725;
  const rounding = currencies[currency].roundingUnit;
  const tax = Math.round((subtotal * rate) / 10_000 / rounding) * rounding;
  const issued = new Date(Date.UTC(2024 + below(2), below(12), 1 + below(28)))
    .toISOString()
    .slice(0, 10);
  const due = isoPlus(issued, 30);
  const supplierTaxId = validTaxId(country);
  const iban = validIban();
  const fields: Fields = {
    supplierName: read("Example Supplies Ltd", "example supplies ltd"),
    supplierTaxId: read(formatTaxId(supplierTaxId), supplierTaxId),
    supplierAddress: read("1 Example Street", "1 example street"),
    buyerName: read("Demo Buyer Co", "demo buyer co"),
    buyerTaxId: absent,
    buyerAddress: absent,
    number: read("INV-0001", "INV0001"),
    issueDate: read(formatDate(issued, locale, "numeric"), issued),
    dueDate: read(formatDate(due, locale, "numeric"), due),
    poNumber: absent,
    periodStart: absent,
    periodEnd: absent,
    currency: read(currency, currency),
    subtotal: moneyField(subtotal),
    discount: absent,
    taxRate: listed
      ? read(formatRate({ basisPoints: rate }, locale), { basisPoints: rate })
      : absent,
    tax: moneyField(tax),
    serviceCharge: absent,
    total: moneyField(subtotal + tax),
    amountDue: absent,
    bankAccount:
      country === "GB"
        ? read(`IBAN ${iban.replace(/(.{4})/g, "$1 ").trim()}`, {
            scheme: "iban",
            country: "GB",
            number: iban,
            bankCode: null,
          })
        : absent,
  };
  return {
    document: {
      schemaVersion: 1,
      id: "property-document",
      source: "generated",
      kind: "invoice",
      locale,
      country,
      currency,
      pageCount: 1,
      fields,
      lineItems: { status: "read", rows, at: [nowhere] },
    },
    locale,
    currency,
    country,
  };
};

const moneyOf = (field: MoneyField): Money =>
  field.status === "read" && field.value
    ? field.value
    : { minor: 0, currency: "VND" };

type Fault = {
  rule: string;
  applies: (built: Built) => boolean;
  plant: (built: Built) => Document;
};

const shifted = (
  built: Built,
  field: MoneyField,
  by: number,
  withCurrency = true,
): MoneyField => {
  const minor = moneyOf(field).minor + by;
  return read(
    formatAmount(
      { minor, currency: built.currency },
      built.locale,
      withCurrency,
    ),
    {
      minor,
      currency: built.currency,
    },
  );
};

const rowsOf = (document: Document): LineItem[] =>
  document.lineItems.status === "read" ? document.lineItems.rows : [];

const unitOf = (built: Built) => 10 ** currencies[built.currency].minorDigits;

const faults: Fault[] = [
  {
    rule: "line-arithmetic",
    applies: () => true,
    plant: (built) => {
      const [first, ...rest] = rowsOf(built.document);
      const row = first as LineItem;
      return {
        ...built.document,
        lineItems: {
          status: "read",
          rows: [
            {
              ...row,
              unitPrice: shifted(
                built,
                row.unitPrice,
                2 * unitOf(built),
                false,
              ),
            },
            ...rest,
          ],
          at: [nowhere],
        },
      };
    },
  },
  {
    rule: "lines-sum",
    applies: () => true,
    plant: (built) => {
      const extra = 5 * unitOf(built);
      const text = formatAmount(
        { minor: extra, currency: built.currency },
        built.locale,
        false,
      );
      const value = { minor: extra, currency: built.currency };
      return {
        ...built.document,
        lineItems: {
          status: "read",
          rows: [
            ...rowsOf(built.document),
            {
              description: read("Extra line", "extra line"),
              quantity: read("1", { milli: 1000 }),
              unitPrice: read(text, value),
              amount: read(text, value),
              at: [nowhere],
            },
          ],
          at: [nowhere],
        },
      };
    },
  },
  {
    rule: "total-arithmetic",
    applies: () => true,
    plant: (built) => ({
      ...built.document,
      fields: {
        ...built.document.fields,
        total: shifted(built, built.document.fields.total, 2 * unitOf(built)),
      },
    }),
  },
  {
    rule: "tax-rate",
    applies: (built) => built.country !== "US",
    plant: (built) => {
      const by =
        7 * unitOf(built) + 3 * currencies[built.currency].roundingUnit;
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          tax: shifted(built, built.document.fields.tax, by),
          total: shifted(built, built.document.fields.total, by),
        },
      };
    },
  },
  {
    rule: "date-order",
    applies: () => true,
    plant: (built) => {
      const issue = built.document.fields.issueDate;
      const issued =
        issue.status === "read" && issue.value ? issue.value : "2026-01-01";
      const due = isoPlus(issued, -1);
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          dueDate: read(formatDate(due, built.locale, "numeric"), due),
        },
      };
    },
  },
  {
    rule: "tax-id-check-digit",
    applies: (built) => built.country !== "US",
    plant: (built) => {
      const field = built.document.fields.supplierTaxId;
      const taxId =
        field.status === "read" && field.value
          ? field.value
          : { country: null, id: "" };
      const at = built.country === "GB" ? 8 : built.country === "ID" ? 8 : 9;
      const digit = String((Number(taxId.id[at]) + 1) % 10);
      const changed = {
        ...taxId,
        id: `${taxId.id.slice(0, at)}${digit}${taxId.id.slice(at + 1)}`,
      };
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          supplierTaxId: read(formatTaxId(changed), changed),
        },
      };
    },
  },
  {
    rule: "tax-id-format",
    applies: () => true,
    plant: (built) => {
      const field = built.document.fields.supplierTaxId;
      const taxId =
        field.status === "read" && field.value
          ? field.value
          : { country: null, id: "" };
      const changed = { ...taxId, id: taxId.id.slice(0, -3) };
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          supplierTaxId: read(changed.id, changed),
        },
      };
    },
  },
  {
    rule: "value-matches-text",
    applies: () => true,
    plant: (built) => {
      const total = built.document.fields.total;
      const text = shifted(built, total, unitOf(built));
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          total: {
            ...total,
            text: text.status === "read" ? text.text : "",
          } as MoneyField,
        },
      };
    },
  },
  {
    rule: "currency-consistent",
    applies: () => true,
    plant: (built) => {
      const [first, ...rest] = rowsOf(built.document);
      const row = first as LineItem;
      const value = { ...moneyOf(row.amount), currency: "EUR" as const };
      return {
        ...built.document,
        lineItems: {
          status: "read",
          rows: [
            { ...row, amount: read(formatAmount(value, "en-GB"), value) },
            ...rest,
          ],
          at: [nowhere],
        },
      };
    },
  },
  {
    rule: "value-ambiguous",
    applies: () => true,
    plant: (built) => ({
      ...built.document,
      fields: {
        ...built.document.fields,
        issueDate: {
          status: "read",
          text: "03/04/2026",
          value: null,
          issue: "ambiguous",
          candidates: ["2026-04-03", "2026-03-04"],
          at: [nowhere],
        },
      },
    }),
  },
  {
    rule: "value-invalid",
    applies: () => true,
    plant: (built) => ({
      ...built.document,
      fields: {
        ...built.document.fields,
        dueDate: {
          status: "read",
          text: "31/02/2026",
          value: null,
          issue: "invalid",
          reason: "is not a calendar date",
          at: [nowhere],
        },
      },
    }),
  },
  {
    rule: "amount-bound",
    applies: () => true,
    plant: (built) => {
      const notLooked = { status: "not-looked-for" as const };
      const fields = Object.fromEntries(
        Object.keys(built.document.fields).map((key) => [key, notLooked]),
      ) as Fields;
      const minor = currencies[built.currency].bound.receipt * unitOf(built);
      return {
        ...built.document,
        kind: "receipt",
        fields: {
          ...fields,
          total: read(
            formatAmount({ minor, currency: built.currency }, built.locale),
            {
              minor,
              currency: built.currency,
            },
          ),
        },
        lineItems: notLooked,
      };
    },
  },
  {
    rule: "bank-account-check",
    applies: (built) => built.country === "GB",
    plant: (built) => {
      const field = built.document.fields.bankAccount;
      const account =
        field.status === "read" && field.value ? field.value : null;
      const number = account ? account.number : "";
      const changed = `${number.slice(0, -1)}${(Number(number.slice(-1)) + 1) % 10}`;
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          bankAccount: read(`IBAN ${changed}`, {
            scheme: "iban",
            country: "GB",
            number: changed,
            bankCode: null,
          }),
        },
      };
    },
  },
];

describe("the validators", () => {
  it("each have a unique name, the fields they touch and a reason a clerk understands", () => {
    expect(new Set(rules.map((rule) => rule.name)).size).toBe(rules.length);
    for (const rule of rules) {
      expect(rule.name).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
      expect(rule.fields.length).toBeGreaterThan(0);
      expect(rule.reason).toMatch(/^[A-Z].{20,}\.$/);
    }
  });

  it("each have a planted fault below that only they flag", () => {
    expect(new Set(faults.map((fault) => fault.rule))).toEqual(
      new Set(rules.map((rule) => rule.name)),
    );
  });

  it.each(examples.map((example) => [example.id, example] as const))(
    "pass the example %s",
    (_, example) => {
      expect(validate(example as Document)).toEqual([]);
    },
  );
});

describe("property: a document that satisfies the rules passes, and one planted fault is flagged by exactly that rule", () => {
  it("over three hundred random documents in all four locales", () => {
    const seen = new Set<string>();
    for (let round = 0; round < 300; round += 1) {
      const built = build();
      expect(validate(built.document), JSON.stringify(built.document)).toEqual(
        [],
      );
      for (const fault of faults.filter((one) => one.applies(built))) {
        const flagged = validate(fault.plant(built)).map((flag) => flag.rule);
        expect(
          [...new Set(flagged)],
          `${fault.rule} in ${built.locale}`,
        ).toEqual([fault.rule]);
        seen.add(`${fault.rule} ${built.locale}`);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(faults.length * 2);
  });
});

describe("the rules on cases the spike met", () => {
  it("flag an eleven-digit number read as a receipt total", () => {
    const receipt = cordTotalOnly as Document;
    const total = { minor: 12_345_678_901 * 100, currency: "IDR" as const };
    const flags = validate({
      ...receipt,
      fields: {
        ...receipt.fields,
        total: read(formatAmount(total, "id-ID"), total),
      },
    });
    expect(flags.map((flag) => flag.rule)).toEqual(["amount-bound"]);
  });

  it("allow Vietnam's 8% only up to the end of 2026", () => {
    const invoice = generated as Document;
    const flagsOn = (issued: string) =>
      validate({
        ...invoice,
        fields: {
          ...invoice.fields,
          issueDate: read(formatDate(issued, "vi-VN", "numeric"), issued),
          dueDate: read(
            formatDate(isoPlus(issued, 30), "vi-VN", "numeric"),
            isoPlus(issued, 30),
          ),
        },
      }).map((flag) => flag.rule);
    expect(flagsOn("2026-12-31")).toEqual([]);
    expect(flagsOn("2027-01-04")).toEqual(["tax-rate"]);
  });

  it("never change a value: they only flag", () => {
    const document = JSON.parse(JSON.stringify(printCapture)) as Document;
    const before = JSON.stringify(document);
    validate(document);
    expect(JSON.stringify(document)).toBe(before);
    expect(Object.keys(locales)).toHaveLength(4);
  });
});
