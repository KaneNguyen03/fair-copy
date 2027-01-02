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

## The scorecard

The design went to the coordinator as one page with two sketches before any code, and came back with five answers and what to change. The built page went back once more with its pictures. Then came the tests.

**What the tests hold.** `tools/scorecard.test.ts` makes the page's file again from the results, compares 50 figures and more with the printed tables of the results, and gives the command thirteen broken sets of results, each of which it has to refuse by name. `site/src/screens/scorecard.test.tsx` puts a number of its own in every place of the file: each has to come out on the page, and no number may stand on the page that is not in the file, but for the marks of the axes, the level of the intervals, "of 100" and what two figures make together. Each block and each column has its own figures, and each share its count and its interval.

**What the run holds.** The scorecard is reached from the queue by a click, its headline gets the focus, its five folds open, and the way back leads to the queue. The ends of each interval and its mark are measured against the figures printed beside them, to one pixel and the rounding. In forced colours each mark has a contrast of three to one. In print every fold is open. At 320 pixels, and with text twice as large, nothing is wider than the window.

### What was wrong on the way

- **A share rounded twice.** The file's share has four digits. 1,346 of 1,445 came out as 93.2% on the page and as 93.1% in the results' own table. The comparison with the printed tables found it. The page works every share out from its counts now.
- **Calibration's share on receipts had no interval,** since its sentence was written for the additions. The test that wants every number of the file on the page found both ends missing.
- **The same figure with two intervals.** The sketch took the Vietnamese papers from two files, whose intervals are drawn under different names: 75.2 to 80.9% and 75.2 to 81.1%. Each figure comes from one file now, and where two files hold the same counts the command compares them.
- **"No label" stood where none is printed.** FATURA labels the buyer's tax number and no paper of it has one. The page tells the two apart.
- **The command read the sealed list,** for its count alone. A test of entry 10 allows that to the command that opens it and to nothing else, and turned CI red. The count is now the papers of test that are there, less those that were read. Its first version counted the fifty empty places for the author's receipts and the printed papers too and said 80, which CI refused as well; a test holds the thirty now.
- **The first measure of the marks was wrong:** it forgot the line at the left of the scale, one pixel wide.

### Planted faults

Each alone, in a copy, under limits. Those that begin with "browser" were held against the run.

| Planted                                                  | Red | The first of them                                                                |
| -------------------------------------------------------- | --- | -------------------------------------------------------------------------------- |
| a share is rounded twice                                 | 1   | stand in the results' own tables, digit for digit                                |
| a share loses its interval                               | 1   | prints no share without its count and its interval                               |
| a share loses its count                                  | 1   | prints no share without its count and its interval                               |
| approximate is left out                                  | 1   | says approximate, too few, or one supplier wherever the file does                |
| a figure too small is printed as a share                 | 1   | the file: supplierName, fatura is a share without an interval                    |
| the reason for a missing share is left out               | 1   | says approximate, too few, or one supplier wherever the file does                |
| a figure is typed into a sentence                        | 1   | shows every number of its file, and none that is not there                       |
| the scale begins at two in place of nought               | 1   | draws every mark on a scale that begins at nought                                |
| the headline looks at the frozen figure alone            | 1   | the headline, when the corrected figure does not bear it out                     |
| the headline is not looked at                            | 2   | the headline, when the corrected figure does not bear it out                     |
| the line is told from the share                          | 2   | is told from its interval and not from its share                                 |
| the corrected figure does not move the line              | 2   | bear that the additions are not counted, and take them when they are             |
| the additions are left out of the receipts' row          | 1   | never gives the receipts' share without what is known of additions               |
| additions of other faults are taken                      | 1   | additions of other faults than the page's                                        |
| a share may have no interval in the file                 | 1   | a share without an interval                                                      |
| a results file moves and the page does not               | 1   | the file: the faults over all papers is a share that its counts do not give      |
| browser: the scale begins at two in place of nought      | 24  | mark of Real receipts is -21 off                                                 |
| browser: a mark stands at the upper end                  | 8   | mark of Real receipts is 132 off                                                 |
| browser: an interval is drawn half as wide               | 6   | upper end of Real receipts is -120 off                                           |
| two files may disagree                                   | 3   | two files that disagree on the merge                                             |
| papers that A did not read are not named                 | 1   | papers that A has no reading of                                                  |
| B's papers without a reading are named once              | 1   | names B's papers without a reading wherever B alone stands                       |
| two sources change places                                | 1   | the file: two files disagree on what passes, fatura: 3700 of 4193 and 144 of 173 |
| two blocks change their figures                          | 1   | gives each source its own figures, in one order                                  |
| A and B change columns                                   | 1   | gives A, B and both together their own figures, and says who is ahead            |
| more written in is called better                         | 1   | gives A, B and both together their own figures, and says who is ahead            |
| nothing is released, whatever the file says              | 1   | says what right answers lead to, and what they release                           |
| the emptier papers are opened first                      | 2   | stand in the committed file as calibration gives them                            |
| faults that pass are counted as found                    | 2   | stand in the committed file as calibration gives them                            |
| no page says where one is                                | 1   | stands in the head of every page, and marks where one is                         |
| browser: the folds are shut in print                     | 1   | the_scorecard_on_paper ends: a fold is not printed                               |
| browser: an interval is drawn in the colour of the paper | 1   | lane-range in rgb(247, 244, 236) is not seen                                     |
| browser: the scorecard is wider than a phone             | 2   | the scorecard, 624 px, light: 234 px wider than the window                       |

