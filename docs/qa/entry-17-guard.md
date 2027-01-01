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

| Command                                                                                                  | Result                                                                                     |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `uv run pytest batch/tests/test_guard.py batch/tests/test_guard_lines.py batch/tests/test_guard_jobs.py` | 119 passed in about a minute at `a0435ed`; what came later stands under "After the review" |
| `PYTHONPATH=batch/src uv run python -m fair_copy_batch.guard <file>`                                     | says of one file whether it passes, with which word it is refused, and what a PDF hides    |
| workflow `extractor-a.yml`, `split=dev`, `guard_only=true`                                               | the table below                                                                            |

**On the runners, with Pillow 13.0.0,** both on `77f16d3`, the last commit that changed the guard or a job. No model ran.

| Pictures            | dev, run 53070374048 | calibration, run 53070392576 | Through the door as before, byte for byte | Refused |
| ------------------- | -------------------- | ---------------------------- | ----------------------------------------- | ------- |
| generated, 4 shards | 110                  | 168                          | all                                       | none    |
| CORD, 2 shards      | 197                  | 100                          | all                                       | none    |
| FATURA, 1 shard     | 100                  | 50                           | all                                       | none    |

The numbers are those the papers of each split have: on calibration as many pictures, shard by shard, as extractor A has read. No picture took more than 1.0 second at the readers' door. The trial on hostile files took 26 to 37 seconds, and the largest child held 1,034 MB, for the turned, progressive photograph of 64 million pixels in four colours, which took 2.5 to 4.1 seconds. The earlier runs, among them 53028078680 (red on the helper's file) and 53050832756 and 53050850943 on `7590d93`, are told in the pull request.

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

Counted by `fair_copy_batch.guard.lines` on the committed merge of the committed readings, which CI makes again from both readers: three moved values, none without a question or a mark, two without a mark, and none on a paper that nothing stops. That nobody is told of a line on any of the six is no count: nothing in the project tells it. What each reading gives was known from entry 15 when the reading was chosen. With the total of `generated-hi-000003` let through as accepted the gate is red.

## After the review

An independent review of `a0435ed` passed with conditions: seven Should-fix, eight Notes, 95 files of its own, thirteen bends. A second reading by four who had not seen it found two Blockers more. Each finding was made to happen here first.

| Finding                                                                                    | What it did before the mend                                                                                                | Mended in |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | --------- |
| a JPEG with a colour profile of more than one mebibyte passes, and our page of it does not | `size_of` refused our own page, and A's job ended                                                                          | `7fbf3f9` |
| one refused or unasked paper of ours or of FATURA                                          | the joining of B ended for all 300 papers: `AssertionError` without an answer in B, `KeyError: 'pages'` without words in A | `46c2765` |
| a receipt that A lacks and B has                                                           | "not the pictures of this paper"                                                                                           | `46c2765` |
| a shard cut by the clock after 10 or 12 of its 17 pages, all well answered                 | "92 of 425 printed values found", "106 of 425"; refused                                                                    | `46c2765` |
| a PNG with a damaged packed text or profile                                                | "broken: cannot be decoded", though no decoder had been asked                                                              | `7fbf3f9` |
| an international text with the mark 2                                                      | not counted, though Pillow unpacks it                                                                                      | `7fbf3f9` |
| a missing module, no room on the disk, a limit the system does not take                    | "broken: cannot be decoded", or "the decoder died"                                                                         | `7fbf3f9` |
| the exit of a dead child                                                                   | in the private log alone, which the job deletes                                                                            | `7fbf3f9` |
| a form that is filled in                                                                   | drawn without a dark dot; 1,338 of them now                                                                                | `7fbf3f9` |
| print of a size below nought, turned back                                                  | told as tiny                                                                                                               | `7fbf3f9` |
| the guard taken out of the way in, or a tar file opened in a reader                        | every test green                                                                                                           | `7fbf3f9` |
| a run with `guard_only` whose layout refuses a picture                                     | green, and no word of it                                                                                                   | `7fbf3f9` |
| a gzip page that breaks off                                                                | taken, where `main` had raised an error                                                                                    | `7fbf3f9` |
| "1.000 đ", "£0" or another way to write a date in the merge                                | not counted by the gate                                                                                                    | `0c51688` |

