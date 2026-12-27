# Entry 8: the public data

CORD's labels and FATURA's annotations are now documents of the schema that the scorer can read. They are fetched by the standard library alone, filled by `core`, written to `data/imported/`, which git ignores, and counted. Branch `KaneNguyen03/fc-08-public-data` from `main` at `c567ad1`. Licences, attribution and what is shown: `docs/data/licences.md`.

Nothing of a CORD receipt is printed in this log, the pull request or any comment. Every figure below is a count, and every refusal and flag is named by its kind, never by a label's text.

## What was read first

- In the plan: section 4 (sources and licences, splits, CORD possibly seen in training), section 5 and entries 2, 8, 9, 10, 11 and 26.
- In `docs/schema.md`: every line on CORD, FATURA, `absent` and `not-looked-for`; that last status is what a source's unlabelled field gets.
- In the repository: entry 2's QA log, `AGENTS.md` rule 6 and `tools/privacy_gate.py`.
- Sources: CORD's repository README, for its classes and the classes its authors removed, and its card at revision `7f0115a…`; FATURA's Zenodo record 10371464 and its paper; the CC BY 4.0 legal code, section 3(a).

## How the files were taken

| Source  | Way                                                                                                                                                                                                                               | Taken   | Of                  | Time | On disk                       |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------- | ---- | ----------------------------- |
| CORD v2 | the card's API, for the revision and each Parquet file's size and LFS hash; then, by range requests, each file's footer and its `ground_truth` column chunk; a reader of Thrift, Parquet pages and Snappy in the standard library | 1.5 MB  | 2.3 GB in six files | 37 s | 4.2 MB, `data/fetched/cord/`  |
| FATURA  | the zip's end record and central directory, then the 10,000 members of `Annotations/Original_Format/` in three runs of contiguous bytes, each member checked against its size and CRC-32                                          | 17.7 MB | 691 MB              | 43 s | 40 MB, `data/fetched/fatura/` |

- **CORD without the viewer's rows.** The brief named the dataset viewer's rows API first. On 27 December 2026 it answered 422, "Scan size limit exceeded", for every page of 100 rows, because CORD's row groups are larger than the viewer will read. Downloading the six Parquet files whole would take 2.3 GB, over the 1.5 GB allowed. So the fetcher reads the one column it needs by ranges, as the brief allows when there is no other way without a package.
- **The client** waits 2 seconds between requests to one host. It honours Retry-After on 429 and 503, up to 120 seconds and four tries. It follows a redirect only to the same host, or from huggingface.co to its own CDN under `.hf.co`. It refuses any answer whose type, length or byte range is not what was asked.
- **The manifest** `docs/data/manifest.json` holds each address, revision, size, LFS hash, range and SHA-256, and no content. A second fetch takes nothing it already holds and compares every file with the manifest.
- **Images.** No image of either source was fetched. Their hashes, which plan entry 8 names, wait for the entry that shows an image.

## The mapping

**CORD**, one receipt to one document (`kind: receipt`, `id-ID`, `ID`, `IDR`):

- `sub_total.subtotal_price`, `discount_price`, `service_price` and `tax_price` become `subtotal`, `discount`, `serviceCharge` and `tax`; `total.total_price` becomes `total`.
- A menu line, by its `group_id`, becomes a row: `nm` is the description, with two name lines joined; `cnt` the quantity, `unitprice` the unit price, `discountprice` the line's discount, `price` the amount.
- What CORD has no class for stays not-looked-for, never absent: the parties, the dates, the number, the currency, the rate, the bank. What it has a class for and does not label on a receipt is absent.
- Each text is the labelled words that are not captions (`is_key` 0); its box is their quads over the image's size.
- No field: sub-items (`menu.sub.*`), `menu.num`, `etc`, `itemsubtotal`, `vatyn`, void lines, `othersvc_price`, `sub_total.etc` and the payment and count classes of `total`. Each is counted.
- `tax_and_service`, never met, would leave `tax` and `serviceCharge` not-looked-for.
- Splits as published: test to test, dev to calibration, train to dev.

