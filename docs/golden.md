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
| FATURA, synthetic invoices on real layouts | 30              | 50          | 100     | spread over the templates of each split of `docs/data/fatura-templates.json`: 3 of each of 10 test templates, 5 of each of 10 calibration templates, 3 or 4 of each of 30 dev templates       |
| Generated, damaged                         | 100             | 150         | 100     | the first seeds whose parties all stand in the split (`docs/generator.md`, "Splits"), paper by paper                                                                                          |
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
- **Calibration's mix of papers follows the test split's.** The first draw gave calibration 55 invoices, 15 long, 40 of layout one, 25 receipts and 15 orders; a trivial reader then told test from calibration on the papers they share at 0.596, chance 0.5, p 0.01 (below). The calibration split now holds 65, 18, 46, 14 and 7, the test split's shares with layout two and the HI papers counted as their bases, and the same reader gives 0.561, p 0.095.
- **CORD.** The official splits are kept: test → test, dev → calibration, train → dev. The 20 receipts entry 2 scored stand in the dev split; by their four amounts they match 29 labels, since several receipts print only a total, so all 29 carry `look: spike-1` and `fit: false`: they are kept out of what fits the calibrator, and the look is the first line of `docs/evals/test-looks.md`.
- **FATURA.** The template split of entry 8, three or five documents of each template, so no template stands on two sides.

## The splits hold

`batch/tests/test_golden.py` fails when they do not:

- every document stands once, and every generated paper in the split of all its parties, worked out again from its seed;
- no supplier, buyer or shop stands on two sides, by tax number, by bank account, or by a name within one letter of another (accents and case aside), so a supplier renamed by one letter in another split is caught;
- layout two and HI-1 to HI-6 stand in the test split only; each FATURA document in its template's split; each CORD document in its official split;
- no two seeds give one paper, and no HI base stands as a paper of its own;
- every drawing comes out again from its seed, and one paper of each kind in each split renders to its committed hashes, so a constant of the generator changed after the freeze shows;
- the damage plan comes out again;
- the sealed list comes out again, and nothing but its own command reads it.

`.github/workflows/golden.yml` makes the whole list again on an x86 and an Arm runner, after fetching and importing CORD and FATURA as entry 8 does, and fails on any byte that differs from what is committed.

## The sealed thirty

`docs/golden/sealed.json` lists 30 test documents by hash only: 8 of CORD, 5 of FATURA and 17 generated, drawn with the seed `golden-2026-12-29/sealed`. Each hash is the SHA-256 of the document's whole entry in `sets.json`, so it covers the label's hash, or the truth's and every page image's hash with the damage drawn; the hash of all thirty is `e716452b3fd8a6132dd90923912b1fa9c48b01c6aeffcada2c877b328be96e98`. `npm run golden -- open-sealed --reason "<why>"` prints the thirty and writes a line into `docs/evals/test-looks.md`; a test holds that no other source file names the list.

**What "sealed" can mean here, and what it cannot.** The repository is public and anybody can run the generator and hash every test document, so the thirty are hidden from nobody who tries. Sealing means three things only: they were chosen, and their hashes committed, before any reader was scored; any change to one of them changes the committed hash; and our own code does not read them except through the command that logs the look. It does not keep a model's makers from training on them, and it does not keep a person from looking. The CORD and FATURA thirteen are hashed over their labels, not their images, which no entry has fetched yet.

## Damage, spread by a plan

Every generated test and calibration paper takes one kind at one level, chosen in turn so that each paper kind, each language and each level takes each kind as evenly as it can: the paper's least-used kind first, then the language's, then the level's for that paper, then the kind's and the level's overall. In the test split each of the nine kinds falls on six or seven of the seven kinds of paper and on both languages, and the levels stand at 33, 34 and 33; in calibration at 50, 50 and 50. A test holds that no kind falls on one paper only, that every kind falls on both languages, and that the levels differ by one at most.

## What can be scored: plainly readable and doubtful values

Every generated test and calibration paper was damaged by its plan on GitHub's runners (`.github/workflows/golden.yml`, the job `readability` in eight shards, run 52356543043 on `d44958a`), and each value of its record counted as plainly readable or doubtful by the rule of `docs/damage.md`; `npm run golden -- merge` wrote `docs/golden/readability.json` from the shards, with each paper's values and the hash and size of each damaged page. Each cell is plainly readable / doubtful; the interval is the Wilson 95% half-width at the plan's figure (0.90, 0.85 for rows) on the plainly readable values of the whole test split.