**Red first.** Against the code of `a0435ed` 40 of the new and changed tests fail and 180 pass. The files alone were pushed before the mend (`8475190`): CI is red on them, and so is the trial on a runner (53047015395), which also showed that Pillow itself cannot open our page with so large a profile. Extractor A opens it with OpenCV, and the trial holds since then that OpenCV sees it at its size.

**One thing was found while mending.** With faults of our own ending the job, a strip of 10,000 by 1 pixels would have ended it too, since it is scaled to a height of nought. So whatever goes wrong while the file's content is handled stays the file's, and only a missing module, the disk, the limits and Python itself are ours.

**The steps behind the joining have now seen refused papers.** In a copy of the repository calibration was given three papers that both readers refused, three that A alone refused and three that B was not asked for, one of each source each time. The scorer, the losses, what is made up, the tables of both readers together, the signals, the choice, the calibrator, the merge, its tables, both comparisons and the reconciliation all went through. No frozen file had to change.

**The committed files stay.** The shards of calibration and of test were built again from the committed words and answers and sent through both joining steps: words, features, losses and answers come out byte for byte, and so do the documents of the predictions. `as_kept`, `own_pictures`, `too_little_found` and `seen_by_a` say the same as before on both splits, and `size_of` the same for 15,105 pictures of our own.

**Planted again, one at a time.** The 36 faults of the table above that still have a place in the code are red on the mended code, and so are these 29:

| Planted                                                            | The first test that is red                                                              |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| our own page is looked at as a file from outside                   | test_a_page_of_our_own_is_no_file_from_outside                                          |
| a paper that A lacks has no pages                                  | test_refused_and_unasked_papers_go_through_the_joining_and_move_no_other                |
| a paper that B lacks has no answers                                | test_refused_and_unasked_papers_go_through_the_joining_and_move_no_other                |
| B's pictures are held against a paper that A lacks                 | test_refused_and_unasked_papers_go_through_the_joining_and_move_no_other                |
| what was not asked counts against its shard                        | test_a_paper_that_was_not_asked_does_not_count_against_its_shard[10]                    |
| a shard in which nothing was read passes                           | test_a_shard_of_nothing_but_papers_not_asked_is_named                                   |
| a paper without a result is left out of the count too              | test_a_paper_without_a_result_still_counts_against_its_shard                            |
| a damaged packed text refuses the picture                          | test_the_door_of_the_pictures[a PNG with packed texts that break off]                   |
| a damaged packed text counts for nothing                           | test_the_door_of_the_pictures[a PNG with packed texts that break off]                   |
| only the mark 1 means packed                                       | test_the_door_of_the_pictures[a PNG with a packed text under another mark]              |
| a fault of our own is told as a broken file                        | test_a_fault_of_our_own_is_no_word_about_the_file[without_its_module]                   |
| nobody asks whether a page was written                             | test_a_fault_of_our_own_is_no_word_about_the_file[without_room_on_the_disk]             |
| an error of Python in the child counts as a dead decoder           | test_a_fault_of_our_own_is_no_word_about_the_file[with_an_error_outside_the_file]       |
| an error over what the file holds ends the job                     | test_the_door_of_the_documents[cut off]                                                 |
| the public line does not name the exit                             | test_the_public_line_counts_what_was_refused_and_names_how_a_decoder_died               |
| the exit goes into the prediction                                  | test_a_refusal_while_reading_keeps_its_word_too[A-guard: the decoder died]              |
| a form is drawn without what was filled in                         | test_what_was_filled_into_a_form_is_drawn                                               |
| the size of print keeps its sign                                   | test_hidden_text_is_told_and_refuses_nothing[print of a size below nought, turned back] |
| the way in opens the picture with Pillow itself                    | test_nobody_opens_a_file_without_the_guard                                              |
| a reader unpacks a tar file                                        | test_nobody_opens_a_file_without_the_guard                                              |
| the readers' own door does not hold the picture against its header | test_the_readers_own_door_holds_the_picture_against_its_header                          |
| red and blue are changed over in the contrast                      | test_red_weighs_more_than_blue_in_the_contrast                                          |
| of two refused pages the last word is kept                         | test_a_refusal_keeps_its_word_up_to_the_prediction[A]                                   |
| the limit of the contrast is 1.97                                  | test_hidden_text_is_told_and_refuses_nothing[print just too pale]                       |
| the limit of the contrast is 2.1                                   | test_hidden_text_is_told_and_refuses_nothing[print just dark enough]                    |
| print may stand four dots over the edge                            | test_hidden_text_is_told_and_refuses_nothing[print a point over the edge of the page]   |
| the gate compares words alone                                      | test_a_moved_value_in_another_spelling_turns_the_gate_red[000002-dueDate]               |
| a gzip page may break off                                          | test_a_page_of_a_column_that_breaks_off_is_refused[8]                                   |
| the log withholds the name of our own fault                        | test_failure_summary_names_a_fault_of_the_guard_and_no_path                             |

