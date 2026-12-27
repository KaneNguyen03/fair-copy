# Entry 7: the damage

Generated pages now come out as a scanner, a phone, a fold, a cup, a stamp, failing toner, a shadow or a noisy line would leave them, with boxes that follow the pixels and a measured rule for what still reads. Branch `KaneNguyen03/fc-07-damage` from `main` at `c567ad1`, merged once with `main` at `a2fd031` (pull request #8). What it is and why: `docs/damage.md`.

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

`python -m fair_copy_batch.damage.hashes --write` on this machine (Arm Neoverse-N1) wrote the 45 hashes of `docs/damage/hashes.json`. The workflow `damage` made them again on 15 runners, and every one gave 45 of 45:

| Runner           | Processor                 | Jobs |
| ---------------- | ------------------------- | ---- |
| ubuntu-24.04     | AMD EPYC 9V74             | 2    |
| ubuntu-24.04     | AMD EPYC 7763             | 3    |
| ubuntu-24.04     | Intel Xeon Platinum 8573C | 2    |
| ubuntu-24.04     | Intel Xeon 6975P-C        | 5    |
| ubuntu-24.04-arm | Arm Neoverse-N2           | 1    |
| ubuntu-24.04-arm | Arm Neoverse-V3           | 2    |

No container is needed; the test `test_the_committed_table_of_hashes_comes_out_again` makes the 45 again in every CI run.

## Shares unreadable and cost, on the runner

MEASURE_SECTION

## Each new test failing once

A script outside the repository writes each fault into its file, runs the test named and restores the file.

PLANTS_TABLE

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

GATES_SECTION
