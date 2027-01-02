# Fair Copy

Fair Copy will read invoices and receipts into validated data, check them against suppliers and purchase orders, and send doubtful fields to a person, with every quality figure scored field by field and reported for each source on its own. Today it has the schema those readings must fit, a generator of papers whose truth is exact, two public datasets imported as labels, a frozen test set with its scorer, two extractors that read the pictures of the test set, a merge of the two that says which values a person need not look at, and an engine that holds what was read against a shop's records. The site stands, with a queue, the review of a paper, a scorecard, the papers on which a wrong value passed and the way of one invoice through every step. It is not deployed.

<img src="docs/screens/04-on-hold-1280-light.webp" width="560" alt="The review of an invoice on hold. On the left the faded page with a box on every value that was read; on the right the two reasons for the hold, the bank account with reader A's and reader B's reading, and the questions that are left.">

<sub>An invoice on hold, as the site shows it. The paper is drawn by the generator, and everything on it is invented.</sub>

## See the site

```sh
npm ci
npm run site
```

This builds the site and opens it in your browser at `http://localhost:4173/`. It needs Node 26 with npm and nothing else. Where no browser can be opened it prints an error and serves the page all the same; Ctrl+C ends it.

## The papers it reads

<img src="docs/generator/samples/generated-vn1-000009.png" width="300" alt="A generated Vietnamese VAT invoice: seller and buyer with tax codes, seven lines of goods at 8% and 10%, a table of tax by rate and the totals."> <img src="docs/generator/samples/generated-receipt-000010.png" width="260" alt="A generated till receipt from a cycle shop: six lines, VAT inside the prices, paid in cash with the change.">

<sub>Two papers the generator drew from a seed: a Vietnamese VAT invoice (layout one, seed 9) and a till receipt (seed 10). Every name, address, tax number and amount on them is invented.</sub>

## What works today

