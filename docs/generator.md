# The generator, part 1

Plan entry 5. It writes an English invoice and the truth about it from one seed. Every accuracy figure on generated documents compares a reading with that truth, so the page and the truth must say the same thing; the tests below hold them to it.

## How a seed becomes a document

1. `draw.py` seeds `random.Random(seed)` and draws a supplier, a buyer, an issue date, terms, one to twenty lines from the supplier's own catalogue, a discount or none and a purchase-order number or none. Money is whole pence; the tax is worked out in fractions and rounded half up once.
2. `printed()` turns every value into the text the page shows (`£1,234.56`, `15 April 2026`, `GB 502 6368 66`), in Python, with month names from a list rather than the locale.
3. That one JSON object is the template's only data: `render.py` hands it to Typst as `sys.inputs.invoice`, and `templates/invoice.typ` reads nothing else.
4. Typst lays out the page with the committed fonts only (`ignore_system_fonts`, `fallback: false`) and writes the PDF, with no date (`set document(date: none)`).
5. Typst's own PNG export draws the page image at 150 pixels an inch; no other rasteriser is used.
6. Each printed value sits in a `mark`: a context block that asks Typst for its position (`here().position()`) and size (`measure`) and records them as `metadata` labelled `<fc>`. `typst.query` returns them, and the box of each field is that position over the page's width and height.
7. `truth.py` writes the draft truth: for each field and line cell, the text as printed (line breaks as one space), `read` or `absent`, and its box.
8. `tools/fill-truth.ts` runs `fillTruth` from `core/src/fill.ts`: `readField` fills `value`, `issue` and `candidates` with the project's own readers, once with the document's locale and again with `contextOf(document)`, then `schemaErrors` and `validate` run.
9. A document with a schema error, a flag or a second page is not written.
10. The PDF, the PNG and the truth are written as `generated-<seed>.pdf`, `.png` and `.json`.

`npm run generate -- --seed 1 --count 10` writes ten documents, seeds 1 to 10, into `data/generated/`, which git ignores. A refused seed is reported and the next one is drawn, up to twice the count.

## What varies, and what does not yet

| Varies                                                                                                          | Across 200 seeds           |
| --------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Supplier (10) and buyer (10), each with its own address, VAT number, bank and telephone                         | every one                  |
| The supplier's look: three letterhead layouts, two families, six accent colours, three titles, three date forms | all                        |
| One line to twenty, from catalogues with prices from £2.10 to £1,299.00, hourly quantities in halves            | every count from 1 to 20   |
| One VAT rate (20%, 0%) or two on one invoice, with a VAT column when there are two                              | 48 invoices with two rates |
| A discount (2.5%, 5%, 10% or a fixed sum) or none                                                               | 69 with one                |
| A purchase-order number in three forms, or none                                                                 | 152 with one               |
| The buyer's VAT number or none                                                                                  | 75 with one                |
| Long supplier names that wrap onto two lines                                                                    | 46                         |
| Unit prices with or without the pound sign, and the VAT number spaced or joined                                 | both                       |

Not yet, and the entry that adds it:

- One template, English, in GBP for a British supplier, on one A4 page: entry 6 adds the receipt, the purchase form, the two Vietnamese VAT layouts and the multi-page table.
- No damage, rotation, photograph or scan: entry 7.
- No line discount, service charge, cash rounding, tax inside the prices, credit note or second currency: entry 6 decides which templates print them.
- No hidden-instruction variants: entry 6.
- The bank name is printed on its own line, so `bankAccount` holds the IBAN alone and `bankName` is `null`.

## The truth

The generated source looks for every field, so a field the paper does not print is `absent` (`series`, `periodStart`, `periodEnd`, `serviceCharge`, `rounding`, and `buyerTaxId`, `poNumber`, `discount` or the single `taxRate` when not printed); nothing is `not-looked-for` or `unreadable`. Line cells carry their own rate only when the invoice has two rates. `amountDue` is printed and equals `total`.

`tools/fill-truth.ts` reads the drafts as JSON on standard input and writes one result for each on standard output: the truth as `JSON.stringify(document, null, 2)` with a final line break, its schema errors and its flags.

## The text layer

The tests read the PDF's text with pypdfium2, not with OCR, which this entry does not have:

- every truth text is in the page's text, whitespace collapsed;
- every token of the page that holds a digit is in some truth text, except two that the schema has no field for: the supplier's telephone number and the payment terms in days (`30 days`);
- the text inside each field's box contains that field's text, for every field and line cell of twenty seeds.

