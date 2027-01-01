# The queue and the review

Plan entry 18, built in two pull requests. This page says which papers stand in the queue and by what rule, what a question and an answer are, where a question points on the paper, and what the data holds. The first pull request, 18a, holds the data, the places, the pictures and the clerk's logic, and no screen; the two screens are 18b.

## Which papers stand in the queue

_Written and pushed before the papers were drawn, and before anything about the drawn ones was counted._

The 24 papers of the queue are a small copy of the 300 papers of calibration, drawn by a rule and not by how they look.

1. **Only calibration.** No paper of test and none of the sealed thirty is in the draw. Both readers have read all 300.
2. **As many of each kind as 24 of 300 makes,** the rest given to the largest remainders:

   | Kind of paper          | Of 300 | Of 24 |
   | ---------------------- | ------ | ----- |
   | real receipt, CORD     | 100    | 8     |
   | FATURA invoice         | 50     | 4     |
   | our English invoice    | 65     | 5     |
   | our long invoice       | 18     | 1     |
   | our Vietnamese invoice | 46     | 4     |
   | our till receipt       | 14     | 1     |
   | our purchase order     | 7      | 1     |

3. **Within a kind, by a hash.** The papers are ordered by the SHA-256 of `fair-copy/queue/2027-01-01/` followed by the paper's identifier, in hex, and the first are taken.
4. **One shop.** Our invoices are held against the records of the first of calibration's four rounds, `db/seed-calibration-1.sql`. The other papers have no records.
5. **Drawn once.** What comes out stands, however many of them are on hold. If no paper is on hold, the plan's coordinator is asked; nothing is drawn again in silence.

Nothing of the 8 real receipts is shown before they are signed off. They are in the count all the same, since leaving them out would make the queue look easier than the 300 are.

**What had been seen when this was written:** the tables of `docs/merge.md` and `docs/reconcile.md` over all of calibration, and a handful of papers named there. Not: any figure by paper for the papers this rule draws, nor which they are.

## What came out

_Counted after the draw, by `node tools/desk.ts report`, which a test runs again._

|                                                         | The 24           | The 300             |
| ------------------------------------------------------- | ---------------- | ------------------- |
| passes without a person                                 | 0 (0%)           | 0 (0%)              |
| somebody has to look                                    | 21 (88%)         | 240 (80%)           |
| on hold                                                 | 3 (13%)          | 60 (20%)            |
| on hold, of the papers with records                     | 3 of 10 (30%)    | 60 of 129 (47%)     |
| values both readers give alike                          | 567 of 855 (66%) | 7958 of 11122 (72%) |
| questions on a paper but for CORD's, middle and most    | 9, 57            | 9, 83               |
| papers with records whose decision waits for one answer | 6 of 10 (60%)    | 43 of 129 (33%)     |
| for none, and core finds what holds or stops it         | 1 of 10 (10%)    | 28 of 129 (22%)     |
| for none, and core finds nothing                        | 1 of 10 (10%)    | 19 of 129 (15%)     |

- **The queue is kinder than calibration on holds and harsher on values.** Three of its ten papers with records are on hold, against 47% of calibration's. Its values are alike less often.
- **Against the records of this queue, those of round 1, no paper passes without a person,** neither of the 24 nor of the 300. On 298 of them a question is open: the values that are accepted are those that both readers give alike, all of them and no other. The other two, `generated-000245` and `generated-000457`, have no question and differ from their orders. Against the other three rounds of calibration one paper does pass: `generated-000457` against round 2. So the page speaks of values and of answers, and not of papers that passed.
- **"Most papers wait for one answer" is true of this queue and not of calibration.** A decision waits for one answer on 6 of the queue's 10 papers with records, and on 43 of calibration's 129; on 47 of those it waits for none. On 28 of the 47 core has read surely already what holds or stops them; on the other 19 core finds nothing that does, and they wait for their other questions alone. The queue has one of each kind, `generated-000049` and `generated-000338`. The page counts its own papers, live, and says nothing of other papers.

## Why the page counts over 16 papers

