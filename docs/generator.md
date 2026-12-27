# The generator

Plan entries 5 and 6a. From one seed it writes one of four English papers and the truth about it: an invoice, an invoice whose table runs over two or three pages (the long invoice), a till receipt and a purchase order. Every accuracy figure on generated documents compares a reading with that truth, so the page and the truth must say the same thing; the tests below hold them to it. Entry 6b adds the two Vietnamese VAT layouts, the test-only family and the hidden-instruction variants.

## How a seed becomes a document

1. `draw.py` seeds `random.Random(seed)` for an invoice, and `random.Random("long-<seed>")`, `"receipt-<seed>"` (`receipt.py`) or `"order-<seed>"` (`order.py`) for the other papers, so a seed draws each paper on its own. An invoice draws a supplier, a buyer, an issue date, terms, one to twenty different items from the supplier's own catalogue, each with one price and a quantity from the item's own list, a discount or none and a purchase-order number or none. Money is whole pence. The tax is worked out for each rate: the discount is shared between the rates in proportion to their lines, rounded half up, the last rate taking what is left, and each rate's VAT is its net times the rate, rounded half up once.
2. `printed()` turns every value into the text the page shows (`£1,234.56`, `15 April 2026`, `GB 502 6368 66`), in Python, with month names from a list rather than the locale.
3. That one JSON object is the template's only data: `render.py` hands it to Typst as `sys.inputs.invoice`, and the paper's template reads nothing else: `templates/invoice.typ` for both invoices, `receipt.typ` and `order.typ`.
4. Typst lays out the page with the committed fonts only (`ignore_system_fonts`, `fallback: false`) and writes the PDF, with no date (`set document(date: none)`).
5. Typst's own PNG export draws each page at 150 pixels an inch; no other rasteriser is used.
6. Each printed value sits in a mark of `templates/marks.typ`: a context block that asks Typst for its position (`here().position()`) and size (`measure`) and records them as `metadata` labelled `<fc>`, with the page. `typst.query` returns them, and the box of each field is that position over its page's width and height. A centred line on the receipt takes the whole width of the roll as its box (`markwide`).
7. `truth.py` writes the draft truth: for each field and line cell, the text as printed (line breaks as one space), `read` or `absent`, its page and its box. A row's place, and the table's, is one box for each page it stands on. A key marked twice is refused with an error.
8. `tools/fill-truth.ts` runs `fillTruth` from `core/src/fill.ts`: `readField` fills `value`, `issue` and `candidates` with the project's own readers, once with the document's locale and again with `contextOf(document)`, then `schemaErrors` and `validate` run.
9. A document with a schema error, a flag, another number of pages than its paper allows (one, or two to three for the long invoice), its totals alone on a page, or another document's truth is not written; a test holds each refusal.
10. The PDF and the truth are written as `<id>.pdf` and `<id>.json`, where the id is `generated-<seed>` for an invoice and `generated-receipt-<seed>`, `generated-order-<seed>` or `generated-long-<seed>` for the others. A one-page document has one image, `<id>.png`; a document of several pages has `<id>-p1.png`, `<id>-p2.png` and so on. Entries 7 and 10 read the images in page order from those names, take the number of pages from the truth's `pageCount`, and find each box on the image its `page` names.

`npm run generate -- --seed 1 --count 10` writes ten invoices, seeds 1 to 10, into `data/generated/`, which git ignores; `--paper receipt`, `--paper order` or `--paper long` writes the other papers. A refused seed is reported and the next one is drawn, up to twice the count.

## What varies, and what does not yet