## After the second review

The second review failed `34a711e` for one Blocker that had come in with the mend of the damaged texts, and named two Should-fix and three Notes. Each was made to happen first, under a limit on memory and time.

| Finding                                                                  | What it did at `34a711e`                                                                                                                                                                                                        | Mended in      |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| B1, bytes behind the end of a packed text                                | 32 of 72 streams ran on: every one of more than 65,536 bytes with one byte or 70,000 behind it, stored or packed. Now all 72 give the right count                                                                               | `5e37488`      |
| S1, a FATURA paper that A has not read                                   | B's values on it were held to an empty text. Now it is left out by name; in a copy of calibration without A's reading of `fatura-08-010` the command, the file and the table name it, and B's count over FATURA is of 49 papers | `77f16d3`      |
| S2, a page of 480,001 by 1 points                                        | "a fault of our own: a drawn page could not be written". Now "too many pixels"; 479,999 points, 999,998 dots, pass                                                                                                              | `5e37488`      |
| S2, a library that ends the process with 1                               | "a fault of our own". Now "the decoder died, exit 1"                                                                                                                                                                            | `5e37488`      |
| N2, PDFium's library cannot be loaded                                    | "broken: cannot be decoded (OSError)". Now a fault of ours                                                                                                                                                                      | `5e37488`      |
| N3, a run with `guard_only` and a picture that the readers' door refuses | told and red, but no test held it. One does now                                                                                                                                                                                 | `5e37488`      |
| N1, two tables that take "no reading" for "nothing was given"            | named on the page and at entry 19, not built                                                                                                                                                                                    | with this page |

**Found while mending.**

- **A file could still end the guard by "a fault of ours" in another way.** A page that is drawn but finds no memory while it is written gave "a drawn page could not be written": a PDF of 70 kilobytes with 2,827,000 small squares did it, and in a sweep of the memory limit three steps of 64. It is asked now whether the disk has room; if it has, the file took too much memory.
- **A second loop without an end,** in the fetchers' reader of a column: a page with a size below nought, nine bytes, sends it back to where it was. The file of CORD's is pinned, so it could not happen with today's. The size is refused now.
- **The exit of OpenBLAS could not be made to happen here.** The review saw it at 2.5 million squares on its machine. A process that ends itself with 1 stands in for it, and the light is reckoned without the matrix product since.

**Every loop that runs in the reader's own process, and by what it ends:**

| Where                      | The loop                                                                       | Ends by                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `header.kind_of`           | over the three kinds                                                           | their number                                                                                            |
| `header.packed_part`       | none; `partition` goes over the part once                                      |                                                                                                         |
| `header.unpacked_size`     | steps of 64 KB                                                                 | the stream's end, the bound, or 18 steps, whatever comes first                                          |
| `header.png_size`          | over the parts of a PNG                                                        | the file's end; each round goes on by 12 bytes at least                                                 |
| `header.jpeg_size`         | over the markers of a JPEG                                                     | the file's end; each round goes on by two bytes at least, and the search behind it reads each byte once |
| `door.read_in`             | none; a plain file is read to its end                                          |                                                                                                         |
| `apart.apart`              | none; waits for the process                                                    | 20 seconds, then the system ends it                                                                     |
| `pdf.opened`               | over the pages and the finds that the process names                            | 10 pages, four kinds of find on each                                                                    |
| `parquet.Thrift.varint`    | over the bytes of a number                                                     | 11 bytes, or the data's end                                                                             |
| `parquet.Thrift.value`     | over the members of a list, as many as the file says                           | the data's end; each member takes a byte at least. Lists in lists end by Python's own depth             |
| `parquet.Thrift.structure` | over the fields                                                                | a nought, or the data's end; each takes a byte                                                          |
| `parquet.column_chunks`    | over the groups and columns that were read                                     | their number                                                                                            |
| `parquet.snappy`           | over the tags, and up to 64 bytes inside                                       | the data's end or the size it names, which is bounded                                                   |
| `parquet.plain_strings`    | as many as the file says                                                       | the data's end; each takes four bytes at least                                                          |
| `parquet.strings`          | over the pages                                                                 | the data's end; each goes on by a byte at least, since a size below nought is refused                   |
| **`parquet.hybrid`**       | over the runs, by a byte at least; **inside, as many values as the file says** | **nothing but that number.** This is the limit on the page: the file is pinned                          |

