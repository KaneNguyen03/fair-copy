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

## Not checked

- No person has looked at a paper of this run.
- Whether the text of a receipt's line, not its hash, was the same on every processor.
- The general model on calibration or test: it was read on development papers only.
