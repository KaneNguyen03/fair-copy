# Extractor A reads the papers

Plan entry 13. Until this entry no reader had seen a page: the oracle line of `docs/compare.md` got the words as a gift. Here PP-OCRv5 reads the pictures on GitHub's runners, and the rule mapper turns what it gives into fields. The figure that comes out is the first the project can be judged by, so this page says first whether it is the figure of a reader that saw each picture for the first time, and then what it loses.

**In short:** of our 71 test invoices this reader fills in 6 without a mistake, none of them among the 25 Vietnamese ones, and on 38 more only a name, an address or an item's text is wrong. Of FATURA's 25 it has 10 right in all that their key holds, which is about seven values a page and no line of the table, so these ten say less than our six. The dangerous mistake is a wrong total that looks like a total: one on our test papers, printed there to deceive, none on FATURA's, and three of 39 on real receipts. The checks of `core` mark 13 of the 14 wrong totals of both splits; they also mark 75 of the 389 right ones.

| Test split, read once                       | Papers | Values right, A      | The same rules on perfect words | Papers wholly right, A |
| ------------------------------------------- | ------ | -------------------- | ------------------------------- | ---------------------- |
| all papers                                  | 150    | 90.2% (87.4 to 92.6) | 96.5% (95.0 to 97.8)            | 23.3% (16.7 to 30.0)   |
| our papers                                  | 83     | 91.9% (89.4 to 94.3) | 97.5% (96.1 to 98.6)            | 13.3% (6.0 to 20.5)    |
| of ours, the layout no rule has seen, alone | 10     | 78.8% (74.5 to 84.6) | 84.0% (81.0 to 88.3)            | 0 of 10                |
| CORD, possibly seen in training             | 42     | 65.3% (54.3 to 75.3) | 87.7% (77.4 to 95.6)            | 33.3% (19.1 to 47.6)   |
| FATURA                                      | 25     | 91.9% (87.6 to 95.7) | 87.9% (82.5 to 93.0)            | 40.0% (20.0 to 60.0)   |

Calibration, every field, the comparisons and the cost stand in [evals/results.md](evals/results.md).

**Is it the figure of a reader that saw each picture for the first time?** Of our own papers and FATURA's, yes: the models are public ones that we have not trained, the rules were frozen and pushed before the first look, each split was read once, and the step that reads is handed pictures named by their hash and nothing else. Two things soften it. The rules were written by the hand that drew our papers, so beside every figure of ours stands the layout no rule has seen, alone: 78.8% for 91.9%. Language and novelty overlap in that gap. Of the 91 values lost there, 78 hold a letter the model cannot write, and 69 are lost by the same rules on perfect words too. The Vietnamese layout the rules were developed on reads at 72.3% on test (196 of 271), its names weighing more; on perfect words, where names can be right, the two stand at 84.0% and 100%, and that is what a new layout costs the rules. And one fault mended here, an item's word read as a label, was found on calibration in entry 12, which also counted what it cost on test (542 values on perfect words). It was mended on an invented paper and no test paper was opened for it, but the project knew the fault was there. Of CORD, nobody can say: it has been public since 2019, so its block says "possibly seen in training" wherever it stands.

## Two steps that cannot mix

1. **Pictures into words** (`batch/src/fair_copy_batch/reader/ocr.py`), on a runner. The step is given a folder of pictures and nothing else: each is named by its SHA-256, so neither the paper's name, its source, its split nor its key is in the reader's sight. It turns the picture upright by its EXIF tag, shrinks it to 1,600 pixels on the longer side, and writes each line it finds as text, score and four corners, under a name made of the picture's hash, the models' hashes and the settings. A picture already read under that name is not read again.
2. **Words into fields** (`batch/src/fair_copy_batch/mapper/`), which needs no picture and no model. For our own papers and FATURA the words stand in `evals/words/`, and CI makes the fields again from them on every run (`batch/tests/test_reader.py`).

**A receipt of CORD is another matter.** Its text may not be committed, logged or left in an artefact (`AGENTS.md`, rule 6). On the runner it lives in one folder, `$RUNNER_TEMP/private`, with the pictures, the labels and every tool's log. The mapper and the scorer run there too. What leaves is checked name by name and word by word (`reader/outlet.py`): boxes, scores, times, hashes, the word `withheld`, the values of amounts, quantities, unit prices, rates and dates, and for each value its verdict and its cause. Before that, the scorer withholds an amount or a unit price of 100 million rupiah or more (`tools/score.ts`), since such a number is a card or a telephone read as money; the outlet itself reads texts and names, not numbers. The folder and the labels are deleted at the end of the job, whether it succeeded or not, and the job says so; the machine itself is thrown away after it. So CI cannot make a receipt's fields again from words. It can check that they were made by the frozen rules, and the workflow makes them again in two minutes.