| Field                   | Test, all levels | ± pp  | Light    | Medium   | Heavy    | Calibration |
| ----------------------- | ---------------- | ----- | -------- | -------- | -------- | ----------- |
| `amountDue`             | 52 / 3           | ±8.3  | 18 / 0   | 18 / 0   | 16 / 3   | 80 / 3      |
| `bankAccount`           | 51 / 4           | ±8.4  | 18 / 0   | 18 / 0   | 15 / 4   | 78 / 5      |
| `buyerAddress`          | 76 / 15          | ±6.9  | 26 / 4   | 27 / 4   | 23 / 7   | 114 / 22    |
| `buyerName`             | 84 / 7           | ±6.5  | 28 / 2   | 28 / 3   | 28 / 2   | 123 / 13    |
| `buyerTaxId`            | 53 / 3           | ±8.3  | 18 / 0   | 18 / 0   | 17 / 3   | 79 / 6      |
| `currency`              | 78 / 1           | ±6.8  | 26 / 0   | 27 / 0   | 25 / 1   | 134 / 2     |
| `discount`              | 19 / 1           | ±14.0 | 9 / 0    | 6 / 0    | 4 / 1    | 29 / 0      |
| `dueDate`               | 52 / 3           | ±8.3  | 18 / 0   | 18 / 0   | 16 / 3   | 79 / 4      |
| `issueDate`             | 87 / 13          | ±6.4  | 30 / 3   | 30 / 4   | 27 / 6   | 131 / 19    |
| `lineItems.amount`      | 878 / 72         | ±2.4  | 328 / 0  | 285 / 4  | 265 / 68 | 1256 / 68   |
| `lineItems.description` | 817 / 133        | ±2.4  | 316 / 12 | 264 / 25 | 237 / 96 | 1163 / 161  |
| `lineItems.quantity`    | 878 / 16         | ±2.4  | 297 / 0  | 276 / 1  | 305 / 15 | 1246 / 8    |
| `lineItems.taxRate`     | 290 / 38         | ±4.1  | 146 / 0  | 66 / 0   | 78 / 38  | 339 / 42    |
| `lineItems.unitPrice`   | 828 / 66         | ±2.4  | 297 / 0  | 273 / 4  | 258 / 62 | 1193 / 61   |
| `number`                | 92 / 3           | ±6.2  | 31 / 0   | 32 / 0   | 29 / 3   | 138 / 5     |
| `periodEnd`             | 12 / 0           | ±17.7 | 4 / 0    | 4 / 0    | 4 / 0    | 17 / 1      |
| `periodStart`           | 12 / 0           | ±17.7 | 4 / 0    | 4 / 0    | 4 / 0    | 17 / 1      |
| `poNumber`              | 48 / 3           | ±8.7  | 17 / 0   | 16 / 1   | 15 / 2   | 61 / 6      |
| `series`                | 30 / 1           | ±11.1 | 10 / 0   | 11 / 0   | 9 / 1    | 40 / 6      |
| `subtotal`              | 86 / 5           | ±6.4  | 30 / 0   | 31 / 0   | 25 / 5   | 126 / 10    |
| `supplierAddress`       | 84 / 16          | ±6.5  | 29 / 4   | 28 / 6   | 27 / 6   | 123 / 27    |
| `supplierName`          | 93 / 7           | ±6.2  | 31 / 2   | 34 / 0   | 28 / 5   | 135 / 15    |
| `supplierTaxId`         | 87 / 8           | ±6.4  | 31 / 0   | 31 / 1   | 25 / 7   | 125 / 18    |
| `tax`                   | 91 / 9           | ±6.3  | 33 / 0   | 32 / 2   | 26 / 7   | 138 / 12    |
| `taxRate`               | 71 / 2           | ±7.1  | 23 / 0   | 26 / 0   | 22 / 2   | 117 / 2     |
| `total`                 | 95 / 5           | ±6.1  | 33 / 0   | 34 / 0   | 28 / 5   | 143 / 7     |

