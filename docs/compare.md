# Comparing two readers, and the two ends of the scale

Plan entry 12. From here on, "this reader is better than that one" comes out of `npm run compare`, and every reader stands between two lines: one that reads nothing, and one that is handed the paper's words without a mistake and has only to understand them. The second line is what our rules lose, not a ceiling. Only a reader that uses this mapper with these rules, as extractor A (entry 13) will, loses below it by reading alone, and there a poor rule makes a bad reader look good. A reader that understands the paper itself, as extractor B (entry 14) does, can stand above it, and one that stands below it may have read every word. This page says how two runs are compared, how the mapper reads, where the second line loses, and what the later entries must know.

## Comparing two runs

`npm run compare -- <a> <b> [--out <file.json>]` takes two results files of `evals/results/`, or `empty` for the reader that says nothing, made again from the answer keys. It rebuilds both runs from what their results files say they hold, and for every figure prints b − a with a 95% interval.

- **Paired.** The same documents are drawn for both readers, as many as there are, 1,000 times; for a party field, the same parties. A reader's luck with an easy paper then falls on both. The draws come from the seed of `evals/src/intervals.ts` and the figure's name, so a comparison gives the same answer on every machine.
- **What may be compared.** Every results file now names the answer keys it was scored on (a hash of each split and source), the hash of `docs/golden/readability.json`, its threshold, and the prediction whose readings it holds. `compare` refuses, in words and with exit code 2, two runs on other keys, other doubtful values or another threshold, a results file whose prediction has changed since, and one that says none of this. Splits and sources that only one of the two scored are left out, and named; within what both scored, a document one reader did not read stays in, its values missing.
- **What it says.** "No difference shown" where the interval holds nought, never "equal": two readers may differ by less than the papers can show. A figure too small to print for either reader is not compared.
- **Confidences.** Nothing without a confidence is accepted, so a reader that gives none has no silent error and no coverage by construction. Where a run gives none in a slice, its coverage, error at the threshold and both silent errors are "not compared: a gives no confidence", never worse and never better. The oracle line and the empty reader give none.
- **The plan's threshold 4.** A figure is worse when it drops, or for an error rises, by more than half the width of its paired interval. The command prints every such figure and exits 1 only on five, on our own papers, named in entry 15 after the merge had been seen on calibration and before test: all values, the total, the cells of the lines, the coverage, and the silent error with what is made up in it. The last two stand together so that neither is bought with the other: accept less and the coverage drops, accept more and the error rises. A second reader that hands over no confidences where the first does fails as well. Papers wholly right are not among the five, and there the merge drops 18.7 points below extractor A on our papers. In CI the merge stands against A and against B, which hand over no confidence, so only the first three are compared there ([merge.md](merge.md)). A gate on every figure at once fails between equal readers 98 times in 100 on calibration and 90 on test (below); one figure alone about 4 times in 100, so five together at most 20, and fewer since they move together.

### What a reader can win by leaving something out

The first seven were tried on the oracle line's calibration readings, given a confidence of 0.9 each, against the same readings with something left out; the last two follow from what `compare` reads. They were run without the validators' flags, so 83.4% is the coverage without them:

| Left out                                  | What `compare` says                                                                                                                                                                            |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| every confidence                          | the four figures above are not compared; the rest shows no difference                                                                                                                          |
| the confidence of the values it has wrong | both silent errors and the error at the threshold fall, a gain it did not earn; coverage drops beyond its half-width (83.4% to 82.4%), so exit 1. An error is read with the coverage beside it |
| acceptance: every value flagged           | the field silent error falls to nought; coverage drops to nought, exit 1                                                                                                                       |
| the papers it has wrong, refused          | every error falls to nought; a refused paper stays in with its values missing, so values, cells and coverage drop (82.4% to 53.0%), exit 1                                                     |
| fields: only those its kind needs given   | the field errors fall; values and whole papers drop, and the document silent error rises to 100%, since a missing field is a fault of an accepted paper                                        |
| rows                                      | cells, values, coverage and whole papers drop, and the error at the threshold and the document silent error rise. Row precision, which fewer rows would raise, is not compared                 |
| the texts, only values given              | exact right drops; on CORD, whose keys hold no text, exact is nought for every reader                                                                                                          |
| evidence: the places of its values        | nothing: no figure looks at a place, and the baselines give none                                                                                                                               |
| what it is unsure is there                | nothing: the invented rate, which silence lowers, is not compared; read it in the results files                                                                                                |