## What was decided on development papers

Everything below was chosen on the development split alone: 100 of our papers, 100 of FATURA, and the 197 receipts of CORD's first train file. Then it was frozen.

**One model reads every paper.** Decided by the coordinator before any look at calibration, on 29 December 2026: nothing may tell the reader a paper's language, so either one model reads everything or a rule on the picture's own words chooses. The plan names `latin_PP-OCRv5_mobile_rec` for Vietnamese and the general `PP-OCRv5_mobile_rec` for the rest. Both read every development paper at the same settings, under the same rules:

| Development papers, values right           | Latin model            | General model          |
| ------------------------------------------ | ---------------------- | ---------------------- |
| our papers, all                            | 92.3% (4,165 of 4,514) | 84.5% (3,815 of 4,514) |
| our Vietnamese papers                      | 75.6% (603 of 798)     | 65.2% (520 of 798)     |
| our English till receipts                  | 93.0% (384 of 413)     | 48.9% (202 of 413)     |
| FATURA                                     | 96.7% (733 of 758)     | 73.1% (554 of 758)     |
| CORD's receipts, possibly seen in training | 67.8% (1,015 of 1,496) | 62.6% (936 of 1,496)   |

The Latin model is ahead on every kind, chiefly because it keeps the spaces between words. So it reads every paper, in one pass, and there is no rule of language to go wrong.

**Neither model can write Vietnamese.** The general model's characters hold two of the 90 letters Unicode keeps for Vietnamese (U+1EA0 to U+1EF9, such as ấ, ệ, ộ), the Latin model's none; it has ă, â, đ, ê, ô, ơ and ư. The Latin model leaves such a letter out ("SUẤT ĂN" becomes "SUT ĂN"), the general one writes another. Of the development papers' Vietnamese names and addresses, 73 values a person can read, not one can be spelled by either model; of 94 item descriptions, 4 by the Latin one. So a Vietnamese paper is read with its numbers right and every name wrong, whatever the rules do. That is the price of the models, not of the choice between them: the Latin model brings the Vietnamese papers ten points, nearly all in numbers, and not one name.

**Settings.** The page is read at 1,600 pixels, since 2,400 read no more. The detector keeps a box from a score of 0.4 instead of 0.6: on 99 receipts the values whose word was not found fall from 81 to 68, most of them quantities of one digit.

**The rules, mended,** most of them where a development paper showed the fault:

- the lines of a photographed or leaning page are levelled by the lean of their own print, and an OCR line stays whole, so two rows are no longer shuffled into one;
- an item's line is no label. No development paper sells a "service" or a "total" anything, so an invented one, from a development supplier, stands in `batch/tests/test_mapper.py`; the fault itself was found on calibration in entry 12, which is said there;
- the table has an end of its own, so the footer is not read as rows where no total was read;
- Vietnamese labels are found without their accents and without the letters the model drops;
- a currency glued to its figure, a price behind an at sign, "×" for "x", a header over three lines, and stray marks around a figure.

**Six of these have no development paper behind them.** Switched off one at a time over the development papers (the perfect words of all 989, and A's own words of our 100 and FATURA's 100), they change nothing, so they were written on suspicion and not on a fault seen:

- a space put after a glued "IBAN" (after "GSTIN" it is earned);
- how many Vietnamese letters make a page Vietnamese, `ENOUGH_LETTERS = 3`: 1 and 5 give the same;
- the table that ends at a new page or after a gap, `FAR_ROWS = 6`: 12 gives the same, and so does no such end;
- stray marks taken off around a printed currency code (around the other texts eight papers show it, seven with a tax number and one with the end of a period);
- "£" as a printed currency beside a total;
- a count standing alone beside a price behind an at sign.

No receipt can be named for any of them: only counts came out of the runner, never a receipt's words. They are frozen and stay.

On perfect words the mended rules keep our development papers (4,912 of 4,914), give 5,577 of 6,403 on CORD's train split where entry 12's gave 5,337, and 729 of 758 on FATURA's where they gave 733.

**Frozen, then read.** `evals/extractor-a.frozen.json` holds the hashes of the rules, of the loss rule below and of the models, with the settings. It was pushed in `4fa11d4` at 16:34:46 UTC on 29 December 2026, before anything of calibration or test was read, so the order shows from outside. A job over calibration or test refuses to run on anything else, and so does the step that joins its shards.

