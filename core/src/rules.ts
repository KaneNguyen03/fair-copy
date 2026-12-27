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
  Location,
  Money,
  Rate,
  UnitPrice,
} from "./document.generated.ts";
import { formatAmount, formatUnitPrice } from "./format.ts";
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
  printedDecimals,
  type Reading,
  sameValue,
} from "./normalise.ts";
import { currencies, notLookedFor, ownValue, taxRates } from "./reference.ts";

type RowFieldName = Exclude<keyof LineItem, "at">;

type AnyField = Fields[keyof Fields] | LineItem[RowFieldName];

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

const rowFieldNames: readonly RowFieldName[] = [
  "description",
  "quantity",
  "unitPrice",
  "discount",
  "taxRate",
  "amount",
];

const rowsOf = (document: Document): LineItem[] =>
  document.lineItems.status === "read" ? document.lineItems.rows : [];

const placedFields = (document: Document): Placed[] => [
  ...Object.entries(document.fields).map(([name, field]) => ({
    path: `fields.${name}`,
    name,
    field,
  })),
  ...rowsOf(document).flatMap((row, index) =>
    rowFieldNames.map((name) => ({
      path: `lineItems.rows[${index}].${name}`,
      name,
      field: row[name],
    })),
  ),
];

type ValueOf<T> = T extends { status: "read"; value: infer V }
  ? Exclude<V, null>
  : never;

const valueOf = <T extends AnyField>(field: T): ValueOf<T> | undefined =>
  field.status === "read" && field.value !== null
    ? (field.value as ValueOf<T>)
    : undefined;

const isMoney = (value: unknown): value is Money =>
  typeof value === "object" && value !== null && "minor" in value;

const money = (field: AnyField): Money | undefined => {
  const value = valueOf(field);
  return isMoney(value) ? value : undefined;
};

const unitPriceOf = (field: AnyField): UnitPrice | undefined => {
  const value = valueOf(field);
  return typeof value === "object" && value !== null && "micro" in value
    ? value
    : undefined;
};

const textOf = (field: AnyField): string =>
  field.status === "read" ? field.text : "";

export const contextOf = (document: Document): Context => {
  const printed = valueOf(document.fields.currency);
  const amounts = placedFields(document)
    .map(({ field }) => field)
    .filter((field) => money(field) ?? unitPriceOf(field));
  const mayHoldThreeDecimals = (field: AnyField) => {
    const price = unitPriceOf(field);
    return price !== undefined && !currencies[price.currency].threeDigitsGroup;
  };
  return {
    locale: document.locale,
    currency:
      document.currency ??
      (typeof printed === "string" ? (printed as CurrencyCode) : null),
    country: document.country,
    separators: documentSeparators(
      amounts.filter((field) => !mayHoldThreeDecimals(field)).map(textOf),
      amounts.filter(mayHoldThreeDecimals).map(textOf),
    ),
  };
};

type Normaliser = (text: string, context: Context) => Reading<unknown>;

const normalisers: Record<string, Normaliser> = {
  supplierName: normaliseName,
  supplierAddress: normaliseName,
  buyerName: normaliseName,
  buyerAddress: normaliseName,
  description: normaliseName,
  series: normaliseIdentifier,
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
  unitPrice: parseUnitPrice,
  discount: parseDiscount,
  subtotal: parseAmount,
  tax: parseAmount,
  serviceCharge: parseAmount,
  rounding: parseAmount,
  total: parseAmount,
  amountDue: parseAmount,
  amount: parseAmount,
};

export const readField = (
  name: string,
  text: string,
  context: Context,
  at: Location[],
) => {
  const normalise = ownValue(normalisers, name);
  const reading = normalise
    ? normalise(text, context)
    : { kind: "invalid" as const, reason: "has no normaliser" };
  if (reading.kind === "ok") {
    return { status: "read" as const, text, value: reading.value, at };
  }
  return reading.kind === "ambiguous"
    ? {
        status: "read" as const,
        text,
        value: null,
        issue: "ambiguous" as const,
        candidates: reading.candidates,
        at,
      }
    : {
        status: "read" as const,
        text,
        value: null,
        issue: "invalid" as const,
        reason: reading.reason,
        at,
      };
};

const localeOf = (currency: CurrencyCode) =>
  currency === "VND" ? ("vi-VN" as const) : ("en-GB" as const);

