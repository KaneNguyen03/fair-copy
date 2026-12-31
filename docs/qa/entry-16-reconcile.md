# Entry 16: the reconciliation engine

Plan entry 16. Branch `KaneNguyen03/fc-16-reconcile` from `main` at `c39b104`, after pull request 17 was merged. This log keeps the commands and what they gave; [reconcile.md](../reconcile.md) says what it means. No model ran, no picture was opened, the sealed fifteen stayed sealed, no package was added, and the test cases were decided once.

## The order of the work, on 31 December 2026 (UTC)

| Time         | What                                                                                                                                                                                               | Commit               |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| 09:31        | the two Notes of the closing look at entry 15, words only                                                                                                                                          | `a57e741`            |
| 09:42        | **the rules, the reasons and their order, how the engine is judged, the gate, the rule for its target, threshold 5 in the plan, and 39 expectations by hand,** before any engine                   | `3369e81`            |
| 09:43        | a helper began the second decider from section 2 of the plan and the shape of the records; done at 09:46                                                                                           |                      |
|              | the engine; all 39 expectations came out on its first run                                                                                                                                          |                      |
|              | the four rounds of records for calibration; `npm run golden` left every other file as it was                                                                                                       |                      |
|              | the two deciders held against each other: two rules of the engine mended by the plan's words, four expectations added                                                                              |                      |
| 10:29        | **the engine, the second decider and the records pushed**                                                                                                                                          | `f902c7c`            |
| **10:29:53** | **the first run on a reading,** calibration; the target and the floor set by the pushed rule                                                                                                       |                      |
|              | a hold for an unknown supplier names the rules that did not run; two columns added; no decision moved                                                                                              |                      |
| from 10:31   | the labels of test's 71 cases counted by language, by outcome and by how the supplier stands on record, to write the expectations ([test-looks.md](../evals/test-looks.md)); no engine run on them |                      |
| 10:42, 10:44 | calibration judged, the gate and the frozen record; the second commit mends the layout of two JSON files                                                                                           | `db8e5e3`, `5d573d3` |
| until 13:29  | the second reading of `5d573d3`: three readers who had not seen the design, and one who tried to refute them, on calibration alone                                                                 |                      |
| 13:38        | **the mended rules on the page and 28 expectations, 24 of them red**                                                                                                                               | `2606c0b`            |
| 13:38        | a second helper began to bring the second decider to the mended sentences; done at 13:42, after one of them was made clear                                                                         |                      |
| 14:14, 14:21 | the engine and the judge mended, calibration judged once more, the look rehearsed, faults planted, frozen anew; then words                                                                         | `9388603`, `9e86acc` |
| until 15:29  | the reading of that mend: two fresh readers, and a third who tried to refute them, on calibration alone; one hole that the mend had opened                                                         |                      |
| 15:35        | 13 expectations on an account at a bank of two letters, 7 of them red                                                                                                                              | `9491482`            |
| 16:01, 16:04 | the engine mended a second time, the words that say how a figure of test is read, the way of a missed gate walked to its end, frozen anew; then one sentence                                       | `7c2dbe5`, `a080f7a` |
| **16:35:50** | **the look: the 71 test cases decided once,** from `a080f7a`                                                                                                                                       |                      |
| 16:37        | both files committed and pushed as they came                                                                                                                                                       | `95db0ab`            |
| from 16:37   | the file of decisions read paper by paper, the page, and the pages that spoke of the look as still to come                                                                                         | the next commits     |

## Commands

| Command                                     | Result                                                                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `npm run golden`                            | test, dev and every other file unchanged; `db/seed-calibration-*.sql` and `docs/golden/cases-calibration-*.json` new        |
| `node tools/reconcile.ts gate`              | `evals/reconcile.gate.json`: false holds at most 30%, at least 24% without a question                                       |
| `node tools/reconcile.ts judge calibration` | `evals/results/reconcile-calibration.*`; no gate missed                                                                     |
| `node tools/reconcile.ts freeze`            | `evals/reconcile.frozen.json`, 60 files since the second reading, 55 before; the modules are found by following the imports |

Every file that `judge calibration` reads was listed by a hook on the reading of files and modules: 53, of which the record holds 52. The other is the file of decisions that the command has just written.

`core/src/index.ts` was not touched: the engine has a door of its own (`@fair-copy/core/reconcile`), and the frozen record of entry 15 stands as it was.

