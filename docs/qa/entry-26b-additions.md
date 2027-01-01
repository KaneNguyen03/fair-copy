# Entry 26b: a receipt's additions

Plan entry 26b. Branch `KaneNguyen03/fc-26b-additions` from `main` at `74f5431`. [metrics.md](../metrics.md), "A receipt's additions", says what the rule is and why. No model ran, neither reader read anything, and no key, prediction, result or frozen record of before moved by a byte. **Test is not counted yet.** The rule, the code and both counts go to an independent reviewer first.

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
| `npx --no-install vitest run evals/src/additions.test.ts tools/additions.test.ts`          | the 26 expectations, the order of the lines, and the count made again                                  |
| `uv run pytest batch/tests/test_additions.py`                                              | the maker on invented receipts, the key, and the second count from the key                             |

## Calibration

The table is [evals/results/additions.md](../../evals/results/additions.md). In short, for the merge on CORD: 15 of 503 accepted values count as faults, and 10 of these are printed on the receipt as additions, for which our key has no place. Entry 15 had found ten by hand. They stand on six receipts: `cord-valid-0036` 1, `-0053` 4, `-0071` 2, `-0084` 1, `-0091` 1 and `-0099` 1. Five stay: a line on `-0041` that the reader gives twice, a 1 on `-0093`, a wrong amount on `-0005`, and on `-0021` and `-0096` a value where the paper has none.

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

## Not checked

- Test. The command is `npm run additions -- test`. Its way was tried on calibration, and the maker of the key on the 800 receipts of train: 321 additions, each under an item, none with two texts in one place.
- Whether CORD's own labels of additions are right. Nobody held them against a picture.
- Whether a line under the right item at the right price has the addition's name: no key holds a name.
