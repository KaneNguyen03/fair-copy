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

Runner-hours a pass = 660 pages × the slower run's minutes a page ÷ 60, plus the measured setup time of a job (install and model restore) × 20 shards. Given for A, for B on whole pages and for B with crops, against the plan's 40 runner-hours a pass. The whole spike stays under 6 runner-hours; the hours used are the sum of the jobs' run times from the Actions API.

## Privacy

The runs of a public repository are public. For a CORD receipt, only its id, the four field values (truth and prediction, normalised), right or wrong, the confidence features (A's recognition score, B's lowest value-token probability), the miss tests above and timings leave the job. Images, OCR text, the model's raw reply and every tool's own log stay in a private folder of the runner, which is never printed, uploaded or cached. The first run reads only FATURA pages, and its log is checked for printed text before a receipt is ever loaded. After the runs, a job searches every log and artifact of these runs for the words of the 20 dev receipts, and checks that the caches hold only the pinned model files.

## Results

### Freeze before the dev receipts

Version 2 of A's rules (`batch/src/fair_copy_batch/spike/rules.py`, `RULES_VERSION = 2`) and of B's prompt and schema (`prompts.py`, `PROMPT_VERSION = 2`) are frozen by the commit that adds this section. Both were written from the 20 train receipts only: version 1 ran in run 51863937951 and version 2 in run 51865544877. No dev receipt had been fetched by any run before this commit. The dev run starts from it.

The full results, the changes made after the pre-registration and the verdict follow in the next commit.
