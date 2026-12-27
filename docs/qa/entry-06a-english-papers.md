# Entry 6a: the other English papers

Plan entry 6, first half, as the planner split it on 27 December 2026 (`docs/plan.md`). What was built is in [../generator.md](../generator.md); this log holds the commands, the attacks and the failing runs. Run on 27 December 2026 (UTC) with Node 26.13.1 and uv 0.13.13 on the shared two-core ARM build machine, each command under `nice -n 10`, while other jobs loaded it.

## Before anything was drawn

- **VAT numbers.** One list of eight candidates was made by a fixed seed, checked against the twenty of entry 5, and looked up once each on HMRC's public page on 27 December 2026, about four minutes apart, by hand, by the coordinator, because the page is a form this agent cannot send. All eight answered "VAT registration not found", and a registered number used as a control answered "Valid UK VAT number" on the same page a few minutes later. The six shops use the first six; the last two stand in `name_check.py` as looked-up spares. HMRC's open API was read first and not used: its version 2 needs registration and credentials, and version 1 was removed on 17 February 2025.
- **Names.** The six shop names were searched as exact phrases on 27 December 2026: Brindlecott Hardware, Inkpenny Art and Stationery, Voltmere Accessories, Pottlebury Garden Supplies, Spokesford Cycles and Whiskerlow Pet Supplies. None matched a business; the nearest were a made-up "Brindlecott Marketing Co." on a website builder's sample page, "Spokes Cycles" shops and "Whisker City" pet goods.
- **Sort codes.** Pay.UK's page on sort codes and Vocalink's modulus-checking specification (version 9.10, 1.2) were read; nothing makes a made-up pair certain to belong to nobody, so none is printed (`docs/generator.md`).
- **Rates.** Every shop item is standard-rated under VAT Notice 700, 3.2 and 3.3, pet food under GOV.UK's rates page; cycle helmets, zero-rated by VAT Notice 701/23, were left out.

## The attack, over 200 seeds of each paper

Seeds 1 to 200 of each paper were built, filled and validated by a script outside the repository (`build`, `fill`, `written`), and the text layer of every page read.

| Question                         | Invoice                                                               | Long invoice                                                                             | Till receipt                                                         | Purchase order                                |
| -------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- |
| Written                          | 200 of 200                                                            | 200 of 200                                                                               | 200 of 200                                                           | 200 of 200                                    |
| Schema errors, flags             | none                                                                  | none                                                                                     | none                                                                 | none                                          |
| Closest rule to a flag           | `tax-rate`: 0.49p from the exact tax (seed 2), tolerance 1p or more   | `tax-rate`: 0.48p (seed 161)                                                             | `tax-rate`: 0.50p, the VAT worked back from the total (seed 198)     | `tax-rate`: 0.40p (seed 195)                  |
| What wrapped                     | the supplier name on 46                                               | the supplier name on 37; no description, though a line's date lengthens it               | nothing                                                              | the buyer's name on 25, the supplier's on 22  |
| Fullest page                     | the amount due of seed 175 ends 773 points down 842, above the footer | row 27 of seed 196 ends 790 points down page 1, above "Page 1 of 2"                      | the roll runs from 64 to 141 mm; the longest, seed 180, has 14 lines | the total of seed 44 ends 624 points down 842 |
| Pages                            | 1 each                                                                | 198 of two, 2 of three                                                                   | 1 each                                                               | 1 each                                        |
| A total alone on a page          | never                                                                 | never: 20 had it on the first layout, and the second carries their last three lines over | never                                                                | never                                         |
| Lines                            | 1 to 20                                                               | 25 to 60                                                                                 | 1 to 15                                                              | 1 to 15                                       |
| A description twice on one paper | never                                                                 | never                                                                                    | never                                                                | never                                         |
| VAT numbers on the text layers   | 20, all on the list                                                   | 20, all on the list                                                                      | 6, the shops', all on the list                                       | 10, the buyers', all on the list              |

## The faults the brief names, planted one at a time

Each fault was planted by a script outside the repository, the tests it targets were run on the cases it touches, and the file was restored.

