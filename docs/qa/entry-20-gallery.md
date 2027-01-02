# Entry 20: the gallery and "how it works"

Plan entry 20, test log. It begins with the count that the scorecard owed, then tells how the paper of "how it works" was taken, and ends with the two pages.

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

## The one paper of "how it works"

No reading of a dev paper was committed, and no model may run. Two development runs had read dev papers after each reader was frozen, and GitHub keeps what they gave until 28 and 29 January 2027. Five papers were read by both, three of them invoices. `generated-001207` was taken, the first by the SHA-256 of `fair-copy/how-it-works/2027-01-01/` and the identifier, before anybody had looked at how either came out. Its two readings stand in `evals/walk/` with the run, the commit and the hash of the shard they came in.

**Is it what the program does?** Held on 1 January 2027, before anything was built on it:

| What                                                                                       | A, run 52566420167                                                   | B, run 52696995667                       |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- | ---------------------------------------- |
| the frozen record at the run's commit                                                      | byte for byte today's, and the one calibration and test were read by | the same                                 |
| the model files                                                                            | the two hashes of the record stand in the run's `models.json`        | the same                                 |
| settings, and the versions of the libraries                                                | as calibration's and test's                                          | as the record                            |
| the code that reads, against calibration's run                                             | no difference but the workflow's trigger and one test                | no difference but the workflow's trigger |
| the picture's size for the models                                                          | 1,131 by 1,600                                                       | 1,131 by 1,600                           |
| the key of the reading, made of the picture, the models and the settings (B: the form too) | made again from today's files: the same                              | the same                                 |

The picture is drawn again from its two seeds, and its hash is the one in both readings. `batch/src/fair_copy_batch/desk/walk.py` refuses a reading when one of these does not hold, and a test makes the drafts, the fields and the decision again.

**What came out.** All 22 printed values are given alike by both readers and are right, the paper matches the records, and one question stays open: B gives the invoice number as a series, which the paper does not print. Nothing was chosen for it.

**The door** was built on 31 December, after both runs. So it did not look at this picture when it was read. It has looked at it since, and the page says it that way.

## The papers, and "how it works"

What the pages say and where each figure comes from stands in [gallery.md](../gallery.md). Nothing of test was opened beside what the results files print, no model ran, and no key, prediction or frozen record moved.

| Command                                                                                                                                     | Result                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `node tools/gallery.ts`                                                                                                                     | ten papers, and every count of the page                                                                                              |
| `python -m fair_copy_batch.desk.gallery`                                                                                                    | 77 files, 1,597,717 bytes, and their lines in the allow list                                                                         |
| `npx --no-install vitest run site/src/screens/how.test.tsx site/src/screens/papers.test.tsx`                                                | 29 passed                                                                                                                            |
| `npx --no-install vitest run tools/gallery.test.ts`                                                                                         | 11 passed                                                                                                                            |
| `uv run python tools/site_run.py`, whole, on Arm with Chrome for Testing 159                                                                | 168 states in 714 seconds, no fault                                                                                                  |
| `tools/site_run.py --shots`                                                                                                                 | 25 pictures; 1 to 17 were taken again, since each has the line on the licence of our own papers or the new sentence of the scorecard |
| `uv run python -m pytest` over eleven test files: the gallery, the desk, the walk, the public data, the lists, the run and the second count | 303 passed in 316 seconds                                                                                                            |
| the same over the guard, the gallery, the desk and the run, after the last change                                                           | 252 passed in 288 seconds                                                                                                            |
| `npm run typecheck`                                                                                                                         | passed                                                                                                                               |

**The 262** values that passed on our papers where damage may hide them: none differs from what was printed, by the merge's own results file and by the second count, which does not share its code.

**Which of the 27 pages was read** was first told wrongly: the page said none. The hash of the medium shadow is the one in both readings (`6a270faf…fe77`), since the generator draws the same damage from the same seed. `gallery.py` compares the hashes now, and the page follows the file.

### What was wrong on the way

