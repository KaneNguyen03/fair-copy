# Entry 18: the queue and the review

Plan entry 18, in two pull requests. This log holds **18a** first: the papers of the queue, their places and pictures, and the clerk's logic, without a screen. [**18b**](#18b-the-two-screens), the two screens, stands at the end. Branch `KaneNguyen03/fc-18-screens` from `main` at `0544ca2`, after pull request 19 was merged. [screens.md](../screens.md) says what the figures mean.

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

# 18b: the two screens

Branch `KaneNguyen03/fc-18b-screens` from `main` at `210d809`, after pull request 20 was merged. No model ran, nothing of test was opened, and nothing in `core/`, `evals/` or `db/` moved. One package was added, `axe-core` 4.14.1 (MPL-2.0), as Kane allowed for tests only; the lock gained that one, and a test looks for it in the built site.

## The order of the work, on 1 January 2027 (UTC)

| Time  | What                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 06:20 | the logic the screens needed first, and **the two screens on three papers; the first pictures went to the coordinator** before anything else was built |
| 06:45 | six things mended, three questions answered, and the first full run in the browser                                                                     |
| 07:20 | the review of 18a came first; 18b was then moved onto it                                                                                               |
| 07:39 | the second pictures; they went to Kane                                                                                                                 |
| 07:54 | the headline that counts what is left, the run as a CI job, the tests of the rendered screens                                                          |
| 08:01 | the silent reader, the values nobody gives, twelve pictures; then the notes of the second look at 18a and the planted faults                           |

## Commands

| Command                                                                        | Result                                                        |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `npx --no-install vitest run site tools/desk.test.ts`                          | 78 passed                                                     |
| `npm run build`, then `uv run python tools/site_run.py --browser <a Chromium>` | 112 states, no fault, in two to four minutes                  |
| the same with `--shots`                                                        | twelve pictures in `docs/screens/`, listed with their licence |
| `npm run desk -- report`, `npm run desk -- measure`                            | the tables of `docs/screens.md`                               |

**How wide the supplier's name stands,** with the longest Vietnamese and the longest English name of the queue:

| Window | CÔNG TY TNHH THIẾT BỊ VĂN PHÒNG VỌNG CẦM | Ashgrove Facilities Management and Cleaning Services Ltd |
| ------ | ---------------------------------------- | -------------------------------------------------------- |
| 320    | 213 px                                   | 213 px                                                   |
| 390    | 283 px                                   | 283 px                                                   |
| 768    | 425 px                                   | 425 px                                                   |
| 1,024  | 353 px                                   | 377 px                                                   |
| 1,280  | 609 px                                   | 633 px                                                   |

No name is cut at any of them; long ones break onto a second line.

**By keys alone** the front invoice is released after 3, 4, 2 and 3 Tabs at 390 pixels and 3, 7, 2 and 2 at 1,280.

## What was wrong on the way

- **The supplier's column was 54 pixels wide at 768,** found by the first full run. The row has two storeys there now.
- **The fault of 18a came back in the form.** The screen said "not taken" and kept the refused answer to itself, so a disputed paper would have stayed released. The type check pointed there, since the new kind of question had no words yet.
- **The run crashed when it had something to report.** A violation that no exception names ended it with an error instead of a sentence. Three planted faults showed it.
- **"The focus is seen" looked at the wrong thing.** It asked whether the browser would draw a focus, not whether the styles leave it there. It reads the outline now.
- **The page did not stay beside the questions** on FATURA's papers, where the line under it made it taller than the window.
- **The question about a column** was asked about descriptions that both readers give on every line, and cut the table off at the right. Both are mended.
- **The fonts weigh more than was said:** five files and 486 kB, not four and 406.

## What axe says, and what it cannot say

No violation in 112 states but one: a box on a picture smaller than 24 pixels, which the run excuses, since the card of the same question does the same. axe leaves 171 more such boxes open, and the contrast of 603 texts that something overlaps; the run works these out from the computed colours. The accessibility tree that was planned in its place was not taken up: axe checks names and roles, and the run finds every control by its name.

## Each new gate seen failing

