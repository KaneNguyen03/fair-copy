# The document schema, the normalisers and the validators

Plan entry 4. Everything after it stands on this: the generator writes truth in this schema, both extractors are scored in it, and the browser validates with it.

## Where it lives

- `core/src/document.schema.json`: the one JSON Schema of a document (draft 2020-12, using only the keywords listed in `core/src/schema-check.ts`; a test fails on any other keyword).
- `core/src/document.generated.ts`: its TypeScript types, written by `npm run schema:types` (`tools/write-schema-types.ts`). `tools/schema-types.test.ts` fails when the file differs from what the generator writes today.
- `core/src/schema-check.ts`: `schemaErrors(value)`, the checker of that keyword subset, which runs in CI and in the browser.
- `core/src/normalise.ts`, `format.ts`, `check-digits.ts`, `reference.ts` (currencies, locales, tax rates, month names) and `rules.ts` (the validators).
- `core/src/examples/`: one small invented document for each source of plan section 4, and a receipt with a total only.

The schema is a JSON file rather than TypeScript because the Python generator of entry 5 and `llama-server`'s `json_schema` read it too. No JSON Schema package is installed: the plan names none, so the checker and the type generator read only the keywords this schema uses.

## A document

| Key             | Meaning                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `schemaVersion` | Always `1`.                                                                                                 |
| `id`            | Letters, digits, `.`, `_` and `-`, up to 80.                                                                |
| `source`        | `cord`, `fcc`, `own-receipt`, `print-capture`, `fatura` or `generated`.                                     |
| `kind`          | `invoice` or `receipt`.                                                                                     |
| `locale`        | `vi-VN`, `id-ID`, `en-GB`, `en-US`, or `null` when nothing decides it.                                      |
| `country`       | `VN`, `ID`, `GB`, `US` or `null`; it selects the tax-number format and the tax rates.                       |
| `currency`      | The currency the document is written in, from its template, its dataset or its printed currency, or `null`. |
| `pageCount`     | 1 to 50.                                                                                                    |
| `fields`        | The 21 fields below, each always present.                                                                   |
| `lineItems`     | `read` with its rows and their location, or one of the three kinds of missing.                              |

## Each field in one line

| Field              | Value         | Normalised as                                         |
| ------------------ | ------------- | ----------------------------------------------------- |
| `supplierName`     | text          | NFC, trimmed, spaces collapsed, case-folded           |
| `supplierTaxId`    | tax number    | `{ country, id }`, separators and labels removed      |
| `supplierAddress`  | text          | as a name                                             |
| `buyerName`        | text          | as a name; FCC's advertiser                           |
| `buyerTaxId`       | tax number    | as `supplierTaxId`                                    |
| `buyerAddress`     | text          | as a name                                             |
| `number`           | identifier    | upper case, separators removed                        |
| `issueDate`        | date          | ISO 8601                                              |
| `dueDate`          | date          | ISO 8601                                              |
| `poNumber`         | identifier    | as `number`; FCC's order number                       |
| `periodStart`      | date          | ISO 8601; FCC's flight start                          |
| `periodEnd`        | date          | ISO 8601; FCC's flight end                            |
| `currency`         | currency code | the printed currency, ISO 4217                        |
| `subtotal`         | money         | `{ minor, currency }`                                 |
| `discount`         | money         | written as a positive amount that the total subtracts |
| `taxRate`          | rate          | basis points, 10% = 1000                              |
| `tax`              | money         | `{ minor, currency }`                                 |
| `serviceCharge`    | money         | `{ minor, currency }`                                 |
| `total`            | money         | `{ minor, currency }`                                 |
| `amountDue`        | money         | `{ minor, currency }`; FATURA's AMOUNT DUE            |
| `bankAccount`      | bank account  | `{ scheme, country, number, bankCode }`               |
| line `description` | text          | as a name                                             |
| line `quantity`    | quantity      | `{ milli }`, thousandths                              |
| line `unitPrice`   | money         | `{ minor, currency }`                                 |
| line `amount`      | money         | `{ minor, currency }`                                 |

