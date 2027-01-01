# Entry 19: the scorecard

Plan entry 19, test log. It begins with the six notes of the last review of pull request 21 (1 January 2027), which were mended first.

## The six notes on the two screens

| Note                              | Before                                                                                                      | Now                                                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N1, the end of "Undo"             | the button changed without a word; "Your answers are back." stood on after another tab had cleared them     | "What you cleared is gone." when an answer ends it, here or in another tab; the old sentence goes                                                                             |
| N2, two corners that lose answers | nothing was said                                                                                            | "Another tab's answers replaced yours." and "This browser does not keep your new answers. They hold until you close the page."; both are named as limits in `docs/screens.md` |
| N3, an account in doubt           | "bank account not settled", also over an account that is settled while the supplier is a guess              | "bank account may not be the supplier's", true of both                                                                                                                        |
| N4, an answer taken back          | led to the first open card                                                                                  | leads to its question, in the table to its cell, and for a column to the question about the column                                                                            |
| N5, four bends that stayed green  | the code was right and nothing held it                                                                      | each red by a test                                                                                                                                                            |
| N6, text twice as large           | two papers 15 pixels wider than a window of 390, and at 320 the queue and seven papers 4 to 85 pixels wider | none at 390 nor at 320; the run visits the two at 390 and measures all seventeen pages at 320                                                                                 |

The pages of N6 were measured before and after by one probe over the queue and all sixteen papers.

| Planted                                                            | Red | The first of them                                                                      |
| ------------------------------------------------------------------ | --- | -------------------------------------------------------------------------------------- |
| N1 the page is silent when the way back ends                       | 1   | can be undone until somebody answers, and then the page says so                        |
| N1 answers that another tab cleared are still called back          | 1   | are not called back when another tab has cleared them                                  |
| N2 answers that were never kept go without a word                  | 1   | that were never kept are not lost without a word                                       |
| N2 too much is written and never read                              | 1   | are not kept when nobody would read them again                                         |
| N3 an account that is settled is called not settled                | 1   | says of an account only what both of its doubts have in common                         |
| N4 a cell that is taken back leads to its line                     | 1   | is the one that was taken back, in the table its cell                                  |
| N4 a column that is taken back leads to its first cell             | 1   | is the one that was taken back, in the table its cell                                  |
| N5 the decision waits for every open question                      | 1   | says how many are open, and for how many the decision waits                            |
| N5 every text without a value is called unreadable                 | 1   | has a sentence of its own for each way a text is no value                              |
| N5 after a line comes the first open one                           | 1   | is the line below, and not an open one above                                           |
| N5 the way back stays when the other tab has answered              | 2   | can be undone until somebody answers, and then the page says so                        |
| browser: N5 the same                                               | 1   | two_tabs ends: waited in vain for the end of the way back                              |
| browser: N1 the same                                               | 1   | a_paper_is_released ends: 'What you cleared is gone.' is not to be seen                |
| browser: N1 answers that another tab cleared are still called back | 1   | two_tabs ends: waited in vain for the end of an old sentence                           |
| N4 taking back leads to the first open card                        | 1   | a_paper_is_released ends: what was taken back is not the question now                  |
| browser: N6 a long word in a name does not break                   | 8   | a long word in a name, text twice as large, 405 px, light: 15 px wider than the window |
| browser: N6 in question is one word                                | 1   | 320 px, queue, text twice as large: 17 px wide                                         |

Each was planted alone, in a copy, under limits. Those that begin with "browser" and the first of N4 were held against the run.

| Command                                                                        | Result                                                                   |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `npm run build`, then `uv run python tools/site_run.py --browser <a Chromium>` | 135 states, no fault, 331 seconds on a busy machine                      |
| the same with `--shots`                                                        | nine of the twelve pictures in `docs/screens/` changed: the phrase of N3 |
| `npx --no-install vitest run site tools/desk.test.ts`                          | 111 passed                                                               |
| `npm run lint`, `npm run typecheck`                                            | clean                                                                    |