The page opens 16 of the 24. The eight receipts of CORD stand as one closed group, with a count and nothing else: no picture, no thumbnail, no identifier, no value and no text, until Kane signs them off (`AGENTS.md`, rule 6). A count over 24 that moves when the visitor answers would hold eight papers that no answer can move. So:

- the headline and the live counts are over the 16 that can be opened: 520 of 729 values alike before any answer;
- the closed group's line carries its own share: 47 of 126.

Together they are the 567 of 855 of the table above. The receipts are the harder part: leaving them out without a word would raise the share from 66% to 71%.

## What a question is

`site/src/desk/clerk.ts` merges the two readings with core, marks them with core's validators and holds them against the records with core's `reconcile`, in the browser. A value is accepted by core's frozen calibrator and threshold. A question is one of five things:

- the readers give different values;
- only A gives one;
- only B gives one;
- a text stands where a value should, and core made no value of it;
- the kind of paper needs the field and neither reader gives it (`required` of `evals/`, the same rule as in `docs/merge.md`).

A sixth comes from the visitor: a value that nobody asked about was answered with something core does not take. That is an accepted value, or one that neither reader gives and the paper does not need, such as a discount.

First come the questions that the decision waits for, by the `waitsFor` of core's reasons, then the rest.

**An answer** is A's reading, B's reading, a typed text, or "the paper prints none". A line of the table can be dropped whole, since the merge has more lines than the paper on 10 of calibration's 150 papers of ours and fewer on none; a line cannot be added. Any value can be answered, an accepted one too. A typed text goes through core's `readField`. What core refuses or finds ambiguous is not taken: the question stays open with core's own reason. That holds for an accepted value too: whoever disputes it opens it, and it stands among the open questions until the answer is mended or taken back. An unanswered question holds its paper by itself.

**How a paper stands** comes from core's decision and from what is still open:

| Standing       | When                                                                             |
| -------------- | -------------------------------------------------------------------------------- |
| `on hold`      | core says so, whatever else is answered                                          |
| `needs review` | core says so, or a question is open, or a validator still marks something        |
| `matches`      | core finds nothing against the records, nothing is open and nothing is marked    |
| `settled`      | the same on a paper that has no records, so nothing was there to hold it against |

Only `matches` is a release. Nobody can clear a hold or a finding by hand: when nothing is left to ask, the paper stays where core puts it, with core's reason beside it. Of the queue's ten papers with records, a clerk who answers everything rightly ends with three that match, two that stay to be looked at and five on hold. One of the three on hold comes off it, and three others come onto it, since only the right values show what differs from the record.

**The desk decides as core does.** Over all 516 dealt cases of calibration the decision and every reason are the same as in entry 16's own judge, before any answer and after a clerk who answers rightly. That clerk answers through the same four answers as a visitor, and drops lines.

## Where a question points

B names no place. A's words have theirs, so a place is always A's: entry 13's frozen mapper runs again over the committed words (`evals/words/`) and says which words it took for which field. `PYTHONPATH=batch/src uv run python -m fair_copy_batch.desk places` writes them to `site/src/desk/placed.json`, as shares of the page.

| What the question is about           | What is shown                                                                                             |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| a value that A took from somewhere   | that place                                                                                                |
| a value of the table without a place | the strip of the page that holds the table, from A's first line to its last, if the condition below holds |
| anything else                        | the page                                                                                                  |

| On the 150 papers of ours                                                    | Of           |
| ---------------------------------------------------------------------------- | ------------ |
| an accepted value stands where A's place says                                | 6679 of 6683 |
| an accepted value whose box leaves out more than a twentieth of its width    | 36 of 6683   |
| an accepted value whose box leaves out more than a twentieth of its height   | 1162 of 6683 |
| an accepted value whose box leaves out more than a fifth of its height       | 111 of 6683  |
| of those cut by more than a twentieth of their height, more below than above | 1119 of 1162 |
| a value in question that A gives stands there                                | 814 of 844   |
| papers that have a strip of the table                                        | 147 of 150   |
| cells of the table inside the strip                                          | 5438 of 5438 |
| cells asked about without a place, inside the strip                          | 69 of 69     |
| the same if the strip stood on every paper                                   | 120 of 144   |