One more was green: the curve without its colours for forced colours. It was no fault, since the page's own dark and light colours follow the forced ones, and the rule was taken out.

### Commands

| Command                                                                        | Result                                                                                                                                                    |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run scorecard -- opened`, then `npm run scorecard -- page`                | both files as committed                                                                                                                                   |
| `npx --no-install vitest run`                                                  | 1,161 passed, and three of `tools/desk.test.ts` ran into their limit of 60 seconds while other work filled the machine; that file alone: 57 passed        |
| `uv run python -m pytest tools`                                                | 253 passed. `batch/tests/test_desk.py` did not come to its end here in ten minutes, on the same full machine; nothing in `batch/` changed, and CI runs it |
| `npm run build`, then `uv run python tools/site_run.py --browser <a Chromium>` | 144 states, no fault, 355 seconds on a busy machine                                                                                                       |
| the same with `--shots`                                                        | sixteen pictures in `docs/screens/`, four of them new                                                                                                     |
| `npm run lint`, `npm run typecheck`                                            | clean                                                                                                                                                     |

No model ran. Of test nothing was opened but the files in `evals/results/`; the papers opened were counted on calibration. `core/`, `evals/src/`, the keys, the predictions and the frozen records did not move.

## After the review of pull request 23

An independent review at `3a6a8b4` held 169 figures of the page against their files and found none that differs, and four places where the page was kinder than the results. Entry 26b was merged in between, so the receipts' additions on test are on the page too: at least 13 of the 18. With them the headline holds, and the receipts' side of the plan's line depends on them, which the page says.

| Finding                                             | Before                                                                                              | Now                                                                                                                                                                                                  |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1, the papers that need nobody                     | "148 of 150 papers still go to a person", and a row "Papers that need no person: 2 of 83"           | "No paper of the 150 goes through without a person." What the two others are, and the command stops when that is not so (its words: below, "The second look"). The receipts' nought names its reason |
| S2, values that nobody is asked about               | not on the page                                                                                     | 16 in the receipts' block, 2 in our own papers', 18 in the last section, calibration's 6 in the fold on the papers opened                                                                            |
| S3, values that the key cannot judge                | "151 pass"                                                                                          | "151 that the key can judge pass", and how many more pass that it cannot; under the table of damage the values that damage leaves out                                                                |
| S4, where one reader alone is better at the records | promised above the tables and not done in the tables of the records                                 | each row says it. How many right decisions are right for another reason, and how many papers that need nobody are released                                                                           |
| N1, bends that no test saw                          | sixteen green                                                                                       | fifteen red; the other is no fault, below                                                                                                                                                            |
| N2, why no value of one reader passes               | "One reader does not tell well enough which of its own values are wrong."                           | it is our choice; B does not tell them well enough, and for A it was not measured. The count comes with entry 20                                                                                     |
| N3, "wrong more often"                              | could be read as more often wrong than right                                                        | "errs more often"                                                                                                                                                                                    |
| N4, small words                                     | "1 questions", "1 are released", 3% for 2.5% on a finer axis, "any half", the sealed papers' source | each mended; that "more often" looks at shares alone is a limit in `docs/scorecard.md`                                                                                                               |
| N5, by ear and with large text                      | the line was named before it was explained; words of the tables broke                               | the line is explained first; no word breaks at 320, 390, 768, 1,024 and 1,280 pixels, in both sizes of text                                                                                          |
| N6, what was missing                                | the models' names, how a value is counted                                                           | both                                                                                                                                                                                                 |

**Two sentences are not worded as the review asked.** It spoke of values "that damage made unreadable". The rule that leaves them out finds what is surely readable, and nothing it calls unreadable has been shown to be (`docs/damage.md`), so the page says "may have made". And on one receipt nothing is left open but the texts that this project withholds itself, so beside "0 of 42" stands that on one nothing else is open.

**What the mending showed.** The measure for broken words found them at 320 pixels with text as it is as well, and the longer name of the last row broke in the blocks. With large text the labels of the curves grew twice and were cut, which nothing had looked at, since the run opened the folds only in the usual size. And a count that stood twice in the page's file, once as a figure and once with the additions, stands once.

**A quarter of 50 papers** is 12.5. The command takes 13 and the reviewer's bend took 12; neither is false, and `docs/scorecard.md` says which is taken.

| Planted                                                | Red | The first of them                                                                        |
| ------------------------------------------------------ | --- | ---------------------------------------------------------------------------------------- |
| the records' intervals are by paper                    | 1   | take the records' intervals by supplier, as the page says                                |
| the most questions for the median                      | 1   | says that no paper goes through, and what the two are                                    |
| the line at 2% is drawn at 4%                          | 1   | draws every mark on a scale that begins at nought                                        |
| the dot stands at the quarter's height                 | 1   | draws each curve from its own counts, from nought up and to the right                    |
| the curve is drawn the wrong way round                 | 1   | draws each curve from its own counts, from nought up and to the right                    |
| one curve has another's points                         | 1   | draws each curve from its own counts, from nought up and to the right                    |
| the curves change names                                | 1   | draws each curve from its own counts, from nought up and to the right                    |
| over and under the line are not said aloud             | 1   | says aloud on which side of the line each source stands                                  |
| the line is explained after its rows                   | 1   | says aloud on which side of the line each source stands                                  |
| the note on training is gone                           | 1   | calls nothing real but the receipts, and says what may be memory                         |
| FATURA is called real                                  | 1   | calls nothing real but the receipts, and says what may be memory                         |
| FATURA has the frame of the real papers                | 1   | calls nothing real but the receipts, and says what may be memory                         |
| that no real document has records is gone              | 1   | calls nothing real but the receipts, and says what may be memory                         |
| light and heavy change names                           | 1   | puts each level of damage under its own name                                             |
| another threshold is taken                             | 1   | another threshold in one file                                                            |
| two files may disagree on what passes                  | 1   | two files that disagree on what passes                                                   |
| two files may disagree on the papers wholly right      | 1   | two files that disagree on the papers wholly right                                       |
| B alone may let values pass                            | 1   | a value of B alone that passes                                                           |
| the records after right answers need no interval       | 1   | right answers that lead to a share without an interval                                   |
| S1 the two papers need not be held                     | 2   | a paper without a question that the records do not hold                                  |
| S1 the two papers may be a look                        | 1   | a paper without a question that somebody only has to look at                             |
| S1 a receipt may pass                                  | 1   | a receipt that is not stopped by its withheld texts                                      |
| S1 the receipts' nought has no reason                  | 1   | says that no paper goes through, and what the two are                                    |
| S1 the row is called as before                         | 2   | gives each source its own figures, in one order                                          |
| S2 what neither reader gives is not told in its block  | 2   | shows every number of its file, and none that is not there                               |
| S2 the count is the made-up values'                    | 1   | say what passes, or is left out, where nobody can judge it                               |
| S3 what the key cannot judge is left out               | 1   | say what passes, or is left out, where nobody can judge it                               |
| S3 what passes is not said to be judged                | 1   | says what the key can judge wherever it counts what passes                               |
| S3 the heavy papers' count is the light ones'          | 3   | shows every number of its file, and none that is not there                               |
| S4 the records' rows do not say who is ahead           | 1   | gives A, B and both together their own figures, and says who is ahead                    |
| S4 fewer false holds are not called better             | 1   | gives A, B and both together their own figures, and says who is ahead                    |
| S4 right for another reason is A's for B               | 1   | says what weakens the figure for both, and who is taken at its word                      |
| N4 one question is questions                           | 1   | says that no paper goes through, and what the two are                                    |
| N4 the axis is rounded to whole numbers                | 1   | draws every mark on a scale that begins at nought                                        |
| the receipts' share stands alone in docs/merge.md      | 1   | stand in the README with what is known of the additions                                  |
| the receipts' share stands alone in the README's table | 1   | stand in the README with what is known of the additions                                  |
| browser: N5 four columns stay four columns             | 2   | 320 px, text twice as large: words break, ['alone', 'Both', 'Real']                      |
| browser: N5 the same, text as it is                    | 1   | 320 px: words break, ['Vietnamese', 'approximate', "Supplier's"]                         |
| browser: N5 the blocks' rows do not wrap               | 4   | the scorecard, text twice as large, 644 px, light: 254 px wider than the window          |
| browser: N5 the curves' labels grow twice              | 2   | the scorecard with every fold open, 768 px, text twice as large: undefined lies over 100 |

Two of them were green at first. The test of the curves took left and right from the curve itself, so a mirrored one passed; it takes them from the grid now. And the run did not look for texts that lie over each other while the folds are open in large text; it does now.

| Command                                                                                   | Result                                                                                                        |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm run build`, then `uv run python tools/site_run.py --browser <a Chromium>`            | 146 states, no fault, 556 seconds on a busy machine                                                           |
| the same with `--shots`                                                                   | the pictures 13 to 16 taken again, and 17, every fold open on a phone; the other twelve came out as they were |
| `npx --no-install vitest run tools/scorecard.test.ts site/src/screens/scorecard.test.tsx` | 56 passed                                                                                                     |
| `npm run lint`, `npm run typecheck`                                                       | clean                                                                                                         |

