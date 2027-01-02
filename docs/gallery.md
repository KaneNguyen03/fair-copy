# The papers, and how it works

Plan entry 20. Two pages of the site: "Papers" (`#/papers`) shows each paper of calibration on which a value passed that the key calls wrong, and one invoice under every damage; "How it works" (`#/how`) follows one invoice from its picture to the decision. This page says what stands on them, where each figure comes from, when a command stops, and what they do not show. The pictures 18 to 25 in [screens/](screens) show both.

## Papers

**The ten.** On 200 papers of calibration that may be shown, ours and FATURA's, 6,733 values passed that the key can judge, and it calls ten of them wrong. All ten are shown, on ten papers. None was picked.

| Where                      | How many | What happened                                                                                                                                          |
| -------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| our papers, a description  | 2        | both readers misread one character: a speck of noise as a full stop, and `đ` as `d`                                                                    |
| our papers, a quantity     | 2        | both took the 1 that numbers the column for a quantity                                                                                                 |
| FATURA, one of its layouts | 6        | both give the printed amount twice, as the total and as the amount due. The total is right; the key has no amount due, so the second counts as made up |

- **Two names, and one of them in the key.** The page does not say that FATURA's six are misread, since they are not. It says what the key has.
- **The row of numbers is the form's and not the language's.** The Vietnamese VAT invoice numbers its columns in a row under the headings. The row is on all 46 of these invoices in calibration. On 2 both readers give a quantity of 1 that the paper does not print, so it passed; on 8 more one of them does, and it did not. `tools/gallery.ts` counts that and no more: a reader with more 1s among its quantities than the paper prints.
- **Where such a 1 comes from is certain on six of the eight.** A made a line of the row of numbers on `generated-vn1-000029`, `-000064`, `-000066`, `-000089` and `-000093`, with the 2 beside the 1 as its price, and B did so with the first line of `-000105`. On `-000019` and `-000087` B's 1 may be the column's or the number of the line, which is printed as 1 too. The same is open for B on `-000102`, one of the two that passed; A made a line of the row there.
- **The two did not always do the same with that row.** On `generated-vn1-000015` A made a line of its own of it. B made none and gave the 1 as the quantity of the first real line. The merge laid the two beside each other.
- **Beside the ten stands the worse figure,** on the same base: on 100 real receipts 15 of 503 values that passed count as wrong, and at least 10 of these are printed on the receipt as additions ([metrics.md](metrics.md), "A receipt's additions").
- **The rule for passing was set on these same papers,** so more faults are to be expected on new ones. The page says so and sends to the [scorecard](scorecard.md), which has the test.

**What the ten leave out** has a part of its own beneath them:

| On the 200 papers                                           | Values | Why no one is asked, or nothing is said of them                                    |
| ----------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------- |
| printed, given by neither reader                            | 3      | nobody is asked about them                                                         |
| passed on FATURA, where its key has no label                | 453    | nobody can say whether they are right                                              |
| passed on our papers where damage may have hidden the value | 262    | the scorecard leaves such places out; all 262 are what the generator printed there |

The 262 are counted by `acceptedDoubtful` and `acceptedDoubtfulDiffers` of `evals/results/confidence-calibration.json` and a second time by other code in `tools/alone_again.py`. Our keys keep what was printed also where it may not be readable any more, so the comparison means something.

**The invoice under every damage** is `generated-001207`, a development paper: the nine kinds of damage at three levels, each page large by one press. The small pictures of six kinds are cut to the upper 48% of their page, where the print stands. Stain and shadow are shown on the whole page: cut like the others, the light stain and the medium shadow could not be seen at all, and of the heavy stain only an edge. Blur is shown on a detail, the last amounts at about their real size, since at the size of the others its three levels look alike and undamaged. `damage.json` names the part of each. One test compares each small picture with that part of its large page; one holds that of every other kind at least 40% of what the damage changed lies in that part, which says where it is and not whether it can be seen; and one that each level of blur is clearly softer than the one before, at the size it is shown. The heavy fade looks nearly empty when small and keeps its 22: opened large its print can be read, which was looked at and is held by no test. Under four of the 27 stands how many of the 22 values can surely still be read, by the rule of [damage.md](damage.md); the other 23 keep all. The readers have read one of the 27, the medium shadow. `gallery.py` finds that by the hash of the picture and not by its name, and "How it works" follows that page. The truth beside it is the generator's own, in the schema of entry 4, as a person reads it and as the file has it.

**What is not shown:** nothing of CORD's 100 receipts, before Kane has signed them off, and no paper of test.

## How it works

Nine steps: the paper, the check of the file, A, B, both side by side, the checks of the values against each other, the shop's records, the decision, and the truth. Each says what came out of it for this one paper, and links its code and its notes.

