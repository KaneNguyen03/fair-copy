# Entry 12: `compare`, the baselines and the rule mapper

Plan entry 12. Branch `KaneNguyen03/fc-12-compare` from `main` at `0f133ff`, after pull request 13 was merged. This log keeps the commands and what they gave.

## The closing review's conditions

The closing look at pull request 13 passed it with conditions: one Should-fix and four Notes. They are the first commit of this entry.

| Condition                                   | Change                                                                                                                                                                                                                                                                                 | Red, before or on a planted fault                                                                                                                                    | Green      |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| S-a, a dot in an address held by no test    | r18 in `evals/fixtures/review.json`, the reviewer's m14b: "4 Starling Yard. Weaver Street" against "4 Starling Yard Weaver Street", wrong                                                                                                                                              | the reviewer's D2 planted (a dot folded as an address separator): `vitest run evals/src/expectations.test.ts -t "comes out as written"`, r18 fails, 1 failed, exit 1 | 75 passed  |
| N-a, the sixteenth line                     | "invented: a whole row given where the paper prints none" in "What a count that says nothing is wrong leaves out", held by r19, the reviewer's m13, and f22                                                                                                                            | (a line of words; r19 holds what the scorer already did: invented 0, whole false, one invented row)                                                                  | r19 passes |
| N-b, the bound beside "absent"              | `docs/metrics.md`: 0 of 97 lines leaves up to 3.8% of lines, and 0 of 20 receipts up to 16.1% of receipts (Wilson, 95%)                                                                                                                                                                |                                                                                                                                                                      |            |
| N-c, the coverage beside the figure         | the simulation again on the test keys' own suppliers (21, 15, 10, 9, 7, 6, 5, 3, 3, 3, 1): 96.3, 89.4 and 87.2 in 100 at 0.1, 0.2 and 0.3, and 63.4, 79.4 and 87.2 with the old rule; written in `docs/metrics.md` and in the head of every results table, beside the word approximate |                                                                                                                                                                      |            |
| N-d, the eleven parties held by a statistic | two statistics, a party field in 11 parties all right and all wrong: Wilson 0.7412 to 1 and 0 to 0.2588, approximate                                                                                                                                                                   | the reviewer's D4 planted (approximate at ten parties or fewer): the statistics fail, "approximate: false for true" twice, exit 1                                    | 75 passed  |

`node tools/score.ts made` wrote the results again: only the six tables change, in their head; every results file and hash stands. `npx vitest run evals tools/score.test.ts`: 85 passed.

## The order of the work

1. `3bac4e8`: the closing review's conditions, above.
2. `3cef979`: `compare`, its comparisons worked out by hand, the twelve broken comparisons and the command; every results file stamped with its keys, doubtful values, threshold and readings.
3. The rule mapper, written and tuned on the development split (100 generated papers, 100 FATURA papers) and CORD's train split (789 receipts) alone, scored after each round by the scorer against keys made from the development truths outside the repository. Its first full run read 7,230 of 12,075 development values, its last 10,982 (generated 4,912 of 4,914, FATURA 733 of 758, CORD train 5,337 of 6,403). CORD's texts were read on this machine only; nothing of them stands in the repository or a log. Then its rule files were hashed and frozen, and committed in `9ad3015`.
4. After the freeze, in this order: the thirty labels by another hand, opened for the first time; the oracle and nearest-number baselines on calibration; the misses by reason; the words broken at four rates and one better rule tried and not kept; and once, the oracle baseline on test. The five rule files' hashes were checked before the test run and after the planted faults: unchanged.

## Red, and the planted faults

- **`compare`'s expectations** were written before the code. The first run failed 3 of 24. Two were my own intervals: with 20 papers the binomial tail sits too near 2.5% to hold for any seed, so those scenarios now stand on 10 papers, whose tails do. One was a rounding case whose numbers did not flip under rounding. The scenarios that fail for a broken comparison are the twelve named in `docs/compare.md`; each broken comparison fails its own.
- **`compare` on whole splits** first refused an oracle run against the empty reader, since the empty reader also scores the other sources; it now compares what both scored and names the rest.

