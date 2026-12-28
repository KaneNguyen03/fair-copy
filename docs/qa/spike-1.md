# Spike 1: the two extractors on the free runner

Plan entry 2 (`docs/plan.md`, section 7). This file was first committed with only the sections up to "Results", before any run of the spike, so the pass lines, the selection rules and the scoring could not be fitted to a result. Results and every later change are added below that heading, each change named with its result before and after.

## The three questions

1. Does extractor A (PaddleOCR) install on GitHub's free x86 runner, and how fast is it on 5 FATURA pages: detection and recognition, then tables?
2. How many minutes a page does extractor B (Qwen3-VL-2B-Instruct on llama.cpp) take on the same 5 pages, whole page against crops? How long do the model's download, load and first token take?
3. On 20 receipts of CORD's official dev split: how many of total, subtotal, tax and service does A with simple rules get right, and how many does B?

## Pass lines and exits, from the plan

| Line    | Pass when                                                                 |
| ------- | ------------------------------------------------------------------------- |
| A speed | A's minutes a page is at most 0.5                                         |
| B speed | B's minutes a page is at most 3 on whole pages, or at most 1.5 with crops |
| Quality | The better of A and B gets the total right on at least 16 of 20           |

| Exit                                                                   | What the plan then does                                                                                                                              |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| A fails to install                                                     | Tesseract (`tesseract-ocr` from Ubuntu noble) becomes A, and this spike measures it in A's place                                                     |
| B is too slow even with crops (above 3 whole and above 1.5 with crops) | B runs only on Kane's GPU after Gate G; without Gate G, launch on A, rules and calibration, and the scorecard says it has no vision model            |
| B gets the total right on fewer than 12 of 20                          | The case study says "OCR + rules + calibration + reconciliation"; B stays only if entry 15 shows its agreement signal improves the calibration curve |
| Both get the total right on fewer than 12 of 20                        | Stop and report to Kane before entry 3                                                                                                               |

The plan says "right on fewer than 12 of 20" without naming the field. This spike reads it as the total, the field of the quality pass line. If the better path gets the total right on 12 to 15 of 20, the quality line fails but no exit applies: the verdict says so and the plan goes on.

## Pinned inputs

| Input     | Pin                                                                                                                                                                                                                                                                                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Runner    | `ubuntu-24.04`, the free standard runner of a public repository (4 CPU, 16 GB RAM); its image version and CPU model are logged per job                                                                                                                                                                                                                                         |
| A         | PaddlePaddle 3.3.1 and PaddleOCR 3.8.0 from PyPI, in a lock of their own; models from Hugging Face by revision and SHA-256                                                                                                                                                                                                                                                     |
| B runtime | llama.cpp release `b13712`, `llama-b13712-bin-ubuntu-x64.tar.gz`, SHA-256 `d3c9ba3865eb52b2eea80f84a3185cf6a2cb4b5a80c8909d43f5eda2368bfeec`                                                                                                                                                                                                                                   |
| B model   | `ggml-org/Qwen3-VL-2B-Instruct-GGUF` at revision `ea6a11058182570be6436b9a2e4ee7f7b49f908d`: `Qwen3-VL-2B-Instruct-Q8_0.gguf`, SHA-256 `b7802e29f71a9e5b5e3f83f613df898a2204342dcea71a231ea501d481813c39`, and `mmproj-Qwen3-VL-2B-Instruct-Q8_0.gguf`, SHA-256 `69066c8f279ec85ff48ab4059f6ebba0d2932ca57667f2bbdac7d9805bca9e7b`                                             |
| FATURA    | Zenodo record 10371464, `FATURA2.zip`, MD5 `4c9404462f22c5241eb1a290a02eb2a2` (the only checksum Zenodo publishes); the SHA-256 of each chosen page is logged and then pinned                                                                                                                                                                                                  |
| CORD v2   | `naver-clova-ix/cord-v2` at revision `7f0115a4b758a71d6473b8d085751692da2fef98`: dev split `data/validation-00000-of-00001-cc3c5779fe22e8ca.parquet`, SHA-256 `0d0f6dac11fdcc549de2746aa9f53136a3bc22a2a1aff2b0b847f7622ad60c15`; train shard `data/train-00000-of-00004-b4aaeceff1d90ecb.parquet`, SHA-256 `da3994eee1bf9bd3c57f0d53a72c3a6812c8696c5ba26245987949ddf73483cc` |

## Same images for both

Every source image is decoded with Pillow, turned upright by its EXIF orientation, converted to RGB and scaled down with Lanczos so that its longer side is at most 1,600 px. It is never scaled up. It is saved once as PNG, and A and B both read that same file. B's crops are cut from that same file.

## Which pages and receipts

Each rule is written here before any of the files is opened.