**The invoice** (entry 5, with entry 6a's totals):

| Varies                                                                                                                                                                    | Across 200 seeds                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Supplier (10) and buyer (10), each with its own address, VAT number, bank and telephone                                                                                   | every one                                                     |
| The supplier's look: three letterhead layouts, two families, six accent colours, three titles, three date forms                                                           | all                                                           |
| One line to twenty, each item at most once and at one price, from catalogues of 21 or 22 items with prices from £1.20 to £3,200.00                                        | every count from 1 to 20; no description twice on one invoice |
| Quantities from each item's own list: one-off jobs once, fire doors 1 to 3, scheduled cleaning 4 to 20 visits, people 8 to 60, delegates 4 to 12, metres, hours in halves |                                                               |
| One VAT rate (20%, 0%) or two on one invoice; with two, a VAT column and a net and VAT for each rate                                                                      | 43 invoices with two rates                                    |
| A discount (2.5%, 5%, 10% or a fixed sum) or none; with one, the net after it                                                                                             | 63 with one, 17 of them with two rates                        |
| A purchase-order number in three forms, or none                                                                                                                           | 160 with one                                                  |
| The buyer's VAT number or none                                                                                                                                            | 84 with one                                                   |
| Long supplier names that wrap onto two lines                                                                                                                              | 46                                                            |
| Unit prices with or without the pound sign, and the VAT number spaced or joined                                                                                           | both                                                          |

**The long invoice**: a month's deliveries or visits from one supplier to one buyer, with the invoice's look, parties and totals.

| Varies                                                                                                                                                                                                                                                                                                           | Across 200 seeds                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 25 to 60 lines, each an item and a weekday of the month, "(3 Mar)", Monday to Friday with bank holidays among them (6 April 2026, Easter Monday, can stand there), with one price for each item; an item bought once, a durable one or a monthly fee on one day at most, a visit or a day's hire once on its day | 25 to 60; every supplier writes them                                     |
| The period, a calendar month of 2026, printed as `periodStart` and `periodEnd`, and the issue date one to five days after it                                                                                                                                                                                     | every month from January to November                                     |
| Two or three pages, the header row repeated on each, "Page x of y" at the foot, the totals on the last page only and never alone: when they would stand alone, the last three lines are carried over to them                                                                                                     | 197 on two pages, 3 on three; 20 had their last three lines carried over |
| Two rates, with the net and VAT for each                                                                                                                                                                                                                                                                         | 45                                                                       |
| A discount, with the net after it                                                                                                                                                                                                                                                                                | 61                                                                       |
| A purchase-order number; the buyer's VAT number                                                                                                                                                                                                                                                                  | 162; 68                                                                  |
| Totals                                                                                                                                                                                                                                                                                                           | £1,216.06 to £51,592.40                                                  |

**The till receipt**: an 80 mm roll whose length follows its lines, in Liberation Mono.

| Varies                                                                                                                                                              | Across 200 seeds                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Six shops of their own (hardware, art and stationery, phone accessories, garden supplies, cycles, pets), each with 25 items at fixed prices with the VAT inside     | every shop                             |
| One to fifteen lines, each item once; a second line "2 x 9.99" when more than one is bought                                                                         | 1 to 15; 122 receipts with such a line |
| The total, at most £250, the limit of a simplified VAT invoice; a basket over it loses its last lines                                                               | £1.99 to £247.87; 5 baskets shortened  |
| Date and time, in two date forms; the receipt number in three forms; the VAT number spaced or joined; dashed or solid rules; amounts with or without the pound sign | all                                    |
| Paid by card, or in cash with the sum handed over and the change                                                                                                    | 57 in cash                             |
| "VAT 20% included" with the VAT worked back from the total                                                                                                          | every receipt                          |

**The purchase order**: a buyer's filled-in order to a supplier, drawn as a form with boxes.

| Varies                                                                                                                             | Across 200 seeds           |
| ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Any of the ten buyers ordering from any of the ten suppliers, from the supplier's catalogue                                        | every buyer and supplier   |
| One to fifteen lines; a VAT column when there are two rates                                                                        | 1 to 15; 34 with two rates |
| The order number in three forms; an order date and a deliver-by date 3 to 21 days later; the name of whoever ordered, one of eight | all                        |
| Totals                                                                                                                             | £19.12 to £14,783.14       |

Each item carries the rate HMRC gives it. Every catalogue follows one public notice, or two:

| Catalogue       | Rates                                                                                                              | Notice                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Office supplies | books 0%, diaries, stationery and labels 20%                                                                       | VAT Notice 701/10 (books and printed matter)                                                                                                       |
| Printing        | leaflets, flyers, booklets, brochures and books 0%; cards, letterheads, posters, calendars, labels and banners 20% | VAT Notice 701/10                                                                                                                                  |
| Catering        | 20%, cold food included, because the supplier caters for the event                                                 | VAT Notice 709/1, 2.2.2                                                                                                                            |
| Facilities      | 20%                                                                                                                | VAT Notice 700, 3.2 and 3.3 (what is not exempt or zero-rated pays the standard rate)                                                              |
| IT services     | 20%                                                                                                                | VAT Notice 700, 3.2 and 3.3                                                                                                                        |
| Joinery         | 20%                                                                                                                | VAT Notice 708, 2.1 and 7.1.1 (work to an existing building)                                                                                       |
| Courier         | 20%                                                                                                                | VAT Notice 700/24, 4.1, and VAT Notice 744B, 4.1 (freight transport within the UK)                                                                 |
| Training        | courses 20%, handbook and pocket guide 0%                                                                          | VAT Notice 701/30, 1.2 (a trainer that is not an eligible body), and 701/10                                                                        |
| Signs           | 20%                                                                                                                | VAT Notice 700, 3.2 and 3.3                                                                                                                        |
| Grounds         | 20%                                                                                                                | VAT Notice 700, 3.2 and 3.3                                                                                                                        |
| The six shops   | 20%; cycle helmets, which VAT Notice 701/23 zero-rates, and children's goods are left out                          | VAT Notice 700, 3.2 and 3.3; for pet food GOV.UK's "VAT rates on different goods and services": "products packaged as pet food are standard-rated" |

**Real papers looked at, and what they decided.** HMRC's VAT Notice 700/21: a full VAT invoice shows for each line the quantity, the unit price, the rate and the amount without VAT, and the total VAT and "the gross total amount payable, excluding VAT" (4.1), which is the net after a discount; a retailer's simplified invoice, up to £250, shows the seller's name, address and VAT number, the time of supply, a description of the goods, and "for each VAT rate applicable, the total amount payable, including VAT ... and the VAT rate charged" (4.4), which is what the till receipt prints. 4.1 does not ask for a net and VAT for each rate; the invoice prints them for the clerk's sake. For the purchase order, the Home Office's procurement page on GOV.UK (an order number, the supplier's name and address, where the goods go, who raised the order, and that the supplier quotes the number on its invoice) and Airwallex's guide for UK businesses (a unique number, both parties, the lines, a delivery address and date, and the totals with VAT). Typst's documentation, at 0.15.1: a table header repeats on every page unless `repeat: false`, and the page counter is read in a context, its final value with `final()`.

