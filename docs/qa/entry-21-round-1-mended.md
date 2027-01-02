# Entry 21: what round 1 found, and how it is mended

Branch `KaneNguyen03/fc-21-round-1` from `main` at `037b868`, 2 January 2027 (UTC). [round-1.md](round-1.md) is the round itself, by a fresh agent at `0c57dc7`; this log is its author's answer. No model ran, nothing of the sealed thirty was opened, and nothing of test was looked at beside what `evals/results/` prints. The frozen records of entries 13 to 16 have not moved.

## The round, read a second time

Everything that was tried again came out as the round says: B1, S1, S2, the notes, and the 242 links inside. Where the round stopped earlier than the fault goes:

- **S2 is not alone.** On a purchase order the card asks "Order number", the page prints "Order number PO282572", and the key has none there, since an order's own number is the field "Purchase order": 7 of 7 orders of calibration. Seven more names lead B to something else that is printed (below).
- **"Tax rate" is asked on seven of the sixteen papers and not on four.** On the three of FATURA what was read is the interest on late payment, the discount, and a 0.
- **B1 has more places than its list:** the tables `confidence-*`, the spike's results, and the words of the gate `tools/cord_lines.py`, which said that nothing of a receipt is committed.
- **Note 4:** the headless shell and the full Chrome both call themselves "Google Chrome for Testing 159.0.8154.6". The 25 pictures were taken with both: the shell gives the committed bytes, the full one gives other bytes for all 25.

Not tried again: the round's `npm test` from nothing, its replays from Zenodo and on x86, its walk by keys, its tree for readers by ear, and the links to the outside.

## Is a text of a receipt among what is committed?

Asked before B1's sentence was written, since the sentence says no. Every file that names a receipt of CORD was read by a script, which listed each string with two letters or more that stands in an entry of a receipt: 34 files in `evals/`, `docs/golden/` and `docs/evals/`, and the spike's results. What stands there is `withheld`, names of fields, reasons and rules in our words, codes of countries and currencies, and amounts. **No text of a receipt was found.** In `evals/keys/` a test holds it from now on: every text of the 142 receipts has to be `withheld`.

## What was done, finding by finding

| Finding                       | What                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1, the sentence              | The README and the head of `docs/data/licences.md` say what stands here of each source, beside its authors, its address and its licence. Each source's list names every place. `tools/readme.test.ts` holds the counts to the allow list, the keys and the spike's files, and looks up every tracked file with an identifier of CORD or FATURA: its folder has to be in the list |
| B1, the same in other words   | The README's "Not built yet" and the gate's message. In the site's texts, the plan, the pages and the tests no other was found                                                                                                                                                                                                                                                   |
| S1, opening the site          | `npm run site` builds it and opens it, with what is installed. It stands in the README under a picture of the review of an invoice on hold, before the list of what works                                                                                                                                                                                                        |
| S2, the card                  | Nine fields have half a sentence on their card, the same for every paper. The button of the tax rate says "The paper prints none, or several". An order is shown by its own number in the queue and at the head of its page, or the right answer would have made the page say that no number was read                                                                            |
| S2, the browser run           | `a_paper_is_released`, `by_keys_alone` and the way to the pictures answer that there is no single rate. Two papers are released rightly there; the third, a Vietnamese one, still takes B's readings, some with a wrong letter, and `docs/screens.md` says so                                                                                                                    |
| Note 1, actions               | `tools/test_workflows.py`: every action by its full commit                                                                                                                                                                                                                                                                                                                       |
| Note 2, the README's tables   | `tools/readme.test.ts` works all five out of the results files. The figures in the README's sentences are not held, but for those that `tools/scorecard.test.ts` held before and the number of files in the allow list                                                                                                                                                           |
| Note 3, the prediction's head | A sentence in `AGENTS.md`                                                                                                                                                                                                                                                                                                                                                        |
| Note 4, which Chromium        | A sentence in `AGENTS.md`, in `docs/screens.md` and in `docs/design/README.md`                                                                                                                                                                                                                                                                                                   |
| Note 5, what is not built     | Entry 10b and the evidence check stand in the README's list                                                                                                                                                                                                                                                                                                                      |
| Note 6, the drawing           | It goes from the seed to the scorecard                                                                                                                                                                                                                                                                                                                                           |
| Note 7, CORD's line           | In the queue, on "Papers" and on the scorecard, taken from `docs/data/licences.md` by the command that takes FATURA's                                                                                                                                                                                                                                                            |
| Note 8, the path              | In the command, and one sentence for every other                                                                                                                                                                                                                                                                                                                                 |
| Note 9, overtaken sentences   | In `docs/golden.md`, `docs/metrics.md` and rule 7 of `AGENTS.md`                                                                                                                                                                                                                                                                                                                 |
| Note 10, sizes                | Put right. A test holds the sizes of `drawn.json`, `placed.json` and `figures.json`; the weight of the first view is a round figure and held by nothing                                                                                                                                                                                                                          |
| Note 11, GitHub's line        | Not touched: a setting of the repository                                                                                                                                                                                                                                                                                                                                         |
| Note 12, React's licence      | In the plan, entry 28, with what has to be done before the site goes out                                                                                                                                                                                                                                                                                                         |
| Note 13, `minimatch` 11       | Left. `npm audit` names one moderate fault, a pattern that takes long to compile. Only the lint uses it, on patterns of our own                                                                                                                                                                                                                                                  |