## After the second reading

**Paper by paper against `5d573d3`,** on all 516, with a script that keeps the whole of every decision: for the merge, for A alone, for B alone, for the true values and after each clerk's answers.

| What                                                                | The merge | A alone | B alone | True values and right answers | The clerk who can only choose |
| ------------------------------------------------------------------- | --------- | ------- | ------- | ----------------------------- | ----------------------------- |
| decisions, rules, levels, states, questions, rules named as not run | 0 moved   | 0       | 0       | 0                             | 0                             |
| papers with another text of what the paper says                     | 100       | 16      | 81      | 0                             | 0                             |
| papers with another text of what the record says                    | 54        | 6       | 37      | 0                             | 1, `generated-000360` round 1 |

`gate` writes the same 30% and 24%. Of the tables only the columns by supplier, the tables by layout and the line on the cases are new; every figure that stood there stands as it did.

**The two deciders.** The second helper was given the page's section on the rules, the decider as it stood, the new shape of a paper and one sentence on the name of a look that waits for a total; no engine, no test, no case. It worked in a folder of its own and wrote down fifteen choices. One of them showed that the page was unclear: whether an unreadable account holds when no supplier is found. The page was mended and the helper followed it. The mark for an account without a bank was written "no bank" on the page then and is "(no bank)" now, so that nobody takes it for a bank's name; two expectations name it and were changed with it, and the second decider keeps the first form, which decides nothing. 438 of the 586 papers alike, 144 without an account, four with a closed order, as before. Of 20,000 papers changed at random 15,397 alike, 4,327 without an account, 276 with a closed order, and no other kind. With 4,000 drawn before and double blanks left in a changed name, 20,000 had been red: "penwick & dale" without its "&" has two blanks, which the second decider closes and the engine, which gets its names normalised, does not.

**The first run's engine under the frozen judge** (`f902c7c` for `core/src/reconcile.ts` alone): the cases that are not held and not named are none for the merge, 39 for A alone, 30 for B alone and 21 for each way of the clerk who can only choose; the frozen engine has 0, 0, 5, 0 and 1. That is what the mend after the first run moved.

**How often a gate is missed by chance** was reckoned exactly, by adding up one paper after another, not drawn. If papers are alike: 47 papers that are each falsely held at 48 in 219, missed at 15 or more, 0.074 or one time in 14; 71 papers that are each decided without a question at 163 in 516, missed at 17 or fewer, 0.102 or one time in 10. With one supplier to a part: test's parts as golden.md tells them (10, 15 and 21 English papers; 8 and 7 Vietnamese ones with a name one letter off, 3 with a tax number, 7 on no record), each part drawn from the papers of one calibration supplier in that part, over the twelve ways to give out the parts: 0.170 for the false holds, 0.182 for the floor, 0.317 for at least one of the two. If the supplier who is found by its name alone reads like the one whose name is always in question, the floor is missed more often than not (0.54); with either of the others, less than one time in a hundred.

## After the reading of the mend

**Paper by paper against `9e86acc`,** on all 516, by the same script: for the merge no decision, rule, level, state, question or word of a reason moved, nor for A alone, on the true values or after any clerk's answers. For B alone the decisions and all that a table counts are the same too; 18 of its reasons show the record's IBAN in small letters now, since the account that B gives there is no IBAN. `judge calibration` wrote both files byte for byte as they were, and `gate` the same 30% and 24%.

**Accounts drawn against the page's sentence:** the third reader's script, 5,120 pairs of a printed account and a record over 16 banks. The page's own sentence, worked out apart from the engine, says match for 80 and hold for 5,040; the engine and the second decider say the same on every one. At `9e86acc` the engine matched 35 that the page holds.

**The two deciders** on 20,000 papers changed at random, with banks of two letters among the changes: 15,390 alike, 4,314 without an account, 296 with a closed order, no other kind. The second decider was not touched.

**What both readers may miss,** tried on the true values of the 516 papers with one value taken away from both readers and right answers after it: the tax number, 72 of the 164 cases not held by their own rule; the name, 39; both, none, since the clerk is asked for both; one of them with the other in question, none; the account, the invoice number, the date, the total or the order number, none. No paper ended in a match that is none.

**The way of a missed gate, walked once** in a copy outside this repository, with the false split that misses its target (31.8%):