- **Every field can be scored, with its interval.** The line items stand on 817 to 878 plainly readable values (±2.4 points), their tax rate on 290 (±4.1). Each header field stands on 48 to 95 (±6.1 to ±8.7 points), since a paper prints it once; that is the plan's single figure of 1,200 fields at ±1.7 points split field by field, and entry 11 prints each with its own interval.
- **Fewer than a hundred plainly readable values stand behind every header field of the generated test split, and behind every field at one level** (15 to 34 a level, ±10 to ±15 points). The period's dates (12) and the discount (19) are too few to print on their own; `series` (30), the Vietnamese papers' alone, carries ±11. Entry 11 says so beside each such figure, and pools a level's header fields rather than printing them one by one.
- **Seven test papers have more than half their values doubtful**: `generated-000040`, `generated-000075`, `generated-000306`, `generated-000362`, `generated-long-000132`, `generated-receipt-000019`, `generated-vn1-000047`. Entry 11 counts their doubtful values out like any others and says how many papers it holds.
- **From the damaged images alone**, their size and their files' size, the kind of damage is told (balanced accuracy 0.361 against a chance of 0.111, p 0.005), since tilt, camera and fold change the image's size; the level is not (0.37 against 0.333, p 0.229).

## The reconciliation cases

`db/seed.sql` holds the shop's records for the 86 test papers that are supplier invoices (English and long invoices, both Vietnamese layouts, HI-1 to HI-6): suppliers, purchase orders with their lines, receipts of goods and earlier invoices. `docs/golden/cases.json` writes beside each paper the outcome of each rule, the decision a person reaches by the rules of the plan's section 2, the reasons, and the paper's own facts (supplier, tax number, bank account, number, date, total, purchase order, lines). The decision comes from this table, written apart from any code that will decide later:

| Rule                                            | Outcome                                                                                      | Decision                                                      |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Supplier                                        | `tax-id`: its tax number on file, name as printed                                            | match                                                         |
|                                                 | `tax-id-other-name`: its tax number on file under another firm's name                        | match, as the rule takes the tax number first                 |
|                                                 | `name`: no tax number on file, the name as printed                                           | match                                                         |
|                                                 | `one-letter`: no tax number on file, the name one letter away                                | match: the fuzzy threshold of entry 16 must accept one letter |
|                                                 | `none`: nothing on file                                                                      | on hold                                                       |
| Purchase order                                  | `open`                                                                                       | match                                                         |
|                                                 | `missing`: no order of that number, or one of another supplier                               | needs review                                                  |
|                                                 | `closed`                                                                                     | needs review                                                  |
| Amount, against the order's total               | `exact`                                                                                      | match                                                         |
|                                                 | `within`: off by exactly the tolerance, the smaller of 1% of the order and 1.00 (10,000 VND) | match                                                         |
|                                                 | `cap`: off by more than 1.00 and less than 1%                                                | needs review                                                  |
|                                                 | `outside`: off by more than 1% and a little                                                  | needs review                                                  |
| Duplicate, against the earlier invoices on file | `none`                                                                                       | match                                                         |
|                                                 | `number`: same supplier and number                                                           | on hold                                                       |
|                                                 | `seven-days`: same supplier and total, seven days earlier                                    | on hold                                                       |
|                                                 | `eight-days`: the same, eight days earlier                                                   | match                                                         |
| Bank account                                    | `same`                                                                                       | match                                                         |
|                                                 | `one-digit`: the account on file differs by one digit                                        | on hold                                                       |
| Line items                                      | `match`: received as invoiced                                                                | match                                                         |
|                                                 | `short`: one line received one short                                                         | needs review                                                  |

A paper goes on hold when any rule says so, else to review when any says so, else it is auto-accepted. The rule's tolerance of "10,000 VND / 1.00 USD" is read as 1.00 of the currency for pounds, dollars and euros; no Vietnamese paper prints an order number or a bank account, so their order is found by supplier and total, and the order, amount, lines and bank rules are written `not printed` for them.

| Rule           | Outcomes, with test papers                                       |
| -------------- | ---------------------------------------------------------------- |
| Supplier       | tax-id 18, tax-id-other-name 21, name 16, one-letter 19, none 12 |
| Purchase order | open 35, missing 10, closed 10                                   |
| Amount         | exact 25, within 10, cap 10, outside 10                          |
| Line items     | match 45, short 10                                               |
| Duplicate      | none 56, number 10, seven-days 10, eight-days 10                 |
| Bank account   | same 39, one-digit 16                                            |
| **Decision**   | auto-accepted 23, needs review 19, on hold 44                    |

