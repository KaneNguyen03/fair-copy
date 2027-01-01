# Entry 20: the gallery and "how it works"

Plan entry 20, test log. It begins with the count that the scorecard owed.

## What one reader alone could let pass

The order: the rule, the command and a second count by other code were committed and pushed in `5a6ff9a` at 22:12 UTC on 1 January 2027, with tests on made values and without a run on a reading. The first run began at 22:13. The rule stands in [merge.md](../merge.md#one-reader-alone), the outcome beneath it and in [alone-calibration.md](../../evals/results/alone-calibration.md). Nothing in the code or the rule was changed after the first run.

| Command                                                                                                       | Result                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `node tools/alone.ts`                                                                                         | 42 rows: six scores, by one threshold for all papers and by one for each source                                             |
| `uv run python tools/alone_again.py`                                                                          | 42 rows counted again from the keys, the predictions and the features, none of them otherwise; 54 seconds on a busy machine |
| `npm run scorecard -- page`                                                                                   | the page's file with the count beside calibration's figures of both                                                         |
| `npx --no-install vitest run tools/alone.test.ts tools/scorecard.test.ts site/src/screens/scorecard.test.tsx` | 77 passed                                                                                                                   |
| `uv run python -m pytest tools/test_alone_again.py`                                                           | 5 passed                                                                                                                    |

**Against the reviewer's figures.** The reviewer of pull request 23 had 75.8%, 82.2%, 34.4% and 3.6% for A, drawn and read on the same papers; here these are 70.6%, 78.8%, 14.2% and 3.6%. Four meanings of a fault were tried after the count. With a value in a line that the key does not have left out of the faults, all four come out to the digit. For B neither finds a threshold.

**Told by group since.** That 279 of A's 296 faults on our papers stand on the 46 Vietnamese invoices was first found by a script after the count. The coordinator asked for it on the page, so the command counts our four groups now and the second count does too. No row of the first count moved by it.

| Planted                                                       | Red | The first of them                                                      |
| ------------------------------------------------------------- | --- | ---------------------------------------------------------------------- |
| three in a hundred may be at fault                            | 3   | as low as it lets most right values pass with one fault in fifty       |
| a threshold goes through values of one score                  | 2   | as low as it lets most right values pass with one fault in fifty       |
| the first stretch with too much at fault ends the search      | 1   | past a stretch where too much is at fault, when more right ones follow |
| a part helps to draw its own threshold                        | 1   | is read by the threshold of the other parts, and never by its own      |
| the groups come by name and not by size                       | 1   | keep a group whole, and give the next to the smallest of its source    |
| a part is the fullest and not the emptiest                    | 1   | keep a group whole, and give the next to the smallest of its source    |
| a source's own threshold is drawn on all papers               | 1   | is drawn on its own source when that is asked, and read there alone    |
| the second of B's scores is taken for its opening             | 1   | are the ones its features name                                         |
| second count: a value in a line that is not there is no fault | 1   | test_every_row_of_the_report_is_counted_again                          |
| second count: a made-up value is no fault                     | 1   | test_every_row_of_the_report_is_counted_again                          |
| the command does not look whether A keeps the 2%              | 1   | A alone, when it keeps the 2% by one of its scores                     |
| the command does not look whether B lets anything pass        | 1   | B alone, when it lets a value pass by one of its scores                |
| nearly as much goes without a word                            | 1   | one reader alone that could let nearly as much pass on one source      |
| other values are compared                                     | 1   | one reader alone that was counted on other values                      |
| the page shows the figures of all papers' threshold by source | 1   | give one reader alone by one threshold, and each source by its own     |
| calibration's share on receipts stands alone in the fold      | 1   | gives what one reader alone could let pass, source by source           |
| B's papers without a reading are test's                       | 1   | names B's papers without a reading wherever B alone stands             |

The third last was green at first, since nothing held a source to its own threshold; a test does now. Each was planted alone, in a copy, under limits. Where the command was bent, its files were made again first for the second count.

**Not done yet.** The scorecard's pictures 13 to 17 show the sentence of entry 19. They are taken again with the two new screens.