| Step                                       | `tools/reconcile.test.ts`                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| test decided, the gate not listed          | red: one gate missed, none listed                                                              |
| in `evals/misses.json` with another figure | red                                                                                            |
| with the figure that the command prints    | red: no line of the plan has it                                                                |
| a line in the plan with the name alone     | red                                                                                            |
| that line with the figure                  | red: the first paragraph of the page does not have it                                          |
| the first paragraph with name and figure   | **green;** `table test` still makes the same table, and nothing of the frozen record has moved |
| a second gate listed that is met           | red                                                                                            |

At the first try the walk was green from the fifth step on, and it had been green with a wrong figure: the test compared names alone and never read the page. It compares the figures now, in the order the command prints them, and reads the first paragraph. In the whole of Vitest this one test alone turns red when test is decided and a gate is missed; the others that are red on the false split are red before the look too, since its keys are not test's.

## Entry 10's broken engines on dev and on calibration's rounds

Decisions or reasons lost, of 70 papers on dev and of 516 in the four rounds. The right decider loses none. Run again after the second reading: the same in every row.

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

One fault planted at a time in the engine, the judge or the command, then taken out again; the second time in a copy outside this repository. The tests are `evals/src/reconcile.test.ts`, `evals/src/reconciliation.test.ts` and `tools/reconcile.test.ts`. The 19 of the first round were planted again after the second reading; the counts are those of the second time.

| Planted                                                        | Tests red | The first of them                                                                          |
| -------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------ |
| an account in question clears when one reading is the record's | 7         | a paper as it is printed > p11-the-readers-differ-on-the-bank                              |
| a name two letters away is found                               | 5         | a name within one letter > and ab: false                                                   |
| of two records as near the first is taken                      | 5         | on true values > the engine gives every decision and reason of dev and the rounds          |
| a window of eight days                                         | 6         | the engine > q11-the-same-total-eight-days-on                                              |
| a supplier found by a reading in question counts as told       | 4         | the engine > q17-two-readings-find-two-suppliers-and…                                      |
| a duplicate that cannot be told is not said                    | 10        | the engine > q09-a-number-in-question-and-no-reading…                                      |
| a reading in question is not looked up among the numbers       | 3         | the engine > q08-a-number-in-question-and-one-readin…                                      |
| the rule comes before the level in the order of the reasons    | 8         | a paper as it is printed > p22-the-same-and-the-name-in-question                           |
| the cap of 1.00 is lost                                        | 7         | the engine > q23-more-than-the-tolerance                                                   |
| the rules that did not run are not named                       | 5         | the engine > names the rules that did not run when the supplier cannot be told             |
| a closed order passes                                          | 8         | the engine > links the earlier invoice and the order it speaks of                          |
| an order number in question counts as none printed             | 6         | a paper as it is printed > p16-an-order-number-unreadable                                  |
| an account missing though the record has one passes            | 2         | the engine > q05-no-account-given-though-the-record-…                                      |
| an interval counts every round as a paper                      | 3         | a figure over rounds > counts a paper once in its interval, however many rounds it has     |
| a case nobody names is not counted                             | 3         | a case that must not go through > is held by its own rule, held for something else, a look |
| the clerk who can only choose always knows                     | 2         | the clerks > who can only choose lets a copy through where neither reading is right        |
| the target is rounded down                                     | 1         | the decisions on calibration > set the gate by the rule, on calibration alone              |
| test may be decided again                                      | 1         | the frozen record > lets test be decided once, and only as frozen                          |
| every value counts as accepted                                 | 3         | the decisions on calibration > are the committed ones, and so are their tables             |

**For what was mended after the second reading,** 17 more. One of them, the keys of CORD and FATURA left outside the frozen record, turned nothing red at first: the copy still had the old record, which did not hold them, and the test goes through what the record holds. It asks for the new files by name now, and the fault was planted again beside the new record.

