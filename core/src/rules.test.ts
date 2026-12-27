import { describe, expect, it } from "vitest";
import {
  britishVatChecksum,
  ibanValid,
  luhnValid,
  vietnamCheckDigit,
} from "./check-digits.ts";
import type {
  Country,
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
import generatedOrder from "./examples/generated-order.json" with { type: "json" };
import ownReceipt from "./examples/own-receipt.json" with { type: "json" };
import printCapture from "./examples/print-capture-invoice.json" with { type: "json" };
import {
  formatAmount,
  formatDate,
  formatQuantity,
  formatRate,
  formatTaxId,
  formatUnitPrice,
} from "./format.ts";
import type { Context } from "./normalise.ts";
import {
  currencies,
  type KnownLocale,
  locales,
  ownValue,
  taxRates,
} from "./reference.ts";
import { contextOf, readField, rules, validate } from "./rules.ts";

const examples = [
  cordReceipt,
  cordTotalOnly,
  fatura,
  fcc,
  generated,
  generatedOrder,
  ownReceipt,
  printCapture,
] as Document[];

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

const attempts = 1_000;

const validTaxId = (country: "VN" | "ID" | "GB" | "US"): TaxId => {
  if (country === "VN") {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const nine = `0${digits(8)}`;
      const check = vietnamCheckDigit(nine);
      if (check !== null && nine.slice(2) !== "0000000") {
        return { country, id: `${nine}${check}` };
      }
    }
    throw new Error(`no Vietnamese tax number in ${attempts} attempts`);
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
    const micro = price * 10 ** (6 - currencies[currency].minorDigits);
    return {
      description: read(
        `Example item ${index + 1}`,
        `example item ${index + 1}`,
      ),
      quantity: read(formatQuantity({ milli: quantity * 1000 }, locale), {
        milli: quantity * 1000,
      }),
      unitPrice: read(formatUnitPrice({ micro, currency }, locale), {
        micro,
        currency,
      }),
      discount: absent,
      taxRate: absent,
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
  const rate = listed ? pick(listed.milliPercent) : 7_250;
  const rounding = currencies[currency].roundingUnit;
  const discount = below(3) === 0 ? below(subtotal / 10) : 0;
  const taxed = subtotal - discount;
  const tax = Math.round((taxed * rate) / 100_000 / rounding) * rounding;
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
    series: absent,
    number: read("INV-0001", "INV0001"),
    issueDate: read(formatDate(issued, locale, "numeric"), issued),
    dueDate: read(formatDate(due, locale, "numeric"), due),
    poNumber: absent,
    periodStart: absent,
    periodEnd: absent,
    currency: read(currency, currency),
    subtotal: moneyField(subtotal),
    discount:
      discount > 0
        ? read(`-${amountText(discount)}`, { minor: discount, currency })
        : absent,
    taxRate: read(formatRate({ milliPercent: rate }, locale), {
      milliPercent: rate,
    }),
    tax: moneyField(tax),
    serviceCharge: absent,
    rounding: absent,
    total: moneyField(taxed + tax),
    amountDue: absent,
    bankAccount:
      country === "GB"
        ? read(iban.replace(/(.{4})/g, "$1 ").trim(), {
            scheme: "iban",
            country: "GB",
            number: iban,
            bankCode: null,
            bankName: null,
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
  applies?: (built: Built) => boolean;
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

const withRows = (built: Built, rows: LineItem[]): Document => ({
  ...built.document,
  lineItems: { status: "read", rows, at: [nowhere] },
});

const faults: Fault[] = [
  {
    rule: "line-arithmetic",
    plant: (built) => {
      const [first, ...rest] = rowsOf(built.document);
      const row = first as LineItem;
      const price =
        row.unitPrice.status === "read" && row.unitPrice.value
          ? row.unitPrice.value
          : { micro: 0, currency: built.currency };
      const changed = { ...price, micro: price.micro + 2_000_000 };
      return withRows(built, [
        {
          ...row,
          unitPrice: read(formatUnitPrice(changed, built.locale), changed),
        },
        ...rest,
      ]);
    },
  },
  {
    rule: "lines-sum",
    plant: (built) => {
      const extra = 5 * unitOf(built);
      const value = { minor: extra, currency: built.currency };
      const micro = extra * 10 ** (6 - currencies[built.currency].minorDigits);
      return withRows(built, [
        ...rowsOf(built.document),
        {
          description: read("Extra line", "extra line"),
          quantity: read("1", { milli: 1000 }),
          unitPrice: read(
            formatUnitPrice({ micro, currency: built.currency }, built.locale),
            { micro, currency: built.currency },
          ),
          discount: absent,
          taxRate: absent,
          amount: read(formatAmount(value, built.locale, false), value),
          at: [nowhere],
        },
      ]);
    },
  },
  {
    rule: "total-arithmetic",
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
    plant: (built) => {
      const [first, ...rest] = rowsOf(built.document);
      const row = first as LineItem;
      const value = { ...moneyOf(row.amount), currency: "EUR" as const };
      return withRows(built, [
        { ...row, amount: read(formatAmount(value, "en-GB"), value) },
        ...rest,
      ]);
    },
  },
  {
    rule: "value-ambiguous",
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
    plant: (built) => {
      const field = built.document.fields.bankAccount;
      const account =
        field.status === "read" && field.value ? field.value : null;
      const number = account?.number ?? validIban();
      const changed = `${number.slice(0, -1)}${(Number(number.slice(-1)) + 1) % 10}`;
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          bankAccount: read(changed, {
            scheme: "iban",
            country: "GB",
            number: changed,
            bankCode: null,
            bankName: null,
          }),
        },
      };
    },
  },
  {
    rule: "location",
    plant: (built) => {
      const total = built.document.fields.total;
      return {
        ...built.document,
        fields: {
          ...built.document.fields,
          total: { ...total, at: [{ page: 2, box: [0.5, 0.5, 0.9, 0.6] }] },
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
      expect(validate(example)).toEqual([]);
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
      for (const fault of faults.filter(
        (one) => one.applies?.(built) ?? true,
      )) {
        const flagged = validate(fault.plant(built)).map((flag) => flag.rule);
        expect(
          [...new Set(flagged)],
          `${fault.rule} in ${built.locale}`,
        ).toEqual([fault.rule]);
        seen.add(`${fault.rule} ${built.locale}`);
      }
    }
    expect(seen.size).toBe(faults.length * settings.length - 2);
  });
});

type Setting = {
  locale: KnownLocale | null;
  currency: CurrencyCode;
  country: Country;
  kind: Document["kind"];
};

type RowName = Exclude<keyof LineItem, "at">;
type Texts = Partial<Record<keyof Fields, string>>;
type RowTexts = Partial<Record<RowName, string>>;
type Paper = {
  setting: Setting;
  fields: Texts;
  rows: RowTexts[];
  missing?: Partial<Record<keyof Fields, "not-looked-for" | "unreadable">>;
};

const fieldNames = Object.keys(generated.fields) as (keyof Fields)[];
const rowNames: readonly RowName[] = [
  "description",
  "quantity",
  "unitPrice",
  "discount",
  "taxRate",
  "amount",
];

const assemble = (paper: Paper, context: Context): Document => {
  const cell = (name: string, text: string | undefined) => {
    const missing = ownValue(paper.missing ?? {}, name);
    if (missing === "unreadable") {
      return { status: missing, at: [nowhere] };
    }
    if (missing) {
      return { status: missing };
    }
    return text === undefined
      ? absent
      : readField(name, text, context, [nowhere]);
  };
  return {
    schemaVersion: 1,
    id: "honest-paper",
    source: "generated",
    kind: paper.setting.kind,
    locale: paper.setting.locale,
    country: paper.setting.country,
    currency: paper.setting.currency,
    pageCount: 1,
    fields: Object.fromEntries(
      fieldNames.map((name) => [name, cell(name, paper.fields[name])]),
    ) as Fields,
    lineItems:
      paper.rows.length === 0
        ? absent
        : {
            status: "read",
            rows: paper.rows.map(
              (row) =>
                ({
                  ...Object.fromEntries(
                    rowNames.map((name) => [name, cell(name, row[name])]),
                  ),
                  at: [nowhere],
                }) as LineItem,
            ),
            at: [nowhere],
          },
  };
};

const fromPaper = (paper: Paper): Document => {
  const { locale, currency, country } = paper.setting;
  return assemble(
    paper,
    contextOf(assemble(paper, { locale, currency, country })),
  );
};

const vietnamese: Setting = {
  locale: "vi-VN",
  currency: "VND",
  country: "VN",
  kind: "invoice",
};
const vietnameseReceipt: Setting = { ...vietnamese, kind: "receipt" };
const indonesian: Setting = {
  locale: "id-ID",
  currency: "IDR",
  country: "ID",
  kind: "receipt",
};
const british: Setting = {
  locale: "en-GB",
  currency: "GBP",
  country: "GB",
  kind: "invoice",
};
const britishReceipt: Setting = { ...british, kind: "receipt" };
const american: Setting = {
  locale: "en-US",
  currency: "USD",
  country: "US",
  kind: "invoice",
};

type Honest = {
  name: string;
  paper: Paper;
  fault: { fields?: Texts; rows?: RowTexts[]; rules: string[] };
};

const honest: Honest[] = [
  {
    name: "a Vietnamese invoice with two VAT rates, one on each line",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "15.000.000",
        tax: "1.300.000",
        total: "16.300.000",
      },
      rows: [
        {
          description: "Giấy in A4",
          quantity: "100",
          unitPrice: "100.000",
          taxRate: "8%",
          amount: "10.000.000",
        },
        {
          description: "Dịch vụ lắp đặt",
          quantity: "1",
          unitPrice: "5.000.000",
          taxRate: "10%",
          amount: "5.000.000",
        },
      ],
    },
    fault: {
      fields: { tax: "1.350.000", total: "16.350.000" },
      rules: ["tax-rate"],
    },
  },
  {
    name: "a British invoice with one line at 20% and one at 0%",
    paper: {
      setting: british,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "£300.00",
        tax: "£40.00",
        total: "£340.00",
      },
      rows: [
        {
          description: "Desk lamp",
          quantity: "2",
          unitPrice: "£100.00",
          taxRate: "20%",
          amount: "£200.00",
        },
        {
          description: "Printed manual",
          quantity: "1",
          unitPrice: "£100.00",
          taxRate: "0%",
          amount: "£100.00",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Desk lamp",
          quantity: "2",
          unitPrice: "£100.00",
          taxRate: "20%",
          amount: "£200.00",
        },
        {
          description: "Printed manual",
          quantity: "1",
          unitPrice: "£100.00",
          taxRate: "20%",
          amount: "£100.00",
        },
      ],
      rules: ["tax-rate"],
    },
  },
  {
    name: "a CORD receipt whose prices contain the tax",
    paper: {
      setting: indonesian,
      fields: { subtotal: "121.000", tax: "11.000", total: "121.000" },
      rows: [
        {
          description: "Nasi Campur",
          quantity: "1",
          unitPrice: "121.000",
          amount: "121.000",
        },
      ],
    },
    fault: {
      fields: { total: "112.000" },
      rules: ["total-arithmetic", "tax-rate"],
    },
  },
  {
    name: "a British till receipt with the VAT inside the total",
    paper: {
      setting: { ...british, kind: "receipt" },
      fields: { subtotal: "£24.00", tax: "£4.00", total: "£24.00" },
      rows: [],
    },
    fault: {
      fields: { total: "£42.00" },
      rules: ["total-arithmetic", "tax-rate"],
    },
  },
  {
    name: "a Vietnamese invoice exempt from VAT (KCT)",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "5.000.000",
        taxRate: "KCT",
        tax: "0",
        total: "5.000.000",
      },
      rows: [],
    },
    fault: {
      fields: { tax: "500.000", total: "5.500.000" },
      rules: ["tax-rate"],
    },
  },
  {
    name: "an Indonesian receipt with service charged before the tax",
    paper: {
      setting: indonesian,
      fields: {
        subtotal: "100.000",
        serviceCharge: "5.000",
        tax: "10.500",
        total: "115.500",
      },
      rows: [],
    },
    fault: {
      fields: { tax: "11.500", total: "116.500" },
      rules: ["tax-rate"],
    },
  },
  {
    name: "a Vietnamese receipt whose total is rounded for cash",
    paper: {
      setting: vietnameseReceipt,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "185.000",
        tax: "14.800",
        rounding: "200",
        total: "200.000",
      },
      rows: [],
    },
    fault: { fields: { rounding: "2.000" }, rules: ["total-arithmetic"] },
  },
  {
    name: "a Vietnamese invoice with a discount on its line",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "9.000.000",
        taxRate: "10%",
        tax: "900.000",
        total: "9.900.000",
      },
      rows: [
        {
          description: "Máy in",
          quantity: "10",
          unitPrice: "1.000.000",
          discount: "1.000.000",
          amount: "9.000.000",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Máy in",
          quantity: "10",
          unitPrice: "1.000.000",
          discount: "100.000",
          amount: "9.000.000",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
  {
    name: "a Vietnamese invoice with a free promotional line",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "200.000",
        taxRate: "8%",
        tax: "16.000",
        total: "216.000",
      },
      rows: [
        {
          description: "Cà phê hạt",
          quantity: "2",
          unitPrice: "100.000",
          amount: "200.000",
        },
        {
          description: "Quà tặng khuyến mại",
          quantity: "1",
          unitPrice: "50.000",
          discount: "50.000",
          amount: "0",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Cà phê hạt",
          quantity: "2",
          unitPrice: "100.000",
          amount: "200.000",
        },
        {
          description: "Quà tặng khuyến mại",
          quantity: "1",
          unitPrice: "50.000",
          amount: "0",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
  {
    name: "an Indonesian receipt with lines and a total but no subtotal",
    paper: {
      setting: indonesian,
      fields: { total: "108.000" },
      rows: [
        {
          description: "Kopi Susu",
          quantity: "2",
          unitPrice: "54.000",
          amount: "108.000",
        },
      ],
    },
    fault: { fields: { total: "708.000" }, rules: ["lines-sum"] },
  },
  {
    name: "a British credit note in negative amounts",
    paper: {
      setting: british,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "-£100.00",
        taxRate: "20%",
        tax: "-£20.00",
        total: "-£120.00",
      },
      rows: [],
    },
    fault: {
      fields: { tax: "-£25.00", total: "-£125.00" },
      rules: ["tax-rate"],
    },
  },
  {
    name: "a Vietnamese invoice in US dollars at 0%",
    paper: {
      setting: { ...vietnamese, currency: "USD" },
      fields: {
        issueDate: "15/04/2026",
        subtotal: "1.250,00 USD",
        taxRate: "0%",
        tax: "0,00 USD",
        total: "1.250,00 USD",
      },
      rows: [],
    },
    fault: { fields: { total: "1.350,00 USD" }, rules: ["total-arithmetic"] },
  },
  {
    name: "a Vietnamese invoice from a branch with a 13-digit tax number",
    paper: {
      setting: vietnamese,
      fields: {
        supplierTaxId: "0107654326-001",
        issueDate: "15/04/2026",
        subtotal: "1.000.000",
        taxRate: "10%",
        tax: "100.000",
        total: "1.100.000",
      },
      rows: [],
    },
    fault: {
      fields: { supplierTaxId: "0107654326-01" },
      rules: ["value-invalid"],
    },
  },
  {
    name: "a New York City invoice at 8.875%",
    paper: {
      setting: american,
      fields: {
        issueDate: "04/15/2026",
        subtotal: "$100.00",
        taxRate: "8.875%",
        tax: "$8.88",
        total: "$108.88",
      },
      rows: [],
    },
    fault: { fields: { total: "$109.88" }, rules: ["total-arithmetic"] },
  },
  {
    name: "a Vietnamese fuel receipt sold by the amount, litres to three decimals",
    paper: {
      setting: vietnameseReceipt,
      fields: { total: "50.000" },
      rows: [
        {
          description: "Xăng RON 95",
          quantity: "2,396",
          unitPrice: "20.870",
          amount: "50.000",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Xăng RON 95",
          quantity: "2,396",
          unitPrice: "22.870",
          amount: "50.000",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
  {
    name: "a Vietnamese receipt that groups with commas, with a weight of 1.250 kg",
    paper: {
      setting: vietnameseReceipt,
      fields: { total: "50,000" },
      rows: [
        {
          description: "Thịt bò",
          quantity: "1.250",
          unitPrice: "40,000",
          amount: "50,000",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Thịt bò",
          quantity: "1.350",
          unitPrice: "40,000",
          amount: "50,000",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
  {
    name: "a CORD receipt with its discount printed with a minus",
    paper: {
      setting: indonesian,
      fields: {
        subtotal: "13,636",
        discount: "-2,045",
        tax: "1,159",
        total: "12,750",
      },
      rows: [],
    },
    fault: { fields: { total: "12,570" }, rules: ["total-arithmetic"] },
  },
  {
    name: "a Vietnamese receipt grouping with commas, every amount under a million (papers-c3)",
    paper: {
      setting: vietnameseReceipt,
      fields: { total: "387,500" },
      rows: [
        {
          description: "Thịt bò",
          quantity: "1.250",
          unitPrice: "40,000",
          amount: "50,000",
        },
        {
          description: "Cá hồi",
          quantity: "1.500",
          unitPrice: "175,000",
          amount: "262,500",
        },
        {
          description: "Rau",
          quantity: "2",
          unitPrice: "37,500",
          amount: "75,000",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Thịt bò",
          quantity: "1.350",
          unitPrice: "40,000",
          amount: "50,000",
        },
        {
          description: "Cá hồi",
          quantity: "1.500",
          unitPrice: "175,000",
          amount: "262,500",
        },
        {
          description: "Rau",
          quantity: "2",
          unitPrice: "37,500",
          amount: "75,000",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
  {
    name: "a Vietnamese invoice for a car at 1.105.000.000 dong (papers-c4)",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "1.105.000.000",
        taxRate: "10%",
        tax: "110.500.000",
        total: "1.215.500.000",
      },
      rows: [
        {
          description: "Xe ô tô",
          quantity: "1",
          unitPrice: "1.105.000.000",
          amount: "1.105.000.000",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Xe ô tô",
          quantity: "1",
          unitPrice: "1.150.000.000",
          amount: "1.105.000.000",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
  {
    name: "a Vietnamese receipt whose quantity joins the price cell (papers-c1)",
    paper: {
      setting: vietnameseReceipt,
      fields: { total: "960.000" },
      rows: [
        {
          description: "Áo",
          quantity: "2",
          unitPrice: "480.000",
          amount: "960.000",
        },
      ],
    },
    fault: {
      rows: [{ description: "Áo", unitPrice: "2 480.000", amount: "960.000" }],
      rules: ["value-invalid"],
    },
  },
  {
    name: "a Vietnamese receipt whose price carries a misread comma (papers-c1)",
    paper: {
      setting: vietnameseReceipt,
      fields: { total: "3.480.000" },
      rows: [
        {
          description: "Máy",
          quantity: "1",
          unitPrice: "3.480.000",
          amount: "3.480.000",
        },
      ],
    },
    fault: {
      rows: [
        { description: "Máy", unitPrice: "3,480.000", amount: "3.480.000" },
      ],
      rules: ["value-invalid"],
    },
  },
  {
    name: "a Vietnamese invoice at 10% on every line with a discount at the foot (honest-c1)",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "20.000.000",
        discount: "1.000.000",
        taxRate: "10%",
        tax: "1.900.000",
        total: "20.900.000",
      },
      rows: [
        {
          description: "Bàn",
          quantity: "10",
          unitPrice: "1.500.000",
          amount: "15.000.000",
          taxRate: "10%",
        },
        {
          description: "Ghế",
          quantity: "5",
          unitPrice: "1.000.000",
          amount: "5.000.000",
          taxRate: "10%",
        },
      ],
    },
    fault: {
      fields: { tax: "1.950.000", total: "20.950.000" },
      rules: ["tax-rate"],
    },
  },
  {
    name: "a Vietnamese hotel bill at 8% on its line with a taxed service charge (honest-c1)",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "3.000.000",
        serviceCharge: "150.000",
        tax: "252.000",
        total: "3.402.000",
      },
      rows: [
        {
          description: "Phòng",
          quantity: "2",
          unitPrice: "1.500.000",
          amount: "3.000.000",
          taxRate: "8%",
        },
      ],
    },
    fault: {
      fields: { tax: "262.000", total: "3.412.000" },
      rules: ["tax-rate"],
    },
  },
  {
    name: "a British invoice at 20% on its line less a discount at the foot (honest-c1)",
    paper: {
      setting: british,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "£400.00",
        discount: "-£40.00",
        tax: "£72.00",
        total: "£432.00",
      },
      rows: [
        {
          description: "Chairs",
          quantity: "4",
          unitPrice: "£100.00",
          amount: "£400.00",
          taxRate: "20%",
        },
      ],
    },
    fault: { fields: { taxRate: "5%" }, rules: ["tax-rate"] },
  },
  {
    name: "a Vietnamese invoice whose line prints its amount before its own discount (honest-c1)",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "17.100.000",
        tax: "1.368.000",
        total: "18.468.000",
      },
      rows: [
        {
          description: "Giấy",
          quantity: "20",
          unitPrice: "900.000",
          amount: "18.000.000",
          discount: "900.000",
          taxRate: "8%",
        },
      ],
    },
    fault: {
      rows: [
        {
          description: "Giấy",
          quantity: "20",
          unitPrice: "900.000",
          amount: "18.000.000",
          discount: "90.000",
          taxRate: "8%",
        },
      ],
      rules: ["lines-sum"],
    },
  },
  {
    name: "a Vietnamese invoice at 8% less a line discount and 10% (honest-c1)",
    paper: {
      setting: vietnamese,
      fields: {
        issueDate: "15/04/2026",
        subtotal: "5.600.000",
        tax: "488.000",
        total: "6.088.000",
      },
      rows: [
        {
          description: "Mực",
          quantity: "4",
          unitPrice: "1.000.000",
          amount: "4.000.000",
          discount: "400.000",
          taxRate: "8%",
        },
        {
          description: "Lắp đặt",
          quantity: "2",
          unitPrice: "1.000.000",
          amount: "2.000.000",
          taxRate: "10%",
        },
      ],
    },
    fault: {
      fields: { tax: "500.000", total: "6.100.000" },
      rules: ["tax-rate"],
    },
  },
  {
    name: "a Vietnamese receipt without subtotal, tax on top (honest-c2)",
    paper: {
      setting: vietnameseReceipt,
      fields: { tax: "100.000", total: "1.100.000" },
      rows: [
        {
          description: "Áo",
          quantity: "2",
          unitPrice: "500.000",
          amount: "1.000.000",
        },
      ],
    },
    fault: { fields: { total: "1.000.000" }, rules: ["lines-sum"] },
  },
  {
    name: "a British receipt without subtotal, VAT on top (honest-c2)",
    paper: {
      setting: britishReceipt,
      fields: { tax: "£10.00", total: "£60.00" },
      rows: [
        {
          description: "Lamp",
          quantity: "1",
          unitPrice: "£50.00",
          amount: "£50.00",
        },
      ],
    },
    fault: { fields: { total: "£50.00" }, rules: ["lines-sum"] },
  },
  {
    name: "a Vietnamese receipt without subtotal, less a discount (honest-c2)",
    paper: {
      setting: vietnameseReceipt,
      fields: { discount: "100.000", total: "1.100.000" },
      rows: [
        {
          description: "Giày",
          quantity: "1",
          unitPrice: "1.200.000",
          amount: "1.200.000",
        },
      ],
    },
    fault: { fields: { total: "1.200.000" }, rules: ["lines-sum"] },
  },
  {
    name: "a Vietnamese receipt without subtotal, with a service charge (honest-c2)",
    paper: {
      setting: vietnameseReceipt,
      fields: { serviceCharge: "5.000", total: "105.000" },
      rows: [
        {
          description: "Phở",
          quantity: "2",
          unitPrice: "50.000",
          amount: "100.000",
        },
      ],
    },
    fault: { fields: { total: "100.000" }, rules: ["lines-sum"] },
  },
  {
    name: "a Vietnamese receipt without subtotal, tax inside, less a discount (honest-c3)",
    paper: {
      setting: vietnameseReceipt,
      fields: { discount: "-54.000", tax: "20.000", total: "270.000" },
      rows: [
        {
          description: "Bánh",
          quantity: "3",
          unitPrice: "108.000",
          amount: "324.000",
        },
      ],
    },
    fault: { fields: { total: "324.000" }, rules: ["lines-sum", "tax-rate"] },
  },
  {
    name: "a British till without subtotal, VAT inside, less a promotion (honest-c3)",
    paper: {
      setting: britishReceipt,
      fields: { discount: "-£3.00", tax: "£3.50", total: "£21.00" },
      rows: [
        {
          description: "Shirt",
          quantity: "1",
          unitPrice: "£15.00",
          amount: "£15.00",
        },
        {
          description: "Socks",
          quantity: "1",
          unitPrice: "£9.00",
          amount: "£9.00",
        },
      ],
    },
    fault: { fields: { total: "£24.00" }, rules: ["lines-sum", "tax-rate"] },
  },
  {
    name: "an Indonesian receipt without subtotal, tax inside, with service (honest-c3)",
    paper: {
      setting: indonesian,
      fields: { serviceCharge: "3.300", tax: "6.300", total: "69.300" },
      rows: [
        {
          description: "Nasi Goreng",
          quantity: "1",
          unitPrice: "66.000",
          amount: "66.000",
        },
      ],
    },
    fault: { fields: { total: "66.000" }, rules: ["lines-sum", "tax-rate"] },
  },
  {
    name: "a CORD receipt without subtotal whose tax and service are merged (honest-c3)",
    paper: {
      setting: indonesian,
      fields: { total: "115.500" },
      rows: [
        {
          description: "Ayam",
          quantity: "1",
          unitPrice: "100.000",
          amount: "100.000",
        },
      ],
      missing: { tax: "not-looked-for", serviceCharge: "not-looked-for" },
    },
    fault: {
      rows: [
        {
          description: "Ayam",
          quantity: "1",
          unitPrice: "100.000",
          amount: "110.000",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
  {
    name: "an Indonesian receipt without subtotal whose tax cannot be read (honest-c3)",
    paper: {
      setting: indonesian,
      fields: { total: "115.500" },
      rows: [
        {
          description: "Ayam",
          quantity: "1",
          unitPrice: "100.000",
          amount: "100.000",
        },
      ],
      missing: { tax: "unreadable" },
    },
    fault: {
      rows: [
        {
          description: "Ayam",
          quantity: "1",
          unitPrice: "100.000",
          amount: "110.000",
        },
      ],
      rules: ["line-arithmetic"],
    },
  },
];

describe("honest documents pass, and one planted fault beside each is flagged", () => {
  it.each(honest.map((one) => [one.name, one] as const))(
    "%s",
    (_, { paper, fault }) => {
      expect(validate(fromPaper(paper))).toEqual([]);
      const planted = fromPaper({
        ...paper,
        fields: { ...paper.fields, ...fault.fields },
        rows: fault.rows ?? paper.rows,
      });
      expect([...new Set(validate(planted).map((flag) => flag.rule))]).toEqual(
        fault.rules,
      );
    },
  );

  it("cover every kind the review asked for", () => {
    expect(honest.length).toBeGreaterThanOrEqual(11);
  });
});

const misreadMark: [string, Setting, Texts, RowTexts[], number][] = [
  ...([vietnameseReceipt, indonesian] as const).flatMap(
    (setting): [string, Setting, Texts, RowTexts[], number][] => [
      [
        `${setting.locale}: 1.250 = 300,000 and 2 = 800.000, total 1,100,000`,
        setting,
        { total: "1,100,000" },
        [
          { description: "Thịt bò", quantity: "1.250", amount: "300,000" },
          { description: "Cá", quantity: "2", amount: "800.000" },
        ],
        1_250,
      ],
      [
        `${setting.locale}: 1.375 = 412,500 and 3 = 852.000, total 1,264,500`,
        setting,
        { total: "1,264,500" },
        [
          { description: "Thịt bò", quantity: "1.375", amount: "412,500" },
          { description: "Cá", quantity: "3", amount: "852.000" },
        ],
        1_375,
      ],
      [
        `${setting.locale}: 1.250 x 240,000 = 300.000 and 2 x 400,000 = 800,000, total 1,100,000`,
        setting,
        { total: "1,100,000" },
        [
          {
            description: "Thịt bò",
            quantity: "1.250",
            unitPrice: "240,000",
            amount: "300.000",
          },
          {
            description: "Cá",
            quantity: "2",
            unitPrice: "400,000",
            amount: "800,000",
          },
        ],
        1_250,
      ],
    ],
  ),
];

describe("one misread mark does not turn the separators of a comma-grouped paper round", () => {
  it.each(misreadMark)("%s", (_, setting, fields, rows, milli) => {
    const document = fromPaper({ setting, fields, rows });
    expect(rowsOf(document)[0]?.quantity).toMatchObject({ value: { milli } });
    expect(validate(document)).toEqual([]);
  });
});

const exampleIban = "GB32 EXMP 4040 0612 3456 78";

describe("the example's IBAN with one character removed is refused, never read as a domestic account", () => {
  const invoice = printCapture as Document;
  const places = [...exampleIban].flatMap((character, index) =>
    character === " " ? [] : [index],
  );

  it("is the IBAN the example carries", () => {
    expect(invoice.fields.bankAccount).toMatchObject({ text: exampleIban });
    expect(places).toHaveLength(22);
  });

  it.each(places)("without the character at %i", (index) => {
    const text = exampleIban.slice(0, index) + exampleIban.slice(index + 1);
    const bankAccount = readField("bankAccount", text, contextOf(invoice), [
      nowhere,
    ]) as Fields["bankAccount"];
    expect(
      validate({
        ...invoice,
        fields: { ...invoice.fields, bankAccount },
      }).map((flag) => flag.rule),
    ).toEqual(["value-invalid"]);
  });
});

const sortedKeys = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(sortedKeys)
    : typeof value === "object" && value !== null
      ? Object.fromEntries(
          Object.keys(value)
            .sort()
            .map((key) => [
              key,
              sortedKeys((value as Record<string, unknown>)[key]),
            ]),
        )
      : value;

describe("the rules on cases the spike and the review met", () => {
  it("bound an order's amounts as an invoice's, above a receipt's", () => {
    const order = generatedOrder as Document;
    const boundFlags = (minor: number) =>
      validate({
        ...order,
        fields: {
          ...order.fields,
          total: read(formatAmount({ minor, currency: "GBP" }, "en-GB"), {
            minor,
            currency: "GBP",
          }),
        },
      }).filter((flag) => flag.rule === "amount-bound");
    expect(boundFlags(2_000_000)).toEqual([]);
    expect(boundFlags(1_000_000_000)).toHaveLength(1);
  });

  it("flag an eleven-digit number read as a receipt total", () => {
    const receipt = cordTotalOnly as Document;
    const total = { minor: 12_345_678_901 * 100, currency: "IDR" as const };
    const flags = validate({
      ...receipt,
      fields: {
        ...receipt.fields,
        total: read(formatAmount(total, "id-ID", false), total),
      },
    });
    expect(flags.map((flag) => flag.rule)).toEqual(["amount-bound"]);
  });

  it("allow Vietnam's 8% only in its two windows", () => {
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
    expect(flagsOn("2022-02-01")).toEqual([]);
    expect(flagsOn("2023-03-15")).toEqual(["tax-rate"]);
    expect(flagsOn("2023-07-01")).toEqual([]);
    expect(flagsOn("2026-12-31")).toEqual([]);
    expect(flagsOn("2027-01-04")).toEqual(["tax-rate"]);
  });

  it("compare values key by key, so a document with its keys sorted passes", () => {
    for (const example of examples) {
      expect(validate(sortedKeys(example) as Document)).toEqual([]);
    }
  });

  it("flag a place on a page the document lacks, or a box with no width or height", () => {
    const receipt = ownReceipt as Document;
    const placed = (box: number[], page = 1) =>
      validate({
        ...receipt,
        fields: {
          ...receipt.fields,
          supplierName: {
            ...receipt.fields.supplierName,
            at: [{ page, box }],
          } as Fields["supplierName"],
        },
      }).map((flag) => flag.rule);
    expect(placed([0.1, 0.1, 0.2, 0.2])).toEqual([]);
    expect(placed([0.1, 0.1, 0.2, 0.2], 9)).toEqual(["location"]);
    expect(placed([0, 0, 0, 0])).toEqual(["location"]);
    expect(placed([0.9, 0.9, 0.1, 0.1])).toEqual(["location"]);
  });

  it("name in a flag only the fields that were read", () => {
    const receipt = ownReceipt as Document;
    const total = { minor: 130_000, currency: "VND" as const };
    const flags = validate({
      ...receipt,
      fields: { ...receipt.fields, total: read("130.000 ₫", total) },
    });
    expect(flags).toHaveLength(1);
    expect(flags[0]?.rule).toBe("total-arithmetic");
    expect(flags[0]?.fields).toEqual(["fields.subtotal", "fields.total"]);
  });

  it("never change a value: they only flag", () => {
    const document = JSON.parse(JSON.stringify(printCapture)) as Document;
    const before = JSON.stringify(document);
    validate(document);
    expect(JSON.stringify(document)).toBe(before);
    expect(Object.keys(locales)).toHaveLength(4);
  });
});

describe("a part the source has no class for", () => {
  it("counts as zero, so a FATURA invoice whose sums do not add up is flagged", () => {
    const right = fatura as Document;
    const wrong = JSON.parse(JSON.stringify(right)) as Document;
    wrong.fields.total = {
      status: "read",
      text: "$999.99",
      value: { minor: 99999, currency: "USD" },
      at: [],
    };
    const rulesOf = (document: Document) =>
      validate(document).map((flag) => flag.rule);
    expect(rulesOf(right)).not.toContain("total-arithmetic");
    expect(rulesOf(wrong)).toContain("total-arithmetic");
  });
});
