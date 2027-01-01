# Entry 26b: a receipt's additions

Plan entry 26b. Branch `KaneNguyen03/fc-26b-additions` from `main` at `74f5431`. [metrics.md](../metrics.md), "A receipt's additions", says what the rule is and why. No model ran, neither reader read anything, and no key, prediction, result or frozen record of before moved by a byte. Test was counted once, on 1 January 2027, after two reviews of the rule, the code and both counts (below).

## What had been seen before the rule was written

- Entry 15 had read the accepted faults of CORD on both splits, value by value, and published that 10 of 15 on calibration and 13 of 18 on test are sub-items. The plan's note of this entry says so too. So the rule is a correction of the key, and the scorer's figure leads.
- The rule was written from the labels of CORD's train and validation files and from reason. Test's file of labels was not opened. After the third form stood, a search of `docs/` for sentences that may move printed those of entry 15 on test's receipts; nothing was changed after it but what the coordinator asked to settle.

## The order of the work, on 1 January 2027 (UTC)

| Time  | What                                                                                                                                                                                  | Commit    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 14:20 | the first form written down, then tried on calibration: a line had to be free of any value that the label lacks. It told none of B's lines, whose form has a unit price on every line | none      |
| 14:22 | the second form: value by value, and a count could tell a line. The additions of a strange receipt then told up to 12 lines of the merge                                              | none      |
| 14:23 | **the third form: only a price tells a line.** The design went to the coordinator with all three                                                                                      | none      |
| 14:32 | **the rule and 25 expectations by hand, pushed before the code,** all red against a stub                                                                                              | `873ee6e` |
| 14:44 | the key of calibration, the correction, the command, the second count, and calibration's figures                                                                                      | `1481de3` |
| 14:48 | a phrase in a test replaced, and the key kept from the formatter                                                                                                                      | `8d835c4` |

**Where the design said more than was so:** with three strange receipts it gave 0 to 2 lines. Over every other receipt it is 1.5 on average and 6 at most for the merge, below.

## Commands

| Command                                                                                    | Result                                                                                                 |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `npm run additions -- calibration`                                                         | the key of 18 receipts with 50 additions, and `evals/results/additions.json` and `.md`                 |
| `PYTHONPATH=batch/src uv run python -m fair_copy_batch.golden.recount --split calibration` | the same counts for nine readers, from the labels; the key says what the labels say on all 18 receipts |
| `npx --no-install vitest run evals/src/additions.test.ts tools/additions.test.ts`          | the 27 expectations, the order of the lines, the lock on test, and the count made again                |
| `uv run pytest batch/tests/test_additions.py`                                              | the maker on invented receipts, the key, and the second count from the key                             |

## Calibration

The table is [evals/results/additions.md](../../evals/results/additions.md). In short, for the merge on CORD: 15 of 503 accepted values count as faults, and at least 10 of these are printed on the receipt as additions, for which our key has no place. Entry 15 had found ten by hand. They stand on six receipts: `cord-valid-0036` 1, `-0053` 4, `-0071` 2, `-0084` 1, `-0091` 1 and `-0099` 1. Five stay: a line on `-0041` that the reader gives twice, a 1 on `-0093`, a wrong amount on `-0005`, and on `-0021` and `-0096` a value where the paper has none.

- **What the rule cannot tell.** 36 of the 50 additions have no price in the label. Of the lines that stand where such an addition is, over seven readers, one gives no value that the label lacks (counted by a script outside the repository).
- **What a misread item costs:** one of the 14 priced additions for B, none for the other readers.
- **A strange receipt's additions** tell 1.5 lines of the merge on average and 6 at most, against 13 with its own, and 0.5 and 3 accepted faults would leave, against 10. Free additions look alike: a nought tells less than a price.
- **No reader that repeats the item's own price wins:** 35 such lines of the merge, 23 of B's, none told.

## The second count

`fair_copy_batch.golden.recount` is written from the words of the rule. It reads CORD's labels itself, with the spike's parser of amounts and not the normalisers of `core`, tries every way to give additions to lines instead of the assignment, and takes from the scorer only the list of made-up lines with the item above each. Lines told, at a price, at nought, values that leave, values the label lacks, lines more without the place, and accepted faults that leave are the same for all nine readers. It is another program by the same author.

## Found while building

- **A side figure hung on the order of the lines.** 1,500 random receipts with their lines and additions shuffled gave the same figures but for one, the additions that stand under another item. It was defined anew: how many lines more would be told if the place did not matter.
- **The lock of "counted once" hung on the key.** A run that broke between the key and the count would have locked test with nothing counted. It hangs on the result now.
- **An invented phrase in a test was the text of a line on two receipts.** It was pushed in `1481de3` and replaced in `8d835c4`. It was made up for the test and not taken from a label.