- **5 FATURA pages.** From `FATURA2.zip`, the white-background JPEG images (not the coloured-background copies). Sort the templates by their number and take the templates in positions 1, 11, 21, 31 and 41; from each, the instance with the lowest number.
- **20 CORD dev receipts.** The 20 rows of the dev split whose image bytes, as stored in the parquet file, have the lowest SHA-256, in ascending hex order. A receipt's id is the first 12 hex digits of that hash.
- **20 CORD train receipts**, for writing A's rules and B's prompt: the same rule applied to the train shard above.

## The two extractors

**A, speed on FATURA.** Two steps, each timed per page:

1. OCR: PaddleOCR's OCR pipeline with `PP-OCRv5_mobile_det` and `PP-OCRv5_mobile_rec`, no document orientation, no unwarping, no text-line orientation.
2. Tables: PP-StructureV3 with the same two OCR models, layout detection `PP-DocLayout_plus-L`, table recognition on and its default table models; formula, seal, chart and region detection off.

PP-StructureV3 runs its own OCR inside, so **A's minutes a page is the PP-StructureV3 time**, which already holds detection and recognition. The OCR step alone is reported as its own row. Both run on the CPU with 4 threads and MKL-DNN on.

**A, quality on CORD.** The OCR step, then rules that find each field's keyword line and take the amount on it. The rules are Python in `batch/src/fair_copy_batch/spike/`, written from domain knowledge first (version 1), then revised once on the 20 train receipts (version 2), then frozen.

**B.** `llama-server` with the two model files, 4 threads, one slot, a context of 8,192 tokens, the chat template from the GGUF file. Greedy decoding (temperature 0), output held to a JSON schema, `n_probs` for token probabilities.

- On FATURA, whole page: one request a page that asks for the invoice's header fields and totals.
- On FATURA, crops: PP-StructureV3's layout regions. Each table region is a crop of its own; the other regions are grouped by the third of the page (top, middle, bottom) their centre falls in, and each group's bounding box is one crop. Each crop gets the same request as a whole page. A page's crop time is the sum over its crops.
- On CORD, whole receipt: one request that asks for total, subtotal, tax and service as printed, or `null` when the receipt does not print it. The prompt is written first (version 1), revised once on the 20 train receipts (version 2), then frozen.

**Fair play.** Same image files, same train receipts, one revision each on train, and no look at the 20 dev receipts until both are frozen in a commit named below. Every change after that is named here with its result before and after.

## Speed: what is timed

- **Minutes a page** of a step: the mean over the 5 FATURA pages of that step's wall time for the page, page 1 included, model loading excluded. Loading is its own row.
- **Runs.** The FATURA job runs twice, on two runners at once. Each figure is given per run, with the spread across runs. A pass line is judged on the slower run.
- **A install**: the time of `uv sync --locked` for the model lock, with no package cache. A installs if that succeeds and the OCR step returns text for page 1.
- **B download**: fetching both model files from Hugging Face when the cache is empty; restoring them from the Actions cache is timed in later runs.
- **B load**: from starting `llama-server` until `/health` answers.
- **B first token**: a one-token text request right after loading, and for each page, the request's wall time less the generation time the server reports.

## Quality: how a value counts as right

For each receipt and each of the four fields, the truth comes from CORD's label: `total.total_price`, `sub_total.subtotal_price`, `sub_total.tax_price` and `sub_total.service_price`.

- Both the truth and the prediction are normalised as the plan's section 4 says, to integer minor units of IDR (ISO 4217, two minor digits). Currency marks, spaces and a trailing `,-` or `.-` are dropped. The last `.` or `,` is a decimal point when one or two digits follow it to the end; every other `.` and `,` is a thousands separator.
- A field is right when the label has it and the prediction equals it, or when the label lacks it and the prediction is `null`. When the label holds a list for a field, a prediction that equals any one of its values is right.
- Each count is given out of 20 with its Wilson 95% interval. Counts are also split into receipts whose label has the field and receipts whose label lacks it.

## Looking at every miss

No receipt image or text leaves the job, so each miss is sorted inside the job, by these tests, into words:

- **Reader**: the true amount is not among the amounts A's OCR read anywhere on the receipt.
- **Rule** (A only): the true amount is among them, but the rules chose another amount or none. The job says which rule fired.
- **Wrong row** (B, and A when its rule fired): the prediction equals another value in the receipt's label, named by its label key, such as "the cash row read as the total".
- **Label**: the label lacks the field, yet A and B both return the same amount and A read it on a line holding that field's keyword; or the label's own subtotal, tax, service and discount do not add up to its total.

A miss can match more than one test; the job reports each that holds.

## The budget for entries 13 and 14

_Marked on 29 December 2026, in entry 9: the plan now counts a pass as 580 pages, since the 40 FCC documents (80 pages) left it; this record of 27 December keeps 660._

