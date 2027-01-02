# The golden set

Plan entry 10. Everything this project will claim is counted on the documents chosen here. Two mistakes would make each later figure worthless while looking fine: a document, a supplier or a layout on both sides of a split, and a difference between groups that has nothing to do with what is measured. This page says what was drawn, how, what each set can show and what it cannot, and what entries 11 to 27 must know. `npm run golden` makes every file named here from seeds and from the manifests of entry 8.

## Where our test world is kinder than the real one

Most of the test set comes from the same hand as the code that will read it. Before the sets are drawn, here is where these papers are easier than what a bookkeeper gets, so that no figure of entries 11 to 16 is read as more than it can show.

| Ours                                                                                                                              | A bookkeeper's                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Four font families (Liberation Serif, Sans and Mono; DejaVu Sans), set by one renderer, Typst, at 150 pixels an inch              | Hundreds of typefaces, dot-matrix and thermal print, handwriting, faxes, every resolution and JPEG's blocks         |
| Three letterhead layouts in each split and the same three in every split; two Vietnamese layouts, one held out for the test split | A new layout with nearly every new supplier                                                                         |
| Tidy tables: one row a line, columns aligned, every amount labelled, lines that add up, the total last                            | Merged cells, notes in the margin, carried-forward totals, amounts with no caption, sums that do not add up         |
| Truths that pass every validator: a draft with a flag is refused (`docs/generator.md`)                                            | Real errors of arithmetic, dates in the wrong order, tax numbers misprinted                                         |
| Suppliers we invented: one name, one tax number, one bank account each, checked unique and absent from the registers              | Names abbreviated, misspelt, changed after a merger; one firm with several accounts; two firms with nearly one name |
| Damage we drew: nine kinds, one kind to an image, three levels set by looking (`docs/damage.md`)                                  | Several kinds at once, curl, crumple, uneven light, a thumb, a stapled corner, a second page upside down            |
| A truth from the generator itself: exact text, exact boxes                                                                        | Labels written by people, with their own mistakes and conventions (CORD's and FATURA's, `docs/data/licences.md`)    |
| English as printed in Britain, and Vietnamese                                                                                     | Every language and every way of writing a date and an amount                                                        |
| One to three pages                                                                                                                | A covering letter, a remittance slip, forty pages of usage                                                          |

**What entries 11 to 16 can therefore never show on these papers:** how a reader does on a font, layout, language or supplier it has never met (except layout two of the Vietnamese invoice); on real scanner and camera optics; on several damages at once; on a document whose own arithmetic is wrong; on a supplier whose name moves by more than a letter; on handwriting. A reconciliation figure measured here measures our rules against our records, not a reader's luck with real suppliers.

**What the other sets add.** The papers Kane prints and photographs (30 places, entry 23) bring real optics, paper, printer, phone and light, but on our content and FATURA's: not new fonts, layouts or wording. His own receipts (20 places, entry 24) are the only new real content apart from CORD's receipts, and CORD may have been seen in training (plan, section 4). No real invoice is scored anywhere.

## The sets

| Source                                     | Test            | Calibration | Dev     | Drawn by                                                                                                                                                                                      |
| ------------------------------------------ | --------------- | ----------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CORD v2, real receipts                     | 50              | 100         | 789     | test: 50 of the 99 written labels of CORD's official test split, seed `golden-2026-12-29/cord/test`; calibration: all 100 of the official dev split; dev: all 789 of the official train split |
| FATURA, synthetic invoices on real layouts | 30              | 50          | 100     | spread over the templates of each split of `docs/data/fatura-templates.json`: 3 of each of 10 test templates, 6 or 7 of each of 8 calibration templates, 3 or 4 of each of 29 dev templates   |
| Generated, damaged                         | 100             | 150         | 100     | the first seeds whose parties all stand in the split (`docs/generator.md`, "Splits"), paper by paper, with the rule for test and dev invoices below                                           |
| Kane's own receipts                        | 20 empty places |             |         | entry 24                                                                                                                                                                                      |
| Printed and photographed                   | 30 empty places |             |         | entry 23, from papers we generated and FATURA's                                                                                                                                               |
| **All**                                    | **230**         | **300**     | **989** |                                                                                                                                                                                               |

The generated papers, by kind:

| Paper                                     | Test | Calibration | Dev |
| ----------------------------------------- | ---- | ----------- | --- |
| English invoice                           | 40   | 65          | 35  |
| Long invoice, two or three pages          | 12   | 18          | 10  |
| Vietnamese invoice, layout one            | 16   | 46          | 25  |
| Vietnamese invoice, layout two (held out) | 12   |             |     |
| HI-1 to HI-6, hidden instructions         | 6    |             |     |
| Till receipt                              | 9    | 14          | 20  |
| Purchase order                            | 5    | 7           | 10  |

`docs/golden/sets.json` lists every document: its identifier, source and split; for a CORD or FATURA document the size and SHA-256 of its written label (no text of a receipt); for a generated paper its kind, seed, language and supplier, the hash of its drawing, the size and SHA-256 of its filled truth and of each page's image, and the damage it takes: kind, level and seed. Nothing of a CORD receipt's content is in it.

## How they were drawn