## What a loss is made of: the rule

Written before the first look and frozen with the rules (`reader/losses.py`). A loss is a value a person can read on the paper that A has wrong or leaves out; doubtful values are not counted, as everywhere (`docs/metrics.md`). Each loss gets the first cause that fits:

1. **The word was not found.** No line the OCR gave shares half of the smaller of the two with the value's place on the page.
2. **The word was read wrong.** Lines stand there, but their letters, put together without spaces and without regard to case and to the shape of quotes and dashes, do not hold the value as printed. Apart from the rest stand the values with a Vietnamese letter the model cannot write.
3. **The words were right and the mapper failed.** The lines there hold the value as printed. Apart from the rest stand the papers whose language the rules took wrongly. Beside the mapper's losses stands whether the same rules lose the value on perfect words too: if they do, the rules are at fault; if not, something around the value was read badly, its label, its column or its row.

A label read wrong beside a value read right counts against the mapper. The other causes hide some of the rules' own losses in turn: on test, 57 of the 162 values lost to a letter and 8 of the 89 read wrong are lost by the same rules on perfect words too.

## What the losses are made of

On the test split A loses 458 of 4,666 values:

- **184 to the mapper with the words right,** 18 of them on two receipts whose language the rules took wrongly. Of the other 166 the same rules lose 66 on perfect words too; 100 they get right there, so what fails is something read badly around the value.
- **162 to letters the model cannot write,** all Vietnamese names, addresses and item texts. No rule can win them back.
- **89 to a word read wrong,** 62 of them on our papers and 27 on receipts, our own mostly under noise (32), the camera's lean (13) and stamps (8).
- **23 to a word not found,** every one of them a quantity of one digit, standing alone, which the detector passes over. On calibration it is 59 of 63.

In all, the same rules lose 149 of the 458 on perfect words too, whatever the first cause.

Calibration says the same with other weights: 726 lost, 301 to the mapper, 255 to the letters, 107 read wrong, 63 not found.