| Planted fault                                                  | Exit | Red                                                                                                      |
| -------------------------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------- |
| M1 a label matched inside a longer word (`SPAGHETTI`)          | 1    | `test_a_label_word_inside_another_word_is_no_label`, 2 of 6                                              |
| M2 the date check of an amount taken out                       | 0    | none: an amount's own shape already refuses `15.04.2019`; the check stands as a second guard             |
| M2, the spike's mistake: any run of digits and marks an amount | 1    | `test_a_date_a_phone_number_a_rate_and_a_long_run_are_no_amount`: `15.04.2019`, `15/04/2019` and `12:30` |
| M3 the total taken by its size                                 | 1    | `test_the_total_is_taken_by_its_label_and_not_by_its_size`                                               |
| M4 the sealed thirty read by the mapper                        | 1    | `test_the_mapper_never_takes_a_sealed_document`                                                          |
| M5 breaks drawn without their seed                             | 1    | `test_breaks_are_drawn_from_the_seed_and_change_nothing_at_rate_nought`                                  |
| M6 a CORD text let through by the converter                    | 1    | `tools/score.test.ts`, "leave CORD with every text withheld and every value kept"                        |

The twelve broken comparisons are planted faults of `compare` itself: with each one planted, the comparison named beside it in `docs/compare.md` fails (`evals/src/compare.test.ts`, "is caught by").

## The runs

| Command                                                                                         | Where        | Result                                                                                                              |
| ----------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------- |
| `python -m fair_copy_batch.mapper --split calibration` with `--mode rules` and `--mode nearest` | this machine | 300 papers each, in about 4 minutes each                                                                            |
| `npm run score -- mapped …`, twice, then `npm run score -- <prediction>`                        | this machine | rules 6,834 of 8,296 values, nearest number 233; every text of the 100 CORD receipts withheld (1,040 and 225 texts) |
| the misses by reason, the words broken at 5, 10, 20 and 40%, one better rule                    | this machine | `docs/compare.md`; at rate nought the scores equal the committed ones                                               |
| `python -m fair_copy_batch.mapper --split test`, once                                           | this machine | 150 papers; 3,959 of 4,666 values; every CORD text withheld                                                         |
| `npm run compare -- empty <oracle calibration>`                                                 | this machine | exit 0: 274 figures b higher, 42 no difference shown, 424 too small to compare                                      |
| `npm run compare -- <oracle calibration> <nearest number>`                                      | this machine | exit 1: 270 figures b lower, each worse beyond its half-width                                                       |
| `pytest batch/tests/test_mapper.py`                                                             | this machine | 35 passed, the thirty labels among them (16 read)                                                                   |
| every results file written one figure block a line                                              | this machine | the same content, 34 lines a file; the results test compares the bytes as before                                    |

## The gates

| Command                                                          | Exit        | Result                                                                             |
| ---------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------- |
| `npm run lint`                                                   | 0           | ESLint twice, Prettier, Ruff, `no_comments.py`, `privacy_gate.py`, `cord_lines.py` |
| `npm run typecheck`                                              | 0           | `tsc -b`, Ruff's ANN rules, mypy strict over 91 files                              |
| `npx vitest run evals tools/score.test.ts tools/compare.test.ts` | 0           | 116 passed                                                                         |
| `npm test`, three times in a row on the last head                | in the logs | each run's end is in the pull request's logs comment                               |
| CI on the pull request                                           | in the body | `lint`, `types`, `test`                                                            |

Before each push, every added line was counted against the 7,311 printed rows of CORD's labels: no text of a receipt in a prediction or a key; what stands on one or two receipts is our generated text, label phrases of the mapper's lexicon, common dish names of the other hand's pages, and numbers in tables. Three of my own test lines that happened to equal such a row were reworded.

## Not verified