## How far S2 goes

[screens.md](../screens.md), "What a question is", has the table, which `node tools/desk.ts report` prints and a test makes again. Beside it, counted once with the clerk of the tests:

- **Which of these release a paper wrongly.** Over calibration's 516 cases a clerk who answers rightly releases 120. Where the paper lacks the field and the clerk takes B's value for it, the paper is still released, and nothing is marked: the series in 45 of 45 cases, the tax rate in 24 of 24, a due date in 6 of 6, the amount due and the two ends of the period in 5 of 5 each. A purchase order taken that way stops the paper in 45 of 45. So the half sentence is what stands between B's value and the release, and nothing of core's does.
- **In the queue** it is two papers, `generated-000372` and `generated-000338`, both by the tax rate.
- **What only a rule of `core` could mend:** the tax rate. On 30 of the 31 papers the lines hold two different rates that both readers give alike, so `core` could see that a single rate at the foot cannot be right. That belongs to an entry that opens `core`, and the count went to the coordinator.

## Commands

| Command                                                                                               | Result                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node tools/desk.ts draw`, `report`                                                                   | `drawn.json` with the line of each source; the readings in it and the hash that ties kept answers to them are the same as before                                |
| `npm run site`                                                                                        | 200 for the page and its script at `http://localhost:4173/`                                                                                                     |
| `uv run python tools/site_run.py --browser <headless shell> --shots`                                  | 25 pictures, 17 of them with other bytes: 14 by CORD's line on the queue, "Papers" and the scorecard, and 3 by less than a pixel in the size of a small picture |
| `uv run python tools/site_run.py --browser <headless shell>`                                          | 168 states, exit 0                                                                                                                                              |
| `npx --no-install vitest run` over the README, the desk, the scorecard, the additions and the screens | 425 passed                                                                                                                                                      |
| `uv run pytest tools` and the tests of the guard, the gallery, the walk and the desk                  | 530 passed                                                                                                                                                      |
| `npm run lint`, `npm run typecheck`                                                                   | exit 0                                                                                                                                                          |

**Found on the way.** The first walk was red on one card: with its half sentence the page of `generated-vn1-000095` grew by one pixel when its small picture came. A small copy has not quite the ratio of its page (339 by 480 for 1,131 by 1,600), and until then the difference of 0.09 pixels had been rounded away. The small pictures keep the ratio of their page now. And CORD's line stood first beside the scorecard's picture, which it stretched by 56 pixels; it stands under the four sources now, and the first view is as it was.

## Each new gate seen failing

One fault at a time in a copy, each in a group of its own with at most 2 GB and a limit on time.

| Planted                                             | Red | The first of them                                                               |
| --------------------------------------------------- | --- | ------------------------------------------------------------------------------- |
| the old sentence: nothing of the two is here        | 1   | and the old sentence stands nowhere                                             |
| one more picture of FATURA in the allow list        | 1   | with the counts of the allow list and of the keys                               |
| one label of CORD fewer in the key                  | 1   | with the counts of the allow list and of the keys                               |
| one text in CORD's key                              | 1   | and no picture of a receipt and no text of one is among it                      |
| a folder with CORD's papers that no list names      | 1   | names every place that holds something of CORD                                  |
| the licence page loses FATURA's authors at its head | 1   | with the counts of the allow list and of the keys                               |
| the README's table has 8.4% for 9.4%                | 1   | the two merged                                                                  |
| one interval of A in the README is another          | 1   | extractor A by source                                                           |
| the README counts the records' holds wrongly        | 1   | against the shop's records                                                      |
| the README names a command that is not there        | 1   | every npm command that the README names is there                                |
| a page gives an old size                            | 1   | the sizes that the pages give of the site's data are the files' own             |
| an action by its version                            | 1   | test_every_action_is_pinned_by_its_commit                                       |
| the gate says that nothing of a receipt is here     | 1   | test_what_is_refused_is_a_text_line_and_not_every_number_of_a_receipt           |
| the card does not say what the tax rate is          | 1   | is told what a field means wherever its name leads B to something else          |
| the same, on the screen                             | 1   | says what a field means where its name does not, and nowhere else               |
| browser: the same                                   | 1   | `a_paper_is_released`: "The one tax rate of the whole paper." is not to be seen |
| the order's second number has no half sentence      | 1   | is told what a field means wherever its name leads B to something else          |
| the rate of a line gets the sentence of the paper's | 1   | says what a field means where its name does not, and nowhere else               |
| the button does not say what to do with several     | 1   | says what a field means where its name does not, and nowhere else               |
| browser: the same                                   | 1   | `a_paper_is_released`: "The paper prints none, or several" is not there         |
| an order is shown by its second number              | 1   | sees an order by its own number                                                 |
| the scorecard does not name CORD's authors          | 1   | names the authors of the receipts that it counts, with their licence            |
| the queue does not                                  | 1   | names the authors of the receipts wherever it counts them                       |