- **The paper was drawn by a hash** among those that both frozen readers had read on development runs, before anybody had looked at how it came out. The page says so, and the log tells how it was taken ([qa/entry-20-gallery.md](qa/entry-20-gallery.md)). No model ran for this page.
- **It is an easy one, and the page says what that means:** half of the 150 calibration papers that we drew ourselves leave 8 questions or more, where this one leaves one. FATURA's 50 have 10 in the middle, the 100 receipts 9, all 300 together 9. `tools/gallery.ts` counts ours, and stops when the same count over all 300 papers is not the one in `evals/results/confidence-calibration.json`.
- **B's answer stands there with the names that B was asked for,** `supplier_name` and not `supplierName`, as in the run that the page links. `evals/walk/extractor-b.json` keeps it with the names of our schema, like every other answer of B, and `walk.py` turns them back.
- **The one question is a series.** B gives the invoice number a second time, as the symbol that Vietnamese VAT invoices print beside their number. This invoice has none and A gives none, so the two differ and a person is asked. All 22 values that are printed passed and are right.
- **The decision is made in the visitor's browser,** by the same `core` and the same `clerk.ts` as in the queue. One open question is enough for "needs review". The second stamp is what core decides after the answer that none is printed.
- **The other name.** The invoice comes from "Harrowmere Office Supplies Ltd"; the record with its tax number and its bank account says "Fennhallow Garden Maintenance Ltd". That is the trap "tax ID, other name" of [golden.md](golden.md): a supplier is found by its number, and the right decision is a match. Core reports the other name nowhere, and the page says that a bookkeeper may want to know of it.
- **The check of the file is younger than both readings.** It was built on 31 December 2026 and has let the same picture in since. The page says so, and that not all steps are of one day.

## The data

| File                             | What                                                                                       | Made by                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `site/src/gallery/wrong.json`    | the ten papers, both readings of each, and every count on both pages                       | `node tools/gallery.ts`, from `evals/results/` and the committed readings |
| `site/src/gallery/cuts.json`     | where each cut and its box stand on the page                                               | `python -m fair_copy_batch.desk.gallery`                                  |
| `site/src/gallery/damage.json`   | the 27 pages, how many values can surely be read, which one was read, and the truth        | the same                                                                  |
| `site/public/gallery/`, 77 files | 39 pages (1,343 kB), 10 cuts (54 kB) and 28 small pictures (192 kB)                        | the same; FATURA's six pages are kept byte for byte                       |
| `evals/walk/`                    | the two frozen readings of the one paper with their run, commit and hash, and their drafts | `python -m fair_copy_batch.desk.walk keep <A's shard> <B's shard>`, once  |
| `site/src/walk/walk.json`        | the paper, both readings, A's places, the records and what each step gave                  | `node tools/walk.ts`                                                      |

The Python commands run with `PYTHONPATH=batch/src uv run`. `fair_copy_batch.desk.gallery fetch` asks Zenodo for FATURA's six pages and pins them in the manifest; after that nothing is fetched. Every picture stands in `tools/allowed_media.json` with its hash, its source and its licence, and a page comes in only when its hash is the one that A read.

**`tools/gallery.ts` stops** when a sentence of the page would not hold: when the faults it finds are not as many as the results count, when one paper has two of them, when a reader does not give FATURA's amount as the total too, when a 1 too many passed elsewhere than where both readers gave it or did not pass there, when the questions of the middle paper are not the results', or when the two files on the receipts disagree. `walk.py` stops when a reading is not the one of the frozen record, or its picture is not the one drawn from the seed. Tests make all of it again.

## Held in a browser

`tools/site_run.py` walks both pages at 390 and 1,280 pixels in both schemes, from the navigation and with every fold open, and holds `axe-core` on each state ([screens.md](screens.md#the-run-in-a-browser)). Besides that it measures:

- each of the five cuts has its box on the place the file names, and the box covers nothing of what it shows;
- each of the 28 page pictures stands whole in its frame and is not bent. In the mock-up of entry 3 the tilted ones were cut on the right;
- each box of A stands on its print and inside the part of the page that is shown;
- each of the 38 buttons opens its own page large, and a page opened right after another stays open;
- every picture has its room before it has come, so the page does not jump as they arrive;
- a page opens large and can be moved by the keys on a phone, Escape closes it, and the focus goes back to where it was;
- with text twice as large nothing is wider than its window and no word breaks. Web addresses may, since no line could hold them;
- the boxes stay visible in forced colours.

Every picture has its source and licence in its own caption, on these two pages, in the queue and on each opened paper. A test reads the source of each from `tools/allowed_media.json` and looks for it there.

## Limits

- **The ten are of calibration,** where the rule was chosen. Nothing here says how often it happens on new papers.
- **The key is the judge.** Where it is wrong or silent, so is the page. That is why the six of FATURA are told apart, and the 453.
- **One paper under 27 damages is a show and no measure.** What damage does to the reading stands on the scorecard.
- **The paper of "How it works" is an easy one,** and came out with nothing wrong. Where something went wrong is on the other page.
- Nobody who uses a screen reader has used these pages.
