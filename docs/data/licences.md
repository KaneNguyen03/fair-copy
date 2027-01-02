# Public data: sources, licences, what is shown

Plan entry 8 brings in two outside sources as documents of the schema (`docs/schema.md`); plan entry 9 tried a third, the FCC's political files, and could not have it (below). Both are under the Creative Commons Attribution 4.0 International licence ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

**Something of both stands in this repository,** under that licence and with the attribution line of each:

- **CORD v2** by Seunghyun Park et al. (NAVER Clova AI), <https://github.com/clovaai/cord>: amounts, quantities, rates and dates: the amounts and quantities of the labels of 142 receipts, what the readers gave for these, and the sums of 20 more from the spike. No picture of a receipt, and no text of one.
- **FATURA** by Mahmoud Limam, Marwa Dhiaf and Yousri Kessentini (Digital Research Center of Sfax), <https://doi.org/10.5281/zenodo.10371464>: 10 whole pages, 10 small copies and cuts of them and 10 pictures of our site that show some of them, the labels of 75 invoices, and what the readers read on these.

Each section below names the places under "What is committed". The files of labels that were fetched are not committed: the fetchers write under `data/fetched/`, the importers under `data/imported/`, and git ignores both. FATURA's 10 pages were fetched too, and these stand here byte for byte. What was taken, from which revision and with which hash stands in `docs/data/manifest.json`, which holds addresses, sizes and hashes and no content.

## CORD v2: photographs of real receipts