**Seen before the tests were there:** with 8.4% for 9.4% in the README's table, and with an action by its version, nothing was red; the round says so, and it was so.

## After the review of `81967e5`

The review passed the pull request with conditions ([on GitHub](https://github.com/KaneNguyen03/fair-copy/pull/27#pullrequestreview-6589801965)). It found no text of a receipt by four ways of its own. Each point was tried again before it was mended, and each was so.

- **S1, three sentences about what stands here.** Of the spike's 40 receipts 20 are among the 142 of the keys: their identifiers are the heads of picture hashes in `evals/words/`. So 20 more stand here. Dates stand here as well, 138 values on 18 receipts in four predictions. And FATURA's ten pages were fetched and are committed; what is not committed are the files of labels. The test counts the spike's receipts less those of the keys, and the receipts with a date.
- **N1, by ear.** The half sentence describes the heading that takes the focus. The browser run reads it in Chromium's tree for readers by ear, on the tax rate's card.
- **N2, the rate of a line** has a half sentence too. One that is true of every paper could be found, since the field means what stands in the line itself. On 17 papers of ours with one line B gives the rate from below the table, and the key has none in the line on any of them.
- **N3.** `docs/screens.md` names every field by what one wrong value does on the 120 cases that are released rightly, and a test makes that table again. It is more than the review found: a line's discount is never noticed, one wrong of the supplier's name and tax number often is not, and a wrong invoice number seldom is. The queue says that an answer is held against a value on record.
- **N4.** The test reads every file that is tracked or would be added. The 15 code files that name a paper are listed one by one. Every named place has to hold something of its source. In every JSON file with an entry of a receipt each string has to be one of our words, a field's name, a code, a date or a hash, and so has each cell of a result's row that names one.
- **N5.** The README says that the port can be another.
- **The README's first paragraph** says what it does, for whom, and one result with its limit, and a test holds its figures.

**Found on the way.** With one sentence more in a line of the receipt's table the next heading landed 0.08 pixels above the window on a phone, and the run was red: a heading that takes the focus was scrolled to the very edge. It has some room now.

| Planted                                                                       | Red | The first of them                                                                                                 |
| ----------------------------------------------------------------------------- | --- | ----------------------------------------------------------------------------------------------------------------- |
| the reviewer's 1: a new file with a receipt's amounts in `tools/fixtures/`    | 1   | every file that holds something lies in a named place                                                             |
| the reviewer's 2: a new file with a text of FATURA in `batch/tests/fixtures/` | 1   | every file that holds something lies in a named place                                                             |
| the reviewer's 3: a named place that is empty                                 | 1   | every named place holds something                                                                                 |
| the same, a place of another source                                           | 1   | every named place holds something                                                                                 |
| the reviewer's 4: a short text in place of `withheld` in a prediction         | 1   | and no text of one, in no file that has an entry of a receipt                                                     |
| an amount as it was printed, in a result                                      | 1   | and no text of one, in no file that has an entry of a receipt                                                     |
| a text in a row of a result's table                                           | 1   | nor in the rows of the results that name one                                                                      |
| 40 receipts more from the spike                                               | 1   | with the counts of the allow list and of the keys                                                                 |
| no word of the dates                                                          | 1   | with the counts of the allow list and of the keys                                                                 |
| dates on 17 receipts                                                          | 1   | with the counts of the allow list and of the keys                                                                 |
| the README's first paragraph has 17 of 192                                    | 1   | and so is its first paragraph                                                                                     |
| the heading is not tied to its sentence                                       | 1   | says what a field means where its name does not, and nowhere else                                                 |
| browser: the same                                                             | 1   | `a_paper_is_released`: by ear "Tax rate" is described as [""]                                                     |
| the rate of a line has no sentence                                            | 1   | is told that the rate of a line stands in the line, where a table of one line has none                            |
| docs/screens.md says that a wrong series is never released                    | 1   | gives one wrong answer to each field of a paper that may be released, and docs/screens.md says what becomes of it |

## Not checked

- No one who uses a screen reader has heard the new half sentences.
- `npm run site` was tried on a machine without a browser window, where it prints an error and serves the page. That it opens a browser where there is one is what Vite says of its `--open`.
- Whether a visitor understands the half sentences was not tried on anybody.
- The figures in the README's sentences were compared by the round and not again.
