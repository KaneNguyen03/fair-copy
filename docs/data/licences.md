# Public data: sources, licences, what is shown

Plan entry 8 brings in two outside sources as documents of the schema (`docs/schema.md`). Both are under the Creative Commons Attribution 4.0 International licence. Neither is committed: the fetchers write under `data/fetched/`, the importers under `data/imported/`, and git ignores both. What was taken, from which revision and with which hash stands in `docs/data/manifest.json`, which holds addresses, sizes and hashes and no content.

## CORD v2: photographs of real receipts

- **What it is.** 1,000 receipts photographed in Indonesia (800 train, 100 dev, 100 test), with labels for menu lines, sub-totals and totals. The authors removed the shops' information, the payment details and the class `etc` from the labels before publishing: they "have been removed from the target class to be published", "due to Indonesian legal issues" ([repository](https://github.com/clovaai/cord)). The photographs still show them.
- **Where it comes from.** The dataset card `naver-clova-ix/cord-v2` at revision `7f0115a4b758a71d6473b8d085751692da2fef98` ([Hugging Face](https://huggingface.co/datasets/naver-clova-ix/cord-v2)). The paper is Seunghyun Park, Seung Shin, Bado Lee, Junyeop Lee, Jaeheung Surh, Minjoon Seo and Hwalsuk Lee, "CORD: A Consolidated Receipt Dataset for Post-OCR Parsing", Document Intelligence Workshop at Neural Information Processing Systems, 2019, as the repository cites it; the repository lists what each class means.
- **Licence.** CC BY 4.0, as both the repository and the card say ([licence](https://creativecommons.org/licenses/by/4.0/)).
- **What is taken.** Only the `ground_truth` column of the six Parquet files: a footer and one column chunk from each, read by range requests (about 1.5 MB of 2.3 GB). No image is fetched. Of each label the fetcher keeps `gt_parse`, `meta` and `valid_line`, and drops the rest.
- **What was changed.** Each label became a draft of the schema, and `core`'s own filling read its values. The texts stand as labelled; the boxes are the labelled words' quads over the image's size. The mapping, the refusals and the counts are in `docs/qa/entry-08-public-data.md`.
- **Attribution line the site shows:** "CORD v2 by Seunghyun Park et al. (NAVER Clova AI), CC BY 4.0, https://github.com/clovaai/cord. Labels converted to Fair Copy's schema; possibly seen in training by the models scored."
- **What is shown.** Nothing of a CORD receipt, image or text, before Kane has signed it off (below). After that, only the signed-off receipts, each with the attribution line and the words "possibly seen in training" (plan, section 4). Figures computed over CORD, counts and accuracies, contain nothing of a receipt and can be shown.
- **What is committed.** The manifest; `tools/cord_lines.json`, salted hashes of the labels' longer lines, which the gate uses; counts. Never: an image, a label's text, a word of OCR, a document under `data/imported/cord/`.
- **Privacy.** CC BY does not license privacy rights ([deed](https://creativecommons.org/licenses/by/4.0/)). CORD shows real shops' goods and real purchases, so it is handled as real-document material under `AGENTS.md` rule 6.

## FATURA: made-up invoices on layouts copied from real ones

- **What it is.** 10,000 invoice images on 50 templates, 200 each. The text is random and the logos are generated, on layouts copied from real invoices ([paper](https://arxiv.org/html/2311.11856v1), section 3.1).
- **Where it comes from.** Zenodo record 10371464, `FATURA2.zip`, 690,717,658 bytes, MD5 `4c9404462f22c5241eb1a290a02eb2a2` ([Zenodo](https://zenodo.org/records/10371464), DOI 10.5281/zenodo.10371464). The paper is Limam, Dhiaf and Kessentini, "FATURA: A Multi-Layout Invoice Image Dataset for Document Analysis and Understanding", arXiv 2311.11856.
- **Licence.** CC BY 4.0, as the record says.
- **What is taken.** The archive's central directory and the 10,000 files of `Annotations/Original_Format/`, by range requests (about 17 MB of 691 MB). No image is fetched yet. Each file is checked against the directory's size and CRC-32.
- **What was changed.** Each annotation became a draft of the schema. A parser strips the caption of each region: after the last colon when a figure follows, otherwise the caption the template's 200 instances share; an invoice or order number also loses the caption words before it in each instance ("Invoice number", "INVOICE ID", "INVOICE #"), and keeps letters of its own. Core's own filling then read each field. The templates were split once from a seed (`docs/data/fatura-templates.json`): 10 for test, 10 for calibration, 30 for dev, and none crosses. Two of the calibration templates, 25 and 29, print two taxes and are refused, so calibration holds 8 templates and 1,600 documents; the split was drawn before the refusals were known and is kept as drawn, so that no template is moved after its documents were seen.
- **Attribution line the site shows:** "FATURA by Mahmoud Limam, Marwa Dhiaf and Yousri Kessentini (Digital Research Center of Sfax), CC BY 4.0, https://doi.org/10.5281/zenodo.10371464. Synthetic invoices on layouts copied from real ones; annotations converted to Fair Copy's schema."
- **What is shown.** FATURA images may be shown with the attribution line, once `tools/allowed_media.json` lists each file with its hash, the source `FATURA` and the licence `CC-BY-4.0`.
- **What is committed.** The manifest, the template split, counts, and images only as `allowed_media.json` lists them.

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
