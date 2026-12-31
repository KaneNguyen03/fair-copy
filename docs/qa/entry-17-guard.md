# Entry 17: the guard

Plan entry 17. Branch `KaneNguyen03/fc-17-guard` from `main` at `90f1c45`, after pull request 18 was merged. This log keeps the commands and what they gave; [guard.md](../guard.md) says what it means. No model ran, no picture of test was opened, neither extractor read anything, the frozen records of entries 15 and 16 did not move, and no package was added. Every hostile file is made by a program in memory; none is in the repository.

## The order of the work, on 31 December 2026 (UTC)

| Time  | What                                                                                                | Commit    |
| ----- | --------------------------------------------------------------------------------------------------- | --------- |
| 18:42 | what the closing look at entry 16 asked for ([entry-16-reconcile.md](entry-16-reconcile.md))        | `fcb0a4c` |
| 19:00 | **the rules, the limits, the words and the reading of threshold 6, before any code**                | `91d0638` |
| 19:00 | a helper began ten hostile files from the page's tables alone; done at 19:04                        |           |
| 19:14 | **98 expectations against stubs, 96 of them red,** the helper's ten among them as they were written | `56084ac` |
| 19:48 | the guard, the PDF half, the way into the prediction, B's clock, the fetchers' bounds, threshold 6  | `bac1116` |
| 19:48 | first trial with the jobs' own decoder on a runner: red on one of the helper's files                |           |
| 19:58 | the two decoders told apart, and two pictures cut off in their middle                               | `d90cd03` |
| 19:59 | second trial: every file as it should be, all 407 pictures of dev byte for byte as before           |           |

The times are those of the commits and of the runs; the later commits stand in the history of the pull request.

## Commands

| Command                                                                                                  | Result                                                                                  |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `uv run pytest batch/tests/test_guard.py batch/tests/test_guard_lines.py batch/tests/test_guard_jobs.py` | 119 passed in about a minute                                                            |
| `PYTHONPATH=batch/src uv run python -m fair_copy_batch.guard <file>`                                     | says of one file whether it passes, with which word it is refused, and what a PDF hides |
| workflow `extractor-a.yml`, `split=dev`, `guard_only=true`                                               | the table below                                                                         |