| Planted                                                       | Tests red | The first of them                                                                                                      |
| ------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------- |
| the bank is dropped from the paper's account                  | 9         | a paper as it is printed > p01-the-sort-code-and-the-number-of-the…                                                    |
| blanks are dropped, so a number alone can swallow a bank code | 8         | a paper as it is printed > p02-another-sort-code                                                                       |
| a paper without a bank is compared by its number              | 3         | a paper as it is printed > p03-no-bank-on-the-paper                                                                    |
| the bank's name is not compared                               | 3         | a paper as it is printed > p06-the-bank's-name-and-the-number-of-t…                                                    |
| an unreadable value counts as absent                          | 7         | a paper as it is printed > p12-an-account-unreadable-to-both                                                           |
| the paper's long dash is kept                                 | 4         | a paper as it is printed > p24-the-number-of-an-earlier-invoice-pr…                                                    |
| the long dash of an order number is kept                      | 3         | a paper as it is printed > p25-an-order-number-printed-with-a-long…                                                    |
| dashes are not folded at all                                  | 6         | a paper as it is printed > p24-the-number-of-an-earlier-invoice-pr…                                                    |
| a text that is no value is called nothing                     | 6         | a paper as it is printed > p19-a-text-that-is-no-account                                                               |
| no supplier found is told as no account                       | 1         | a paper as it is printed > p22-the-same-and-the-name-in-question                                                       |
| several that fit are told as nobody                           | 1         | a paper as it is printed > p23-a-name-that-fits-two-records                                                            |
| the doubtful quantity is looked for under its old name        | 2         | a paper with a doubtful value among those the rules need > is found by the names that the list of doubtful values uses |
| a match that is none has no gate                              | 1         | a case that must not go through > misses each line of the gate by name                                                 |
| only at once, not after the answers                           | 1         | a case that must not go through > misses each line of the gate by name                                                 |
| the keys of CORD and FATURA stand outside the record          | 1         | the frozen record > holds the gate, the records, the readings and the keys as they are                                 |
| an account in question without a supplier passes              | 7         | a paper as it is printed > p21-an-account-in-question-and-no-suppl…                                                    |
| core/package.json stands outside the record                   | 1         | the frozen record > holds the gate, the records, the readings and the keys as they are                                 |

**For the second mend and the missed gate,** 8 more.

| Planted                                                      | Tests red | The first of them                                                      |
| ------------------------------------------------------------ | --------- | ---------------------------------------------------------------------- |
| a printed account is folded when it begins like an IBAN      | 7         | a paper as it is printed > p26-the-first-digits-of-the-number-have…    |
| both are compared without their blanks                       | 7         | a paper as it is printed > p08-a-longer-number-alone-that-ends-lik…    |
| the record is compared as it is written alone                | 48        | a paper as it is printed > p09-an-iban-is-compared-alone               |
| the record is compared without its blanks alone              | 6         | a paper as it is printed > p01-the-sort-code-and-the-number-of-the…    |
| one reading is the record's when the blanks are gone         | 1         | a paper as it is printed > p37-no-reading-is-the-record's              |
| the record is shown without its blanks beside a printed bank | 2         | a paper as it is printed > p28-the-record-has-no-blank-after-the-b…    |
| an IBAN on record is shown as it is written                  | 3         | a paper as it is printed > p35-another-iban-is-shown-as-the-printe…    |
| the figure of a missed gate is not compared                  | 1         | a case that must not go through > misses each line of the gate by name |

## The look, rehearsed

Twice, each time in a copy outside this repository that was removed afterwards by its path, with a false test split made from calibration's first round and written over the real files of test unread.

**Before the first freeze:** 129 papers. `judge test` was refused until `freeze` had run, and named every file that had moved; then it went through without a `NaN`, with the decisions of calibration's first round; a second `judge test` was refused. It showed an interval over one supplier, which says nothing; the table says "one supplier alone" now.

**After the second reading,** since the judge had changed: 71 papers, 46 English and 25 Vietnamese, and 86 cases, of which 15 have no key.

| What was tried                                   | What came                                                                                                                                                                                                         |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| before `freeze`                                  | refused, with every moved file by name; nothing written                                                                                                                                                           |
| frozen                                           | through at the first try, no `NaN`; "86 cases: 71 with a reading, 0 without one, 15 sealed and left out." and "Gates missed: threshold 5, false holds, 31.8%."; all 71 decisions are those of calibration's round |
| a second look                                    | refused, "decided once"                                                                                                                                                                                           |
| the engine throws on one paper                   | nothing written; mended, refused as not the frozen one; frozen anew, decided                                                                                                                                      |
| the table throws after the decisions are written | the decisions are there and whole; `judge test` is refused; `table test` with the mended code makes the table, byte for byte the one of the undisturbed look                                                      |
| the writing breaks off half way                  | the cut file keeps its first name, `.part`; the command writes nothing over it; moved aside, test is decided                                                                                                      |