- **Ten papers are not ten suppliers.** The supplier and bank outcomes belong to a supplier's record, so all of one supplier's papers share them: the 16 of `one-digit` are one supplier's, and each supplier outcome has one, two or three suppliers behind it. A figure on these outcomes measures the reading of a supplier's fields over its papers, with the record behind it tried once or three times.
- **No case of an unreadable bank account.** The rule holds a paper whose bank account cannot be read, but no value here is known to be unreadable (`docs/damage.md`); building the case from damage would score a doubt as a fact. It waits for the surely unreadable values of entry 10b.
- **No order matters.** Each paper is decided against `seed.sql` alone, never against another test paper: a test holds that no two test papers of one supplier share a number, a total within seven days or an order number, and that every order fits one paper at most.
- **The records make each case.** A test reads `seed.sql` into SQLite and finds every outcome again from the records and the paper's facts.

## What tells the case apart from the case

For each group a figure will compare, a reader that never reads a field's value was asked to tell the groups apart: five nearest neighbours, left out one at a time, on the kind of paper, its language, its supplier, the number of pages and lines, the number of digits of the total, the height of the total on its page and the size of its files, scored as balanced accuracy against 200 shufflings of the labels (`docs/golden/trivial.json`, made by `npm run golden`).

| Group                                      | Papers | Chance | First draw | p     | Now   | p     |
| ------------------------------------------ | ------ | ------ | ---------- | ----- | ----- | ----- |
| Purchase-order outcome                     | 55     | 0.333  | 0.381      | 0.174 | 0.305 | 0.498 |
| Amount outcome                             | 55     | 0.25   | 0.21       | 0.642 | 0.16  | 0.876 |
| Line-items outcome                         | 55     | 0.5    | 0.456      | 0.945 | 0.5   | 0.438 |
| Duplicate outcome                          | 86     | 0.25   | 0.485      | 0.005 | 0.288 | 0.144 |
| Supplier outcome                           | 86     | 0.2    | 0.918      | 0.005 | 0.918 | 0.005 |
| Bank outcome                               | 55     | 0.5    | 0.844      | 0.005 | 0.844 | 0.005 |
| Damage level, test                         | 100    | 0.333  | 0.309      | 0.612 | 0.37  | 0.269 |
| Damage kind, test                          | 100    | 0.111  | 0.079      | 0.652 | 0.051 | 0.91  |
| Language, test, without paper and supplier | 100    | 0.5    | 1.0        | 0.005 | 1.0   | 0.005 |
| Test against calibration, shared papers    | 232    | 0.5    | 0.596      | 0.01  | 0.561 | 0.095 |

- The first draw dealt the cases in the order of the papers' names and the damage at random; the duplicates then fell mostly on Vietnamese papers, and the reader told them at 0.485. They are now dealt over a shuffled order, and no case group is told better than chance would allow at p 0.05, except the two below.
- **The supplier and bank outcomes are told by the supplier**, since they belong to its record: the best single feature, the supplier, tells them perfectly. That cannot be drawn away with three English test suppliers; it is said beside every figure on them.
- **The language is told perfectly without the paper or the supplier**: the total of a Vietnamese paper has more digits. Any figure that compares languages compares layouts, currencies and lengths of amount with them.
- **Test against calibration** fell from 0.596 to 0.561 when calibration's mix of papers was made the test split's (above); what remains is the suppliers' letterheads, since the splits are drawn by party.
- **The damaged images tell their own kind of damage**: from the size of a damaged file and of its image alone the kind is told, the level not (above). That is the damage itself, not a difference between groups, but entry 15's blur score and every feature of the image carry it.

## What the visitor sentence rests on

The sentence counts 230 test documents: 50 CORD receipts, 20 of Kane's receipts, 30 FATURA invoices, 100 generated and damaged papers, and 30 printed and photographed. Today 180 of them exist; the 50 of Kane's are empty places, filled by entries 23 and 24 or dropped with their clauses. No field of a real invoice's header is scored anywhere; the real evidence is CORD's totals and rows, Kane's receipts if he gives them, and papers we generated, and FATURA papers, printed and photographed.

