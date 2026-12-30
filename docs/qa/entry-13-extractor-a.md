# Entry 13: extractor A reads the papers

Plan entry 13. Branch `KaneNguyen03/fc-13-extractor-a` from `main` at `642cc56`, after pull request 14 was merged. This log keeps the commands, the runs and what they gave; [extractor-a.md](../extractor-a.md) says what it means and [evals/results.md](../evals/results.md) holds the figures.

## What the closing review of entry 12 left

| Note                                                 | Change                                                                                                                                                                                                                       |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N-e, the README's sentence                           | "With the paper's words read perfectly, our rules get 84.9% of the test values right …", now with this entry's rules                                                                                                         |
| N-c, one seed under the broken words                 | the table of `docs/compare.md` over five seeds, middle, least and most: at 10%, 36 to 46 wrong totals. The first seed gives the old row again. `test_digits_and_accents_are_lost_at_the_rate_the_page_names` holds the rates |
| N-d, rows on a paper that prints no table            | r21 in `evals/fixtures/review.json`, one test                                                                                                                                                                                |
| N-a, N-b, confidences given in part, flags kept back | limits of entry 15, in `docs/compare.md` and the plan; the nine leave-outs are said to have been run without flags                                                                                                           |

The table took two hours on the shared machine, so it stands in a commit of its own after the first (`git log`).

## The order of the work, on 29 December 2026 (UTC)

| Time         | What                                                                                                                                  | Where                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 15:25        | the first development run, with the general model; one shard told to die                                                              | run 52552040795                 |
| 15:29        | the dead shard read again, alone                                                                                                      | run 52552826312                 |
| 15:32        | the development papers with the Latin model; FATURA's byte ranges refused by Zenodo after ten minutes                                 | run 52553448935                 |
| 15:52        | FATURA from the whole archive, kept in the cache                                                                                      | run 52557149569                 |
| 16:09        | CORD's development receipts mapped and judged inside the job; the outlet refuses one shard, whose verdict "unsettled" it did not know | run 52560291551                 |
| 16:14        | three settings of page size and box threshold                                                                                         | run 52561244095                 |
| 16:25        | both models over every development paper, one setting, one set of rules                                                               | run 52563411086                 |
| **16:34:46** | **the freeze is pushed: `4fa11d4`, rules `cd565cb07814`**                                                                             | `evals/extractor-a.frozen.json` |
| 16:34        | rehearsal of the whole job; the outlet refuses both CORD shards, whose value name `milliPercent` it did not know                      | run 52565090652                 |
| 16:38        | the rehearsal again, through                                                                                                          | run 52565790434                 |
| 16:42        | every development shard four times, for the byte question                                                                             | run 52566420167                 |
| **16:56**    | **calibration, once**                                                                                                                 | run 52569079039                 |
| **17:10**    | **test, once**                                                                                                                        | run 52571703525                 |
| 17:20        | forty test papers by eye                                                                                                              | outside GitHub                  |

Each run was started by a push to this branch that touched the workflow, since `workflow_dispatch` works only on `main`; the trigger is gone from the last commit. No rule, loss rule, model or setting changed after the freeze: `reader/frozen.py` refuses a calibration or test job if one has, and CI checks it on every run. What did change after it is the outlet's list of names, the joining and the report; the diff of the frozen files since `4fa11d4` is empty.

## Commands

| Command                                                                                                                                                            | Result                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `gh run download <run> -n <split>-<source>-<shard>-00` for the seven shards, then `python -m fair_copy_batch.reader collect --split calibration --shards <folder>` | `{"papers": 300, "without a result": 0}`                                                  |
| the same for test                                                                                                                                                  | `{"papers": 150, "without a result": 0}`                                                  |
| `python -m fair_copy_batch.mapper --split calibration`, `--mode nearest`, and `--split test`                                                                       | the oracle line and the nearest number, made again with A's rules                         |
| `npm run score -- mapped batch/runs/reader/rules-<split>.json <commit> "extractor A, <split>"`, then `npm run score -- evals/predictions/extractor-a-<split>.json` | calibration 7,570 of 8,296 values, 89 of 300 papers whole; test 4,208 of 4,666, 35 of 150 |
| `node tools/losses.ts calibration test`                                                                                                                            | `evals/results/extractor-a-*-losses.{json,md}`                                            |
| `npm run compare -- evals/results/oracle-words-our-rules-<split>.json evals/results/extractor-a-<split>.json`                                                      | exit 1 on both: A drops beyond the half-width in all values, as reading must              |
| `npm run compare -- evals/results/words-of-a-the-nearest-number-<split>.json evals/results/extractor-a-<split>.json`                                               | exit 0 on both                                                                            |
| `uv run pytest batch/tests/test_reader.py`                                                                                                                         | 29 passed                                                                                 |