- **A cut shrank the sheet under its boxes.** "How it works" shows the printed part of the page. The first cut was laid on the element whose height the boxes are shares of, so each of them moved up. The run's measure compared the boxes with that same element and would have passed it; the eye saw it. It measures against the picture now, and that a box lies inside what is shown.
- **"Printed once" was not true.** The invoice number stands twice on the paper, beside "Reference" too. The sentence went.
- **Both cuts ended in the middle of the amount due.** They end at 48% of the page now.
- **Text twice as large** made every page some 125 pixels wider than a phone, since four names do not fit beside each other, and broke words in three places. The names wrap now, and so do the readings and the three levels.
- **The licence test was green on a picture without a credit,** since the footer says "MIT licence". It asks for the credit in the picture's own caption.
- **CI was red on `2683ffe`, `655f1e1`, `6efb50f` and `9860f80`,** the first two also in the browser for the names that did not wrap. Four older tests hold the allow list, the manifest and the list of who may import what decodes a file. They did not know the gallery, and they had not been run here before the push. Three of them know it now. For the fourth nothing was added to the guard's list: the one call that the gallery needed stands beside its like in `desk/pictures.py`, which is on it. Making the gallery's pictures again also moved its entries to the end of the allow list, which one of these tests refuses; they keep their place now, and a test holds that.
- **Two files that count the receipts' faults differently, over as many values, passed the test of the refusal.** It covered the values alone. Each half has a case now.

### Planted faults

Each alone, in a copy, under limits. "Browser" is the run of the built site.

| Planted                                                                           | Red | The first of them                                                                                   |
| --------------------------------------------------------------------------------- | --- | --------------------------------------------------------------------------------------------------- |
| gallery.ts: FATURA's amount is not looked at in B's reading                       | 1   | a total that one reader does not give as well                                                       |
| gallery.ts: the column's number may pass where one reader took it                 | 1   | a column's number that one reader took, and that passed                                             |
| gallery.ts: the faults are not held against the results                           | 1   | another number of faults than the results have                                                      |
| gallery.ts: one paper may have two faults                                         | 1   | two faults on one paper                                                                             |
| gallery.ts: two files may disagree on the receipts                                | 1   | receipts on whose faults two files disagree, of as many values                                      |
| gallery.ts: two files may disagree on the receipts' values                        | 1   | receipts on whose values two files disagree, with as many faults                                    |
| second count: what passed where damage may hide it is counted as other when right | 1   | test_what_passed_where_damage_may_hide_it_is_counted_again                                          |
| a cut loses its source                                                            | 1   | in the caption of its own figure, on the page of the papers                                         |
| a picture of "How it works" loses its source                                      | 1   | has the source of each of its pictures in its own caption                                           |
| the ten's base is the receipts'                                                   | 1   | open with every fault, and with both shares on one base                                             |
| the 262 are said to be right, whatever the file says                              | 1   | say after the ten what they leave out, the worst of it first                                        |
| a number stands under every damaged page                                          | 1   | has a number where it is lower, and no other                                                        |
| the pages nobody read are called read                                             | 1   | says first which of its pages the programs have read                                                |
| what was read otherwise is not marked                                             | 1   | mark what was read otherwise                                                                        |
| the large page does not say its name beside the way back                          | 1   | in the caption of its own figure, on the page of the papers                                         |
| no step decides                                                                   | 3   | has every step, one after the other, each with its code and document                                |
| the decision is laid on the open reading alone, also when a record objects        | 1   | says that the record has another name, and lets the records speak                                   |
| the other name passes, also with another account                                  | 1   | says that the record has another name, and lets the records speak                                   |
| the series is told at the top when nobody gave one                                | 1   | says at the top why a person is asked, and what a series is                                         |
| browser: the cut shrinks the sheet that the boxes stand on                        | 1   | a box is off                                                                                        |
| browser: the cut ends above the amount due                                        | 1   | a box is off                                                                                        |
| browser: the box of a cut stands beside its place                                 | 5   | the box on generated-000312 is -6,-6 off                                                            |
| browser: a damaged page is wider than its frame                                   | 40  | Papers, 405 px, light: 15 px wider than the window                                                  |
| browser: a phone's keys do not move the large page                                | 3   | a damaged page, large, 390 px, light: axe, scrollable-region-focusable: 1, first .page-dialog-pages |
| browser: a page of FATURA is large under our licence                              | 1   | a page of FATURA is large without its licence                                                       |
| browser: forced colours take the boxes                                            | 1   | #/papers: a box is not seen in forced colours                                                       |
| browser: the names of the screens do not wrap                                     | 15  | the queue, text twice as large, 516 px, light: 126 px wider than the window                         |
| browser: three levels side by side at every size                                  | 2   | #/papers, 320 px, text twice as large: words break, ['medium']                                      |
| gallery.py: a page counts as read by its level and not by its hash                | 1   | test_the_cuts_and_the_counts_come_out_as_committed                                                  |
| gallery.py: a small picture shows its whole page                                  | 2   | test_the_cuts_and_the_counts_come_out_as_committed                                                  |