Money is an integer of minor units with its currency, and the number of minor digits comes from the currency (`core/src/reference.ts`): VND 0, IDR 2, GBP 2, USD 2, EUR 2. A location is a page number and a box `[x0, y0, x1, y1]` in fractions of the page's width and height, so it does not depend on the resolution of a scan. A row split across two pages carries one location on each.

## A field: read, or missing in one of three ways

- **read**: `text` as written, `value` normalised, `at` its locations (empty when unknown).
  - When the text can be read in two ways, `value` is `null`, `issue` is `ambiguous` and `candidates` holds every reading.
  - When it reads as no valid value, `value` is `null`, `issue` is `invalid` and `reason` says why.
- **absent**: looked for, and the document does not carry it. In `total-arithmetic` an absent tax, service or discount counts as zero.
- **unreadable**: the document carries it at `at`, but it cannot be read.
- **not-looked-for**: the source's labels do not carry it (CORD has no date class, FCC labels four fields). It is never scored.

## The ambiguity rule

A text that can be read in two ways is reported as ambiguous, with every reading, unless the locale or the document decides; nothing guesses.

1. An amount's readings come from its structure and its currency: a separator followed by exactly three digits can be a decimal point only in a currency with at least three minor digits, and none of the five currencies has. So "1,000" in VND is 1,000 dong and "£1.234" is £1,234: the currency decides, whatever the locale.
2. When two readings remain, the locale's separators choose (vi-VN and id-ID group with `.`, en-GB and en-US with `,`). With no locale the result is ambiguous: a quantity "1.234" or "1,000" reads as either.
3. A numeric date that is a valid day both ways ("03/04/2026") takes the locale's order (day first in vi-VN, id-ID and en-GB, month first in en-US); with no locale it is ambiguous. When only one way is a date ("13/04/2026"), or both give the same day, it is that day.
4. A two-digit year means 20yy.
5. Decimals beyond the currency's digits are accepted only when they are zeros and a grouping separator also stands in the number ("50.000,00" in VND).
6. A currency sign or code in the text wins over the document's currency; two of them make the text invalid; `$` means USD.
7. A space or a narrow space groups digits and is never a decimal point.
8. A rate text with two different percentages, and a bank-account text with two unlabelled account numbers, are ambiguous.

## The validators

A validator flags; it never changes a value. A rule runs only when the fields it needs are read with a value, and an arithmetic rule skips amounts in different currencies (`currency-consistent` flags those).

