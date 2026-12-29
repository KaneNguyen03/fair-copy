# Entry 11: the metrics

The scorer every figure of the scorecard goes through, written before any reader read a page of the test split. Branch `KaneNguyen03/fc-11-metrics` from `main` at `fd3da81`, after pull request 12 was merged. `docs/metrics.md` describes it; this log keeps the commands and what they gave.

## What was read first

- In the plan: entries 11, 12, 13, 15, 16 and 19; section 4 whole; section 2's model boundary and validation rules.
- `docs/golden.md` ("What later entries must know", the table of plainly readable values), `docs/schema.md` with its normalisation and the validators in `core`, `docs/damage.md` on doubt, `docs/data/licences.md` on CORD's and FATURA's labels, `AGENTS.md` rules 6 and 7, and the sibling project's scorer log (Bantam SQL, entry 6), whose broken scorers this entry follows.

## The order of the work

1. `b47587d`: the rules of `docs/metrics.md` (where the material can fool us, when a field is right, the metrics, the intervals, the prediction's shape, the command), the thirty expectations and the statistics worked out by hand (`evals/fixtures/`), and three Notes left by the review of pull request 12 (`docs/golden.md`, `README.md`). Pushed before any line of the scorer, so the history holds the expectations as they were.
2. The scorer (`evals/src/`), its tests, the answer keys, the command, the made readers, the spike and NotaBench, in the commits after.

## The commands

| Command                                                                         | Where                                          | Result                                                                                                                                                             |
| ------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npx vitest run evals/src/expectations.test.ts`                                 | this machine                                   | the thirty, the statistics and the twenty broken scorers: 51 passed                                                                                                |
| the answer keys, written by `keys.written` from the golden set's truths         | this machine, with CORD and FATURA imported    | `evals/keys/`: test 83 generated, 42 CORD, 25 FATURA (the sealed thirty left out); calibration 150, 100 and 50; 29 receipts `fit: false`; every CORD text withheld |
| `npm run score`                                                                 | this machine                                   | `evals/results/`: the three made readers, the spike and the three NotaBench files, in 27 s                                                                         |
| `npm run score -- notabench <file>`, three times                                | this machine, the files outside the repository | `evals/predictions/notabench-*.json`, amounts only, and the comparisons of their labels with ours                                                                  |
| `npx vitest run evals tools/score.test.ts`, `pytest batch/tests/test_golden.py` | this machine                                   | every result comes out again byte for byte; the keys hold every unsealed document and no sealed one                                                                |

NotaBench's files were read from `putranst/kolektif-notabench` at `8b78f8540058373fdb8b17f9e3a809f526519381` into a folder outside the repository (SHA-256: DeepSeek `5dcc4779…`, mimo-v2.5 `b6b910eb…`, mimo-v2.6 `746a4080…`); only the validation split, which is CORD's official dev split and our calibration split, and the look is a line of `docs/evals/test-looks.md`. Their test split holds receipts of our test split and of the sealed thirty, and was not read.

## The thirty expectations and the broken scorers

The true scorer met every expectation at its first run; the test's own comparison read two objects' keys in another order, fixed in the test. Each broken scorer fails at least three (`docs/metrics.md` has the table; the fewest are 3 documents, or 3 statistics, for the scorers of the statistics). The one that cannot fail: ties between equally good pairings of rows broken the other way.

## Each new gate failing once

A script outside the repository writes each fault into its file, runs the test named and restores the file. The twenty broken scorers are the planted faults of the scorer itself.

| Planted fault                                    | Exit | Red                                                                   |
| ------------------------------------------------ | ---- | --------------------------------------------------------------------- |
| M1 a number of a committed result changed        | 1    | the results test (`tools/score.test.ts`)                              |
| M2 a sealed test paper given a key               | 1    | `test_the_answer_keys_hold_every_unsealed_document_and_no_sealed_one` |
| M3 a word of a CORD label put into a key         | 1    | the keys' text test (`tools/score.test.ts`)                           |
| M4 a receipt of the spike let into the fit       | 1    | the fit test (`tools/score.test.ts`)                                  |
| M5 a committed prediction changed after its hash | 1    | the results test: the scorer refuses the file                         |
| M6 the old place of a tone mark not folded       | 1    | the thirty expectations: f19 and f20                                  |

## What the runs found

- **A CORD amount's printed text is a label's text.** The first keys kept CORD texts that were pure numbers ("Rp 36.000"); the count of added lines against CORD's printed rows, before the first push of the scorer, found 97 of them standing on one or two receipts. Every CORD text in the keys and the converted predictions is now `withheld`, as the spike committed only values; the count then finds none in those files.

- **A fault the thirty did not catch.** The perfect made reader showed 8 invented rows on heavily damaged papers: a truth row with every cell doubtful made no right cell with its own copy, so the copy stood unpaired. Rows are now paired on every cell, doubtful or not; `evals/src/rows.test.ts` holds it.
- **The spike's counts come out again** where the label has the field, and every other difference is one of three named causes (`docs/metrics.md`).
- **NotaBench's totals come out again** for the one model that answered every receipt (97 of 98); for the two that failed on some, their figures stand on the answered receipts and ours keep the failures as missing. One label differs: a tax printed with its sen, which their contract rounds.

## Departures

In `docs/metrics.md`, "Departures": CORD's line descriptions not scored in what CI recomputes; no text of a CORD receipt in the keys or the converted predictions, so no exact scoring of CORD; the document silent error counts a missing or invented field; answer keys committed; a document accepted only with the fields its kind needs; identifiers fold an en dash.

## The gates

| Command                                                               | Exit        | Result                                                                                                                                                                                                                                                                                                      |
| --------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `golden.yml` run 52428063097 on `e90b862`, from a push to this branch | 0           | `npm run golden` made every file of `docs/golden`, `db` and `evals/keys` byte for byte as committed on x86 and on Arm (`generated-test.json` `a60dfa80…`, `cord-test.json` `c0601a27…`, `fatura-test.json` `0606d1a5…`, the same on both); `readability` and `merge` green. The push trigger is gone again. |
| `npm run lint`                                                        | 0           | ESLint twice, Prettier, Ruff, `no_comments.py`, `privacy_gate.py`, `cord_lines.py`                                                                                                                                                                                                                          |
| `npm run typecheck`                                                   | 0           | `tsc -b`, Ruff's ANN rules, mypy strict                                                                                                                                                                                                                                                                     |
| `npm test`, three times in a row on the final head                    | in the logs | each run's end is in the pull request's logs comment                                                                                                                                                                                                                                                        |
| CI on the pull request                                                | in the body | `lint`, `types`, `test`                                                                                                                                                                                                                                                                                     |

Before every push, every added line was counted against the 7,311 printed rows of CORD's labels; after the fix above, what stands on one or two receipts is our own invented text in the generated keys and fixtures, and number pairs in the tables of results (`"4666 | 100.0%"`).

## Not verified

- No other person worked the thirty expectations out.
- No published predictions on FATURA or on Vietnamese papers were found to score.
- The threshold of 0.5 is no choice; entry 15 makes one.
