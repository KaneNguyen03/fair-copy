# The document schema, the normalisers and the validators

Plan entry 4. Everything after it stands on this: the generator writes truth in this schema, both extractors are scored in it, and the browser validates with it.

## Where it lives

- `core/src/document.schema.json`: the one JSON Schema of a document (draft 2020-12, using only the keywords and forms `core/src/schema-check.ts` reads; `schemaFormProblems` fails a test on any other keyword, a sibling beside `$ref` or `oneOf`, a list as `type`, an object or list in `const` or `enum`, a schema as `additionalProperties`, or a `$ref` that resolves to nothing).
- `core/src/document.generated.ts`: its TypeScript types, written by `npm run schema:types` (`tools/write-schema-types.ts`). `tools/schema-types.test.ts` fails when the file differs from what the generator writes today.
- `core/src/schema-check.ts`: `schemaErrors(value)` for a whole document and `errorsAgainst(name, value)` for one definition, which run in CI and in the browser. They read only a value's own properties, so a key named like `constructor`, `toString` or `__proto__` is refused where the schema does not name it.
- `core/src/reference.json`: the one table of currencies (minor digits, rounding units, bounds, markers), locales, tax rates, IBAN lengths, month names and the fields each source never looks for. `core/src/reference.ts` and Python (`batch/tests/test_reference.py`) both read it.
- `core/src/normalise.ts`, `format.ts`, `check-digits.ts` and `rules.ts` (the validators, and `readField`, which turns a text into a field).
- `core/src/examples/`: one small invented document for each source of plan section 4, and a receipt with a total only.

The schema is a JSON file rather than TypeScript because the Python generator of entry 5 reads it too. No JSON Schema package is installed: the plan names none, so the checker and the type generator read only the keywords this schema uses.

## A document

| Key             | Meaning                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `schemaVersion` | `1`. See "How the schema changes".                                                                          |
| `id`            | Letters, digits, `.`, `_` and `-`, up to 80.                                                                |
| `source`        | `cord`, `fcc`, `own-receipt`, `print-capture`, `fatura` or `generated`.                                     |
| `kind`          | `invoice` or `receipt`.                                                                                     |
| `locale`        | `vi-VN`, `id-ID`, `en-GB`, `en-US`, or `null` when nothing decides it.                                      |
| `country`       | `VN`, `ID`, `GB`, `US` or `null`; it selects the tax-number format and the tax rates.                       |
| `currency`      | The currency the document is written in, from its template, its dataset or its printed currency, or `null`. |
| `pageCount`     | 1 to 50: the pages given to the extractors.                                                                 |
| `fields`        | The 23 fields below, each always present.                                                                   |
| `lineItems`     | `read` with at least one row and their location, or one of the three kinds of missing.                      |

## Each field in one line