## Invented, and checked

- **Names**: the ten suppliers and ten buyers were written for this repository. Each was searched as an exact phrase on 26 December 2026; four that matched a real business were replaced (Brackenridge Joinery, Oakhurst Dental Practice, Calderbrook Engineering, Forgeway Precision Engineering). `name_check.py` keeps both lists, and a test holds the pools to them. Any plausible company name may still belong to a small firm the search did not show.
- **Addresses**: invented towns, with postcodes that begin with Q, a letter no British postcode area starts with.
- **E-mail and web**: `accounts@<name>.example.com` and `www.<name>.example.com` (RFC 2606).
- **Telephone**: Ofcom's drama ranges, 0113 to 0117 496 0000 to 0999, which cannot be allocated to anyone.
- **Bank**: invented bank names and IBANs with the bank code `EXMP`, valid by mod 97.
- **VAT numbers**: nine digits with a valid check, drawn from a fixed seed per party. A valid number may still be one HMRC has issued; entry 6's check of numbers that may belong to someone covers them with bank accounts.

## Fonts

Liberation Sans and Liberation Serif 2.1.5, Regular and Bold, metric-compatible with Arial and Times New Roman as office printers use them (`docs/design.md`). They are under the SIL Open Font License 1.1, copied with that licence (`fonts/LICENSE`) from Ubuntu's `fonts-liberation` 1:2.1.5-3. Typst embeds a subset of each in the PDF, which the licence allows.

| File                        | SHA-256                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| LiberationSans-Regular.ttf  | `4659bc0c58c5028dd488ec928d41d9265db43d9b669fc14ca8b0832daca7b144` |
| LiberationSans-Bold.ttf     | `3973aa5054fb467dd5627245d3dc82e37bf16fe075756156a570455871351582` |
| LiberationSerif-Regular.ttf | `705903ae1382f0150f115d6f10a30f5b2f3d6ade649c474afe6366c39174fb65` |
| LiberationSerif-Bold.ttf    | `9e66c25e20868756bf12eb24a520a4552727c9cd108f577f7ae33e3c0110e39c` |

## Packages

| Package      | Version | Licence                                                | Size                                                        | Use                                                   |
| ------------ | ------- | ------------------------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------- |
| `typst`      | 0.15.2  | Apache-2.0 (the Typst compiler and its Python binding) | wheel 35.5 MB on aarch64, 34.1 MB on x86-64; 79 MB unpacked | the template, the PDF, the PNG and the position query |
| `pypdfium2`  | 5.16.0  | Apache-2.0 or BSD-3-Clause; PDFium BSD-3-Clause        | wheel 4.0 MB on aarch64, 4.1 MB on x86-64; 9.4 MB unpacked  | reading the PDF's text layer in the tests             |
| `mypy` (dev) | 2.5.0   | MIT                                                    | wheel 14.2 MB on aarch64, 15.4 MB on x86-64; 20 MB unpacked | `npm run typecheck`, strict                           |

pypdfium2 ships no type marker, so `batch/stubs/pypdfium2/__init__.pyi` types the four calls the tests make.

## Determinism

The same seed gives the same bytes for the PDF, the PNG and the truth: twice in one process, and in two processes under `C.UTF-8` and `en_US.UTF-8`, the time zones `Pacific/Kiritimati` and `America/Adak` and the hash seeds 0 and 4242. The PDF holds no date and no random identifier; it does not depend on where the template file lies. The three samples, written on the ARM build machine, are rebuilt on GitHub's x86-64 runner in CI and come out as the same bytes, PNG included.

## Samples

`docs/generator/samples/` holds seeds 2, 171 and 175: a two-rate invoice with a discount, a twenty-line invoice from the supplier with the longest name, and a twenty-line two-rate invoice in the band layout. Their PDFs and PNGs are listed in `tools/allowed_media.json` as `generated`, MIT; a test rebuilds them and compares the bytes.

## Limits, and the entry that owns each

- A name, a VAT number or a town may match a real one the search did not find (entry 6 widens the check).
- A box is the typesetter's box of the value as laid out, ascender to descender; it is not tight to the ink (entry 7 maps it through each damage).
- The page image is what Typst's own renderer draws; a PDF viewer or a printer may anti-alias differently (entry 7 renders from the image, not the PDF).
- The text-layer test reads what pypdfium2 extracts; a value drawn as an image or outlines would escape it (no template does today; entry 6 keeps it so).
- The terms and the telephone number stand on the page without a field (entry 16 decides whether terms matter to reconciliation).