**The intervals the plan promised, against what was drawn** (Wilson 95%, at the plan's figure of 0.90, 0.85 for rows):

| Figure                                 | Plan                            | Drawn                                                           | Interval                                                              |
| -------------------------------------- | ------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------- |
| CORD, totals right per receipt         | 50 receipts, ±8.5 pp            | 46 receipts carry a total                                       | 78.0–95.8% (±8.9 pp)                                                  |
| CORD, total, subtotal, tax and service | 150–200 fields, ±4.8 to ±4.2 pp | 105 fields: total 46, subtotal 32, tax 20, service 7            | 82.8–94.4% (±5.8 pp); alone: subtotal ±10.7, tax ±13.7, service ±22.8 |
| CORD, line-item rows                   | about 220 rows, ±4.7 pp         | 124 amounts, 125 descriptions, 104 quantities, 26 unit prices   | amounts 77.7–90.2% (±6.3 pp)                                          |
| FATURA, fields                         | 300 fields, ±3.4 pp             | 204 header fields over 30 invoices, at most 30 of any one field | 85.1–93.4% (±4.1 pp)                                                  |

So every CORD and FATURA field can be scored as the plan said; the intervals are wider than it promised, and a figure on a single field of FATURA, or on CORD's service, tax or unit price, carries ±10 points or more. Entry 11 prints each with its own interval.

## What later entries must know

- **Entry 11, metrics.** Score a field only with its interval, and say beside each field of the generated test split how many plainly readable values stand behind it (above); leave every doubtful value out, with its count. A figure on a supplier or bank outcome stands on one to three suppliers. The 29 CORD dev receipts marked `fit: false` stay out of any fit.
- **Entry 12, baselines and the test-look log.** Every look at a test document, and at a calibration document before the calibrator is frozen, is a line of `docs/evals/test-looks.md`; the sealed thirty are opened only by their command.
- **Entry 13, extractor A.** Run on the sets as listed; a document's identifier and split come from `sets.json`, never from a folder name. Leave the sealed thirty out (`sealed.unsealed`).
- **Entry 15, calibration.** Fit only on calibration documents with `fit` not false; calibration's mix of papers is the test split's, without layout two and the HI papers, which stand in the test split alone.
- **Entry 16, reconciliation.** Decide each test paper against `db/seed.sql` alone, never against other test papers; compare with `decision` in `cases.json`; accept a name one letter away; and score no unreadable bank account until entry 10b gives one.
- **Entry 21, QA round one.** Make the list again with `npm run golden` and with the workflow on both platforms; open nothing sealed.
- **Entry 27, the final comparison.** The sealed thirty are opened once, by their command, after everything else is frozen; the figure on them stands beside the figure on the other 200, not merged into it.

## The attacks

| Attack                                                                       | What happens                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A supplier renamed by one letter in another split                            | the split test finds the two names within one letter; a test holds it                                                                                                                                                                                  |
| Two seeds that give one paper                                                | refused at the draw; it happened once, with the base of HI-5, and the check that no content repeats found it                                                                                                                                           |
| A template that looks like another under heavy damage                        | the generated splits are drawn by party, and the three English letterhead layouts stand in every split, so a reader that learns a layout in dev meets it in test, damaged or not; only layout two is held out. FATURA's templates are not damaged here |
| A damaged paper whose truth calls half its values doubtful in the test split | listed by the runner (above); entry 11 counts such a paper's doubtful values out like any others and reports how many papers it holds                                                                                                                  |
| A purchase order that fits two invoices                                      | a test refuses it                                                                                                                                                                                                                                      |
| A case whose right decision depends on the order the invoices come in        | none: each paper is decided against the records alone, and a test holds that no two test papers meet the duplicate rule between them                                                                                                                   |
| A document moved by hand from test to dev                                    | the split test works out each paper's split again from its parties                                                                                                                                                                                     |
| The generator changed by one constant after the freeze                       | the hash of every drawing, and the rendered hashes of a paper of each kind, come out different                                                                                                                                                         |
| The list made on x86 and on Arm                                              | the workflow makes it on both and compares every byte with what is committed                                                                                                                                                                           |

## Limits

- The generated papers are drawn by party, not by layout: the three English letterheads and layout one stand in every split, so a figure on the generated test split is not a figure on unseen layouts, except layout two's (entry 11 prints layout two apart).
- The trivial reader is one reader of a few features; a cleverer one could tell more. It found the confounds above, and its figures are measured, not proved absent.
- The CORD and FATURA documents of the sealed thirty are hashed over their labels only.
- Kane's printed papers and receipts are empty places; the counts and intervals above stand without them.