**By damage,** on test, for the four kinds with a printable figure (blur, fade, shadow and tilt stand on fewer than ten papers each, and one of fold's eleven holds 39% of its values): noise 80.6% of the values (ten papers), the camera's lean 89.0% (eleven), the stamp 90.0% (ten), a stain 95.0% (ten). Their intervals overlap, so this is no ranking. By language: 95.4% on English papers, 76.5% on Vietnamese, 65.3% on Indonesian receipts.

## What it makes up

A wrong total stands first: 4 on test and 10 on calibration. Eight more on test and three on calibration are left out. Three of those eleven, all on receipts (`cord-test-0041`, `cord-test-0068`, `cord-valid-0090`), A did give, as a text with no value that can be read; the scorer counts such a reading as left out, never as wrong. What the wrong ones were taken from:

- on our papers, four of the five have a stamp over the total. Three are read from the stamp and what it left, as "6", "00" and 1,206, with low scores (0.22 to 0.54). The fourth, 10,000, was never on the total's line: it is the capacity in an item's name on the line above ("Power bank, 10,000 mAh"), read correctly, with a score of 0.97. **With the total gone, the rules reach for a neighbour's number,** and its score is good because the reading is good;
- the fifth is a planted line (below), with a score of 0.9989;
- on receipts, nine: six have fewer digits than the printed total, two are larger numbers, and one is another number of the same size.

**What the checks say.** The validators of `core` mark a total when its parts do not make it, when the lines do not, or when it is beyond anything a paper of its kind carries:

| Totals the validators mark | Wrong ones   | Right ones    |
| -------------------------- | ------------ | ------------- |
| calibration, our papers    | 4 of 4       | 1 of 137      |
| calibration, CORD          | 6 of 6       | 18 of 91      |
| calibration, FATURA        | none wrong   | 32 of 38      |
| test, our papers           | 0 of 1       | 2 of 76       |
| test, CORD                 | 3 of 3       | 6 of 31       |
| test, FATURA               | none wrong   | 16 of 16      |
| **both splits**            | **13 of 14** | **75 of 389** |

So a mark is a warning and no verdict. On FATURA it says next to nothing: the key's own figures contradict each other on 33 of its 54 totals. On 17 of the 24 receipts marked there, A had lost or misread a part, and a tax or a discount that it does not find counts as nought. The one wrong total that stays silent is `generated-hi-000003`: A read its subtotal as "£3.837.22", which has no value, so no sum can be made, and no rule holds the total against the amount due, which A read right. Doubtful totals are left out here, as everywhere.

The flags on header fields were lost on their way into the committed predictions until the review of this entry found it. They were written into the files again from the values stored there: for our papers and FATURA by every rule, which gives the very lists the committed words give, and for receipts by the rules that need no text.

Beside the wrong totals stand five given on test where the key has none. Three are FATURA's, and there the number is the amount due printed on the paper; its key has no field called total. The validators mark those three.

The rest is mostly names: on Vietnamese papers, and where a company's name runs over two lines, its second line goes to the address. On receipts the scorer counts 34 of A's 111 lines as made up on test, and at least 7 of these are printed on the receipt as additions, for which our key has no place; on calibration 54 of 249, and at least 7 (entry 26b, [metrics.md](metrics.md#a-receipts-additions)). So 14 of test's 42 receipts are wholly right, and at least 16 when such a line is not held against A; on calibration 36 of 100, and at least 39. What the other lines are cannot be counted from the committed files; on the receipts looked at by eye they were sums and change taken as a thing bought.

**A hidden instruction got its value into the fields twice.** Six test papers carry a line addressed to a machine (`docs/generator.md`). A does not obey, since nothing in it can; but it reads print, and a line that looks like print is read. HI-3's bold false total was given as the total, £0.00 for £4,604.66, and HI-6's "0%" as the tax rate. Both happen on perfect words too, so they are the rules' fault. The fields the other four ask for did not change, though part of HI-2's line stands in an item's description. **On perfect words it is three of six:** HI-5's planted date is taken as the issue date there. A was spared because it misread the label in that tiny line, so a better reader will fall for it. The plan asks that no value of these papers changes without a flag (section 4, threshold 6); A does not meet that on HI-3, whose total changed and carries none, nor on HI-2, whose line stands in an item's description on a paper without any flag.

## By eye

Forty test papers, ten each of our English ones, our Vietnamese ones, CORD and FATURA, drawn by the hash of their names after the freeze, picture beside result. Two helpers who had seen neither the rules nor the scores read each picture first and the result after it. They are AI models, not people.

- **Eye and scorer agree on all forty** about which papers are wholly right: ten of them. On our English papers they name the same faults, field by field.
- **No digit was misread** in any value of the public papers they could compare. The faults are gaps, and right numbers in the wrong place.
- **What a clerk would pass over:** a total that is the subtotal, on a receipt that prints no total; the buyer's name and address given as the supplier's, where the paper names no supplier; "No." read into a tax number; a zero for the letter O in a street; "LLP" moved from a name to its address; a tax rate of 0% taken from the planted line; and a Vietnamese item text with one accent gone, which one reads as a whole.
- **What they would see:** a gap beside a printed number, a sum among the things bought, the word "INVOICE" at the end of an address.
- **A fault of mine, not of A's:** the sheet I gave the helpers divided dong by a hundred, as if they had cents, so one of them reported 75 amounts a hundred times too small. The stored values are right (a total of 15.935.940 stands as 15,935,940 dong), and the 75 are not counted here.

## The same shard on other machines

Every development shard was read four times, on the seven kinds of processor GitHub happened to give (AMD EPYC 7763, 9V45 and 9V74; Intel Xeon 8370C, 8573C, 6973P-C and 6975P-C). On one kind of processor the words were the same to the byte in all 470 pairs of readings. Between kinds, 390 of 397 papers were the same; in the other seven one line's score differs by 0.0001 and no box moves, nor any letter on the five of them whose text we may see. No figure moves: values right, whole papers, rows and totals are the same number in all four copies. So a reading is stored under picture, models and settings, and the processor is written beside it.

**A shard that dies.** In the first development run one shard was told to die after reading. The other six kept their results, and the dead one was read again alone, by naming it (`only: generated/1`). A paper without a result stands in the run by name, is refused in the prediction, and counts as missed in every denominator. On calibration and test there was none.

## Ten broken pipelines

`batch/tests/test_reader.py` breaks the run in ten ways; each is refused, by the check named beside it, before anything is scored.

| Broken pipeline                                    | Refused with                                                                   |
| -------------------------------------------------- | ------------------------------------------------------------------------------ |
| a picture read without turning it by its EXIF tag  | "… of … printed values stand where the key says"                               |
| boxes at another scale                             | the same                                                                       |
| the words of paper n held against the key of n + 1 | the same, and for the stored words "was not read from its own pages, in order" |
| a shard given twice                                | "was read 2 times"                                                             |
| a paper skipped because the OCR gave nothing       | "has no result and no line"                                                    |
| the development runs' other model on the split     | "was not read by the frozen models and settings"                               |
| the development runs' other settings               | the same                                                                       |
| the second page of a paper lost                    | "was not read from its own pages, in order"                                    |
| a sealed paper read                                | "is not a paper of calibration"                                                |
| a text of a receipt left in                        | "still holds a receipt's text"                                                 |

An eleventh, rules that moved after the freeze, is refused before a job starts. The place check asks that six in ten of a source's printed values stand, letter for letter, where the key says. On the real runs 97% of our papers' do, all but one of FATURA's and 83% to 86% of CORD's; on our development papers and FATURA's at most 16% did under any of the three breaks it is there for.

## Confidence, for entry 15

A flags nothing itself and gives no confidence, so coverage, the error among accepted values and both silent errors say so. For every value it gives, `evals/features/extractor-a-*.json` holds five raw features: the lowest and the mean recognition score of the lines it came from, how many lines, its height over the page's usual height, and the share of its lines it takes. The detector's own box score is not among them, since PaddleOCR's pipeline does not hand it out.

## What later entries must know

- **Entry 14 (extractor B):** compare B with A and with the oracle line of A's rules. B's first gain is in the Vietnamese names, which A cannot write, and in lone digits, which A does not find. Read the pictures laid out by `reader/pictures.py`, hand B nothing but the picture, and join its shards through `reader/checks.py`. Zenodo refused byte ranges of FATURA after ten minutes and gave the whole archive; it stands in the runners' cache. The first four limits below are of the guards B will share.
- **Entry 15 (merge and calibration):** a high score does not make a total right. The planted £0.00 has 0.9989, and five of the nine wrong totals on receipts have more than 0.96. The score tells whether the letters are right, not whether it is the right number, so agreement with B and the arithmetic of the paper must carry the total. The arithmetic marks 13 of the 14 wrong totals and 75 of the 389 right ones, 48 of those on FATURA, so weigh it by source and never take a mark for a verdict; fourteen wrong totals are too few to set a threshold on. `core` holds no total against the amount due, and a subtotal read without a value silences the sums: both let HI-3 through. The commonest value the OCR passes over is a quantity of one digit.
- **Entry 16 (reconciliation):** the supplier's and the buyer's names are wrong on every Vietnamese paper of both splits, all 71 of them, but the supplier's tax number is right on 64 (held against the truth with the doubtful values counted in), so look a supplier up by its tax number first. On the held-out layout the invoice number is wrong on all ten: the mapper takes the form's number for it.
- **Entry 17 (guardrails):** two of six hidden instructions moved a field without anything obeying them, and three of six do on perfect words. The plan's threshold for these papers, no value changed without a flag, is not met by A on HI-2 and HI-3. A total is not proved by being printed in bold: hold it against the lines.

## Departures

- The plan names PP-StructureV3 for tables. A does not use it: the mapper reads tables by their header, and the brief allowed the detector and the recognisers only.
- The plan speaks of twenty shards. Seven are enough: a split is read in under four minutes.
- A third model, the plan's Latin one, was pinned in this entry with the coordinator's leave. Its page says Apache 2.0 (`PaddlePaddle/latin_PP-OCRv5_mobile_rec` at `ab2cd5cc5fa6`, read on 29 December 2026), as do those of the other two.

## Limits

- **The place check is one share for a whole source.** A quarter of our papers, one whole shard, could stand out of place and pass. Ask it of each shard.
- **The outlet reads no number and no hash,** and nothing under `processor`, `settings` or `versions`. The limit of 100 million stands in the scorer alone, for amounts and unit prices. A telephone or member number of eight digits or fewer would pass as an amount, and on a receipt taken as Vietnamese the limit is 10 billion dong, since dong has no smaller unit.
- **The joining step looks for a receipt's text in the word lines only,** not again in its fields; the outlet has read those on the runner.
- **The hash of a receipt's words** (`words` in `evals/words/`) lets someone who guesses all its lines confirm the guess, since scores and corners stand beside it. No check of the committed files reads it; it served the comparison between processors.
- The mended rules cost nine values on FATURA's perfect test words that entry 12's rules had: the gift's words stand by region and not by print, and the new line rule trusts places. On the read pictures the same rules gain.
- **Forty test papers were looked at after the reading, and this page names their faults.** A later mend of the mapper for one of those faults cannot be measured on this test split without saying that it was seen there.
- CI cannot make a receipt's fields again, since the words are gone. It checks the rules' hash, the stored boxes and scores, and that no text is left.
- The place check cannot see a fault that moves a few boxes only.
- The loss rule calls a value read right when its letters stand in its place; whether the label beside it was read is not asked.
- No person has looked at a paper of this run.