| Fault                                                            | Result                                                                                                                                                                                                                                                                                      |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The receipt template prints the VAT in the total's place         | `test_every_box_holds_its_own_text[receipt-1]` red: the total's box holds the VAT, not the total                                                                                                                                                                                            |
| The order template prints the subtotal in the total's place      | `test_every_box_holds_its_own_text[order-1]` red                                                                                                                                                                                                                                            |
| The long invoice prints the period's end where its start belongs | first green: seed 1 writes dates as "1 January 2026", which stands inside "31 January 2026", and the box test only asked for the text somewhere in the box. The box and text-layer tests now ask for it as whole words, and the fault turns `test_every_box_holds_its_own_text[long-1]` red |
| A line lost at the page break                                    | `test_every_box_holds_its_own_text[long-4]` red: `KeyError: 'row-57-description'`, the lost line's mark is missing                                                                                                                                                                          |
| A line printed on both pages, with its marks                     | `test_every_box_holds_its_own_text[long-4]` red: `ValueError: row-57-description is marked twice`                                                                                                                                                                                           |
| A line printed on both pages, the copy without marks             | `test_every_line_is_printed_once[long-4]` red                                                                                                                                                                                                                                               |
| Every box on page 1                                              | `test_every_box_holds_its_own_text[long-1]` red: the boxes of page 2 hold other text on page 1                                                                                                                                                                                              |
| The net of one rate a penny out                                  | `test_the_figures_for_each_rate_and_after_discount_add_up[long-4]` red                                                                                                                                                                                                                      |
| A supplier in two splits                                         | `test_every_party_stands_in_exactly_one_split` red: `assert 27 == 26`                                                                                                                                                                                                                       |

## Each new test failing once

| Planted fault                                                                        | Result                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A rate row prints its VAT where its net belongs                                      | `test_every_figure_without_a_field_is_printed_as_listed[long-4]` red: £3,012.01 and £223.47 missing                                                                                                                                               |
| A receipt prints each description a second time                                      | `test_every_line_is_printed_once[receipt-1]` red                                                                                                                                                                                                  |
| The receipt roll cut into 60 mm pages                                                | `test_every_document_has_the_pages_its_paper_allows[receipt-1]` red                                                                                                                                                                               |
| No second layout when the totals stand alone                                         | `test_the_totals_of_a_long_invoice_share_their_page_with_lines[long-4]` red                                                                                                                                                                       |
| `page_count` set to 1 in `render.py`, the fault that stayed green in the last review | `test_a_long_invoice_counts_its_own_pages` red: `assert 1 == 2`                                                                                                                                                                                   |
| The change a penny out                                                               | `test_cash_covers_the_total_and_the_change_adds_up` red on the four receipts paid in cash                                                                                                                                                         |
| `money()` without thousands                                                          | `test_the_drawing_tools_give_known_figures` red: `'£1234.56' == '£1,234.56'`                                                                                                                                                                      |
| `half_up()` rounding down                                                            | `test_the_drawing_tools_give_known_figures` red                                                                                                                                                                                                   |
| `tax_of()` rounding once over both rates, as entry 5 did                             | first green: the test's lines gave the same tax both ways. Lines of £10.35 at 20% and £6.21 at 0% with £1.00 off now give 194 against 195, and the test turns red                                                                                 |
| A key marked twice kept                                                              | `test_a_key_marked_twice_is_refused` red: `DID NOT RAISE ValueError`                                                                                                                                                                              |
| The test split loses Silverbirch, and so a layout and its two-rate catalogue         | `test_each_split_holds_every_layout_two_rates_buyers_and_shops` red on the layouts; with Silverbirch and Kestrel Lane swapped instead, every layout stays and the same test turns red on the missing 0% catalogue while the one-split test passes |
| `written()` without the totals-alone check                                           | `test_a_total_alone_on_its_page_is_not_written` red                                                                                                                                                                                               |
| Receipts always paid by card                                                         | `test_what_each_new_paper_varies_covers_its_whole_range` red                                                                                                                                                                                      |
| A shop's telephone outside Ofcom's ranges                                            | `test_contact_details_reach_nobody[receipt-1]` red                                                                                                                                                                                                |
| A shop's VAT number not on the list                                                  | `test_no_page_prints_a_vat_number_that_was_not_looked_up` red                                                                                                                                                                                     |
| `// grey` in the receipt template                                                    | `test_the_templates_hold_no_comment` red                                                                                                                                                                                                          |
| The order form's shade changed                                                       | `test_the_committed_samples_are_what_the_seed_gives[order-17]` red                                                                                                                                                                                |