These were counted once, on 1 January 2027, over the true boxes of all 150 papers of ours, which the generator makes again from their seeds (`python -m fair_copy_batch.desk measure`, about ten minutes, then `node tools/desk.ts measure`). CI holds the twelve of ours in the queue.

- **The condition of the strip was found on these same papers.** Without it 24 of 144 cells lie outside, all on three papers where A missed the first or the last line. With it, the first and the last line of the merged table must both have a place of A's. That it then fails on none is what it was made for, and no proof for other papers.
- **Searching for B's text on the page was tried and left out.** It was wrong on 20 of the 84 that could be judged. Pointing at the table's row was wrong on 8 of 78.
- **A question's place can be wrong with its value.** Where A took a stamp for the supplier, the box stands on the stamp: that is where A looked.
- **A box that is cut out of a line is made wider,** by 0.6 of the line's height on each side that lies inside the line. A's words share their line by the count of their letters, so a date after its label lost its first figure: before this, 285 of 6,683 accepted values lost more than a twentieth of their width, and now 36 do.
- **In height a box is less exact than in width.** 1,162 of the 6,683 lose more than a twentieth of their height and 111 more than a fifth. Nearly always more is missing below than above; why was not looked into. The measure of "stands where" does not see that: it tells a box on the wrong line from the right one, and not one that sits half a line off.
- **FATURA has no boxes for these pages in this repository's data,** so the four were looked at by eye, all 81 values that A took: each box stands on what A read. Two of them are no such field: A takes "in your payment notes" for an invoice number, and a postal code for a service charge. Both are questions.

## One tap for B's

| B's reading in a question about the table, on 91 papers of ours | Of               |
| --------------------------------------------------------------- | ---------------- |
| is right                                                        | 200 of 560 (36%) |
| is wrong                                                        | 124 of 560 (22%) |
| is not on the paper                                             | 236 of 560 (42%) |
| stands where the damage leaves nobody to judge                  | 139              |
| fills a whole line rightly                                      | 145 of 356 (41%) |
| given by B alone, in a column the paper does not have           | 116 of 387 (30%) |

Taking B's reading for a line is one tap. **There is no tap that takes B's for a whole table:** it would be right in about one value of three, and wrong thirty times at once. Entry 15's figure, that B is the right one of two when A is wrong, is about single values that are printed; here 42% of what B gives is not on the paper at all.

What a person can answer for a whole table is whether a column is there, since that is seen at one look. So where cells of a column are in question on two lines or more, and no cell of it was given by both readers or answered with a value, the page shows the table and asks whether it has such a column. "The paper has no such column" answers every open cell of it with "the paper prints none", says how many they are, and leaves each to be changed alone.

| A whole column in question, on 40 papers of ours | Of               |
| ------------------------------------------------ | ---------------- |
| the paper has no such column                     | 39 of 56 (70%)   |
| cells that one tap then answers                  | 359 of 499 (72%) |

On the other 17 the column is there and the readers missed or misread it, so the question is open and never answered by itself.

## What a row of the queue shows

A row shows the supplier, the number and the total. Where one of them is in question, one reading stands there with "in question" beside it: that of the reader who is right more often when this field is in question, and the other's where that one gives nothing.

| A value of a row in question, on papers of ours | A is right     | B is right     |
| ----------------------------------------------- | -------------- | -------------- |
| supplier                                        | 9 of 72 (13%)  | 41 of 72 (57%) |
| invoice number                                  | 19 of 37 (51%) | 8 of 37 (22%)  |
| total                                           | 4 of 10 (40%)  | 5 of 10 (50%)  |

So the supplier and the total are B's and the number is A's, for every paper alike. On the receipt of the queue B is wrong; the card has both readings.

**What core found** is told in the queue and above each reason by a short phrase of the site, one for each rule and state that core can give (`reasonPhrases` in `site/src/desk/labels.ts`): core's "not told" says nothing to a visitor. What the paper and the record say beside it is core's.

