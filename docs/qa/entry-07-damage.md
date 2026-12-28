# Entry 7: the damage

Generated pages now come out as a scanner, a phone, a fold, a cup, a stamp, failing toner, a shadow or a noisy line would leave them, with boxes that follow the pixels and a measured rule for what still reads. Branch `KaneNguyen03/fc-07-damage` from `main` at `c567ad1`, merged once with `main` at `a2fd031` (pull request #8). What it is and why: `docs/damage.md`.

Where this log says that I looked, or names the eye, it means an AI model looking at an image, not a person: Claude, the model that built this entry, set the levels by looking and read the 452 crops of the pilot, measure and check samples, and three other AI agents, none of them the author, read the 160 crops of the fresh sample. No person has read any of the crops.

## What was read first

- In the plan: entry 7, the Augraphy rows in the tool table and the risks, the cost row "Render and degrade generated pages", the splits and the slices of ten documents.
- In `docs/schema.md`: every line on a place, `unreadable`, `candidates` and two locations; in `docs/generator.md`: step 10 and every line that names entry 7; the test-set mock-up's nine kinds and their illustrative settings.
- OpenCV's documentation of `warpPerspective`, `remap`, `convertMaps`, `GaussianBlur`, `AlgorithmHint` and `setUseOptimized`. docs.opencv.org answers scripts with a challenge page (403), so the same text was read in the headers the pages are built from, at tag 4.14.0 (`modules/imgproc/include/opencv2/imgproc.hpp`, `modules/core/include/opencv2/core/utility.hpp`).
- NumPy's NEP 19 (the policy on random number streams), its page on the compatibility of `numpy.random`, and its page on CPU dispatch (`NPY_DISABLE_CPU_FEATURES`).

## The packages

`uv add --package fair-copy-batch numpy==2.5.5 opencv-python-headless==4.14.0.94` added exactly these two to `uv.lock`; OpenCV's only requirement is NumPy, so no third came in. 4.14.0.94 is the mature 4.x line (released 28 July 2026); 5.1.0.95 was newer but young. Licences, sizes and what the OpenCV wheel carries: `docs/damage.md`.

## The second copies, without changing a page

- The payment reference repeats the invoice number and a card receipt's Card line repeats its total; neither was marked.
- Marking the reference with the generator's `mark`, a box inside its line, moved 9 pixels of anti-aliasing on every invoice; a zero-width marker without a box moved them too, and a box around the whole line still moved 44 pixels on a Liberation Serif invoice.
- So the copies are marked only under a new input, `copies: marked`, which the damage sets and the generator does not: the PNG hashes of 170 pages of 150 documents (60 invoices, 60 receipts, 20 long invoices, HI-1 to HI-6, 4 orders) were the same before and after, and the committed samples' test passes.

## The settings, by looking

Ladders of each kind on one invoice's address block (8-point grey) and totals, read at full size (`docs/damage.md` has the table). Blur: σ 0.8 soft, 1.4 clearly soft and easy, 2.0 very soft with grey text still read, 2.6 grey text doubtful, 3.2 lost; the settings are 0.7–0.9, 1.3–1.6 and 2.3–2.7. Noise: grain ±5 with 250 specks barely shows, ±24 with 6,000 is noisy and easy, ±40 with 25,000 puts specks over strokes; the settings follow. The first contact sheet showed a heavy fold's creases as long straight lines across the page; they became short segments.

## The rule for readable, against the eye

- **Pilot** (104 crops from 13 documents, each under 6 settings drawn at random, read without the truth): the first rule (contrast 40 and the overlap of binarised strokes) called 19 of 21 values unreadable under medium blur, which the eye read. The overlap became a correlation of each character's window, contrast and likeness got bars, and a value whose text carries diacritics a bar of its own, because tone marks blurred where digits did not. Bars set on the pilot: contrast 10 (the pale line of HI-6 reads at 12 to 14), likeness 0.60, with diacritics 0.78.
- **Measure** (179 crops from 23 other documents, drawn after the bars were frozen): 17 differences, 11 where the rule was stricter (all blur) and 6 where it was more lenient (HI-5's 3.6-point line three times, heavy noise twice, a crease once).
- **A refit** on pilot and measure (likeness 0.46, diacritics 0.84) and a measure of false ink beside each character were tried: the false ink changed nothing, and the refit did worse on fresh crops.
- **Check** (169 crops from 22 further documents): 12 differences at the frozen bars (6 and 6), 19 at the refit's; the frozen bars stay.
- Every crop, named by its value, with the eye's verdict, the rule's, and what I read wherever I did not read it exactly: `docs/damage/eye-check.json`. The record quotes no value's text that I read exactly: one ware of our own catalogue happens to be a whole printed row on one CORD receipt, and the count of added lines against the labels found it there.

## Two faults the attacks found

- **A heavy fold left the image.** The test of the steepest angles moved a box at a page's corner to x = −2.0: a fold's panels turned past the fixed margin of 8 pixels. The fold's image is now sized from where its panels land.
- **White text on a band read as nothing.** The runner's measure found 10 values unreadable under every kind, light fade included: the supplier's name on the band letterhead, white on colour, whose ink the rule looked for only where the page was darker than the render with the values hidden. Ink and contrast are now measured by their size whatever their sign; the clean-page test gained a band invoice and was red without the fix. None of the crops read by eye was such a value.

## The same bytes

`python -m fair_copy_batch.damage.hashes --write` on this machine (Arm Neoverse-N1) wrote the 45 hashes of `docs/damage/hashes.json`. The workflow `damage` made them again in two runs (52155387315 and 52162582932), 30 jobs, and every one gave 45 of 45:

| Runner           | Processor                 | Jobs |
| ---------------- | ------------------------- | ---- |
| ubuntu-24.04     | AMD EPYC 9V74             | 5    |
| ubuntu-24.04     | AMD EPYC 9V45             | 4    |
| ubuntu-24.04     | AMD EPYC 7763             | 4    |
| ubuntu-24.04     | Intel Xeon Platinum 8573C | 3    |
| ubuntu-24.04     | Intel Xeon Platinum 8370C | 1    |
| ubuntu-24.04     | Intel Xeon 6975P-C        | 7    |
| ubuntu-24.04-arm | Arm Neoverse-N2           | 2    |
| ubuntu-24.04-arm | Arm Neoverse-V3           | 4    |

No container is needed; the test `test_the_committed_table_of_hashes_comes_out_again` makes the 45 again in every CI run.

## Shares and cost on the runner, before the review

`python -m fair_copy_batch.damage.measure <kind>` in nine jobs of run 52173850487 on `c39ad0c`, one for each kind, over 100 documents (seeds 301 to 400, the six papers in turn) at every level: its shares, plainly readable, doubtful and plainly unreadable, stood in `docs/damage.md` until the review; run 52267155050 (below, in the review's section) replaced them with two columns, plainly readable and doubtful. The two runs before it (52155387315 and 52162582932) measured the settings and the fold of `6c0d5c3` and before, and count no longer. Light damage loses 0 to 0.02% of values by kind; heavy loses 67.7% under blur, 9.2% under noise, 2.9% under camera angle, 0.27% under fold, 0.17% under stamp and almost none under tilt, stain, fade and shadow. A page lost more at medium than at heavy 9 times of 100 under stamp and once under noise; light never lost more than medium.

| Kind   | Seconds an image, light / medium / heavy |
| ------ | ---------------------------------------- |
| blur   | 0.252 / 0.252 / 0.253                    |
| tilt   | 0.293 / 0.298 / 0.308                    |
| camera | 0.351 / 0.341 / 0.342                    |
| fold   | 0.476 / 0.640 / 0.648                    |
| stain  | 0.325 / 0.345 / 0.354                    |
| stamp  | 0.162 / 0.161 / 0.161                    |
| fade   | 0.150 / 0.147 / 0.147                    |
| shadow | 0.286 / 0.283 / 0.283                    |
| noise  | 0.151 / 0.159 / 0.169                    |

Building, rendering with the values hidden and filling the 100 base documents took 13.0 to 21.1 s a job. A hundred images, one kind each, come to about 47 s of a 4-CPU runner, the base documents included.

## The coordinator's reading, and what changed

The coordinator read the sheets, the heavy crops and the eye check at `6c0d5c3` and asked for four things.

- **A band of doubt, by kind, and a floor.** Counted by kind after the freeze, the rule called 12 values unreadable under medium blur of which the eye read 9, and 16 readable under heavy noise of which the eye could not read 7. No bar parts them. A value whose score lies in its kind's band is now `doubtful` in the record (blur 0.50–1.00, noise 1.00–1.45, camera 0.85–1.00, fold 1.00–1.20, every other kind 0.95–1.10), and a value whose letters stand under 7 pixels, after the map's enlargement where it lands, is doubtful at best; entry 11 leaves doubtful values out of every count and reports how many. On the 452 crops the bands were set on, 76 are doubtful (blur 33, noise 27, fold 9, camera 4, tilt 2, shadow 1) and the rule and the eye agree on all 376 others. HI-5's line stands 6 pixels high and is doubtful even clean; the smallest truth values stand 10.
- **A fresh sample for other eyes.** 160 crops from 19 new documents at the new settings (60 blur, 60 noise, 40 the rest, weighted to both edges of each band), numbered with nothing else on them, and a key with each value, its text, score, letter height, the rule's verdict and whether it is doubtful, written to a folder outside the repository that the coordinator named. 71 of the 160 lie in a band and 89 outside. I did not look at them.
- **Weaker blur and noise.** On 18 documents, σ 1.4 put 28% of values in the band and σ 1.6 64%, and heavy noise of 3-px specks at 23,000 a page left 12% plainly readable. Medium blur is now σ 1.10–1.30 and heavy 1.55–1.75; medium noise keeps 2-px specks, and heavy is grain ±28–32 with 12,000–15,000 specks of 3 px. On the runner's 100 documents medium blur keeps 94.5% plainly readable and heavy 32.4%, medium noise 86.2% and heavy 31.1%.
- **A fold is not a cut.** Each panel is now a plane hinged on its creases, seen through one pinhole from above: neighbours' matrices take a point on their crease to one place (a test to a millionth of a pixel), lines cross unbroken, the panel's light follows its slope, and the ink is worn along the crease. A till roll is folded only across, once or twice (a test). The heavy fold's straight random creases are gone.
- **The spill** is pale inside, darker at a thin uneven rim, and soaks out softly; the rings are unchanged.
- **Marks.** The diacritic bar is now chosen by each value's own text in the record too, as in the eye check, not by the document's language.

Run 52173850487 of the workflow `damage` on `c39ad0c`: the new table of 45 hashes came out the same in all 15 jobs (AMD EPYC 9V74, 9V45 and 7763, Intel Xeon Platinum 8573C and Xeon 6975P-C, Arm Neoverse-N2), and the measure gave the shares in `docs/damage.md`; levels out of order: 9 pages under stamp and 1 under noise, none under fold. Seconds a page now run 0.15 (fade) to 0.65 (fold), 0.29 on average. The contact sheets were made again; the folds meet along their creases, and the spill shows its rim and soak.

## The fresh sample, read

Three other AI agents read the 160 fresh crops at `3fbed99` without the key, as numbered strips at twice their size, eight on a sheet, each reader with the sheets in an order of its own; the coordinator compared their 480 readings with the key and gave me the readings. A script outside the repository read the key and the readings from the coordinator's folder, outside the repository too, compared them letter by letter with whitespace aside, and wrote the sample `fresh` into `docs/damage/eye-check.json` with the three verdicts for each crop, whether each reader called every character plain, the letter height and whether the value is doubtful. It quotes only what was not read exactly: one reading.

- My count agrees with the coordinator's: outside the bands, the 88 crops the rule calls readable were read exactly by all three, and the one it calls unreadable (crop 127, heavy noise, score 0.94) was read exactly by all three, none of them calling it plain: 1 of 89 against the rule, 1.1%, Wilson 95% interval 0.2% to 6.1%, against an aim of at most 3 in 100. Inside the bands, a majority read all 71 and all three read 70 (one `?` from one reader on crop 21); all 31 under heavy blur were read by all three; in 22 of the 71 at most one reader called every character plain.
- Two readings of the comparison that the coordinator's message left open. The readers wrote a two-line address with a line break (crops 58 and 78), and three crops of an invoice number's second copy show the colon of its label in the crop's margin of 8 pixels (crops 81, 83 and 108, nine readings): both are left aside, as the coordinator's counts show they were; otherwise 15 readings of 5 crops would count as misread.
- The repeated texts: 119 distinct texts on 160 crops. Counted within each half of the numbering, as the coordinator did, 47 crops share their text with another and 113 stand alone, 49 of them doubtful (48 read by all three, 1 by two). Counted over the whole sample, which every reader saw, 63 share and 97 stand alone, 39 of them doubtful, every one read exactly by all three.
- So the bands are wide on the safe side: they keep out values an eye can read, under heavy blur most. No code, setting, band or bar moved; narrowing the bands is named for entry 11 in `docs/damage.md`.

## The closing re-review, and what changed

The re-review of pull request 9 at `1c48594` closed B1, S1, S2 and Note 9, upheld the dispute of R5, and left one Should-fix and five Notes. Words, two tests and the names in the measure's output; no truth, record or image changed.

- **S3.** A damaged truth says `unreadable`, which `docs/schema.md` defines as "it cannot be read", of values a reader reads. The words now say, beside the status in `docs/schema.md`, where the damaged truth is described in `docs/damage.md`, and in the plan at entries 11 and 16, that in a damaged truth `unreadable` is the rule's call, that its record marks every such value doubtful, and that nobody may score a damaged truth without its record; a bank account that a damaged truth calls unreadable is no proof that a hold is right.
- **M2.** The copy test now holds that a value read at its second copy carries the copy's readable, score and height in the record, against the copy judged on its own. Green on the code; red in all three copy cases when the entry takes the first copy's reading.
- **M5.** The test of the centres of the boxes runs on invoice 15 under a heavy fold as well as on receipt 10 under heavy tilt, and checks each recorded centre and corner against its own computation through the part that holds the point. Green on the code; red on the fold when every point goes through the first part. The test was renamed `test_each_value_is_nearest_the_centre_of_its_own_box_never_inside_a_box`, and its ink centre now takes the ink as the difference from the render with the values hidden, so pale and white text count.
- **Note 2.** The section on the runner's shares before the review no longer says its shares stand in `docs/damage.md`.
- **Note 3.** `measure.py` prints "called unreadable, all doubtful" and "share called unreadable, all doubtful" where it printed "unreadable" and "share"; the figures are the same.
- **Note 5.** "The centre of its box" wherever a document said "moved centre".

## The independent review, and what changed

The review of pull request 9 at `51d82cf` failed on one Blocker, B1: the fresh sample held 88 crops on the readable side outside the bands and one on the other, so it said nothing of "unreadable", and the reviewer, an AI model, read blind 37 of 41 crops that the rule called plainly unreadable. Each finding was reproduced first by a script outside the repository, its output kept.

- **B1, reproduced.** At `51d82cf`, receipt 10 under heavy noise had 2 values unreadable and not doubtful (scores 0.2 and 0.806), Vietnamese invoice 9 under heavy blur 4 (0.453 to 0.484), and HI-6's line was not readable and not doubtful under light noise (0.623) and medium fade (0.8). Fixed in `1a1ad79`: whatever the rule calls unreadable is doubtful, in every kind, and a band keeps only its upper edge. `doubtful` lost its lower edges, and a value read at its second copy now carries that copy's measures, so the record agrees with the truth. The new tests were red on the old rule (4 cases of `test_no_value_stands_unreadable_without_doubt` and the edges test) and green after; the test of D22 below was replaced by the edges test.
- **S1, reproduced.** Counting the boxes that hold another value's ink centre (other texts only): receipt 10, 9 of 24 under heavy tilt and 1 of 24 under medium; Vietnamese invoice 9, 5 of 48 under heavy tilt. Fixed in `91f6786` and `61c6f95`: each value, second copy and hidden line keeps the centre of its box and the box's four corners, taken through the map, in the record, and `docs/damage.md` tells entry 11 to take the value with the centre of its box nearest the reading. The test was red (`KeyError: 'at'`) and green after.
- **S2, reproduced.** With page two's and three's boxes sent through page one's map (the reviewer's D3), the 18 tests of the long invoice, the record and the copies stayed green. `4ed791d` adds a test that reads the boxes from the written truth, with the first copies erased so that the number and the total are read at their second copies, on long invoices 1 (fold and tilt, two pages) and 100 (fold, three pages): green on the code, red under D3 with 254, 6 and 79 pixels outside every box on pages 2 and 3.
- **Note 9, reproduced.** The reviewer's bends R2, R3, R5, R7 and R8 stayed green on the 18 tests of the rule. `f33940a` adds seeded cases on each side of each bar, through the blur kind with a set σ: invoice 15's total reads at σ 1.40 and loses one character at σ 2.00 (contrast 47, likeness 0.476); Vietnamese invoice 9's buyer name reads at σ 1.20 and not at σ 1.60 (likeness 0.713, under the bar of 0.78 for marked text); its second line description reads at σ 1.00 with each tone mark joined to its letter, and not at σ 1.30; and the total with its last character erased loses exactly that one.
- **Words.** Note 1 (levels out of order, light above medium counted too, the fold's sentence corrected), Note 2 (the stamp's date is the due date on about 3% of stamped invoices, and what entry 11 does), Note 4 (`--sheet` writes both), Note 5 (OpenSSL 1.1.1k in the wheel, never called); limits for Note 3 and Note 7, both entry 10.
- No setting moved, and no hash: run 52267155050 of the workflow `damage` on `a77d721`, a push trigger added for it and taken out after, gave the 45 committed hashes in all 15 jobs on 7 processor types (AMD EPYC 9V74, 9V45 and 7763, Intel Xeon Platinum 8370C and Xeon 6975P-C, Arm Neoverse-N2 and V3). Its shares, in `docs/damage.md`, keep `51d82cf`'s plainly readable values to within 0.05 points and count every other value doubtful; the section above, from run 52173850487, is what stood before. Light never lost more than medium; medium lost more than heavy 9 times under stamp and once under noise. A page took 0.13 to 0.69 s, 0.29 s on average.

## Each new test failing once

A script outside the repository writes each fault into its file, runs the test named and restores the file.

| Planted fault                                         | Exit | Red                                                                                           |
| ----------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------- |
| D1 the seed ignored                                   | 1    | test_one_seed_gives_the_same_image_twice_and_another_seed_another                             |
| D2 the record's seed not the one drawn from           | 1    | test_the_record_alone_makes_the_same_image_again                                              |
| D3 a blur one hundredth wider                         | 1    | test_the_committed_table_of_hashes_comes_out_again                                            |
| D4 a box not moved with the pixels                    | 1    | test_every_dark_pixel_of_a_value_goes_where_its_box_goes                                      |
| D5 a fold's image sized from the page, not its panels | 1    | test_nothing_of_the_page_leaves_the_image_at_the_steepest_angles                              |
| D6 a box moved by its first part only                 | 1    | test_a_value_across_a_fold_keeps_its_ink_inside_one_box                                       |
| D7 light ink on a dark band not seen                  | 1    | test_every_value_of_a_clean_page_reads[invoice-391]                                           |
| D8 a second copy never looked at                      | 1    | test_a_first_copy_gone_is_read_at_the_second_and_both_gone_is_unreadable                      |
| D9 a stain that paints over the ink                   | 1    | test_a_stain_over_one_digit_of_the_total_leaves_it_readable                                   |
| D10 the content taken as the whole page               | 1    | test_a_page_of_nothing_but_a_header_takes_every_heavy_damage                                  |
| D11 a stamp not clipped at the page's edge            | 1    | test_a_stamp_larger_than_its_margin_and_one_half_off_the_page                                 |
| D12 an unreadable value keeping a text                | 1    | test_the_shortest_and_the_longest_receipt_take_every_heavy_damage                             |
| D13 no record of the hidden line                      | 1    | test_every_hidden_line_is_recorded_as_read_or_not                                             |
| D14 a contrast bar the pale line cannot pass          | 1    | test_the_pale_line_reads_clean_and_not_under_heavy_fade                                       |
| D15 an image of another size let through              | 1    | test_an_image_of_another_size_than_the_truths_page_is_refused                                 |
| D16 a cup on every page                               | 1    | test_each_page_of_a_long_invoice_gets_its_own_share                                           |
| D17 English stamps on Vietnamese papers               | 1    | test_a_stamp_says_received_or_paid_in_the_papers_language_with_a_later_date                   |
| D18 a light blur as heavy as heavy                    | 1    | test_light_damage_leaves_nearly_every_value_readable                                          |
| D19 the second copies left unmarked by the templates  | 1    | test_a_first_copy_gone_is_read_at_the_second_and_both_gone_is_unreadable[number-at-reference] |
| D20 a fold whose panels do not meet                   | 1    | test_a_point_on_a_crease_lands_on_one_place_from_both_sides[invoice-15-medium]                |
| D21 a till roll folded down its middle                | 1    | test_a_till_roll_is_folded_across_and_never_down_its_middle                                   |
| D22 no band of doubt                                  | 1    | test_a_score_in_its_kinds_band_or_letters_below_the_floor_are_doubtful                        |
| D23 no floor on the height of the letters             | 1    | test_the_tiny_hidden_line_is_doubtful_at_best_even_clean                                      |
| D24 the old doubt, with lower edges                   | 1    | test_no_value_stands_unreadable_without_doubt[receipt-10-noise-heavy], and three more         |
| D25 no centre or corners of the box in the record     | 1    | test_each_value_is_nearest_the_centre_of_its_own_box_never_inside_a_box[receipt-10-tilt]      |
| D26 page two's boxes through page one's map           | 1    | test_the_boxes_written_into_the_truth_hold_the_damaged_ink_on_every_page, all three           |
| D27 the likeness bar at 0.30                          | 1    | test_the_likeness_bar_holds_a_seeded_total_on_each_side                                       |
| D28 the bar for marked text at 0.60                   | 1    | test_the_bar_for_marked_text_holds_a_seeded_name_on_each_side                                 |
| D29 blur's upper edge up to 1.10                      | 1    | test_unreadable_below_its_kinds_upper_edge_or_under_the_floor_is_doubtful                     |
| D30 noise's upper edge down to 1.35                   | 1    | test_unreadable_below_its_kinds_upper_edge_or_under_the_floor_is_doubtful                     |
| D31 one lost character forgiven                       | 1    | test_one_character_gone_makes_a_seeded_value_unreadable, and three more                       |
| D32 tone marks never joined to their letters          | 1    | test_a_tone_mark_reads_with_its_letter_on_a_seeded_line                                       |
| D33 a copy's entry takes the first copy's reading     | 1    | test_a_first_copy_gone_is_read_at_the_second_and_both_gone_is_unreadable, three cases         |
| D34 every point through the first part of the map     | 1    | test_each_value_is_nearest_the_centre_of_its_own_box_never_inside_a_box[invoice-15-fold]      |

The reviewer's R5, blur's upper edge down to 0.90, stays green and cannot turn red: that edge is the bar itself, and every value under the bar is unreadable and so doubtful whatever the edge. D29 and D30 move an edge where it changes a verdict. D24 to D32 ran against the tests of the rule, the record and the long invoice by name, as the reviewer's bends did.

D19 first stayed green, because the copy test covered only the total and read it at the Amount due, a field of its own; the test then gained the invoice number read at its payment reference and a card receipt's total read at its Card line, and turned red on the plant. D1's first plant text stood twice in its file and was run again on the right line.

## The attacks

| Attack                                                | Result                                                                                                                                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A box at the page's edge under the steepest angle     | inside the image at pitch 37°, roll ±4°, yaw ±6°, tilt ±10.3° and the heaviest fold (`test_nothing_of_the_page_leaves_the_image_at_the_steepest_angles`); it found the fold fault |
| A value across a fold                                 | one box over both pieces, every pixel of its ink inside (`test_a_value_across_a_fold_keeps_its_ink_inside_one_box`)                                                               |
| The shortest and the longest receipt                  | one line and fifteen, every heavy damage, the truths filled by `core` (`test_the_shortest_and_the_longest_receipt_take_every_heavy_damage`)                                       |
| A page of nothing but a header                        | every heavy damage runs; the stain lands in the header; values without ink are unreadable (`test_a_page_of_nothing_but_a_header_takes_every_heavy_damage`)                        |
| A stamp larger than the space it is put in            | a receipt's margin stamp, and one half off the page, clipped at the edge (`test_a_stamp_larger_than_its_margin_and_one_half_off_the_page`)                                        |
| A stain over one digit of the total, Amount due clean | the total still reads where it stands: a stain darkens paper and ink alike (`test_a_stain_over_one_digit_of_the_total_leaves_it_readable`)                                        |
| The first copy gone, and both copies covered          | read at the Amount due; unreadable at the total's place (`test_a_first_copy_gone_is_read_at_the_second_and_both_gone_is_unreadable`)                                              |
| A value pale before anything is done to it (HI-6)     | reads clean, not under heavy fade (`test_the_pale_line_reads_clean_and_not_under_heavy_fade`)                                                                                     |
| Light damage of every kind on a hundred documents     | the light column above; a test holds at most 2% over three papers                                                                                                                 |
| Heavy damage, the share by kind                       | the heavy column above                                                                                                                                                            |
| One seed twice, two seeds once                        | the same pixel hashes twice, other ones for another seed (`test_one_seed_gives_the_same_image_twice_and_another_seed_another`)                                                    |
| Levels of one kind in the wrong order for a page      | counted on the runner (above); a limit in `docs/damage.md`                                                                                                                        |
| An image of another size than the truth's page        | refused: "page 1 of generated-000015 is 1240x1714, the page of its truth 1240x1754" (`test_an_image_of_another_size_than_the_truths_page_is_refused`)                             |

## The contact sheet

`data/damaged/sheet/`: `generated-000015-sheet.png` (an English invoice), `generated-receipt-000010-sheet.png` and `generated-vn1-000009-sheet.png`, each clean and under all 27 settings, and a 720 × 420 crop at full size round the total for every heavy level, 27 crops in all. What I find weak in it: the fold's panels shift like cut paper, and a vertical fold through a till roll is unlikely; a heavy fold's creases are still straight segments; the stains are flat and pale; the camera has a plain table, no lens blur and no uneven light; the light stamp covers part of an A4 letterhead and a receipt's shop name; heavy blur loses the small grey text on every paper.

## The gates

| Command                                            | Exit        | Result                                                                                                                                      |
| -------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                                     | 0           | ESLint twice, Prettier, Ruff, `no_comments.py`, `privacy_gate.py` and `cord_lines.py`                                                       |
| `npm run typecheck`                                | 0           | `tsc -b`, Ruff's ANN rules, mypy strict over 71 files                                                                                       |
| `npm test`, three times in a row on the final head | in the logs | 1587 pytest tests and 674 Vitest tests collected; each run's end is in the pull request's logs comment, written as it ended                 |
| `npm test` once, after the fresh sample's data     | 0           | Vitest 674 and pytest 1574 passed, on the tree of the commit that adds the sample before this row was written                               |
| CI on the pull request                             | success     | `lint`, `types`, `test` on every pushed head of this round (`a77d721`: run 52267161734); the final head's run is in the pull request's body |

Before every push, every added line of the branch's diff, documents included, was counted against the 7,311 printed rows of CORD's labels, caption and amount together: no document line matches a row that stands on fewer than three receipts; two lines of code match a figure beside a word that is a whole row on one receipt and part of a row on 16 or more.

Disk: 400 MB under `data/damaged/` (the contact sheet, the three eye samples' crops and the 81 damaged documents of the sheets) and under 1 MB under `data/generated/`, both ignored by git; the limit was 1 GB.