The first run of these plants took the whole of each test, 48 documents, and one plant took 9 minutes 22 seconds under the machine's load; the cases now carry ids such as `long-4`, and each plant ran on the documents it touches.

## Pages looked at

Every committed page at full size: invoices 15, 32 and 333, receipt 10, order 17 and the three pages of long invoice 4. Ten more of each new paper, five or six to a sheet: receipts 20 to 29, orders 20 to 29 and long invoices 20 to 29 (20 pages). On every one the figures stand in their columns and no text runs over another; the header row repeats at the top of each page of a long invoice, "Page x of y" stands at its foot, and its totals stand beside lines on the last page; a receipt's amounts align down the roll, with the quantity line under its item. Seen too, and named as a limit: an order can ask ahead for a driver's waiting time.

## The gates

| Command                          | Exit    | Result                                                                                                                                                                         |
| -------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run lint`                   | 0       | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean; the first run failed on two lines over 88 characters in `generate.py`, fixed by `ruff format` |
| `npm run typecheck`              | 0       | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!` after `truth_of` lost a bare `Any`; mypy: `Success: no issues found in 44 source files`                        |
| `npm run build`                  | 0       | the placeholder site builds                                                                                                                                                    |
| `npm run schema:types`           | 0       | writes the `kind` with `order`, and nothing else                                                                                                                               |
| `npm test`, three times in a row | 0, 0, 0 | Vitest 670 passed and pytest 735 passed each time; 336 s, 281 s and 240 s, at load averages falling from 16.5 to 8.6                                                           |

The suite grew from 417 to 735 Python tests. Locally the generator's file went from about 2.5 minutes to about 6 under load; what costs it is rendering 48 documents instead of 20, a long invoice being two or three pages, each document compiled three times (PDF, PNGs, marks), and a long invoice whose totals stood alone compiled twice more. CI's `test` job took 36 seconds on `main`; its time on this head is in the pull request.

## Departures from the brief or the plan

- **The look-ups were made by the coordinator**, by hand on HMRC's public page, because it is a form this agent cannot send; HMRC's open API needs credentials since version 2.
- **A long invoice's lines are deliveries on days of a month**, "Toner cartridge, black, high yield (9 Mar)": 25 to 60 lines from catalogues of 21 or 22 items cannot keep entry 5's rule that an item stands once, so each item keeps one price and the day makes each line its own. Its period is printed as `periodStart` and `periodEnd`.
- **Long invoices of three pages are rare**: 2 of 200, because a page holds about 30 lines and the brief bounds the lines at 60. Sample 4 was one of them; after the second review the sample is seed 48.
- **The till receipt has one rate.** A shop that sells 0% goods marks them with letters and a summary that `tax-rate` cannot read as rates, so the six shops sell only standard-rated goods; it is named as a limit for entry 24.
- **No sort code with an account number is printed**, as the brief allows when nothing makes a pair certain to belong to nobody.
- **The purchase order prints no net and VAT for each rate**: point 4 names invoices, and an order's VAT column suffices for `tax-rate`.
- **The tax of a two-rate invoice is now rounded once for each rate**, not once for the whole, so that the rate rows add up to the VAT printed. Of entry 5's samples only seed 32 changes, and it changes anyway for its new rows.
- **HMRC does not ask for a net and VAT for each rate** (VAT Notice 700/21, 4.1 asks for the rate and net amount of each line and the total VAT); the invoice prints them because the brief asks, and the net after a discount, which 4.1 does ask for.
- **`order` was added to `kind` without raising `schemaVersion`**: an enum gained a value, no required key or type changed, and no committed file moves (`docs/schema.md`, "How the schema changes").
- **Two font files were added**, Liberation Mono Regular and Bold, from the same Ubuntu package and licence as entry 5's; they are files, not a package.
- **Each case of the generator tests carries an id** (`receipt-1`, `long-4`) so that a planted fault can run on its own documents.
- **The receipt prints no subtotal**: a British tax-inclusive receipt without one passes `lines-sum` and `total-arithmetic`, and a subtotal printed as a net would be flagged (`docs/schema.md`).

