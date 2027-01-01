# Entry 18: the queue and the review

Plan entry 18, in two pull requests. This log holds **18a**: the papers of the queue, their places and pictures, and the clerk's logic. There is no screen in it, and nothing for Kane to look at yet. Branch `KaneNguyen03/fc-18-screens` from `main` at `0544ca2`, after pull request 19 was merged. [screens.md](../screens.md) says what the figures mean.

No model ran and neither extractor read anything. No picture, key or reading of test was opened. The frozen records of entries 13 to 16 did not move, and no package was added.

## The order of the work, on 1 January 2027 (UTC)

| Time  | What                                                                                           | Commit    |
| ----- | ---------------------------------------------------------------------------------------------- | --------- |
| 03:33 | the three tests and the sentence that the closing review of entry 17 asked for                 | `b304577` |
| 03:38 | **the rule that draws the queue, pushed before anything was drawn or counted**                 | `4ef1411` |
| 03:39 | the 24 drawn; drawn again by a second program in another language, with the same papers        |           |
| 03:54 | one page of design to the coordinator; answered at 03:58 with four changes                     |           |
| 04:15 | the four FATURA pictures fetched by range requests and pinned                                  |           |
| 04:24 | the places counted against the true boxes; again at 04:45, after the boxes had been made wider |           |
| after | the tests, the planted faults and this log                                                     | the next  |

## The three tests for entry 17

Each was seen red under its own fault before it was committed: a damaged text in a PNG that is charged nothing for the search behind it, a PDF page whose width alone is held to the longest side, and a paper that neither reader read being told as left out of the count. The first two are fixtures in `guard/hostile.py`, the third stands in `batch/tests/test_refused_papers.py`, and `docs/guard.md` has the sentence about the limit.

## Commands

| Command                                                             | Result                                              |
| ------------------------------------------------------------------- | --------------------------------------------------- |
| `npm run desk -- draw`                                              | writes `site/src/desk/drawn.json`                   |
| `PYTHONPATH=batch/src uv run python -m fair_copy_batch.desk places` | writes `site/src/desk/placed.json`                  |
| the same with `fetch`                                               | `4 pictures of FATURA fetched; manifest written`    |
| the same with `pictures`                                            | `33 files: pages 1005502 bytes, small ones 164064`  |
| the same with `measure`, then `npm run desk -- measure`             | the table of places in `docs/screens.md`            |
| `npm run desk -- report`                                            | the two other tables there; a test makes them again |
| `npx --no-install vitest run tools/desk.test.ts`                    | 32 passed at `572a30d`, 43 after the review         |
| `uv run pytest batch/tests/test_desk.py`                            | 12 passed at `572a30d`, 14 after the review         |

## What the tests hold

- **The draw.** The shares by kind, the 24 from `sets.json`, and the committed file byte for byte.
- **Nothing of CORD.** The data has three counts of them. The site is built with the data and the logic, and the built text is searched for every identifier of CORD's calibration papers, for every text that only their keys and readings have, for an amount in rupiah, and by `tools/cord_lines.py` for a line of a receipt. The folder of pictures holds the files of the sixteen papers and no other.
- **The desk decides as core does.** What the desk accepts is what the merge accepts on all 300 papers. Over the 516 dealt cases the decision and the reasons are those of entry 16's engine before any answer, and those of its clerk who answers rightly afterwards. All five ways to answer are used on the way.
- **The release.** The queue's ten papers with records, answered rightly to the end: three match, two stay to be looked at, five are on hold. None is released while a question is open.
- **The numbers in the reasons.** Every reason of the 516 cases, before and after: only numbers change, and each reads back.
- **The counts.** One paper fewer and one answer more, and they move.
- **Where a question points.** A's place by A's own number of the line, the strip only where its condition holds, the page otherwise, and never a place for what only B gives.
- **The pictures.** Each page of ours is drawn again and is closer to its own picture than to any other paper's, by at least twice; FATURA's are the pinned bytes.

## What was wrong on the way

- **A box cut the first figure off its value.** Found by looking at FATURA's four pages: a date after its label began at its second figure. Counted on our 150 papers, 285 of 6,683 accepted values lost a twentieth of their width or more; with the room that is now given it is 36.
- **A test that could not fail.** The first test of the release compared two lists that were both empty, since no paper is ever released while its other questions are open. It answers them all now, and names how each of the ten ends.
- **Five cases were decided otherwise than by entry 16's clerk.** On `generated-vn1-000015` and `generated-vn1-000102` the merge has a line too many, and a wrong quantity in it is accepted. Entry 16's clerk puts the whole column right once he is asked about it. The clerk of the test now does the same through the desk's answers, which shows that an accepted value can be corrected there.
- **An invoice number was taken for money.** "number 12 USD-9" became "$0.12-9" in the first version of the formatting. An amount is now known by the words before it and the sign after it. One case is left: where the readers differ over an invoice number and one of them reads exactly "12 USD", it would still be shown as money.
- **The small copy of a FATURA picture was decoded without the guard** in the first version. It goes through the same door as the readers' pictures, and the test that lists who may open a picture names the new place.
- **"Most papers wait for one answer" was too much.** It came from the middle over a clerk's simulated answers. It is true of 6 of the queue's 10 papers and of 43 of calibration's 129.
- **The figures of places in the page of design were smaller:** 4 of 6,493 accepted values and 23 of 782 in question. They left out the values that the damage has made unreadable by entry 7's rule, and the texts of A that are no value. Here both count: 4 of 6,683 and 30 of 844.