CI at `f966445`: 1,254 tests of Vitest and 2,053 of pytest passed, and the run in a browser has 146 states without a fault in 134 seconds.

### The second look

The same reviewer closed all ten findings at `a150525` and left one condition and four notes.

| Finding                                      | Before                                                              | Now                                                                                                                                                                                                                                                             |
| -------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1, a row against the page's second sentence | "Released at once, of those that need nobody", 4 of 12              | "Found to match the records, of those that do", and beneath "On each of the 4 a reading is still in question". The command stops when a paper that matches has no question                                                                                      |
| N1, two ways to read "hold", and a count     | "On 2 no reading is in question, and the shop's records hold both." | "On 2 nothing is left open, and both are on hold: their bank account is not the one on record." The blocks' last row is called "Papers on which nothing is left open". The command stops when one of the two is on hold for something else, in doubt, or a look |
| N2, the receipts' block                      | 9.4% without its 13 additions                                       | the sentence of the picture stands there too, and the test looks at every place of the 9.4%                                                                                                                                                                     |
| N3, counts and not papers                    | not said                                                            | a limit in `docs/scorecard.md`. The reviewer's true sentence at which the command stopped, a third paper held for a seller on no record, would be false in the new words; another is named there                                                                |
| N4, the columns' names in stacked tables     | nothing held them                                                   | a test holds each cell's name against its head; the run holds what is drawn, and the heads in Chromium's tree for readers by ear, at five widths and in both sizes of text                                                                                      |

