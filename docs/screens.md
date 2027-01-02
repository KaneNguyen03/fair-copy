# The queue and the review

Plan entry 18, built in two pull requests. This page says which papers stand in the queue and by what rule, what a question and an answer are, where a question points on the paper, and what the data holds. The first pull request, 18a, held the data, the places, the pictures and the clerk's logic; the second, 18b, the two screens and their run in a browser. The pictures in [screens/](screens) show them.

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

729 less 520 is 209, and the page counts 248 questions. The other 39 are texts that core made no value of: each is a question, and none is counted as a value.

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

**What a field means, where its name does not say it,** stands in half a sentence on its card, the same for every paper (`meaningOf` in `site/src/desk/labels.ts`). Round 1 found the worst case: the question "Tax rate" means the one rate of a paper that has only one. On a paper that prints 20% and 0% B reads 20%, the 20% stands on the page, and the right answer is that there is no single one. So that card says what it asks, and its button reads "The paper prints none, or several". The others were found by a count over calibration's 150 papers of ours: where the key has nothing for a field of the header and B gives a value, how often does this value stand on the paper as something else?

| A field that the paper of ours does not have, and B gives a value | It is printed there as something else |
| ----------------------------------------------------------------- | ------------------------------------- |
| series                                                            | 47 of 49 (96%)                        |
| purchase order                                                    | 42 of 48 (88%)                        |
| tax rate                                                          | 31 of 31 (100%)                       |
| amount due                                                        | 27 of 27 (100%)                       |
| due date                                                          | 17 of 18 (94%)                        |
| subtotal                                                          | 14 of 14 (100%)                       |
| period from                                                       | 8 of 8 (100%)                         |
| period to                                                         | 8 of 8 (100%)                         |
| order number                                                      | 7 of 7 (100%)                         |

These nine have their half sentence, and it is tied to the heading of the card, so that whoever lands there by ear hears it before the choices. An order's own number is the field "Purchase order", and the field "Order number" means a second one; the queue and the head of an order show the order's own. Four more names lead B wrong in more than half of their 30 cases and have no sentence, since the name says what is meant: the buyer, the buyer's address, and the tax numbers of both, where B gives a telephone number or the other side's. A service charge, a discount or a rounding that B makes up is mostly a 0 that stands nowhere.

Inside the table one field has such a sentence, the tax rate of a line: it means the rate that stands in the line itself. Where the table has several lines and no such column, the page asks for the column. On 17 papers of ours the table has one line, nobody asks for a column, B gives the rate that stands below the table, and the key has none in the line on any of them.

On FATURA's four papers the tax rate is asked three times, and nothing that was read is one: 2.5% is the interest on late payment, 1.78% the discount, and the third is a 0. The card says the same there.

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

What a person can answer for a whole table is whether a column is there, since that is seen at one look. So where cells of a column are in question on two lines or more, and no cell of it was given by both readers or answered with a value, the page shows the table and asks whether it has such a column. "The paper has no such column" answers every open cell of it with "the paper prints none", says how many they are, and leaves each to be changed alone. "There is one" opens the table at the first open cell of that column. It is no answer by itself: the column is asked about until one of its cells has a value.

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

**What core found** is told in the queue and above each reason by a short phrase of the site, one for each rule and state (`reasonPhrases` in `site/src/desk/labels.ts`): core's "not told" says nothing to a visitor. What the paper and the record say beside it is core's. A phrase has to be true of every kind of evidence that core puts under it, and not only of the usual one: a supplier is "not one on record, or not only one", since two can share a name, and a bank account "may not be the supplier's", since either the account can be in doubt or the supplier. The log holds all 24 against a case of each (`docs/qa/entry-18-screens.md`); two of them core never gives.

## The numbers in core's sentences