473,813 bent PNGs and JPEGs went through the look, each under an alarm: none ran on, and the slowest took 3 milliseconds. Of 81,507 bent columns 16 ran past two seconds and nine out of memory. In a second run, of 124,809 with the line noted, 45 of 50 such cases stood in `hybrid` and five in the line behind it, which goes over what `hybrid` gave.

**Planted, one at a time:**

| Planted                                              | The first test that is red                                                                                                       |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| the look does not end with the stream                | test_a_packed_text_counts_for_what_comes_out_of_it[65537-0-x]                                                                    |
| the look has no end of its own                       | test_the_look_ends_whatever_the_unpacker_hands_back[nothing]                                                                     |
| the look has one step too few                        | test_a_packed_text_counts_for_what_comes_out_of_it[1048577-0-]                                                                   |
| exit 1 is a fault of ours                            | test_a_child_that_gives_no_answer_has_a_word_of_its_own[is ended by a library]                                                   |
| an answer that cannot be written is a dead decoder   | test_a_fault_of_our_own_is_no_word_about_the_file[without_room_for_its_answer]                                                   |
| PDFium loads while the file is handled               | test_a_fault_of_our_own_is_no_word_about_the_file[without_the_library_of_pdfium]                                                 |
| a module that fails over the file is a fault of ours | test_whatever_goes_wrong_over_what_the_file_holds_is_the_files[ImportError]                                                      |
| no memory while a page is written is a fault of ours | test_a_page_that_finds_no_memory_while_it_is_written_is_no_fault_of_ours                                                         |
| no room for a page is no memory                      | test_a_fault_of_our_own_is_no_word_about_the_file[without_room_on_the_disk]                                                      |
| a side may have any length                           | test_the_door_of_the_documents[a page a point wider than a PNG may be]                                                           |
| a side may have 999,000 dots                         | test_the_door_of_the_documents[a page as wide as a PNG may be]                                                                   |
| a page's size may be below nought                    | test_a_page_of_a_column_with_a_size_below_nought_is_refused runs on                                                              |
| a run with guard_only passes over a refused picture  | test_a_run_without_a_reader_names_a_picture_that_the_door_refuses                                                                |
| a paper that A has not read is held to an empty text | test_refused_and_unasked_papers_go_through_the_joining_and_move_no_other                                                         |
| the file does not name what was left out             | test_refused_and_unasked_papers_go_through_the_joining_and_move_no_other                                                         |
| the table passes over what was left out              | tools/together.test.ts, a paper of FATURA that A has no reading of, is left out of B's count by name, and no other paper's moves |
| the table does not name what was left out            | tools/together.test.ts, a paper of FATURA that A has no reading of, is left out of B's count by name, and no other paper's moves |

**The committed files stay.** The command writes both files of calibration under `evals/invented/` again byte for byte. Those of test were not made again, since that opens papers of test: on test A has words for every paper of FATURA, and both files come out of the changed writing byte for byte from their own members.

## Not checked

- B's job with its model: the loop that stops asking is tried with a clock and a stand-in for the server, never on a runner.
- The guard on another system than Linux. On a Mac it refuses to work and says so: the system does not take the limit on memory, and every file ends with a fault of our own. Seen on a Mac by two of the second reading, before that ending had a name of its own; here the same ending was tried with a limit that Linux does not take. Windows was not tried.
- Whether PDFium or a decoder has a fault that a file could use to do more than die. The process of its own has the limits on memory and time and no other fence: it can read what its user can read.
