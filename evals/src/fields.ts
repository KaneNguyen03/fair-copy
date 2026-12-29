import { exactText, type Fields, type LineItem } from "@fair-copy/core";
import type { Bends } from "./bends.ts";

export type FieldName = keyof Fields;
export type CellName = Exclude<keyof LineItem, "at">;
export type Kind =
  | "money"
  | "unitPrice"
  | "quantity"
  | "rate"
  | "date"
  | "identifier"
  | "taxId"
  | "name"
  | "address"
  | "currency"
  | "bank";

export type Verdict =
  | "right"
  | "wrong"
  | "missing"
  | "invented"
  | "empty"
  | "doubtful"
  | "unsettled";

export type AnyField = {
  status: string;
  text?: string;
  value?: unknown;
  issue?: string;
  candidates?: unknown[];
};

export const fieldKinds: Record<FieldName, Kind> = {
  supplierName: "name",
  supplierTaxId: "taxId",
  supplierAddress: "address",
  buyerName: "name",
  buyerTaxId: "taxId",
  buyerAddress: "address",
  series: "identifier",
  number: "identifier",
  issueDate: "date",
  dueDate: "date",
  poNumber: "identifier",
  periodStart: "date",
  periodEnd: "date",
  currency: "currency",
  subtotal: "money",
  discount: "money",
  taxRate: "rate",
  tax: "money",
  serviceCharge: "money",
  rounding: "money",
  total: "money",
  amountDue: "money",
  bankAccount: "bank",
};

export const cellKinds: Record<CellName, Kind> = {
  description: "name",
  quantity: "quantity",
  unitPrice: "unitPrice",
  discount: "money",
  taxRate: "rate",
  amount: "money",
};

export const fieldNames = Object.keys(fieldKinds) as FieldName[];
export const cellNames = Object.keys(cellKinds) as CellName[];

const quotes = /[\u2018\u2019\u201a\u201b\u2032]/gu;
const doubleQuotes = /[\u201c\u201d\u201e\u201f\u2033]/gu;
const dashes = /[\u2010-\u2015\u2212]/gu;
const tones = "\u0300\u0301\u0303\u0309\u0323";
const earlyTone = new RegExp(
  `([oO])([${tones}])([aAeE])|([uU])([${tones}])([yY])`,
  "gu",
);

export const typographic = (text: string): string =>
  text.replace(quotes, "'").replace(doubleQuotes, '"').replace(dashes, "-");

const lateTone = (
  _: string,
  o: string | undefined,
  oTone: string | undefined,
  a: string | undefined,
  u: string | undefined,
  uTone: string | undefined,
  y: string | undefined,
): string =>
  o === undefined
    ? `${u ?? ""}${y ?? ""}${uTone ?? ""}`
    : `${o}${a ?? ""}${oTone ?? ""}`;

export const tonesLate = (text: string): string =>
  text.normalize("NFD").replace(earlyTone, lateTone).normalize("NFC");

const folded = (text: string, bends: Bends): string =>
  bends.has("variants not folded") ? text : tonesLate(typographic(text));