const shown = (value: Money): string =>
  formatAmount(value, localeOf(value.currency));

const shownPrice = (price: UnitPrice): string =>
  formatUnitPrice(price, localeOf(price.currency), true);

const moneyPlaces = (document: Document): Placed[] =>
  placedFields(document).filter(
    ({ field }) =>
      money(field) !== undefined || unitPriceOf(field) !== undefined,
  );

const currencyOf = (field: AnyField): CurrencyCode | undefined =>
  money(field)?.currency ?? unitPriceOf(field)?.currency;

const oneCurrency = (values: Money[]): CurrencyCode | undefined => {
  const codes = new Set(values.map((value) => value.currency));
  const [only] = codes;
  return codes.size === 1 ? only : undefined;
};

const addend = (field: AnyField): Money | "zero" | undefined =>
  field.status === "absent" ? "zero" : money(field);

const minorOf = (part: Money | "zero"): number =>
  part === "zero" ? 0 : part.minor;

const roundingUnit = (currency: CurrencyCode): number =>
  currencies[currency].roundingUnit;

const readNames = (document: Document, names: readonly string[]): string[] =>
  names
    .filter(
      (name) =>
        ownValue(document.fields as Record<string, AnyField>, name)?.status ===
        "read",
    )
    .map((name) => `fields.${name}`);

type Parts = {
  subtotal: Money | undefined;
  total: Money | undefined;
  tax: Money | "zero" | undefined;
  service: Money | "zero" | undefined;
  discount: Money | "zero" | undefined;
  rounding: Money | "zero" | undefined;
};

const sourceAddend = (
  document: Document,
  name: "tax" | "serviceCharge" | "discount" | "rounding",
): Money | "zero" | undefined =>
  document.fields[name].status === "not-looked-for" &&
  notLookedFor[document.source].fields.includes(name)
    ? "zero"
    : addend(document.fields[name]);

const partsOf = (document: Document): Parts => ({
  subtotal: money(document.fields.subtotal),
  total: money(document.fields.total),
  tax: sourceAddend(document, "tax"),
  service: sourceAddend(document, "serviceCharge"),
  discount: sourceAddend(document, "discount"),
  rounding: sourceAddend(document, "rounding"),
});

const lineAmounts = (document: Document): Money[] | undefined => {
  const rows = rowsOf(document);
  const amounts = rows.map((row) => money(row.amount));
  return rows.length > 0 && amounts.every((amount) => amount !== undefined)
    ? (amounts as Money[])
    : undefined;
};

const lineDiscount = (row: LineItem | undefined): number =>
  row ? (money(row.discount)?.minor ?? 0) : 0;

const lineDiscounts = (document: Document): number =>
  rowsOf(document).reduce(
    (total, row) => total + (money(row.discount)?.minor ?? 0),
    0,
  );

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
      const normalise = ownValue(normalisers, name);
      if (field.status !== "read" || value === undefined || !normalise) {
        return [];
      }
      const reading = normalise(field.text, context);
      const holds =
        (reading.kind === "ok" && sameValue(reading.value, value)) ||
        (reading.kind === "ambiguous" &&
          reading.candidates.some((one) => sameValue(one, value)));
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
  fields: ["currency", "every amount and unit price"],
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
        .filter(({ field }) => currencyOf(field) !== expected)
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
  fields: ["every amount and unit price"],
  reason:
    "No document of this kind that we expect carries an amount this large in this currency; it is probably a phone number or a reference read as money.",
  check: (document) =>
    moneyPlaces(document).flatMap(({ path, field }) => {
      const value = money(field);
      const price = unitPriceOf(field);
      const currency = value?.currency ?? price?.currency;
      if (!currency) {
        return [];
      }
      const major = value
        ? Math.abs(value.minor) / 10 ** currencies[currency].minorDigits
        : Math.abs(price?.micro ?? 0) / 1_000_000;
      const bound = currencies[currency].bound[document.kind];
      return major >= bound
        ? [
            {
              fields: [path],
              detail: `${value ? shown(value) : price ? shownPrice(price) : ""} is at or above the ${document.kind} bound`,
            },
          ]
        : [];
    }),
};

const ten = (power: number): bigint => 10n ** BigInt(Math.max(0, power));

const abs = (value: bigint): bigint => (value < 0n ? -value : value);