| Field              | Value        | Normalised as                                                                                              |
| ------------------ | ------------ | ---------------------------------------------------------------------------------------------------------- |
| `supplierName`     | text         | NFC, look-alike Ð read as Đ, invisible marks removed, trimmed, spaces collapsed, case-folded               |
| `supplierTaxId`    | tax number   | `{ country, id }`: the number found in the text, separators removed                                        |
| `supplierAddress`  | text         | as a name                                                                                                  |
| `buyerName`        | text         | as a name; FCC's advertiser                                                                                |
| `buyerTaxId`       | tax number   | as `supplierTaxId`                                                                                         |
| `buyerAddress`     | text         | as a name                                                                                                  |
| `series`           | identifier   | the Vietnamese invoice symbol (ký hiệu), as `number`                                                       |
| `number`           | identifier   | upper case, separators removed                                                                             |
| `issueDate`        | date         | ISO 8601                                                                                                   |
| `dueDate`          | date         | ISO 8601                                                                                                   |
| `poNumber`         | identifier   | as `number`; FCC's order number                                                                            |
| `periodStart`      | date         | ISO 8601; FCC's flight start                                                                               |
| `periodEnd`        | date         | ISO 8601; FCC's flight end                                                                                 |
| `currency`         | currency     | the printed currency, ISO 4217                                                                             |
| `subtotal`         | money        | `{ minor, currency }`                                                                                      |
| `discount`         | money        | a positive amount that the total subtracts, whatever sign, bracket or `(-)` the paper prints               |
| `taxRate`          | rate         | `{ milliPercent }`, thousandths of a per cent (8.875% = 8875), or `exempt` (KCT) or `not-declared` (KKKNT) |
| `tax`              | money        | `{ minor, currency }`                                                                                      |
| `serviceCharge`    | money        | `{ minor, currency }`                                                                                      |
| `rounding`         | money        | signed: what the paper adds to make a cash total                                                           |
| `total`            | money        | `{ minor, currency }`                                                                                      |
| `amountDue`        | money        | `{ minor, currency }`; FATURA's AMOUNT DUE                                                                 |
| `bankAccount`      | bank account | `{ scheme, country, number, bankCode, bankName }`; the bank printed after its own number, or `null`        |
| line `description` | text         | as a name                                                                                                  |
| line `quantity`    | quantity     | `{ milli }`, thousandths                                                                                   |
| line `unitPrice`   | unit price   | `{ micro, currency }`, millionths of the currency's main unit                                              |
| line `discount`    | money        | as `discount`; CORD's `menu.discountprice`                                                                 |
| line `taxRate`     | rate         | as `taxRate`, when the paper prints a rate on each line                                                    |
| line `amount`      | money        | `{ minor, currency }`; CORD's `menu.price`                                                                 |

Money is an integer of minor units with its currency, and the number of minor digits comes from the currency (`reference.json`): VND 0, IDR 2, GBP 2, USD 2, EUR 2. A unit price may carry up to six decimals, because a net price worked back from a gross one has them, and ends at ±9,007,199,254.740991 main units: `micro` is the largest whole number JavaScript and JSON hold exactly, so a unit price above about 9 billion dong or rupiah is refused. A location is a page number and a box `[x0, y0, x1, y1]` in fractions of the width and height of the image the extractor receives, so it does not depend on the resolution of a scan. Several locations mean the parts of one value, such as a row split across two pages.

## A field: read, or missing in one of three ways

- **read**: `text` is the printed value without its caption, with line breaks as one space: "0107654326", not "Mã số thuế: 0107654326". A currency sign, a percent sign, a unit and a prefix that belongs to the number ("HD-000123") stay. `value` is normalised, and `at` holds its locations (empty when unknown).
  - When the text can be read in two ways, `value` is `null`, `issue` is `ambiguous` and `candidates` holds every reading.
  - When it reads as no valid value, `value` is `null`, `issue` is `invalid` and `reason` says why.
