# Entry 16: the reconciliation engine

Plan entry 16. Branch `KaneNguyen03/fc-16-reconcile` from `main` at `c39b104`, after pull request 17 was merged. This log keeps the commands and what they gave; [reconcile.md](../reconcile.md) says what it means. No model ran, no picture was opened, the sealed fifteen stayed sealed, no package was added, and no engine has been run on a test case.

## The order of the work, on 31 December 2026 (UTC)

| Time         | What                                                                                                                                                                             | Commit    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 09:31        | the two Notes of the closing look at entry 15, words only                                                                                                                        | `a57e741` |
| 09:42        | **the rules, the reasons and their order, how the engine is judged, the gate, the rule for its target, threshold 5 in the plan, and 39 expectations by hand,** before any engine | `3369e81` |
| 09:43        | a helper began the second decider from section 2 of the plan and the shape of the records; done at 09:46                                                                         |           |
|              | the engine; all 39 expectations came out on its first run                                                                                                                        |           |
|              | the four rounds of records for calibration; `npm run golden` left every other file as it was                                                                                     |           |
|              | the two deciders held against each other: two rules of the engine mended by the plan's words, four expectations added                                                            |           |
| 10:29        | **the engine, the second decider and the records pushed**                                                                                                                        | `f902c7c` |
| **10:29:53** | **the first run on a reading,** calibration; the target and the floor set by the pushed rule                                                                                     |           |
|              | a hold for an unknown supplier names the rules that did not run; two columns added; no decision moved                                                                            |           |

## Commands

| Command                                     | Result                                                                                                               |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `npm run golden`                            | test, dev and every other file unchanged; `db/seed-calibration-*.sql` and `docs/golden/cases-calibration-*.json` new |
| `node tools/reconcile.ts gate`              | `evals/reconcile.gate.json`: false holds at most 30%, at least 24% without a question                                |
| `node tools/reconcile.ts judge calibration` | `evals/results/reconcile-calibration.*`; no gate missed                                                              |
| `node tools/reconcile.ts freeze`            | `evals/reconcile.frozen.json`, 55 files, found by following the imports                                              |

`core/src/index.ts` was not touched: the engine has a door of its own (`@fair-copy/core/reconcile`), and the frozen record of entry 15 stands as it was.

## Entry 10's broken engines on dev and on calibration's rounds

Decisions or reasons lost, of 70 papers on dev and of 516 in the four rounds. The right decider loses none.

| Engine                                              | Dev | Calibration |
| --------------------------------------------------- | --- | ----------- |
| 1% lost, VND                                        | 0   | 0           |
| 1% of the invoice, not of the order                 | 1   | 1           |
| 1% lost, GBP                                        | 4   | 0           |
| the name tried before the tax number                | 7   | 0           |
| the duplicate window counted from the goods receipt | 4   | 11          |
| a doubt about the order passed over                 | 4   | 13          |
| undercharges passed                                 | 4   | 15          |
| another supplier's order accepted                   | 4   | 18          |
| closed orders accepted                              | 5   | 18          |
| overcharges passed                                  | 7   | 18          |
| ordered quantity never read                         | 3   | 22          |
| an unnamed order looked up over every supplier      | 5   | 20          |
| a closed order found by total                       | 5   | 20          |
| duplicate window of 8 days                          | 6   | 20          |
| duplicates over all suppliers                       | 7   | 20          |
| cap lost, GBP                                       | 7   | 23          |
| received quantity never read                        | 6   | 25          |
| cap lost, VND                                       | 8   | 26          |
| duplicates by number only                           | 5   | 39          |
| duplicate window of 6 days                          | 5   | 39          |
| the amount's reason written as purchase order       | 11  | 33          |
| duplicates by total only                            | 5   | 42          |
| no bank rule                                        | 9   | 83          |
| no order rule                                       | 21  | 80          |
| name at any distance up to 15 letters               | 7   | 148         |
| the reason found by total left out                  | 26  | 151         |
| an exact name refused                               | 26  | 156         |
| an invoice equal to its order sent to review        | 29  | 253         |

## Each new gate seen failing

One fault planted at a time in the engine, the judge or the command, then taken out again. The tests are `evals/src/reconcile.test.ts`, `evals/src/reconciliation.test.ts` and `tools/reconcile.test.ts`.

| Planted                                                        | Tests red | The first of them                                                                          |
| -------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------ |
| an account in question clears when one reading is the record's | 5         | the engine > q03-an-account-in-question-holds-though…                                      |
| a name two letters away is found                               | 5         | a name within one letter > and ab: false                                                   |
| of two records as near the first is taken                      | 5         | the engine > q32-a-name-as-near-to-two-records                                             |
| a window of eight days                                         | 6         | the engine > q11-the-same-total-eight-days-on                                              |
| a supplier found by a reading in question counts as told       | 4         | the engine > q17-two-readings-find-two-suppliers-and…                                      |
| a duplicate that cannot be told is not said                    | 9         | the engine > q09-a-number-in-question-and-no-reading…                                      |
| a reading in question is not looked up among the numbers       | 2         | the engine > q08-a-number-in-question-and-one-readin…                                      |
| the rule comes before the level in the order of the reasons    | 6         | the engine > names the rules that did not run when the supplier cannot be told             |
| the cap of 1.00 is lost                                        | 6         | the engine > q23-more-than-the-tolerance                                                   |
| the rules that did not run are not named                       | 5         | the engine > names the rules that did not run when the supplier cannot be told             |
| a closed order passes                                          | 7         | the engine > links the earlier invoice and the order it speaks of                          |
| an order number in question counts as none printed             | 3         | the engine > q19-an-order-number-in-question                                               |
| an account missing though the record has one passes            | 2         | the engine > q05-no-account-given-though-the-record-…                                      |
| an interval counts every round as a paper                      | 3         | a figure over rounds > counts a paper once in its interval, however many rounds it has     |
| a case nobody names is not counted                             | 3         | a case that must not go through > is held by its own rule, held for something else, a look |
| the clerk who can only choose always knows                     | 2         | the clerks > who can only choose lets a copy through where neither reading is right        |
| the target is rounded down                                     | 1         | the decisions on calibration > set the gate by the rule, on calibration alone              |
| test may be decided again                                      | 1         | the frozen record > lets test be decided once, and only as frozen                          |
| every value counts as accepted                                 | 3         | the decisions on calibration > are the committed ones, and so are their tables             |

## The look, rehearsed

On a false test split in a copy outside this repository, made from calibration's first round with the real files of test written over unread. Before `freeze` the command refused and named every file that had moved. After it, `judge test` went through without a `NaN`, with the decisions of calibration's first round on all 129 papers, and a second `judge test` was refused. The rehearsal showed an interval over one supplier, which says nothing; the table says "one supplier alone" now.