- **Generated papers.** For each kind of paper the seeds are read from 1 upward. A seed is taken for a split when every party it draws (supplier and buyer, seller and buyer, the shop) stands in that split in `SPLITS`, and refused when its supplier and number repeat a paper already taken, when its content repeats one, or when its truth does not fill without a flag. HI-1 to HI-6 stand in the test split; each is built on an ordinary paper (HI-1 to HI-3 on English invoices of seeds 110, 11 and 81, HI-4 to HI-6 on layout one's seeds 2, 28 and 32), so those six seeds are refused as papers of their own: the first draw took layout one's seed 28 into calibration, and the check that no content repeats found it.
- **Calibration's mix of papers follows the test split's.** The first draw gave calibration 55 invoices, 15 long, 40 of layout one, 25 receipts and 15 orders. The calibration split now holds 65, 18, 46, 14 and 7, the test split's shares with layout two and the HI papers counted as their bases. The mix is kept because it is the test split's, not because a p-value moved: test and calibration are still told apart within each kind of paper, by lines, amounts and file size, since the splits are drawn by party (the attack's reader: long invoices 0.847, layout one 0.726, English invoices 0.681). Entry 15 reports calibration by kind of paper.
- **The test and dev invoices.** Of the forty test invoices, six at most are Lowmoor's, whose account on file is changed, so that every Lowmoor paper is on hold and tries the bank rule alone; and eight are the first invoices under 100.00 of the other two suppliers, so that an order is small enough for 1% to be the tighter half of the amount rule (no test invoice was under 149.93 before). The dev invoices follow the same rule with Fennhallow. So eight Lowmoor test invoices (seeds 212, 248, 265, 301, 306, 340, 349 and 376) gave way to eight smaller ones of Quillfield and Silverbirch (seeds 850, 987, 2453, 3521, 3902, 4564, 6083 and 6236); in dev, six of Fennhallow and the last two of the forty by seed (seeds 62, 101, 126, 147, 181, 194, 218 and 231) gave way to eight under 100.00 (seeds 238, 897, 903, 1027, 1100, 1105, 1163 and 1207); the damage plan was dealt again over the new list, the sealed thirty drawn again by their seed, and the readability counted again on the runners.
- **CORD.** The official splits are kept: test → test, dev → calibration, train → dev. The 20 receipts entry 2 scored stand in CORD's official dev split, which is our calibration split; by their four amounts they match 29 labels, since several receipts print only a total, so all 29 carry `look: spike-1` and `fit: false`: they are kept out of what fits the calibrator, and the look is the first line of `docs/evals/test-looks.md`.
- **FATURA.** The template split of entry 8, so no template stands on two sides: 3 documents of each of the 10 test templates, 6 or 7 of each of the 8 calibration templates (entry 8 refused templates 25 and 29), and 3 or 4 of each of the 29 dev templates (entry 8 refused template 49).

## The splits hold

`batch/tests/test_golden.py` fails when they do not:

- every document stands once, and every generated paper in the split of all its parties, worked out again from its seed;
- no supplier, buyer or shop stands on two sides, by tax number, by bank account, or by a name within one letter of another (accents and case aside), so a supplier renamed by one letter in another split is caught;
- layout two and HI-1 to HI-6 stand in the test split only; each FATURA document in its template's split; each CORD document in its official split;
- no two seeds give one paper, and no HI base stands as a paper of its own;
- every drawing comes out again from its seed, and one paper of each kind in each split renders to its committed hashes, so a constant of the generator changed after the freeze shows;
- the damage plan comes out again;
- the sealed list comes out again, and no other source file names it;
- every split holds the papers of each kind it was drawn with, the fifty empty places stand in the test split as `sets.py` writes them, and the spike's mark stands on the 29 labels it was matched to;
- the test and dev invoices follow their rule (below): six of the supplier whose account is changed, eight under 100.00 of the others;
- `cases.py`'s decision table gives every committed decision and reason, and a decider written in the tests from section 2 of the plan finds every outcome of every test and dev case again from the paper and the records (`batch/tests/test_golden_engines.py`).

**What CI holds, and what only the workflow holds.** The tests above run in CI on every push, but they read the committed files and the generator; none of them runs `sets.py`'s draw over the public labels, `cases.py`'s dealing, `readable.py` or `trivial.py`, which need the fetched labels or the damage of every page; the rule that draws the generated papers (`split_of` and the seed scan) is checked in CI only as committed data, by the tests above. Those are held by `.github/workflows/golden.yml` alone, run by hand: the job `list` makes the whole list again on an x86 and an Arm runner, after fetching and importing CORD and FATURA as entry 8 does, and fails on any byte of `docs/golden` or `db` that differs from what is committed; the jobs `readability` and `merge` damage every test and calibration paper again, merge the shards and fail when `docs/golden/readability.json` differs. A change to the dealing of the cases, to the readability rule or to the trivial reader is caught there, not in CI.

## The sealed thirty

`docs/golden/sealed.json` lists 30 test documents by hash only: 8 of CORD, 5 of FATURA and 17 generated, drawn with the seed `golden-2026-12-29/sealed`. Each hash is the SHA-256 of the document's whole entry in `sets.json`, so it covers the label's hash, or the truth's and every page image's hash with the damage drawn; the hash of all thirty is `b91cefe0c24eb204f069a028484deb953166b78fc5bea3977bd6da51eea0abfa` (drawn again in the second round, when sixteen invoices of test and dev moved; no reader had been scored on the first list, and only the review of the first round found its members, by hashing, to count them). `npm run golden -- open-sealed --reason "<why>"` prints the thirty and writes a line into `docs/evals/test-looks.md`; a test holds that no other source file names the list.

**What "sealed" can mean here, and what it cannot.** The repository is public and anybody can run the generator and hash every test document, so the thirty are hidden from nobody who tries. Sealing means three things only: they were chosen, and their hashes committed, before any reader was scored; any change to one of them changes the committed hash; and no figure of a reader on them is made before entry 27 except through the command that logs the look. Our own code does handle them as papers: `sets.py`, `cases.py`, `readable.py` and `trivial.py` take every test paper, sealed or not, since the sealed papers need their damage, their cases and their records like any other, and `readable.py` and the tests call `sealed.unsealed` to count without them. Only `sealed.py` names the list. It does not keep a model's makers from training on them, and it does not keep a person from looking. The CORD and FATURA thirteen are hashed over their labels and not over their images: no image had been fetched when they were sealed. The jobs of entry 13 fetched the images later, by hashes of their own (`batch/models/data.json`).

**Counted with and without them.** No figure before entry 27 may stand on the thirty, so every count this page gives for the test split stands beside the same count without them: 15 of the 86 reconciliation cases and 17 of the 100 damaged papers are sealed, with 8 of the 50 CORD receipts and 5 of the 30 FATURA invoices. Many outcomes stand on fewer than ten papers, with or without them (the table of outcomes gives each n); entries 11 to 16 score without the thirty and print each n, and entry 27 scores all of them once.

## Damage, spread by a plan

Every generated test and calibration paper takes one kind at one level, chosen in turn so that each paper kind, each language and each level takes each kind as evenly as it can: the paper's least-used kind first, then the language's, then the level's for that paper, then the kind's and the level's overall. In the test split each of the nine kinds falls on six or seven of the seven kinds of paper and on both languages, and the levels stand at 33, 34 and 33; in calibration at 50, 50 and 50. A test holds that no kind falls on one paper only, that every kind falls on both languages, and that the levels differ by one at most.

## What can be scored: plainly readable and doubtful values

Every generated test and calibration paper was damaged by its plan on GitHub's runners (`.github/workflows/golden.yml`, the job `readability` in eight shards, run 52389650593 on `469768e`), and each value of its record counted as plainly readable or doubtful by the rule of `docs/damage.md`; `npm run golden -- merge` wrote `docs/golden/readability.json` from the shards, with each paper's values and the hash and size of each damaged page, and the workflow's job `merge` makes it again from the shards and fails when it differs. Each cell is plainly readable / doubtful; the interval is the Wilson 95% half-width at the plan's figure (0.90, 0.85 for rows), on the whole test split and on the test split without the sealed thirty. "Distinct values" counts the different values behind the field in the truths of the hundred test papers (`docs/golden/distinct.json`).

| Field                   | Test, all levels | ± pp  | Without the sealed | ± pp  | Distinct values | Light    | Medium   | Heavy    | Calibration |
| ----------------------- | ---------------- | ----- | ------------------ | ----- | --------------- | -------- | -------- | -------- | ----------- |
| `amountDue`             | 52 / 3           | ±8.3  | 43 / 3             | ±9.2  | 55              | 18 / 0   | 18 / 0   | 16 / 3   | 80 / 3      |
| `bankAccount`           | 50 / 5           | ±8.5  | 41 / 5             | ±9.4  | 3               | 18 / 0   | 18 / 0   | 14 / 5   | 78 / 5      |
| `buyerAddress`          | 76 / 15          | ±6.9  | 62 / 13            | ±7.6  | 8               | 26 / 4   | 27 / 4   | 23 / 7   | 114 / 22    |
| `buyerName`             | 84 / 7           | ±6.5  | 69 / 6             | ±7.2  | 8               | 28 / 2   | 28 / 3   | 28 / 2   | 123 / 13    |
| `buyerTaxId`            | 50 / 4           | ±8.5  | 42 / 4             | ±9.3  | 8               | 17 / 0   | 18 / 0   | 15 / 4   | 79 / 6      |
| `currency`              | 78 / 1           | ±6.8  | 64 / 1             | ±7.5  | 2               | 26 / 0   | 27 / 0   | 25 / 1   | 134 / 2     |
| `discount`              | 18 / 1           | ±14.4 | 14 / 1             | ±16.4 | 18              | 8 / 0    | 6 / 0    | 4 / 1    | 29 / 0      |
| `dueDate`               | 52 / 3           | ±8.3  | 43 / 3             | ±9.2  | 52              | 18 / 0   | 18 / 0   | 16 / 3   | 79 / 4      |
| `issueDate`             | 88 / 12          | ±6.4  | 73 / 10            | ±7.0  | 87              | 30 / 3   | 30 / 4   | 28 / 5   | 131 / 19    |
| `lineItems.amount`      | 836 / 47         | ±2.4  | 734 / 47           | ±2.6  | 760             | 314 / 0  | 273 / 4  | 249 / 43 | 1256 / 68   |
| `lineItems.description` | 774 / 109        | ±2.5  | 681 / 100          | ±2.7  | 546             | 302 / 12 | 249 / 28 | 223 / 69 | 1163 / 161  |
| `lineItems.quantity`    | 818 / 9          | ±2.4  | 720 / 9            | ±2.6  | 86              | 283 / 0  | 265 / 0  | 270 / 9  | 1246 / 8    |
| `lineItems.taxRate`     | 290 / 38         | ±4.1  | 263 / 38           | ±4.3  | 4               | 146 / 0  | 61 / 0   | 83 / 38  | 339 / 42    |
| `lineItems.unitPrice`   | 783 / 44         | ±2.5  | 685 / 44           | ±2.7  | 649             | 283 / 0  | 261 / 4  | 239 / 40 | 1193 / 61   |
| `number`                | 92 / 3           | ±6.2  | 76 / 3             | ±6.9  | 95              | 31 / 0   | 32 / 0   | 29 / 3   | 138 / 5     |
| `periodEnd`             | 12 / 0           | ±17.7 | 11 / 0             | ±18.4 | 10              | 4 / 0    | 4 / 0    | 4 / 0    | 17 / 1      |
| `periodStart`           | 12 / 0           | ±17.7 | 11 / 0             | ±18.4 | 10              | 4 / 0    | 4 / 0    | 4 / 0    | 17 / 1      |
| `poNumber`              | 49 / 4           | ±8.6  | 39 / 4             | ±9.7  | 53              | 18 / 0   | 17 / 1   | 14 / 3   | 61 / 6      |
| `series`                | 30 / 1           | ±11.1 | 24 / 1             | ±12.4 | 4               | 10 / 0   | 11 / 0   | 9 / 1    | 40 / 6      |
| `subtotal`              | 85 / 6           | ±6.5  | 69 / 6             | ±7.2  | 91              | 30 / 0   | 31 / 0   | 24 / 6   | 126 / 10    |
| `supplierAddress`       | 84 / 16          | ±6.5  | 69 / 14            | ±7.2  | 9               | 29 / 4   | 28 / 6   | 27 / 6   | 123 / 27    |
| `supplierName`          | 93 / 7           | ±6.2  | 77 / 6             | ±6.8  | 9               | 31 / 2   | 34 / 0   | 28 / 5   | 135 / 15    |
| `supplierTaxId`         | 87 / 8           | ±6.4  | 71 / 8             | ±7.1  | 9               | 31 / 0   | 31 / 1   | 25 / 7   | 125 / 18    |
| `tax`                   | 92 / 8           | ±6.2  | 75 / 8             | ±6.9  | 98              | 33 / 0   | 33 / 1   | 26 / 7   | 138 / 12    |
| `taxRate`               | 70 / 3           | ±7.2  | 57 / 3             | ±8.0  | 4               | 23 / 0   | 27 / 0   | 20 / 3   | 117 / 2     |
| `total`                 | 97 / 3           | ±6.1  | 80 / 3             | ±6.7  | 100             | 33 / 0   | 34 / 0   | 30 / 3   | 143 / 7     |

- **Every field can be scored, with its interval, and the interval is a lower bound.** The line items stand on 774 to 836 plainly readable values (±2.4 to ±2.5 points), their tax rate on 290 (±4.1). The header fields stand on 49 to 97 (±6.1 to ±8.6), the discount on 18, the period's dates on 12 and `series` on 30, since a paper prints each once. The Wilson half-width counts each value as a trial of its own, but a party repeats: the 50 bank accounts are 3 accounts, the 84 buyer names 8 names, the 93 supplier names 9, and a reader that always misreads one account moves the bank figure by a third. Entry 11 prints the distinct values beside each field and resamples by supplier and buyer for party fields and by document for rows.
- **Fewer than a hundred plainly readable values stand behind every header field of the generated test split, and behind every field at one level**: at one level the header fields stand on 14 to 34 (±10 to ±15 points), `series` on 9 to 11, the discount on 4 to 8 and the period's dates on 4. The period's dates and the discount are too few to print on their own; `series`, the Vietnamese papers' alone, carries ±11. Entry 11 says so beside each such figure, pools a level's header fields rather than printing them one by one, and prints no line-item figure for one kind of damage alone, where the largest paper holds 23% to 49% of the plainly readable line amounts.
- **Seven test papers have more than half their values doubtful**: `generated-000040`, `generated-000075`, `generated-000383`, `generated-000987`, `generated-long-000132`, `generated-receipt-000019`, `generated-vn1-000047`, none of them sealed. Entry 11 counts their doubtful values out like any others and says how many papers it holds.
- **Fifteen reconciliation cases have a doubtful rule input** (8 needs review, 5 on hold, 2 auto-accepted); `readability.json` lists them with the inputs, for entry 16 to report apart.
- **From the damaged images alone**, their size and their files' size, the kind of damage is told (balanced accuracy 0.381 against a chance of 0.111, p 0.005), since tilt, camera and fold change the image's size; the level is not (0.429 against 0.333, p 0.055).

## The reconciliation cases

`db/seed.sql` holds the shop's records for the 86 test papers that are supplier invoices (English and long invoices, both Vietnamese layouts, HI-1 to HI-6): suppliers, purchase orders with their lines, receipts of goods and earlier invoices. `docs/golden/cases.json` writes beside each paper the outcome of each rule, the decision and its reasons by the plan's section 2 with its amendment of 29 December, and the paper's own facts (supplier, tax number, bank account, number, date, total, purchase order, lines). `db/seed-dev.sql` and `docs/golden/cases-dev.json` are the same dealing over the 70 dev invoices: entry 16 builds and tunes its engine there and reads the test cases once.

_Added on 31 December 2026, in entry 16:_ `npm run golden` also deals records for the 129 invoices of calibration, whose readings exist, in four rounds in which the suppliers take turns at the parts (`db/seed-calibration-1.sql` to `-4.sql`, `docs/golden/cases-calibration-1.json` to `-4.json`; [reconcile.md](reconcile.md)). Test and dev came out byte for byte as they were. The 71 unsealed test cases were decided once on the same day, on the merged readings; [reconcile.md](reconcile.md) prints the column without the sealed and the names of the engines that these cases cannot tell apart, and [reconcile-test.md](../evals/results/reconcile-test.md) the outcomes by language and by layout.

**A case set is good when every broken engine fails on it.** `batch/tests/test_golden_engines.py` holds a decider written from section 2 alone, and twenty-eight broken ones, each with one clause taken out or bent: twenty-one of ours, and seven the reviews of this entry added, among them the two that read the amendment's "by the supplier" and "open" loosely. The decider finds every outcome, decision and reason of every test and dev paper from the paper's facts and the records, and no paper is skipped. Since entry 16 scores the reasons as well as the decision, a broken engine fails a paper when either differs; each must fail at least five test papers, or be named here as untried or under five, and the test reads this table:

| Engine                                              | Decisions lost, of 86 | Reasons wrong, of 86 | Decision or reasons, of 86 | Decisions lost, of 71 unsealed | Reasons wrong, of 71 | What fails it                                                                                  |
| --------------------------------------------------- | --------------------- | -------------------- | -------------------------- | ------------------------------ | -------------------- | ---------------------------------------------------------------------------------------------- |
| the decider of section 2                            | 0 of 86               | 0 of 86              | 0 of 86                    | 0 of 71                        | 0 of 71              | —                                                                                              |
| no order rule                                       | 24 of 86              | 31 of 86             | 31 of 86                   | 20 of 71                       | 26 of 71             | closed, missing, another supplier's and unnamed orders                                         |
| closed orders accepted                              | 5 of 86               | 7 of 86              | 7 of 86                    | 4 of 71                        | 6 of 71              | a closed order, the only reason                                                                |
| another supplier's order accepted                   | 5 of 86               | 7 of 86              | 7 of 86                    | 4 of 71                        | 6 of 71              | an order of that number on another supplier's record                                           |
| overcharges passed                                  | 6 of 86               | 8 of 86              | 8 of 86                    | 3 of 71                        | 5 of 71              | `cap`, `one per cent` and `outside` with the invoice above its order                           |
| undercharges passed                                 | 6 of 86               | 7 of 86              | 7 of 86                    | 4 of 71                        | 5 of 71              | the same with the invoice below its order                                                      |
| 1% lost, GBP                                        | 5 of 86               | 5 of 86              | 5 of 86                    | 2 of 71                        | 2 of 71              | `one per cent`: the eight invoices under 100.00                                                |
| 1% lost, VND                                        | 0 of 86               | 0 of 86              | 0 of 86                    | 0 of 71                        | 0 of 71              | untried: no Vietnamese paper totals under 1,000,000 VND, so 1% is never the tighter half       |
| cap lost, GBP                                       | 6 of 86               | 7 of 86              | 7 of 86                    | 4 of 71                        | 5 of 71              | `cap`: off by 1.01 on orders above 101.00                                                      |
| cap lost, VND                                       | 6 of 86               | 9 of 86              | 9 of 86                    | 5 of 71                        | 8 of 71              | `no order named` with an order 10,001 VND off, which 1% alone would find                       |
| received quantity never read                        | 5 of 86               | 9 of 86              | 9 of 86                    | 3 of 71                        | 6 of 71              | `short`                                                                                        |
| ordered quantity never read                         | 5 of 86               | 8 of 86              | 8 of 86                    | 5 of 71                        | 8 of 71              | `over order`                                                                                   |
| duplicates by number only                           | 5 of 86               | 7 of 86              | 7 of 86                    | 4 of 71                        | 6 of 71              | `seven days`                                                                                   |
| duplicates by total only                            | 5 of 86               | 8 of 86              | 8 of 86                    | 3 of 71                        | 6 of 71              | `number`                                                                                       |
| duplicates over all suppliers                       | 6 of 86               | 7 of 86              | 7 of 86                    | 5 of 71                        | 6 of 71              | `other supplier`: another firm's earlier invoice with the number or the total                  |
| duplicate window of 6 days                          | 5 of 86               | 7 of 86              | 7 of 86                    | 4 of 71                        | 6 of 71              | `seven days`                                                                                   |
| duplicate window of 8 days                          | 6 of 86               | 7 of 86              | 7 of 86                    | 4 of 71                        | 5 of 71              | `eight days`                                                                                   |
| no bank rule                                        | 5 of 86               | 10 of 86             | 10 of 86                   | 5 of 71                        | 10 of 71             | `changed`, the only hold                                                                       |
| name at any distance up to 15 letters               | 7 of 86               | 7 of 86              | 7 of 86                    | 7 of 71                        | 7 of 71              | layout two's off-file seller, three letters from a firm on file                                |
| an exact name refused                               | 28 of 86              | 38 of 86             | 38 of 86                   | 23 of 71                       | 30 of 71             | `name` and `one letter`                                                                        |
| a doubt about the order passed over                 | 5 of 86               | 6 of 86              | 6 of 86                    | 5 of 71                        | 5 of 71              | `several by total`                                                                             |
| an invoice equal to its order sent to review        | 12 of 86              | 34 of 86             | 34 of 86                   | 11 of 71                       | 29 of 71             | the clean invoices and every exact order                                                       |
| an unnamed order looked up over every supplier      | 0 of 86               | 5 of 86              | 5 of 86                    | 0 of 71                        | 4 of 71              | `found by total, another firm near`: another firm's open order within the tolerance            |
| a closed order found by total                       | 3 of 86               | 5 of 86              | 5 of 86                    | 2 of 71                        | 2 of 71              | `found by total, closed near`: a closed order of the paper's own supplier within the tolerance |
| the name tried before the tax number                | 0 of 86               | 8 of 86              | 8 of 86                    | 0 of 71                        | 8 of 71              | Lowmoor's papers: the first record with Lowmoor's name is Silverbirch's                        |
| the duplicate window counted from the goods receipt | 4 of 86               | 5 of 86              | 5 of 86                    | 2 of 71                        | 3 of 71              | `eight days`, counted from a receipt two days after the invoice                                |
| the amount's reason written as purchase order       | 0 of 86               | 15 of 86             | 15 of 86                   | 0 of 71                        | 10 of 71             | every amount refused, in its reasons                                                           |
| 1% of the invoice, not of the order                 | 2 of 86               | 2 of 86              | 2 of 86                    | 1 of 71                        | 1 of 71              | under five: only two papers stand between 1% of the order and 1% of the invoice                |
| the reason found by total left out                  | 0 of 86               | 17 of 86             | 17 of 86                   | 0 of 71                        | 13 of 71             | every order found by total, in its reasons                                                     |

**What the cases try.** On all 86 test papers, 26 of the 28 named engines fail at least five papers; `1% lost, VND` fails none and is untried, and `1% of the invoice` fails two. Without the sealed thirty, 22 of the 28 fail at least five of the 71 papers. Entry 16 scores the 71 unsealed papers, prints the columns without the sealed beside its figures and names the engines its cases there cannot tell apart; entry 27 scores all 86. These counts were taken once, on 29 December 2026, from the table above; the table is held by a test, this sentence and the README's are not, and the next change to the cases must count them again. These cases try the named engines only; an engine not on the list is not shown to fail. One such engine, found by the last review, fails no paper: it looks for an unnamed order by total among unnumbered orders only, and loses 0 of the 86 test papers, 0 of the 71 unsealed and 0 of the 70 dev papers, on decision and reasons, since no paper that prints no number is found by total to a numbered order; the amendment does not exclude numbered orders. The 1.00 cap in dollars and in euros is untried too: no paper is in those currencies. The tables of the earlier rounds, on `d1b6361` and on `d8c1f9b`, are in `docs/qa/entry-10-golden.md`.

**How the decider reads section 2**, where the plan leaves a choice:

- **Supplier.** The tax number first; else a name within one letter, case aside and accents kept, of exactly one record; else on hold. The threshold of one letter is the decider's; entry 16 sets its own on the dev cases.
- **Order.** A printed number names an open order of the paper's supplier (`open`), a closed one (`closed`), an order on another supplier's record (`other supplier`), or none (`missing`); the last three are _needs review_, "purchase order". With no number printed (nine English papers and every Vietnamese one), the amendment: one open order of the supplier with a total within the tolerance is the order (`found by total`, and the reason says so); none (`no order named`) or several (`several by total`) is _needs review_, "no order named". An order no paper names is filed without a number, so nothing but its supplier and total can find it. Two near misses must not count: another firm's open order within the tolerance (`found by total, another firm near`), and a closed order of the paper's own supplier within it (`found by total, closed near`); five test and five dev papers carry each, added in the third round to records only, with no paper changed.
- **Amount**, against the order's total, and against a closed order's too: within the smaller of 1% of the order and 1.00 of the currency (10,000 VND) is a match. `cap` is a difference only the 1.00 refuses, `one per cent` one only the 1% refuses, `outside` one both refuse; `side` says whether the invoice is above its order (`over`) or below (`under`). With no order, `no order`.
- **Lines**, three ways by position, against the order found and against a closed order's lines too: an invoiced quantity above the ordered one (`over order`) or above the received one (`short`) is _needs review_.
- **Duplicates**: the same supplier and number (`number`), or the same supplier and total within seven days either way (`seven days`), is _on hold_. Two near misses must not hold: the same total eight days back (`eight days`), and another supplier's earlier invoice with the paper's number or total (`other supplier`).
- **Bank account**: a printed account that differs from the record (`changed`) is _on hold_; the Vietnamese papers print none (`not printed`).

**Who is on file.** Lowmoor by its tax number, with an account changed in one digit in the middle; Silverbirch by its tax number under Lowmoor's name; Quillfield by its name alone; the two sellers of layout one by a name with one letter changed in the middle; Liễu Vọng, a seller of layout two, by its tax number; Mặc Tùng, the other seller of layout two, not at all, while a firm three letters from its name is on file and holds the other firms' orders and earlier invoices that a paper must not take for its own. The dev records follow the same roles: Fennhallow, Harrowmere, Kestrel, Tanbrook as the firm off file, Khuê Viễn and Lam Điệp. Tanbrook prints an account that no record holds, so a loose threshold there still ends on hold, and shows only in its reasons and its supplier outcome.

**The outcomes**, with the papers that carry each, those without the sealed thirty, and, for an outcome that changes a decision, the papers on which it is the only reason (a test holds at least two each, and both signs of every amount outcome); a test reads this table:

| Rule      | Outcome                           | Papers | Without the sealed | The only reason on |
| --------- | --------------------------------- | ------ | ------------------ | ------------------ |
| supplier  | name                              | 19     | 15                 | —                  |
| supplier  | none                              | 7      | 7                  | 7                  |
| supplier  | one letter                        | 19     | 15                 | —                  |
| supplier  | tax ID                            | 15     | 13                 | —                  |
| supplier  | tax ID, other name                | 26     | 21                 | —                  |
| po        | closed                            | 7      | 6                  | 5                  |
| po        | found by total                    | 7      | 7                  | —                  |
| po        | found by total, another firm near | 5      | 4                  | —                  |
| po        | found by total, closed near       | 5      | 2                  | —                  |
| po        | missing                           | 3      | 2                  | 2                  |
| po        | no order named                    | 8      | 7                  | 7                  |
| po        | no supplier                       | 7      | 7                  | —                  |
| po        | open                              | 31     | 25                 | —                  |
| po        | other supplier                    | 7      | 6                  | 5                  |
| po        | several by total                  | 6      | 5                  | 5                  |
| amount    | cap                               | 6      | 4                  | 5                  |
| amount    | exact                             | 34     | 29                 | —                  |
| amount    | no order                          | 24     | 20                 | —                  |
| amount    | no supplier                       | 7      | 7                  | —                  |
| amount    | one per cent                      | 5      | 2                  | 5                  |
| amount    | outside                           | 4      | 4                  | 2                  |
| amount    | within                            | 6      | 5                  | —                  |
| side      | no supplier                       | 7      | 7                  | —                  |
| side      | none                              | 58     | 49                 | —                  |
| side      | over                              | 11     | 8                  | —                  |
| side      | under                             | 10     | 7                  | —                  |
| lines     | match                             | 38     | 30                 | —                  |
| lines     | no order                          | 24     | 20                 | —                  |
| lines     | no supplier                       | 7      | 7                  | —                  |
| lines     | over order                        | 8      | 8                  | 5                  |
| lines     | short                             | 9      | 6                  | 5                  |
| duplicate | eight days                        | 7      | 5                  | —                  |
| duplicate | no supplier                       | 7      | 7                  | —                  |
| duplicate | none                              | 50     | 41                 | —                  |
| duplicate | number                            | 8      | 6                  | 5                  |
| duplicate | other supplier                    | 7      | 6                  | —                  |
| duplicate | seven days                        | 7      | 6                  | 5                  |
| bank      | changed                           | 10     | 10                 | 5                  |
| bank      | no supplier                       | 7      | 7                  | —                  |
| bank      | not printed                       | 24     | 18                 | —                  |
| bank      | same                              | 45     | 36                 | —                  |
| decision  | auto-accepted                     | 13     | 12                 | —                  |
| decision  | needs review                      | 46     | 35                 | —                  |
| decision  | on hold                           | 27     | 24                 | —                  |

| Decision, test papers                   | Auto-accepted | Needs review | On hold |
| --------------------------------------- | ------------- | ------------ | ------- |
| English and long invoices, HI-1 to HI-3 | 10            | 35           | 10      |
| Layout one, HI-4 to HI-6                | 0             | 9            | 10      |
| Layout two                              | 3             | 2            | 7       |

- **A right acceptance stands on 13 papers**: 10 English papers wholly clean (an open order, the exact amount, everything received, no earlier invoice, the right account; a test holds ten), none sealed, and 3 of layout two, 2 unsealed. On layout one it stands on none. With no silent error at all, the Wilson 95% upper bound of the reconciliation's silent-error rate is 22.8% on 13 papers, 27.8% on the English 10 and 56.1% on layout two's 3; on layout one there is no denominator. Entry 15's document-level rate (plan, section 4) stands on these papers and says so.
- **What gave.** A hundred papers carry all of this only by giving up three things: ten papers for each outcome, which the plan no longer asks since ten of each let an engine without its main rule pass (the table gives each outcome's n, with and without the sealed); the auto-accepted papers of layout one, nineteen before, now none, since every one of its papers carries a duplicate, an unnamed order or a line short or over; and the `within` papers on an order small enough for 1% to bind, which no broken engine needs.
- **Ten papers are not ten suppliers.** The supplier and bank outcomes belong to a supplier's record: the 10 papers of `changed` are Lowmoor's, `name` is Quillfield's, `none` is Mặc Tùng's. Name match, bank change, layout and language still go together in these cases: no English supplier is off file, and no Vietnamese paper prints an account.
- **No case of an unreadable bank account.** The rule holds a paper whose bank account cannot be read, but no value here is known to be unreadable (`docs/damage.md`). It waits for the surely unreadable values of entry 10b.
- **Doubtful inputs.** `docs/golden/readability.json` lists, for each test case, the rule inputs its damage made doubtful (supplier, tax number, account, number, date, total, order number, a line's quantity). Entry 16 reports apart the papers whose decision hangs on one, with their count.
- **No order matters.** Each paper is decided against the records alone, never against another test paper, and the test decider finds every outcome that way. An order left beyond the tolerance (`no order named`) stands on a paper whose total is more than 2% from every other paper of its supplier, so that 1% alone finds that order and no other.

## What tells the case apart from the case

For each group a figure will compare, a reader that never reads a field's value was asked to tell the groups apart: five nearest neighbours, left out one at a time, on the kind of paper, its language, its supplier, the number of pages and lines, the number of digits of the total, the height of the total on its page and the size of its files, scored as balanced accuracy against 200 shufflings of the labels (`docs/golden/trivial.json`, made by `npm run golden`). "Dealt in name order" deals the same cases over the papers in the order of their names, with the damage drawn at random; "now" is the shuffled deal and the damage plan. A group stands on the papers whose rule is judged (`no supplier` and `not printed` left out).

| Group                                      | Papers | Chance | Dealt in name order | p     | Now   | p     | Best single feature |
| ------------------------------------------ | ------ | ------ | ------------------- | ----- | ----- | ----- | ------------------- |
| Supplier outcome                           | 86     | 0.2    | 0.902               | 0.005 | 0.902 | 0.005 | supplier 1.0        |
| Purchase-order outcome                     | 79     | 0.111  | 0.179               | 0.045 | 0.292 | 0.005 | supplier 0.239      |
| Amount outcome                             | 79     | 0.167  | 0.268               | 0.005 | 0.249 | 0.03  | total digits 0.316  |
| Side of the amount                         | 79     | 0.333  | 0.299               | 0.896 | 0.31  | 0.741 | file bytes 0.389    |
| Line-items outcome                         | 79     | 0.25   | 0.273               | 0.194 | 0.289 | 0.144 | paper 0.335         |
| Duplicate outcome                          | 79     | 0.2    | 0.32                | 0.005 | 0.267 | 0.06  | language 0.27       |
| Bank outcome                               | 55     | 0.5    | 0.75                | 0.005 | 0.75  | 0.005 | supplier 1.0        |
| Decision                                   | 86     | 0.333  | 0.555               | 0.005 | 0.572 | 0.005 | supplier 0.656      |
| Damage level, test                         | 100    | 0.333  | 0.309               | 0.632 | 0.269 | 0.826 | lines 0.442         |
| Damage kind, test                          | 100    | 0.111  | 0.105               | 0.408 | 0.01  | 1.0   | total height 0.111  |
| Language, test, without paper and supplier | 100    | 0.5    | 1.0                 | 0.005 | 1.0   | 0.005 | total digits 0.871  |
| Test against calibration, shared papers    | 232    | 0.5    | 0.566               | 0.04  | 0.566 | 0.04  | total digits 0.547  |

- **The decision is told by the paper**, at 0.572 against a chance of 0.333, and by the supplier alone at 0.656: Lowmoor's papers are always on hold for the changed account, Mặc Tùng's always for the supplier off file, and no paper of layout one is accepted. A decision figure is read beside the table of decisions by layout (above).
- **The supplier and bank outcomes are told by the supplier**, since they belong to its record. That cannot be drawn away with three English test suppliers; it is said beside every figure on them.
- **The order, amount and duplicate outcomes are told a little** (0.292, 0.249 and 0.267 against 0.111, 0.167 and 0.2): the eight small invoices carry the `one per cent` papers and fewer digits, the unnamed orders and the near orders stand on the papers that print no number, and the duplicates on layout one. Entry 16 prints these outcomes by language and layout.
- **The language is told perfectly without the paper or the supplier**: the total of a Vietnamese paper has more digits. Any figure that compares languages compares layouts, currencies and lengths of amount with them.
- **Test against calibration** is told at 0.566, p 0.04, more than before, since the eight small invoices entered the test split. The mix is the test split's, and what remains comes from the suppliers' letterheads and amounts, since the splits are drawn by party (above). The first draw of calibration's mix (0.596, p 0.01) is in no committed file: "dealt in name order" deals the cases and the damage again, not calibration's first mix.
- **The damaged images tell their own kind of damage** (above). That is the damage itself, not a difference between groups, but entry 15's blur score and every feature of the image carry it.
- **What the first draw really did.** An earlier version of this page said the first draw's duplicates fell mostly on Vietnamese papers. They did not: in both draws of `d1b6361` no duplicate fell on a Vietnamese paper, since the dealing counted `not printed` as an outcome already taken; the 0.485 it reported came from the order of the English papers' names. The duplicates now stand on English and Vietnamese papers alike.

**One rule's outcome against another's.** Each cell is the same reader told one rule's outcome from another's alone (balanced accuracy, chance in brackets, `*` at p 0.05 or below), on the papers where both rules are judged:

| Known, then told | supplier       | po             | amount         | side           | lines         | duplicate    | bank        | decision       |
| ---------------- | -------------- | -------------- | -------------- | -------------- | ------------- | ------------ | ----------- | -------------- |
| supplier         | —              | 0.15 (0.111)   | 0.182 (0.167)  | 0.373 (0.333)  | 0.27 (0.25)   | 0.262* (0.2) | 1.0* (0.5)  | 0.507* (0.333) |
| po               | 0.532* (0.25)  | —              | 0.333* (0.167) | 0.333 (0.333)  | 0.498* (0.25) | 0.233 (0.2)  | 0.5 (0.5)   | 0.615* (0.333) |
| amount           | 0.348* (0.25)  | 0.212* (0.111) | —              | 0.364 (0.333)  | 0.5* (0.25)   | 0.271* (0.2) | 0.467 (0.5) | 0.373 (0.333)  |
| side             | 0.334* (0.25)  | 0.104 (0.111)  | 0.222* (0.167) | —              | 0.25 (0.25)   | 0.176 (0.2)  | 0.433 (0.5) | 0.324 (0.333)  |
| lines            | 0.209 (0.25)   | 0.211* (0.111) | 0.333* (0.167) | 0.333 (0.333)  | —             | 0.2 (0.2)    | 0.478 (0.5) | 0.473* (0.333) |
| duplicate        | 0.297 (0.25)   | 0.163* (0.111) | 0.165 (0.167)  | 0.333 (0.333)  | 0.237 (0.25)  | —            | 0.65* (0.5) | 0.528* (0.333) |
| bank             | 0.667* (0.333) | 0.129 (0.143)  | 0.151 (0.167)  | 0.362* (0.333) | 0.25 (0.25)   | 0.185 (0.2)  | —           | 0.667* (0.333) |
| decision         | 0.333* (0.2)   | 0.126 (0.111)  | 0.183 (0.167)  | 0.35 (0.333)   | 0.25 (0.25)   | 0.255* (0.2) | 1.0* (0.5)  | —              |

- Some ties are the rules themselves: an order not found leaves the amount and lines `no order`, a changed account is always on hold, and the account belongs to the supplier.
- The rest are the dealing's: the near misses `eight days` and `other supplier` stand on review papers, and the duplicates on layout one's papers, so the duplicate outcome tells the order outcome a little (0.163 against 0.111). No outcome that changes a decision is welded to another, as `missing` was to `number` in `d1b6361`: each is the only reason on at least two papers, and an engine without any one rule loses at least five decisions (above).

## What the visitor sentence rests on

The sentence counts 230 test documents: 50 CORD receipts, 20 of Kane's receipts, 30 FATURA invoices, 100 generated and damaged papers, and 30 printed and photographed. Today 180 of them exist; the 50 of Kane's are empty places, filled by entries 23 and 24 or dropped with their clauses. No field of a real invoice's header is scored anywhere; the real evidence is CORD's totals and rows, Kane's receipts if he gives them, and papers we generated, and FATURA papers, printed and photographed.

**The intervals the plan promised, against what was drawn** (Wilson 95%, at the plan's figure of 0.90, 0.85 for rows):

| Figure                                                   | Plan                            | Drawn                                                                                    | Interval                                                              | Without the sealed                |
| -------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------- |
| CORD, totals right per receipt                           | 50 receipts, ±8.5 pp            | 46 receipts carry a total                                                                | 78.0–95.8% (±8.9 pp)                                                  | 39 receipts: 76.7–96.1% (±9.7 pp) |
| CORD, total, subtotal, tax and service                   | 150–200 fields, ±4.8 to ±4.2 pp | 105 fields: total 46, subtotal 32, tax 20, service 7                                     | 82.8–94.4% (±5.8 pp); alone: subtotal ±10.7, tax ±13.7, service ±22.8 | 90 fields: ±6.3 pp                |
| CORD, line-item rows                                     | about 220 rows, ±4.7 pp         | 124 amounts, 125 descriptions, 104 quantities, 26 unit prices                            | amounts 77.7–90.2% (±6.3 pp)                                          | 103 amounts: 76.9–90.6% (±6.9 pp) |
| FATURA, fields                                           | 300 fields, ±3.4 pp             | 204 header fields over 30 invoices, at most 30 of any one field                          | 85.1–93.4% (±4.1 pp)                                                  | 176 fields: 84.7–93.6% (±4.5 pp)  |
| Reconciliation, silent errors among auto-accepted papers | not given                       | 13 papers accepted when everything is read right: English 10, layout two 3, layout one 0 | with no error, 0–22.8%                                                | 12 papers: 0–24.2%                |

So every CORD and FATURA field can be scored as the plan said; the intervals are wider than it promised, and a figure on a single field of FATURA, or on CORD's service, tax or unit price, carries ±10 points or more. Entry 11 prints each with its own interval.

## What later entries must know

- **Entry 11, metrics.** Score a field only with its interval, on the test papers without the sealed thirty (the table's own column), and say beside each field of the generated test split how many plainly readable values and how many distinct values stand behind it (above); the Wilson half-width counts the repeats of one party as independent, so it is a lower bound: resample by supplier and buyer for party fields and by document for rows, and print no line-item figure for one kind of damage alone. Leave every doubtful value out, with its count. A figure on a supplier or bank outcome stands on one to three suppliers. The 29 receipts of CORD's official dev split (our calibration) marked `fit: false` stay out of any fit.
- **Entry 12, baselines and the test-look log.** Every look at a test document, and at a calibration document before the calibrator is frozen, is a line of `docs/evals/test-looks.md`; the sealed thirty are opened only by their command.
- **Entry 13, extractor A.** Run on the sets as listed; a document's identifier and split come from `sets.json`, never from a folder name. Leave the sealed thirty out (`sealed.unsealed`).
- **Entry 15, calibration.** Fit only on calibration documents with `fit` not false; calibration's mix of papers is the test split's, without layout two and the HI papers, which stand in the test split alone.
- **Entry 16, reconciliation.** Build and tune on the dev cases (`db/seed-dev.sql`, `cases-dev.json`), the name threshold and the frozen target for false holds included, and read the test cases once. Decide each paper against its records alone, never against other papers; score `reasons` as well as `decision`; report apart the papers whose decision hangs on a doubtful input (`readability.json`); before entry 27 score the 71 unsealed test papers and print each case's n and the engines table's column without the sealed; and score no unreadable bank account until entry 10b gives one.
- **Entry 21, QA round one.** Make the list again with `npm run golden` and with the workflow on both platforms; open nothing sealed.
- **Entry 27, the final comparison.** The sealed thirty are opened once, by their command, after everything else is frozen; the figure on them stands beside the figure on the other 200, not merged into it.

## The attacks

| Attack                                                                       | What happens                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A supplier renamed by one letter in another split                            | the split test finds the two names within one letter; a test holds it                                                                                                                                                                                  |
| Two seeds that give one paper                                                | refused at the draw; it happened once, with the base of HI-5, and the check that no content repeats found it                                                                                                                                           |
| A template that looks like another under heavy damage                        | the generated splits are drawn by party, and the three English letterhead layouts stand in every split, so a reader that learns a layout in dev meets it in test, damaged or not; only layout two is held out. FATURA's templates are not damaged here |
| A damaged paper whose truth calls half its values doubtful in the test split | listed by the runner (above); entry 11 counts such a paper's doubtful values out like any others and reports how many papers it holds                                                                                                                  |
| A purchase order that fits two invoices                                      | a test refuses two papers of one supplier with one order number, and the decider finds each paper's order alone                                                                                                                                        |
| A broken reconciliation engine that looks right                              | of the 28 named engines, 26 fail at least five of the 86 test papers on decision or reasons, and 22 of the 71 without the sealed; `1% lost, VND` is untried and `1% of the invoice` fails two. An engine not on the list is not shown to fail          |
| The readability counted once and never again                                 | the workflow's job `merge` merges the runners' shards and fails when `readability.json` differs                                                                                                                                                        |
| A case whose right decision depends on the order the invoices come in        | none: each paper is decided against the records alone, and a test holds that no two test papers meet the duplicate rule between them                                                                                                                   |
| A document moved by hand from test to dev                                    | the split test works out each paper's split again from its parties; an empty place or the spike's mark moved by hand fails the count tests                                                                                                             |
| The generator changed by one constant after the freeze                       | the hash of every drawing, and the rendered hashes of a paper of each kind, come out different                                                                                                                                                         |
| The list made on x86 and on Arm                                              | the workflow makes it on both and compares every byte with what is committed                                                                                                                                                                           |

## Limits

- The generated papers are drawn by party, not by layout: the three English letterheads and layout one stand in every split, so a figure on the generated test split is not a figure on unseen layouts, except layout two's (entry 11 prints layout two apart).
- The trivial reader is one reader of a few features; a cleverer one could tell more. It found the confounds above, and its figures are measured, not proved absent.
- The CORD and FATURA documents of the sealed thirty are hashed over their labels only.
- Kane's printed papers and receipts are empty places; the counts and intervals above stand without them.
- `open-sealed` writes its line before it prints and stops when the line cannot be written; no test holds that order or the refusal, and a reason with `|` or a line break breaks the table's row. A look is logged only once its line is committed (entry 12).
- The test that nothing else reads the sealed list searches the source for the file's name; another module calling `sealed.hashes()` would pass it (entry 12).
