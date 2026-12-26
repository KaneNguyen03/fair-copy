import {
  bankAccountHolds,
  taxIdCheckDigitHolds,
  taxIdWellFormed,
} from "./check-digits.ts";
import type {
  CurrencyCode,
  Document,
  Fields,
  LineItem,
  Money,
} from "./document.generated.ts";
import { formatAmount } from "./format.ts";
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
  type Reading,
} from "./normalise.ts";
import { currencies, taxRates } from "./reference.ts";

type AnyField = Fields[keyof Fields] | LineItem[keyof Omit<LineItem, "at">];

type Placed = { path: string; name: string; field: AnyField };

export type Finding = { fields: string[]; detail: string };

export type Rule = {
  name: string;
  fields: readonly string[];
  reason: string;
  check: (document: Document) => Finding[];
};

export type Flag = {
  rule: string;
  fields: string[];
  reason: string;
  detail: string;
};

const placedFields = (document: Document): Placed[] => {
  const header = Object.entries(document.fields).map(([name, field]) => ({
    path: `fields.${name}`,
    name,
    field,
  }));
  const rows =
    document.lineItems.status === "read"
      ? document.lineItems.rows.flatMap((row, index) =>
          (["description", "quantity", "unitPrice", "amount"] as const).map(
            (name) => ({
              path: `lineItems.rows[${index}].${name}`,
              name,
              field: row[name],
            }),
          ),
        )
      : [];
  return [...header, ...rows];
};

type ValueOf<T> = T extends { status: "read"; value: infer V }
  ? Exclude<V, null>
  : never;

const valueOf = <T extends AnyField>(field: T): ValueOf<T> | undefined =>
  field.status === "read" && field.value !== null
    ? (field.value as ValueOf<T>)
    : undefined;

const money = (field: AnyField): Money | undefined => {
  const value = valueOf(field);
  return value !== undefined && typeof value === "object" && "minor" in value
    ? value
    : undefined;
};

export const contextOf = (document: Document): Context => {
  const currency = valueOf(document.fields.currency);
  return {
    locale: document.locale,
    currency:
      document.currency ??
      (typeof currency === "string" ? (currency as CurrencyCode) : null),
    country: document.country,
  };
};

const normalisers: Record<
  string,
  (text: string, context: Context) => Reading<unknown>
> = {
  supplierName: normaliseName,
  supplierAddress: normaliseName,
  buyerName: normaliseName,
  buyerAddress: normaliseName,
  description: normaliseName,
  number: normaliseIdentifier,
  poNumber: normaliseIdentifier,
  issueDate: parseDate,
  dueDate: parseDate,
  periodStart: parseDate,
  periodEnd: parseDate,
  currency: parseCurrency,
  taxRate: parseRate,
  supplierTaxId: parseTaxId,
  buyerTaxId: parseTaxId,
  bankAccount: parseBankAccount,
  quantity: parseQuantity,
  subtotal: parseAmount,
  discount: parseAmount,
  tax: parseAmount,
  serviceCharge: parseAmount,
  total: parseAmount,
  amountDue: parseAmount,
  unitPrice: parseAmount,
  amount: parseAmount,
};

const same = (left: unknown, right: unknown): boolean =>
  JSON.stringify(left) === JSON.stringify(right);

const shown = (value: Money): string =>
  formatAmount(value, value.currency === "VND" ? "vi-VN" : "en-GB");

const moneyPlaces = (document: Document): Placed[] =>
  placedFields(document).filter(({ field }) => money(field) !== undefined);

const addend = (field: AnyField): Money | "zero" | undefined =>
  field.status === "absent" ? "zero" : money(field);

const oneCurrency = (values: Money[]): CurrencyCode | undefined => {
  const codes = new Set(values.map((value) => value.currency));
  const [only] = codes;
  return codes.size === 1 ? only : undefined;
};