## Each rule seen failing

One fault planted at a time in a copy, in a group with at most 2 GB and a limit on time.

| Planted                                                               | Tests red | The first of them                                                                |
| --------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------- |
| a count alone tells a line                                            | 3         | expectation a05                                                                  |
| a value that contradicts the label is passed over                     | 2         | expectation a06                                                                  |
| the place does not matter                                             | 3         | expectation a08                                                                  |
| an addition answers for every line at its price                       | 7         | expectation a07                                                                  |
| a nought is no price                                                  | 12        | expectation a01                                                                  |
| a value that the label lacks leaves the faults too                    | 3         | expectation a02                                                                  |
| a value that the label lacks does not keep the paper from being whole | 3         | expectation a02                                                                  |
| a told line stays among the lines given                               | 12        | expectation a01                                                                  |
| a count nobody can read is passed over                                | 1         | expectation a21                                                                  |
| of two ways the one that tells more lines is taken                    | 1         | expectation a19                                                                  |
| values left over decide nothing                                       | 2         | expectation a26                                                                  |
| of two equal lines the accepted one leaves                            | 2         | expectation a13                                                                  |
| the order of the lines decides between lines and values               | 4         | expectation a11                                                                  |
| test can be counted twice                                             | 2         | the count made again                                                             |
| the scorer's own half is the corrected one                            | 1         | the count made again                                                             |
| a published figure is changed by hand                                 | 1         | the count made again                                                             |
| the rule moves after the count                                        | 1         | the count made again                                                             |
| the key holds the label's text                                        | 4         | test_an_addition_hangs_under_its_item_and_holds_its_numbers_alone                |
| a number too large for a price stays                                  | 1         | test_a_price_that_nobody_can_settle_has_no_value[a number too large for a price] |
| of two prices one is taken                                            | 1         | test_a_price_that_nobody_can_settle_has_no_value[two prices]                     |
| an addition hangs under the next item                                 | 1         | test_an_addition_hangs_under_its_item_and_holds_its_numbers_alone                |
| the second count lets a count tell                                    | 1         | test_a_second_count_from_the_words_of_the_rule_gives_the_same[calibration]       |

## After the review

An independent review of `f90e3d6` passed with conditions: no Blocker, two Should-fix and five Notes, none of them about the rule. Fifteen receipts of the reviewer's came out as written down beforehand, and a program of their own tells the same lines on every receipt of calibration. Each point was made to happen here first, and all are mended in `eac837f` and `4230c59`. Test was still not counted.

**The one look, rehearsed.** In a copy calibration's receipts stood in test's place, with their key, labels and readings. Test's own key of CORD and its readings were replaced there by a script that shows nothing of them, and its labels were never in the copy.

| What happened                                                               | At `f90e3d6`                                                | Now                                                                                          |
| --------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| stopped after the key of test, then `additions -- calibration`              | test counted and written                                    | refused: "`evals/additions/cord-test.json` is there and test is not counted"                 |
| test counted, then a count may tell a line, then `additions -- calibration` | 38 told lines written over 13 for the merge, without a word | refused: "test was counted with another `evals/src/additions.ts`", and the file is as it was |
| the key of test lies there without a count, and the tests run               | 77 lines with a figure of test in the output                | one test red in Vitest and one in pytest, each with the name of the file and no figure       |
| `additions -- test` after the broken run, and once more                     |                                                             | counted once, then refused; every test green, and the second count the same                  |
| `additions -- calibration` beside a counted test                            | test counted again                                          | the file comes out byte for byte                                                             |

- **The sealed.** The second count broke on a receipt that our key does not have and whose label cannot be read. So it had read those labels; the sealed ones of test would have been among them. It passes them by now.
- **The last way to break a tie,** turned round, left every test green. Expectation a27 holds it.
- **A discount on an addition** was written into the key and would have divided the programs. It stands on none of the 900 receipts. The maker passes it by and says how many there were.
- **"At least".** Of the lines that stay made up, as many as 31 of the merge's 91 may be additions without a price, 24 of A's 47 and 21 of B's 45. The reviewer has 27 for A: three more lines stand under items whose additions all have a price, and give another one (`cord-valid-0004`, `-0036`, `-0047`). One of the merge's five accepted faults that stay is such a line, on `cord-valid-0093`.
- **The names.** "17 of 195 names" had counted names that an item has on the same receipt, and validation with train. It is 14 of 191 on train, letters and figures compared, as the reviewer has it, and 14 of 203 with validation.