const lineArithmetic: Rule = {
  name: "line-arithmetic",
  fields: ["quantity", "unitPrice", "discount", "amount"],
  reason:
    "On this line, quantity times unit price, less any line discount, does not give the line's amount, within what the printed digits allow.",
  check: (document) => {
    const context = contextOf(document);
    return rowsOf(document).flatMap((row, index) => {
      const quantity = valueOf(row.quantity);
      const price = unitPriceOf(row.unitPrice);
      const amount = money(row.amount);
      const discount = money(row.discount);
      if (
        !quantity ||
        !price ||
        !amount ||
        price.currency !== amount.currency
      ) {
        return [];
      }
      const currency = currencies[amount.currency];
      const minorToNano = ten(9 - currency.minorDigits);
      const product = BigInt(quantity.milli) * BigInt(price.micro);
      const quantityDecimals = printedDecimals(
        textOf(row.quantity),
        context,
        3,
      );
      const priceDecimals = printedDecimals(
        textOf(row.unitPrice),
        context,
        6,
        currency.threeDigitsGroup,
      );
      const slack =
        2n * BigInt(currency.roundingUnit) * minorToNano +
        (quantityDecimals > 0
          ? ten(3 - quantityDecimals) * abs(BigInt(price.micro))
          : 0n) +
        ten(6 - priceDecimals) * abs(BigInt(quantity.milli));
      const targets = [amount.minor, amount.minor + (discount?.minor ?? 0)];
      const fits = targets.some(
        (target) => 2n * abs(product - BigInt(target) * minorToNano) <= slack,
      );
      const base = `lineItems.rows[${index}]`;
      return fits
        ? []
        : [
            {
              fields: [
                `${base}.quantity`,
                `${base}.unitPrice`,
                ...(discount ? [`${base}.discount`] : []),
                `${base}.amount`,
              ],
              detail: `${quantity.milli / 1000} × ${shownPrice(price)}${discount ? ` less ${shown(discount)}` : ""} is not ${shown(amount)}`,
            },
          ];
    });
  },
};

const linesSum: Rule = {
  name: "lines-sum",
  fields: ["amount of every line", "line discounts", "subtotal", "total"],
  reason:
    "The line amounts do not add up to the subtotal or, on a paper without a subtotal, to the total.",
  check: (document) => {
    const amounts = lineAmounts(document);
    const parts = partsOf(document);
    if (!amounts) {
      return [];
    }
    const sum = amounts.reduce((total, amount) => total + amount.minor, 0);
    const sums = [sum, sum - lineDiscounts(document)];
    const lineFields = amounts.map(
      (_, index) => `lineItems.rows[${index}].amount`,
    );
    const subtotalStatus = document.fields.subtotal.status;
    if (parts.subtotal) {
      const unit = roundingUnit(parts.subtotal.currency);
      if (
        !oneCurrency([...amounts, parts.subtotal]) ||
        sums.some(
          (value) => Math.abs(value - (parts.subtotal?.minor ?? 0)) <= unit,
        )
      ) {
        return [];
      }
      return [
        {
          fields: ["fields.subtotal", ...lineFields],
          detail: `the lines add up to ${shown({ ...parts.subtotal, minor: sum })}, the subtotal reads ${shown(parts.subtotal)}`,
        },
      ];
    }
    const { total, tax, service, discount, rounding } = parts;
    if (
      !total ||
      (subtotalStatus !== "absent" && subtotalStatus !== "not-looked-for") ||
      !oneCurrency([...amounts, total])
    ) {
      return [];
    }
    if (!tax || !service || !discount || !rounding) {
      return [];
    }
    const unit = roundingUnit(total.currency);
    const beside = minorOf(service) - minorOf(discount) + minorOf(rounding);
    const check = taxCheck(document);
    const taxInside = check !== null && fitsAny(check, check.inclusive);
    const fits = sums.some((value) =>
      [
        value + beside + minorOf(tax),
        ...(taxInside ? [value + beside] : []),
      ].some((candidate) => Math.abs(candidate - total.minor) <= unit),
    );
    return fits
      ? []
      : [
          {
            fields: ["fields.total", ...lineFields],
            detail: `the lines add up to ${shown({ ...total, minor: sum })}, the total reads ${shown(total)}`,
          },
        ];
  },
};