const valueAmbiguous: Rule = {
  name: "value-ambiguous",
  fields: ["every field"],
  reason:
    "The text can be read in more than one way here, and nothing on the document decides which; a person must choose.",
  check: (document) =>
    placedFields(document).flatMap(({ path, field }) =>
      field.status === "read" && "issue" in field && field.issue === "ambiguous"
        ? [
            {
              fields: [path],
              detail: `"${field.text}" has ${field.candidates.length} readings`,
            },
          ]
        : [],
    ),
};

const valueInvalid: Rule = {
  name: "value-invalid",
  fields: ["every field"],
  reason: "The text does not read as a valid value of this kind.",
  check: (document) =>
    placedFields(document).flatMap(({ path, field }) =>
      field.status === "read" && "issue" in field && field.issue === "invalid"
        ? [{ fields: [path], detail: `"${field.text}" ${field.reason}` }]
        : [],
    ),
};

const valueMatchesText: Rule = {
  name: "value-matches-text",
  fields: ["every read field"],
  reason:
    "The value recorded for this field is not what its text says, read with the document's locale and currency.",
  check: (document) => {
    const context = contextOf(document);
    return placedFields(document).flatMap(({ path, name, field }) => {
      const value = valueOf(field);
      const normalise = normalisers[name];
      if (field.status !== "read" || value === undefined || !normalise) {
        return [];
      }
      const reading = normalise(field.text, context);
      const holds =
        (reading.kind === "ok" && same(reading.value, value)) ||
        (reading.kind === "ambiguous" &&
          reading.candidates.some((one) => same(one, value)));
      return holds
        ? []
        : [
            {
              fields: [path],
              detail:
                reading.kind === "invalid"
                  ? `"${field.text}" ${reading.reason}`
                  : `"${field.text}" does not read as ${JSON.stringify(value)}`,
            },
          ];
    });
  },
};

const currencyConsistent: Rule = {
  name: "currency-consistent",
  fields: ["currency", "every amount"],
  reason: "Every amount on one document must be in the document's currency.",
  check: (document) => {
    const places = moneyPlaces(document);
    const declared = contextOf(document).currency;
    const expected =
      declared ??
      oneCurrency(places.flatMap(({ field }) => money(field) ?? []));
    const printed = valueOf(document.fields.currency);
    const odd = [
      ...(printed !== undefined && printed !== expected
        ? ["fields.currency"]
        : []),
      ...places
        .filter(({ field }) => money(field)?.currency !== expected)
        .map(({ path }) => path),
    ];
    return odd.length === 0
      ? []
      : [
          {
            fields: odd,
            detail: expected
              ? `amounts not in ${expected}`
              : "amounts in more than one currency, and no document currency",
          },
        ];
  },
};

const amountBound: Rule = {
  name: "amount-bound",
  fields: ["every amount"],
  reason:
    "No document of this kind that we expect carries an amount this large in this currency; it is probably a phone number or a reference read as money.",
  check: (document) =>
    moneyPlaces(document).flatMap(({ path, field }) => {
      const value = money(field);
      if (!value) {
        return [];
      }
      const currency = currencies[value.currency];
      const bound = currency.bound[document.kind] * 10 ** currency.minorDigits;
      return Math.abs(value.minor) >= bound
        ? [
            {
              fields: [path],
              detail: `${shown(value)} is at or above the ${document.kind} bound`,
            },
          ]
        : [];
    }),
};

const lineArithmetic: Rule = {
  name: "line-arithmetic",
  fields: ["quantity", "unitPrice", "amount"],
  reason:
    "On this line, quantity times unit price does not give the line's amount (within one minor unit).",
  check: (document) =>
    document.lineItems.status !== "read"
      ? []
      : document.lineItems.rows.flatMap((row, index) => {
          const quantity = valueOf(row.quantity);
          const unit = money(row.unitPrice);
          const amount = money(row.amount);
          if (
            !quantity ||
            !unit ||
            !amount ||
            unit.currency !== amount.currency
          ) {
            return [];
          }
          const gap = Math.abs(
            quantity.milli * unit.minor - amount.minor * 1000,
          );
          const base = `lineItems.rows[${index}]`;
          return gap > 1000
            ? [
                {
                  fields: [
                    `${base}.quantity`,
                    `${base}.unitPrice`,
                    `${base}.amount`,
                  ],
                  detail: `${quantity.milli / 1000} × ${shown(unit)} is not ${shown(amount)}`,
                },
              ]
            : [];
        }),
};