**Sort code and account number: none printed.** No range of sort codes is set aside for examples. Pay.UK allocates sort codes to payment service providers, and its page on sort codes names no reserved range. Vocalink's modulus check (the specification "Validating account numbers: UK modulus checking", version 9.10 of 5 September 2026, 1.2) cannot make a pair certain either: a valid result means only "a possible account number for the sorting code", an account found invalid "should be checked with the account holder", a sorting code outside its table "cannot be checked", and its change log adds and removes sorting codes over the years. So nothing makes a made-up pair certain to belong to nobody, and every supplier keeps an IBAN with the bank code `EXMP` instead.

Not yet, and the entry that adds it:

- No Vietnamese VAT layouts, no test-only family and no hidden-instruction variants: entry 6b.
- No damage, rotation, photograph or scan: entry 7.
- No line discount, service charge, cash rounding, credit note or second currency on the English papers; only the receipt has the tax inside its prices.
- The bank name is printed on its own line, so `bankAccount` holds the IBAN alone and `bankName` is `null`.

## The truth

The generated source looks for every field, so a field the paper does not print is `absent`; nothing is `not-looked-for` or `unreadable`. On an invoice that is `series`, `serviceCharge`, `rounding`, the period except on the long invoice, and `buyerTaxId`, `poNumber`, `discount` or the single `taxRate` when not printed; `amountDue` is printed and equals `total`. A receipt (`kind: receipt`) reads the shop as supplier, its VAT number, the receipt number, the date with its time, the rate, the VAT and the total; it has no subtotal, buyer, due date, currency or bank, and a line has a quantity and a unit price only when more than one was bought. A purchase order (`kind: order`) reads the buyer and its VAT number, the supplier's name and address, the order number as `poNumber`, the order date as `issueDate`, the currency, the subtotal, the rate when there is one, the VAT and the total; the invoice's own fields (`number`, `dueDate`, `amountDue`, `bankAccount`, `supplierTaxId`) are `absent`. Line cells carry their own rate only when the paper has two rates. No rule of `core` needed to change for the order: `amount-bound` reads the kind, so the order has a bound of its own, the invoice's.