Core's `inWords` prints money in its smallest unit and quantities in thousandths: "total 418000 GBP". Its file is part of entry 16's frozen record. So `site/src/desk/words.ts` formats the numbers in the `paper` and the `record` of a reason with core's own formatters, before `inWords` makes the sentence. Over every reason of the 516 cases, before and after the answers, nothing but the numbers changes, and each reads back to the number that core gave. **`inWords` should do this itself when core is next opened,** since from outside a number can only be told from a word by what stands around it.

## The data and the pictures

| File                            | What                                                                                                                                                                       | Bytes     | Gzipped |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------- |
| `site/src/desk/drawn.json`      | both readings of the 16, why a reader has none, the records of round 1, the three counts of CORD, the line of each source, a hash that ties kept answers to these readings | 223,148   | 17,754  |
| `site/src/desk/placed.json`     | A's places, where beside a box its number covers no print, the strips, the names and sizes of the pictures                                                                 | 74,549    | 13,074  |
| `site/public/papers/`, 17 pages | ours as WebP, 1,600 pixels long; FATURA's four JPEGs byte for byte                                                                                                         | 1,005,502 |         |
| the same, 16 small copies       | WebP, 480 pixels long                                                                                                                                                      | 164,064   |         |

- The heaviest page is 288 kB (`generated-000070`, a noisy one). A page loads when its paper is opened.
- **The first view weighs about 820 kB at 1,280 pixels,** with script and styles as gzip sends them: 486 kB are the five font files, 164 kB the sixteen small pictures, 162 kB the script with React, core and the data of all five pages, 7 kB the styles. On a phone the pictures of the lower rows come as one scrolls.
- Each page of ours is drawn again from its seed and held against the golden set's hash and against the hash of the picture that A read. FATURA's are held against the manifest and against what A read, and are decoded only after the guard has let them in.
- All files are listed in `tools/allowed_media.json`.

**What the fonts are needed for,** counted on 1 January 2027 over the queue and all sixteen papers with every fold open. Together the pages need 134 characters, and no file lacks one.

| Font file              | Bytes  | Characters in it | On the pages | In the first view at 1,280 |
| ---------------------- | ------ | ---------------- | ------------ | -------------------------- |
| Source Serif Regular   | 107 kB | 920              | 114          | 44                         |
| Source Serif Semibold  | 112 kB | 920              | 88           | 31                         |
| Source Serif Italic    | 80 kB  | 919              | 14           | 14                         |
| JetBrains Mono Regular | 92 kB  | 1,372            | 80           | 16                         |
| JetBrains Mono Bold    | 95 kB  | 1,372            | 29           | 23                         |

The first view uses all five at 1,280 pixels and four at 390, where JetBrains Mono Regular comes only further down. The italic serves one sentence of the headline. What cutting the files down would save is not known: that needs a tool.

To make them again: `node tools/desk.ts draw`, then `fair_copy_batch.desk` with `places`, `fetch` (asks Zenodo) and `pictures`.

## The two screens

**The queue.** One sentence counts the papers that still have a question and how many of them wait for one answer first; one button opens a paper on hold. "First" is meant: the decision of six papers waits for one question now. After its right answer core decides on four of them and asks for the order number on the other two, and on all six other questions stay open. The three papers in the picture beside it were picked out of the drawn ones for their looks; the rule drew the queue and not them. Below stand three groups: on hold, held against the shop's records, and no records to hold them against. A paper moves to the second group when its hold is lifted. Within a group the order is that of the untouched queue (`queue.ts`), so nothing jumps while the visitor works. The eight closed receipts are the last row, without a link.

**A paper.** What core found stands first, each reason with the paper's side and the record's; then what does not add up; then the questions, one open at a time and the decision's first. An answer opens the next one. Whoever answers in a line stays there: the next open cell of that line is next, then the next line, so the 36 open cells of the queue's receipt are 36 taps and one to open the table. The lines of the table are folded into one group until then, and a question about a whole column comes before the single fields. Below stand what the visitor answered, each to be taken back, what both readers agree on, and the fields that neither gives; every one of them can be opened and answered.