**The pins, read again before the first run:** the four files each of the detector and the general recogniser, CORD's revision, FATURA's MD5 and the four packages all resolve to the pinned hashes, and the licences stand as entry 2 wrote them (Apache 2.0 for the models and PaddlePaddle, CC BY 4.0 for both datasets). Nothing was installed on this machine.

## Red, and the planted faults

| Fault                                                           | Seen                                                                                                                      |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| rows on a paper that prints no table left out (the review's R3) | r21: `rows: {"truth":0,"predicted":0,…} for {"truth":0,"predicted":1,…}`, `whole: true for false`                         |
| digits dropped ten times more rarely (R4)                       | `assert 9913 < 9200`                                                                                                      |
| a shard that dies after reading                                 | the job fails, its folder is removed, the other six keep their results; read again alone in under two minutes             |
| a text the outlet does not know                                 | `LeakError: 22 texts would leave the runner, first at $.documents[3].document.fields.taxRate.value`, and nothing uploaded |
| the same FATURA shard twice                                     | `BrokenRunError`, naming each paper read twice                                                                            |
| a rule moved after the freeze (`FAR_ROWS = 7`)                  | `NotFrozenError: the rules are not the frozen ones`                                                                       |
| no line counts as an item                                       | 2 failed: the item-word paper and the table's end                                                                         |
| the table has no end of its own                                 | 1 failed: the table's end                                                                                                 |
| "service" in an item's name ends a receipt                      | 1 failed                                                                                                                  |
| leaning lines not levelled                                      | 1 failed                                                                                                                  |
| one letter changed in the committed words                       | 1 failed: the fields are made again and differ                                                                            |
| a loss without its cause                                        | `generated-000009 supplierAddress: a loss without a cause`                                                                |
| the outlet not reading strings                                  | 1 failed                                                                                                                  |

The ten broken pipelines stand in the page and in `batch/tests/test_reader.py`.

## By eye

Two AI helpers, given a folder with pictures and results and told to open nothing else in the repository, read twenty papers each. Drawn: the ten lowest SHA-256 of `entry-13/forty/<id>` in each of four groups of the test split without the sealed thirty.

| Group                 | Papers | Wholly right, by eye | Wholly right, by the scorer |
| --------------------- | ------ | -------------------- | --------------------------- |
| our English papers    | 10     | 3                    | the same 3                  |
| our Vietnamese papers | 10     | 0                    | 0                           |
| CORD                  | 10     | 3                    | the same 3                  |
| FATURA                | 10     | 4                    | the same 4                  |

The pictures lay in a folder git ignores and were deleted afterwards. The helpers wrote no word of a receipt.

## Privacy

- The committed words of 142 receipts hold the text `withheld` and nothing else; a Vitest test and a pytest hold it, and the outlet refused every other text on the runner.
- `tools/cord_lines.py` and `tools/privacy_gate.py` pass over every commit; before each push the added lines were matched against every printed row of CORD's labels, and only bare figures of our own Vietnamese papers and of code matched.
- Every job runs with `DO_NOT_TRACK=1`, this repository's older workflows included.

## The review of `f211217`, and what it changed

The independent review of `f211217` ended in fail ([review](https://github.com/KaneNguyen03/fair-copy/pull/15#pullrequestreview-6551920171)). Its figures agree with these to the last value and the freeze holds; what failed was a sentence. Everything below was made from committed files: no model ran, no picture of the test split was opened, and no job was started.

**The validators' flags on header fields were lost.** `core` names a header field `fields.total`; `tools/score.ts` left the prefix on and then refused the name for its dot. So the page said that no wrong total carries a flag, and the plan handed that to entry 15.

| Step                                                                                   | Seen                                                                                                                                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the committed readings through `core`'s rules again                                    | 13 of the 14 wrong totals marked on the total itself, 75 of the 389 right ones; stored header flags: 0                                                                                                                                                                                                     |
| a test with an invented paper whose header is contradicted, on the old code            | red: the three line flags stand, `dueDate`, `issueDate`, `subtotal`, `tax` and `total` are missing                                                                                                                                                                                                         |
| a test that every committed file holds what the rules give on it, on the old files     | red on all seven mapped predictions                                                                                                                                                                                                                                                                        |
| the seven files written again from their own values                                    | header flags on extractor A 241 and 108 (calibration, test), on the oracle line 164 and 83, on the nearest number 1,264, 1,253 and 660; no line flag lost, 27 kept on receipts beyond what a replay gives, since they were made while the text was there; nothing else in the files changed but their hash |
| our papers' and FATURA's lists against those the mended code gives from `evals/words/` | the same on 308 of 308, in the same order                                                                                                                                                                                                                                                                  |
| the scorer and six comparisons over the committed files again                          | byte for byte the same but for the hash each results file names                                                                                                                                                                                                                                            |

**The rest of the review,** and of a second reading:

| Finding                                                    | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1, what the project knew before the reading               | one sentence in the README and at the head of `docs/evals/results.md`                                                                                                                                                                                                                                                                                                                                                                                                                  |
| S2, six rules without a development paper                  | named on the page, after each was switched off over 1,189 development word sets (300 for the glued IBAN, which only those pass through): no paper changes for five of them. The sixth is the strip around a printed currency code: no paper changes either (counted in entry 14). The strip around the other texts, switched off here by mistake for it, changes 17 word sets of nine papers: seven with a tax number, one with a period's end, one with a sentence taken for a number |
| S3, a third hidden instruction on perfect words            | on the page and in the plan's note for entry 17, with the threshold A does not meet on HI-3                                                                                                                                                                                                                                                                                                                                                                                            |
| S4, 13.3% beside 91.9%                                     | one sentence under the README's table                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| S5, nothing held what keeps a receipt's text on the runner | eleven test cases, and eleven bends each red once (below)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| N4, shares rounded twice                                   | printed from their counts (below)                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| N1, N2, N5, N6 and the limits of the second reading        | in "Limits" of the page and in the plan's notes for entries 14 and 15                                                                                                                                                                                                                                                                                                                                                                                                                  |
| the 16 of 96 pooled two sources                            | our 71 invoices and FATURA's 25 stand apart                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| "4 of 135 wrong" hid the eight left out                    | 123 right, 4 wrong, 8 left out                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| the 10,000 on `generated-receipt-000027`                   | an item's print, not the stamp's                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 31 receipt artefacts                                       | there are 29; all 29 read again, 45,337 lines, one text: `withheld`                                                                                                                                                                                                                                                                                                                                                                                                                    |

| Bend                                                                                                       | Red                                                                  |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| the job packs although a text leaks                                                                        | `test_the_job_refuses_to_pack_a_text_of_a_receipt`                   |
| the outlet reads only how a text begins; skips what stands under `value`; reads the first member of a list | `test_the_outlet_reads_every_text_to_its_end`, one case each         |
| the scorer has no limit of 100 million                                                                     | "withhold an amount of a receipt from 100 million on"                |
| the place check at one in ten; a source with no place counted passes                                       | `test_six_values_in_ten_stand_in_place_and_no_source_goes_uncounted` |
| only a receipt's first line is looked at; a joined run is written although a check failed                  | `test_a_run_that_fails_a_check_is_not_written`                       |
| a paper without a result falls out in silence                                                              | `test_a_paper_the_reader_gave_nothing_for_stays_in_the_shard`        |
| a text in the nearest number's receipts                                                                    | `test_a_withheld_receipt_passes_the_outlet`                          |

## Thirty-one printed shares that moved by 0.1

The scorer rounded a share to four decimals and rounded it again for print, so 7,570 of 8,296 stood as 91.3% in its table and as 91.2% in the text. It prints from the counts now (`tools/score.test.ts`, red on the old print: `expected '91.3% (89.3% to 92.8%)' to be '91.2% (89.3% to 92.8%)'`). No count or stored value changed. Five printed ends of intervals in `docs/evals/results.md` moved by 0.1 as well, to what the results tables print (87.7 to 87.6, 80.4 to 80.3, 71.1 to 71.0, 91.2 to 91.1, 80.9 to 80.8). No gate, threshold or comparison reads a printed share: `compare` works on the counts.

| Table                                       | Split       | Block                                 | Figure                      | Was   | Is    |
| ------------------------------------------- | ----------- | ------------------------------------- | --------------------------- | ----- | ----- |
| `extractor-a-calibration`                   | calibration | all                                   | taxRate                     | 99.2% | 99.1% |
| `extractor-a-calibration`                   | calibration | all                                   | all values                  | 91.3% | 91.2% |
| `extractor-a-calibration`                   | calibration | level heavy                           | total                       | 86.1% | 86.0% |
| `extractor-a-calibration`                   | calibration | level heavy                           | all values                  | 90.1% | 90.2% |
| `extractor-a-calibration`                   | calibration | level none                            | total                       | 94.8% | 94.9% |
| `extractor-a-calibration`                   | calibration | source generated                      | issueDate                   | 97.0% | 96.9% |
| `extractor-a-calibration`                   | calibration | source generated                      | taxRate                     | 99.2% | 99.1% |
| `extractor-a-test-losses`                   | test        | our papers beside the held-out layout | taxRate                     | 98.3% | 98.2% |
| `extractor-a-test`                          | test        | all                                   | taxRate                     | 98.3% | 98.2% |
| `extractor-a-test`                          | test        | level heavy                           | supplierAddress             | 19.1% | 19.0% |
| `extractor-a-test`                          | test        | level none                            | all values                  | 75.0% | 75.1% |
| `extractor-a-test`                          | test        | source generated                      | taxRate                     | 98.3% | 98.2% |
| `extractor-a-test`                          | test        | source generated                      | cells of the lines          | 94.7% | 94.6% |
| `made-overconfident`                        | calibration | all                                   | supplierName                | 91.3% | 91.4% |
| `made-overconfident`                        | calibration | all                                   | currency                    | 89.5% | 89.6% |
| `made-overconfident`                        | calibration | all                                   | line unitPrice              | 91.5% | 91.6% |
| `made-overconfident`                        | calibration | all                                   | line taxRate                | 91.1% | 91.2% |
| `made-overconfident`                        | calibration | level medium                          | error among accepted values | 9.8%  | 9.9%  |
| `made-overconfident`                        | calibration | level medium                          | silent error                | 9.8%  | 9.9%  |
| `made-overconfident`                        | calibration | source generated                      | currency                    | 89.5% | 89.6% |
| `made-overconfident`                        | calibration | source generated                      | line taxRate                | 91.1% | 91.2% |
| `made-overconfident`                        | test        | all                                   | cells of the lines          | 90.0% | 90.1% |
| `notabench-deepseek-v4-1-flash-free`        | calibration | all                                   | line quantity               | 99.1% | 99.0% |
| `notabench-deepseek-v4-1-flash-free`        | calibration | level none                            | line quantity               | 99.1% | 99.0% |
| `notabench-deepseek-v4-1-flash-free`        | calibration | source cord                           | line quantity               | 99.1% | 99.0% |
| `oracle-words-our-rules-calibration`        | calibration | level heavy                           | supplierAddress             | 82.3% | 82.4% |
| `oracle-words-our-rules-calibration`        | calibration | level light                           | all values                  | 99.5% | 99.4% |
| `oracle-words-our-rules-calibration`        | calibration | level medium                          | supplierAddress             | 65.8% | 65.9% |
| `oracle-words-our-rules-test`               | test        | all                                   | line unitPrice              | 99.2% | 99.1% |
| `words-of-a-the-nearest-number-calibration` | calibration | source generated                      | number                      | 1.5%  | 1.4%  |
| `words-of-a-the-nearest-number-test`        | test        | source generated                      | subtotal                    | 1.5%  | 1.4%  |

## Not checked

- No person has looked at a paper of this run.
- Whether the text of a receipt's line, not its hash, was the same on every processor.
- The general model on calibration or test: it was read on development papers only.