**FATURA**, one annotation to one document (`kind: invoice`, no locale or country):

- SELLER_NAME, SELLER_ADDRESS, GSTIN_SELLER or GSTIN, NUMBER, DATE, DUE_DATE, PO_NUMBER, SUB_TOTAL, DISCOUNT, TAX or a GST(n%) line, TOTAL and AMOUNT_DUE become the fields of those names.
- BUYER or BILL_TO becomes `buyerName`: its first line after the caption. GSTIN_BUYER becomes `buyerTaxId`.
- Each caption is stripped: after the last colon when a figure follows, otherwise the caption shared by the template's 200 instances. Names and addresses drop their caption line.
- The currency is the one the amounts print (EUR, USD, `$`), or none. Boxes are the regions' points over 595 by 841.
- TABLE, INVOICE_INFO, OTHER, LOGO, TITLE, NOTE, the seller's e-mail and site, TOTAL_WORDS, PAYMENT_DETAILS, CONDITIONS and SEND_TO have no field. `lineItems` is not looked for.
- Templates were split once from a seed (`docs/data/fatura-templates.json`): test [2, 4, 5, 6, 9, 19, 27, 30, 36, 44], calibration [7, 8, 13, 14, 25, 26, 29, 42, 45, 48], the other 30 dev.

## The counts, over every real file, run here

**CORD**: 988 documents written (calibration 100; dev 789; test 99), 12 refused, 2543 rows.

| Field             | read | absent | not-looked-for |
| ----------------- | ---- | ------ | -------------- |
| `supplierName`    | 0    | 0      | 988            |
| `supplierTaxId`   | 0    | 0      | 988            |
| `supplierAddress` | 0    | 0      | 988            |
| `buyerName`       | 0    | 0      | 988            |
| `buyerTaxId`      | 0    | 0      | 988            |
| `number`          | 0    | 0      | 988            |
| `issueDate`       | 0    | 0      | 988            |
| `dueDate`         | 0    | 0      | 988            |
| `poNumber`        | 0    | 0      | 988            |
| `subtotal`        | 651  | 337    | 0              |
| `discount`        | 70   | 918    | 0              |
| `tax`             | 438  | 550    | 0              |
| `serviceCharge`   | 123  | 865    | 0              |
| `rounding`        | 0    | 988    | 0              |
| `total`           | 960  | 28     | 0              |
| `amountDue`       | 0    | 0      | 988            |
| `lineItems`       | 988  | 0      | 0              |

**FATURA**: 9400 documents written (calibration 1600; dev 5800; test 2000), 600 refused.

| Field             | read | absent | not-looked-for |
| ----------------- | ---- | ------ | -------------- |
| `supplierName`    | 6400 | 3000   | 0              |
| `supplierTaxId`   | 2200 | 7200   | 0              |
| `supplierAddress` | 7600 | 1800   | 0              |
| `buyerName`       | 7000 | 2400   | 0              |
| `buyerTaxId`      | 600  | 8800   | 0              |
| `number`          | 8200 | 1200   | 0              |
| `issueDate`       | 9200 | 200    | 0              |
| `dueDate`         | 5598 | 3802   | 0              |
| `poNumber`        | 1400 | 8000   | 0              |
| `subtotal`        | 6197 | 3203   | 0              |
| `discount`        | 2400 | 7000   | 0              |
| `tax`             | 4400 | 5000   | 0              |
| `serviceCharge`   | 0    | 0      | 9400           |
| `rounding`        | 0    | 0      | 9400           |
| `total`           | 7400 | 2000   | 0              |
| `amountDue`       | 799  | 8601   | 0              |
| `lineItems`       | 0    | 0      | 9400           |

## What the labels get wrong, by kind