- **Nothing asks for what it does not show.** A question has the place, the table over its whole width, or the small page, and the large page is one tap away.
- **A reading without a value says so.** Where core made no value of a reader's text, the text is struck through with core's reason beside it, and the card says which reader gives a value.
- **A box is a link to its question.** Its number stands where it covers no print that A found, and is left out where there is no such side. Boxes of settled values are for the pointer alone; a keyboard reaches the same values in the list, without stepping through some 140 boxes on the long invoice.

  | A value with a place, on the 16 papers                          | Of               |
  | --------------------------------------------------------------- | ---------------- |
  | a side of its box is free of print, so a number can stand there | 596 of 615 (97%) |

- **Answers stay in this browser** under one key, tied to these readings by a hash. What comes back is checked first: what is none, or belongs to no field or line of the paper, is dropped alone. A text that core refused is kept, so that a dispute survives closing the page. Where the browser keeps nothing, or no more, the page says so and goes on; the answers then hold until it is closed.
- **Two tabs share the answers.** Before the page writes, it reads what is there and changes only the paper it is on, and it takes over what another tab has written. Where both answer the same field of the same paper, the later answer stands. A tab whose own answers could not be kept loses them to those of the other tab, and says so.
- **"Clear my answers" can be undone** until the next answer is given, in this tab or another. Then the page says "What you cleared is gone." Opening the page anew ends it too.
- **An answer taken back leads to its question:** in the table to its cell, and for a whole column to the question about the column.
- **What happened is said aloud:** taken, not taken and why, or taken back, and how many questions are left. After a refusal the focus stays in the field that refused.
- **The title** names the paper, with a question mark behind a name or number in question, or the queue with the papers that are left.
- **A reader without a reading is named with its reason.** Two papers of calibration lack B's; neither is in the queue, so only a test shows it.
- **These are calibration papers,** and the page says that they prove nothing about new ones. What test says stands on the [scorecard](scorecard.md), one link away.
- **FATURA's line** stands under the picture on the paper's page; in the queue each of its rows leads to it. It links to the licence. CORD's line stands under it in the queue, on the scorecard and on "Papers", since each of them prints counts of its receipts.
- Of the 248 questions on the 16 papers, 95 have a place, 85 the strip of the table and 68 nothing but the page. Most of the 68 are header fields that only B gives.

**What differs from the mock-ups of entry 3:** no paper is auto-accepted, and there is no button to hold or to accept: a tap on a reading is the answer, and core holds. There are no dates of arrival, no filters and no letter keys. Single letters as keys would need a switch to turn them off (WCAG 2.1.4); Tab and Enter do everything. On a phone the whole page stands small beside the name instead of large above the questions, so that the stamp and the first reason are in the first 844 pixels.

## The run in a browser

`tools/site_run.py` serves the built site for as long as it runs and starts every way at the queue with an empty storage. It clicks where a pointer would, checks that nothing lies over what it clicks, and types with keys. CI runs it as a job of its own with the Chrome of GitHub's image, whose version it prints; it is not a required check until Kane says so.