- No OCR ran: the broken words are a model of an OCR's breaks, not its measurement.
- The thirty labels come from one helper in one pass.
- The better rule was scored once on calibration and not kept; its gain on test is not known.
- `compare` was not yet used on two real readers of this project; entries 13 and 14 bring them.

## After the review at `6a3a55b`

The review passed the entry with six Should-fix and five Notes. Each was reproduced first; none is disputed. The mapper's rule files did not change (rules hash `045ab84fe039`).

| Finding                                      | Red, before                                                                                                                                                                         | Now                                                                                                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1, the README                               | "the `evals` workspace is a placeholder" under "Not built yet"                                                                                                                      | the scorer, `compare` and the mapper stand under what works; the oracle figure stands with the review's words, its whole papers at 48.0% after S3         |
| S2, confidences                              | the oracle's own readings with a confidence of 0.9 against the oracle: 12 figures worse, exit 1. c13 and c14: `fieldSilent: worse true for false`, `coverage: worse true for false` | "not compared: a gives no confidence", 0 figures worse, exit 0. The other ways to leave something out were tried on the same readings (`docs/compare.md`) |
| S3, rows nobody looked for                   | r20: `rows: predicted 1, invented 1` for 0 and 0, `whole: false for true`                                                                                                           | rows are left out where `lineItems` is not-looked-for                                                                                                     |
| S4, the oracle line                          | words                                                                                                                                                                               | not a ceiling; the trial told whole (values up, papers wholly right 176 to 134); a table of what the line makes up                                        |
| S5, the broken words                         | `test_broken_words_lose_digits_and_accents`: 200 sevens of 200 still there                                                                                                          | digits dropped and accents lost; the table made again, wrong totals in a column of their own                                                              |
| S6, three rules of `compare` held by no test | with each planted, every comparison written before stays green                                                                                                                      | c15 (the document silent error), c16 (other papers of one source), c17 (a buyer), each failed by its bend                                                 |
| N1, three mapper rules held by no test       | amounts of fifteen digits, no total from the amount due, the plain total not made the subtotal: each planted, its new test alone fails, 1 failed and 38 passed                      | three tests                                                                                                                                               |
| N2 to N5                                     | words                                                                                                                                                                               | at entries 13 and 15 and beside threshold 4 in `docs/plan.md`, and in `docs/compare.md`                                                                   |

**What moved.** Every results file was scored again from its stored prediction and compared value by value with the committed one. The three NotaBench files, the nearest-number mapper, the spike and the three made readers' hashes are the same. In the two files of the oracle line only papers wholly right and the row counts moved, in the blocks that hold FATURA (all, English, undamaged, FATURA):

|                             | Calibration                       | Test                            |
| --------------------------- | --------------------------------- | ------------------------------- |
| papers wholly right, all    | 164 to 176 of 300 (54.7 to 58.7%) | 64 to 72 of 150 (42.7 to 48.0%) |
| papers wholly right, FATURA | 9 to 21 of 50 (18 to 42%)         | 4 to 12 of 25 (16 to 48%)       |
| rows given, all             | 1,323 to 1,252                    | 778 to 748                      |
| rows invented, all          | 126 to 55                         | 52 to 22                        |
| row precision, all          | 0.8844 to 0.9345                  | 0.8522 to 0.8864                |
| row precision, FATURA       | 0 to none                         | 0 to none                       |

**Who calls what changed.** `scoreDocument` is called by `scorecards` (so `npm run score`, `scoreRun` and `compare`), by `spike.ts` (its results are the same) and by the expectations (r20 alone fails without the change). `compareRuns` is called by `tools/compare.ts` and the comparisons. The README's oracle figure is the changed one. The golden run makes keys, records and the golden set and calls neither: `golden.yml` compares `docs/golden`, `db` and `evals/keys`, none of which changed, so it was not run.

**Broken words beside the review's trial.** At 10% the review had 54.1% of the values, 202 totals right and 30 wrong; here 54.2%, 183 and 46. A dropped digit at chance r/4 each takes one from about 14 in 100 totals of six digits, some 39 of 279; the wrong totals grew by 32, from the 14 of the first table.
