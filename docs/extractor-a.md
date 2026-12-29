# Extractor A reads the papers

Plan entry 13. Until this entry no reader had seen a page: the oracle line of `docs/compare.md` got the words as a gift. Here PP-OCRv5 reads the pictures on GitHub's runners, and the rule mapper turns what it gives into fields. The figure that comes out is the first the project can be judged by, so this page says first whether it is the figure of a reader that saw each picture for the first time, and then what it loses.

RESULTS

## Two steps that cannot mix

1. **Pictures into words** (`batch/src/fair_copy_batch/reader/ocr.py`), on a runner. The step is given a folder of pictures and nothing else: each is named by its SHA-256, so neither the paper's name, its source, its split nor its key is in the reader's sight. It turns the picture upright by its EXIF tag, shrinks it to 1,600 pixels on the longer side, and writes each line it finds as text, score and four corners, under a name made of the picture's hash, the models' hashes and the settings. A picture already read under that name is not read again.
2. **Words into fields** (`batch/src/fair_copy_batch/mapper/`), which needs no picture and no model. For our own papers and FATURA the words stand in `evals/words/`, and CI makes the fields again from them on every run (`batch/tests/test_reader.py`).

**A receipt of CORD is another matter.** Its text may not be committed, logged or left in an artefact (`AGENTS.md`, rule 6). On the runner it lives in one folder, `$RUNNER_TEMP/private`, with the pictures, the labels and every tool's log. The mapper and the scorer run there too. What leaves is checked name by name and word by word (`reader/outlet.py`): boxes, scores, times, hashes, the word `withheld`, the values of amounts, quantities, unit prices, rates and dates, and for each value its verdict and its cause. An amount of 100 million rupiah or more is withheld as well, since such a number is a card or a telephone read as money. The folder and the labels are deleted at the end of the job, whether it succeeded or not, and the job says so; the machine itself is thrown away after it. So CI cannot make a receipt's fields again from words. It can check that they were made by the frozen rules, and the workflow makes them again in two minutes.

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

**The rules, mended** where a development paper showed the fault:

- the lines of a photographed or leaning page are levelled by the lean of their own print, and an OCR line stays whole, so two rows are no longer shuffled into one;
- an item's line is no label. No development paper sells a "service" or a "total" anything, so an invented one, from a development supplier, stands in `batch/tests/test_mapper.py`; the fault itself was found on calibration in entry 12, which is said there;
- the table has an end of its own, so the footer is not read as rows where no total was read;
- Vietnamese labels are found without their accents and without the letters the model drops;
- a currency glued to its figure, a price behind an at sign, "×" for "x", a header over three lines, and stray marks around a figure.

On perfect words the mended rules keep our development papers (4,912 of 4,914), give 5,577 of 6,403 on CORD's train split where entry 12's gave 5,337, and 729 of 758 on FATURA's where they gave 733.

**Frozen, then read.** `evals/extractor-a.frozen.json` holds the hashes of the rules, of the loss rule below and of the models, with the settings. It was pushed in `4fa11d4` at 16:34:46 UTC on 29 December 2026, before anything of calibration or test was read, so the order shows from outside. A job over calibration or test refuses to run on anything else, and so does the step that joins its shards.

## What a loss is made of: the rule

Written before the first look and frozen with the rules (`reader/losses.py`). A loss is a value a person can read on the paper that A has wrong or leaves out; doubtful values are not counted, as everywhere (`docs/metrics.md`). Each loss gets the first cause that fits:

1. **The word was not found.** No line the OCR gave shares half of the smaller of the two with the value's place on the page.
2. **The word was read wrong.** Lines stand there, but their letters, put together without spaces and without regard to case and to the shape of quotes and dashes, do not hold the value as printed. Apart from the rest stand the values with a Vietnamese letter the model cannot write.
3. **The words were right and the mapper failed.** The lines there hold the value as printed. Apart from the rest stand the papers whose language the rules took wrongly. Beside the mapper's losses stands whether the same rules lose the value on perfect words too: if they do, the rules are at fault; if not, something around the value was read badly, its label, its column or its row.

A label read wrong beside a value read right counts against the mapper, so the mapper's share is the most the rules can be blamed for, and the split by perfect words says how much of it is really theirs.