- **168 states,** at 390 and 1,280 pixels, most of them in both schemes: `axe-core` with the rules of WCAG 2.0 to 2.2 A and AA and its best practices.
- **What the page says** is held in each of them against the stamp and the count of open questions: the heading, the last sentence, the spoken sentence, the title and the order of the lines. What a visitor must see has to be visible, and no text may lie under something else.
- **Where a box stands** is measured in the screenshot and not in the styles: on each side of the place that `placed.json` names there has to be the colour of a box. That holds for the 127 boxes of questions on the sixteen papers and on one large page. 29 cuts are compared with the print of their page.
- **The ways a visitor takes:** an invoice released, by pointer and by keys alone; a table answered by single taps; answers taken back, cleared and brought back; two tabs; a browser that keeps nothing; text twice as large at 390 pixels, and every page so at 320; forced colours; the scorecard from the queue and back, with every fold open, in large text too, and printed; the papers and "how it works" from the navigation, with every fold open, a page opened large, moved by the keys and closed ([gallery.md](gallery.md#held-in-a-browser) says what is measured there).
- **What else axe does not see:** nothing wider than its window at 320, 390, 768, 1,024 and 1,280 pixels; no word of the scorecard, the papers or "how it works" broken at any of them, in both sizes of text, but a web address; beside each figure of a stacked table the name of its column, and every head of a column in Chromium's tree for readers by ear; the room of each supplier's name and whether it is cut; where the focus goes after an answer, that it is in sight and that it is seen; the order of the headings; that nothing is asked of another host; that no page moves when its pictures come; that the page stays beside the questions; and the contrast of some 840 texts that axe leaves open because something overlaps them.
- **Contrast on the pictures** is measured by `tools/contrast.py` from the tokens, since no tool can tell it from a picture.

`--shots` takes the pictures in `docs/screens/` by the same clicks. **The committed ones come from Chromium's headless shell 159** (Playwright's build 1255) and come out byte for byte with it. The full Chrome of the same version gives other bytes for all 25, and it calls itself by the same name and number, so take them with the headless shell.

## Limits

- **Answers can be lost in two corners, and the page says so in each.** Neither releases a paper. Where the browser's storage is full and later has room again, the answers of another tab take the place of those that were never kept. And answers of more than a million characters together are not kept: they hold until the page is closed, and the last ones that were kept come back after that.
- **The boxes on a picture are small.** A box is as high as its print, 7 to 36 pixels at 1,280 and half of them under 16, where WCAG 2.2 asks for 24. Each has its card or its row in the list, which is the exception that the rule names (2.5.8, equivalent). axe names one such box, and the run excuses boxes alone.
- No one who uses a screen reader has used the page.
- These are papers that were already read. Nothing here reads a new one.
- **A wrong answer is taken as it is given, and it can release a paper.** The clerk of the tests answers rightly; what visitors answer is not known. So this was tried on the 120 cases of calibration that a right clerk ends with a release: one field gets a value of another paper, and everything else stays right. How often is the paper released all the same, without a mark?

  | Released with one wrong value | Field                                                                                                                                                                                     |
  | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | in all 120 cases              | supplier's address, buyer, buyer's tax number, buyer's address, series, amount due, a line's description, a line's discount                                                               |
  | in some of them               | period to 116, invoice number 113, period from 111, a line's tax rate 96, date 83, due date 67, supplier 55, supplier's tax number 54, tax rate 24, service charge 1, a line's quantity 1 |
  | in none                       | purchase order, currency, subtotal, discount, tax, rounding, total, bank account, a line's unit price, a line's amount                                                                    |

  What stands on no record and adds up with nothing else is taken on the visitor's word. A supplier is found by the name or by the tax number, so one of the two can be wrong. A wrong invoice number is noticed only when it is that of an earlier invoice, and a date only when it contradicts something else on the paper. A line's discount is never noticed, since core takes an amount before its discount as well as after it.

  The tax rate is released in the 24 cases whose lines hold two rates: core's rule looks at the rates of the lines there and not at the one below. In the queue these are `generated-000372` and `generated-000338`, where a wrong 20% ends with "Released". On all 31 papers of ours of that kind core marks the same things with B's rate and without it. Until round 1 the browser run itself took the 20%. The third released paper in the pictures, `generated-vn1-000095`, is answered with B's readings, and some of these have a wrong letter: that is such a release too.

- A paper whose table has too many lines is asked about only through its open cells. On calibration there is always one where the decision waits for it; that is a fact of these papers and not a rule.
- The places are as good as A's words. They were measured on papers of ours and looked at on four of FATURA's.