## Not verified

- Whether a shop name or a VAT number belongs to someone the search or the look-up did not show, or a number is issued after 27 December 2026.
- Whether `EXMP` is free as a bank code in the BIC directory, which was not read.
- Whether a real clerk would take the order form and the receipt for real ones: they were looked at as pictures by this agent only.
- How the pages look in viewers other than Typst's own renderer and pdfium, and on a thermal printer.
- Whether Vocalink's specification of today differs from version 9.10 on the points quoted; a newer version 9.20 is named by a third party.

## Round 2: the code review and the page readers

Run on 27 December 2026 (UTC) on the same machine, each command under `nice -n 10`. The review is on the pull request; P1 to P3 are the page readers' findings, the rest the code reviewer's.

### Each finding reproduced first

| Finding | What this run found before any change                                                                                                                                                                                                                                                                                                                                                                                  |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1      | 47 lines of "Saturday delivery surcharge" on long invoices of seeds 1 to 200, every one dated Monday to Friday, since a long invoice dates its lines on weekdays. Looking through every catalogue for words against a date, a month or a quantity also found "Delegate refreshments, per day" counted in delegates, and visits counted several to one dated line ("Office cleaning, scheduled visit (9 Mar)" 20 times) |
| P2      | 10 of 200 long invoices bill a reception counter on two days or more; printed envelopes, a pocket dictionary and a hole punch recur on 17 or 18                                                                                                                                                                                                                                                                        |
| P3      | 57 of 200 orders ask for delivery by a Saturday or a Sunday beside "Goods inwards, weekdays only"                                                                                                                                                                                                                                                                                                                      |
| S1      | long invoices 19, 21 and 48 carry 2, 1 and 1 lines beside their totals                                                                                                                                                                                                                                                                                                                                                 |
| S2      | six postcodes printed for a shop and a supplier (`postcode(i, 17)` equals `postcode(i + 2, 3)`), and the towns Thistledown, Greyfriars Ford and Saltcote printed for parties of two splits                                                                                                                                                                                                                             |
| S3, N5  | the review's F2, F3, F6, F8, F9, F10, F12, F14 and F15, planted one at a time, left every per-document test green (`test_generator.py` without the samples test)                                                                                                                                                                                                                                                       |
| N7      | `core/src/examples/` held no order                                                                                                                                                                                                                                                                                                                                                                                     |
| N8      | CI's `test` job took 52 s on `e8075fa`, pytest 32.8 s of it                                                                                                                                                                                                                                                                                                                                                            |

### What changed, and each new test red on the old fault

- **P1.** The courier's "Saturday delivery surcharge" is now "Evening delivery surcharge", true on any weekday, and the trainer's "Delegate refreshments, per day" is counted "per delegate". `ONE_PER_DAY` in `pools.py` names the visits and day hires, which a long invoice bills once on their day.
- **P2.** `BILLED_ONCE` names what is bought once, a durable good or a monthly or yearly fee; a long invoice bills each on one day at most. Every supplier keeps enough item-days for 60 lines (the fewest, Kestrel Lane, has 116), so none stops writing long invoices.
- **P3.** The order form says "The address above" and no longer "weekdays only".
- **S1.** The claim is now "never alone", in `docs/generator.md` and the pull request; the three lines stay as what is carried over when the totals would stand alone.
- **S2.** The shops stand in six towns of their own and print postcodes of their own (`postcode(i, 5)`).
- **S3, N5.** New per-document tests: each paper's `kind`; every string printed from the data is a truth text or a listed loose text, which now holds the e-mail, website, bank, title, payment method and signatory too; a box holds exactly its own text; the period runs from the 1st to the month's last day and the invoice comes after it; deliver-by lies after the order date; every page of a long invoice starts with the header row; no receipt of 200 passes 25,000 pence.
- **N7.** `core/src/examples/generated-order.json`, a two-line order, joins the examples of `rules.test.ts` and `schema.test.ts`, with a test that its total is bounded as an invoice's.
- **N8.** The box test opens each PDF once; the fills are filled once and reused; `render()` makes one `typst.Compiler` for the PDF, the PNGs and the marks, and gives the same bytes and marks for invoices 15 and 32, receipt 10, order 17 and long invoice 4.
- The long sample is now seed 48 (60 lines, three pages, three lines carried over), and the long cases are seeds 1 to 5 and 48, since no seed from 1 to 6 needs the carry any more.