## After the independent review

The review at `27e2e17` passed with conditions. What it found and what was done:

- **The row of numbers was taken by one program on 8 more invoices, not 7.** On `generated-vn1-000029` a speck makes the 2 a "2.", and the rule asked for exactly "2". It compares the digits now, in A's line and in B's quantity. The test finds A's seven lines a second way, by a unit price of one digit where the lowest one printed has more than three. The other comparisons of that file are on values, but for the label "BALANCE DUE", which a test names on all six papers.
- **The page did not say that its paper is an easy one.** It says so now, with the questions that half of our papers leave, and how the paper was taken.
- **B's answer stood there with our names of the fields.** `walk.py` gives it with the names B was asked for, through `as_said`.
- **Of the five papers both programs had read three were invoices,** and this log had said two. By the hash `generated-001207` is the first of the three.
- **The cut hid some of the damage.** Of what the light stain changed nothing was in the small picture, of the medium shadow 1%, of the heavy stain 6% and of the heavy shadow 37%. Stain and shadow are shown on the whole page. The new test was red on the old pictures ("stain, light: 0.00").
- **Ten bends of the reviewer had stayed green.** Each has a test or a measure of the browser run now.

Two faults of the page came out while the new measures were written:

- **The page jumped as its pictures came.** The frames of the 28 small pages had no height until then, so "Papers" grew by 1,221 pixels on a phone and by 1,032 at 1,280. They have their room from the start now. The queue has the same fault with its small pictures, 246 pixels at 1,280; that is entry 18's and stands on `main`, so it was told and not changed here.
- **A page opened right after another was shut again,** since the dialog's `close` event comes late and was taken for the new page's. It was shown by opening a page before that event had come. It is also the likely reason why the run failed twice on the large page while the machine was busy; that could not be brought about at will. After the change the same steps went well 40 times out of 40.

| Command                                                                           | Result                                                         |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Vitest over the eight touched files                                               | 215 passed                                                     |
| pytest over the walk, the gallery, the desk, the guard, the run and the pictures  | 263 passed in 130 seconds                                      |
| `npm run typecheck`                                                               | passed                                                         |
| `tools/site_run.py --only the_papers`, `pictures_have_their_room`, `how_it_works` | no fault                                                       |
| `tools/site_run.py --shots`                                                       | 16 of the 25 pictures differ: those with a changed word or cut |

One test of the queue's screens took longer than its minute here while other work ran on the machine; it passed with more time.

