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

- **A CORD amount's printed text is a label's text.** The first keys kept CORD texts that were pure numbers, such as a printed amount with its currency mark; the count of added lines against CORD's printed rows, before the first push of the scorer, found 97 of them standing on one or two receipts. Every CORD text in the keys and the converted predictions is now `withheld`, as the spike committed only values; the count then finds none in those files.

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

## After the review of pull request 13

The review at `0f72aa7` failed the entry: one Blocker, five Should-fix, five Notes. Each finding was reproduced red before anything changed; the expectations of `evals/fixtures/review.json` were written by hand first.

| Finding                                                  | Red, before the change                                                                                                                       | Green, after                                                                                                                                                                                                  |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1, a whole document with an invented cell               | `npx vitest run evals/src/expectations.test.ts`: r01, r02 and r03 give `whole: true for false` and `invented: 0 for 1`; 6 failed             | `whole` counts every invented value, header or cell; 80 passed                                                                                                                                                |
| S1, a currency printed only as a symbol                  | `pytest -k currency_printed_only`: the receipts' and layout two's keys hold `absent`                                                         | the keys make it not-looked-for: 32 documents changed (22 receipts, 10 of layout two), nothing else; r14 holds the scorer's side                                                                              |
| S2, a comma in an address                                | r04: both addresses `wrong`                                                                                                                  | the address kind folds a comma or a line break into a space on both sides; r05 keeps a name's comma wrong                                                                                                     |
| S3, party intervals at nought and one                    | the three party statistics: Wilson over values, `0.8389` where `0.6097` is due, and no `approximate`                                         | Wilson over parties; the mark at eleven parties or fewer                                                                                                                                                      |
| S4, bends caught only by the committed bytes, or nothing | with r01 to r03, r15 to r17 and the three new statistics taken out of a copy of the fixture, each of the five new bends fails 0 expectations | with them, each fails 3                                                                                                                                                                                       |
| N4, weight                                               | the made readers' JSON, 74,274 lines; the keys, 162,201 lines and 3.3 MB                                                                     | the made readers keep `.md` and `.sha256`; the keys, 492 lines and 1.9 MB. Planted: the kind-of-damage slices keyed by level, which only the JSON shows; `tools/score.test.ts` fails on `made-perfect.sha256` |
| N5, an unpaired row's absent cells                       | r12: `empty: 0 for 2`, since `empty` counted header fields only                                                                              | `empty` counts every absent value; the rule says why they are rightly empty                                                                                                                                   |

S5 (what the golden set can never print), N1 (a limit for entry 15), N2 (NotaBench's notice) and the class of B1 are words in `docs/metrics.md`, `docs/plan.md` and `docs/data/licences.md`. N3 needs nothing: the pull request is merged as one commit, so the earlier commits of the branch do not reach `main`.

**CORD's unit prices.** To answer whether a unit price CORD leaves unlabelled is printed, 20 receipts of the train split, our dev split, were read by range requests from the Parquet file pinned in `docs/data/manifest.json` into a folder outside the repository: the 17 of the first file with a quantity above one on a line without a unit price label, and three more. Looked at there and deleted: 0 of their 97 unlabelled lines prints a unit price (35 of those lines carry a quantity above one); the one receipt with labelled unit prices prints all 4. CORD's unlabelled unit prices stay absent, and the three NotaBench readers stand at 11, 11 and 9 whole documents of 100 (before: 31, 30 and 28).

**Party intervals, simulated.** 83 papers of 11 suppliers (21, 12, 10, 8, 7, 6, 6, 5, 4, 2, 2), a reader that misreads a whole supplier with chance p, 1,000 trials each, the true share 1 − p:

| p   | Every supplier alike | Covered, old rule | Covered, repaired |
| --- | -------------------- | ----------------- | ----------------- |
| 0.1 | 329 of 1,000         | 64.5 in 100       | 97.4 in 100       |
| 0.2 | 100 of 1,000         | 83.1 in 100       | 93.1 in 100       |
| 0.3 | 19 of 1,000          | 89.2 in 100       | 89.2 in 100       |

**The old scorer against the new one.** The old `evals/src` and keys of `0f72aa7`, run outside the repository, give every committed result of `0f72aa7` byte for byte. Then the new scorer on the old keys, and the new scorer on the new keys, over the made readers, the three NotaBench files and the thirty:

- the thirty: no count of any document moves;
- NotaBench: whole documents 31, 30, 28 to 11, 11, 9 in every slice (B1); nothing else moves but the new `approximate` key;
- the perfect reader and the silent one: the interval of each party field moves to Wilson over parties (S3); with the new keys the invented rate's denominator falls by 18 in test and 14 in calibration, the currencies of S1;
- the reader that errs: the same 18 and 14 currencies leave both its invented count and its denominator (S1);
- the spike: `evals/results/spike.json` is unchanged;
- no address figure moves: the made readers misread an address by a letter, and NotaBench reads none (S2).

**Who calls what changed.** `judge` and `sameValue` of `fields.ts` are called by `document.ts` (header fields: the two addresses now take the address kind), `rows.ts` (cells: the description stays a name, so no change), `made.ts` (`misread` and `made` treat an address as a name, so the made readers' answers are the same) and, through `scoreDocument`, `spike.ts` (amounts only: unchanged). `scoreDocument`'s `whole`, `invented` and `empty` are read by `summary.ts` (whole documents and the document silent error: B1 moves NotaBench), `expectations.ts` (the thirty unchanged) and `spike.ts` (fields only: unchanged); the invented rate of `summary.ts` counted values already and does not move. `figure` of `summary.ts` serves every figure; only party fields at nought and one change, and every figure gains `approximate`.

| Command                                                               | Exit | Result                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx vitest run evals tools/score.test.ts`                            | 0    | 83 passed: the thirty, the seventeen, the statistics, twenty-five broken scorers, every result byte for byte                                                                                                                                                                                                          |
| `uv run pytest batch/tests/test_golden.py`                            | 0    | 21 passed, the currency of the keys among them                                                                                                                                                                                                                                                                        |
| `npm run lint`                                                        | 0    | ESLint twice, Prettier, Ruff, `no_comments.py`, `privacy_gate.py`, `cord_lines.py`                                                                                                                                                                                                                                    |
| `npm run typecheck`                                                   | 0    | `tsc -b`, Ruff's ANN rules, mypy strict over 82 files                                                                                                                                                                                                                                                                 |
| `golden.yml` run 52448770010 on `589e038`, from a push to this branch | 0    | `npm run golden` made every file of `docs/golden`, `db` and `evals/keys` byte for byte as committed on x86 and on Arm (`generated-test.json` `89ddb2f3…`, `cord-test.json` `0c2e8431…`, `fatura-test.json` `9b114708…`, the same on both); `readability` and `merge` green. The push trigger left again in `bd1754a`. |

## Not verified

- No other person worked the thirty expectations out.
- No published predictions on FATURA or on Vietnamese papers were found to score.
- The threshold of 0.5 is no choice; entry 15 makes one.
- The look at 20 CORD train receipts answers for their 97 lines, not for the 900 receipts of the other splits.
- The party simulation has one shape of suppliers; the test keys' other party fields have other shapes.