`tools/fill-truth.ts` reads the drafts as JSON on standard input and writes one result for each on standard output: the truth as `JSON.stringify(document, null, 2)` with a final line break, its schema errors and its flags.

## The text layer

The tests read the PDF's text with pypdfium2, not with OCR, which this entry does not have:

- every truth text is in the page's text, whitespace collapsed;
- every token of the page that holds a digit is in some truth text, or in the list of texts the schema has no field for, each checked by a test of its own: the telephone number (Ofcom's drama ranges), the payment terms in days, the net and VAT of each rate and the net after a discount (which add up to the truth's subtotal, discount and VAT, each rate's VAT being its net times the rate, rounded half up), "Page x of y", the cash handed over and the change on a receipt (the change is the sum less the total), and the deliver-by date of an order;
- every line's description stands once on the document, across its pages;
- the text inside each field's box, on the box's own page, contains that field's text, for every field and line cell of 20 invoices, 12 receipts, 10 orders and 6 long invoices.

## Invented, and checked

- **Names**: the ten suppliers and ten buyers were written for this repository. Each was searched as an exact phrase on 26 December 2026, and the six shops on 27 December 2026, none of which matched a business; four that matched a real business were replaced (Brackenridge Joinery, Oakhurst Dental Practice, Calderbrook Engineering, Forgeway Precision Engineering). `name_check.py` keeps both lists, and a test holds the pools to them. Any plausible company name may still belong to a small firm the search did not show.
- **Addresses**: invented town names. Elmstead turned out to be a real place and is now Corvenhurst, which an exact-phrase search on 26 December 2026 did not find as a place; Lowmoor is one space away from Low Moor in Bradford. Every postcode begins with Q, a letter no British postcode area starts with, so no printed address exists.
- **E-mail and web**: `accounts@<name>.example.com`, `purchasing@<name>.example.com` and `www.<name>.example.com` (RFC 2606). The shops stand in towns of their own, Marrowdean, Fernspinney, Grindlecote, Hobbleton Marsh, Oxlip Down and Tallowford, each searched as an exact phrase on 27 December 2026 and found as no place (Tallowford only as a made-up name in other people's examples). Every party prints a postcode of its own, and no town is printed for parties of two splits; a test reads both from the papers.
- **Telephone**: Ofcom's drama ranges, 0113 to 0117 496 0000 to 0999, which cannot be allocated to anyone.
- **Bank**: invented bank names and IBANs with the bank code `EXMP`, valid by mod 97.
- **VAT numbers**: twenty fixed numbers, one for each supplier and buyer, kept in `name_check.py` with their date. Each was looked up once on HMRC's public page on 26 December 2026 and answered "not found". A number that is not registered today can still be issued later. A test holds that every VAT number printed over 200 seeds, and on the text layer of twenty pages, is one of the twenty. The six shops' numbers, and two spares kept in `name_check.py`, were looked up the same way on 27 December 2026, all "not found"; a test holds the shops to their six and keeps the spares off every page. Any later number goes the same way before its entry starts.

## Fonts

Liberation Sans and Liberation Serif 2.1.5, Regular and Bold, metric-compatible with Arial and Times New Roman as office printers use them (`docs/design.md`), and Liberation Mono 2.1.5, Regular and Bold, for the till receipt. They are under the SIL Open Font License 1.1, copied with that licence (`fonts/LICENSE`, which names Cousine, the Mono's source, too) from Ubuntu's `fonts-liberation` 1:2.1.5-3, the package to fetch them from: upstream's own release of 2.1.5 has other bytes, and so would give other PDFs. Typst embeds a subset of each in the PDF, which the licence allows.

| File                        | SHA-256                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| LiberationSans-Regular.ttf  | `4659bc0c58c5028dd488ec928d41d9265db43d9b669fc14ca8b0832daca7b144` |
| LiberationSans-Bold.ttf     | `3973aa5054fb467dd5627245d3dc82e37bf16fe075756156a570455871351582` |
| LiberationSerif-Regular.ttf | `705903ae1382f0150f115d6f10a30f5b2f3d6ade649c474afe6366c39174fb65` |
| LiberationSerif-Bold.ttf    | `9e66c25e20868756bf12eb24a520a4552727c9cd108f577f7ae33e3c0110e39c` |
| LiberationMono-Regular.ttf  | `395fa5ab8d40c8eba390ced528744ea75a7f69aabf3e68b6f925ca0e39a27370` |
| LiberationMono-Bold.ttf     | `626655e94dd82f3f42549daf995c921b0915fa8ab1f4b839559e8892ea41d240` |

## Packages

| Package      | Version                          | Licence                                                | Size                                                        | Use                                                   |
| ------------ | -------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------- |
| `typst`      | 0.15.2, carrying compiler 0.15.1 | Apache-2.0 (the Typst compiler and its Python binding) | wheel 35.5 MB on aarch64, 34.1 MB on x86-64; 79 MB unpacked | the template, the PDF, the PNG and the position query |
| `pypdfium2`  | 5.16.0                           | Apache-2.0 or BSD-3-Clause; PDFium BSD-3-Clause        | wheel 4.0 MB on aarch64, 4.1 MB on x86-64; 9.4 MB unpacked  | reading the PDF's text layer in the tests             |
| `mypy` (dev) | 2.5.0                            | MIT                                                    | wheel 14.2 MB on aarch64, 15.4 MB on x86-64; 20 MB unpacked | `npm run typecheck`, strict                           |

pypdfium2 ships no type marker, so `batch/stubs/pypdfium2/__init__.pyi` types the four calls the tests make.

## Determinism

The same seed gives the same bytes for the PDF, the PNG and the truth: twice in one process, and in two processes under `C.UTF-8` and `en_US.UTF-8`, the time zones `Pacific/Kiritimati` and `America/Adak` and the hash seeds 0 and 4242. The PDF holds no date and no random identifier; it does not depend on where the template file lies. The two-process test writes three invoices and one long invoice. The samples, written on the ARM build machine, are rebuilt on GitHub's x86-64 runner in CI and come out as the same bytes, PNGs included.

## Samples

`docs/generator/samples/` holds invoices 15, 32 and 333: a one-line invoice in the letterhead layout from a supplier whose name wraps, an eleven-line invoice with two rates and a discount in the band layout (rebuilt in entry 6a with its net and VAT for each rate and its net after the discount), and a twenty-line invoice in the split layout; receipt 10, six lines from the cycle shop paid in cash; order 17, seven lines of IT equipment for the rowing club; and long invoice 48, sixty lines over three pages from the printer with two rates and a discount, three of them carried over to the totals' page. Long invoice 4, the sample until the second review, now draws 33 lines on two pages. Their PDFs and PNGs are listed in `tools/allowed_media.json` as `generated`, MIT; a test rebuilds them and compares the bytes.

## Splits

`SPLITS` in `pools.py` puts every supplier, buyer and shop in exactly one split, and a test holds that nobody is in two and nobody is missing. A document belongs to a split only when all its parties do: supplier and buyer for both invoices and the order, the shop for a receipt. Entry 10 reads the list and the draws; it changes neither. Each split has the three letterhead layouts, a catalogue with a 0% item, so two-rate papers, buyers and two shops.

| Split       | Suppliers                                      | Buyers                                       | Shops                  | Invoices before supplier and number repeat | Receipts before shop and number repeat | Orders before buyer and number repeat |
| ----------- | ---------------------------------------------- | -------------------------------------------- | ---------------------- | ------------------------------------------ | -------------------------------------- | ------------------------------------- |
| dev         | Harrowmere, Kestrel Lane, Tanbrook, Fennhallow | Merriwell, Cobbleton, Whitebeam, Thistledown | Brindlecott, Inkpenny  | 287                                        | 2,639                                  | 1,345                                 |
| calibration | Penwick & Dale, Northfold, Ashgrove            | Greyfriars, Elmstead, Riverbank              | Voltmere, Pottlebury   | 87                                         | 1,473                                  | 1,530                                 |
| test        | Lowmoor, Silverbirch, Quillfield               | Hollinsby, Kilnworth, Starling Yard          | Spokesford, Whiskerlow | 276                                        | 19,255                                 | 1,499                                 |

The counts are measured: the documents of each split taken in seed order, invoices and long invoices together since they share a supplier's numbers, until the first pair repeats. Numbers are drawn at random, so a repeat can come early: the ceiling of distinct invoice numbers is 119,997 in dev and 109,998 in the others (9,999 or 90,000 for each supplier, by its form), but the calibration split's first repeat comes after 87 invoices. Entry 10 refuses a repeated pair and takes the next seed, so the splits hold the plan's 150 calibration and 100 test documents.

## Limits, and the entry that owns each

- A name or a town may match a real one the search did not find, and a VAT number not registered today may be issued later (a later entry asks for its new numbers in one list, looked up before it starts).
- A box is the typesetter's box of the value as laid out, ascender to descender; it is not tight to the ink, and a centred receipt line's box spans the roll (entry 7 maps it through each damage).
- The page image is what Typst's own renderer draws; a PDF viewer or a printer may anti-alias differently (entry 7 renders from the image, not the PDF).
- The text-layer test reads what pypdfium2 extracts; a value drawn as an image or outlines would escape it (no template does today; entry 6b keeps it so).
- The terms, the telephone number, the deliver-by date, the cash handed over and the change stand on the page without a field (entry 16 decides whether terms matter to reconciliation).
- Three values are printed twice: the payment reference repeats the invoice number, Amount due repeats the total, and a card receipt's "Card" line repeats its total; the truth places the first copy only (entry 7 marks a value unreadable only when every copy is damaged; entry 11 does not count a reading of the other copy as an error).
- Serials are random and do not follow the date, issue dates fall on weekends too, a long invoice and an invoice of the same supplier draw from one set of numbers, and two seeds can share supplier and number (entry 10 refuses such a pair in the golden set; entry 16 handles duplicates).
- A long invoice carries no figure forward from one page to the next, and a line's date stands inside its description, without a delivery note or a reference (entries 7 and 13 read pages without them).
- A till receipt has one rate, 20%: a shop that also sells 0% goods marks them with letters and a VAT summary, which `tax-rate` cannot read as rates, so no shop here sells them (entry 24 expects the flag on real receipts). It prints no subtotal, discount, service charge, card digits or loyalty points.
- A purchase order prints no net and VAT for each rate and no discount, says "The address above" instead of a delivery address, and may order a service, such as a driver's waiting time, that a buyer would rarely order ahead.
- No sort code with an account number is printed, so generated papers never test the reader's sort-code path (entries 11 and 13).
- The tax of a two-rate paper is rounded once for each rate, so it can differ by a penny from the sum scaled once, which entry 5 printed; `tax-rate` takes both within its tolerance (entry 15 treats line rates as unprotected).
- The fill step runs whatever `node` is on the path, Python's `random` keeps its sequences beyond `random()` only through the pinned 3.12.16, and the PDF writer and rasteriser are the compiler inside the `typst` binding; an upgrade of any of them shows only as a red samples test (entry 21 rebuilds and replays everything).
- Typing the spike for mypy changed the error paths of its PaddleOCR reader (a short box, a value that is not a number, a string, a NumPy array); the normal path is unchanged (entry 13 reads real output through them).
- A refusal for a truth that belongs to another document prints that document's errors and flags; nothing is written, and a test holds the refusal.
- Prices, terms and the form of a buyer's order number are drawn for each paper and not kept for a supplier or a buyer, which shows when two papers lie side by side (entry 10).
- The bank names and the people who sign orders appear in several splits; no field holds them (entry 10).
- The test split has eight parties, so its supplier fields take few different values, and an interval by document counts them as independent (entry 11).
- A discount says no percentage (entry 16).
- A continuation page of a long invoice does not name its invoice (entry 13).
- Lines sold by time do not say the unit, "Engineer time on site 7.5" (entry 16).