const separators = /[\s\-./\\_#:]/gu;

const leadingZeros = /(^|\D)0+(?=\d)/gu;

const identifier = (text: string, bends: Bends): string => {
  const plain = folded(text, bends).toUpperCase().replace(separators, "");
  return bends.has("leading zeros dropped")
    ? plain.replace(leadingZeros, "$1")
    : plain;
};

const addressSeparators = /\s*[,\n\r]+\s*|\s+/gu;

const address = (text: string, bends: Bends): string =>
  folded(text, bends).replace(addressSeparators, " ").trim();

type Numberish = Record<string, unknown>;

const numberOf = (value: unknown, key: string): number =>
  Number((value as Numberish)[key]);

const digitsOf = (value: number): string =>
  `${value < 0 ? "-" : ""}${String(Math.abs(value)).replace(/0+$/u, "")}`;

const sameNumber = (left: number, right: number, bends: Bends): boolean => {
  const [one, other] = bends.has("sign forgiven")
    ? [Math.abs(left), Math.abs(right)]
    : [left, right];
  return bends.has("decimal place forgiven")
    ? digitsOf(one) === digitsOf(other)
    : one === other;
};

const sameCurrency = (left: unknown, right: unknown, bends: Bends): boolean =>
  bends.has("currency ignored") ||
  (left as Numberish)["currency"] === (right as Numberish)["currency"];

const taxDigits = (value: unknown, bends: Bends): string => {
  const digits = String((value as Numberish)["id"]);
  return bends.has("last tax digit forgiven") ? digits.slice(0, -1) : digits;
};

export const sameValue = (
  kind: Kind,
  truth: unknown,
  prediction: unknown,
  bends: Bends,
): boolean => {
  switch (kind) {
    case "money":
      return (
        sameNumber(
          numberOf(truth, "minor"),
          numberOf(prediction, "minor"),
          bends,
        ) && sameCurrency(truth, prediction, bends)
      );
    case "unitPrice":
      return (
        sameNumber(
          numberOf(truth, "micro"),
          numberOf(prediction, "micro"),
          bends,
        ) && sameCurrency(truth, prediction, bends)
      );
    case "quantity":
      return sameNumber(
        numberOf(truth, "milli"),
        numberOf(prediction, "milli"),
        bends,
      );
    case "rate":
      return typeof truth === "string" || typeof prediction === "string"
        ? truth === prediction
        : numberOf(truth, "milliPercent") ===
            numberOf(prediction, "milliPercent");
    case "date":
    case "currency":
      return truth === prediction;
    case "identifier":
      return (
        identifier(String(truth), bends) ===
        identifier(String(prediction), bends)
      );
    case "taxId":
      return taxDigits(truth, bends) === taxDigits(prediction, bends);
    case "name":
      return folded(String(truth), bends) === folded(String(prediction), bends);
    case "address":
      return (
        address(String(truth), bends) === address(String(prediction), bends)
      );
    case "bank":
      return (["scheme", "number", "bankCode"] as const).every(
        (key) => (truth as Numberish)[key] === (prediction as Numberish)[key],
      );
  }
};

export const hasValue = (field: AnyField): boolean =>
  field.status === "read" && field.value !== null && field.value !== undefined;

export type Judged = {
  verdict: Verdict | null;
  exact: Verdict | null;
  refused: boolean;
};

const notScored: Judged = { verdict: null, exact: null, refused: false };

export const withheld = "withheld";

const exactVerdict = (
  truth: AnyField,
  prediction: AnyField,
): Verdict | null => {
  if (truth.text === withheld) {
    return null;
  }
  if (
    prediction.status !== "read" ||
    typeof prediction.text !== "string" ||
    prediction.text === withheld
  ) {
    return "missing";
  }
  return exactText(prediction.text) === exactText(String(truth.text))
    ? "right"
    : "wrong";
};

const truthStatus = (truth: AnyField, bends: Bends): string =>
  truth.status === "not-looked-for" && bends.has("not-looked-for scored")
    ? "absent"
    : truth.status;

const valueVerdict = (
  kind: Kind,
  truth: AnyField,
  prediction: AnyField,
  bends: Bends,
): Verdict => {
  if (hasValue(prediction)) {
    const same =
      (kind === "name" || kind === "address") && bends.has("case not folded")
        ? exactText(String(truth.text)) === exactText(String(prediction.text))
        : sameValue(kind, truth.value, prediction.value, bends);
    return same ? "right" : "wrong";
  }
  const named =
    bends.has("ambiguous counted right") &&
    prediction.issue === "ambiguous" &&
    (prediction.candidates ?? []).some((candidate) =>
      sameValue(kind, truth.value, candidate, bends),
    );
  return named ? "right" : "missing";
};

export const judge = (
  kind: Kind,
  truth: AnyField,
  prediction: AnyField,
  doubtful: boolean,
  bends: Bends,
): Judged => {
  const status = truthStatus(truth, bends);
  if (status === "not-looked-for") {
    return notScored;
  }
  if (status === "unreadable" || (doubtful && !bends.has("doubtful counted"))) {
    return { verdict: "doubtful", exact: "doubtful", refused: false };
  }
  if (status === "absent") {
    const invented = hasValue(prediction) && !bends.has("invented not counted");
    return {
      verdict: invented ? "invented" : "empty",
      exact: null,
      refused: false,
    };
  }
  if (!hasValue(truth)) {
    return { verdict: "unsettled", exact: null, refused: false };
  }
  const verdict = valueVerdict(kind, truth, prediction, bends);
  return {
    verdict,
    exact: exactVerdict(truth, prediction),
    refused: verdict === "missing" && prediction.status === "unreadable",
  };
};