| Source | Kind                                           | Count | What happens     |
| ------ | ---------------------------------------------- | ----- | ---------------- |
| CORD   | a line with two different discount labels      | 3     | refused          |
| CORD   | a line with two different quantity labels      | 1     | refused          |
| CORD   | subtotal labelled twice with different texts   | 2     | refused          |
| CORD   | tax labelled twice with different texts        | 5     | refused          |
| CORD   | total labelled twice with different texts      | 1     | refused          |
| CORD   | flag `line-arithmetic` on the truth            | 2     | written, flagged |
| CORD   | flag `lines-sum` on the truth                  | 45    | written, flagged |
| CORD   | flag `tax-rate` on the truth                   | 35    | written, flagged |
| CORD   | flag `total-arithmetic` on the truth           | 26    | written, flagged |
| CORD   | flag `value-invalid` on the truth              | 31    | written, flagged |
| CORD   | a label with only its caption                  | 48    | written, counted |
| CORD   | a line without a price                         | 17    | written, counted |
| FATURA | two regions for buyerName with different texts | 200   | refused          |
| FATURA | two regions for tax with different texts       | 400   | refused          |
| FATURA | flag `date-order` on the truth                 | 2791  | written, flagged |
| FATURA | flag `total-arithmetic` on the truth           | 4991  | written, flagged |
| FATURA | flag `value-invalid` on the truth              | 800   | written, flagged |

- **CORD, measured over the flagged receipts.**
  - `lines-sum`: 25 of the 45 receipts carry a priced sub-item, which the schema has no row for; the other 20 were not broken down.
  - `tax-rate`, by the tax over the sub-total: 10 receipts near 0, 12 between 10% and 11% that core's tolerance does not take, 4 where the tax is a tenth of a total that holds it, and 9 between 12% and 21% or below zero. No cause is claimed beyond these numbers.
  - `value-invalid`: labels that read as no amount (16 on discounts and taxes, 1 on a total, 5 on rows), and amounts with more decimals than IDR has (9).
- **FATURA.** Its sums and dates are random, as its paper says. `total-arithmetic` flags 4991 of 9400 and `date-order` 2791. `value-invalid` is GSTIN numbers that are no tax number.
- **Refused FATURA templates.** Template 25 prints its tax on five rate lines and template 29 prints VAT and GST both: two taxes where the schema has one. Template 49 names two buyers.
- Fields with no class in the schema, counted: menu.etc 9; menu.itemsubtotal 7; menu.num 109; menu.sub.cnt 191; menu.sub.nm 404; menu.sub.price 157; menu.sub.unitprice 14; menu.vatyn 3; sub_total.etc 126; sub_total.othersvc_price 2; total.cashprice 656; total.changeprice 621; total.creditcardprice 152; total.emoneyprice 51; total.menuqty_cnt 283; total.menutype_cnt 52; total.total_etc 33; void_menu.nm 1; void_menu.price 1.

## Two changes in `core`

- **A part the source has no class for counts as zero.** Before this entry, `total-arithmetic` stood aside on every FATURA invoice, because FATURA has no class for a service charge or a rounding and both were not-looked-for. So no FATURA sum was ever checked. Now a part counts as zero when `reference.json` says the source has no class for it at all (`notLookedFor.<source>.fields`). A part that is merged with another, such as CORD's `tax_and_service`, still makes the rule stand aside. The new test in `core/src/rules.test.ts` is red without the change.
- **FATURA's `buyerTaxId` is looked for.** FATURA has a GSTIN_BUYER class in three templates, so `reference.json` no longer lists `buyerTaxId` as not looked for. The FATURA example now has it absent, and `docs/schema.md` says so.

## The gate: no CORD line in the repository

`tools/cord_lines.py`, in `npm run lint`, refuses a tracked text file, or the last commit message, that holds a longer line of a CORD label. With `--stdin` it checks a log or a comment before it is posted.