- **What it is.** 1,000 receipts photographed in Indonesia (800 train, 100 dev, 100 test), with labels for menu lines, sub-totals and totals. The authors removed the shops' information, the payment details and the class `etc` from the labels before publishing: they "have been removed from the target class to be published", "due to Indonesian legal issues" ([repository](https://github.com/clovaai/cord)). The photographs still show them.
- **Where it comes from.** The dataset card `naver-clova-ix/cord-v2` at revision `7f0115a4b758a71d6473b8d085751692da2fef98` ([Hugging Face](https://huggingface.co/datasets/naver-clova-ix/cord-v2)). The paper is Seunghyun Park, Seung Shin, Bado Lee, Junyeop Lee, Jaeheung Surh, Minjoon Seo and Hwalsuk Lee, "CORD: A Consolidated Receipt Dataset for Post-OCR Parsing", Document Intelligence Workshop at Neural Information Processing Systems, 2019, as the repository cites it; the repository lists what each class means.
- **Licence.** CC BY 4.0, as both the repository and the card say ([licence](https://creativecommons.org/licenses/by/4.0/)).
- **What is taken.** Only the `ground_truth` column of the six Parquet files: a footer and one column chunk from each, read by range requests (about 1.5 MB of 2.3 GB). The fetcher fetches no image. Of each label it keeps `gt_parse`, `meta` and `valid_line`, and drops the rest. Once, on 29 December 2026, the review of entry 11 asked whether CORD prints a unit price it leaves unlabelled: 20 images of the train split, our dev split, were read by range request into a folder outside the repository, looked at there and deleted (`docs/metrics.md`); nothing of them was committed or shown.
- **The pictures, for extractor A.** On GitHub's runners the jobs of entry 13 fetch whole Parquet files by their hashes (`batch/models/data.json`), read the receipts and delete them with the job. Ten test receipts were fetched once to a folder git ignores, for the look by eye.
- **What was changed.** Each label became a draft of the schema, and `core`'s own filling read its values. The texts stand as labelled; the boxes are the labelled words' quads over the image's size. The mapping, the refusals and the counts are in `docs/qa/entry-08-public-data.md`.
- **Attribution line the site shows:** "CORD v2 by Seunghyun Park et al. (NAVER Clova AI), CC BY 4.0, https://github.com/clovaai/cord. Labels converted to Fair Copy's schema; possibly seen in training by the models scored."
- **What is shown.** Nothing of a CORD receipt, image or text, before Kane has signed it off (below). After that, only the signed-off receipts, each with the attribution line and the words "possibly seen in training" (plan, section 4). Figures computed over CORD, counts and accuracies, contain nothing of a receipt and can be shown.
- **What is committed.** Amounts, quantities, unit prices, rates and dates, and never a text: where a label or a reader has one, `withheld` stands in its place. Some tests name a receipt by its identifier, with invented amounts or with none.
  - `evals/keys/`: those of the labels of 142 receipts, 100 of calibration and 42 of test.
  - `evals/additions/`: those of what these receipts print under an item.
  - `evals/predictions/`: those that our readers, our lines of comparison and three public models gave for the same receipts. The dates are all here: what B read on 18 of them as a date, a due date or a period.
  - `evals/results/`: counts, and in the tables `confidence-*` the single amounts that passed and count as wrong.
  - `docs/qa/spike-1/results/`: the totals, subtotals, taxes and services of 40 receipts, as labelled and as read; 20 of them are among the 142.
  - `docs/`: a few single amounts in the pages that speak of a fault.

  Without an amount: `evals/words/` and `evals/answers/` (where each word stood and how sure the reader was), `evals/features/` and `evals/losses/` (how sure, and why a value was lost), `docs/golden/` and `docs/data/manifest.json` (identifiers, sizes and hashes), and `tools/cord_lines.json` (salted hashes of the labels' longer lines, for the gate that lets no such line in).

  Never: an image, a label's text, a word of OCR, a document under `data/imported/cord/`.

- **Privacy.** CC BY does not license privacy rights ([deed](https://creativecommons.org/licenses/by/4.0/)). CORD shows real shops' goods and real purchases, so it is handled as real-document material under `AGENTS.md` rule 6.

## FATURA: made-up invoices on layouts copied from real ones

- **What it is.** 10,000 invoice images on 50 templates, 200 each. The text is random and the logos are generated, on layouts copied from real invoices ([paper](https://arxiv.org/html/2311.11856v1), section 3.1).
- **Where it comes from.** Zenodo record 10371464, `FATURA2.zip`, 690,717,658 bytes, MD5 `4c9404462f22c5241eb1a290a02eb2a2` ([Zenodo](https://zenodo.org/records/10371464), DOI 10.5281/zenodo.10371464). The paper is Limam, Dhiaf and Kessentini, "FATURA: A Multi-Layout Invoice Image Dataset for Document Analysis and Understanding", arXiv 2311.11856.
- **Licence.** CC BY 4.0, as the record says.
- **What is taken.** The archive's central directory and the 10,000 files of `Annotations/Original_Format/`, by range requests (about 17 MB of 691 MB). For extractor A the jobs of entry 13 fetch the whole archive, checked by its MD5, and read 175 of its pictures. Each file is checked against the directory's size and CRC-32.
- **What was changed.** Each annotation became a draft of the schema. A parser strips the caption of each region: after the last colon when a figure follows, otherwise the caption the template's 200 instances share; an invoice or order number also loses the caption words before it in each instance ("Invoice number", "INVOICE ID", "INVOICE #"), and keeps letters of its own. Core's own filling then read each field. The templates were split once from a seed (`docs/data/fatura-templates.json`): 10 for test, 10 for calibration, 30 for dev, and none crosses. Two of the calibration templates, 25 and 29, print two taxes and are refused, so calibration holds 8 templates and 1,600 documents; the split was drawn before the refusals were known and is kept as drawn, so that no template is moved after its documents were seen.
- **Attribution line the site shows:** "FATURA by Mahmoud Limam, Marwa Dhiaf and Yousri Kessentini (Digital Research Center of Sfax), CC BY 4.0, https://doi.org/10.5281/zenodo.10371464. Synthetic invoices on layouts copied from real ones; annotations converted to Fair Copy's schema; the small pictures are scaled down or cut out." `node tools/desk.ts draw` takes the line from here into the site's data.
- **What is shown.** FATURA images may be shown with the attribution line, once `tools/allowed_media.json` lists each file with its hash, the source `FATURA` and the licence `CC-BY-4.0`. Entry 18 shows four, all of calibration: `Template7_Instance8`, `Template13_Instance79`, `Template14_Instance184` and `Template42_Instance185`. Each was fetched alone on 1 January 2027, by range requests (about 130 kB of the archive besides its directory), and is pinned under `pictures` in the manifest by its place in the archive, its size and its SHA-256. The pages stand in `site/public/papers/` byte for byte; beside each is a small copy, scaled down. Entry 20 shows six more, of calibration too, all of `Template48`: `Instance53`, `Instance67`, `Instance88`, `Instance153`, `Instance190` and `Instance196`. They were fetched and pinned in the same way and stand in `site/public/gallery/` byte for byte, each with a picture cut out around the place the page speaks of. That makes ten.
- **What is committed.** Texts may stand here, and images only as `tools/allowed_media.json` lists them. Tests and tools name a few of its papers by their identifier.
  - `site/public/papers/` and `site/public/gallery/`: 10 whole pages byte for byte, and of each a small copy or a cut; `docs/screens/`: 10 pictures of our site that show some of them.
  - `evals/keys/`: the labels of 75 invoices, 50 of calibration and 25 of test.
  - `evals/words/`, `evals/answers/`, `evals/predictions/`, `evals/features/`, `evals/losses/`, `evals/invented/` and `evals/results/`: the words that extractor A read on these, what each reader made of them, how sure it was, and the counts.
  - `site/src/desk/` and `site/src/gallery/`: the readings and places of the ten that the site shows.
  - `docs/golden/` and `docs/data/`: identifiers, sizes and hashes, and the split of the templates.
  - `docs/qa/spike-1/results/`: what both readers gave for five pages.
  - `docs/`: single values in the pages that speak of a fault.

## FCC political-advertising files: tried on 28 December 2026, not taken

Plan entry 9 was to score 40 real US television-advertising invoices from the FCC's public files, the only multi-page scans of real invoices in the plan, with an exit of its own if 40 could not be had. None of 40 could be had through the one door that allows it, so the slice has left the plan (plan, entry 9). This section keeps what was tried, when and what each door answered, so that nobody tries it again without a new reason.

- **The labels.** The CC0 labels are Alex Byrnes's archive of the 2014 midterm files ([repository](https://github.com/alexbyrnes/FCC-Political-Ads), `CC0-1.0`, "please cite Alex Byrnes and, if possible, link to the data"). `invoice.tsv` (11,821,739 bytes, SHA-256 `a5513df604e2cb13106ca65a15c85d0435b19fa600f7ed5985b0f7cc600fd34a`) holds 24,683 invoices with the station, advertiser, order number and flight dates, and no address of the document: the `url` column is in the `polfile` table of the database dumps, and points at `stations.fcc.gov`. Project Deepform ([repository](https://github.com/project-deepform/deepform), MIT, "Copyright (c) 2020 project-deepform") re-uses Byrnes's orders as its 2014 manifest and adds its own 1,000 hand-labelled documents of 2020 (`fcc-data-2020-labeled-manifest.csv`, 242,637 bytes, SHA-256 `2d0b6df6557f3c7ea77d87fc9a3fba526b6e810bf540dd59cd10a39cdc4a432c`), each with the FCC's file id; its full 2020 manifest (13,081,862 bytes, SHA-256 `a7df07cd34b10914b20309c1b6b09e006a4be3ec942997e7aad8aed2a0aa4e6e`) adds each file's station and entity id. The MIT licence of the repository covers the 2020 labels, so they could be looked at too.
- **`stations.fcc.gov`**, the host of 2014: it no longer resolves (looked up on 28 December 2026; nothing was requested).
- **`publicfiles.fcc.gov`**, the FCC's own API and the one door: free "for use by anyone subject to your acceptance of the API usage terms and conditions", and "If you use our APIs, please indicate the source on your page" ([developer page](https://publicfiles.fcc.gov/developer)). Its terms allow what we would do: "You may use any FCC API to develop a service or service to search, display, analyze, retrieve, view and otherwise 'get' information from FCC data", with the notice "This product uses the FCC Data API but is not endorsed or certified by the FCC", and the user warrants that the use "will not infringe or misappropriate the intellectual property rights of any third party" ([terms](https://www.fcc.gov/reports-research/developers/api-terms-service)). Its FAQ speaks of "the relatively short two-year retention period for political files", and lets stations delete documents "past their retention period"; the documents of the old online file were moved to this one on 24 June 2016 ([FAQ](https://publicfiles.fcc.gov/faq)).
- **What the door answered**, in 60 requests between 15:39 and 15:46 UTC on 28 December 2026, at most one a second, under a generic client name:
  - 40 invoices drawn with the seed `fcc-entry-9-2026-12-28` from the 14,784 of Byrnes's invoices that carry station, advertiser, order number and both flight dates (36 stations): 4 stations no longer stand under the label's call sign; a search by order number within the station found nothing for any of the other 36. A search for "Political" at three of the sampled stations found their political files: one keeps the years 2017 to 2026, one 2015 and 2017 to 2026, one 2014 to 2026, so an empty search does not prove a document gone.
  - 10 of Deepform's 2020 documents drawn with the seed `fcc-entry-9-2020-2026-12-28`: 9 answer "Invalid File ID", 1 is still there.
  - That one, asked for through the API's download address, answers `302` to `files.fcc.gov/download/…`. The request stopped there, and since the API's own description names no other way to a file, so did the search.
- **`files.fcc.gov`**, where the one download tried led: its `robots.txt` says `User-Agent: *` and `Disallow: /` (read on 28 December 2026 when the entry was given out; this entry did not ask it again). Nothing was fetched from it. The exit rests on that one redirect and on the API's description, which names no other way to a file; the 36 searches by order number do not prove the documents gone.
- **DocumentCloud**, which holds copies of the 2012 set, refuses AI agents by name and says `ai-train=no, use=reference` (read on the same day, before this entry). Nothing was fetched from it. Deepform names further copies (a Google Drive folder for 2012 and 2014, Overview Docs and its own S3 bucket for 2020); none of these hosts was asked, and the copies carry no stated licence.
- **Two candidates, neither taken**, as decided by the plan's coordinator on 29 December 2026; none was searched for, and nothing waits for Kane.
  - Deepform's 2020 set: 1,000 hand-labelled documents, labels under MIT, but the PDFs carry no licence, and 9 of the 10 drawn answer "Invalid File ID".
  - RealKIE's FCC Invoices: CC BY-NC 4.0, a non-commercial licence, which does not fit an MIT repository.

## NotaBench: three public models' readings of CORD's dev split

- **What it is.** A benchmark of receipt readers on CORD's validation split, with each model's predictions as JSON lines ([repository](https://github.com/putranst/kolektif-notabench)).
- **Where it comes from.** Commit `8b78f8540058373fdb8b17f9e3a809f526519381`, the files `predictions/<model>/validation.jsonl` of three free models; their SHA-256 stands in each converted prediction's `reader.settings`.
- **Licence.** MIT, by the file `LICENSE` at that commit (SHA-256 `3aef5aec363f4cd448a24c1f97c813ddb390049caedad24afb62fcb1239bf22b`). Its notice, which MIT asks to keep with every copy or substantial portion:

  > Copyright (c) 2026 Kolektif
  >
  > Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
  >
  > The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
  >
  > THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

- **What was changed.** `npm run score -- notabench <file>` kept the values of amounts, quantities and unit prices, wrote every text `withheld` and left the shop and the date out; the predictions stand converted in `evals/predictions/notabench-*.json`, scored in `evals/results/notabench-*.json` (`docs/metrics.md`).
- **What is committed.** The converted predictions, which hold no text of a receipt, their scores, and this notice.

## The models of extractor A

Fetched on the runners by hash (`batch/models/models.json`), never committed and not changed. Each page on Hugging Face says Apache 2.0, read again on 29 December 2026:

- `PaddlePaddle/PP-OCRv5_mobile_det` at `0d63e78e2b680928f6b1747d76a08db6e645efb7`, the detector;
- `PaddlePaddle/latin_PP-OCRv5_mobile_rec` at `ab2cd5cc5fa6309be2e5acdfe66eca2c2c127d57`, the recogniser that reads every paper;
- `PaddlePaddle/PP-OCRv5_mobile_rec` at `682f20538d8c086cb2128e5cfac775e6c4904e85`, the general recogniser, read on development papers only.

## What CC BY 4.0 asks of someone who changes and shares

Section 3(a) of the [legal code](https://creativecommons.org/licenses/by/4.0/legalcode):

- keep the creator's name, a copyright notice, a notice that refers to the licence, a notice that refers to the disclaimer, and a link to the material, as far as is reasonably practicable;
- say that the material was modified, and keep any earlier note of modification;
- say that it is under CC BY 4.0, with the licence's text or a link to it.

Section 3(a)(4) adds that whoever shares adapted material may not add terms that stop others from doing what the licence allows. The attribution lines above do the first three: each names the creators, the licence with its link, the source, and what was changed. Both licences, and the MIT licence of this repository, let the converted documents be scored and their figures published.

## What Kane signs off before anything of CORD is seen on the site

These are the receipts the site would show, drawn with the seed `cord-signoff-2026-12-27` from CORD's train split, which is our dev split, so that nothing of test or calibration is looked at. For each, Kane signs off the image and the label texts the review screen would show (`docs/qa/privacy-signoff.md`, Gate P):

`cord-train-0000`, `cord-train-0006`, `cord-train-0074`, `cord-train-0116`, `cord-train-0137`, `cord-train-0259`, `cord-train-0272`, `cord-train-0357`, `cord-train-0380`, `cord-train-0388`, `cord-train-0753`, `cord-train-0760`.

An agent first pre-screens each for names, card digits, telephone numbers and faces (plan, section 5). Until the sign-off, the site shows CORD only as figures.