const linesSum: Rule = {
  name: "lines-sum",
  fields: ["amount of every line", "subtotal"],
  reason: "The line amounts do not add up to the subtotal.",
  check: (document) => {
    const subtotal = money(document.fields.subtotal);
    if (document.lineItems.status !== "read" || !subtotal) {
      return [];
    }
    const amounts = document.lineItems.rows.map((row) => money(row.amount));
    const read = amounts.filter((amount) => amount !== undefined);
    if (
      read.length === 0 ||
      read.length !== amounts.length ||
      !oneCurrency([...read, subtotal])
    ) {
      return [];
    }
    const sum = read.reduce((total, amount) => total + amount.minor, 0);
    return sum === subtotal.minor
      ? []
      : [
          {
            fields: [
              "fields.subtotal",
              ...amounts.map((_, index) => `lineItems.rows[${index}].amount`),
            ],
            detail: `the lines add up to ${shown({ ...subtotal, minor: sum })}, the subtotal reads ${shown(subtotal)}`,
          },
        ];
  },
};

const totalArithmetic: Rule = {
  name: "total-arithmetic",
  fields: ["subtotal", "tax", "serviceCharge", "discount", "total"],
  reason:
    "Subtotal plus tax and service, less any discount, does not make the total.",
  check: (document) => {
    const { subtotal, tax, serviceCharge, discount, total } = document.fields;
    const parts = [addend(tax), addend(serviceCharge), addend(discount)];
    const base = money(subtotal);
    const result = money(total);
    if (!base || !result || parts.some((part) => part === undefined)) {
      return [];
    }
    const [taxPart, servicePart, discountPart] = parts.map((part) =>
      part === "zero" || part === undefined ? undefined : part,
    );
    const known = [base, result, taxPart, servicePart, discountPart].flatMap(
      (one) => one ?? [],
    );
    if (!oneCurrency(known)) {
      return [];
    }
    const expected =
      base.minor +
      (taxPart?.minor ?? 0) +
      (servicePart?.minor ?? 0) -
      (discountPart?.minor ?? 0);
    return expected === result.minor
      ? []
      : [
          {
            fields: [
              "fields.subtotal",
              "fields.tax",
              "fields.serviceCharge",
              "fields.discount",
              "fields.total",
            ],
            detail: `the parts make ${shown({ ...result, minor: expected })}, the total reads ${shown(result)}`,
          },
        ];
  },
};

const listedRates = (document: Document): number[] | undefined => {
  const rates = document.country ? taxRates[document.country] : null;
  if (!rates) {
    return undefined;
  }
  const issued = valueOf(document.fields.issueDate);
  const window = rates.until;
  const inWindow =
    window !== undefined &&
    (issued === undefined || (issued >= window.from && issued <= window.to));
  return inWindow
    ? [...rates.basisPoints, window.basisPoints]
    : [...rates.basisPoints];
};