| Planted                                                                     | Red | The first of them                                                                 |
| --------------------------------------------------------------------------- | --- | --------------------------------------------------------------------------------- |
| gallery.ts: a line of numbers counts only where nothing stands beside the 2 | 3   | stand in the committed file as the readings of calibration give them              |
| gallery.ts: both may take the column's number without its passing           | 1   | a column's number that both took, and that did not pass                           |
| gallery.ts: the questions are not held against the results                  | 1   | another middle number of questions than the results have                          |
| gallery.ts: the questions of all 300 papers are called ours                 | 2   | stand in the committed file as the readings of calibration give them              |
| browser: all ten pages open large with the picture of the last              | 9   | generated-000312-cut.webp opens gallery/fatura-48-196-1.jpg                       |
| browser: each damaged page opens large as the clean one                     | 27  | generated-001207-stain-light-small.webp opens gallery/generated-001207-clean.webp |
| browser: a page opened right after another is shut with it                  | 1   | a page that is opened right after another is shut again                           |
| browser: a picture on its way takes no room                                 | 2   | #/papers: pictures move it, 28 of them from a height of 0                         |
| what A reads stands at B too                                                | 1   | give what A reads to A, and what B reads to B                                     |
| the same on FATURA                                                          | 1   | give what A reads to A, and what B reads to B                                     |
| "Printed" and "Is" change their heads                                       | 1   | has all its 22 values beside it, as a person writes them                          |
| the same on a phone                                                         | 1   | has all its 22 values beside it, as a person writes them                          |
| the picture at the top is the clean page's                                  | 1   | shows at the top the page that both programs read                                 |
| the second stamp is made after B's series is taken                          | 1   | has a step that decides, and says what decided it                                 |
| the link to A's run leads to B's                                            | 1   | links the run of each program beside that program                                 |
| the link to B's run leads to A's                                            | 1   | links the run of each program beside that program                                 |
| the code of step 5 is that of step 7                                        | 1   | The two are: its links lead to its own code and notes                             |
| the earlier invoices are those of all suppliers                             | 1   | says that the record has another name, and lets the records speak                 |
| walk.py: B's answer keeps the names of our schema                           | 1   | test_the_answer_has_the_names_that_the_model_was_asked_for                        |

## After a second reading

Two fresh readers and a third who tried to refute them read `7f7650b`. What they found and what was done:

- **"Only the numbers under its 27 damaged pages stand on it" was not true.** The page itself is full of this paper's numbers. The sentence went; that no score counts the paper stays.
- **The cost named no group.** The 8 is the middle of the 150 papers we drew ourselves, and the sentence says so now.
- **Blur could not be seen.** At the size shown each level kept 80 to 89% of the sharpness of the one before. On the detail it keeps 31 to 49%.
- **The count of the 1s said more than was known.** It counts a quantity of 1 that the paper does not print, and says nothing of where it came from. The same ten invoices come out, 2 and 8, and "at least" is not needed.
- **The step that opens every page large was deaf to a button that does nothing.** The page threw an error inside the browser and the step took the empty answer for none. It names the button now.
- **The step on the pictures' room** cleans up when it fails, and asks that every picture has come before it compares.
- **The clean page was drawn larger than its picture** where there was room. It has a greatest width.
- **The order light, medium, heavy** was held by no test any more, and is again.

| Planted                                                           | Red | The first of them                                                          |
| ----------------------------------------------------------------- | --- | -------------------------------------------------------------------------- |
| gallery.ts: as many 1s as the paper prints count as too many      | 1   | the page says that a 1 too many passed where both gave it, and alone there |
| gallery.ts: a speck beside the 1 hides it                         | 1   | count a 1 too many also with a speck beside it                             |
| browser: one button opens nothing                                 | 1   | generated-000312-cut.webp opens nothing; by the old step: no fault         |
| browser: a picture of the page never comes                        | 1   | #/papers: a picture has not come                                           |
| site_run.py: the step leaves the pictures held back when it fails | 1   | test_the_step_that_holds_pictures_back_lets_them_go_when_it_fails          |
| the clean page has no greatest width                              | 1   | does not draw the clean page larger than its picture is                    |
| the levels stand in another order                                 | 1   | has a number where it is lower, and no other                               |
| gallery.py: the detail of blur misses the amount due              | 1   | test_the_detail_of_blur_holds_the_last_amounts                             |
| a small picture is not of the part that the file names            | 1   | test_a_small_picture_is_the_part_of_its_page_that_the_file_names           |
| gallery.py: blur is shown like the other kinds                    | 1   | test_each_level_of_blur_is_seen_to_be_softer_than_the_one_before           |

## Not verified

- Nobody who uses a screen reader has used the two pages.
- Whether the sentences are understood was tried with fresh readers twice, the last time on `7f7650b`. The sentences that changed after it were not tried again.
- FATURA's licence and its line were taken from entry 8 and not looked up again.