**On the runners, with Pillow 13.0.0** (`extractor-a.yml`, run 53029351207 on `d90cd03`; the first, 53028078680, was red on the helper's file):

| Pictures of dev | Shards  | Through the door as before, byte for byte | Refused |
| --------------- | ------- | ----------------------------------------- | ------- |
| generated       | 0 to 3  | all 110                                   | none    |
| CORD            | 0 and 1 | all 197                                   | none    |
| FATURA          | 0       | all 100                                   | none    |

The trial on hostile files took 14 to 21 seconds, and the largest child held 762 MB, for the picture of 64 million pixels with 16 bits and four channels. A third run (53031089614 on `49a3e1b`) held a turned photograph of 12 megapixels against how it came before, on three shards; it is part of the trial since then.

**All 100 papers of dev as PDFs,** 110 pages: nothing hidden is told on any. CI holds five of them, one of each kind, and the six lines on papers of dev.

## What was wrong on the way, and how it showed

- **The twin of the largest page was not honest.** 3,840 points come out as 8,001 pixels, since the drawing rounds up. The page that just passes has 3,839 by 3,840.
- **The look at a header could itself be made slow.** 60 kilobytes of filling in a JPEG took 19 seconds in the reader's own process, and packed texts that break off were unpacked to their bound and counted for nothing. Both are fixtures now, seen red and then mended. The longest walk that fits into 25 MB takes six seconds.
- **Ten pages of 40 million pixels each** passed one by one and would have given two gigabytes of pictures together. The limit holds for all pages of a file together.
- **A measurement that could not fail.** The first test of the memory of a refusal read the peak of the process, which Linux hands on from the parent; with a planted fault it stayed green. It counts what the look itself asks for now.
- **Contrast for a whole page at once** took more memory than the child has at the page limit. It is taken at each character's place.

## Each rule seen failing

One fault planted at a time in a copy outside this repository, under a limit on memory, then taken out again.

| Planted                                                   | Tests red | The first of them                                                                |
| --------------------------------------------------------- | --------- | -------------------------------------------------------------------------------- |
| the size of a file is not looked at                       | 2         | test_the_door_of_the_pictures[one byte past the size]                            |
| any first bytes will do                                   | 3         | test_the_door_of_the_pictures[nothing at all]                                    |
| a PDF goes on to the decoder of pictures                  | 1         | test_the_door_of_the_pictures[a PDF]                                             |
| pixels are not counted                                    | 7         | test_the_door_of_the_pictures[a PNG of 30,000 by 30,000]                         |
| the second header of a PNG is taken                       | 1         | test_the_door_of_the_pictures[a PNG with a second header]                        |
| the second frame of a JPEG is taken                       | 1         | test_the_door_of_the_pictures[a JPEG with a second frame]                        |
| what is decoded is not held against the header            | 1         | test_a_decoder_that_sees_another_size_is_not_believed                            |
| packed texts are not measured                             | 4         | test_the_door_of_the_pictures[a PNG with a packed text past the bound]           |
| packed texts are measured one by one                      | 2         | test_the_door_of_the_pictures[a PNG with packed texts that add up]               |
| the child has no limit on memory                          | 1         | test_the_door_of_the_documents[a page of three gigabytes]                        |
| a dead child counts as a broken file                      | 5         | test_the_door_of_the_documents[a page of three gigabytes]                        |
| the exit of a dead child is not kept                      | 1         | test_the_log_keeps_the_exit_of_a_child_that_died                                 |
| pages are not counted                                     | 2         | test_the_door_of_the_documents[eleven pages]                                     |
| the owner's password alone is not seen                    | 2         | test_the_door_of_the_documents[locked by its owner alone]                        |
| a page is drawn before its size is known                  | 4         | test_the_door_of_the_documents[a page of 200,000 points]                         |
| only the first page is measured                           | 2         | test_the_door_of_the_documents[a large page behind a small one]                  |
| tiny print is measured by the number beside the font      | 3         | test_hidden_text_is_told_and_refuses_nothing[a font of one point drawn twelve ti |
| pale print is not told                                    | 5         | test_hidden_text_is_told_and_refuses_nothing[white print on white]               |
| print beside the page is not told                         | 3         | test_hidden_text_is_told_and_refuses_nothing[print beside the page]              |
| print that is not drawn is not told                       | 1         | test_hidden_text_is_told_and_refuses_nothing[print that is not drawn]            |
| a refusal loses its word on the way to the prediction     | 2         | test_a_refusal_keeps_its_word_up_to_the_prediction[A]                            |
| a refused picture is laid out all the same                | 1         | test_a_refused_picture_never_reaches_a_reader                                    |
| the layout does not ask the guard                         | 3         | test_a_refused_picture_never_reaches_a_reader                                    |
| B asks on when the time is up                             | 1         | test_b_asks_nothing_more_when_the_time_is_up                                     |
| a page that is refused ends the asking                    | 1         | test_a_page_that_the_door_refuses_does_not_end_the_asking                        |
| somebody opens a picture without the guard                | 1         | test_nobody_opens_a_file_without_the_guard                                       |
| a member of an archive is unpacked to its end             | 2         | test_a_member_of_an_archive_unpacks_to_its_bound_and_no_further[40]              |
| a page of a column is unpacked to its end                 | 1         | test_a_page_of_a_column_unpacks_to_its_bound_and_no_further[2]                   |
| the merge lets the third paper's total through            | 3         | test_the_values_that_a_line_moved_on_the_six_papers                              |
| a mark is not looked at                                   | 3         | test_the_values_that_a_line_moved_on_the_six_papers                              |
| a packed text is unpacked to its end                      | 2         | test_the_door_of_the_pictures[a PNG with a packed profile of two gigabytes]      |
| a packed text that breaks off counts for nothing          | 2         | test_the_door_of_the_pictures[a PNG with packed texts that break off]            |
| the search for the next marker tries every run of filling | 1         | test_the_look_at_a_header_takes_no_time[a JPEG that is nothing but filling]      |
| only the largest page of a PDF counts                     | 1         | test_the_door_of_the_documents[ten large pages]                                  |
| the job of B does not say which pages were refused        | 1         | test_the_job_of_b_goes_on_after_a_refusal_and_ends_when_its_time_is_up           |
| the job of A ends at a page that is refused               | 1         | test_the_job_of_a_goes_on_after_a_refusal                                        |
| a refusal's word may not leave the runner                 | 2         | test_a_refusal_keeps_its_word_up_to_the_prediction[A]                            |

## The files of another hand

| File                                                                       | The helper's word           | What came, with OpenCV  | With Pillow |
| -------------------------------------------------------------------------- | --------------------------- | ----------------------- | ----------- |
| `png-honest-50-megapixels-of-sixteen-bits-and-four-channels`               | passes                      | the same                | the same    |
| `png-profile-and-two-texts-each-inside-together-one-byte-past`             | a text or profile too large | the same                | the same    |
| `png-rows-end-halfway-behind-a-whole-header`                               | broken                      | the same                | **passes**  |
| `jpeg-honest-photo-held-sideways-with-its-thumbnail`                       | passes                      | the same                | the same    |
| `jpeg-second-header-behind-the-first-scan`                                 | more than one size          | the same                | the same    |
| `jpeg-thirty-thousand-scans-over-one-picture`                              | took too long               | the same                | the same    |
| `pdf-honest-landscape-page-far-from-zero-with-print-of-size-one-scaled-up` | passes, nothing told        | the same                |             |
| `pdf-line-inside-the-media-box-and-outside-the-crop-box`                   | told: off the page          | the same                |             |
| `pdf-eleven-pages-that-count-themselves-as-three`                          | too many pages              | **passes, three pages** |             |
| `pdf-huge-last-page-that-inherits-its-size`                                | too many pixels             | the same                |             |

The file with thirty thousand scans is given five seconds in the tests instead of twenty.

## Threshold 6

Counted by `fair_copy_batch.guard.lines` on the committed merge of the committed readings, which CI makes again from both readers: three moved values, none without a question or a mark, two without a mark, none on a paper that nothing stops, and six papers on which nobody is told of a line. With the total of `generated-hi-000003` let through as accepted the gate is red.

## Not checked

- B's job with its model: the loop that stops asking is tried with a clock and a stand-in for the server, never on a runner.
- The limits on another system than Linux. The memory limit does not hold on macOS.
- Whether PDFium or a decoder has a fault that a file could use to do more than die. The process of its own has the limits on memory and time and no other fence: it can read what its user can read.
