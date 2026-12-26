import { describe, expect, it } from "vitest";
import {
  type Context,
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
} from "./normalise.ts";
import { currencies } from "./reference.ts";

type Kind =
  | "amount"
  | "discount"
  | "unit price"
  | "quantity"
  | "date"
  | "rate"
  | "tax number"
  | "bank account"
  | "currency"
  | "identifier"
  | "name";

type Place =
  | "vi-VN, VND"
  | "id-ID, IDR"
  | "en-GB, GBP"
  | "en-US, USD"
  | "no locale, USD"
  | "no locale, no currency";

type Row = [
  from: string,
  kind: Kind,
  place: Place,
  text: string,
  clerk: string,
];

const places: Record<Place, Context> = {
  "vi-VN, VND": { locale: "vi-VN", currency: "VND", country: "VN" },
  "id-ID, IDR": { locale: "id-ID", currency: "IDR", country: "ID" },
  "en-GB, GBP": { locale: "en-GB", currency: "GBP", country: "GB" },
  "en-US, USD": { locale: "en-US", currency: "USD", country: "US" },
  "no locale, USD": { locale: null, currency: "USD", country: null },
  "no locale, no currency": { locale: null, currency: null, country: null },
};

const readers: Record<
  Kind,
  (text: string, context: Context) => Reading<unknown>
> = {
  amount: parseAmount,
  discount: parseDiscount,
  "unit price": parseUnitPrice,
  quantity: parseQuantity,
  date: parseDate,
  rate: parseRate,
  "tax number": parseTaxId,
  "bank account": parseBankAccount,
  currency: (text) => parseCurrency(text),
  identifier: (text) => normaliseIdentifier(text),
  name: (text) => normaliseName(text),
};

const plain = (units: number, scale: number): string => {
  const sign = units < 0 ? "-" : "";
  const text = String(Math.abs(units)).padStart(scale + 1, "0");
  const whole = text.slice(0, text.length - scale);
  const fraction = text.slice(text.length - scale).replace(/0+$/u, "");
  return `${sign}${whole}${fraction ? `.${fraction}` : ""}`;
};

const asClerkReadsIt = (value: unknown): string => {
  if (typeof value !== "object" || value === null) {
    return String(value);
  }
  const record = value as Record<string, unknown>;
  if (typeof record.minor === "number") {
    const code = record.currency as keyof typeof currencies;
    return plain(record.minor, currencies[code].minorDigits);
  }
  if (typeof record.micro === "number") {
    return plain(record.micro, 6);
  }
  if (typeof record.milli === "number") {
    return plain(record.milli, 3);
  }
  if (typeof record.milliPercent === "number") {
    return `${plain(record.milliPercent, 3)}%`;
  }
  if (typeof record.id === "string") {
    return `${String(record.country)} ${record.id}`;
  }
  const { scheme, country, number, bankCode, bankName } = record;
  return [
    `${String(scheme)} ${String(country)} ${String(number)}`,
    ...(typeof bankCode === "string" ? [`code ${bankCode}`] : []),
    ...(typeof bankName === "string" ? [`at ${bankName}`] : []),
  ].join(" ");
};

const outcome = (reading: Reading<unknown>): string =>
  reading.kind === "ok"
    ? asClerkReadsIt(reading.value)
    : reading.kind === "ambiguous"
      ? `ambiguous: ${reading.candidates.map(asClerkReadsIt).join(" or ")}`
      : "invalid";