| Rule                  | Fields                                     | Reason given to the clerk                                                                                                                          |
| --------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value-ambiguous`     | every field                                | The text can be read in more than one way here, and nothing on the document decides which; a person must choose.                                   |
| `value-invalid`       | every field                                | The text does not read as a valid value of this kind.                                                                                              |
| `value-matches-text`  | every read field                           | The value recorded for this field is not what its text says, read with the document's locale and currency.                                         |
| `currency-consistent` | currency, every amount                     | Every amount on one document must be in the document's currency.                                                                                   |
| `amount-bound`        | every amount                               | No document of this kind that we expect carries an amount this large in this currency; it is probably a phone number or a reference read as money. |
| `line-arithmetic`     | quantity, unit price, amount               | On this line, quantity times unit price does not give the line's amount (within one minor unit).                                                   |
| `lines-sum`           | every line's amount, subtotal              | The line amounts do not add up to the subtotal.                                                                                                    |
| `total-arithmetic`    | subtotal, tax, service, discount, total    | Subtotal plus tax and service, less any discount, does not make the total.                                                                         |
| `tax-rate`            | tax rate, tax, subtotal, service, discount | The tax is not the subtotal (with or without service, less any discount) times a rate this country uses, within the currency's rounding unit.      |
| `date-order`          | issue and due dates, period start and end  | The due date comes before the issue date, or a period ends before it starts.                                                                       |
| `tax-id-format`       | supplier and buyer tax numbers             | This tax number does not have the length or shape this country's tax numbers have.                                                                 |
| `tax-id-check-digit`  | supplier and buyer tax numbers             | The check digit of this tax number does not match its other digits; a digit is probably misread.                                                   |
| `bank-account-check`  | bank account                               | The bank account's check digits, sort code or routing number do not hold; a digit is probably misread.                                             |

Reference data behind the rules (`core/src/reference.ts`, `core/src/check-digits.ts`):

- **Amount bounds**, at or above which an amount is flagged: a receipt 100 million VND or IDR, 10,000 GBP, USD or EUR; an invoice 100 billion VND or IDR, 10 million GBP, USD or EUR.
- **Rounding unit** of the tax rule: one minor unit, except IDR, whose receipts print whole rupiah (100 minor units).
- **Tax rates**: Vietnam 0, 5 and 10%, and 8% for issue dates from 1 February 2022 to 31 December 2026 (Resolution 204/2025/QH15); Indonesia 10, 11 and 12% (PPN, and the 10% regional restaurant tax); United Kingdom 0, 5 and 20%; the United States has no national list, so the rule does not run there.
- **Tax numbers**, the algorithms as python-stdnum documents them: Vietnam's MST has 10 digits (13 with a branch), check digit 10 − (Σ weights 31, 29, 23, 19, 17, 13, 7, 5, 3 mod 11), and a 12-digit personal number with no check digit; Indonesia's NPWP has 15 digits with a Luhn digit ninth, or 16 digits, a leading 0 with a Luhn digit tenth, otherwise a NIK not checked here; a British VAT number has 9 or 12 digits, weights 8 to 2, 10, 1 mod 97 in 0, 42 or 55 (0 for numbers below 100), or GD or HA with three digits; an American EIN has 9 digits and no check digit.
- **Bank accounts**: an IBAN by length (GB, IE, DE 22; FR, IT 27; NL 18; BE 16; ES 24) and mod 97; a British sort code of 6 digits with an 8-digit account; an American routing number by its 3-7-1 checksum.

## What each source cannot express

- **CORD**: payment (cash, change, card, e-money), counts, other service charges, tax and service printed as one amount, void items, sub-items of a menu line, per-line discounts and `total_etc`. Its store information was never published. It has no date and no currency label, so the document's `currency` is set from the dataset.
- **FCC**: only advertiser, order number and flight dates are labelled; the order number is taken as `poNumber` and the flight as the period. Lines are not labelled.
- **Kane's receipts**: payment method, cashier and change.
- **FATURA**: its TABLE is one region with no rows, so `lineItems` is not looked for. TOTAL WORDS, NOTE, CONDITIONS, LOGO, TITLE, the seller's e-mail and site, SEND TO and PAYMENT DETAILS have no field. Its GST number has no country.
- **Generated and print-and-capture**: stamps, handwriting and folds are degradations, not fields.

## What a later entry may not assume

- That a read field has a value: an ambiguous or invalid reading has `value: null`.
- That absent and not-looked-for are the same, or that a not-looked-for field can be scored.
- That every currency has two minor digits: always take them from `currencies`.
- That a `null` locale means en-US, or that `$` means USD outside this table.
- That the currency table, the tax rates, the bounds or the IBAN lengths are complete: a new source extends them here, with a test.
- That a row stands on one page.
- That a document that passes the validators is right: they catch inconsistency, not truth.
- That a validator repairs anything.
- That the checker reads a keyword it does not list: the keyword test fails first.
- That an Indonesian NIK, a Vietnamese personal number, an American EIN or a British sort code is verified by a check digit.
- That Vietnam's 8% rate holds after 31 December 2026.