const taxRate: Rule = {
  name: "tax-rate",
  fields: ["taxRate", "tax", "subtotal", "serviceCharge", "discount"],
  reason:
    "The tax is not the subtotal (with or without service, less any discount) times a rate this country uses, within the currency's rounding unit.",
  check: (document) => {
    const {
      subtotal,
      tax,
      serviceCharge,
      discount,
      taxRate: rateField,
    } = document.fields;
    const listed = listedRates(document);
    const base = money(subtotal);
    const taxed = money(tax);
    if (!listed || !base || !taxed || base.currency !== taxed.currency) {
      return [];
    }
    const service = money(serviceCharge);
    const off = money(discount);
    const written = valueOf(rateField);
    const rates = written ? [written.basisPoints] : listed;
    const bases = [0, service?.minor ?? 0].flatMap((extra) => [
      base.minor + extra,
      base.minor + extra - (off?.minor ?? 0),
    ]);
    const tolerance = currencies[taxed.currency].roundingUnit;
    const fits = rates.some(
      (rate) =>
        listed.includes(rate) &&
        bases.some(
          (amount) =>
            Math.abs(taxed.minor - (amount * rate) / 10_000) <= tolerance,
        ),
    );
    return fits
      ? []
      : [
          {
            fields: ["fields.tax", "fields.taxRate", "fields.subtotal"],
            detail:
              written && !listed.includes(written.basisPoints)
                ? `${written.basisPoints / 100}% is not a rate used in ${document.country}`
                : `no rate used in ${document.country} gives a tax of ${shown(taxed)}`,
          },
        ];
  },
};

const dateOrder: Rule = {
  name: "date-order",
  fields: ["issueDate", "dueDate", "periodStart", "periodEnd"],
  reason:
    "The due date comes before the issue date, or a period ends before it starts.",
  check: (document) =>
    (
      [
        ["issueDate", "dueDate"],
        ["periodStart", "periodEnd"],
      ] as const
    ).flatMap(([first, second]) => {
      const start = valueOf(document.fields[first]);
      const end = valueOf(document.fields[second]);
      return start && end && end < start
        ? [
            {
              fields: [`fields.${first}`, `fields.${second}`],
              detail: `${end} comes before ${start}`,
            },
          ]
        : [];
    }),
};

const taxIdPlaces = ["supplierTaxId", "buyerTaxId"] as const;

const taxIdFormat: Rule = {
  name: "tax-id-format",
  fields: ["supplierTaxId", "buyerTaxId"],
  reason:
    "This tax number does not have the length or shape this country's tax numbers have.",
  check: (document) =>
    taxIdPlaces.flatMap((name) => {
      const taxId = valueOf(document.fields[name]);
      return taxId && taxIdWellFormed(taxId) === false
        ? [
            {
              fields: [`fields.${name}`],
              detail: `${taxId.id} is not a ${taxId.country} tax number`,
            },
          ]
        : [];
    }),
};

const taxIdCheckDigit: Rule = {
  name: "tax-id-check-digit",
  fields: ["supplierTaxId", "buyerTaxId"],
  reason:
    "The check digit of this tax number does not match its other digits; a digit is probably misread.",
  check: (document) =>
    taxIdPlaces.flatMap((name) => {
      const taxId = valueOf(document.fields[name]);
      return taxId && taxIdCheckDigitHolds(taxId) === false
        ? [
            {
              fields: [`fields.${name}`],
              detail: `${taxId.id} fails its check digit`,
            },
          ]
        : [];
    }),
};

const bankAccountCheck: Rule = {
  name: "bank-account-check",
  fields: ["bankAccount"],
  reason:
    "The bank account's check digits, sort code or routing number do not hold; a digit is probably misread.",
  check: (document) => {
    const account = valueOf(document.fields.bankAccount);
    return account && bankAccountHolds(account) === false
      ? [
          {
            fields: ["fields.bankAccount"],
            detail: `${account.number} does not pass its check`,
          },
        ]
      : [];
  },
};

export const rules: readonly Rule[] = [
  valueAmbiguous,
  valueInvalid,
  valueMatchesText,
  currencyConsistent,
  amountBound,
  lineArithmetic,
  linesSum,
  totalArithmetic,
  taxRate,
  dateOrder,
  taxIdFormat,
  taxIdCheckDigit,
  bankAccountCheck,
];

export const validate = (document: Document): Flag[] =>
  rules.flatMap((rule) =>
    rule.check(document).map(({ fields, detail }) => ({
      rule: rule.name,
      fields,
      reason: rule.reason,
      detail,
    })),
  );