const papers: Row[] = [
  ["papers-1", "discount", "id-ID, IDR", "-5.000", "5000"],
  ["papers-1", "discount", "id-ID, IDR", "(5,000)", "5000"],
  ["papers-1, CORD v2 label", "discount", "id-ID, IDR", "-2,045", "2045"],
  ["papers-1, CORD v2 label", "discount", "id-ID, IDR", "-300", "300"],
  ["papers-1, CORD v2 label", "discount", "id-ID, IDR", "-2.727", "2727"],
  ["papers-1, CORD v2 label", "discount", "id-ID, IDR", "19,000", "19000"],
  ["papers-1, CORD preview", "discount", "id-ID, IDR", "-7,800", "7800"],
  ["readers-2", "discount", "id-ID, IDR", "-10.000", "10000"],
  ["readers-2", "discount", "id-ID, IDR", "(10.000)", "10000"],
  ["readers-2", "discount", "id-ID, IDR", "10.000-", "10000"],
  ["readers-2, FATURA", "discount", "no locale, USD", "(-) 31.83", "31.83"],
  ["honest-3", "discount", "vi-VN, VND", "-15.000", "15000"],
  ["honest-3", "discount", "vi-VN, VND", "(15.000)", "15000"],
  ["honest-3", "discount", "vi-VN, VND", "−15.000", "15000"],
  ["honest-3", "discount", "vi-VN, VND", "- 15.000", "15000"],
  ["honest-3", "discount", "en-GB, GBP", "-£5.00", "5"],
  ["readers-2", "discount", "vi-VN, VND", "5.000-", "5000"],
  ["readers-2", "discount", "en-GB, GBP", "3.00-", "3"],
  ["papers-2", "amount", "vi-VN, VND", "1,234.000", "invalid"],
  ["papers-2", "amount", "vi-VN, VND", "1.234,000", "invalid"],
  ["papers-2", "amount", "vi-VN, VND", "12.345,000 đ", "invalid"],
  ["papers-2", "amount", "vi-VN, VND", "2 150.000", "invalid"],
  ["papers-2", "amount", "id-ID, IDR", "1,250.000", "invalid"],
  ["papers-2", "amount", "id-ID, IDR", "Rp 1.250,000", "invalid"],
  ["papers-2", "amount", "id-ID, IDR", "2,750.000", "invalid"],
  ["papers-2", "amount", "vi-VN, VND", "50.000,00", "50000"],
  ["papers-2", "amount", "en-US, USD", "$1,234.500", "invalid"],
  ["papers-3", "quantity", "vi-VN, VND", "0.350", "0.35"],
  ["papers-3", "quantity", "vi-VN, VND", "0.512 kg", "0.512"],
  ["papers-3", "quantity", "vi-VN, VND", "0.275", "0.275"],
  ["papers-3", "quantity", "id-ID, IDR", "0.250", "0.25"],
  ["papers-3, CORD v2 label", "quantity", "id-ID, IDR", "0.354X", "0.354"],
  ["honest-2, CORD train label", "quantity", "id-ID, IDR", "0.264X", "0.264"],
  ["honest-2", "quantity", "vi-VN, VND", "0.525", "0.525"],
  ["honest-2", "quantity", "en-GB, GBP", "0,525", "0.525"],
  ["honest-2", "quantity", "no locale, no currency", "0.525", "0.525"],
  ["honest-2", "quantity", "no locale, no currency", "0,525", "0.525"],
  ["honest-2", "quantity", "vi-VN, VND", "00.375", "0.375"],
  ["honest-2", "quantity", "id-ID, IDR", "0.080", "0.08"],
  ["honest-2", "quantity", "en-US, USD", "0,375", "0.375"],
  ["papers-3", "quantity", "vi-VN, VND", "02", "2"],
  ["papers-3", "amount", "en-US, USD", "$0.125", "invalid"],
  ["papers-3", "amount", "en-US, USD", "$0.050", "invalid"],
  ["papers-3", "amount", "en-GB, GBP", "£0.145", "invalid"],
  ["papers-3", "amount", "vi-VN, VND", "0909123456", "invalid"],
  ["papers-3", "amount", "vi-VN, VND", "0312345678", "invalid"],
  ["papers-3", "amount", "vi-VN, VND", "021.555.123", "invalid"],
  ["papers-3", "amount", "vi-VN, VND", "028 382 123", "invalid"],
  ["papers-3", "amount", "vi-VN, VND", "0001234", "invalid"],
  ["honest-2", "amount", "id-ID, IDR", "0.000", "0"],
  ["papers-4", "unit price", "en-GB, GBP", "£1.459", "1.459"],
  ["papers-4", "unit price", "en-US, USD", "$3.459", "3.459"],
  ["papers-4", "unit price", "en-US, USD", "$12.500", "12.5"],
  ["papers-4", "unit price", "vi-VN, VND", "18.518,52", "18518.52"],
  ["papers-4", "unit price", "vi-VN, VND", "13.636,36", "13636.36"],
  ["papers-4", "unit price", "vi-VN, VND", "909,09", "909.09"],
  ["papers-4", "unit price", "vi-VN, VND", "9.259,2593", "9259.2593"],
  ["readers-12", "unit price", "vi-VN, VND", "4.545,45", "4545.45"],
  ["readers-12", "unit price", "en-GB, GBP", "£0.2845", "0.2845"],
  ["readers-12", "unit price", "en-US, USD", "$0.0125", "0.0125"],
  ["honest-1", "unit price", "en-GB, GBP", "£1.429", "1.429"],
  ["honest-1", "unit price", "en-US, USD", "$0.125", "0.125"],
  ["honest-1", "unit price", "en-GB, GBP", "£1.389", "1.389"],
  ["honest-1", "unit price", "en-US, USD", "$0.035", "0.035"],
  ["honest-1", "unit price", "vi-VN, VND", "23.148,15", "23148.15"],
  ["honest-1", "unit price", "en-GB, GBP", "£1.4567", "1.4567"],
  ["honest-1", "unit price", "id-ID, IDR", "1.234,567", "1234.567"],
  [
    "papers-4, MISA example",
    "unit price",
    "vi-VN, VND",
    "25.486,357",
    "25486.357",
  ],
  ["honest-1, CORD", "unit price", "id-ID, IDR", "87,000", "87000"],
  ["papers-10, CORD preview", "unit price", "id-ID, IDR", "@20.000", "20000"],
  ["papers-10, CORD preview", "unit price", "id-ID, IDR", "@21,000", "21000"],
  ["papers-10, CORD preview", "unit price", "id-ID, IDR", "@8000", "8000"],
  ["papers-10, CORD preview", "unit price", "id-ID, IDR", "@0", "0"],
  ["papers-10, CORD label", "unit price", "id-ID, IDR", "210.00 x", "210"],
  ["papers-10, CORD label", "unit price", "id-ID, IDR", "302.00 x", "302"],
  ["generated template", "unit price", "vi-VN, VND", "150.000", "150000"],
  ["papers-6", "date", "vi-VN, VND", "26/12/2026 14:30", "2026-12-26"],
  ["papers-6", "date", "vi-VN, VND", "26/12/2026 14:30:22", "2026-12-26"],
  ["papers-6", "date", "vi-VN, VND", "14:30 26/12/2026", "2026-12-26"],
  ["papers-6", "date", "vi-VN, VND", "2026-12-26 14:30:00", "2026-12-26"],
  ["papers-6", "date", "en-US, USD", "12/26/2026 2:30 PM", "2026-12-26"],
  ["papers-6", "date", "vi-VN, VND", "Ngày: 26/12/2026", "2026-12-26"],
  ["papers-6", "date", "vi-VN, VND", "Ngày 26-12-2026", "2026-12-26"],
  ["papers-6", "date", "en-GB, GBP", "Invoice date: 26/12/2026", "2026-12-26"],
  ["papers-6", "date", "en-US, USD", "Due: 12/26/2026", "2026-12-26"],
  ["papers-6", "date", "vi-VN, VND", "Thứ 7, 26/12/2026", "2026-12-26"],
  ["papers-6", "date", "en-GB, GBP", "Sat 26 Dec 2026", "2026-12-26"],
  [
    "papers-6",
    "date",
    "en-US, USD",
    "Saturday, December 26, 2026",
    "2026-12-26",
  ],
  ["papers-6", "date", "id-ID, IDR", "Sabtu, 26 Desember 2026", "2026-12-26"],
  [
    "papers-6",
    "date",
    "vi-VN, VND",
    "Ngày (Date) 26 tháng (month) 12 năm (year) 2026",
    "2026-12-26",
  ],
  [
    "papers-6",
    "date",
    "vi-VN, VND",
    "Hà Nội, ngày 26 tháng 12 năm 2026",
    "2026-12-26",
  ],
  ["papers-6", "date", "id-ID, IDR", "Jakarta, 26 Desember 2026", "2026-12-26"],
  ["papers-6", "date", "en-GB, GBP", "26 / 12 / 2026", "2026-12-26"],
  ["papers-6", "date", "vi-VN, VND", "26 tháng 12, 2026", "2026-12-26"],
  ["papers-6", "date", "en-GB, GBP", "26DEC2026", "2026-12-26"],
  ["papers-6", "date", "en-US, USD", "Dec 26,2026", "2026-12-26"],
  ["papers-6", "date", "id-ID, IDR", "2 Nopember 2026", "2026-11-02"],
  ["papers-6", "date", "id-ID, IDR", "2 Pebruari 2026", "2026-02-02"],
  ["papers-6", "date", "en-GB, GBP", "26/12/2026.", "2026-12-26"],
  [
    "papers-6",
    "date",
    "vi-VN, VND",
    "TP. Hồ Chí Minh, ngày 05 tháng 11 năm 2026",
    "2026-11-05",
  ],
  ["papers-6", "date", "en-GB, GBP", "Invoice Date: 5 Nov 2026", "2026-11-05"],
  ["honest-14", "date", "vi-VN, VND", "15/04/2026 10:35", "2026-04-15"],
  ["honest-14", "date", "en-US, USD", "04-15-2026 08:12 PM", "2026-04-15"],
  ["honest-14", "date", "vi-VN, VND", "Ngày: 15/04/2026", "2026-04-15"],
  [
    "honest-14",
    "date",
    "vi-VN, VND",
    "Ngày (Date) 15 tháng (month) 04 năm (year) 2026",
    "2026-04-15",
  ],
  ["honest-14", "date", "vi-VN, VND", "Ngày 15/04/2026", "2026-04-15"],
  ["honest-14", "date", "vi-VN, VND", "2026-04-15 10:35", "2026-04-15"],
  ["engineering S2", "date", "id-ID, IDR", "12 constructor 2024", "invalid"],
  ["engineering S2", "date", "en-US, USD", "constructor 12, 2024", "invalid"],
  ["engineering S2", "date", "en-GB, GBP", "12 toString 2024", "invalid"],
  ["engineering S2", "date", "en-GB, GBP", "12 __proto__ 2024", "invalid"],
  [
    "papers-7",
    "tax number",
    "en-GB, GBP",
    "VAT Registration No: 980 7806 84",
    "GB 980780684",
  ],
  [
    "papers-7",
    "tax number",
    "en-GB, GBP",
    "VAT Number: 980 7806 84",
    "GB 980780684",
  ],
  [
    "papers-7",
    "tax number",
    "en-GB, GBP",
    "VAT ID: GB980780684",
    "GB 980780684",
  ],
  [
    "papers-7",
    "tax number",
    "en-GB, GBP",
    "VAT Registration No. 980 7806 84",
    "GB 980780684",
  ],
  [
    "papers-7",
    "tax number",
    "vi-VN, VND",
    "Tax code: 0100233488",
    "VN 0100233488",
  ],
  [
    "papers-7",
    "tax number",
    "vi-VN, VND",
    "Mã số thuế/Tax code: 0100233488",
    "VN 0100233488",
  ],
  [
    "papers-7",
    "tax number",
    "vi-VN, VND",
    "Mã số thuế (Tax code): 0100233488",
    "VN 0100233488",
  ],
  [
    "papers-7",
    "tax number",
    "vi-VN, VND",
    "MST/CCCD: 079099012345",
    "VN 079099012345",
  ],
  [
    "papers-7",
    "tax number",
    "vi-VN, VND",
    "0314409058–002",
    "VN 0314409058002",
  ],
  [
    "papers-7",
    "tax number",
    "id-ID, IDR",
    "NPWP No. 01.312.166.0-091.000",
    "ID 013121660091000",
  ],
  [
    "papers-7",
    "tax number",
    "id-ID, IDR",
    "No. NPWP: 01.312.166.0-091.000",
    "ID 013121660091000",
  ],
  ["papers-7", "tax number", "en-US, USD", "FEIN: 12-3456789", "US 123456789"],
  [
    "papers-7",
    "tax number",
    "en-US, USD",
    "Tax ID No. 12-3456789",
    "US 123456789",
  ],
  [
    "papers-7",
    "tax number",
    "en-US, USD",
    "Federal Tax ID: 12-3456789",
    "US 123456789",
  ],
  ["papers-7", "tax number", "en-US, USD", "EIN #12-3456789", "US 123456789"],
  [
    "honest-13",
    "tax number",
    "vi-VN, VND",
    "0107654326-001",
    "VN 0107654326001",
  ],
  ["honest-13", "tax number", "vi-VN, VND", "0107654326-01", "invalid"],
  ["honest-13", "tax number", "vi-VN, VND", "010765436-001", "invalid"],
  ["honest-13", "tax number", "vi-VN, VND", "031098765-001", "invalid"],
  ["honest-13", "tax number", "vi-VN, VND", "0310987650-01", "invalid"],
  [
    "papers-8, locale rule without the document",
    "quantity",
    "vi-VN, VND",
    "1.250",
    "1250",
  ],
  ["papers-9", "amount", "en-GB, GBP", "£12 £345", "invalid"],
  ["papers-9", "amount", "en-US, USD", "$5 $100", "invalid"],
  ["papers-9", "amount", "vi-VN, VND", "100đ 200đ", "invalid"],
  ["papers-9", "amount", "en-US, USD", "$1 USD 250.00", "invalid"],
  ["papers-9", "amount", "en-GB, GBP", "2 125.00", "invalid"],
  ["papers-9", "amount", "en-US, USD", "3 150.00", "invalid"],
  ["papers-9", "amount", "en-GB, GBP", "£25 £150", "invalid"],
  ["papers-10", "amount", "en-US, USD", "12.50-", "-12.5"],
  ["papers-10", "amount", "en-US, USD", "$12.50-", "-12.5"],
  ["papers-10", "amount", "vi-VN, VND", "–50.000", "-50000"],
  ["papers-10", "amount", "vi-VN, VND", "1.500.000 đ.", "1500000"],
  ["papers-10", "amount", "en-GB, GBP", "£1,234.56.", "1234.56"],
  ["papers-10", "amount", "vi-VN, VND", "*1.234.567*", "1234567"],
  ["papers-10", "amount", "id-ID, IDR", "=45.000", "45000"],
  ["papers-10", "amount", "en-US, USD", "US $1,234.56", "1234.56"],
  ["papers-10", "amount", "id-ID, IDR", "IDR. 45.000", "45000"],
  ["papers-10", "amount", "vi-VN, VND", "80.000 đ.", "80000"],
  ["papers-10", "amount", "en-US, USD", "–45.10", "-45.1"],
  ["CORD", "amount", "id-ID, IDR", "45.500,-", "45500"],
  ["papers-12", "rate", "en-US, USD", "8.875%", "8.875%"],
  ["papers-12", "rate", "en-US, USD", "6.625%", "6.625%"],
  ["papers-12", "rate", "en-US, USD", "4.225%", "4.225%"],
  ["papers-12", "rate", "en-US, USD", "7.000%", "7%"],
  ["papers-12", "rate", "en-US, USD", "8.2500%", "8.25%"],
  ["papers-12", "rate", "en-GB, GBP", "20.000%", "20%"],
  ["honest-6", "rate", "vi-VN, VND", "KCT", "exempt"],
  ["honest-6", "rate", "vi-VN, VND", "KKKNT", "not-declared"],
  ["honest-6", "rate", "vi-VN, VND", "Không chịu thuế", "exempt"],
  ["honest-6", "rate", "en-GB, GBP", "exempt", "exempt"],
  ["honest-6", "rate", "en-US, USD", "7.375%", "7.375%"],
  ["generated template", "rate", "vi-VN, VND", "8%", "8%"],
  ["print-capture template", "rate", "en-GB, GBP", "20%", "20%"],
  ["honest-12", "rate", "id-ID, IDR", "1,1%", "1.1%"],
  ["papers-15", "currency", "no locale, no currency", "VNÐ", "VND"],
  [
    "papers-14",
    "bank account",
    "vi-VN, VND",
    "STK: 19 03 12 34 56 78 90",
    "domestic VN 19031234567890",
  ],
  [
    "papers-14",
    "bank account",
    "vi-VN, VND",
    "TK 12 34 56 78 90",
    "domestic VN 1234567890",
  ],
  [
    "papers-14",
    "bank account",
    "vi-VN, VND",
    "Số tài khoản: 0071.000.123.456",
    "domestic VN 0071000123456",
  ],
  [
    "papers-14",
    "bank account",
    "id-ID, IDR",
    "BCA No. Rek. 123.456.7890",
    "domestic ID 1234567890",
  ],
  [
    "papers-14",
    "bank account",
    "en-GB, GBP",
    "Sort code: 123456 Account number: 12345678",
    "domestic GB 12345678 code 123456",
  ],
  [
    "papers-14",
    "bank account",
    "en-US, USD",
    "Routing Transit Number 021000021 Account 123456789",
    "domestic US 123456789 code 021000021",
  ],
  [
    "papers-14",
    "bank account",
    "en-US, USD",
    "RT# 021000021 Acct 1234567890",
    "domestic US 1234567890 code 021000021",
  ],
  [
    "papers-14",
    "bank account",
    "en-GB, GBP",
    "Sort Code 12–34–56 Account 12345678",
    "domestic GB 12345678 code 123456",
  ],
  [
    "papers-14",
    "bank account",
    "vi-VN, VND",
    "STK 19-03-12 34567890",
    "domestic VN 19031234567890",
  ],
  [
    "readers-9",
    "bank account",
    "en-GB, GBP",
    "S/C 404006 A/C 12345678",
    "domestic GB 12345678 code 404006",
  ],
  [
    "papers-5",
    "bank account",
    "en-GB, GBP",
    "IBAN: GB29 NWBK 6016 1331 9268 19 BIC: NWBKGB2L",
    "iban GB GB29NWBK60161331926819",
  ],
  [
    "papers-5",
    "bank account",
    "en-GB, GBP",
    "GB29 NWBK 6016 1331 9268 19 SWIFT NWBKGB2L",
    "iban GB GB29NWBK60161331926819",
  ],
  [
    "papers-5",
    "bank account",
    "en-GB, GBP",
    "GB29NWBK60161331926819 BIC: NWBKGB2L",
    "iban GB GB29NWBK60161331926819",
  ],
  [
    "papers-5",
    "bank account",
    "en-GB, GBP",
    "IBAN GB29 NWBK 6016 1331 9268 19 Swift code NWBKGB2L",
    "iban GB GB29NWBK60161331926819",
  ],
  [
    "papers-5",
    "bank account",
    "en-GB, GBP",
    "IBAN: GB82 WEST 1234 5698 7654 32 BIC: WESTGB2L",
    "iban GB GB82WEST12345698765432",
  ],
  [
    "papers-5",
    "bank account",
    "en-GB, GBP",
    "IBAN CH93 0076 2011 6238 5295 7",
    "invalid",
  ],
  [
    "papers-5",
    "bank account",
    "en-GB, GBP",
    "IBAN GB82 WEST 1234 5698 7654 3",
    "invalid",
  ],
  [
    "readers-9",
    "bank account",
    "vi-VN, VND",
    "0071 0012 3456 7 tại Ngân hàng Mẫu",
    "domestic VN 0071001234567 at ngân hàng mẫu",
  ],
  ["papers-15", "amount", "vi-VN, VND", "1.234.567 VNÐ", "1234567"],
  ["papers-15", "amount", "vi-VN, VND", "250.000 VNÐ", "250000"],
  ["papers-15", "name", "vi-VN, VND", "CÔNG TY ÐẠI PHÁT", "công ty đại phát"],
  ["papers-15", "name", "vi-VN, VND", "​Công ty Mẫu", "công ty mẫu"],
  ["papers-16, CORD", "quantity", "id-ID, IDR", "1X", "1"],
  ["papers-16, CORD", "quantity", "id-ID, IDR", "3 x", "3"],
  ["CORD", "quantity", "id-ID, IDR", "x2", "2"],
  ["papers-18", "amount", "en-US, USD", "-$45.10", "-45.1"],
  ["papers-18", "amount", "en-US, USD", "$-45.10", "-45.1"],
  ["papers-18", "amount", "en-US, USD", "($45.10)", "-45.1"],
  ["papers-18", "amount", "id-ID, IDR", "Rp 15.000", "15000"],
  ["papers-18", "amount", "id-ID, IDR", "Rp 15.000,00", "15000"],
  ["papers-18, CORD", "amount", "id-ID, IDR", "88,000.00", "88000"],
  ["papers-18, CORD", "amount", "id-ID, IDR", "117,999.00", "117999"],
  ["papers-8, CORD preview", "amount", "id-ID, IDR", "8.500,00", "8500"],
  ["papers-8, CORD preview", "amount", "id-ID, IDR", "226,500.00", "226500"],
  ["papers-8, CORD", "amount", "id-ID, IDR", "13,636", "13636"],
  ["papers-8, CORD", "amount", "id-ID, IDR", "80,000.00", "80000"],
  ["papers-18, CORD", "amount", "id-ID, IDR", "48.000", "48000"],
  ["papers-18, CORD", "amount", "id-ID, IDR", "Rp 16.500", "16500"],
  ["FATURA", "amount", "no locale, USD", "$870.74", "870.74"],
  ["readers-8, FATURA", "amount", "en-US, USD", "828.69 EUR", "828.69"],
  ["written from knowledge", "amount", "vi-VN, VND", "1.234.567 ₫", "1234567"],
  ["written from knowledge", "amount", "vi-VN, VND", "1.234.567đ", "1234567"],
  [
    "written from knowledge",
    "amount",
    "vi-VN, VND",
    "1.234.567 VNĐ",
    "1234567",
  ],
  ["written from knowledge", "amount", "vi-VN, VND", "125,000", "125000"],
  ["written from knowledge", "amount", "vi-VN, VND", "125.000", "125000"],
  ["written from knowledge", "amount", "vi-VN, VND", "25.000 đ", "25000"],
  [
    "written from knowledge",
    "amount",
    "vi-VN, VND",
    "2.500.000 VND",
    "2500000",
  ],
  ["written from knowledge", "amount", "vi-VN, VND", "1 250 000 ₫", "1250000"],
  ["written from knowledge", "amount", "vi-VN, VND", "-15.000", "-15000"],
  ["written from knowledge", "amount", "vi-VN, VND", "(15.000)", "-15000"],
  ["written from knowledge", "amount", "vi-VN, VND", "87.000 đồng", "87000"],
  ["written from knowledge", "amount", "id-ID, IDR", "Rp 45.500", "45500"],
  ["written from knowledge", "amount", "id-ID, IDR", "Rp45.500,00", "45500"],
  [
    "written from knowledge",
    "amount",
    "id-ID, IDR",
    "Rp. 1.250.000",
    "1250000",
  ],
  ["written from knowledge", "amount", "id-ID, IDR", "Rp 12.500,-", "12500"],
  [
    "written from knowledge",
    "amount",
    "id-ID, IDR",
    "IDR 3.000.000",
    "3000000",
  ],
  ["written from knowledge", "amount", "id-ID, IDR", "45,500", "45500"],
  ["written from knowledge", "amount", "id-ID, IDR", "45.500", "45500"],
  [
    "written from knowledge",
    "amount",
    "id-ID, IDR",
    "1.234.567,89",
    "1234567.89",
  ],
  ["written from knowledge", "amount", "id-ID, IDR", "Rp 0", "0"],
  ["written from knowledge", "amount", "id-ID, IDR", "135.000", "135000"],
  ["written from knowledge", "amount", "id-ID, IDR", "Rp 7.350", "7350"],
  ["written from knowledge", "amount", "en-GB, GBP", "£1,234.56", "1234.56"],
  ["written from knowledge", "amount", "en-GB, GBP", "£12.50", "12.5"],
  ["written from knowledge", "amount", "en-GB, GBP", "1,250.00", "1250"],
  ["written from knowledge", "amount", "en-GB, GBP", "£0.99", "0.99"],
  ["written from knowledge", "amount", "en-GB, GBP", "GBP 2,500.00", "2500"],
  ["written from knowledge", "amount", "en-GB, GBP", "£1,000", "1000"],
  ["written from knowledge", "amount", "en-GB, GBP", "-£5.00", "-5"],
  ["written from knowledge", "amount", "en-GB, GBP", "(£45.00)", "-45"],
  ["written from knowledge", "amount", "en-GB, GBP", "£ 15", "15"],
  ["written from knowledge", "amount", "en-US, USD", "$1,234.56", "1234.56"],
  ["written from knowledge", "amount", "en-US, USD", "$12,500", "12500"],
  ["written from knowledge", "amount", "en-US, USD", "USD 45.00", "45"],
  ["written from knowledge", "amount", "en-US, USD", "$0.50", "0.5"],
  ["written from knowledge", "amount", "en-US, USD", "US$ 3,000.00", "3000"],
  [
    "written from knowledge",
    "amount",
    "en-US, USD",
    "$1,000,000.00",
    "1000000",
  ],
  ["written from knowledge", "amount", "en-US, USD", "($250.00)", "-250"],
  [
    "written from knowledge",
    "amount",
    "no locale, no currency",
    "$725.30",
    "725.3",
  ],
  [
    "written from knowledge",
    "amount",
    "no locale, no currency",
    "€1.234,56",
    "1234.56",
  ],
  ["written from knowledge", "date", "vi-VN, VND", "15/04/2026", "2026-04-15"],
  [
    "written from knowledge",
    "date",
    "vi-VN, VND",
    "Ngày 15 tháng 04 năm 2026",
    "2026-04-15",
  ],
  [
    "written from knowledge",
    "date",
    "vi-VN, VND",
    "ngày 5 tháng 1 năm 2026",
    "2026-01-05",
  ],
  ["written from knowledge", "date", "vi-VN, VND", "03/04/2026", "2026-04-03"],
  ["written from knowledge", "date", "vi-VN, VND", "15-04-2026", "2026-04-15"],
  ["written from knowledge", "date", "vi-VN, VND", "15.04.2026", "2026-04-15"],
  ["written from knowledge", "date", "id-ID, IDR", "15/04/2026", "2026-04-15"],
  [
    "written from knowledge",
    "date",
    "id-ID, IDR",
    "15 April 2026",
    "2026-04-15",
  ],
  [
    "written from knowledge",
    "date",
    "id-ID, IDR",
    "15 Agustus 2026",
    "2026-08-15",
  ],
  ["written from knowledge", "date", "id-ID, IDR", "01 Mei 2026", "2026-05-01"],
  [
    "written from knowledge",
    "date",
    "id-ID, IDR",
    "Tgl: 03/04/26",
    "2026-04-03",
  ],
  ["written from knowledge", "date", "id-ID, IDR", "15 Des 2026", "2026-12-15"],
  ["written from knowledge", "date", "id-ID, IDR", "2026-04-15", "2026-04-15"],
  ["written from knowledge", "date", "en-GB, GBP", "15/04/2026", "2026-04-15"],
  ["written from knowledge", "date", "en-GB, GBP", "03/04/2026", "2026-04-03"],
  [
    "written from knowledge",
    "date",
    "en-GB, GBP",
    "15th April 2026",
    "2026-04-15",
  ],
  ["written from knowledge", "date", "en-GB, GBP", "15 Apr 2026", "2026-04-15"],
  ["written from knowledge", "date", "en-GB, GBP", "15-Apr-2026", "2026-04-15"],
  ["written from knowledge", "date", "en-GB, GBP", "1 Sept 2026", "2026-09-01"],
  ["written from knowledge", "date", "en-US, USD", "04/15/2026", "2026-04-15"],
  ["written from knowledge", "date", "en-US, USD", "03/04/2026", "2026-03-04"],
  [
    "written from knowledge",
    "date",
    "en-US, USD",
    "April 15, 2026",
    "2026-04-15",
  ],
  [
    "written from knowledge",
    "date",
    "en-US, USD",
    "Apr 15, 2026",
    "2026-04-15",
  ],
  ["written from knowledge", "date", "en-US, USD", "4/15/26", "2026-04-15"],
  [
    "written from knowledge",
    "date",
    "no locale, no currency",
    "20-Mar-2008",
    "2008-03-20",
  ],
  [
    "written from knowledge",
    "date",
    "no locale, no currency",
    "31-May-1999",
    "1999-05-31",
  ],
  ["written from knowledge", "date", "en-GB, GBP", "29/02/2028", "2028-02-29"],
];