const listedRates = (document: Document): number[] | null => {
  const rates = document.country ? taxRates[document.country] : null;
  if (!rates) {
    return null;
  }
  const issued = valueOf(document.fields.issueDate);
  const windowed = rates.windows
    .filter(
      (window) =>
        issued === undefined || (issued >= window.from && issued <= window.to),
    )
    .map((window) => window.milliPercent);
  return [...rates.milliPercent, ...windowed];
};

const numericRate = (rate: Rate | undefined): number | undefined =>
  typeof rate === "object" ? rate.milliPercent : undefined;

type TaxCheck = {
  tax: Money;
  tolerance: number;
  exclusive: number[];
  inclusive: number[];
  rates: number[];
  unlisted: number[];
};

const taxCheck = (document: Document): TaxCheck | null => {
  const parts = partsOf(document);
  const tax = money(document.fields.tax);
  if (!tax) {
    return null;
  }
  const rows = rowsOf(document);
  const unit = roundingUnit(tax.currency);
  const tolerance = Math.max(unit, Math.ceil((unit / 2) * rows.length));
  const listed = listedRates(document);
  if (!listed) {
    return null;
  }
  const service =
    parts.service && parts.service !== "zero" ? parts.service.minor : 0;
  const discount =
    parts.discount && parts.discount !== "zero" ? parts.discount.minor : 0;
  const rounding =
    parts.rounding && parts.rounding !== "zero" ? parts.rounding.minor : 0;
  const lineRates = rows.map((row) => valueOf(row.taxRate));
  const amounts = lineAmounts(document);
  const oneRate = lineRates.every((rate) => sameValue(rate, lineRates[0]));
  if (amounts && !oneRate && lineRates.every((rate) => rate !== undefined)) {
    const lineTotal = amounts.reduce((sum, amount) => sum + amount.minor, 0);
    const footed =
      lineTotal === 0 ? 1 : (lineTotal + service - discount) / lineTotal;
    const rated = amounts.map((amount, index) => ({
      amount: amount.minor,
      net: amount.minor - lineDiscount(rows[index]),
      rate: numericRate(lineRates[index]) ?? 0,
    }));
    const used = [...new Set(rated.map((line) => line.rate))];
    return {
      tax,
      tolerance,
      exclusive: [
        rated.reduce(
          (total, line) => total + (line.amount * line.rate) / 100_000,
          0,
        ),
        rated.reduce(
          (total, line) => total + (line.net * line.rate) / 100_000,
          0,
        ),
        rated.reduce(
          (total, line) => total + (footed * line.amount * line.rate) / 100_000,
          0,
        ),
      ],
      inclusive: [
        rated.reduce(
          (total, line) =>
            total + (line.amount * line.rate) / (100_000 + line.rate),
          0,
        ),
      ],
      rates: used,
      unlisted: used.filter((rate) => rate !== 0 && !listed.includes(rate)),
    };
  }
  const written =
    valueOf(document.fields.taxRate) ?? (oneRate ? lineRates[0] : undefined);
  if (written === "exempt" || written === "not-declared") {
    return {
      tax,
      tolerance,
      exclusive: [0],
      inclusive: [0],
      rates: [0],
      unlisted: [],
    };
  }
  const writtenRate = numericRate(written);
  const rates = writtenRate !== undefined ? [writtenRate] : listed;
  const linesSum = amounts?.reduce((total, amount) => total + amount.minor, 0);
  const subtotal = parts.subtotal?.minor ?? linesSum;
  if (subtotal === undefined) {
    return null;
  }
  const bases = [subtotal, subtotal + service].flatMap((base) => [
    base,
    base - discount,
  ]);
  const inclusiveBase = parts.total
    ? parts.total.minor - rounding
    : subtotal + service - discount;
  return {
    tax,
    tolerance,
    exclusive: rates.flatMap((rate) =>
      bases.map((base) => (base * rate) / 100_000),
    ),
    inclusive: rates.map((rate) => (inclusiveBase * rate) / (100_000 + rate)),
    rates,
    unlisted:
      writtenRate !== undefined && !listed.includes(writtenRate)
        ? [writtenRate]
        : [],
  };
};

const fitsAny = (check: TaxCheck, expected: number[]): boolean =>
  expected.some(
    (value) => Math.abs(check.tax.minor - value) <= check.tolerance,
  );