One at a time, in a copy, with at most 2 GB of memory and a time limit. Those that begin with "browser" were held against the run with the built site.

| Planted                                                              | Red | The first of them                                                                             |
| -------------------------------------------------------------------- | --- | --------------------------------------------------------------------------------------------- |
| answers of other readings are taken                                  | 1   | are dropped whole when they are old, cut off or something else                                |
| an answer for a field that is not there is taken                     | 1   | lose what does not fit and keep the rest                                                      |
| an answer that is none is handed on                                  | 1   | lose what does not fit and keep the rest                                                      |
| a browser without a storage stops the page                           | 1   | are not needed: the page goes on without a storage                                            |
| a refused text is forgotten when the page is opened again            | 1   | keep a typed text that core refuses, so that a dispute stands                                 |
| a field is looked up by any name                                     | 1   | names no field                                                                                |
| any address opens a paper                                            | 1   | are unknown when nobody here made them                                                        |
| the headline counts all papers                                       | 1   | counts what is still to be done                                                               |
| the headline knows no end                                            | 1   | tells the end as it is                                                                        |
| a column is asked about that one reader's word shares with the other | 1   | is not offered for a column that both readers or the clerk have seen                          |
| a tap for a line takes the next line too                             | 1   | takes B's for the open cells of one line and no other                                         |
| a row shows the number as B has it                                   | 1   | shows, of a value in question, the reading that is right more often                           |
| one phrase is missing                                                | 1   | has a phrase for every rule and state that core can give                                      |
| a count on the page is written down                                  | 1   | counts what the rows hold, and moves with them                                                |
| a hold is offered that is none                                       | 2   | counts what the rows hold, and moves with them                                                |
| the closed receipts have a picture                                   | 1   | says three counts of the closed receipts and nothing else                                     |
| a reason loses the record's side                                     | 1   | shows every reason of core, its two sides and what it waits for                               |
| a question shows one reading twice                                   | 1   | opens each question at its address, with both readings                                        |
| the licence is not linked                                            | 1   | credits FATURA beside its picture, with a link to the licence                                 |
| what was typed is set as markup                                      | 1   | writes what was typed as text and never as markup                                             |
| axe-core gets into the built site                                    | 1   | builds the queue and the review into one page                                                 |
| a number stands on print                                             | 1   | test_the_places_are_what_the_frozen_mapper_makes_of_the_committed_words                       |
| a raw size in the site's sheets                                      | 1   | test_the_mockups_add_up_and_use_only_tokens                                                   |
| a picture of the screens is not listed                               | 1   | test_every_picture_of_the_screens_is_listed_and_no_other_lies_there                           |
| browser: something is wider than its window                          | 2   | 320 px, queue: 379 px wide                                                                    |
| browser: the supplier's column has no room                           | 2   | 768 px: a name has 193 px                                                                     |
| browser: a name is cut                                               | 4   | 320 px: cut names ['Ashgrove Facilities Management and Cleaning Services Ltd in question', '… |
| browser: print is too pale                                           | 2   | a paper of FATURA, 390 px, light: axe, color-contrast: 10, first .head-credit > .credit.mute… |
| browser: a field to type in has no label                             | 10  | a paper on hold, 390 px, light: axe, label: 1, first #_r_0_                                   |
| browser: a level of headings is left out                             | 8   | the queue, 390 px, light: headings [1, 4, 3, 4, 4, 4, 3, 4, 4, 4, 4, 4, 4, 4, 3, 4, 4, 4, 4,… |
| browser: an answer does not move the focus                           | 1   | a_paper_is_released ends: the focus is not on the next question; the page says #/paper/gener… |
| browser: the focus is not seen                                       | 1   | by_keys_alone ends: 'Open an invoice on hold' has the focus and does not show it              |
| browser: an answer needs a mouse                                     | 1   | by_keys_alone ends: no Tab leads to 'A reads'                                                 |
| browser: a font comes from elsewhere                                 | 2   | a paper of FATURA, 390 px, light: asked the host/font.css                                     |
| browser: a picture is missing                                        | 12  | a paper on hold, 390 px, light: no picture: the host/papers/none-generated-000372-1.webp      |
| browser: the page scrolls away from the questions                    | 1   | a_foreign_paper ends: the page does not stay beside the questions; the page says #/paper/fat… |
| browser: a layer lies over the buttons                               | 1   | a_paper_is_released ends: 'FATURA, CC BY 4.0' is covered                                      |
| a silent reader is not named                                         | 1   | says which reader is silent, and why                                                          |
| a value that nobody gives cannot be reached                          | 1   | leads to every header field, asked, settled or given by nobody                                |
| a refused answer on a line that is left out is asked about           | 1   | asks nothing about a line that is left out, whatever was typed there                          |
| a refused answer stands twice                                        | 1   | asks about a disputed value once, behind what the decision waits for                          |
| a disputed value stands before what the decision waits for           | 1   | asks about a disputed value once, behind what the decision waits for                          |
| a disputed value counts as what the decision waits for               | 1   | asks about a disputed value once, behind what the decision waits for                          |

Two were green at first: the focus, told above, and the supplier's column, where the planted fault left 200 pixels; a harder one was planted. The last four are those that the second look at 18a had bent green.

## After the review of pull request 21

The independent review of `cff378e` passed with conditions: nine findings and eight notes. Kane approved the look on 1 January 2027. Each finding was seen here first, on a fresh build of `cff378e`, by a script that walks it in the browser.

| Finding                               | Seen at `cff378e`                                                                                   | Now                                                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| S1, a value that stands               | "0, Date, Neither reader gives it" above two readings of 28 May 2026                                | "Both readers give it", no number; held on all 520                                                                 |
| S2, three phrases                     | as the review says, and four more, see below                                                        | seven phrases changed                                                                                              |
| S3, "a single answer"                 | six papers wait for one question; after its right answer core decides on four                       | "Six wait for one answer first."                                                                                   |
| S4, a column that is there            | one button, the wrong one, and the table folded                                                     | "There is one" opens the table at the first open cell                                                              |
| S4, taps on the receipt               | 13 answers, 39 taps, the table unfolded 13 times                                                    | 13 answers, 13 taps and one to open the table; the whole table is 36 and one                                       |
| S5, a dispute that is refused         | the focus on the page itself; taking back was told as "Taken."                                      | the focus in the field; "Not taken: it is not a calendar date. 3 questions left."; "Taken back. 2 questions left." |
| S6, clearing                          | the storage empty, the focus on the page itself, "Taken. 3 questions left." still there to be heard | "Your answers are cleared. Undo", the focus on it                                                                  |
| S7, two tabs                          | of two papers answered in two tabs one was kept                                                     | both are, and each tab shows the other's                                                                           |
| S8, text twice as large at 390 pixels | 151 pixels too wide, the picture over the name                                                      | neither                                                                                                            |
| N1, the title                         | "Fair Copy" three times                                                                             | the paper, or the queue with what is left                                                                          |
| N2, the language                      | "in question", "Description" and "Tax rate" called Vietnamese, a name within a reason not           | the names and readings alone                                                                                       |
| N3, a text without a value            | struck through, and "Only reader B gives it" over the same text from both                           | "93.76, no value: it names no currency, and the document gives none", and "Only reader B gives a value"            |
| N4, "everything matches"              | in the last sentence and the heading                                                                | "Nothing in the records speaks against it"                                                                         |
| N5, a line left out                   | "Waits for the quantities" with nothing left to ask                                                 | no such line, and the last sentence names core's reason and the sums                                               |
| N6, 590 of 615                        | the committed data has 596                                                                          | 596, printed by `npm run desk -- report`, which a test runs again                                                  |
| N7, forced colours                    | the boxes yellow on the light paper                                                                 | their own red and green                                                                                            |

Three things were found on the way and mended with them. At twice the text size the stamp lay over "3 to answer" in the queue. A reason's two sides had room for four letters a line. And a typed text longer than core allows would have been dropped when the page reads before it writes, and a disputed paper would have been free: it is kept now and core refuses it each time.

### The phrases, each against a case that core gives

Every reason was listed that core gives on the 129 papers of calibration with records, against all four rounds, before any answer and after eleven draws of made-up answers each: 6,192 decisions, 9,366 reasons. They were sorted by the kind of evidence under them. The table has the kind that says the most against the phrase. Two of the 24 never come: where no order is named, core either finds one by the total or says surely that it does not.

| Rule and state           | Phrase before, where it moved          | Phrase now                                           | The paper                                                                    | The record                                           | Where                             |
| ------------------------ | -------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------- |
| supplier, told           | supplier is not on record              | supplier is not one on record, or not only one       | no tax number; name ashgrove facilities management and cleaning services ltd | several fit: two suppliers of that name              | generated-000360, answered        |
| supplier, in doubt       |                                        | supplier on record, not yet certain                  | tax number: A reads nothing, B reads one; name penwick & dale printing ltd   | Penwick & Dale Printing Ltd                          | generated-000070                  |
| supplier, not told       |                                        | supplier not settled                                 | no tax number; no name                                                       | nobody                                               | generated-000188, answered        |
| bank account, told       | bank account is not the one on record  | bank account is not on record for this supplier      | (no bank) 042584                                                             | no account                                           | generated-vn1-000113, answered    |
| bank account, in doubt   | bank account not settled               | bank account may not be the supplier's               | A reads GB84EXMP41375301242486, B reads nothing                              | GB84EXMP41375301242486                               | generated-000372                  |
| bank account, not told   |                                        | bank account on record, none read                    | nothing                                                                      | GB83EXMP43115911258324                               | generated-000004, answered        |
| duplicate, told          |                                        | looks like an invoice already entered                | number B82190; total £7,406.86; date 2026-03-03                              | number B821901; total £7,406.86; date 2026-02-24     | generated-long-000026             |
| duplicate, in doubt      |                                        | may be an invoice already entered                    | number: A reads nothing, B reads B97709                                      | number B97709                                        | generated-000070                  |
| duplicate, not told      | not yet compared with earlier invoices | not fully compared with earlier invoices             | number: A reads S1264928, B reads SIL264928; total £3,836.09                 | no earlier invoice with what was read                | generated-000020                  |
| purchase order, told     |                                        | purchase order cannot be used                        | PO833827                                                                     | another supplier's; on others: closed, no such order | generated-000164                  |
| purchase order, in doubt |                                        | purchase order may not be usable                     | 4521127362, the supplier in doubt                                            | another supplier's                                   | generated-000459, round 2         |
| purchase order, not told |                                        | purchase order not settled                           | A reads PO243521, B reads PO243621                                           | not looked up                                        | generated-000020                  |
| no order named, told     |                                        | names no order, and no single one fits               | no order number; total £5,258.02                                             | 2 open orders near this total; on others: 0          | generated-000066                  |
| no order named, in doubt | names no order, and perhaps none fits  | names no order, and perhaps no single one fits       | no order number; total £219.12, the supplier in doubt                        | 2 open orders near this total                        | generated-000468, round 3         |
| no order named, not told |                                        | names no order                                       | core never gives it                                                          |                                                      |                                   |
| amount, told             |                                        | amount differs from the order                        | £492.83                                                                      | £497.81                                              | generated-000039                  |
| amount, in doubt         |                                        | amount may differ from the order                     | £1.00, the supplier in doubt                                                 | £175.38                                              | generated-000070, answered        |
| amount, not told         |                                        | amount not settled                                   | nothing                                                                      | £308.62                                              | generated-000008, answered        |
| line items, told         | quantities differ from the order       | ordered, received and invoiced quantities differ     | 1, 12                                                                        | 1 ordered, 1 received; 12 ordered, 11 received       | generated-000039                  |
| line items, in doubt     | quantities may differ from the order   | ordered, received and invoiced quantities may differ | the lines A alone reads; the supplier in doubt                               | on one line another number received than ordered     | generated-long-000155, round 3    |
| line items, not told     | quantities not settled                 | quantities not fully compared with the order         | 2                                                                            | 1 ordered, 1 received; 2 ordered, 2 received         | generated-000008, a line left out |
| found by total, told     |                                        | order found by its total                             | no order number; total £1,759.63                                             | £1,759.63                                            | generated-000004                  |
| found by total, in doubt |                                        | order perhaps found by its total                     | no order number; total £1,058.39, the supplier in doubt                      | £1,058.39                                            | generated-000555                  |
| found by total, not told |                                        | order not found by its total                         | core never gives it                                                          |                                                      |                                   |

The seller's tax numbers are left out of the table. A test holds the six phrases whose kind of evidence had spoken against them (`tools/desk.test.ts`).

### What the run now sees

It had looked at colours, names and focus and not at what the page says. In every state the heading, the last sentence, the spoken sentence, the title and the order of the lines are now held against the stamp and the count of open questions; what a visitor must see has to be visible; and no text may lie under something else. Boxes are measured in the screenshot: on all four sides of the place that `placed.json` names there has to be the colour of a box. A cut is laid over the print of its page and has to show the same print with the mark around it.

Of the reviewer's sixteen bends ten are faults that had stayed green in the tests and in the run. Each is red now, in the run, in a test or in both; they begin with R in the table below. Two are no fault today:

- **A paper that opens without scrolling up.** The focus goes to the paper's name, and the browser brings into sight what has the focus. The line that scrolls only puts it at the top of the window.
- **A place on two pages, cut with the other's box.** No value of the sixteen papers stands on two pages. The cut is of the first place's page, and the marks of other pages are left out of it.

| Planted                                                       | Red | The first of them                                                                                               |
| ------------------------------------------------------------- | --- | --------------------------------------------------------------------------------------------------------------- |
| R1 a paper that needs review is headed as if it matched       | 1   | heads and ends each paper with how it stands                                                                    |
| browser: R1 the same                                          | 2   | one answer given, 390 px, light: Needs review is headed Nothing in the shop's records speaks against it         |
| browser: R2 every box stands one line too low                 | 89  | generated-000049: the box of supplierAddress does not stand on its print                                        |
| R3 an answer is named after the other reader                  | 1   | names beside an answer the reader whose reading it is                                                           |
| browser: R3 the same                                          | 1   | a_paper_is_released ends: 'GB84 EXMP 4137 5301 2424 86, as reader A has it' is not to be seen                   |
| R4 a name in question looks sure in the queue                 | 1   | marks each name, number and total in question, and no other                                                     |
| browser: R4 the mark of what is in question is hidden         | 18  | a Vietnamese paper, 390 px, light: not to be seen: in-doubt-mark in question                                    |
| browser: R5 why an answer is refused cannot be seen           | 1   | a_paper_is_released ends: 'Not taken: it holds no account number.' is not to be seen                            |
| browser: R6 the boxes of questions cannot be seen             | 84  | generated-000070: the box of tax does not stand on its print                                                    |
| browser: R6 there are no boxes of questions                   | 190 | generated-000049: no box for supplierAddress                                                                    |
| R8 a place on page two is cut out of page one                 | 1   | cuts a place on page two out of page two                                                                        |
| browser: R8 the same                                          | 2   | generated-long-000026: the cut of bankAccount shows other print                                                 |
| R9 the record's account is not on the card                    | 1   | shows the record's account on the card of the bank account                                                      |
| browser: R9 the record's account cannot be seen               | 1   | a_paper_is_released ends: 'On record GB84EXMP41375301242486 (supplier 3)' is not to be seen                     |
| R11 the lines stand last first                                | 1   | have the lines in the paper's order                                                                             |
| browser: R11 the same                                         | 18  | a Vietnamese paper, 390 px, light: lines stand 11,10,9,8,7,6,5,4,3,2,1                                          |
| R15 a column is asked about for one cell alone                | 1   | ask about a column only where it is open on two lines or more                                                   |
| a value that stands says that nobody gives it                 | 1   | says of every value that stands that both readers give it                                                       |
| a value that stands has a number                              | 1   | says of every value that stands that both readers give it                                                       |
| a text without a value is only struck through                 | 1   | says that no value was made of a text, and why                                                                  |
| a phrase says less than core compared                         | 1   | says no more than core found: core compared what was read                                                       |
| the last sentence leaves core's reason out                    | 1   | waits for nothing when nothing is left to ask                                                                   |
| a paper waits for what nobody can answer                      | 1   | waits for nothing when nothing is left to ask                                                                   |
| the second answer to a column leads nowhere                   | 1   | offers both answers to a column, and the second opens the table                                                 |
| an answer in a line leads to the first card                   | 2   | is the next cell of the line, then the next line, to the table's end                                            |
| browser: the same                                             | 1   | a_table_by_single_taps ends: after 1 answers a line is open and the visitor is not in the table                 |
| browser: the table folds after an answer                      | 1   | a_table_by_single_taps ends: what has the focus is out of sight                                                 |
| browser: the focus is on the line and not on the cell         | 1   | a_table_by_single_taps ends: the first open cell is not opened                                                  |
| browser: a refused answer loses the focus                     | 1   | a_paper_is_released ends: the field lost the focus                                                              |
| browser: a refusal is told as taken                           | 1   | a_paper_is_released ends: nobody says so                                                                        |
| browser: taking back is told as taken                         | 1   | a_paper_is_released ends: nobody says: taken back                                                               |
| browser: the spoken count is the one before the answer        | 6   | one answer given, 390 px, light: says Taken. 3 questions left. with 2 open                                      |
| browser: an old sentence stays after clearing                 | 1   | a_paper_is_released ends: an old sentence stays after clearing                                                  |
| browser: clearing cannot be undone                            | 1   | a_paper_is_released ends: the focus is not on the way back                                                      |
| browser: an old way back stays after an answer                | 1   | a_paper_is_released ends: an old way back stays                                                                 |
| browser: the page writes without reading                      | 1   | two_tabs ends: of two tabs' answers these are kept: {'supplierAddress': 'b', 'total': 'b'}                      |
| browser: the page does not hear another tab                   | 1   | two_tabs ends: waited in vain for the other tab's answer                                                        |
| answers of another version clear this tab                     | 1   | are none of ours when they are old, cut off or something else                                                   |
| browser: the picture lies over the name                       | 27  | a paper on hold, text twice as large, 390 px, light: IMG lies over Invoice · invented · damaged: stain, medium… |
| browser: the form is wider than the window                    | 8   | a paper on hold, text twice as large, 541 px, light: 151 px wider than the window                               |
| browser: the stamp lies over what is left to answer           | 5   | the queue, text twice as large, 390 px, light: stamp stamp-hold lies over 3 to answer                           |
| browser: every page has the same title                        | 14  | a paper on hold, 390 px, light: titled Fair Copy                                                                |
| a name in question is no name in the title                    | 1   | names the paper, and marks a name or number in question                                                         |
| the mark beside a name is called Vietnamese                   | 1   | marks what is Vietnamese, and nothing else, as Vietnamese                                                       |
| a name within a reason is not called Vietnamese               | 1   | marks what is Vietnamese, and nothing else, as Vietnamese                                                       |
| browser: the boxes lose their colours when colours are forced | 2   | generated-000372: the box of bankAccount does not stand on its print                                            |
| browser: the mark in a cut stands one line too low            | 29  | generated-000049: the cut of lineItems.2.amount marks other print                                               |
| browser: the same refusal twice is said once                  | 1   | a_paper_is_released ends: a second refusal is not said                                                          |

Those that begin with "browser" were held against the run. Two were green at first. The way through the table ended without a word when an answer led out of it; it now has to reach the table's end. And the stamp that was to lie over the text did not; the arrangement of `cff378e` was planted instead. The 43 faults above were planted again on the new code and are red. One of them had to be planted elsewhere, since the text that a visitor typed is now set in another place.

### Commands, this round

| Command                                                                        | Result                                                                                                                                          |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx --no-install vitest run`                                                  | 1,121 passed                                                                                                                                    |
| `uv run python -m pytest tools batch/tests/test_desk.py`                       | 268 passed                                                                                                                                      |
| `npm run build`, then `uv run python tools/site_run.py --browser <a Chromium>` | 133 states, no fault, each time it ran to its end; four to seven minutes on a busy machine. One more was cut off by a time limit of ten minutes |
| the same with `--shots`                                                        | twelve pictures in `docs/screens/`, taken again                                                                                                 |
| `npm run desk -- report`                                                       | the tables of `docs/screens.md`, with the 596 of 615                                                                                            |

**The first run in CI hung.** In a full Chrome a tab in the background draws nothing, so the way with two tabs waited for a picture that never came, until the job's ten minutes were over. The small browser used here until then draws in every tab. The tab in use is brought to the front now, each command to the browser has a limit of 60 seconds, and the name of a way is printed before it starts. The full Chromium was then run here over all 133 states without a fault.

`core/`, `evals/` and `db/` did not move.

## The room of the small pictures, on 2 January 2027

The queue's small pictures and the small page of the review had no size of their own, so they took no room until they had come. At 1,280 pixels the queue then grew from 2,652 to 2,898 pixels under the visitor. On a phone its height stayed, but the three papers at its head and the sixteen beside the rows came up from nearly nothing. The page beside the questions has its size, and a cut stands in a box with a fixed ratio; neither moved.

Each small picture has the width and height of its first page now, from `placed.json`. The ratio differs from its own by less than half a pixel at any size it is shown.

`pictures_have_their_room` in `tools/site_run.py` holds back every picture and measures the height of the page and the room of each picture, and again when all have come. It walked "Papers" and "How it works" before, and walks the queue and one review screen as well, at a question with a cut and at one without a place. On the old pages, rounded to pixels:

| Where                                      | Width | Held back                         | When all have come |
| ------------------------------------------ | ----- | --------------------------------- | ------------------ |
| the queue, its height                      | 1,280 | 2,652                             | 2,898              |
| its three papers at the head               | 1,280 | 24, 21 and 4                      | 306, 272 and 348   |
| the same                                   | 390   | 17, 14 and 3                      | 208, 184 and 236   |
| its sixteen small pictures                 | both  | 0                                 | 68, one of them 60 |
| the review, the small page in the head     | 390   | 0                                 | 153                |
| the review, the small page without a place | 390   | 0, and the page 37 pixels shorter | 102                |

From 1,024 pixels on the review shows neither small page, since the whole one stands beside the questions. After the change nothing differs at either width. The 25 pictures in `docs/screens/` were taken again and are the same byte for byte.

### An error inside the page is no answer

`Browser.evaluate` in `tools/design_screenshots.py` gave back nothing when the page threw an error, and a step that asked for a list of faults took that for none. It raises now, and the run names the step and the error and goes on with the next. Both who use it were looked at: the run asks through `Visitor.say` alone, and the screenshots of the mock-ups ask four plain questions that cannot throw. The whole run was walked once with it, 168 states in 341 seconds: no step that was green turned red. The twelve screenshots of the mock-ups come out the same byte for byte.

| Planted                                      | Red | The first of them                                                                           |
| -------------------------------------------- | --- | ------------------------------------------------------------------------------------------- |
| the small pictures lose their size           | 4   | #/: pictures move it                                                                        |
| the page beside the questions loses its size | 2   | #/paper/generated-vn1-000095: pictures move it, from 0 to 917                               |
| a cut takes its height from its picture      | 2   | #/paper/generated-vn1-000095: pictures move it, and the page grows from 2,322 to 3,370      |
| a step of the run throws inside the page     | 1   | the_papers ends: the page threw TypeError: Cannot read properties of null (reading 'click') |
| `evaluate` takes an error for an answer      | 1   | test_an_error_in_the_page_is_raised_and_not_taken_for_an_answer                             |

A cut without its ratio was planted first and stayed green in this step: it has no height before or after, so nothing moves. The step on the boxes names it, "shows other print".

## Not verified

- Nobody has used the page with a screen reader.
- Only Chromium has run it, here 159 and in CI the Chrome of GitHub's image. No Firefox and no Safari.
- No visitor has been watched. What the ten seconds tell was judged by the coordinator and by Kane, who approved the look on 1 January 2027.
- The site is not deployed, so its headers, its caching and its weight over a network are entry 28's.