The false split misses its target for false holds, so the line on a missed gate was seen at work. It is no forecast: its papers were picked from one round so that every kind of case is there.

## The look

Before it, at 16:35:45 UTC: the worktree clean at `a080f7aab385cbc481ac8d5a1085135457ead45d`, the same as the branch on GitHub; the frozen record with the SHA-256 `6f1a50f9a716`; `moved()` empty; no `reconcile-test.json`, no `reconcile-test.md` and no `.part` of either; Node 26.13.1.

```text
$ node tools/reconcile.ts judge test
86 cases: 71 with a reading, 0 without one, 15 sealed and left out.
Gates missed: none.
```

It began at 16:35:50.9 and ended at 16:35:53.5 with exit code 0, at the first try. SHA-256 of what it wrote: `reconcile-test.json` `0e5ac63bd8e3`, `reconcile-test.md` `9099a550cfbc`. Both went into a commit of their own, `95db0ab`, and were pushed before a sentence was written about them.

**What was read afterwards** is the file of decisions alone: what each paper's case is, what it was decided at once and why, what it waits for and how it ends after right answers. The counts of the page come from it by two short scripts outside this repository. No picture, no key and no reading of test was opened, and nothing else was run on test: no other setting, not the second decider and no broken engine. CI decides the cases again and compares them with the file.

## After the review

The review of `01a1fd7` passed with conditions: one Should-fix and five Notes. All six were reproduced and mended; the engine, the frozen record and `evals/results/` did not move, and nothing was run on test but the committed test itself.

**B's lead,** counted from calibration's committed readings by whether the case has its seller on record, by a script outside this repository; the reviewer and the coordinator counted the same.

| Calibration, at once                   | Papers | The merge | A alone | B alone |
| -------------------------------------- | ------ | --------- | ------- | ------- |
| decided rightly, English, no record    | 83     | 59        | 83      | 82      |
| decided rightly, Vietnamese, no record | 65     | 19        | 65      | 65      |
| decided rightly, English, on record    | 249    | 195       | 211     | 203     |
| decided rightly, Vietnamese, on record | 119    | 61        | 70      | 58      |

**What the test holds since then.** Each fault was planted in a copy outside this repository, and `tools/reconcile.test.ts` run as it was before the review and as it is since: the first with the whole file, the other three on the 20,000 random papers.

| What was planted                                                                       | Before                 | Since             |
| -------------------------------------------------------------------------------------- | ---------------------- | ----------------- |
| `evals/results/reconcile-test.json` taken away                                         | green, 13 tests for 16 | red: no such file |
| the engine's window for duplicates is a day too long where the paper prints no account | green                  | red               |
| the engine makes a second copy a look and no hold there                                | green                  | red               |
| the second decider passes a wrong amount there                                         | green                  | red               |

The two deciders on the 20,000 random papers: 15,390 alike, 4,292 without an account, 296 with a closed order, 22 with both, and no other kind. Until then the 22 stood among the 4,314 without an account. A first version of this mend gave such a paper an account before it compared, and stayed green with the first of these faults; the engine is now asked on the paper as it is.

## After the closing look

Written in the first commit of entry 17. The rewritten comparison had taken the engine's decision from the level of its reasons and dropped the decision that `reconcile` returns. An engine that returned a match over a reason that says "look" stayed green in it. The test takes the engine's own decision again wherever no reason was left out, and the one that reads every decision and reason of dev and the four rounds with it. Where the reason for a missing account is left out the decision is still worked out, so on every paper the engine's word is also held against the worst of its own reasons.

| The engine returns "auto-accepted", with its reasons unchanged, for                                 | The test before | The test now |
| --------------------------------------------------------------------------------------------------- | --------------- | ------------ |
| a total in euro outside its order                                                                   | green           | red          |
| a total in euro that fits no order, on a paper without an account whose supplier has none on record | green           | red          |
| a look for a missing account, on a paper in euro whose supplier has one on record                   | green           | red          |
| a total in euro outside its order, on a paper without an account whose supplier has none on record  | green           | **green**    |

The last is a limit of the draw and not of the comparison: among the 20,000 random papers there is none of that kind, since a paper that prints no account here is mostly a Vietnamese one, and those name no order.