**What moved in `additions.json`:** the hash of the maker and of the expectations; the hash of the command is out, since the command is no part of the rule; and each reader has one number more, `mayBeWithoutAPrice`. Every other number is as it was, and the key of calibration is byte for byte the same.

| Planted                                                                    | Tests red | The first of them                                                   |
| -------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------- |
| calibration's command counts every split                                   | 1         | counts the split that is asked for and takes the other as it stands |
| the other split is dropped                                                 | 2         | counts the split that is asked for and takes the other as it stands |
| a key of test without a count is passed over                               | 2         | does not count test by asking for calibration after a broken run    |
| another rule than the one test was counted with is passed over             | 3         | refuses calibration once test was counted by another rule           |
| test is counted beside a calibration by another rule                       | 1         | does not count test beside a calibration by another rule            |
| test can be counted twice                                                  | 1         | refuses test once test was counted by another rule                  |
| of two ways the one with money is taken                                    | 1         | expectation a27                                                     |
| the maker writes a discount                                                | 1         | test_a_discount_on_an_addition_is_passed_by                         |
| the second count reads a receipt that our key lacks                        | 1         | test_the_second_count_does_not_read_a_receipt_that_our_key_lacks    |
| the second count counts a split that was not counted                       | 1         | test_nothing_is_counted_again_that_was_not_counted                  |
| lines that may be additions without a price are counted with the told ones | 1         | are none that is told, and no more than there are such additions    |

The last one was green at first. No told line of calibration stands beside such an addition, so the committed count cannot hold it. It has a test of its own now.

## Test, counted once

A second review passed `4230c59` with two Notes, and the coordinator gave the word. On a clean tree at that commit, on 1 January 2027 (UTC):

| Time                 | Command                                                                             | Result                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 17:36:38 to 17:37:32 | `npm run additions -- test`                                                         | the key of 8 receipts with 14 additions, and the count of five readers                                     |
| until 17:37:43       | `PYTHONPATH=batch/src uv run python -m fair_copy_batch.golden.recount --split test` | "the same" for all five readers; on no receipt do the labels give other additions than the key             |
| 17:39                | the commit                                                                          | `ed1d324`: key, results and the line of `test-looks.md` as they came, before a word was written about them |

Calibration's half of the file and the three hashes of the rule came out as they were. Nothing of the rule, the command or a key was changed after it.

**What came.** On CORD's test receipts 18 of 192 accepted values of the merge count as faults, and at least 13 of these are printed on the receipt as additions, for which our key has no place. Entry 15 had found 13 by hand, and the rule's stand on the same receipts in the same numbers: `cord-test-0016` 6, `-0029` 4, `-0078` 2, `-0089` 1. The five that stay are three wrong values and two given where the paper has none, on `-0000`, `-0071` and `-0097`. The tables are in [results.md](../evals/results.md#a-receipts-additions).

- **What the rule cannot tell.** 6 of the 14 additions have no price in the label. Of the lines that stay made up 3 of the merge's 50 may be such additions, none of A's 27 and 3 of B's 22.
- **A strange receipt's additions** tell 0.7 lines of the merge on average and 2 at most, against 8 with its own, and 0.4 and 2 accepted faults would leave, against 13.
- **A reader that repeats the item's own price** wins nothing here either: 7 such lines of the merge and 2 of B's, none told.
- **Only A's papers and those of the perfect words move:** 14 of 42 wholly right and 16 with the additions told, 23 and 27. Each told line of B, and so of the merge, also has a unit price that the label lacks, and that stays a fault.

**The pages were written after that.** The sentence that CORD "would still miss, with 2.8%" had stood in the README and in [merge.md](../merge.md) since entry 15. It was the corrected share standing alone, and it is gone.

**The two Notes** are about what the command does not notice. Nothing is mended after the look, so they stand as limits, the first two in [metrics.md](../metrics.md) too:

- A file of the rule that was not on the list when test was counted is not noticed: only the hashes of the three that were there are held.
- The maker of the key, started by itself, prints how many receipts and additions a split's labels hold. `tools/additions.ts lines test` prints which lines the scorer calls made up, which follows from published files.
- How many discounts on an addition the maker passed by is printed and held by no test. It was none on test.

## Not checked

- Whether CORD's own labels of additions are right. Nobody held them against a picture.
- Whether a line under the right item at the right price has the addition's name: no key holds a name.