Rows a reader gives where the source labels no table (FATURA) win and lose nothing: they are left out (`docs/metrics.md`).

### Eighteen broken comparisons

`evals/fixtures/comparisons.json` holds sixteen comparisons and one decision worked out by hand, and each broken comparison is caught by the one named beside it (`evals/src/compare.test.ts`):

| Broken comparison                             | Caught by                                                         |
| --------------------------------------------- | ----------------------------------------------------------------- |
| the pairing lost: two independent draws       | c02, one more bad paper: the interval's upper end must be nought  |
| the interval of the wrong figure (b's own)    | c03, a clear drop                                                 |
| a document only one reader read dropped       | c05, papers only one reader read                                  |
| the sign turned round                         | c03, a clear drop                                                 |
| the threshold met by a rounding               | c12, a drop of 0.07504 against a half-width of 0.07503            |
| runs on other keys compared                   | c09, refused in words                                             |
| runs on other doubtful values compared        | c10, refused in words                                             |
| runs at two thresholds compared               | c11, refused in words                                             |
| a drop hidden by a field that rose            | c04, the tax falls as the total rises, and the values stand still |
| a party field resampled by document           | c07, a whole supplier misread                                     |
| an error's rise read as a gain                | c06, the silent error rises while the values stand still          |
| a figure too small to print compared          | c08, nine papers                                                  |
| a reader without confidences judged on them   | c13 and, turned round, c14: "not compared: a gives no confidence" |
| the document silent error left out            | c15, papers passed with a fault                                   |
| other papers of the same source compared      | c16, refused in words                                             |
| a buyer resampled by document                 | c17, a whole buyer misread                                        |
| the gate on every figure again (entry 15)     | c04, the tax falls and the gate does not look at it               |
| confidences dropped without a word (entry 15) | c14, the second reader hands over none                            |

**What none of them catches.** A fault of the scorer itself moves both runs alike and shows as no difference; `docs/metrics.md` holds the scorer. A reader tuned on the papers it is compared on wins there and nowhere else, and nothing in two results files says so. The mapper's rules are not checked either: two oracle lines of different rules compare without a word (entry 13, below).

**How often it is wrong.** The review of this entry simulated pairs of readers over the real papers of each split, 60 comparisons a case, every figure that can be printed (226 on calibration, 161 on test):

| Two readers                | Split       | A figure said to differ | A figure worse beyond its half-width | A gate on every figure fails |
| -------------------------- | ----------- | ----------------------- | ------------------------------------ | ---------------------------- |
| equally good               | calibration | 7.0%                    | 3.9%                                 | 98%                          |
| equally good               | test        | 6.4%                    | 3.5%                                 | 90%                          |
| 3.5 points apart in values | calibration | 18.4%                   | 1.1%                                 | 82%                          |
| 4.0 points apart in values | test        | 16.0%                   | 1.1%                                 | 58%                          |

A gap of about four points is seen in all values 97 times in 100 on calibration and 78 on test; in the line amounts 72 and 50, in the total 27 and 25, in a party's name 8 to 13. So an entry that gates on `compare` names its figures first.

**An interval of no width.** Where one reader has every value of a figure right and the other none, every draw gives the same difference. `compare` marks it, +100.0 (every draw alike, no interval), since entry 15. It still counts as worse, and the gate still fails on it: a reader that falls from everything to nothing must not pass because its interval has no width.

## The two lines

The empty line reads nothing: `evals/results/made-silent.md`, made again by CI on every run. The oracle line is the rule mapper over the paper's own words, read without a mistake: the PDF text layer of our generated papers, CORD's labelled words, and the texts of FATURA's regions (`evals/predictions/oracle-words-our-rules-*.json`; every text of a CORD receipt withheld). It was scored on calibration, and once on test, at the end (`docs/evals/test-looks.md`).

| Share of the values a person can read, read right | Nothing read | The words read perfectly, our rules: calibration | The same: test       |
| ------------------------------------------------- | ------------ | ------------------------------------------------ | -------------------- |
| all papers                                        | 0%           | 98.0% (97.3 to 98.5)                             | 96.5% (95.0 to 97.8) |
| our generated papers                              | 0%           | 99.2% (98.9 to 99.5)                             | 97.5% (96.1 to 98.6) |
| CORD, real receipts, possibly seen in training    | 0%           | 87.4% (81.9 to 92.2)                             | 87.7% (77.4 to 95.6) |
| FATURA, templates the rules never saw             | 0%           | 94.7% (93.0 to 96.4)                             | 87.9% (82.5 to 93.0) |
| papers wholly right                               | 0%           | 69.0% (64.0 to 74.0)                             | 55.3% (48.0 to 63.3) |
| thirty labels written by another hand             | 0%           | 17 of 30: 56.7% (39.2 to 72.6, Wilson)           | not of the test set  |

**Made again in entry 13.** These are extractor A's rules (`cd565cb07814`), mended on development papers and frozen before either split was read; the line must be that of the reader it stands beside. Entry 12's rules (`045ab84fe039`) gave 82.4% on calibration (75.6 to 88.3) and 84.9% on test (76.5 to 91.6), with 58.7% and 48.0% of the papers wholly right. The mend costs FATURA's test papers nine values: the gift's words stand by region and not by print, and the new line rule trusts places.

Beside the empty line on calibration, the oracle line is +98.0 points in values (+97.3 to +98.5, paired) and no figure drops.

By field, on test:

| Figure              | All                                         | Generated                                   | CORD                  | FATURA                         |
| ------------------- | ------------------------------------------- | ------------------------------------------- | --------------------- | ------------------------------ |
| supplier name       | 72.6% (43.2 to 97.2)                        | 70.1% (35.3 to 100.0, approximate)          | —                     | 15 of 18, too few              |
| supplier tax number | 90.2% (72.6 to 100.0)                       | 100.0% (70.1 to 100.0, Wilson, approximate) | —                     | 3 of 11, too few               |
| supplier address    | 81.0% (53.3 to 100.0)                       | 84.1% (51.5 to 100.0, approximate)          | —                     | 10 of 15, too few              |
| buyer name          | 96.7% (89.1 to 100.0)                       | 95.7% (85.0 to 100.0, approximate)          | —                     | 100.0% (85.1 to 100.0, Wilson) |
| buyer tax number    | 100.0% (67.6 to 100.0, Wilson, approximate) | 100.0% (67.6 to 100.0, Wilson, approximate) | —                     | —                              |
| buyer address       | 95.2% (83.3 to 100.0, approximate)          | 95.2% (82.6 to 100.0, approximate)          | —                     | —                              |
| series              | 100.0% (86.2 to 100.0, Wilson)              | 100.0% (86.2 to 100.0, Wilson)              | —                     | —                              |
| number              | 89.9% (83.8 to 96.0)                        | 86.8% (79.0 to 93.4)                        | —                     | 100.0% (85.7 to 100.0, Wilson) |
| issue date          | 99.0% (96.9 to 100.0)                       | 98.6% (95.9 to 100.0)                       | —                     | 100.0% (86.7 to 100.0, Wilson) |
| due date            | 100.0% (92.4 to 100.0, Wilson)              | 100.0% (91.8 to 100.0, Wilson)              | —                     | 4 of 4, too few                |
| order number        | 88.9% (80.0 to 97.8)                        | 100.0% (91.0 to 100.0, Wilson)              | —                     | 1 of 6, too few                |
| currency            | 100.0% (94.3 to 100.0, Wilson)              | 100.0% (94.3 to 100.0, Wilson)              | —                     | —                              |
| subtotal            | 95.6% (91.2 to 99.1)                        | 100.0% (94.7 to 100.0, Wilson)              | 82.1% (67.9 to 96.4)  | 17 of 17, too few              |
| discount            | 95.2% (85.7 to 100.0)                       | 14 of 14, too few                           | 4 of 5, too few       | 2 of 2, too few                |
| tax rate            | 100.0% (93.7 to 100.0, Wilson)              | 100.0% (93.7 to 100.0, Wilson)              | —                     | —                              |
| tax                 | 98.0% (95.1 to 100.0)                       | 100.0% (95.1 to 100.0, Wilson)              | 14 of 16, too few     | 11 of 11, too few              |
| total               | 96.3% (93.3 to 99.3)                        | 98.8% (96.3 to 100.0)                       | 89.7% (79.5 to 97.4)  | 16 of 16, too few              |
| amount due          | 100.0% (92.3 to 100.0, Wilson)              | 100.0% (91.8 to 100.0, Wilson)              | —                     | 3 of 3, too few                |
| line description    | 92.7% (85.5 to 97.5)                        | 92.7% (85.9 to 97.8)                        | —                     | —                              |
| line quantity       | 99.6% (99.1 to 100.0)                       | 100.0% (99.5 to 100.0, Wilson)              | 96.4% (91.1 to 100.0) | —                              |
| line unit price     | 99.1% (97.9 to 99.9)                        | 100.0% (99.4 to 100.0, Wilson)              | 13 of 19, too few     | —                              |
| line tax rate       | 100.0% (98.6 to 100.0, Wilson)              | 100.0% (98.6 to 100.0, Wilson)              | —                     | —                              |
| line amount         | 98.3% (95.4 to 99.9)                        | 100.0% (99.5 to 100.0, Wilson)              | 86.4% (69.0 to 98.2)  | —                              |

The figures too few to print for any reader are those of `docs/metrics.md`; the results files hold every figure by source, language, level and kind of damage.

## How the rule mapper reads

`batch/src/fair_copy_batch/mapper/`, extractor A's mapper too: words in, each with its text, its place, its page and a score, in any order; a draft of `docs/schema.md` out, which `core` fills and checks.

- **Lines** are words whose heights overlap by half, sorted from left to right, whatever order they came in.
- **Labels** are whole words, matched after look-alike characters are folded (`0` and `O`, `1` and `I`, `5` and `S`, `8` and `B`), accents dropped and `#` read as "no": `SPAGHETTI` and `BOTTLE` are no total, `TAXI` no tax, `RESERVASI` no service. A single-word amount label of five letters or more may have one letter wrong, when a number follows it.
- **Amounts** are bounded: grouped digits of at most twelve, never a dated number (`15.04.2019`), a time, a rate or a phone number.
- **Values** stand on their label's line, else on the line below in its column, else beside it at nearly its height, since a photographed receipt leans.
- **The total** is taken by its label, "grand total" before "total", never by its size; where a receipt prints both, the plain total is the subtotal.
- **Parties** come from their labels and from their places: the letterhead, the block under "Bill to", an order's "To (supplier)"; with two columns on a line, each party keeps its own column.
- **Lines of the table** follow the columns of their header, even a header stacked over three lines; a receipt without a header is read by its own patterns ("2 X 7.49", "25.000 x1 25.000", a name with its numbers below).
- **It gives no confidence.** None it could give means anything before entry 15 calibrates one, so none stands, and nothing it reads is accepted at any threshold.

It was written and tuned on the development split and CORD's train split alone (generated 4,912 of 4,914 values, CORD train 5,577 of 6,403, FATURA dev 729 of 758; in entry 12: 4,912, 5,337 and 733). Entry 12 froze it before calibration, test and the thirty labels below were read, and entry 13, which mended it, froze it again before its own looks ([extractor-a.md](extractor-a.md)).

**The same words on both sides.** The generator's papers were drawn by us, and the mapper's rules are written by us. Of the 209 label phrases the mapper knows, our own development papers print 62, 39 of them found in no other development source; CORD train prints 81, FATURA dev 31, and 71 come from none of the three. So our own papers flatter the rules, and the other columns say more: on calibration FATURA's unseen templates read at 94.7% and CORD at 87.4%, and on test our held-out second Vietnamese layout reads at 84.0% (361 of 430 values), where the first layout, seen in development, reads at 100%.

**By another hand.** Thirty made-up pages, each built around one field's label as real invoices and receipts print it (abbreviated, two languages in one label, the value on the line below, "Tổng cộng (VND)" beside "Total"), were written by a helper that had seen neither the templates nor the rules (`batch/tests/fixtures/another-hand.json`). The frozen mapper reads the page's field right on 17 of 30 (57%, 39.2 to 72.6, Wilson), one more than entry 12's, though nothing was mended for them; a mapper that takes the nearest number for every label, on 1 of 30. It fails on "Tot.", "S/T", "V.A.T.", "Sub-totl", "Tạm tính", "Hạn TT", "No. Nota", "VAT Reg. No." with spaced digits, and an amount whose caption stands under it. An unaccented Vietnamese receipt, whose missing accents hid its language from entry 12's rules, is read now. These thirty tune nothing; a test pins which seventeen are read.

**A trivial mapper beside ours.** The nearest number for every label the mapper finds reads 2.8% of the calibration values (2.2 to 3.6), and no line and no whole paper; ours is +95.2 points (94.0 to 96.1) above it.

## Where the perfect words lose

This section describes entry 12's rules, before entry 13 mended the first reason in its table. What A's rules lose on perfect words, and what A loses beside it, is in [extractor-a.md](extractor-a.md) and [evals/results.md](evals/results.md).

### What is missed

Every value the oracle line missed on calibration (1,462 of 8,296) and on test (707 of 4,666), by reason, from the mapper's own trace and the paper's lines:

| Reason                                                                                                                          | Calibration | Test |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------- | ---- |
| an item's word read as a total's label, which ends the items there ("event service", "serves twenty", one letter from "servis") | 1,288       | 542  |
| a party taken by its place on the paper, the wrong lines                                                                        | 57          | 45   |
| an item line not taken as a row                                                                                                 | 40          | 18   |
| the label is there, another value taken beside it                                                                               | 28          | 16   |
| a row's quantity taken from the wrong place, or not taken                                                                       | 18          | 2    |
| a row's unit price taken from the wrong place, or not taken                                                                     | 10          | 10   |
| the label is there, no value found beside or below it                                                                           | 9           | 12   |
| no label of ours on the paper for the field                                                                                     | 6           | 10   |
| a row's discount taken from the wrong place, or not taken                                                                       | 3           | 0    |
| a row's amount taken from the wrong place, or not taken                                                                         | 3           | 2    |
| a row's description taken from the wrong place, or not taken                                                                    | 0           | 50   |

**Most of it is a rule that could be better.** The first reason alone is 88% of the calibration loss: a supplier of catering, found only in the calibration split, sells services and cakes that serve twenty, and the mapper ends its table at the first of them. Taking a total's label only at the start of a line, tried once on calibration and not kept, gives 97.9% of the calibration values (8,120 of 8,296) in place of 82.4%, and 99.2% on our own papers. **It also makes papers worse:** papers wholly right fall from 176 to 134 of 300 (from 164 to 122 as first scored), since on 42 generated papers the table no longer ends and the footer ("Payment details", "Bank: …", "IBAN: …") is read as rows, 260 made-up ones where the frozen rules make up none. So it is half a rule: the table needs an end of its own. It was found on calibration, so it is not in the frozen rules; entry 13 may take a better one once a development paper shows it.

### What is made up

A gap shows; a value with the right look does not. The oracle line gives a value where the answer key says there is none, 45 times on calibration and 36 on test, and beside them whole rows:

| Made up                                                                                                    | Calibration | Test   |
| ---------------------------------------------------------------------------------------------------------- | ----------- | ------ |
| a service charge on a generated paper: always the amount of an item whose words hold "service" or "serves" | 30          | 13     |
| FATURA's one closing amount given twice, as the total and as the amount due                                | 6           | 6      |
| an amount or a quantity of a CORD receipt given for a field or a cell its label does not have              | 5           | 5      |
| the supplier's name read from the ship-to block ("SHIP_TO:")                                               | 0           | 4      |
| the supplier's address with it, the ship-to person's                                                       | 0           | 4      |
| the supplier's name read from an e-mail or web address                                                     | 0           | 3      |
| an invoice number read from a sentence ("in your payment notes.")                                          | 4           | 0      |
| a tax rate                                                                                                 | 0           | 1      |
| **values made up**                                                                                         | **45**      | **36** |
| rows made up, all on CORD: a line of the receipt that its label does not count as an item                  | 55          | 22     |

The table counts entry 12's readings. On those made again with the rules of entry 13 the scorer counts 63 rows on CORD as made up on calibration and 23 on test, and at least 11 and 7 of these are printed on the receipt as additions, for which our key has no place ([metrics.md](metrics.md#a-receipts-additions)).

## How the mapper falls with broken words

Oracle words are kinder than an OCR's. The spike's OCR joined words, dropped a digit, missed keywords and read look-alikes (`docs/qa/spike-1.md`), so the calibration words were broken, from five seeds, at a rate r: a word joined to its neighbour with chance r when they stand close, a word of four letters or more cut in two with chance r/2, a line cut in two with chance r/2, its second part dropping most of a line, each digit dropped with chance r/4, a look-alike character swapped with chance r/4 each, a word's accents lost with chance r, a strip of the page lost with chance r, and every word out of order. Not modelled: a whole word missed on its own, words made up, and a wrong letter that is no look-alike.

| Broken words | Values right         | Totals right, of 279 | Totals wrong  | Rows right, of 1,542 | Vietnamese values right |
| ------------ | -------------------- | -------------------- | ------------- | -------------------- | ----------------------- |
| none         | 82.4%                | 271                  | 4             | 1,170                | 100.0%                  |
| 5%           | 66.4% (65.1 to 66.7) | 231 (216 to 236)     | 28 (20 to 29) | 610 (601 to 616)     | 67.6% (64.4 to 70.3)    |
| 10%          | 53.7% (52.9 to 55.1) | 184 (182 to 199)     | 45 (36 to 46) | 343 (332 to 372)     | 47.0% (43.3 to 49.1)    |
| 20%          | 38.8% (37.7 to 39.7) | 139 (136 to 149)     | 61 (51 to 68) | 174 (142 to 191)     | 24.3% (22.2 to 30.7)    |
| 40%          | 23.1% (22.6 to 23.7) | 70 (57 to 82)        | 78 (77 to 97) | 73 (52 to 77)        | 12.3% (10.4 to 12.8)    |

Each cell is the middle of the five seeds, with the least and the most in brackets; that is the chance of the breaks alone, not of the papers. The rules are those of entry 12 (`045ab84fe039`), before entry 13 mended them. One seed says little about wrong totals: at 10% they run from 36 to 46.

**The wrong total is the worst mistake,** since a gap is asked about and a wrong amount is paid. It comes early: at 5% broken words the wrong totals go from 4 to 28, and at 40% about as many totals are wrong as right. A dropped digit or a lost accent leaves an amount that still looks like one: at 10% there were 14 wrong totals before those two faults were added, and 46 after, on one seed. The rows go first of all: a joined or cut word in one column breaks the whole row, and a lost column breaks every row. The Vietnamese papers fall fastest, since their accents tell the mapper their language and so how to read their amounts.

## What later entries must know

- **Entry 13 (extractor A):** built, on 29 December 2026 ([extractor-a.md](extractor-a.md)). Its rules were frozen and pushed before the first look, and the oracle line above was made again with them. `compare` still does not check the rules' version, so every later mapper brings its own line.
- **Entry 14 (extractor B):** `npm run compare -- <oracle's results> <B's results>` says where B stands beside perfect words under our rules; B may well stand above them, and that says nothing against either; the calibration and the test oracle lines are both in `evals/results/`. Built on 30 December 2026 ([extractor-b.md](extractor-b.md)); it stands below them in all values on both splits, 3.9 points on test and 4.7 on calibration.
- **Entry 15 (calibration):** two runs compare only at one threshold, so freeze the threshold before comparing anything at it, and gate threshold 4 on figures named beforehand. A gate on every figure fails between equal readers 98 times in 100 on calibration and 90 on test; one on all values sees a gap of about four points 97 and 78 times in 100. A difference whose every draw is the same has an interval of no width: print bounds from Wilson there, or mark the figure. The oracle line has no confidence, so `compare` leaves its coverage and errors out. **Confidences given in part:** `compare` asks whether a reader gives any confidence in the whole split, so an honest reader beside one that gives them on one source, or on one value, is again "worse" on the silent errors; ask it for each slice, and gate a silent error only together with its coverage. **Flags kept back:** a reader that keeps its validators' flags to itself gains coverage (81.6% to 83.4% on the oracle's calibration readings), and only the document silent error shows the cost (22.5% to 38.4%). Both were taken on entry 12's readings, when the flags on header fields were still lost on the way; on entry 13's readings the gain in coverage is larger with them than without. Built on 30 December 2026 ([merge.md](merge.md)): the threshold is 0.98, the five figures and the mark are above, and `compare` asks for confidences slice by slice. Flags kept back are still not seen.
- **Every entry that reads the test split:** the mapper read the test papers once; those stored readings were scored again, and what they make up counted, after the review. Another look is a line of `docs/evals/test-looks.md`.

## Departures

- `compare` refuses with exit code 2 and fails threshold 4 with exit code 1, so a refusal and a drop cannot be mistaken for each other.
- Runs over different splits or sources are compared on what both scored, and what is left out is named, where the plan speaks of the same keys only.
- Every results file now says what it was scored on and whose readings it holds, so every committed results file and the made readers' hashes changed once, in this entry.
- The mapper gives no confidence, where the entry allowed one that means something.
- CORD's oracle words are its labelled words, since its labels hold no others; FATURA's are its regions' texts, their words placed by their share of the region's width, and its tables carry no text.

## Limits

- The broken words are our model of an OCR's breaks. The real ones, with the model that keeps the spaces, are milder: A reads 91.2% of the calibration values, more than any broken row above, but under better rules.
- The thirty labels come from one helper in one pass: thirty variants, not a sample of real paperwork.
- The reasons come from the mapper's own trace: a value missed for two reasons is counted under the first the rule met.
- Party figures stand on few suppliers; `docs/metrics.md` says what their intervals can hold.