- **absent**: the source has a class for the field, and this document carries no label for it. In the arithmetic rules an absent amount counts as zero.
- **unreadable**: the document carries it at `at`, but it cannot be read.
- **not-looked-for**: the source has no class for the field, or its class merges the field with another (CORD's `tax_and_service`). It is never scored. `reference.json` lists for each source the fields that are always not-looked-for (`fields`) and those that are when merged (`merged`); a test holds every example to it.

`readField(name, text, context, at)` builds a read field from its text with the field's normaliser, and `value-matches-text` uses the same map.

## The ambiguity rule

A text that can be read in two ways is reported as ambiguous, with every reading, unless the locale or the document decides; nothing guesses.

1. An amount's readings come from its structure and its currency: a separator followed by exactly three digits can be a decimal point only in a currency with at least three minor digits, and none of the five currencies has. So "1,000" in VND is 1,000 dong and "£1.234" is £1,234: the currency decides, whatever the locale. An amount therefore has one value or is refused, whatever the locale (rule 7 refuses some forms in en-GB and en-US); a property test holds it.
2. A unit price may have six decimals. In GBP, USD and EUR one decimal mark of the locale followed by three or more digits is a decimal ("£1.459" in en-GB); in VND and IDR three digits after one mark still group ("87,000" in IDR). In VND and IDR a unit price with two different marks that ends in three digits reads only when the first is the group mark and the last the decimal mark of the document's separators, or of the locale when the document gives none ("25.486,357" in vi-VN); otherwise it is refused ("2 480.000", "3,480.000"), because it is a quantity joined to a price or a misread mark.
3. When two readings remain, the document's own amounts decide when all of them show the same decimal mark ("40,000" and "50,000" group with a comma, so a dot is the decimal); one mark before three digits counts as a group mark there, except in a unit price in GBP, USD or EUR; otherwise the locale's separators decide (vi-VN and id-ID group with `.`, en-GB and en-US with `,`). With neither the result is ambiguous: a quantity "1.234" or "1,000" reads as either.
4. A first group that begins with 0 is never a thousands group: "0.350" kg is 0.35 and "0909123456" is no amount. All zeros ("0.000") still read as zero.
5. Decimals beyond the currency's digits are accepted only when they are zeros, a grouping separator also stands in the number, and they are not exactly three ("50.000,00" in VND reads 50,000; "1,234.000" is refused).
6. A currency sign or code in the text wins over the document's currency; two of them make the text invalid, and so does a sign between two numbers ("£12 £345"); `$` means USD.
7. A space or a narrow space groups digits and is never a decimal point; in en-GB and en-US a space group is never followed by a decimal ("2 125.00" is refused). With no locale, and in vi-VN and id-ID, it is accepted ("4 175.00" in USD reads $4,175.00), so entry 8 must not pass a quantity joined to a price.
8. A numeric date that is a valid day both ways ("03/04/2026") takes the locale's order; with no locale it is ambiguous. A two-digit year means 20yy. A clock time, a weekday, a place before a comma, a caption ending in a colon, `Ngày` and bracketed words are removed before the date is read. A text with a second date, before its last colon or in brackets, is refused ("Invoice date: 26/11/2026 Due: 26/12/2026").
9. A rate text with two different percentages, and a bank-account text with two unlabelled account numbers, are ambiguous. An IBAN is read to its country's length and needs a boundary after it, so a BIC behind it does not join it; a text that says IBAN, or begins like one (letters joined to digits, or two letters and two digits), and holds none that fits is invalid; so a bank name joined to its number ("MB1234567890") is refused too. A sort code is looked for only in a British or unknown country, or after its label, and is removed with its label. `bankName` holds the bank printed after its own number, cut at the next caption (reference, IBAN, sort code, account, a.n.): only after "tại", "at", "di" or "Bank:", or when it names a bank, ngân hàng or NH. A bank printed before the number, or a name not recognisable as a bank ("Barclays" alone), gives `null`. A tax-number text with two different runs of nine digits or more is refused.
10. Every parser refuses a text longer than the schema's 2,000 characters as invalid.

## The validators

A validator flags; it never changes a value. A rule runs only when the fields it needs are read with a value, and an arithmetic rule skips amounts in different currencies (`currency-consistent` flags those). A flag names only fields that were read, or for `location` an unreadable field with a place. An unreadable line discount counts as none in `line-arithmetic` and `lines-sum`.

| Rule                  | Fields                                                      | Reason given to the clerk                                                                                                                                                     |
| --------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value-ambiguous`     | every field                                                 | The text can be read in more than one way here, and nothing on the document decides which; a person must choose.                                                              |
| `value-invalid`       | every field                                                 | The text does not read as a valid value of this kind.                                                                                                                         |
| `value-matches-text`  | every read field                                            | The value recorded for this field is not what its text says, read with the document's locale and currency.                                                                    |
| `currency-consistent` | currency, every amount and unit price                       | Every amount on one document must be in the document's currency.                                                                                                              |
| `amount-bound`        | every amount and unit price                                 | No document of this kind that we expect carries an amount this large in this currency; it is probably a phone number or a reference read as money.                            |
| `line-arithmetic`     | quantity, unitPrice, discount, amount                       | On this line, quantity times unit price, less any line discount, does not give the line's amount, within what the printed digits allow.                                       |
| `lines-sum`           | amount of every line, line discounts, subtotal, total       | The line amounts do not add up to the subtotal or, on a paper without a subtotal, to the total.                                                                               |
| `total-arithmetic`    | subtotal, tax, serviceCharge, discount, rounding, total     | Subtotal plus tax and service, less any discount, plus any printed rounding, does not make the total; nor does it with the tax already inside the prices.                     |
| `tax-rate`            | taxRate, tax, subtotal, serviceCharge, discount, line rates | The tax is not the taxed amount times a rate this country uses (or the rate printed), on top of the prices or inside them, within the currency's rounding unit for each line. |
| `date-order`          | issueDate, dueDate, periodStart, periodEnd                  | The due date comes before the issue date, or a period ends before it starts.                                                                                                  |
| `tax-id-format`       | supplierTaxId, buyerTaxId                                   | This tax number does not have the length or shape this country's tax numbers have.                                                                                            |
| `tax-id-check-digit`  | supplierTaxId, buyerTaxId                                   | The check digit of this tax number does not match its other digits; a digit is probably misread.                                                                              |
| `bank-account-check`  | bankAccount                                                 | The bank account's check digits, sort code or routing number do not hold; a digit is probably misread.                                                                        |
| `location`            | every place                                                 | A place is on a page the document does not have, or its box has no width or height.                                                                                           |

Reference data behind the rules (`reference.json`, `core/src/check-digits.ts`):

- **Amount bounds**, at or above which an amount or unit price is flagged: a receipt 100 million VND or IDR, 10,000 GBP, USD or EUR; an invoice 100 billion VND or IDR, 10 million GBP, USD or EUR. A unit price ends at about 9 billion, so the invoice bound of VND and IDR never applies to it. In VND and IDR the invoice bound cannot catch a ten-digit phone or tax number read as an amount.
- **Tolerances**: a sum or a total within one rounding unit (one minor unit, except IDR, whose receipts print whole rupiah: 100 minor units). A line within two rounding units plus half a unit of the unit price's last printed digit times the quantity, plus, when the quantity has decimals, half a unit of its last digit times the price. The tax within the larger of one rounding unit and half a rounding unit for each line. Plan section 2 says one minor unit; this is a recorded departure.
- **Tax rates**: Vietnam 0, 5 and 10%, and 8% for issue dates from 1 February to 31 December 2022 and from 1 July 2023 to 31 December 2026; Indonesia 10, 11 and 12% (PPN, and the regional restaurant tax, which is capped at 10% rather than fixed at it); United Kingdom 0, 5 and 20%. The United States has no national list, so the rule does not run there. When every line carries the same rate, that rate is checked as if printed at the foot, with the discount and the service charge; a different rate printed at the foot is checked instead. When the lines carry different rates and every line has an amount, the tax is the sum of amount × rate, of (amount less the line's own discount) × rate, or of the first scaled by (lines + service − discount) ÷ lines. `exempt` and `not-declared` mean no tax. A price may contain the tax: the total then equals subtotal plus service, less the discount, plus the rounding, and the tax equals that amount times rate ÷ (100% + rate). Both identities must hold, so a misread total is still caught. On a paper without a subtotal, `lines-sum` asks the total to be the lines plus service, less the discount, plus the rounding, plus the tax, or the same without the tax only when the tax fits the fraction inside the total; it says nothing when a tax, service, discount or rounding is unreadable, invalid or not looked for.
- **Tax numbers**, the algorithms as python-stdnum documents them: Vietnam's MST has 10 digits, or 13 written as ten, a hyphen and three (a hyphenated text of another shape is invalid), check digit 10 − (Σ weights 31, 29, 23, 19, 17, 13, 7, 5, 3 mod 11), and a 12-digit personal number with no check digit; Indonesia's NPWP has 15 digits with a Luhn digit ninth, or 16 digits, a leading 0 with a Luhn digit tenth, otherwise a NIK not checked here; a British VAT number has 9 or 12 digits, weights 8 to 2, 10, 1 mod 97 in 0, 42 or 55 (0 for numbers below 100), or GD or HA with three digits; an American EIN has 9 digits and no check digit.
- **Bank accounts**: an IBAN by length (GB, IE, DE 22; FR, IT 27; NL 18; BE 16; ES 24) and mod 97; a British sort code of 6 digits with an 8-digit account; an American routing number by its 3-7-1 checksum.

## What each source carries that this schema has no field for

- **CORD**: payment (cash, change, card, e-money), counts, other service charges (`othersvc_price`), void items, sub-items of a menu line and `total_etc`. Its store information was never published, and it has no date or currency label, so the document's `currency` is set from the dataset. A line's `amount` is `menu.price` and its discount `menu.discountprice`; `rounding` takes `sub_total.etc` only when that closes the sum. Tax and service printed as one amount (`tax_and_service`) leave `tax` and `serviceCharge` not-looked-for. A receipt with a priced sub-item or an `othersvc_price` is flagged by `lines-sum` or `total-arithmetic` on its truth; entry 8 publishes those flags by rule, as for FATURA. Entry 8 decides "3.000x" (three units or three thousand), since CORD prints English separators more often than Indonesian ones.
- **FCC**: only advertiser, order number and flight dates are labelled; the order number is taken as `poNumber` and the flight as the period. The labels are volunteers' answers, not the printed strings, so entry 9 reports only the normalised match, writes `at` as `[]`, and leaves out documents that are not invoices or extends `kind`.
- **Kane's receipts**: payment method, cashier and change.
- **FATURA**: its TABLE is one region with no rows, so `lineItems` is not looked for. TOTAL WORDS, NOTE, CONDITIONS, LOGO, TITLE, the seller's e-mail and site, SEND TO and PAYMENT DETAILS have no field, and it has no service, rate, rounding or currency class. BUYER holds name, address, telephone and e-mail in one block: its first line is `buyerName`, and `buyerAddress` is not-looked-for. Its labels include captions ("TOTAL 828.69 EUR"), which entry 8 strips before reading. Its dates and totals are random, so `date-order` flags about half of the documents with both dates; entry 8 publishes the flags on its truth by rule, and entry 15 leaves `date-order` out for this source.
- **Generated and print-and-capture**: stamps, handwriting and folds are degradations, not fields.

## How the schema changes

A change of a required key or of a value's type raises `schemaVersion` and moves every committed file to the new shape in the same pull request; a reader refuses a version it does not know. The sealed 30 documents of entry 10 are hashed over their images and source labels, not over the document JSON, so a migration does not break the seal.

## What a later entry may not assume

- That a read field has a value: an ambiguous or invalid reading has `value: null`.
- That absent and not-looked-for are the same, or that a not-looked-for field can be scored. The truth's status decides whether a field is scored, and not-looked-for in a prediction counts as a miss; entry 11 writes the table of truth by prediction status.
- That every currency has two minor digits: always take them from `currencies`.
- That a `null` locale means en-US, or that `$` means USD outside this table.
- That the currency table, the tax rates, the bounds or the IBAN lengths are complete: a new source extends `reference.json`, with a test.
- That a document that passes the validators is right: they catch inconsistency, not truth. None of these is flagged today: one digit changed in a domestic bank account, a branch code read wrong, supplier and buyer tax numbers swapped (entry 16, by the supplier record); a wrong year of a date, and a service charge and a tax swapped (entry 15, which treats the year as unprotected); a credit note with positive amounts; an amount wrong by one rounding unit in its last digit (entry 15). A discount on a credit note is out of scope.
- That a validator repairs anything.
- That an Indonesian NIK, a Vietnamese personal number, an American EIN or a British sort code is verified by a check digit, or that a 13-digit Vietnamese branch number that lost a digit and its hyphen is caught: it reads as a 12-digit personal number (entry 16).
- That Vietnam's 8% rate holds after 31 December 2026: check for a new resolution in entries 6 and 27.
- That a printed 12% on an Indonesian invoice of 2025 or later is accepted: PMK 131/2024 charges it on 11/12 of the price, so its tax looks like 11% and `tax-rate` flags it. Any later Indonesian source adds that base.
- That `amountDue` is checked: no rule relates it to `total`, and a deposit has no field. Entry 16 states whether it reconciles on `total` or `amountDue`.
- That an amount arrives with its caption: "Tổng cộng: 1.234.567" and "Total: £12.50" are refused (entries 8, 12, 13, 14).
- That a rate cell without `%` reads: "10" is refused (entry 12). A dotted time "14.30" reads as an amount, and only entry 12's mapper can tell. A struck-out rate or tax box is recorded as absent (entries 5 and 8).
- That two spellings of one name are equal: "Hoà" and "Hòa", a curly and a straight apostrophe, "Ltd." and "Ltd" differ (entries 11 and 16). Identifiers keep a caption that is not removed before them and treat an en dash as a character ("INV–001" differs from "INV-001").
- That an amount in dong may carry decimal zeros without a group: "0.00" and "50000.00" are refused (entry 24).
- That a currency letter inside a word is no currency: in the currency field "C$", "A$" and "HK$" read as USD (an amount carrying them is refused), "đô la Mỹ" reads as VND, "Đồng tiền thanh toán: USD" names two currencies, and "US Dollars" is refused (entries 6 and 12).
- That a unit with a digit, a labelled quantity or a fraction reads: "12 m2", "SL: 2" and "1/2" are refused, and a quantity in brackets is negative (entries 6 and 12).
- That `formatAmount` prints what papers print: a negative dollar amount comes out "$-12.50", and rupiah always carry two decimals (entries 5 and 6).
- That a per-unit suffix, a tax letter or a space inside a number reads: "50.000đ/kg", "12.50T" and "75, 000" are refused.
- That a flag's detail is a sentence for a clerk: it is a short note, amounts are shown in vi-VN for dong and en-GB otherwise, `value-matches-text` prints the value as JSON, an ambiguous reading gives only its count and `tax-rate` gives no expected tax (entry 18). A flag is one group; it names only read fields, so a missing field that is the true cause is not named (entries 15 and 18).
- That the purity lint of `core/` catches everything: it refuses other workspaces, React, Vite, `import()` and Vitest outside tests, but passes `eval`, `new Function`, `Reflect.get(globalThis, "fetch")`, `Date.now()`, `new Date()`, `Math.random()`, `toLocaleString()` and `Intl`, a `node:` import under `// @ts-expect-error`, `process.env` in a `.js` file, and `../` from a file at `core/`'s root. `tsc -b` alone catches `createRequire`, `import.meta.glob`, `globalThis.fetch` and paths such as `./../../`. The next entry that touches the lint widens it.
- That extractor B answers in this schema: entry 14 gives B a small text-only schema of its own (each field a string or null, rows of strings, with `maxLength` and `maxItems`), and code builds the document with `readField` and A's boxes, then checks it with `schemaErrors`.
- That Python normalises: entry 5's generator writes text, status and place, and a Node step in core fills `value`, `issue` and `candidates` and runs `schemaErrors` and `validate`. Python's `jsonschema` accepts a trailing newline on every pattern, so CI checks the generator's truth with `schemaErrors`; it dumps JSON with `allow_nan=False`; and it writes real dates, because `IsoDate` accepts 2026-02-30.
- That a prediction carries confidence features or raw text: features live in a sidecar keyed by document id, extractor and field path (entries 13 and 14). For CORD and FCC a committed prediction keeps `text` only when it reads as a valid value within the bound; otherwise it is an invalid reading with the text `withheld`.
- That two locations mean a split row: a value printed on every page keeps its first place (entry 7). An unreadable truth keeps no text; the undamaged truth stays in the base document, and entry 10's manifest, keyed by id, holds the base, template, degradation, level, language and split.
- That `bankName` is the bank wherever it is printed: a bank before the number, or a name not recognisable as one, gives `null`, which entry 16 holds like a missing bank.
- That a bank account with the same number is the same account: entry 16 holds an equal number with a different or missing bank, and compares a British IBAN with its sort code and account itself.
- That two invoices with the same supplier and number are duplicates: Vietnamese numbers restart each year within an invoice symbol, so entry 16's key is supplier, `series` and number, and it compares the printed texts when the normalised numbers are equal.
- That a line's unit survives: "5 hộp" and "5 ream" read alike, and "500 g" and "0,5 kg" differ; the unit stays only in the text (entry 16).
- That every unit price reads back: `formatUnitPrice` does not read back for a price in dong or rupiah below 1,000 with exactly three decimals ("727,273" reads 727,273), so the templates of entries 5 and 6 never print one; for this reason the round-trip property draws multiples of 10,000 millionths in VND and IDR.
- That these ordinary marks read; they are refused: a dash or a zone beside a time ("17/08/2026 - 09:41", "09:41 WIB", "09.41") and "T2, 17/08/2026" (entry 24); a signed rounding "+300" (entries 5 and 24); a rate "10.000%" in vi-VN or id-ID, read as ten thousand per cent and dropped (entries 6 and 12); a minus before a bracket ("-(5.000)") (entry 24); a quantity with four decimals that are zeros ("2.0000") (entry 12).
- That a subtotal is a net amount: it is the figure the lines add up to. A net amount printed under tax-included lines is not the subtotal, and `lines-sum` flags it when it is taken as one (entries 6 and 24).
- That a paper with several rates passes `tax-rate` without them: a mixed-rate document passes only when every row has a rate and an amount, and a paper with several rates and none on its lines is flagged and goes to review. Entry 6 prints a rate and an amount on every row of a mixed-rate invoice, or expects the flag; entry 12 makes no line item of a remark row; entry 24 expects the flag on till receipts.
- That a tax-included bill with an untaxed optional service charge passes: `total-arithmetic` and `tax-rate` flag it, so the English receipt template of entry 6 prints none, or expects the flag. Where the country is null or the United States, a tax-included receipt without a subtotal is flagged by `lines-sum` (entries 6 and 24).
- That a misread unit price beside a quantity with decimals is caught: the line tolerance grows with half a unit of the quantity's last digit, so such a price is weakly protected (entry 15).
- That a tax in another currency is skipped: `tax-rate` compares it anyway, so beside `currency-consistent` it gives a second, false reason (entry 18).
- That `readField` gives a field the schema accepts in one pass: an empty text and a text over 2,000 characters give a reading the schema refuses, so entries 5, 8, 13 and 14 treat an empty text as absent, cut or withhold a text over the limit before `readField`, join line breaks themselves, and read the fields once with locale, currency and country and again with `contextOf(document)`.
- That the checker judges any JavaScript object: it reads enumerable own properties, so an own getter that throws makes it throw, and a non-enumerable key is not read. `JSON.parse` makes neither; entry 18 checks what the browser loads.
- That `schemaFormProblems` refuses every form the checker misreads: it lets through `required` or `additionalProperties: false` without `properties`, an unknown type name, a pattern invalid or valid only without the `u` flag, a `required` name with no property, `minimum` given as a string and an object without `additionalProperties`, which the checker reads as open. The next entry that edits the schema (entry 5) closes them, starting by compiling each pattern with `u`.
- That every currency table is in `reference.json`: the display symbols in `format.ts` and `homeLocale` in `reference.ts` stay in code; entry 5, whose Python generator prints amounts, moves them there.
- That the tests' numbers belong to no one: some are shaped like a dialable Vietnamese mobile number or an account number in a real bank's format. Entry 6's check of account numbers also covers phone-shaped strings.
- That every field has a reader: `buyerTaxId`, `buyerAddress`, `discount`, `taxRate`, `amountDue`, `periodStart` and `periodEnd` are outside the plan's 14 scored types, and no rule reads `lineItems.at` beyond `location`.
