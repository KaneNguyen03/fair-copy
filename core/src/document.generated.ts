export type Document = {
  schemaVersion: 1;
  id: string;
  source: Source;
  kind: "invoice" | "receipt" | "order";
  locale: Locale;
  country: Country;
  currency: CurrencyCode | null;
  pageCount: number;
  fields: Fields;
  lineItems: LineItems;
};
export type Source =
  "cord" | "fcc" | "own-receipt" | "print-capture" | "fatura" | "generated";
export type Locale = "vi-VN" | "id-ID" | "en-GB" | "en-US" | null;
export type Country = "VN" | "ID" | "GB" | "US" | null;
export type CurrencyCode = "VND" | "IDR" | "GBP" | "USD" | "EUR";
export type Fields = {
  supplierName: TextField;
  supplierTaxId: TaxIdField;
  supplierAddress: TextField;
  buyerName: TextField;
  buyerTaxId: TaxIdField;
  buyerAddress: TextField;
  series: TextField;
  number: TextField;
  issueDate: DateField;
  dueDate: DateField;
  poNumber: TextField;
  periodStart: DateField;
  periodEnd: DateField;
  currency: CurrencyField;
  subtotal: MoneyField;
  discount: MoneyField;
  taxRate: RateField;
  tax: MoneyField;
  serviceCharge: MoneyField;
  rounding: MoneyField;
  total: MoneyField;
  amountDue: MoneyField;
  bankAccount: BankAccountField;
};
export type LineItems =
  Missing | { status: "read"; rows: Array<LineItem>; at: Locations };
export type LineItem = {
  description: TextField;
  quantity: QuantityField;
  unitPrice: UnitPriceField;
  discount: MoneyField;
  taxRate: RateField;
  amount: MoneyField;
  at: Locations;
};
export type Missing =
  | { status: "absent" }
  | { status: "unreadable"; at: Locations }
  | { status: "not-looked-for" };
export type Invalid = {
  status: "read";
  text: Text;
  value: null;
  issue: "invalid";
  reason: Text;
  at: Locations;
};
export type Text = string;
export type Location = { page: number; box: Array<number> };
export type Locations = Array<Location>;
export type Money = { minor: number; currency: CurrencyCode };
export type UnitPrice = { micro: number; currency: CurrencyCode };
export type IsoDate = string;
export type TaxId = { country: Country; id: string };
export type Quantity = { milli: number };
export type Rate = { milliPercent: number } | "exempt" | "not-declared";
export type BankAccount = {
  scheme: "iban" | "domestic";
  country: Country;
  number: string;
  bankCode: string | null;
  bankName: Text | null;
};
export type TextField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: Text; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<Text>;
      at: Locations;
    };
export type TaxIdField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: TaxId; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<TaxId>;
      at: Locations;
    };
export type DateField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: IsoDate; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<IsoDate>;
      at: Locations;
    };
export type CurrencyField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: CurrencyCode; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<CurrencyCode>;
      at: Locations;
    };
export type MoneyField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: Money; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<Money>;
      at: Locations;
    };
export type UnitPriceField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: UnitPrice; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<UnitPrice>;
      at: Locations;
    };
export type QuantityField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: Quantity; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<Quantity>;
      at: Locations;
    };
export type RateField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: Rate; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<Rate>;
      at: Locations;
    };
export type BankAccountField =
  | Missing
  | Invalid
  | { status: "read"; text: Text; value: BankAccount; at: Locations }
  | {
      status: "read";
      text: Text;
      value: null;
      issue: "ambiguous";
      candidates: Array<BankAccount>;
      at: Locations;
    };