| Fault planted                                         | Result                                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| P1: "Saturday delivery surcharge" back                | `test_no_item_names_a_day_of_the_week` red                                                                          |
| P2: an item bought once allowed on every day          | `test_a_long_invoice_bills_a_once_item_once_and_a_visit_one_a_day` red: seeds 3, 4, 5, 7 …                          |
| P2: a visit billed several times on one day           | the same test red: seeds 7, 9, 10, 15 …                                                                             |
| P3: "weekdays only" back                              | `test_an_order_names_no_delivery_days[order-1]` red                                                                 |
| S1: no second layout when the totals stand alone      | `test_the_totals_of_a_long_invoice_share_their_page_with_lines[long-48]` red: totals on page 3, lines end on page 2 |
| S2: the shops' postcodes back on the suppliers'       | `test_no_address_crosses_two_parties_or_two_splits` red: 20 postcodes for 26 parties                                |
| S2: Spokesford back in Thistledown                    | the same test red: Thistledown in dev and test                                                                      |
| S3 (F9): an order written as `kind: invoice`          | `test_every_paper_has_its_own_kind[order-1]` red                                                                    |
| S3 (F10): the order's printed currency left `absent`  | `test_every_string_printed_from_the_data_is_truth_or_listed[order-1]` red: `['GBP']`                                |
| S3 (F14): the receipt's total box over its caption    | `test_every_box_holds_its_own_text[receipt-1]` red: the box holds "TOTAL £62.90"                                    |
| N5 (F2): the period ends on the 1st of the next month | `test_a_long_invoice_covers_a_whole_month_and_comes_after_it[long-1]` red                                           |
| N5 (F3): the invoice issued before its period ends    | the same test red: 26 March against 31 March                                                                        |
| N5 (F6): the simplified-invoice limit at £2,500       | `test_no_receipt_passes_the_simplified_invoice_limit` red: 31,786 pence                                             |
| N5 (F8): deliver-by before the order date             | `test_an_order_asks_for_delivery_after_its_date[order-1]` red                                                       |
| N5 (F15): the header row not repeated                 | `test_every_page_of_a_long_invoice_starts_its_table_with_the_header[long-1]` red                                    |
| N7: GBP's order bound set to the receipt's            | `core/src/rules.test.ts`, "bound an order's amounts as an invoice's, above a receipt's", red                        |

The review's F12, `KEPT_WITH_TOTALS = 1`, stays green on purpose: the claim is now "never alone", and the test counts at least one line on the totals' page.

### The attack again, 200 seeds of each paper

|                           | Invoice                    | Long invoice                                             | Till receipt                 | Purchase order               |
| ------------------------- | -------------------------- | -------------------------------------------------------- | ---------------------------- | ---------------------------- |
| Written                   | 200 of 200                 | 200 of 200                                               | 200 of 200                   | 200 of 200                   |
| Schema errors, flags      | none                       | none                                                     | none                         | none                         |
| Closest rule              | `tax-rate`, 0.49p (seed 2) | `tax-rate`, 0.48p (seed 48)                              | `tax-rate`, 0.50p (seed 198) | `tax-rate`, 0.40p (seed 195) |
| Pages                     | 1                          | 197 of two, 3 of three; 20 with three lines carried over | 1                            | 1                            |
| A total alone on its page | never                      | never; the fewest lines beside the totals is one         | never                        | never                        |

### The gates

| Command                                 | Exit    | Result                                                                                                                                                  |
| --------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                          | 0       | clean                                                                                                                                                   |
| `npm run typecheck`                     | 0       | `tsc -b`, `ruff check --select ANN` and mypy (`Success: no issues found in 44 source files`) clean                                                      |
| `npm run build`, `npm run schema:types` | 0, 0    | the site builds; the types do not change                                                                                                                |
| `npm test`, three times in a row        | 0, 0, 0 | Vitest 673 passed and pytest 867 passed each time; 125 s, 105 s and 104 s at load averages from 8.9 to 7.6, against 336 s, 281 s and 240 s on `e8075fa` |