const inclusiveTotalHolds = (document: Document): boolean => {
  const parts = partsOf(document);
  const { total, service, discount, rounding } = parts;
  const base =
    parts.subtotal?.minor ??
    lineAmounts(document)?.reduce((sum, amount) => sum + amount.minor, 0);
  if (!total || base === undefined || !service || !discount || !rounding) {
    return false;
  }
  return (
    Math.abs(
      base +
        minorOf(service) -
        minorOf(discount) +
        minorOf(rounding) -
        total.minor,
    ) <= roundingUnit(total.currency)
  );
};

const totalArithmetic: Rule = {
  name: "total-arithmetic",
  fields: ["subtotal", "tax", "serviceCharge", "discount", "rounding", "total"],
  reason:
    "Subtotal plus tax and service, less any discount, plus any printed rounding, does not make the total; nor does it with the tax already inside the prices.",
  check: (document) => {
    const parts = partsOf(document);
    const { subtotal, total, tax, service, discount, rounding } = parts;
    if (!subtotal || !total || !tax || !service || !discount || !rounding) {
      return [];
    }
    const known = [subtotal, total, tax, service, discount, rounding].flatMap(
      (part) => (part === "zero" ? [] : [part]),
    );
    if (!oneCurrency(known)) {
      return [];
    }
    const expected =
      subtotal.minor +
      minorOf(tax) +
      minorOf(service) -
      minorOf(discount) +
      minorOf(rounding);
    const unit = roundingUnit(total.currency);
    if (Math.abs(expected - total.minor) <= unit) {
      return [];
    }
    const check = taxCheck(document);
    if (
      minorOf(tax) !== 0 &&
      check &&
      inclusiveTotalHolds(document) &&
      fitsAny(check, check.inclusive)
    ) {
      return [];
    }
    return [
      {
        fields: readNames(document, [
          "subtotal",
          "tax",
          "serviceCharge",
          "discount",
          "rounding",
          "total",
        ]),
        detail: `the parts make ${shown({ ...total, minor: expected })}, the total reads ${shown(total)}`,
      },
    ];
  },
};

const taxRate: Rule = {
  name: "tax-rate",
  fields: [
    "taxRate",
    "tax",
    "subtotal",
    "serviceCharge",
    "discount",
    "line rates",
  ],
  reason:
    "The tax is not the taxed amount times a rate this country uses (or the rate printed), on top of the prices or inside them, within the currency's rounding unit for each line.",
  check: (document) => {
    const check = taxCheck(document);
    if (!check) {
      return [];
    }
    const inclusive = inclusiveTotalHolds(document);
    if (
      check.unlisted.length === 0 &&
      (fitsAny(check, check.exclusive) ||
        (inclusive && fitsAny(check, check.inclusive)))
    ) {
      return [];
    }
    const detail =
      check.unlisted.length > 0
        ? `${check.unlisted.map((rate) => `${rate / 1000}%`).join(" and ")} is not a rate used in ${document.country}`
        : `no rate used in ${document.country ?? "this country"} gives a tax of ${shown(check.tax)}`;
    const rowRates = rowsOf(document)
      .map((row, index) =>
        row.taxRate.status === "read" ? `lineItems.rows[${index}].taxRate` : "",
      )
      .filter((path) => path !== "");
    return [
      {
        fields: [
          ...readNames(document, ["tax", "taxRate", "subtotal"]),
          ...rowRates,
        ],
        detail,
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

const placesOf = (document: Document): { path: string; at: Location[] }[] => [
  ...placedFields(document).map(({ path, field }) => ({
    path,
    at: "at" in field ? field.at : [],
  })),
  ...(document.lineItems.status === "read"
    ? [
        { path: "lineItems", at: document.lineItems.at },
        ...document.lineItems.rows.map((row, index) => ({
          path: `lineItems.rows[${index}]`,
          at: row.at,
        })),
      ]
    : []),
];

const location: Rule = {
  name: "location",
  fields: ["every place"],
  reason:
    "A place is on a page the document does not have, or its box has no width or height.",
  check: (document) =>
    placesOf(document).flatMap(({ path, at }) => {
      const wrong = at.find(
        ({ page, box: [left = 0, top = 0, right = 0, bottom = 0] }) =>
          page > document.pageCount || left >= right || top >= bottom,
      );
      return wrong
        ? [
            {
              fields: [path],
              detail: `page ${wrong.page} of ${document.pageCount}, box [${wrong.box.join(", ")}]`,
            },
          ]
        : [];
    }),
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
  location,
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