Runner-hours a pass = 660 pages × the slower run's minutes a page ÷ 60, plus the measured setup time of a job (install and model restore) × 20 shards. Given for A, for B on whole pages and for B with crops, against the plan's 40 runner-hours a pass. The whole spike stays under 6 runner-hours; the hours used are the sum of the jobs' run times from the Actions API.

## Privacy

The runs of a public repository are public. For a CORD receipt, only its id, the four field values (truth and prediction, normalised), right or wrong, the confidence features (A's recognition score, B's lowest value-token probability), the miss tests above and timings leave the job. Images, OCR text, the model's raw reply and every tool's own log stay in a private folder of the runner, which is never printed, uploaded or cached. The first run reads only FATURA pages, and its log is checked for printed text before a receipt is ever loaded. After the runs, a job searches every log and artifact of these runs for the words of the 20 dev receipts, and checks that the caches hold only the pinned model files.

## Results

### Freeze before the dev receipts

Version 2 of A's rules (`batch/src/fair_copy_batch/spike/rules.py`, `RULES_VERSION = 2`) and of B's prompt and schema (`prompts.py`, `PROMPT_VERSION = 2`) are frozen by commit [`19fbd8d`](https://github.com/KaneNguyen03/fair-copy/pull/2/commits/19fbd8d900faf5f8b95907532fa60988695a8d9e), which adds this section. Both were written from the 20 train receipts only: version 1 ran in run 51863937951 and version 2 in run 51865544877. No dev receipt had been fetched by any run before this commit. The dev run starts from it. The pre-registration above was committed alone in [`ef49379`](https://github.com/KaneNguyen03/fair-copy/pull/2/commits/ef49379750111966b94dfb23f37288cfdb7c0b9b), before any spike code or run. Both commits are linked through pull request #2, because the pull request is squashed at the merge and its own commits do not reach `main`.

Every table below is printed by `uv run python -m fair_copy_batch.spike.report` (with `PYTHONPATH=batch/src`) from the files in `docs/qa/spike-1/results/`, with no model, and `batch/tests/test_spike_report.py` fails when one of them differs from what it prints. Two tables are the exception: the verdict table and the runs table are written by hand, from the same files and from the Actions API, and the test does not check them. Minutes are minutes of wall time.

### Verdict

Both extractors work on GitHub's free runner and pass every line of the plan. A installs from the lock in 3 to 4 seconds, once PaddlePaddle is pinned to 3.2.2 (3.3 crashes in its CPU fast path), and needs at most 0.02 minutes a page for OCR and 0.09 for tables, against a line of 0.5. B loads in 2 seconds and needs 0.35 to 0.55 minutes for a FATURA page and 0.69 minutes for a CORD receipt on average, 1.33 at most, against a line of 3; crops are not faster on pages this small. On the 20 dev receipts B gets the total right on 20 (Wilson 95%: 84% to 100%) and A on 18 (70% to 97%), so the better path clears the line of 16, and no exit of the plan applies. CORD has been public since 2019, Qwen3-VL's training data is not published and its authors benchmark on CORD, so B may have seen these receipts; A's 18 of 20 clears the line alone. B's misses are a subtotal it copies from the total when the receipt prints none, a tax and a service row it swaps, and an item price or a discount taken as service; A's are keyword lines its rules do not find, one digit the OCR dropped, and a fallback that took a long number for the total. For the budget: at the slowest receipt measured, a full pass of B over 660 pages takes about 15 runner-hours and a pass of A about 1, both well inside the plan's 40. The plan goes on to entry 3 with both extractors, and with whole pages for B.

| Line           | Measured                                                                                     | Result |
| -------------- | -------------------------------------------------------------------------------------------- | ------ |
| A speed, ≤ 0.5 | 0.09 min a page for PP-StructureV3 with OCR inside, slower of the pre-registered pair        | pass   |
| B speed, ≤ 3   | 0.55 min a FATURA page, slower of the pair; 0.69 min a CORD receipt on average, 1.33 at most | pass   |
| Quality, ≥ 16  | B: total right on 20 of 20; A: 18 of 20                                                      | pass   |
| Exits          | A installed; B is fast enough on whole pages; B is right on 20, A on 18, both above 12       | none   |

### Question 1: A installs and its speed on 5 FATURA pages

A installs from `batch/models/uv.lock` with `uv sync --locked` and no package cache in 2.9 to 4.0 seconds on every run. The first timing run, 51859607022, failed on both runners: PaddlePaddle 3.3.1 raised `NotImplementedError` in its oneDNN executor on the first page, a known bug of 3.3 on x86 ([Paddle#77340](https://github.com/PaddlePaddle/Paddle/issues/77340), [PaddleOCR#18162](https://github.com/PaddlePaddle/PaddleOCR/issues/18162)). PaddlePaddle 3.2.2 with oneDNN on, the documented fix, runs. Tesseract was not needed.

Minutes a page, pre-registered pair, run 51863937951; `fatura-run-1` ran on an Intel Xeon 6975P-C and `fatura-run-2` on an Intel Xeon Platinum 8573C:

| Step                                              | `fatura-run-1`: mean (pages) | `fatura-run-2`: mean (pages) | Slowest |
| ------------------------------------------------- | ---------------------------- | ---------------------------- | ------- |
| A, OCR: PP-OCRv5 mobile detection and recognition | 0.01 (0.01 to 0.02)          | 0.02 (0.01 to 0.03)          | 0.02    |
| A: PP-StructureV3 tables, OCR inside              | 0.07 (0.03 to 0.09)          | 0.09 (0.04 to 0.12)          | 0.09    |
| B: whole page                                     | 0.35 (0.35 to 0.36)          | 0.55 (0.54 to 0.56)          | 0.55    |
| B: crops, summed per page                         | 0.45 (0.41 to 0.48)          | 0.67 (0.62 to 0.71)          | 0.67    |

The same job ran on four more runners, for the spread. Run 51861777635 is before change 2 below and run 51865544877 after changes 3 and 4; neither changes what is timed:

| Step                                              | `51861777635-fatura-run-1`: mean (pages) | `51861777635-fatura-run-2`: mean (pages) | `51865544877-fatura-run-1`: mean (pages) | `51865544877-fatura-run-2`: mean (pages) | Slowest |
| ------------------------------------------------- | ---------------------------------------- | ---------------------------------------- | ---------------------------------------- | ---------------------------------------- | ------- |
| A, OCR: PP-OCRv5 mobile detection and recognition | 0.02 (0.01 to 0.03)                      | 0.02 (0.01 to 0.02)                      | 0.01 (0.01 to 0.02)                      | 0.01 (0.01 to 0.02)                      | 0.02    |
| A: PP-StructureV3 tables, OCR inside              | 0.16 (0.05 to 0.23)                      | 0.13 (0.04 to 0.19)                      | 0.07 (0.03 to 0.10)                      | 0.13 (0.04 to 0.17)                      | 0.16    |
| B: whole page                                     | 0.54 (0.54 to 0.55)                      | 0.43 (0.42 to 0.44)                      | 0.37 (0.36 to 0.38)                      | 0.43 (0.42 to 0.44)                      | 0.54    |
| B: crops, summed per page                         | 0.56 (0.54 to 0.59)                      | 0.52 (0.48 to 0.55)                      | 0.49 (0.45 to 0.52)                      | 0.52 (0.48 to 0.56)                      | 0.56    |

Across all six runners, A's tables step is 0.07 to 0.16 minutes a page and OCR 0.01 to 0.02: the plan's estimate of 0.05 for OCR holds, and PP-StructureV3, which the plan could not estimate, takes 4 to 10 seconds a page on average. PP-StructureV3 found one table on each page.

### Question 2: B's speed, whole page against crops, and its one-off costs

The FATURA pages are 595 × 841 pixels, an A4 page at 72 dpi, so B sees 567 prompt tokens a page, not the plan's 2,100 for a page at 150 dpi. The CORD receipts are larger (576 × 864 up to 1,108 × 1,478 after the cap of 1,600 pixels, 665 to 1,789 prompt tokens), so they are B's second, larger speed point:

| Step             | Mean min a receipt | Range        |
| ---------------- | ------------------ | ------------ |
| A, OCR           | 0.01               | 0.00 to 0.01 |
| B, whole receipt | 0.69               | 0.25 to 1.33 |

The slowest receipt, 1.33 minutes, has 1,789 prompt tokens, close to the plan's page at 150 dpi. Crops are slower than whole pages on FATURA: each page gave 3 or 4 crops, and each crop repeats the prompt and the answer, which costs more than the image tokens it saves on a page this small. B's time goes mostly to reading the image: on FATURA, 0.22 to 0.38 minutes of a page's 0.35 to 0.55 pass before the first token.

|       | B, min to first token a page | Prompt tokens a page | Crops a page | CPU                             |
| ----- | ---------------------------- | -------------------- | ------------ | ------------------------------- |
| Run 1 | 0.22 (0.22 to 0.22)          | 567 to 567           | 3 to 4       | Intel(R) Xeon(R) 6975P-C        |
| Run 2 | 0.38 (0.38 to 0.38)          | 567 to 567           | 3 to 4       | INTEL(R) XEON(R) PLATINUM 8573C |

One-off costs of the pre-registered pair, which restored the model files from the Actions cache:

| Seconds                                              | Run 1 | Run 2 |
| ---------------------------------------------------- | ----- | ----- |
| Install A from the lock, no package cache            | 3.3   | 4.0   |
| Fetch the model files (38 files, 3.0 GB)             | 2.0   | 2.5   |
| Fetch FATURA from Zenodo (691 MB)                    | 178.2 | 201.2 |
| Load A's OCR pipeline                                | 6.7   | 9.2   |
| Load PP-StructureV3                                  | 4.7   | 6.4   |
| Load B: start `llama-server` until `/health` answers | 2.0   | 2.1   |
| B's first token: a one-token text request            | 0.1   | 0.2   |
| Model files from the Actions cache                   | yes   | yes   |

With an empty cache, in the first timing run, fetching the 38 pinned model files from Hugging Face (the two GGUF files are 2.3 GB of the 3.0 GB) took 11 to 17 seconds:

| Run, empty cache    | CPU                             | Fetch 38 model files, s | Install A, s |
| ------------------- | ------------------------------- | ----------------------- | ------------ |
| `51859607022-run-1` | INTEL(R) XEON(R) PLATINUM 8573C | 16.7                    | 4.0          |
| `51859607022-run-2` | Intel(R) Xeon(R) 6975P-C        | 10.9                    | 2.9          |

B's load time is short because `llama-server` maps the model file and reads it on first use; the first image request pays for the rest.

### Question 3: total, subtotal, tax and service on the 20 dev receipts

A value counts as right as pre-registered: both sides normalised to integer minor units of IDR, `null` right only where the label lacks the field. The dev run is 51866754408, on rules and prompt version 2 as frozen above; every reply of B was valid JSON.

| Field    | A right  | A, Wilson 95% | B right  | B, Wilson 95% | A where labelled | B where labelled |
| -------- | -------- | ------------- | -------- | ------------- | ---------------- | ---------------- |
| total    | 18 of 20 | 70% to 97%    | 20 of 20 | 84% to 100%   | 18 of 20         | 20 of 20         |
| subtotal | 18 of 20 | 70% to 97%    | 14 of 20 | 48% to 85%    | 10 of 12         | 12 of 12         |
| tax      | 19 of 20 | 76% to 99%    | 19 of 20 | 76% to 99%    | 7 of 8           | 7 of 8           |
| service  | 20 of 20 | 84% to 100%   | 17 of 20 | 64% to 95%    | 3 of 3           | 2 of 3           |

CORD has been public since 2019, Qwen3-VL's training data is not published and its authors benchmark on CORD, so B may have seen these receipts, and its 20 of 20 is not accuracy on unseen documents; A's 18 of 20 clears the line of 16 alone.

These 20 receipts belong to CORD's official dev split, which plan section 4 makes the calibration split. Twenty of its 100 receipts have now been read and their misses published below. Entry 10 logs these 20 ids as a look in `docs/evals/test-looks.md` and keeps them out of the split that fits and freezes the calibrator, and entry 13 does not tune its rules on these misses.

Every miss, with the tests that hold for it (values in rupiah, the receipt's text never left the job; "withheld" is explained under "Privacy check"):

| Receipt        | Field    | By  | Label   | Read     | Tests that hold                                                                                              |
| -------------- | -------- | --- | ------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| `07310d0365e5` | subtotal | A   | 194,726 | none     | A's OCR read the true amount, the rules chose another or none                                                |
| `0aa907c8d6ff` | total    | A   | 174,983 | 74,983   | the true amount is nowhere in A's OCR                                                                        |
| `0aa907c8d6ff` | tax      | A   | 15,908  | 107      | A's OCR read the true amount, the rules chose another or none                                                |
| `0f93c704921f` | subtotal | A   | 561,800 | none     | A's OCR read the true amount, the rules chose another or none                                                |
| `0f93c704921f` | tax      | B   | 60,394  | 42,135   | equals the label's `sub_total.service_price`                                                                 |
| `0f93c704921f` | service  | B   | 42,135  | 60,394   | equals the label's `sub_total.tax_price`                                                                     |
| `10639cb8a73f` | subtotal | B   | none    | 25,000   | equals the label's `total.total_price`                                                                       |
| `15623e743798` | subtotal | B   | none    | 50,000   | equals the label's `total.total_etc`                                                                         |
| `15c42233c76b` | subtotal | B   | none    | 60,000   | equals the label's `total.cashprice`; equals the label's `total.total_price`                                 |
| `18079de94573` | subtotal | B   | none    | 21,000   | equals the label's `total.total_price`                                                                       |
| `20691a67d8ff` | subtotal | B   | none    | 40,000   | equals the label's `menu.price`; equals the label's `menu.unitprice`; equals the label's `total.total_price` |
| `20a241dd0430` | service  | B   | none    | 24,000   | equals the label's `menu.price`                                                                              |
| `225878d8720e` | total    | A   | 62,000  | withheld | A's OCR read the true amount, the rules chose another or none                                                |
| `2423ea6be07e` | subtotal | B   | none    | 45,500   | equals the label's `total.total_price`                                                                       |
| `2768e5767552` | service  | B   | none    | 2,045    | equals the label's `menu.discountprice`; equals the label's `sub_total.discount_price`                       |

In words, each miss is the reader's, the rule's or the label's:

- **A, 5 misses.** Reader, once: the OCR dropped the leading digit of a total. Rule, four times: twice the subtotal line's keyword was not found though its amount was read; once a short stray number on the tax line was taken for the tax; once no total keyword was read and the fallback of version 2 took a number of eleven integer digits, most likely a phone or receipt number, as the largest amount; that value is withheld.
- **B, 10 misses.** Six times the label has no subtotal, A's OCR found no subtotal keyword on the receipt, and B copied the total (once the cash, once the label's `total_etc`) into the subtotal, despite version 2 of the prompt asking for `null`: B's error, not the label's. Once B swapped the tax and the service rows. Twice B took an amount from another row for the service: an item price, and the discount.
- **Label.** No miss meets the label tests: no field the label lacks was read alike by A and B on a keyword line, and every dev label adds up where it has a total and a subtotal.

B's own token probability is a weak signal on these misses: 6 of its 10 wrong values have a lowest value-token probability above 0.98, while its lowest on a right total is 0.77. Entry 15 tests that signal properly.

### The one revision on train, before and after

Version 1 on the 20 train receipts, run 51863937951:

| Field    | A right  | A, Wilson 95% | B right  | B, Wilson 95% | A where labelled | B where labelled |
| -------- | -------- | ------------- | -------- | ------------- | ---------------- | ---------------- |
| total    | 13 of 20 | 43% to 82%    | 16 of 20 | 58% to 92%    | 13 of 20         | 16 of 20         |
| subtotal | 17 of 20 | 64% to 95%    | 13 of 20 | 43% to 82%    | 12 of 15         | 13 of 15         |
| tax      | 18 of 20 | 70% to 97%    | 15 of 20 | 53% to 89%    | 8 of 10          | 8 of 10          |
| service  | 19 of 20 | 76% to 99%    | 11 of 20 | 34% to 74%    | 3 of 4           | 3 of 4           |

Version 2 on the same receipts, run 51865544877:

| Field    | A right  | A, Wilson 95% | B right  | B, Wilson 95% | A where labelled | B where labelled |
| -------- | -------- | ------------- | -------- | ------------- | ---------------- | ---------------- |
| total    | 16 of 20 | 58% to 92%    | 16 of 20 | 58% to 92%    | 16 of 20         | 16 of 20         |
| subtotal | 17 of 20 | 64% to 95%    | 13 of 20 | 43% to 82%    | 12 of 15         | 13 of 15         |
| tax      | 17 of 20 | 64% to 95%    | 17 of 20 | 64% to 95%    | 7 of 10          | 9 of 10          |
| service  | 19 of 20 | 76% to 99%    | 15 of 20 | 53% to 89%    | 3 of 4           | 4 of 4           |

A's version 2 reads keywords through OCR confusions such as `0` for `O`, takes the amount nearest the keyword line, the largest of several total lines, and, when no total keyword is read, the largest amount off the payment lines. It lost one tax on train, where it took a smaller number on the tax line. B's version 2 takes each amount only from its labelled line and answers `null`, never `0`; its schema asks for at least three characters an amount, as A's rules do. The dev results are better than train for both. Twenty receipts cannot tell that from chance, as the intervals overlap, nor, for B, from having seen CORD in training.

### The budget for entries 13 and 14

| Step, at the speed of                                           | Min a page | Runner-hours a pass | Against 40 |
| --------------------------------------------------------------- | ---------- | ------------------- | ---------- |
| A, OCR: PP-OCRv5 mobile detection and recognition, FATURA pages | 0.02       | 0.3                 | within     |
| A: PP-StructureV3 tables, OCR inside, FATURA pages              | 0.09       | 1.1                 | within     |
| B: whole page, FATURA pages                                     | 0.55       | 6.2                 | within     |
| B: crops, summed per page, FATURA pages                         | 0.67       | 7.5                 | within     |
| A, OCR, CORD dev receipts                                       | 0.01       | 0.2                 | within     |
| B: whole page, CORD dev receipts                                | 0.69       | 7.7                 | within     |

Each row is 660 pages × the minutes ÷ 60, plus 20 shards × the slowest measured setup of a job (install, model restore and loads, 0.4 minutes). The rows at FATURA speed are the pre-registered ones; they understate B, whose pages there are small, so the receipt rows are added. At B's slowest receipt, 1.33 minutes, a pass is 660 × 1.33 ÷ 60 ≈ 14.6 runner-hours plus setup, about 15, still well inside 40. The pages of entries 13 and 14 are rendered by entries 5 to 7, and their size will set B's real speed: a page rendered at 150 dpi and capped at 1,600 pixels has about 1,800 image tokens, like the slowest receipt here.

### Changes after the pre-registration

Each is named with its result before and after.

1. **PaddlePaddle 3.3.1 → 3.2.2.** Before: both runners of run 51859607022 failed on the first FATURA page with `NotImplementedError` in oneDNN. After: every later run reads every page, with oneDNN still on as pre-registered.
2. **Text-line orientation off in PP-StructureV3's table step as well.** PaddleX's table step builds its own OCR with text-line orientation on, and in run 51861777635 it fetched `PP-LCNet_x1_0_textline_ori` from Hugging Face with no pin. The pre-registration says no text-line orientation, so it is now off there too, through `paddlex_config`, and the timed steps run with `HF_HUB_OFFLINE=1` and list any model Paddle fetched by itself. Before: PP-StructureV3 0.16 and 0.13 minutes a page (run 51861777635). After: 0.07 and 0.09 (run 51863937951), 0.07 and 0.13 (run 51865544877); the runners differ more than the change.
3. **B's token probabilities.** Version 1 on train and FATURA runs 51861777635 and 51863937951 returned no probability, because B's reply ended in tokens that are not part of its content and the alignment wanted an exact match. The fix finds the content inside the tokens. Before: no probability for any field. After: one for every field; no value changed.
4. **Rules and prompt version 2** are the pre-registered revision; their schema now asks for at least three characters an amount (see the tables above).
5. **One more miss test**, "the value read is nowhere in A's OCR", only to describe misses in words. It changes no count.
6. **Reading "right on fewer than 12 of 20" as the total**, as written in the pass lines above before any run.
7. **B's second speed point.** The pre-registered B speed is FATURA's, and FATURA's pages turned out to be 72 dpi. The receipt speed is added to the speed and budget tables, and the verdict uses both.
8. **More FATURA runs than two.** Six runners in three runs timed FATURA. The pre-registered pair is the first after changes 1 and 2; the other four are reported for the spread.

The independent review of pull request #2 found four more departures, each accepted there and listed here:

9. **A `push` trigger while the branch was open.** All eight spike runs were `push` events on this branch, limited to a change of `batch/models/run-request.json`, because `workflow_dispatch` works only for a workflow on `main`. The final workflow has `workflow_dispatch` only (`entry-02-spike.md`, "How the workflow ran before it reached `main`").
10. **FATURA pages logged, not pinned.** "Pinned inputs" promises to pin each chosen page's SHA-256 after the first run. The hashes are logged in each `fatura.json` and are the same on all six runners, but `data.json` does not pin them.
11. **27 of the 38 model files pinned by Git blob SHA-1, not SHA-256.** The small files of the nine PaddleOCR repositories (`config.json`, `inference.json`, `inference.yml`) carry no LFS SHA-256 in the Hugging Face API; their URLs are pinned to a revision, so they cannot change.
12. **The budget's setup time.** "The budget for entries 13 and 14" pre-registered install and model restore; the budget table also adds the model loads, 0.4 minutes a job. The review measured about 54 seconds of overhead a CORD shard beyond its receipts' own reading, so 20 shards add about 0.3 runner-hours, not 0.13: immaterial against 40.

### What this spike did not measure

- Tesseract, as A installed.
- B's accuracy on crops, and both extractors' accuracy on FATURA: the plan's questions ask for speed there only.
- B at a full 150 dpi A4 page: FATURA has none; the slowest receipt (1,789 prompt tokens) is the nearest point.
- PP-StructureV3's table quality: it found one table on each page, and nothing scored its cells.
- Exact-match scores: only the plan's normalised match is scored.
- A person's look at each miss: no receipt image leaves the job, so misses are sorted by the pre-registered tests and described from them.
- Kane's GPU, and Qwen3-VL-4B.

### Runs and runner-hours

Runner-hours are the sum of each run's job times from the Actions API, skipped jobs left out.

| Run                                                                               | What it did                                                                              | Runner-hours | Result                                                     |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------- |
| [51859491609](https://github.com/KaneNguyen03/fair-copy/actions/runs/51859491609) | Locked the model jobs, PaddlePaddle 3.3.1                                                | 0.00         | lock made                                                  |
| [51859607022](https://github.com/KaneNguyen03/fair-copy/actions/runs/51859607022) | First FATURA timing, two runners; model files fetched into an empty cache                | 0.20         | failed: PaddlePaddle 3.3.1 in oneDNN (change 1)            |
| [51860540254](https://github.com/KaneNguyen03/fair-copy/actions/runs/51860540254) | Locked again with PaddlePaddle 3.2.2                                                     | 0.00         | lock made                                                  |
| [51861777635](https://github.com/KaneNguyen03/fair-copy/actions/runs/51861777635) | FATURA timing, two runners; its log checked for printed text before any receipt was read | 0.45         | timed; one unpinned model fetched (change 2)               |
| [51863937951](https://github.com/KaneNguyen03/fair-copy/actions/runs/51863937951) | FATURA timing, the pre-registered pair; 20 train receipts, version 1                     | 0.59         | timed; train version 1                                     |
| [51865544877](https://github.com/KaneNguyen03/fair-copy/actions/runs/51865544877) | FATURA timing, two more runners; 20 train receipts, version 2                            | 0.68         | timed; train version 2                                     |
| [51866754408](https://github.com/KaneNguyen03/fair-copy/actions/runs/51866754408) | The 20 dev receipts, version 2 frozen                                                    | 0.26         | dev results                                                |
| [51868080232](https://github.com/KaneNguyen03/fair-copy/actions/runs/51868080232) | Privacy search of every run above, and the cache check                                   | 0.01         | no receipt words found; see "Privacy check" for its limits |
| Total                                                                             |                                                                                          | 2.19         | under the 6 runner-hours allowed                           |

### Privacy check

Run 51868080232 downloaded, inside the runner, the log archive and every artifact of the seven runs before it, and the repository's cache list: 347 files, 2.5 MB. It fetched the dev split there and took the words of the 20 dev receipts from their labels, the word lines and the parsed fields: every run of letters and digits of 5 characters or more that holds a letter, and every number of 8 digits or more, 79 words in all. It looked for each as a whole word, upper case, in every file, and printed for each hit the file's name and the first 16 hex digits of the word's SHA-256, never the word (`fair_copy_batch.spike.search`).

It found 8 different words, in 82 files. Hashing every word of the same logs and artifacts here, outside the runner, names all 8: `TOTAL`, `SUBTOTAL`, `SERVICE`, `DISCOUNT`, `AMOUNT`, `CHANGE`, `CHANGED` and `LEVEL`. Each is a word of this project's own code or of the runner's tools: field names, CORD's label keys such as `sub_total.discount_price`, the rule name `largest-amount`, Git's and the artifact action's own output. No other word of the 20 receipts appears in any log or artifact.

The cache list holds one cache of these runs, `models-64b7…02be` (2.8 GB, this branch), and the CI caches of `npm` and uv from entry 1. The search run restored the model cache and checked it with `fair_copy_batch.spike.fetch --verify-only`: 38 files, each matching its pinned size and hash, and no other file. No dataset, image or log was ever cached.

Limits of the search: words of 4 characters or fewer, and numbers of fewer than 8 digits, were not searched, as they match too much ordinary text. It cannot see field values either: they leave the job in minor units, a hundred times the printed number, so no stored value equals a word of the receipt.

**Two values withheld after the review.** An extractor's wrong value can be some other number printed on the receipt. On dev receipt `225878d8720e` A's `largest-amount` fallback returned a number of eleven integer digits as the total, and on train receipt `11d82665a4ab` a number of nine integer digits; neither can be an amount on a shop receipt, and both are most likely a phone or transaction number of the shop. CORD's authors removed `store_info`, `payment_info` and `etc` from the published labels, so the text of those regions is what they chose not to publish, and CC BY 4.0 on the images does not cover republishing it. Both values are therefore replaced by `null` with `"withheld": ["a"]` in `cord-dev-0/cord-dev-0.json` and `cord-train-v2-1/cord-train-1.json`, and by "withheld" in the table above. They stay counted as wrong, and no count changes. `fair_copy_batch.spike.sanitize` now refuses any amount of 100 million rupiah or more in `truth`, `a` or `b`, and the job writes `null` and the `withheld` flag in its place before that check, so a later run can neither publish such a number nor fail for it. Pull request #2 is squashed at the merge, so `main` never holds the two values.

## Sources and licences

- **CORD v2.** Seunghyun Park, Seung Shin, Bado Lee, Junyeop Lee, Jaeheung Surh, Minjoon Seo and Hwalsuk Lee (NAVER Clova), "CORD: A Consolidated Receipt Dataset for Post-OCR Parsing", Document Intelligence Workshop at NeurIPS 2019; [github.com/clovaai/cord](https://github.com/clovaai/cord), read from [naver-clova-ix/cord-v2](https://huggingface.co/datasets/naver-clova-ix/cord-v2). Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: labels normalised to minor units; only the total, subtotal, tax and service values, ids made from image hashes and flags derived in the job are published, and no image or text.
- **FATURA.** Mahmoud Limam, Marwa Dhiaf and Yousri Kessentini, "FATURA: A Multi-Layout Invoice Image Dataset for Document Analysis and Understanding", 2023; [Zenodo record 10371464](https://zenodo.org/records/10371464). Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: model readings of its images (B's field values on five pages), with timings and page hashes, and no image.