Locally the generator's test file runs in about three minutes, against six; CI's time on the new head is in the pull request.

## Round 3: one month a business could have

Run on 27 December 2026 (UTC), each command under `nice -n 10`. The review is on the pull request (S4, N9 to N13); P4 and P5 are the page readers'.

**Reproduced first**, over long seeds 1 to 3,000 on `bec1735`: how often one item stands in one month, by supplier.

| Supplier                                  | Long invoices      | Mean lines | The three most frequent items' share of lines | Most days for one item in a month |
| ----------------------------------------- | ------------------ | ---------- | --------------------------------------------- | --------------------------------- |
| Kestrel Lane                              | 308                | 42.1       | 61%                                           | 16, cable installation (seed 653) |
| Tanbrook                                  | 299                | 42.8       | 48%                                           | 13, easing and adjusting doors    |
| Quillfield                                | 316                | 42.7       | 48%                                           | 12, fitting time                  |
| Harrowmere                                | 338                | 42.3       | 35%                                           | 12, shredder bags                 |
| Ashgrove                                  | 265                | 43.1       | 33%                                           | 10, floor cleaner                 |
| Northfold                                 | 307                | 43.1       | 30%                                           | 10, waste removal after event     |
| Fennhallow, Lowmoor, Penwick, Silverbirch | 282, 282, 302, 301 | 41 to 43   | 30% to 33%                                    | 9 each                            |

**What changed.** `CADENCE` in `pools.py` gives each of the 215 catalogue items one cadence, and replaces `BILLED_ONCE` and `ONE_PER_DAY`: once a month at most; weekly, at least five weekdays between two lines; or any day. A long invoice draws its lines from the slots the cadences give its month, up to 60, and a supplier whose month cannot hold 25 writes none. A weekly visit counts one; time on a dated line is at most nine hours (P5). Seven items now count one in every paper, because each is a single job or a single day: the trainer's day and the projector's day, a window clean, a kitchen deep clean, a floor scrub, a hedge cut and a weed control.

| Supplier       | Once | Weekly | Any day | The smallest month holds |
| -------------- | ---- | ------ | ------- | ------------------------ |
| Harrowmere     | 7    | 0      | 15      | 307                      |
| Penwick & Dale | 21   | 1      | 0       | 25                       |
| Northfold      | 1    | 0      | 20      | 401                      |
| Ashgrove       | 10   | 4      | 7       | 166                      |
| Kestrel Lane   | 19   | 2      | 0       | 27                       |
| Tanbrook       | 19   | 1      | 1       | 43                       |
| Lowmoor        | 1    | 0      | 20      | 401                      |
| Silverbirch    | 17   | 5      | 0       | 37                       |
| Quillfield     | 20   | 2      | 0       | 28                       |
| Fennhallow     | 14   | 8      | 0       | 46                       |

Every supplier still writes long invoices, at least one in each split. Over the same 3,000 seeds after the change the three most frequent items fill 35% of Kestrel Lane's lines and no item of it stands on more than five days; printing, signs, grounds and training stay at five days at most, the caterer and the courier at eight, the stationer at twelve (consumables) and the cleaner at fourteen (caretaker time). Joiner time keeps any day and stands on up to 23 days: a month on site, beside each fitting once.

On the first layout the table made, time on site was any day everywhere, and it filled the months of single-trade suppliers: sign fitting and joiner time on 23 days, gardener time on 22, one-to-one coaching on 17. Looked at as pages, a sign team or a gardener every weekday for a dental practice is no month a business has; sign fitting, gardener time and the trainer's travel, coaching, day rate, projector and course design are weekly, and delegate refreshments once, with their delegate count.