## The numbers in core's sentences

Core's `inWords` prints money in its smallest unit and quantities in thousandths: "total 418000 GBP". Its file is part of entry 16's frozen record. So `site/src/desk/words.ts` formats the numbers in the `paper` and the `record` of a reason with core's own formatters, before `inWords` makes the sentence. Over every reason of the 516 cases, before and after the answers, nothing but the numbers changes, and each reads back to the number that core gave. **`inWords` should do this itself when core is next opened,** since from outside a number can only be told from a word by what stands around it.

## The data and the pictures

| File                            | What                                                                                                                                                             | Bytes     | Gzipped |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------- |
| `site/src/desk/drawn.json`      | both readings of the 16, why a reader has none, the records of round 1, the three counts of CORD, FATURA's line, a hash that ties kept answers to these readings | 222,934   | 17,636  |
| `site/src/desk/placed.json`     | A's places, where beside a box its number covers no print, the strips, the names and sizes of the pictures                                                       | 74,549    | 13,074  |
| `site/public/papers/`, 17 pages | ours as WebP, 1,600 pixels long; FATURA's four JPEGs byte for byte                                                                                               | 1,005,502 |         |
| the same, 16 small copies       | WebP, 480 pixels long                                                                                                                                            | 164,064   |         |

- The heaviest page is 288 kB (`generated-000070`, a noisy one). A page loads when its paper is opened.
- The small copies belong to the first view, and so do four font files of 406 kB. With React, the logic and the data gzipped that makes about 690 kB if all sixteen are loaded at once. 18b measures it in the browser.
- Each page of ours is drawn again from its seed and held against the golden set's hash and against the hash of the picture that A read. FATURA's are held against the manifest and against what A read, and are decoded only after the guard has let them in.
- All files are listed in `tools/allowed_media.json`.

To make them again: `node tools/desk.ts draw`, then `fair_copy_batch.desk` with `places`, `fetch` (asks Zenodo) and `pictures`.

## What the screens have to know

- **The attribution line stands beside each FATURA picture.** It is `attribution` in the data, taken from `docs/data/licences.md`.
- **The order of the queue** is made in `queue.ts`: the papers that are surely on hold, then those on hold in doubt, then the others with records, then the rest, as they stood before any answer, so that no paper jumps away under the visitor's hand.
- **These are calibration's papers, drawn by a rule;** the page says so in one line. What test says belongs to entry 19.
- **Why a reader is silent** stands in `refused`. Two papers of calibration lack B's reading; neither is in the queue, so only a test meets one.
- **Of the 248 questions on the 16 papers, 95 have a place, 85 the strip of the table and 68 nothing but the page.** Most of the 68 are header fields that only B gives. 22 of the places are several boxes, such as an address of two lines.
- **Where there is only the page, it opens at a width at which its print can be read.**
- **The card of a question without a place says why:** only B gives this, and B names no place.
- **The supplier's name can be a wrong reading or none at all.** What the queue shows as the name of a paper must not look surer than its value.

- **Answers that come out of the browser's storage have to be checked before `settle` sees them.** It throws on an answer that is none (`null`, a text, `{"from":"c"}`) and on a reading taken for a field that the paper does not have, and the queue goes over all papers, so one broken entry would leave no row at all. A typed text on such a field, or on a line that is not there, does not throw: it opens a question that nobody can see, and holds the paper. So every path that the paper does not have is dropped, lines included, and a broken entry costs that entry alone. Nothing of an answer is ever set as HTML.
- **"CC BY 4.0" in FATURA's line links to the licence.** The line in the data is plain text; the licence asks for its text or a link.

## Limits

- These are papers that were already read. Nothing here reads a new one.
- The clerk of the tests answers rightly. What visitors answer is not known, and a wrong answer is taken as it is given.
- A paper whose table has too many lines is asked about only through its open cells. On calibration there is always one where the decision waits for it; that is a fact of these papers and not a rule.
- The places are as good as A's words. They were measured on papers of ours and looked at on four of FATURA's.