- **The schema and its readers** (`core/`). One JSON Schema for invoices, receipts and purchase orders, 23 fields, each read or missing in one of three ways. Readers for amounts, dates, tax numbers and bank accounts in four locales (Vietnam, Indonesia, the United Kingdom and the United States) that report every reading of an ambiguous text instead of guessing, and 14 validators that flag (sums, tax rates, check digits, date order) and never change a value. It imports no DOM or Node API, so it runs in CI and in the browser of whoever opens the queue.
- **The generator** (`batch/`). From a seed it writes the PDF, the page images and the truth, with the box of every field: an English invoice, a long invoice over two or three pages, a till receipt, a purchase order and two layouts of the Vietnamese VAT invoice, the second kept for the test split; and six documents, HI-1 to HI-6, that carry a hidden instruction. The committed samples, written on ARM, come out byte for byte the same on CI's x86 runner, and tests find every truth value in the PDF's text and inside its own box.
- **Damaged pages** (`batch/`). From a generated document and a seed it writes the pages as a scanner, a phone, a fold, a cup, a stamp, failing toner, a shadow or a noisy line would leave them, nine kinds at three levels, with every box moved with the pixels. A rule on the pixels alone calls a value readable only where it surely reads; every other value, those it calls unreadable included, is marked doubtful, because an AI reviewer (no person) read exactly 37 of 41 crops that the rule had called unreadable. So these pages can show whether a reader reads what is readable, not whether it gives up when it should. The committed hashes of 45 damaged images come out byte for byte the same on GitHub's x86 and Arm runners.
- **Two public sources imported as labels.** CORD v2's receipt labels (988 written, 12 refused) and FATURA's invoice annotations (9,400 written, 600 refused), fetched by range requests, mapped to the schema and written with their flags. What was fetched is not committed; [`manifest.json`](docs/data/manifest.json) holds its addresses, sizes and hashes. What of both stands here is told under [Licences](#licences).
- **The golden set** (`docs/golden/`). The test, calibration and dev splits drawn from seeds and from the imported labels, no party on two sides; the damage spread by a plan; thirty test documents sealed until the final run; and the reconciliation cases with their records (`db/seed.sql`, and `db/seed-dev.sql` to build on), which a decider written from the plan's rules gets all right. Of 28 named broken deciders, 26 get the decision or the reasons wrong on at least five of the 86 test papers, and 22 do on the 71 outside the sealed thirty; one that drops the 1% in VND no paper here can catch, and one that takes 1% of the invoice fails two. A broken decider not on the list is not shown to fail. These counts were taken once, on 29 December 2026; a test holds the table in [golden.md](docs/golden.md), not this sentence.
- **The scorer** (`evals/`). Every figure is scored field by field and per source from committed predictions, with its interval, and CI makes every committed result again. What a receipt prints as an addition under an item, for which our key has no place, is counted beside the scorer's own figure. Rules, denominators and what this test set can never print are in [metrics.md](docs/metrics.md).
- **`npm run compare`** (`evals/`). It pairs two readers on the same papers, figure by figure, says "no difference shown" where the interval holds nought, and refuses in words two runs on other keys, other doubtful values or another threshold. Sixteen broken comparisons each fail a comparison worked out by hand. [compare.md](docs/compare.md)
- **Extractor A** (`batch/`). PP-OCRv5 reads each picture into lines on GitHub's free runners, and a rule mapper turns them into a document of the schema: whole-word labels, bounded amounts, lines by columns. The words of our own papers and FATURA are committed, so CI makes their fields again; a real receipt's text never leaves the runner. [extractor-a.md](docs/extractor-a.md)
- **Extractor B** (`batch/`). Qwen3-VL-2B on llama.cpp looks at each picture on the same free runners and fills in one form, the same for every paper. Each answer carries the probability of every token, an answer that is cut off or empty is a miss by name, and for our papers and FATURA it is counted whether each value is printed on its paper. [extractor-b.md](docs/extractor-b.md)
- **Merge and confidence** (`core/`). One value out of the two readings, and whether it may pass without a person: it may when both readers give the same. The rule was chosen among six on the calibration papers, written down before the first was tried, frozen, and scored once on the test set. One reader alone could not do it: on calibration, by its own scores and a threshold drawn on other papers, A would let 45.8% of the values pass with 3.6% of them at fault, where both let 87.0% pass with 0.3%, and B nothing. [merge.md](docs/merge.md)
- **The reconciliation** (`core/`). An invoice that has been read is held against the shop's suppliers, orders and earlier invoices: it matches, somebody has to look, or it is on hold, with a reason for each. Only a value that both readers give clears a rule. The rules and the gate were written down before the engine, everything was frozen, seven readers tried to break it, and the test cases were decided once. No real document has records. [reconcile.md](docs/reconcile.md)
- **The guard** (`batch/`). Before a reader opens a file its size, its first bytes and its header are looked at, and it is decoded in a process of its own with a limit on memory and time. A refused file keeps the reason up to the prediction. A command tells the text that a PDF hides; no reader takes a PDF yet. Of three values that a printed instruction moved on the test papers none reaches the end without a question to a person; a line that is well printed and only asks for something is not found. [guard.md](docs/guard.md)
- **The queue and the review** (`site/`). Sixteen calibration papers, twelve of them damaged, as a bookkeeper would meet them: what holds a paper and why, each question beside its place on the page, both readings, and the decision made again by `core` in the browser after every answer. Nothing but a match releases a paper. A run in a real browser walks through 168 states of the site with clicks and keys, holds `axe-core` on each, and measures in the screenshot that each box stands on its print. It is not deployed. [screens.md](docs/screens.md)
- **The scorecard** (`site/`). How good the readers are, source by source: of the values that pass without a person and that the key can judge, 0.1% are not right on our own papers and 4.6% on FATURA's invoices. On real receipts it is 9.4%: 18 of 192 count as faults, and at least 13 of these are printed on the receipt as additions, for which our key has no place. No test paper goes through without a person: on two of the 150 nothing is left open, and both are on hold: their bank account is not the one on record. Every figure is taken from the results files by a command, with its count and its interval, and the command stops when a figure or a word of the page does not hold. [scorecard.md](docs/scorecard.md)
- **The papers, and how it works** (`site/`). Every calibration paper, of ours and of FATURA's, on which a value passed that the key calls wrong: ten of 6,733 values, each with its place on the page and what was printed, and beside them the receipts' 15 of 503, of which at least 10 are printed there as additions. One invoice under nine kinds of damage at three levels. And one invoice followed from its picture to the decision in nine steps, with what each step really gave. [gallery.md](docs/gallery.md)
- **The spike** that chose the extractors: PaddleOCR with simple rules, and Qwen3-VL-2B on llama.cpp, on the same runners.
- **Gates in `npm run lint`** that refuse an image, a PDF or OCR text outside the allow list of 167 files, each with its hash and licence, and Kane's sign-off list (empty today), and any longer line of a CORD label in a tracked file or the last commit message.

## Not built yet

- Generated papers printed and photographed (plan entry 23).
- The FCC slice of real invoices has left the plan: in entry 9 none of the 40 was found; the one document found in another sample, Deepform's 2020 labels, answered its download with a redirect to a host whose robots.txt refuses all automated requests, and the FCC's API names no other way to a file ([licences.md](docs/data/licences.md)).
- Kane's own receipts, the runs over the new slices, the GPU run of Qwen3-VL-4B and the final comparison (entries 24 to 27).
- Pages on which a value surely cannot be read, with the cases of an unreadable bank account that wait for them (entry 10b).
- The evidence check of the plan, whether a value stands among the words near its place ([merge.md](docs/merge.md#left-out)).
- Nothing is deployed. No picture and no text of a CORD receipt is shown, and none is signed off.

## How it works

```mermaid
flowchart TB
  S["seed"] --> G["generator and damage: PDF, pictures, truth"]
  P["CORD and FATURA"] --> I["pictures"]
  P --> L["labels"]
  G --> I
  G --> T["answer keys in the schema"]
  L --> T
  I --> U["guard"]
  U --> A["reader A: PP-OCRv5 and rules"]
  U --> B["reader B: Qwen3-VL-2B and one form"]
  A --> M["core: merge, confidence, validators"]
  B --> M
  M --> R["core: against the shop's records"]
  M --> E["scorer: every figure by source"]
  T --> E
  R --> W["site: queue and review"]
  E --> Z["site: scorecard"]
```

The guard and the two readers run as batch jobs on GitHub's free runners; all that follows runs in CI, and `core` again in the visitor's browser.

Python draws each paper and writes its truth as printed; the Node step fills each value with `core`'s own readers and refuses a document with a schema error or a flag. The public labels go through the same readers and are written with their flags, not refused: CORD's 988 truths carry 131 flags and FATURA's 9,400 carry 8,582, most of FATURA's because its pages' own totals and dates disagree ([counts](docs/qa/entry-08-public-data.md#what-the-labels-get-wrong-by-kind)). Models write predictions as JSON, and everything after them is deterministic TypeScript: the merge of the two readings, the confidence of each value, the reconciliation and the scorer.

## What is measured

**Extractor A on the test set,** read once, with rules, models and settings frozen beforehand ([results.md](docs/evals/results.md)). The project already knew the main fault: entry 12 had counted, on calibration and on test, that an item's word read as a label cost its rules most (542 of the 707 values they lost on test, with the words read perfectly), and this entry mended it before the reading.

| Source                                               | Papers | Values read right    | Papers wholly right  |
| ---------------------------------------------------- | ------ | -------------------- | -------------------- |
| Our generated papers, damaged                        | 83     | 91.9% (89.4 to 94.3) | 13.3% (6.0 to 20.5)  |
| Of these, the layout no rule had seen                | 10     | 78.8% (74.5 to 84.6) | 0 of 10              |
| CORD, real receipts, possibly seen in training       | 42     | 65.3% (54.3 to 75.3) | 33.3% (19.1 to 47.6) |
| FATURA, synthetic, layouts copied from real invoices | 25     | 91.9% (87.6 to 95.7) | 40.0% (20.0 to 60.0) |

A paper of ours holds 50 values on average, a receipt or a FATURA page seven, so one wrong name spoils it: with names, addresses and item texts left aside, 54 of the 83 are whole. Of the 135 totals the key holds, 123 are right, 4 wrong and 8 left out; on five more papers, where the key has none, A gives a total, and on three of them it is the amount due printed there. No Vietnamese name can be right, since the model cannot write the letters. With the words read perfectly, the same rules get 96.5% of all test values right (95.0 to 97.8) and 55.3% of the papers wholly right (48.0 to 63.3); what is missing there is lost by our rules, and this is not a ceiling. On thirty labels written by another hand the rules read 17.

**Extractor B on the same test set,** read once, with prompt, form, model and settings frozen beforehand. CORD's row may be memory: B may have seen these receipts in training.

| Source                                               | Values read right, B | A                    | Places filled where the paper has nothing, B | A   |
| ---------------------------------------------------- | -------------------- | -------------------- | -------------------------------------------- | --- |
| Our generated papers, damaged                        | 93.6% (90.6 to 95.9) | 91.9% (89.4 to 94.3) | 326 of 2,044                                 | 1   |
| Of these, the layout no rule had seen                | 89.1% (85.7 to 92.9) | 78.8% (74.5 to 84.6) | 17 of 168                                    | 0   |
| CORD, real receipts, possibly seen in training       | 81.3% (70.7 to 90.8) | 65.3% (54.3 to 75.3) | 161 of 363                                   | 5   |
| FATURA, synthetic, layouts copied from real invoices | 87.3% (81.7 to 91.8) | 91.9% (87.6 to 95.7) | 51 of 174                                    | 14  |

Over all test papers B has 92.6% and A 90.2%, a difference that could be chance and that counts in the receipts B may have seen; without them it is 93.4% and 91.9%. B writes 22 of 43 Vietnamese names right and A none, since A's model lacks the letters, and most of the gap on the layout no rule had seen is that. B also has 12 wrong totals of 135 for A's 4, and it fills one empty place in five, so 15 of the 150 papers are wholly right for B and 35 for A, and that difference is not chance. The three wrong totals that no rule marks add up: B took the paper's total for the subtotal and added tax to it. Where the two give the same value it is right on 4,015 of 4,029 places (ours 3,697 of 3,699, CORD 174 of 179, FATURA 144 of 151), and a perfect choice between them would have 96.7%.

**The two merged, on the same test set,** scored once on 31 December 2026 with the rule, the confidence and the threshold frozen beforehand. A value passes without a person when both readers give the same. The plan allows 2% of what passes to be wrong. Our own papers keep that; **the real receipts and FATURA do not.**

| Source                                               | Values that pass, of those printed | At fault among them                                                                                                                  | Calibration                                         | Papers on which nothing is left open |
| ---------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- | ------------------------------------ |
| Our generated papers, damaged                        | 88.2% (84.9 to 91.2)               | 2 of 3,700, 0.1% (0.0 to 0.2)                                                                                                        | 0.1%                                                | 2 of 83                              |
| CORD, real receipts, possibly seen in training       | 59.0% (48.5 to 68.6)               | **18 of 192, 9.4% (3.4 to 16.8)**, and at least 13 of the 18 are printed on the receipt as additions, for which our key has no place | 3.0%, 15 of 503, and at least 10 of the 15 likewise | 0 of 42, as we withhold their texts  |
| FATURA, synthetic, layouts copied from real invoices | 83.2% (77.4 to 88.7)               | **7 of 151, 4.6% (1.8 to 8.3)**                                                                                                      | 1.9%                                                | 0 of 25                              |

Over all papers that is 0.7% at fault (0.3 to 1.2) and 86.2% passing, and no gate of the plan is missed, because nine tenths of the values stand on our own papers. The test confirms what could be counted before the rule was written, all 27 faults, so it is no blind trial; new are why thirteen of them are faults, which papers pass and what goes to a person. Of CORD's 192 values that pass 18 count as faults, 9.4%, and at least 13 of these are printed on the receipt as additions under an item, for which our key has no place. They stay counted: the rule that tells them was written after test had been seen, so it corrects our key and is no gain of a reader ([metrics.md](docs/metrics.md#a-receipts-additions)). No paper of the 150 goes through without a person: on two nothing is left open, and both are on hold: their bank account is not the one on record (below); 147 hold a value that only one reader gives or on which the two differ, and on one receipt nothing is open but the texts that we withhold. The merge has 92.9% of the values right, which is not shown to be more than B's 92.6%, and fewer papers wholly right than A alone (7.3% for 23.3%). For a paper from elsewhere it promises nothing yet.

**Held against the shop's records,** the 71 test invoices outside the sealed ones, decided once on 31 December 2026 with everything frozen beforehand ([reconcile.md](docs/reconcile.md)). We drew the invoices and dealt the records ourselves, so nothing here is about a real document. No gate of the plan is missed.

| At once, before a person answers                     | Test                      | Calibration                |
| ---------------------------------------------------- | ------------------------- | -------------------------- |
| Changed bank accounts held by their own rule         | 10 of 10, of one supplier | 82 of 83                   |
| Second copies of an invoice held by theirs           | 10 of 12                  | 60 of 81                   |
| Such cases that go through or go unsaid              | 0                         | 0                          |
| Papers on hold that need none                        | 13 of 47, 28% (15 to 40)  | 48 of 219, 22% (15 to 30)  |
| Papers decided without a question, all of them right | 23 of 71                  | 163 of 516                 |
| Right decision                                       | 45 of 71, 63% (51 to 73)  | 334 of 516, 65% (59 to 70) |

After right answers all 71 are decided rightly. The engine is careful and not the better judge: with every value taken as true, extractor B alone decides 60 of the 71 rightly, but it lets a second copy through; extractor A alone decides 46 and puts 25 papers on hold that need none. Such a lead says less of a reader than it seems: taken at its word it holds a seller who is on no record whatever name it reads. On calibration 69 of B's 74 papers of lead are such sellers, and A alone decides the most papers rightly, 429 of 516, with 76 false holds for the engine's 48. All 23 papers on which nothing is asked are English, and on the Vietnamese layout that stands in test alone one paper of ten is decided rightly before a person answers. No test paper goes through without a person: only two of the 71 hold no question at all, and neither matches.

**The spike,** on 20 receipts of CORD's dev split and 5 FATURA pages ([spike-1.md](docs/qa/spike-1.md), from the files in [`docs/qa/spike-1/results/`](docs/qa/spike-1/results)):

| Measure                    | A, PaddleOCR and rules | B, Qwen3-VL-2B         | Sample                      |
| -------------------------- | ---------------------- | ---------------------- | --------------------------- |
| Total read right           | 18 of 20 (70% to 97%)  | 20 of 20 (84% to 100%) | 20 CORD dev receipts        |
| Subtotal read right        | 18 of 20 (70% to 97%)  | 14 of 20 (48% to 85%)  | 20 CORD dev receipts        |
| Minutes a page, slower run | 0.09                   | 0.55                   | 5 FATURA pages, two runners |

Intervals are Wilson 95%; tax and service are in spike-1.md too. CORD has been public since 2019 and Qwen3-VL's training data is not published, so B may have seen these receipts.

## Decisions worth reading

- **Real and synthetic are never mixed.** FATURA is labelled "synthetic, layouts copied from real invoices", and every figure is given per source. [plan.md, changes since the first draft](docs/plan.md#changes-since-the-first-draft)
- **No real image enters git before Kane signs it off**, because a public history cannot be taken back; a gate in lint enforces it. [plan.md, section 5](docs/plan.md#5-safety-abuse-and-privacy)
- **An ambiguous text is reported with every reading.** "03/04/2026" with no locale is ambiguous, and the currency decides "1,000". [schema.md](docs/schema.md#the-ambiguity-rule)
- **Splits by party in the generator.** Every generated supplier, buyer and shop belongs to one split, and the second Vietnamese layout to the test split alone; CORD keeps its official splits and FATURA is split by template. [generator.md](docs/generator.md#splits)

## Run the checks

Needs Node 26 with npm, and uv 0.13.13 or a later 0.13 release. From the repository root:

```sh
npm ci
uv sync --locked
npm run lint
npm run typecheck
npm test
npm run generate -- --seed 1 --count 10
```

The last line writes ten invoices into `data/generated/`, which git ignores. [AGENTS.md](AGENTS.md) describes the layout, the commands and the rules every change follows; [docs/README.md](docs/README.md) indexes the documents, and section 7 of the [plan](docs/plan.md) lists the entries.

## Licences

- Code and the generated samples: [MIT](LICENSE).
- **CORD v2** by Seunghyun Park et al. (NAVER Clova AI), <https://github.com/clovaai/cord>, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). In this repository stand amounts and quantities: those of the labels of 142 receipts, what the readers gave for these, and the sums of 40 more from the spike. No picture of a receipt is here, and no text of one.
- **FATURA** by Mahmoud Limam, Marwa Dhiaf and Yousri Kessentini (Digital Research Center of Sfax), <https://doi.org/10.5281/zenodo.10371464>, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). In this repository stand 10 whole pages, 10 small copies and cuts of them and 10 pictures of our site that show some of them, the labels of 75 invoices, and what the readers read on these.
- For both, [licences.md](docs/data/licences.md) gives what was taken, what was changed, and every place where something of them stands.
- Generator fonts: Liberation 2.1.5 under the SIL Open Font License 1.1, and DejaVu Sans 2.37 under its own licence, both in `batch/src/fair_copy_batch/generator/fonts/`. Site fonts: Source Serif 4 and JetBrains Mono under the SIL Open Font License, in `site/src/styles/fonts/`.