| Planted                                                     | Red | The first of them                                                       |
| ----------------------------------------------------------- | --- | ----------------------------------------------------------------------- |
| S1 the row is called as before                              | 1   | gives A, B and both together their own figures, and says who is ahead   |
| S1 that a reading is in question is not said                | 1   | gives A, B and both together their own figures, and says who is ahead   |
| S1 a match may have no question                             | 1   | a paper that matches the records and has no question                    |
| N1 the sentence is as before                                | 1   | says that no paper goes through, and what the two are                   |
| N1 a second copy is enough                                  | 1   | a paper without a question that is a second copy and no changed account |
| N1 an account in doubt is enough                            | 1   | a paper without a question whose account is only in doubt               |
| N1 on hold for anything is enough                           | 2   | a paper without a question that is on hold for something else           |
| N1 more papers on hold than have no question                | 1   | more papers on hold than have no question                               |
| N2 the receipts' block is without its additions             | 1   | never gives the receipts' share without what is known of additions      |
| N2 the block has calibration's additions                    | 1   | never gives the receipts' share without what is known of additions      |
| N4 stacked: no column has a name                            | 1   | names the column of every figure, in its cell and over it               |
| N4 stacked: every column is called A alone                  | 1   | names the column of every figure, in its cell and over it               |
| N4 the heads are gone for a reader by ear                   | 1   | names the column of every figure, in its cell and over it               |
| browser: N4 stacked: no column has a name                   | 16  | 320 px: none is drawn in the column A alone                             |
| browser: N4 stacked: the heads are gone for a reader by ear | 1   | 320 px: by ear the columns are []                                       |
| browser: N4 the same by aria-hidden, at every width         | 2   | 320 px: by ear the columns are []                                       |

The last three were held against the two widths 320 and 1,280 of the scorecard alone, since the machine was full; the run in full is CI's.

## Not verified

- Nobody has used the page with a screen reader, and only Chromium has run it. That a stacked table stays a table was read from Chromium's own tree for such readers: as many rows, cells and heads at 320 pixels as at 1,280.
- Print was held in the browser's print mode and not on paper.
- Whether a visitor understands the page in a minute was judged by the coordinator and by nobody who had not seen it before.
