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
| `npx --no-install vitest run tools/desk.test.ts`                    | 29 passed                                           |
| `uv run pytest batch/tests/test_desk.py`                            | 12 passed                                           |

## What the tests hold

- **The draw.** The shares by kind, the 24 from `sets.json`, and the committed file byte for byte.
- **Nothing of CORD.** The data has three counts of them. The site is built with the data and the logic, and the built text is searched for every identifier of CORD's calibration papers, for every text that only their keys and readings have, for an amount in rupiah, and by `tools/cord_lines.py` for a line of a receipt. The folder of pictures holds the files of the sixteen papers and no other.
- **The desk decides as core does.** What the desk accepts is what the merge accepts on all 300 papers. Over the 516 dealt cases the decision and the reasons are those of entry 16's engine before any answer, and those of its clerk who answers rightly afterwards. All five ways to answer are used on the way.
- **The release.** The queue's ten papers with records, answered rightly to the end: three match, two stay to be looked at, five are on hold. None is released while a question is open.
- **The numbers in the reasons.** Every reason of the 516 cases, before and after: only numbers change, and each reads back.
- **The counts.** One paper fewer and one answer more, and they move.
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

The table follows in a later commit of this pull request.

## For the next time core is opened

`inWords` in `core/src/reconcile.ts` should format its amounts and quantities itself. Its file is pinned by entry 16's record, so the site does it from outside (`site/src/desk/words.ts`), by what stands around a number.

## Not verified

- No browser has run any of this. That the logic needs nothing of Node is known from the build alone.
- The places were counted once; the measure needs the true boxes of 150 papers and is not in CI. CI holds the twelve papers of ours in the queue: their places byte for byte, and every printed cell inside the strip.
- FATURA's four pages were looked at by one pair of eyes.
- The weight of the first view is an estimate from the files.