| Fault planted                                                 | Result                                                                                                          |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| An item billed once allowed on every day                      | `test_two_hundred_long_invoices_keep_every_item_to_its_cadence` red: a tri-fold leaflet run "once billed again" |
| A weekly item two weekdays apart                              | the same test red: design time "weekly within five weekdays"                                                    |
| An item given a fourth cadence, "fortnightly"                 | red at import: `KeyError: 'fortnightly'` while the long suppliers are counted                                   |
| Time on one dated line up to sixteen hours (P5)               | the same cadence test red: gardener time "more than nine hours"                                                 |
| A weekly visit counted several times on its day               | the same test red: washroom restock "a visit counted twice"                                                     |
| A supplier whose month holds 25 lines left out of the draw    | `test_only_a_supplier_whose_month_holds_25_lines_writes_long_invoices` red                                      |
| A line dated the day after its weekday, the review's G4 (N10) | `test_every_line_of_a_long_invoice_is_dated_on_a_weekday_in_its_period[long-1]` red: a Saturday                 |
| One line carried instead of three (N11)                       | `test_carried_lines_stand_three_with_the_totals[long-100]` red: `1 == 3`                                        |

**The attack again, 200 seeds of each paper.** All 800 written, no schema error, no flag. The closest rule is `tax-rate`: 0.49p (invoice), 0.46p (long invoice), 0.50p (receipt), 0.40p (order). Long invoices: 25 to 60 lines, a mean of 34.4 against 42.5 on `bec1735`; the same ten suppliers in the same numbers (Ashgrove 19, Fennhallow 22, Harrowmere 24, Kestrel Lane 13, Lowmoor 21, Northfold 22, Penwick & Dale 24, Quillfield 18, Silverbirch 18, Tanbrook 19); 199 on two pages and 1 on three; 80 with three lines carried over, no total alone.

After the change, over the same 3,000 seeds:

| Supplier       | Mean lines | The three most frequent items' share | Most days for one item in a month |
| -------------- | ---------- | ------------------------------------ | --------------------------------- |
| Kestrel Lane   | 26.2       | 35%                                  | 5, engineer time                  |
| Penwick & Dale | 25.2       | 25%                                  | 5, design time                    |
| Quillfield     | 26.7       | 34%                                  | 5, fitting time                   |
| Silverbirch    | 31.6       | 38%                                  | 5, the trainer's day              |
| Fennhallow     | 37.2       | 33%                                  | 5, litter picking                 |
| Lowmoor        | 42.0       | 30%                                  | 8                                 |
| Northfold      | 42.8       | 31%                                  | 8                                 |
| Harrowmere     | 42.3       | 35%                                  | 12, shredder bags                 |
| Ashgrove       | 42.3       | 48%                                  | 14, caretaker time                |
| Tanbrook       | 34.4       | 61%                                  | 23, joiner time                   |

**Pages looked at, with a bookkeeper's eye**, one long invoice of each supplier, both pages, and the new sample, long invoice 100, three pages:

- Kestrel Lane (seed 5): an onboarding month. Every device once, the monthly fees once, remote support and the engineer weekly. The per-user counts disagree: 37 users for managed support, 38 for e-mail filtering, 9 hosted lines (named as a limit).
- Tanbrook (seed 23): a refit. Joiner time on most weekdays, each fitting once, offcuts removed weekly.
- Penwick & Dale (seed 3): a rebrand. Every print job once and design time weekly; the breadth is unusual for one buyer in a month (named as a limit).
- Fennhallow (seed 9): mowing, borders, verges and litter picking weekly, and each one-off job once.
- Silverbirch (seed 25): courses once, the trainer's day, travel, projector and coaching weekly. Before refreshments became once, the weekly rule printed "Delegate refreshments, per delegate … 1".
- Quillfield (seed 27): fitting and design weekly, each sign once.
- Ashgrove (seed 7): caretaker and cleaner time and consumables on many days, hand soap six times in ten days (named as a limit).
- Harrowmere (seeds 4 and 100): consumables most days, eight toner cartridges in three days on seed 4 (named as a limit).
- Northfold (seed 1) and Lowmoor (seed 2): events and parcels most days, as a caterer's and a courier's months are.

**The gates.** `npm run lint` 0, `npm run typecheck` 0 (mypy: `Success: no issues found in 44 source files`), `npm run build` 0, `npm run schema:types` with no change. `npm test` three times in a row, alone: exit 0, 0, 0, Vitest 673 passed and pytest 881 passed each time, in 93 s, 84 s and 124 s at load averages from 12.0 to 7.9. A first set of three runs also ended 0, 0, 0 with the same counts (250 s, 273 s, 259 s), but a loop of mine started by mistake ran a second copy of the suite beside its first two runs, so they are not counted as runs alone.