const refused: [from: string, kind: Kind, place: Place, text: string][] = [
  ["papers-4", "quantity", "vi-VN, VND", "1,2345"],
  ["papers-10", "amount", "vi-VN, VND", "50.000đ/kg"],
  ["papers-10", "amount", "en-GB, GBP", "£12.50 each"],
  ["papers-10", "amount", "en-GB, GBP", "12.50T"],
  ["papers-10", "amount", "vi-VN, VND", "75, 000"],
  ["papers-11", "amount", "vi-VN, VND", "500.00"],
  ["papers-17", "rate", "vi-VN, VND", "10"],
  ["papers-16", "quantity", "en-GB, GBP", "SL: 2"],
  ["papers-16", "quantity", "en-GB, GBP", "1/2"],
  ["papers-17", "amount", "vi-VN, VND", "Tổng cộng: 1.234.567"],
  ["papers-17", "amount", "en-GB, GBP", "Total: £12.50"],
  ["papers-11", "amount", "vi-VN, VND", "0.00"],
  ["papers-11", "amount", "vi-VN, VND", "0,00"],
  ["papers-16", "quantity", "vi-VN, VND", "12 m2"],
  ["papers-16", "quantity", "vi-VN, VND", "12 m²"],
];

describe("texts as they stand on Vietnamese, Indonesian, British and American papers, each with the source of its form", () => {
  it("holds at least 150 rows, and names a source for each", () => {
    expect(papers.length).toBeGreaterThanOrEqual(150);
    for (const [from] of papers) {
      expect(from.length).toBeGreaterThan(3);
    }
  });

  it.each(papers)(
    "%s: the %s in %s, %j, reads as %s",
    (_, kind, place, text, clerk) => {
      expect(outcome(readers[kind](text, places[place]))).toBe(clerk);
    },
  );

  it.each(refused)(
    "%s, a limit docs/schema.md names: the %s in %s, %j, is refused",
    (_, kind, place, text) => {
      expect(outcome(readers[kind](text, places[place]))).toBe("invalid");
    },
  );
});