## Each new gate seen failing

One fault planted at a time in a copy outside this repository, held against the tests that should see it, then taken out again.

| Planted                                             | Tests red | The first of them                                                        |
| --------------------------------------------------- | --------- | ------------------------------------------------------------------------ |
| the queue is drawn with another word                | 1         | stand in the committed file as the draw makes them                       |
| the rest goes to the smallest remainders            | 2         | are as many of each kind as the rule gives                               |
| a receipt's identifier stands in the data           | 1         | only three counts of them stand in the data                              |
| one value of a receipt stands in the data           | 1         | only three counts of them stand in the data                              |
| the page's figure is another one                    | 1         | docs/screens.md holds every line of the report                           |
| a value is accepted below the threshold             | 1         | accepts what the merge accepts, without the readers' own figures         |
| an answered value stays a question for core         | 1         | and after a clerk who answers rightly                                    |
| 'the paper prints none' does not reach core         | 1         | and after a clerk who answers rightly                                    |
| a dropped line still counts for core                | 1         | and after a clerk who answers rightly                                    |
| a paper is released with a question open            | 1         | releases a paper only when it matches and nothing is left to ask         |
| a hold is not shown as one                          | 1         | releases a paper only when it matches and nothing is left to ask         |
| a typed text that is no value is taken              | 1         | keeps a question open when what was typed is no value, and says why      |
| a reading that is not there can be taken            | 1         | cannot take a reading that a reader did not give                         |
| the marks keep the rows they had after a drop       | 1         | leaves the marks of the other lines where they were when one is dropped  |
| the decision's questions do not come first          | 1         | is asked first for what the decision waits for, and each answer moves it |
| a number is changed on the way                      | 2         | are the only thing that changes, and each reads back as it was           |
| a quantity is taken for units                       | 1         | are the only thing that changes, and each reads back as it was           |
| any number before a currency is money               | 1         | read as a person writes them                                             |
| a sign may follow the currency                      | 1         | read as a person writes them                                             |
| a picture is not held against the manifest          | 1         | test_single_pictures_of_fatura_are_pinned_when_first_taken               |
| a picture that is not in the archive is passed over | 1         | test_single_pictures_of_fatura_are_pinned_when_first_taken               |
| a bank account is formatted too                     | 1         | are the only thing that changes, and each reads back as it was           |
| the holds do not stand first                        | 1         | stands with those on hold first, then those with records                 |
| no answer counts as one                             | 2         | counts what the page says                                                |
| the counts do not follow the answers                | 1         | counts anew with one paper fewer, and after one answer more              |
| the strip stands on every paper                     | 1         | is the page when the table's first or last line has no place             |
| B's value is shown at A's place of the same number  | 1         | is found by A's own number of the line, where the merge has another      |
| the desk needs Node                                 | 1         | the built files hold none of it, and the desk runs in a browser          |
| the attribution has lost its licence                | 1         | stand in the committed file as the draw makes them                       |
| one place is moved                                  | 1         | test_the_places_are_what_the_frozen_mapper_makes_of_the_committed_words  |
| a box is cut out of its line without room           | 1         | test_the_places_are_what_the_frozen_mapper_makes_of_the_committed_words  |
| the strip ends inside its first and its last line   | 1         | test_the_places_are_what_the_frozen_mapper_makes_of_the_committed_words  |
| any page passes for the one that was read           | 1         | test_a_page_the_readers_did_not_read_is_refused                          |
| FATURA's page is packed anew                        | 1         | test_faturas_pictures_are_the_pinned_ones_unchanged                      |
| FATURA's page does not pass the guard               | 1         | test_faturas_small_copy_is_made_behind_the_door                          |
| FATURA is listed as ours                            | 1         | test_every_picture_is_listed_under_its_own_licence                       |
| the new files are listed last                       | 1         | test_listing_again_leaves_the_other_files_as_they_are                    |
| the picture opener is not on the guard's list       | 1         | test_nobody_opens_a_file_without_the_guard                               |
| a picture too many lies beside the others           | 1         | no picture is there but of a paper that can be opened                    |
| two papers have each other's picture                | 1         | test_no_page_passes_for_another                                          |

Three faults were green at first and showed what the tests did not hold:

- **The marks after a dropped line.** The test asked only that no mark stands on the line that is gone. It holds now, on every paper of calibration with a mark on a later line, that the marks of the other lines stay where they were.
- **An amount known by its currency alone.** The sign after the amount still protected the one example. The example now has an invoice number that needs the words before it and one that needs the sign after it.
- **A's place by the merge's number of the line.** On none of the sixteen papers do the two numbers differ. A paper whose first line A does not give is made for it, and on all 300 papers the value that each reader is said to have given is held against its own reading.

**One test was dangerous when it failed.** It gave FATURA's way in a PNG of 30,000 by 30,000. With the guard taken out, the test's own process opened it without any limit and held 5.1 GB, until the system ended it. Its file is now a PNG of 40 by 30 whose second header says 50 by 40: the door refuses it, and opening it costs nothing. The other tests of `test_desk.py` and `test_public.py` open only this repository's own pages and files of a few hundred bytes. The faults since then ran one at a time with at most 2 GB of memory and a time limit, those in Python also with 3 GB of address space; Vitest does not start under the latter.

## After the review

The independent review of `572a30d` passed with two conditions. Each finding was seen here first, red, before anything was changed.

**A disputed value was released (S1).** The three examples of the review as tests, against the code as it was:

```
× generated-000338: an accepted total that is disputed with banana holds the paper
  expected 'matches' to be 'needs review'
× generated-000338: an accepted issueDate that is disputed with 31/02/2026 holds the paper
  expected 'matches' to be 'needs review'
× fatura-42-185: an accepted issueDate that is disputed with 03/04/2016 holds the paper
  expected 'settled' to be 'needs review'
```

The value now stands among the open questions, with core's reason, for as long as the refused answer stands. Core's decision and the document stay as they were, since the answer is not taken. Mended or taken back, the paper stands where it stood.

**Two gates had no test (S2).** A clerk who always takes B would release 11 of the 516 cases on 7 papers whose sums or tax numbers do not hold; a mark holds them all. A paper without records ends as settled or to be looked at, never as a match. The code was right in both places.

**Eight bends stayed green (N5).** Each has its test now. The readings that a question carries are held against the line they belong to, on all 300 papers.

**Three sentences were wrong or said too little (N2 to N4).** "No paper passes" is true of round 1, the records of this queue; against round 2 `generated-000457` passes, and a test holds that it is the only one in the four rounds. The papers that wait for no answer are now two rows, 28 and 19. The boxes are counted by width and by height: 1,162 of 6,683 accepted values lose more than a twentieth of their height and 111 more than a fifth, which is what the reviewer counted.

N1 and N6 are for 18b, where the storage is read and the line is shown. They stand in [screens.md](../screens.md) and in the plan.

| Planted                                                        | Tests red | The first of them                                                                     |
| -------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------- |
| a refused answer over an accepted value holds nothing          | 3         | generated-000338: an accepted total that is disputed with banana holds the paper      |
| a disputed value holds the paper and is not asked about        | 3         | generated-000338: an accepted total that is disputed with banana holds the paper      |
| a mark does not hold a paper                                   | 2         | does not release what does not add up                                                 |
| a paper without records is shown as a match                    | 2         | fatura-42-185: an accepted issueDate that is disputed with 03/04/2016 holds the paper |
| a needed field that neither reader gives is not asked about    | 1         | asks for a field the paper needs and neither reader gives                             |
| an ambiguous text loses its candidates                         | 1         | gives the ways in which a text can be read                                            |
| a question takes its readings from the line of the same number | 1         | carries the readings of its own line, on every paper                                  |
| of several boxes only the first is shown                       | 1         | shows every box of a value that stands on several lines                               |
| quantities are written the English way on Vietnamese papers    | 1         | are written as the paper's own country writes them                                    |
| the small picture is made of the last page                     | 1         | test_the_small_copy_is_made_of_the_first_page                                         |
| only the first page is held against what was read              | 1         | test_every_page_is_held_against_what_was_read                                         |
| a picture that lies there already is pinned unseen             | 1         | test_a_picture_that_lies_there_is_held_against_the_archive_before_it_is_pinned        |

One at a time, in a copy, with at most 2 GB of memory and a time limit. The committed data and the pictures are byte for byte what the reviewer saw.

## For the next time core is opened

`inWords` in `core/src/reconcile.ts` should format its amounts and quantities itself. Its file is pinned by entry 16's record, so the site does it from outside (`site/src/desk/words.ts`), by what stands around a number.

## Not verified

- No browser has run any of this. That the logic needs nothing of Node is known from the build alone.
- The places were counted once; the measure needs the true boxes of 150 papers and is not in CI. CI holds the twelve papers of ours in the queue: their places byte for byte, and every printed cell inside the strip.
- FATURA's four pages were looked at by one pair of eyes.
- The weight of the first view is an estimate from the files.