- **What it holds.** `tools/cord_lines.json` keeps a random salt and the first 16 hex digits of a salted SHA-256 for each longer line: each label's words, and each printed row of words. That makes 2,380 lines.
- **What a longer line is.** At least 16 characters, three words, two of them with letters, and ten letters, after case folding and with punctuation as space.
- **The first rule was too loose.** Two words and 12 characters matched "bottled water" in `pools.py` and "subtotal 5 000" in five tests of `core`. All were false positives, so the rule was tightened.
- **How it compares.** Every run of words in every line of every tracked text file is hashed. A prefilter on the first two words of a line keeps the scan at 1.9 s.
- **Why the hashes give nothing away.** The salt is committed, so anyone can test a guessed phrase against the list. But every phrase it confirms is one CORD itself publishes under CC BY 4.0, to anyone who downloads it. The list reveals nothing a reader cannot already fetch, and it holds no text.
- **Limit.** A line changed by a letter, split across lines, or shorter than the rule escapes it.

## Each new test failing once

A script outside the repository writes each fault into its file, runs the test named and restores the file.

| Planted fault                                                                                                     | Exit | Red                                                                       |
| ----------------------------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------- |
| W1 a redirect to any host                                                                                         | 1    | test_a_redirect_to_another_host_is_refused                                |
| W2 no check of the type                                                                                           | 1    | test_a_host_that_answers_with_a_page_of_html_is_refused                   |
| W3 a broken-off body taken                                                                                        | 1    | test_half_a_file_is_refused                                               |
| W4 any range taken                                                                                                | 1    | test_a_part_of_another_file_is_refused                                    |
| W5 Retry-After ignored                                                                                            | 1    | test_too_many_requests_waits_as_told_then_takes_the_answer                |
| W6 a 429 that never ends taken as empty                                                                           | 1    | test_too_many_requests_without_end_is_refused                             |
| F1 another revision of CORD taken                                                                                 | 1    | test_another_revision_of_cord_is_refused                                  |
| F2 a path outside the archive taken                                                                               | 1    | test_a_path_in_the_archive_that_points_outside_is_refused                 |
| F3 the manifest not compared                                                                                      | 1    | test_a_manifest_changed_by_one_digit_is_refused                           |
| F4 no resume                                                                                                      | 1    | test_fatura_comes_out_of_its_archive_by_ranges_and_resumes                |
| Q1 a Snappy copy one byte off                                                                                     | 1    | test_snappy_and_the_hybrid_levels_unpack_as_their_formats_say             |
| Q2 missing values not read                                                                                        | 1    | test_the_parquet_reader_takes_one_column_by_its_bytes                     |
| C1 unlabelled fields absent                                                                                       | 1    | test_what_cord_does_not_label_is_not_looked_for_and_never_absent          |
| C2 CORD's dev to dev                                                                                              | 1    | test_cord_keeps_its_official_splits                                       |
| C3 contradictions repaired                                                                                        | 1    | test_labels_that_contradict_each_other_are_refused_by_kind                |
| C4 a lone surrogate let through                                                                                   | 1    | test_markup_a_lone_surrogate_fifty_digits_and_a_negative_price            |
| C5 two receipts with one hash both taken                                                                          | 1    | test_two_receipts_with_one_hash_are_taken_once                            |
| C6 an empty menu read as no rows                                                                                  | 1    | test_an_empty_menu_and_a_line_without_a_price                             |
| A1 FATURA's captions kept                                                                                         | 1    | test_fatura_regions_become_fields_with_their_captions_stripped            |
| A2 a test template moved to dev                                                                                   | 1    | test_no_test_template_of_fatura_stands_in_dev_or_calibration              |
| A3 two regions for one field taken                                                                                | 1    | test_two_regions_for_one_field_are_refused                                |
| A4 a classless part not counted as zero                                                                           | 1    | `core/src/rules.test.ts`                                                  |
| A5 the same, seen from the importer                                                                               | 1    | test_a_fatura_sum_that_does_not_add_up_is_flagged                         |
| G1 the commit message not read                                                                                    | 1    | test_a_cord_line_planted_in_the_commit_message_is_refused                 |
| G2 two-word lines hashed                                                                                          | 1    | test_short_and_common_phrases_do_not_trip_the_gate                        |
| G3 case kept                                                                                                      | 1    | test_a_cord_line_planted_in_a_tracked_file_is_refused[README.md]          |
| M1 content in the manifest                                                                                        | 1    | test_the_manifest_holds_addresses_sizes_and_hashes_only                   |
| P1 an image renamed to .txt                                                                                       | 1    | test_refuses_a_file_outside_the_signed_off_list[a                         |
| R1 the manifest compared on the Parquet file's size instead of the fetched file's (the bug the real resume found) | 1    | test_cord_comes_out_of_one_parquet_column_resumes_and_checks_the_manifest |

## The attacks

| Attack                                                             | Result                                                                                                                                                     |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A host answers with a page of HTML                                 | refused: "answered with text/html where application/json was asked for" (W2)                                                                               |
| Half a file                                                        | refused: "broke off after N bytes" (W3)                                                                                                                    |
| Another revision                                                   | refused: "CORD's dataset is now at …"; a range of another size: "another file or another revision" (F1, W4)                                                |
| A redirect to another host                                         | refused: "redirected to another host" (W1)                                                                                                                 |
| 429                                                                | waits for Retry-After and takes the answer; without end, refused (W5, W6)                                                                                  |
| A path in the archive that points outside                          | refused: "holds a path outside its folder" (F2)                                                                                                            |
| A label with markup                                                | kept as its text, read by core like any other text                                                                                                         |
| A lone surrogate                                                   | refused: "a label that is not valid Unicode" (C4)                                                                                                          |
| A number of fifty digits                                           | written with the field invalid and flagged `value-invalid`                                                                                                 |
| A negative price                                                   | written and flagged `lines-sum`                                                                                                                            |
| An empty menu                                                      | `lineItems` absent (C6)                                                                                                                                    |
| Two receipts with one hash                                         | the second refused: "the same labels as another receipt" (C5)                                                                                              |
| A CORD line planted in a document, a test, a commit message, a log | refused by the gate (G1 to G3); on the real data, a planted line in a note was refused and the same line on standard input counted, its text never printed |
| An image renamed to `.txt`                                         | refused by the privacy gate (P1)                                                                                                                           |
| A manifest changed by one digit                                    | refused: "differs from the manifest" (F3, R1); on the real data, a changed digit in a CORD file's hash was refused                                         |
| A second fetch over the real files                                 | nothing taken again, every file compared with the manifest, the manifest unchanged                                                                         |

## Left over from #7

In a commit of its own:

- the haulier's cold-chain truck became "Cước vận chuyển xe tải 2,5 tấn";
- the container takes the short road "tuyến cảng Đồi Lác - kho Mỏ Rơm";
- the Bắc Ninh firm sells "Cốc giấy";
- `docs/generator.md` names four limits and loses a sentence that called all six hidden lines visible, and a repeated one.

The generator's tests pass, and no sample changed.

## The gates

| Command                                            | Exit    | Result                                                                                                         |
| -------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                                     | 0       | ESLint twice, Prettier, Ruff, `no_comments.py`, `privacy_gate.py`, and `cord_lines.py` with no CORD line found |
| `npm run typecheck`                                | 0       | `tsc -b`, Ruff's ANN rules, mypy strict over 60 files                                                          |
| `npm test`, three times in a row on the final head | 0, 0, 0 | Vitest 674 passed and pytest 1506 passed each time; the times are in the pull request's logs comment           |

Disk: 44 MB under `data/fetched/` and 50 MB under `data/imported/`, both ignored by git. The limit was 1.5 GB.
