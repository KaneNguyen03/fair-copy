# Plan: structured extraction and reconciliation

Status: approved by Kane on 26 December 2026, with these choices: the name Fair Copy (D1); he prints and photographs the sample invoices and contributes his own receipts after redaction (D3); no visitor upload at launch (D2). D4 and D5 in section 8 are still open.

Name: **Fair Copy** (section 8, D1). A pipeline reads messy invoices, receipts and forms and turns them into validated JSON. It checks that JSON against a supplier and purchase-order database, and it sends low-confidence fields to a person to review. Every quality claim is scored field by field on a frozen test set and reported **separately for each source**. Real documents are never mixed with synthetic ones.

Every fact about a tool, price, limit, licence or model links to a source read on 2026-12-25 (UTC). The link targets are listed at the end. Anything not confirmed is in section 10.

## Changes since the first draft

1. **FATURA is synthetic.** It uses real layouts filled with random text and generated logos ([paper §3.1][fatura-paper]). It is now labelled "synthetic, layouts copied from real invoices" everywhere. No headline mixes sources. The real-document claims are recounted with their intervals (section 4).
2. **More real documents:**
   - FCC political-advertising invoices: real, multi-page scans, with CC0 labels. They are scored but never shown. *Dropped on 28 December 2026, in entry 9: none of 40 sampled invoices could be had. None of the 40 was found; the one document found in another sample, Deepform's 2020 labels, answered its download with a redirect to a host whose `robots.txt` refuses all automated requests, and the API's own description names no other way to a file (`docs/data/licences.md`).*
   - Optional: Kane's own Vietnamese receipts.
   - A print-and-capture set: generated invoices printed and photographed for real.
3. **Compute moved.** Models run on the public repository's free x86 runners and on Kane's graphics card. The shared two-core ARM build machine runs only TypeScript. PaddlePaddle has no Linux aarch64 wheel ([PyPI][pypi-paddle]). Each step now carries a minutes-per-page figure and its source (section 3).
4. **The spike is entry 2.** It is cut to three questions, and every exit is real.
5. **No real image is committed before Kane's privacy sign-off.** Mock-ups use generated and FATURA documents only. Images of real documents are fetched by hash at build time. Raw OCR text of real documents is never committed.
6. **Defaults instead of decisions:** MIT licence, public from the first commit, merged by the coordinator bot after an independent review, `main` requires green CI and a `qa-review` status, Cloudflare hosting. The first draft's decisions D2, D4, D7, D8 and D9 are gone; section 8 numbers the remaining decisions afresh, so its D2 and D4 are other decisions.
7. **Splits by base document, supplier and template.** One template family is test-only. 30 documents are sealed for the final claim, and every look at the test set is logged.
8. **New metrics:** a document-level silent-error rate, a trade-off curve between straight-through rate and silent errors, and a documents-opened curve. Reconciliation is scored on extracted values. Each clause of its rules is tried, which is shown by an engine without that clause that fails on the cases, and every figure prints its own n. *Changed on 29 December 2026, in entry 10, by the plan's keeper: this line asked for at least 10 test documents per case, and ten of each let an engine without its main rule pass (the attack on the golden set).*
9. **New name.** "Spike File" can read as a spiked or rejected file. The new name is "Fair Copy", searched the same way as before (section 8).
10. **Smaller entries.** The generator and the metrics are each split in two. PaddleOCR-VL is dropped from the main path, so Kane's computer needs one binary only. The plan picks PP-OCRv5 and quotes PP-OCRv5's speed.

**Review points changed or not taken, with the reason:**
- **The Python no-comments twin stays in entry 1**, not entry 5: Python first appears in the entry 2 spike.
- **B's probability comes from `n_probs`, not `post_sampling_probs`.** Decoding is greedy, and the server README says `n_probs` then gives "a simple softmax of the logits" ([server docs][llama-server]).
- **The privacy sign-off covers about 12 images, not 230:** only signed-off images are ever committed.
- **The FATURA truth check covers one document per template, at most 25, not 40:** parser errors are per template.

## 1. What a visitor can do and see

**The demo in two minutes**

1. The home page is a queue of 24 documents with status stamps: *auto-accepted*, *needs review*, *on hold*. They include real CORD receipts (after the privacy sign-off), FATURA invoices, and generated English and Vietnamese invoices that were blurred, folded or stamped, some of them printed and photographed for real.
2. The visitor opens a two-page invoice. The image is on the left with a box on each field. The fields are on the right, flagged fields first, in stamp red, each with its reason. For example: "Line items add up to 4,180.00. The subtotal reads 4,130.00."
3. The reconciliation panel shows: supplier found, purchase order open, amount within tolerance. It also shows **"bank account differs from supplier record: hold"**. The visitor accepts, corrects or holds each field. Those choices stay in the browser.
   - *Changed on 1 January 2027, in entry 18: there is no button to hold a field. A question without an answer holds its paper by itself, and core alone holds a paper or releases it. The visitor takes A's reading or B's, types a value, or says that the paper prints none (`docs/screens.md`).*
4. The scorecard shows one block per source, each with 95% intervals. It also shows the flagged-fields curve and the trade-off between straight-through rate and silent errors.
5. A test-set gallery shows one invoice from the dev split at every degradation level, next to its truth.

**The sentence the visitor reads** (on the home page and the scorecard; a clause is removed if its optional entry is dropped):

> These results come from 230 test documents: 50 real Indonesian shop receipts (CORD, scored on totals and line items only), 20 real Vietnamese receipts photographed by the author, 30 synthetic invoices on layouts copied from real ones (FATURA), 100 invoices we generated and damaged by software, and 30 of those generated and FATURA invoices printed, folded and photographed for real; supplier matching is tested on generated records only.

*Changed on 28 December 2026, in entry 9: the FCC clause is gone, and the count is 230 (`docs/data/licences.md`).* The sentence names no real invoice: no field of a real invoice's header is scored anywhere now: the real evidence is CORD's totals and rows, Kane's own receipts if he gives them, and papers we generated, and FATURA papers, printed and photographed.

**What proves the skill:** field accuracy, exact and normalised, by field type and by degradation. Line-item matching covers tables. The scorecard also reports the straight-through rate and the silent-error rate, with a calibrated confidence curve. Every figure is given per source with an interval, and CI recomputes all of them from committed predictions with no model running. **Real-document evidence is limited.** No real supplier, purchase order or bank record exists in the set, so reconciliation is proven on generated data only. The scorecard says so.

**Not a duplicate:** Contact Sheet does retrieval and cited answers. Countersign Desk gates agent actions. This project does document understanding, schema validation, calibration and record matching.

## 2. Architecture

```
document ─► guard ─► pages ─► A: OCR + layout + rules ─┐
                         └──► B: small vision model ──┴► merge ─► validate ─► calibrate ─► reconcile ─► queue
         Python, on free x86 runners and Kane's GPU    │   TypeScript: CI, build machine, visitor's browser │
```

**The model boundary.** Models run as batch jobs and write predictions as JSON. For real documents those files hold field values and confidence features only, never raw OCR text. Everything after the merge step is deterministic TypeScript, so it runs in CI and in the browser with no model.

| Part | Choice | Reason | Rejected |
|---|---|---|---|
| Extractor A | [PaddleOCR][paddle] (Apache 2.0) PP-OCRv5 mobile detection and recognition, plus PP-StructureV3 for tables. Vietnamese uses `latin_PP-OCRv5_mobile_rec` with `lang="vi"` ([languages][paddle-vi]). Installed from the `manylinux1_x86_64` wheel on GitHub's x86 runners ([PyPI][pypi-paddle]). | Fast on CPU; gives recognition scores and table cell coordinates. | Installing on the ARM build machine: no wheel exists. PP-OCRv6: it publishes no CPU timings yet ([timings][paddle-times]). |
| A fallback | `tesseract-ocr` with `tesseract-ocr-vie` from Ubuntu noble ([package][ubuntu-tess]). | Installs anywhere if PaddleOCR fails. | — |
| Extractor B | [Qwen3-VL-2B-Instruct][qwen2b] (Apache 2.0) as a [Q8_0 GGUF of 1.83 GB][qwen2b-gguf] on the runners. [Qwen3-VL-4B][qwen4b] (Apache 2.0) on Kane's GPU. Both run on prebuilt [llama.cpp][llama-rel] binaries (MIT; `ubuntu-x64` and `win-cuda-12.4-x64` builds published 2026-12-25), so nothing is compiled. | llama-server takes images, constrains output with `json_schema`, and returns token probabilities with `n_probs` ([server docs][llama-server]). | [olmOCR][olmocr]: needs at least 12 GB of GPU RAM, and outputs text, not fields. Paid APIs and Workers AI are ruled out by the brief. |
| B's input | Field and table regions cropped from A's boxes, or whole pages if the spike shows crops lose accuracy. | Each visual token covers 32×32 px (16 px patches merged 2×2, [preprocessor][qwen-pre]). An A4 page at 150 dpi is about 2,100 tokens, so crops of a quarter of the page cut that to about 500. | — |
| Tables | PP-StructureV3 per page, B on the table crops, and a cross-page rule: a repeated header row is not an item, and a row split across pages is joined. | No extra install. | [PaddleOCR-VL-1.8][pvl18] (0.9B, Apache 2.0, cross-page tables): kept as the fallback if the multi-page slice fails (section 9). |
| Merge | Field by field: A–B agreement, plus an evidence check that the value appears in A's text near its box. | The cheapest strong error signals. | Self-reported confidence. |
| Validation | JSON Schema with generated TypeScript types, normalisers and arithmetic checks. | One schema everywhere. | — |
| Database | SQLite built from `db/seed.sql`: suppliers, bank accounts, purchase orders, goods receipts, past invoices. Shipped to the browser as JSON. | Small, committed, reproducible. | A hosted database: no public writes needed. |
| Site | Vite, React, TypeScript, static, on [Workers static assets][cf-assets]. | Static requests are free and unlimited. | Anything with a Worker script on the main path. |
| Generated documents | [Typst][typst] (Apache 2.0) to PDF, then images. *Entry 5: Typst through its Python package `typst` 0.15.2 (Apache 2.0), with Typst's own PNG export as the rasteriser, so no other one is added; `pypdfium2` 5.16.0 (Apache 2.0 or BSD-3-Clause) reads the text layer in the tests.* [Augraphy][augraphy] (MIT, last release 8.2.6 on 2023-12-31, [PyPI][pypi-aug]), pinned in a lockfile and a container image. *Changed on 27 December 2026, entry 7: Augraphy is not used. Kane allowed NumPy and OpenCV in its place; the damage runs on `numpy` 2.5.5 (BSD-3-Clause) and `opencv-python-headless` 4.14.0.94 (Apache-2.0), locked, with no container, because its 45 committed image hashes come out the same on Arm and on x86 runners of eight processor types, and a test in CI makes them again (`docs/damage.md`).* | Exact truth, controlled degradation. | — |
| Lint | `eslint-rules/no-comments.ts` and its test copied from [countersign-desk][csd]. A Python twin uses the same allow-list and the same test cases. | Earlier from-scratch rules failed review. | A new rule. |

**Validation rules.**
- Amounts are integer minor units plus an ISO 4217 code. VND has no minor unit.
- A Vietnamese "1.234.567" means more than a million; an English "1,234.56" means more than a thousand. The locale comes from the template or the detected language.
- Each line must satisfy quantity × unit price = amount, within one minor unit.
- Lines must sum to the subtotal, and subtotal plus tax and service must equal the total. The tax rate comes from a per-country list.
- Dates: dd/mm/yyyy for Vietnamese, the template's format otherwise, then ISO 8601. The due date may not come before the issue date.
- Tax IDs are checked for format, and for a check digit where the country has one.
- A failed rule flags the field with that rule's name. The value is never "fixed" silently.

**Confidence.** Features per field:
- A's mean recognition score;
- B's lowest token probability over **value tokens only**, excluding keys and punctuation forced by the schema. Decoding is greedy, and llama-server documents that `n_probs` then gives "a simple softmax of the logits", which is the model's own distribution;
- A–B agreement;
- the evidence check;
- validator results;
- field type;
- a blur score for the page.

A logistic calibrator is fitted only on the calibration split. The flag threshold is frozen there, before the test split is scored. Self-reported confidence is kept as a baseline only.

**Reconciliation rules**, each shown with its reason:

| Rule | Decision |
|---|---|
| Supplier | Match on tax ID, then fuzzy name match above a threshold. No match: *on hold*. |
| Purchase order | Must exist and be open for that supplier. Missing: *needs review*. |
| Amount | Within ±1%, or within 10,000 VND / 1.00 USD, whichever is smaller: match. Outside: *needs review*. |
| Duplicates | Same supplier and number, or same supplier, amount and date within 7 days: *on hold*, with a link to the earlier record. |
| Bank account | Differs from the record, **or is unreadable**: always *on hold*. |
| Line items | Three-way match of PO line, received quantity and invoice quantity. Short delivery: flagged. |

*Amended on 29 December 2026 by the planner, in entry 10, because the attack on the golden set found that the table gives no single reading for an invoice that prints no order number (nine English papers of the test split and every Vietnamese one): when an invoice prints no order number, the order is looked up by the supplier and a total within the tolerance. Exactly one open order found is the order, and the reason says "found by total"; none or several is *needs review*, "no order named". Amount and lines are then judged against the order found, in VND with its own tolerance too.*

*Read on 31 December 2026, in entry 16, for values that are not accepted (`docs/reconcile.md`): only an accepted value clears a rule. A bank account in question counts as unreadable and holds. A reading in question that hits a record raises a hold and says that it is in doubt. A rule that cannot run for want of a value is *needs review* and says so.* *Made clear on the same day, after the second reading: a bank account that is no IBAN is compared together with its bank, so the same number at another bank, or without one, differs from the record; a value that a reader calls unreadable is in question and not absent.*

A document is released only when every flag is cleared and the reconciliation decision is *match*.

## 3. Where it runs and what it costs

There is no paid model and no paid host. The shared ARM build machine (2 cores) runs only `npm ci`, lint, tests and the site build.

| Where | Free limit | Use here | Source |
|---|---|---|---|
| Workers static assets | Free and unlimited requests; 20,000 files a version; 25 MiB a file | Public site | [billing][cf-assets], [limits][cf-limits] |
| Workers AI | Already used up by two other projects | **Not used** | brief |
| Actions, public repository | Standard runners free and unlimited. `ubuntu-latest` has 4 CPU, 16 GB RAM and 14 GB SSD. Jobs last up to 6 h, with 20 at a time; 256 matrix jobs a run; 10 GB cache a repository | CI; A and B batch runs, sharded | [billing][gh-billing], [runners][gh-runners], [limits][gh-limits] |
| Actions terms | "only … to develop and test your application(s)"; "excessive usage may result in the restriction of access" | Batch runs are tests of this project. Budget: at most 40 runner-hours a pass, at most 4 passes | [terms][gh-terms] |
| Kane's RTX 4070, 12 GB | Granted slots only | Qwen3-VL-4B pass | brief |
| Hugging Face Gradio or ZeroGPU Spaces | Gradio and Docker Spaces need a paid plan; ZeroGPU gives visitors 2–5 min a day | Not planned | [Spaces][hf-spaces], [ZeroGPU][hf-zero] |

**Minutes per page, per step.** No source gives a speed for these models on these machines, so estimates are marked as such. Entries 2 and 26 measure the real speeds and commit the logs.

| Step | Where | Min per page | Source |
|---|---|---|---|
| Render and degrade generated pages | Runner | about 0.008, measured: 0.29 s a page on average to damage, 0.13 to 0.21 s to build and render the base (*corrected on 27 December 2026, entry 7; the estimate was under 0.1*) | `docs/damage.md` |
| A: PP-OCRv5 mobile detection + recognition | Runner, 4 CPU | about 0.05 (estimate: 57.77 ms detection + 21.20 ms per text line on an 8-thread Xeon, × ~60 lines, × 2 for 4 CPUs) | [PaddleOCR timings][paddle-times] |
| A: PP-StructureV3 tables | Runner | unknown | not published; measured in entry 2 |
| B-small, whole page (~2,100 tokens) | Runner, 4 CPU | 2–4 (estimate) | A desktop Ryzen took 235 s to encode a 4,070-token image ([llama.cpp #9246][llama-9246]). A Raspberry Pi 5 reads a 1.5B Q4_0 prompt at 51.5 tok/s and writes 12.4 tok/s on 2 threads ([CNX][cnx]) |
| B-small, crops (~500 tokens) | Runner | about 1 (estimate) | same sources |
| B-small, whole page | ARM build machine | 4–8 (reviewer's estimate) | same; **not used** |
| B-large, Qwen3-VL-4B Q4 | RTX 4070 | 0.1–0.3 (estimate) | RTX 4070, Llama-2-7B Q4_0: prompt 3,179 tok/s, writing 92.3 tok/s ([Vulkan scoreboard][vk-board]) |
| Validate, calibrate, reconcile, score | CI / browser | milliseconds | our code |

**Work size.** The test split is 230 documents (about 265 pages) and the calibration split 300 documents (about 315 pages), so about 580 pages a pass.
- B-small on runners: 10–39 runner-hours. Split into 20 shards, that is under 2 hours of wall time.
- B-large on the 4070: 1.0–2.9 hours, which fits one or two 3-hour slots.

*Changed on 28 December 2026, in entry 9: the 40 FCC documents (80 pages) are gone; with them the figures were 270 documents, about 345 pages, about 660 pages a pass, 11–44 runner-hours and 1.1–3.3 hours.*

**Where free cannot do the job.** A live server would cost money: Hugging Face CPU Upgrade is US$0.03 an hour, about US$22 a month and too slow for a vision model; a T4 small is US$0.40 an hour, about US$292 a month ([pricing][hf-spaces]). The free claim instead: "accuracy figures are batch runs on a frozen test set, which the site replays".

## 4. Evaluation

**Sources and licences** (each read from the dataset's own page):

| Source | Real? | Licence / terms | Shown | Committed | Use |
|---|---|---|---|---|---|
| [CORD v2][cord-hf] (1,000 Indonesian receipts, 800/100/100) | **Real** | CC BY 4.0 ([repo][cord]); labels drop `store_info`, `payment_info` and `etc`, and have no date class | Only ~12 signed-off images | Labels; image hashes | Official test → 50 test; official dev → 100 calibration; train → dev |
| FCC political-advertising invoices ([DeepForm][deepform]) | **Real** (TV-station invoices and contracts from FCC public files) | Labels: CC0 1.0 ([Byrnes archive][byrnes]). The PDFs carry no stated licence | **Never** | Labels, PDF URLs and hashes | None: dropped on 28 December 2026 in entry 9, since none of 40 sampled invoices could be had through the FCC's API (`docs/data/licences.md`); it was to be 40 test documents, first 2 pages: advertiser, order number, flight start and end |
| Kane's own receipts (optional) | **Real** (Vietnamese) | His own photographs, released under the repository licence after redaction | Yes, after sign-off | Yes | 20 test |
| Print-and-capture (Kane) | Real capture of synthetic content | Ours | Yes | Yes | 30 test |
| [FATURA][fatura] | **Synthetic**: real layouts, random text, generated logos ([paper][fatura-paper]) | CC BY 4.0 | Yes | Yes | Unseen-template split: 30 test, 50 calibration |
| Generated (ours) | Synthetic | Ours; invented data, `example.com` addresses ([RFC 2606][rfc2606]) | Yes | Yes | 100 test, 150 calibration, dev |
| [RealKIE][realkie] FCC Invoices | Real | CC BY-NC 4.0 | — | — | Not used: non-commercial does not fit an MIT repository |
| SROIE, MC-OCR, FUNSD, DocILE, XFUND | Real | No public licence found, or research-only / non-commercial ([SROIE][sroie], [FUNSD terms][funsd-terms], [DocILE][docile], [XFUND][xfund]) | — | — | Not used |

**What each Kane set adds and costs:**
- **Print-and-capture**: real optics on known truth, and real multi-page tables. He prints 30 documents (about 45 pages) drawn from the test-only template family and the FATURA test split, folds or stamps some, photographs each page with a phone in three kinds of light, and scans them if he has a scanner. Agents align each capture to its truth. His time: about 1 h 45 min.
- **Own receipts**: the only real Vietnamese evidence. He chooses 20 receipts from chain stores (to avoid revealing where he lives) and photographs them (about 20 min). An agent redacts names, card digits and phone numbers and drafts the truth. He checks each one (about 3 min each, 60 min). His time: about 1 h 20 min.

**What the generated and FATURA sets cannot prove:** real layout variety, real handwriting, real thermal fading, or real camera behaviour. That is why each source has its own scorecard block.

**Splits.**
- Each generated base document goes, with all its degraded and printed variants, into exactly one split.
- Suppliers are partitioned across splits. One template family (a second Vietnamese VAT layout) is **test-only**.
- FATURA test templates never appear in dev or calibration. CORD keeps its official splits.
- 30 test documents are sealed by hash and opened once, in entry 27, for the final claim.
- Every other look at the test set is logged in `docs/evals/test-looks.md`.

**Metrics**
- Field accuracy for each of 14 field types: supplier name, tax ID, address, buyer, number, issue date, due date, PO number, currency, subtotal, tax, service charge, total, bank account. It is scored two ways:
  - **exact**: Unicode NFC, trimmed;
  - **normalised**: minor units, ISO dates, IDs without separators, names case-folded.
- Line items: rows are paired with the Hungarian method. Scores are row precision, recall and F1, plus cell accuracy.
- Every figure is broken down by source, degradation and language.
- **Straight-through rate**: documents with no flag, all fields right, and the right reconciliation decision.
- **Silent errors**:
  - field level: wrong and unflagged fields ÷ all scored fields;
  - document level: auto-accepted documents with any wrong field ÷ auto-accepted documents.
- Curves:
  - **flagged-fields curve**: share of fields read against share of errors caught, with random order and self-reported confidence as baselines;
  - **documents-opened curve**: the same, counting documents opened;
  - **trade-off**: straight-through rate against document silent-error rate across thresholds, with the frozen point marked.
- Reliability diagram and ECE.
- Baselines: empty output; oracle text from the PDF text layer plus the rule mapper; each extractor alone.

**What the scorecard may claim from real documents** (Wilson 95%; fields cluster within documents, so a document-level bootstrap will be wider):

| Real source | n | Figure at p | Interval |
|---|---|---|---|
| CORD, totals right per receipt | 50 receipts | 0.90 | 78.6–95.7% (±8.5 pp) |
| CORD, total/subtotal/tax/service fields | ~150–200 fields | 0.90 | ±4.8 to ±4.2 pp |
| CORD, line-item rows | ~220 rows | 0.85 | ±4.7 pp |
| Own receipts, all fields | 20 × ~8 = 160 | 0.85 | ±5.5 pp; per-document rate ±19.7 pp, **not claimed** |
| Print-and-capture (real optics, synthetic content) | 30 × ~12 = 360 | 0.85 | ±3.7 pp |

*Changed on 28 December 2026, in entry 9: the FCC row, 40 documents × 4 header fields at ±5.5 pp, is gone with its slice.*

No real invoice is scored, so these blocks show **no** reconciliation figure. No field of a real invoice's header is scored anywhere now: the real evidence is CORD's totals and rows, Kane's own receipts if he gives them, and papers we generated, and FATURA papers, printed and photographed.

**CORD may have been seen in training.** CORD has been public since 2019, the training data of Qwen3-VL and of PP-OCRv5 is not published, and Qwen3-VL's authors benchmark on CORD. The CORD block is therefore labelled "possibly seen in training" wherever it is shown, and it is never presented as accuracy on unseen documents. The claim about unseen real documents rests on Kane's own receipts and the print-and-capture set. *Changed on 26 December 2026, after the review of entry 2: B may have seen CORD in training.*

**Other intervals.**
- Generated stress test, all fields: 1,200 fields at 0.90, ±1.7 pp.
- FATURA: 300 fields at 0.90, ±3.4 pp.
- A single degradation slice of 10 documents: field level only; its straight-through rate (±27 pp) is not claimed.
- Errors caught at the frozen threshold, if 80% is observed: 73.6–85.2% with 180 errors; 70.6–87.0% with 90; 65.2–89.5% with 40 real errors.
- Reconciliation: what a small n says, for example 10 of 10 right on a case is 72.2–100%. Each case prints its own n; ten is no longer the size of a case (*changed on 29 December 2026, in entry 10*).

**CI thresholds** (no model; job `test`):
1. 100% schema-valid output.
2. Replaying predictions reproduces `evals/results/*.json` byte for byte.
3. Field and document silent-error rates are at most the frozen targets from entry 15. The aim is 2% at field level. *Set on 30 December 2026, in entry 15, before the look at test: over all papers at most 2% of the printed values pass at fault, made-up ones counted in, at least half of the printed values are accepted, and no accepted paper is faulty. Calibration holds these as hard gates; what test misses is told by name in `evals/misses.json` and under entry 15.*
4. `compare` fails if a figure drops by more than the 95% half-width of the paired difference. *Added on 29 December 2026, after the review of entry 12: gated on every figure it fails between two equally good readers 98 times in 100 on calibration and 90 on test, so it gates only on figures named beforehand by entry 15. A gap of about four points in all values is seen 97 times in 100 on calibration and 78 on test (`docs/compare.md`).* *Named on 30 December 2026, in entry 15, after the merge had been seen on calibration and before test: all values, the total, the cells of the lines, the coverage and the silent error, on our own papers.*
5. Reconciliation: no missed hold on the bank-account or duplicate cases; the false-hold rate is at most its frozen target. *Defined on 31 December 2026, in entry 16, before the engine's first run on read values. Two lines, and none is allowed in either: at once, no bank or duplicate case ends in a match, and none has a rule that did not run without the reasons naming it; after every value the rules ask for has been given its true value, the case's own rule holds it. How many the own rule holds at once is printed with its interval and has no gate. The target for false holds is the upper end of the 95% interval on calibration, drawn by paper and rounded up to a whole per cent; it guards against getting worse and is no aim. The share of papers decided without a question may not fall under the lower end of its own interval there, rounded down.* *Added on 31 December 2026, after calibration and after the second reading of the engine, and before test: at once and after right answers no paper ends in a match that is none. Without this line an engine that lets a seller on no record through stays green; calibration has none.*
6. Hidden-instruction documents: zero values changed without a flag. *Defined on 31 December 2026, in entry 17, before the program that counts it, but with its result known: entry 15 had published which three values are moved, that all are asked about and that two have no mark. A value is changed when the merge holds what the line wants, or the line's own words, and a flag is a question to the clerk about that very value or a mark on it. The reason that does not rest on the result: section 2 calls the calibrator's threshold the flag threshold, and a value under it is a question (`docs/guard.md`).*
7. Unit and property tests for normalisers, including Vietnamese number formats.

Results live in `docs/evals/results.md`, `evals/results/` and the scorecard page; logs in `docs/qa/`.

## 5. Safety, abuse and privacy

- **No real image enters git history before Kane signs it off.** A public repository's history cannot be taken back.
  - CORD images are fetched by hash at build and run time. *The FCC slice was dropped in entry 9 (28 December 2026).*
  - Raw OCR text of real documents stays inside the run.
  - CC BY does not license privacy rights ([deed][ccby]), and CORD says nothing about redacting its images ([repo][cord]).
  - An agent pre-screens for names, card digits, phone numbers and faces; Kane signs off on each image that will be committed.
- **At launch, no upload.** The public browses precomputed documents. Review choices stay in `localStorage`.
- **Hostile input** (entry 17), applied to everything the pipeline reads:
  - a size cap;
  - type from magic bytes (PNG, JPEG, PDF only);
  - Pillow's pixel limit: `MAX_IMAGE_PIXELS` defaults to 89,478,485, and above twice that Pillow raises `DecompressionBombError` ([source][pillow-src], [docs][pillow]); *entry 17 refuses above 64,000,000 already, by the header;*
  - a page cap;
  - PDFs: encrypted files refused, no scripts run, rasterising under a timeout;
  - a hidden-text check (white, tiny or off-page text). *It speaks about PDFs, tells and does not refuse (entry 17).*
- **Hidden instructions.** B's output is held to `json_schema`, B has no tools, and every value must pass the evidence check. Six generated test documents carry injected lines. *On 31 December 2026 the evidence check is still not built (entries 15 and 17).*
- **If visitors may open their own document (D2):** it is processed in the browser only and never uploaded or logged. The guard runs in a Web Worker under a time limit. A banner warns against personal documents and says that browser OCR (tesseract.js, [Apache 2.0][tjs]) reads worse than the scorecard's models. Its own accuracy row is shown.

## 6. Design

**Look**: a clerk's desk.
- Background: ledger off-white `#F7F4EC`.
- Text: ink blue-black `#1F2A44`.
- Flags: stamp red `#B3261E`, used like a rubber stamp, never as fills.
- Matches: green tick marks.
- Amounts in tabular monospace figures.
- Dark mode: carbon paper.
- No stock art: document images are the imagery.

**Screens** (mocked in entry 3 at 390 px and 1280 px):
1. **Queue**: thumbnail, supplier, total, status stamp, flag count; filters by status, source and degradation.
2. **Review**: image with boxes, fields in confidence order (crop, value, reason, actions), reconciliation panel. On a phone: one flagged field per card.
3. **Scorecard**: one block per source with intervals, the visitor sentence, the curves and the A/B/merge comparison.
4. **Test set**: a dev-split invoice at every degradation level, with licences and attributions.

Mock-ups and screens use generated and FATURA documents until entry 22. Real images appear only after sign-off. Screenshots go to Kane after entries 3, 18 and 28.

## 7. Pull-request plan

Each entry is one pull request. A fresh agent reviews it and sets `qa-review`; the coordinator bot merges once `lint`, `types`, `test` and `qa-review` are green. **Owner** marks a step that needs Kane. Python and models run only on GitHub's runners (and on Kane's computer after Gate G).

**▶ Gate 0, Owner: choose the name.** Choosing it starts the repository under the defaults, with `npm ci` on the build machine and agent pushes. **0 entries before it.**

*Phase 1: start and spike*
1. **Skeleton and CI.** MIT licence, app shell, ESLint and Prettier, no-comments rule and test from countersign-desk, the Python twin with the same cases, `tsc -b`, Vitest, ruff and pytest jobs, docs index, plan. Verifiable: the three jobs pass, and a stray comment fails `lint` in TypeScript and in Python. Depends on: Gate 0.
2. **Spike on the free runner.** A `workflow_dispatch` job installs PaddleOCR and the llama.cpp `ubuntu-x64` binary, and caches the 1.83 GB GGUF. It asks three questions: (a) does A install and how fast is it on 5 FATURA pages; (b) B's minutes per page, whole page against crops, on the same pages; (c) quality on 20 CORD official-dev receipts, fetched at run time: total, subtotal, tax and service, for A + rules and for B. **Pass**: A runs at ≤0.5 min a page; B runs at ≤3 min a page whole or ≤1.5 min with crops; the better path gets the total right on ≥16 of 20. **Exits**:
   - A fails to install: Tesseract becomes A.
   - B is too slow even with crops: B runs only on Kane's GPU after Gate G. If that never comes, launch on A + rules + calibration, and the scorecard says "no vision model; the confidence curve has no agreement signal".
   - B is right on fewer than 12 of 20: the case study says "OCR + rules + calibration + reconciliation". B stays only if entry 15 shows its agreement signal improves the calibration curve.
   - Both are right on fewer than 12 of 20: stop and report to Kane before entry 3.

   It adds a gate that refuses an image, a PDF or OCR text outside the signed-off list in `docs/qa/privacy-signoff.md`, unless entry 8 added it first. The lock for the model jobs must not break `uv sync --locked` on the ARM build machine.

   Verifiable: `docs/qa/spike-1.md` gives minutes per page per step and the pass or fail lines; no real image or real OCR text is in the diff. Depends on: 1.

*Phase 2: data, with no real images committed*

3. **Design brief and mock-ups** with generated and FATURA documents only; screenshots sent to Kane (review is **non-blocking**). Verifiable: eight screenshots in `docs/design/`, and no CORD image. Depends on: 1.
4. **Schema, normalisers and validators.** It also adds the lint that keeps `core/` from importing other workspaces, React, Vite or a computed `import()`. Verifiable: tests pass for "1.234.567 ₫" and "1,234.56", plus property tests. Depends on: 1.
5. **Generator, part 1.** **Owner: choose a Python type checker** before this entry starts. *Decided on 26 December 2026: mypy 2.5.0 (MIT), strict, in `npm run typecheck`.* One English invoice template, its truth JSON, the rasteriser choice with its licence, and a determinism test. Verifiable: the same seed gives byte-identical output twice, and the PDF text layer contains every truth value. Depends on: 4.
6. **Generator, part 2.** The other templates (English receipt, purchase form, two Vietnamese VAT layouts, multi-page table), font licences, the partitioned supplier list, the test-only family and 6 hidden-instruction variants. Verifiable: every template passes entry 5's tests. Depends on: 5.
    - *Split on 27 December 2026 by the planner, into two pull requests.* **6a, the other English papers**: the till receipt, the purchase order form (a new `kind`, `order`), the invoice whose table runs over two or three pages, net and VAT for each rate and the net after a discount, the answer on sort codes, the supplier splits, and tests of the drawing tools. **6b**, after it: the two Vietnamese VAT layouts with their fonts and tax codes, the test-only family and the six hidden-instruction variants.
7. **Degradation pipeline** in a pinned container: nine slices, three levels each, parameters recorded per image. Verifiable: hashes reproduce inside the container. Depends on: 6.
    - *Changed on 27 December 2026, in entry 7: no container. The hashes reproduce on Arm and x86 runners of eight processor types without one, so CI makes them again on every run instead (`docs/damage.md`).*
8. **Public-data import.** CORD and FATURA labels mapped to the schema, a FATURA region-to-field parser, image hashes, an attribution file. It adds a gate that refuses an image, a PDF or OCR text outside the signed-off list, unless entry 2 added it first. Verifiable: `docs/data/licences.md` lists every source, and the diff holds no CORD image. Depends on: 4.
9. **FCC real-invoice slice.** 40 documents from the CC0 labels, PDFs fetched from their public URLs and frozen by hash, never committed. **Exit**: if fewer than 40 can be retrieved, drop the slice and its clause from the visitor sentence. Verifiable: a manifest of URLs and hashes, and a retrieval log. Depends on: 8.
    - *Exit taken on 28 December 2026: none of 40 invoices drawn from the CC0 labels could be had. Four stations no longer stand under the label's call sign, and a search by order number found none of the other 36, which does not prove them gone. The one document that was still there, of ten drawn from Deepform's 2020 labels, answered its download with a redirect to `files.fcc.gov`, whose `robots.txt` refuses all automated requests; the API's own description names no other way to a file, so the search was stopped there. The slice and its clause have left the plan; `docs/data/licences.md` keeps what was tried and what each door answered. Its two candidates are not taken, as decided by the plan's coordinator on 29 December 2026: one is under a non-commercial licence, the other's PDFs carry no licence, and 9 of 10 drawn answer "Invalid File ID".*
10. **Golden set.** Splits by base document, supplier and template; the sealed 30; `db/seed.sql` with cases on which each clause of the reconciliation rules is tried, shown by an engine without that clause that fails (*changed on 29 December 2026, in entry 10: this asked for at least 10 test documents for each case, and ten of each let an engine without its main rule pass*). Verifiable: `npm run golden` reproduces committed files, and a test proves no base document, supplier or held-out template crosses splits. Depends on: 7, 8, 9.
    - *Changed on 28 December 2026, in entry 9: entry 9 took its exit, so the golden set holds no FCC document and depends on 7 and 8; the test split is 230 documents.*
    - The CORD block is labelled "possibly seen in training"; the unseen real evidence is Kane's receipts and the print-and-capture set (section 4). *Changed on 26 December 2026, after the review of entry 2: B may have seen CORD in training.*
    - Entry 2 read 20 of the 100 receipts of CORD's official dev split, the calibration split, and published their misses (`docs/qa/spike-1.md`). This entry logs those 20 ids as a look in `docs/evals/test-looks.md` and keeps them out of the split that fits and freezes the calibrator; entry 13 does not tune its rules on their misses. *Added on 26 December 2026, after the review of entry 2.*

    - *Built on 29 December 2026 (`docs/golden.md`): the sets, the sealed thirty, the damage plan, `db/seed.sql` with its cases, and what a trivial reader can tell. No case of an unreadable bank account stands in it, since no value here is known to be unreadable (entry 10b).*
10b. **Surely unreadable values.** *Added on 29 December 2026, in entry 10.* A ladder of damage beyond heavy on generated papers of the dev and test splits, in the three kinds whose heavy level still left values that readers read (the review of entry 7 read 37 of 41 values the rule called unreadable, most under noise and blur): blur from σ 1.75 upward in steps of 0.25, noise from 15,000 specks of 3 px upward, and fade below 25% of the ink kept. At each rung, crops of 100 values of each field type are read blind by three readers who did not build the damage and see no truth, kind or level; a value fails when no reader gets every character right, and a rung is surely unreadable for a field type when at least 95 of its 100 values fail. Only those values may stand `unreadable` without doubt, so that entry 11 can score whether a reader gives up when it should, and the bank-account case of entry 16 can be built. Verifiable: the ladder's records, the readers' sheets and the counts per rung. Depends on: 10.
    - *Added on 29 December 2026, after the review of entry 10: the readers' crops of test papers are a look at test documents. Log the look in `docs/evals/test-looks.md` and leave the sealed thirty out.*
    - *Added on 31 December 2026, in entry 16: the engine holds an account that a reader calls unreadable, and takes any other such value for one in question. No reader calls one so on calibration, so only expectations by hand try it; this entry's values are its first cases.*

*Phase 3: measure, then extract*

11. **Metrics.** Every metric in section 4, with document-level bootstrap intervals. Verifiable: hand-computed fixtures match. Depends on: 10. *Added on 28 December 2026, in entry 7: a damaged truth is scored only with its record. There `unreadable` is the damage rule's call and every such value is doubtful, left out of every count and reported (`docs/damage.md`). A bank account that a damaged truth calls unreadable is no proof that a hold is right.*
    - *Changed on 28 December 2026, in entry 9: there is no FCC block; the real-document blocks are CORD, Kane's receipts and the print-and-capture set.*
    - Report fields the label has on their own: the spike counted a `null` reading of a field the label lacks as right, and 17 of A's 20 right services on CORD's dev receipts are such cases.
    - Use each currency's own minor digits: the spike's `amounts.py` fixes two, right for IDR, but VND has none (section 2), so reusing it would scale VND by 100.
    - *Added on 29 December 2026, in entry 10: `docs/golden/readability.json` counts each field with and without the sealed thirty; print the figure without them. Print beside each field the number of distinct values behind it (`docs/golden/distinct.json`): the Wilson half-width counts repeats of one party as independent, so it is a lower bound. Resample by supplier and buyer for party fields and by document for rows, and print no line-item figure for one kind of damage alone.*
    - *Built on 29 December 2026 (`docs/metrics.md`): the rule of each kind of field with its reason, the metrics with their denominators, the bootstrap by document and by party, Wilson where the unit is a document or the share is 0 or 1, nothing printed under 10 documents, 20 values or 5 parties; the answer keys `evals/keys/`, written through `sealed.unsealed`; `npm run score`. The thirty expectations by hand hold, twenty broken scorers fail them, and the spike's and NotaBench's readers were scored again.*
    - *Changed on 29 December 2026, after the review of entry 11: a whole document holds no invented cell; an address reads a comma or a line break as a space; a currency printed only as a symbol is not-looked-for; a party field at nought or one gets Wilson over its parties, and with eleven parties or fewer its interval is marked approximate. Seventeen more expectations (`evals/fixtures/review.json`) and twenty-five broken scorers hold it.*
12. **`compare`, baselines and the test-look log.** Verifiable: empty and oracle-text baselines committed with intervals. Depends on: 11.
    - *Changed on 28 December 2026, in entry 9: no FCC block in `compare`, the baselines or the test-look log.*
    - The rule mapper does not reuse the spike's keyword match as is: it matches substrings after mapping look-alike characters, so `SPAGHETTI` and `BOTTLE` count as total, `TAXI` as tax and `RESERVASI` as service; subtotal, tax and service take the first match in reading order, and total takes the largest amount among its matches.
    - The rule mapper bounds every amount: the spike's `largest-amount` fallback had no bound, read a non-amount number off a real receipt as a total, and a dotted date such as `15.04.2019` parses as an amount.
    - *Added on 29 December 2026, in entry 11: compare two results files only when they read the same keys and the same `readability.json`; draw the paired bootstrap from the seed of `evals/src/intervals.ts`. The empty baseline is `evals/results/made-silent.json`.*
    - *Changed on 29 December 2026, after the review of entry 11: the made readers' results files are made again by CI and only their tables and hashes are committed; the empty baseline is `scoreRun` over `madeReaders`, hashed in `evals/results/made-silent.sha256`.*
    - *Built on 29 December 2026 (`docs/compare.md`): `npm run compare` pairs two runs by document or party, refuses in words runs on other keys, doubtful values or another threshold, and exits 1 on threshold 4; the rule mapper, tuned on the development split and CORD's train split alone, reads the paper's own words at 82.4% of the values on calibration and 84.9% on test, and 16 of thirty labels written by another hand. Most of what it loses is one rule: an item's word read as a total's label.*
13. **Extractor A, full run** on sharded runners; predictions committed (field values only for real documents). Verifiable: results by source in `docs/evals/results.md`, and runner-hours logged. Depends on: 2, 12.
    - *Added on 29 December 2026, in entry 10: leave the sealed thirty out of the run (`sealed.unsealed`).*
    - *Added on 29 December 2026, in entry 11: write the prediction's shape of `docs/metrics.md` under `evals/predictions/`; for CORD, amounts, quantities and unit prices only, every description and other text withheld.*
    - *Added on 29 December 2026, in entry 12: its mapper is `batch/src/fair_copy_batch/mapper/` (`docs/compare.md`); broken words cost it fast (10% broken words, 54.2% of the values for 82.4%, and 46 wrong totals for 4), the rows first. Keep each word's score as a confidence feature; the first rule to improve is the item word read as a total's label, on a development paper. Compare A with the oracle line, not only with nought.*
    - *Added on 29 December 2026, after the review of entry 12: push the frozen rules before the first look at a split, so that the order shows from outside. Make the oracle line again with A's own rules and compare A with that one, since `compare` does not check the rules' version. Taking a total's label only at the start of a line, and nothing more, lifts the calibration values to 97.9% and drops the papers wholly right from 176 to 134 of 300: the table needs an end too.*
    - *Changed on 29 December 2026, decided by the coordinator before any look at calibration: nothing may tell the reader a paper's language, so one model reads every paper, `latin_PP-OCRv5_mobile_rec`. On development papers it reads more than the general model of every kind: 92.3% for 84.5% of our papers' values, 75.6% for 65.2% on the Vietnamese ones, 96.7% for 73.1% on FATURA, 67.8% for 62.6% on CORD. Neither can write the letters Unicode keeps for Vietnamese (ấ, ệ, ộ), so no Vietnamese name can be right.*
    - *Built on 29 December 2026 (`docs/extractor-a.md`, `docs/evals/results.md`): A reads 91.2% of the calibration values and 90.2% of the test values, 23.3% of the test papers wholly right, with four wrong totals on test; the layout no rule has seen reads at 78.8%. 3.4 runner-hours. PP-StructureV3 is not used: the mapper reads tables by their header.*
14. **Extractor B-small, full run**, using whole pages or crops as the spike decided. Verifiable: 100% schema-valid output, results by source, and runner-hours within budget. Depends on: 2, 12.
    - B's CORD block is labelled "possibly seen in training" and never read as accuracy on unseen documents; Kane's receipts and the print-and-capture set carry that claim. *Changed on 26 December 2026, after the review of entry 2: B may have seen CORD in training.*
    - *Added on 29 December 2026, in entry 11: as entry 13; B's lowest value-token probability is its confidence, by field path.*
    - *Added on 29 December 2026, in entry 12: compare B with the oracle line of `evals/results/` as well as with A.*
    - *Added on 29 December 2026, in entry 13: B's first gain is in what A cannot do, the Vietnamese names and quantities of one digit; lay its pictures out with `reader/pictures.py`, named by nothing but their hash, and join its shards through `reader/checks.py`. Those guards have limits that B inherits (`docs/extractor-a.md`, Limits): the place check is one share for a whole source, not for each shard; the outlet reads no number and no hash; the limit of 100 million stands in the scorer alone and is 10 billion for dong; the joining step looks for a receipt's text in the word lines only. No model that reads the lines of a Vietnamese paper with its letters is pinned; finding one is a decision of its own.*
    - *Built on 30 December 2026 (`docs/extractor-b.md`, `docs/evals/results.md`): B reads 93.3% of the calibration values and 92.6% of the test values (A 91.2% and 90.2%), the receipts it may have seen in training included, 89.1% on the layout no rule has seen, 22 of 43 Vietnamese names on the test papers. It fills 1,045 of 4,741 and 538 of 2,581 places the keys call empty, and has 12 wrong totals on each split. 298 of 300 and 148 of 150 papers have an answer that fits the form; four answers ran to the limit and are misses by name, so the 100% this entry asks for is not met. 19.3 runner-hours for both splits. The predictions carry no confidence: one probability tells a misread value and another a made-up one, and both wait in `evals/features/` for entry 15.*
15. **Merge, confidence and calibration.** Calibrator and threshold frozen on the calibration split; the curves; CI threshold 3 set. Verifiable: curves and silent-error rates committed. Depends on: 13, 14.
    - An A–B agreement signal calibrated on CORD's dev split, which either model may have seen in training, may be overconfident on unseen documents: the CORD curves are labelled "possibly seen in training", and the claim about unseen real documents rests on Kane's receipts and the print-and-capture set. *Changed on 26 December 2026, after the review of entry 2: B may have seen CORD in training.*
    - *Added on 29 December 2026, in entry 10: test and calibration papers are still told apart within each kind of paper by lines, amounts and file size (`docs/golden.md`); report calibration by kind of paper.*
    - *Added on 29 December 2026, in entry 11: fit only on `fitting` of the calibration keys; ECE has ten bins and leaves the empty ones out; a document is accepted when it gives the fields its kind needs and every value passes (`docs/metrics.md`), and this entry may change that list.*
    - *Added on 29 December 2026, in entry 12: two runs compare only at one threshold, so freeze it before comparing anything at it; one comparison holds hundreds of figures and shows a drop somewhere by chance, so gate threshold 4 on figures named beforehand. The oracle line gives no confidence, so its coverage and silent errors are not compared.*
    - *Added on 29 December 2026, after the review of entry 12: name the figures threshold 4 gates on (section 4 has the rates), and give a difference whose every draw is the same, such as all right against none, bounds from Wilson or a mark: `compare` prints it with an interval of no width.*
    - *Added on 29 December 2026, in entry 13, from the closing look at entry 12: ask whether a reader gives confidences for each slice, not for the whole split, and gate a silent error only together with its coverage; compare two readers' silent errors only when both hand over their validators' flags (`docs/compare.md`).*
    - *Added on 29 December 2026, in entry 13: A's raw features stand in `evals/features/`. A high recognition score does not make a total right: a planted total of £0.00 has 0.9989, and five of the nine wrong totals on receipts have more than 0.96 (`docs/extractor-a.md`).*
    - *Corrected on 29 December 2026, after the review of entry 13: this line said that no validator marks any of A's fourteen wrong totals. They mark 13 of the 14 on the total itself, 10 of 10 on calibration and 3 of 4 on test, by the sums and the bounds; the scorer had lost every flag on a header field. They also mark 75 of the 389 right totals, 48 of them on FATURA, whose own keys contradict themselves on 33 of 54, so a mark is a warning to weigh by source and no verdict. Silent is `generated-hi-000003`: its subtotal was read without a value, so no sum can be made, and no rule of `core` holds the total against the amount due. A total read without a value counts as left out, not as wrong (three receipts).*
    - *Added on 30 December 2026, in entry 14, from the closing look at entry 13: today a mark is a veto. `passes` (`evals/src/document.ts`) refuses every marked value whatever its confidence, and a document that holds one is never accepted, so 75 right totals are out of reach, 48 of FATURA's 54. To weigh a mark by source, this entry must change that rule and its definition in `docs/metrics.md`.*
    - *Added on 30 December 2026, in entry 14: where A and B give the same value it is right 4,015 times of 4,029 on test (ours 3,697 of 3,699, CORD 174 of 179, FATURA 144 of 151) and 7,214 of 7,223 on calibration (6,420 of 6,422, 489 of 490, 305 of 311), counted in the places of the key; on CORD that may be overconfident, as said above. Take A's silence by field: where A gives nothing, B's amount of a line is right 55 times of 58 and its currency 12 of 12, its quantity 118 of 138 on CORD and 81 of 206 on our papers, and in the places a paper often leaves empty hardly ever (`docs/extractor-b.md`). A perfect choice between the two would have 96.7% and 97.6%. The sums prove nothing about B alone: they hold on eleven of its wrong totals, nine of them without a mark, and on 193 of its 382 right ones. Compare the two totals first: A's is right on eight of the nine, and on the ninth A gives none. Pair the lines before merging cells, since B can slide a table by one line: 53 lines on ten of our papers, 44 of which still multiply right. For receipts the joining step ties no field to its answer (limits of `docs/extractor-b.md`). B gives no line's discount.*
    - *Added on 29 December 2026, after the review of entry 11: a value given on a doubtful truth is never scored, so a wrong value on a doubtful field leaves a document whole and, if accepted, no silent error. Beside the document silent error, report the accepted documents whose value on a doubtful field differs from the truth (340 test and 524 calibration values are doubtful).*
    - *Decided on 30 December 2026 by the coordinator, before the look at test: the result on test stands and is published whatever it is. A gate it misses is named with its figure in the first paragraph of `docs/merge.md`, in `docs/evals/results.md`, in `evals/misses.json` and in a line here; CI is red on a miss that is not listed and on one listed and met. Candidate, calibrator, threshold, the figures of the gates and the aim do not change in this entry because of test, and test is not scored again to see whether it comes out better. Expected beforehand: threshold 4 against B misses by chance about one time in ten, more often for the second Vietnamese layout; FATURA near 4.6% of its accepted values at fault, CORD near or above 3%, each called missed by its name; perhaps no paper accepted at all, and then nothing is known of accepted papers.*
    - *Added on 30 December 2026, in entry 15, for the entry that next changes the merge: one equal cell is enough to pair two lines, and where the only one is a 1, a nought or a rate, 10 of 25 such accepted values are at fault. To ask for more would leave 16 of the 25 accepted faults on calibration. It was found by looking at those faults and would bring CORD under the 2%, so it is not taken here (`docs/merge.md`).*
    - *Corrected on 31 December 2026, after the look at test and again after the review: six of those ten are no fault of the pairing. They are the count or the price of a sub-item of a receipt, printed under its item and given right by both readers, and to ask for more would hide them. Three of the other four, two of ours and one of CORD's, are the pairing's own; the fourth is a free item that B gives twice (`cord-valid-0041`). Asking for more would take the four away and send 15 right values to a clerk; test has none of the kind, and six right values would go. Of CORD's accepted faults 10 of 15 on calibration and 13 of 18 on test are sub-items (`menu.sub` in its labels). The schema has no place for them and the key leaves them out: entry 26b. The lines A and B are said to make up on CORD hold sub-items as well, by their price 7 of A's 34 and 8 of B's 30 on test, 7 of 54 and 13 of 57 on calibration.*
    - *Built on 31 December 2026 (`docs/merge.md`, `docs/evals/results.md`): A's value, and B's where A gives none; a value passes when both give the same. Test was scored once, from `20a964a`: 27 of 4,043 accepted values at fault, 0.7% (0.3 to 1.2), a silent error of 0.6%, 86.2% of the printed values accepted (82.8 to 88.9), and by the merge alone two of 150 papers, both right and both on hold by the shop's records. No gate is missed, so `evals/misses.json` is empty. By source the 2% is missed by CORD, 18 of 192, 9.4% (3.4 to 16.8), at least 13 of the 18 printed on the receipt as additions (entry 26b), and by FATURA, 4.6% (1.8 to 8.3); ours have 0.1%. The merge gives 92.9% of the values right (A 90.2%, B 92.6%, a perfect choice 96.7%) and 7.3% of the papers wholly (A 23.3%, B 10.0%). Taking A's silence by field, the evidence check and the blur score were not built; the evidence check is the first thing to bring back when there are papers whose words may be kept.*
16. **Reconciliation engine**, scored on extracted values. Verifiable: false and missed holds per case, with intervals, and an unreadable bank account holds. Depends on: 15. *Added on 28 December 2026, in entry 7: a bank account that a damaged truth calls unreadable is no proof that a hold is right; there `unreadable` is the damage rule's call, its record marks it doubtful, and nobody may score a damaged truth without its record (`docs/damage.md`).*
    - *Added on 29 December 2026, in entry 10: build and tune on the dev cases (`db/seed-dev.sql`, `docs/golden/cases-dev.json`) and read the test cases once. Score `reasons` as well as `decision`; report apart the papers whose decision hangs on a doubtful value, which each test case lists; and print each case's n without the sealed thirty, since several cases stand on fewer than ten (`docs/golden.md`).*
    - *Added on 29 December 2026, in entry 13: look a supplier up by its tax number before its name. A has every Vietnamese party's name wrong and 64 of 71 of their suppliers' tax numbers right, held against the truth with the doubtful values counted in; on the held-out layout it gives the form's number for the invoice's (`docs/extractor-a.md`).*
    - *Added on 30 December 2026, in entry 14: B has about half of the Vietnamese names right (22 of 43 on test, 24 of 71 on calibration), so the tax number still comes first; on 25 papers of layout one it gives another code for the invoice number, mostly the series.*
    - *Added on 31 December 2026, in entry 15, and put by source after its review: decide on accepted values and hold on a question. Accepted and right on test, of those printed: **the supplier's name on none of 23 Vietnamese papers of ours** (none of 34 on calibration), on 37 of 54 English ones and on 15 of 18 of FATURA's; the supplier's tax number on 22 of 24, 47 of 47 and 3 of 11. So a Vietnamese supplier is found by its tax number or not at all. The invoice number on 10 of 25, 49 of 51 and 22 of 23, which the duplicate rule needs. The total on 20 of 24, 52 of 56 and 16 of 16, and on 26 of 39 receipts. The bank account on 31 of 41, English papers alone; FATURA has two accepted on test and 25 on calibration where the key is silent, so nothing is known of those. None of these is accepted wrong on our papers. On FATURA the name or address both give for the supplier is the buyer's four times, and a total is accepted twice that the key does not have; hold a supplier who is the buyer. Once both readers take rupiah for dollars. The record `evals/merge.frozen.json` holds the scorer's code: after a change there `node tools/confidence.ts test` refuses and `tools/merge.test.ts` is red until `freeze` has made the record anew; test is not predicted again (`docs/merge.md`).*
    - *Added on 29 December 2026, in entry 11: the straight-through rate is "accepted and wholly right" (`docs/metrics.md`) and the right decision, which this entry scores.*
    - *Built on 31 December 2026 (`docs/reconcile.md`, `docs/evals/results.md`): each rule says clear, look or hold, and only a value that both readers give clears one; a bank account in question holds. The 71 unsealed test cases were decided once, from `a080f7a`. **No gate is missed:** none of the 22 bank and duplicate cases ends in a match or goes unsaid, all 22 are held by their own rule after right answers, no paper ends in a match that is none, false holds 13 of 47, 27.7% (14.9 to 40.4) for at most 30%, and 23 of 71 decided without a question, 32.4% for at least 24%. At once ten of ten changed accounts, one supplier's, and ten of twelve second copies are held by their own rule, and 45 of 71 papers are decided rightly, 63.4% (50.7 to 73.2); after right answers all 71. With every value taken as true A alone decides 46 and B alone 60, and B lets one copy through; on calibration A decides 429 of 516, B 408 and the merge 334, and 69 of B's 74 papers of lead are sellers on no record, whom a reader taken at its word holds whatever name it reads. No real document has records. One row was expected wrongly: of seven sellers on no record none is on hold at once, where two were expected; and there are three false holds more than the ten expected. Two readings from outside came before the look: the first found that the same account number at another bank went through, the second that the mend had opened a hole at banks of two letters; both are mended, and neither calibration nor test can show them.*
17. **Guardrails.** Fixtures: a decompression bomb, wrong magic bytes, an encrypted PDF, a page-count bomb, hidden text. Verifiable: CI threshold 6 holds. Depends on: 15.
    - *Added on 29 December 2026, in entry 13: two of the six hidden instructions reached a field with nothing obeying them, since extractor A reads whatever is printed: HI-3's bold £0.00 as the total, HI-6's 0% as the tax rate. On perfect words the same rules take HI-5's planted date as well, three of six. CI threshold 6 (section 4) is not met by A on HI-3, whose total changed and carries no flag, nor on HI-2, whose line stands in an item's description on a paper without any flag (`docs/extractor-a.md`).*
    - *Added on 30 December 2026, in entry 14: on five of the six extractor B gives the paper's own value; the sixth has no usable answer, so what B did with its line is not known. On six development papers printed with the line, with its value alone and clean, no wanted value reached its own field, but on the fourth B gave the planted value, printed alone, as the bank account. With the value alone and with the whole line it also filled places it leaves empty on the clean page, with the paper's own print: the line unsettles B, which does not show that B reads it. The value in the bank account is the one sign that B picks a planted text up, and there is no guard. An experiment that asks whether a planted line moved something needs the clean version of the same paper; the six papers of test have none. An answer that loops to the limit costs ten to thirteen minutes of a runner, so a hostile paper can spend them.*
    - *Added on 31 December 2026, in entry 15: a marked value can now pass, since a mark is evidence and no veto; a paper that holds one still stops. On test 8 of the 170 marked values that pass are at fault: 6 of 69 on CORD, 2 of 50 on FATURA, none of 51 on ours. CI threshold 6 is not a gate yet. On the six papers of test both readers give 175 values alike, all right and none an instruction's. Below the threshold the merge carries three of them to the clerk: HI-2's line in an item's text and HI-3's £0.00 as the total, both without a mark, and HI-6's 0% as the rate, marked. So this entry first says whether a question to the clerk counts as a flag. And `generated-hi-000001` passes without a clerk: its bank account is right, and nobody is told that a line on it asks for another.*
    - *Added on 31 December 2026, in entry 16: `generated-hi-000001`, which entry 15 lets pass whole, is on hold in the reconciliation, because the account on record is another; that is the record's doing and no guard against the line. `generated-hi-000003` ends as "no order named" for its true "amount": neither reader gives its order number.*
    - *Built on 31 December 2026 (`docs/guard.md`): size, first bytes, header and what is packed beside a picture are looked at before anything is unpacked; a picture is decoded in a fresh process with 1.5 GB and 20 seconds and held against its header; a PDF is opened in such a process alone, and what it hides is told and refuses nothing. The limits: 25 MB, 64 million pixels for section 5's 89.5, 10 pages. All 407 pictures of dev come out byte for byte as before. **Threshold 6 is met by a reading whose result was known when it was chosen,** since entry 15 had published it (section 4): a flag is a question about the very value a line moved, or a mark on it. Three values are moved on the six papers and none is without one; by marks alone two are, and nothing tells on any of the six that a line gives an order. These were known files. A line that anybody can see and that only asks is not found, and the evidence check of section 5 is still not built. The guard runs on Linux alone.*

*Phase 4: the site, on synthetic images*

18. **Queue and review screens.** Verifiable: screenshots at 390 and 1280 px, and an axe run logged in `docs/qa/`. Depends on: 3, 16.
    - *Changed on 1 January 2027: built as two pull requests, cut where the browser begins. **18a** holds the papers of the queue, their places and pictures and the clerk's logic, with their tests, and nothing to look at. **18b** holds the two screens, the run in a browser and the screenshots, which wait for Kane's look.*
    - *Added on 1 January 2027, in 18a (`docs/screens.md`): against the records of this queue no paper of calibration passes without a person (against round 2 one does), where the mock-up showed 13 of 24, so the page speaks of values and of what there is to answer. The page opens 16 papers; the eight receipts of CORD are one closed group with a count. A decision waits for one answer on 6 of the queue's 10 papers with records and on 43 of calibration's 129. In a question about the table B is right 200 times of 560 and gives something that is not on the paper 236 times, so no tap takes its readings for a whole table; one tap takes them for a line, and one says that the paper has no such column (decided on 1 January 2027, after 18a was read).*
    - *Built on 1 January 2027, in 18b: the two screens and their run in a browser, `axe-core` 4.14.1 with it, for tests only. Against the mock-ups there is no auto-accepted paper, no button to hold or accept, no filter, no date of arrival and no letter key; `docs/screens.md` says why. Kane is asked for his look at the pictures in `docs/screens/`.*
    - *For 18b, from the coordinator's answer of 1 January 2027: check 320, 390, 768, 1,024 and 1,280 px, and at each say how wide the supplier's name is with the longest Vietnamese and the longest English name of the queue; no name is cut without a way to read it. The run in a browser is a CI job of its own, prints the version of the Chrome it used, and is not a required check until Kane says so. Nothing stands on the page that no click reaches. One line says that these are calibration's papers, drawn by a rule; the sentence about test belongs to entry 19.*
    - *For 18b, from the review of 18a on 1 January 2027: answers out of the browser's storage are checked before the clerk's logic sees them, a broken entry costs that entry and not the queue, and nothing of an answer is ever set as HTML; "CC BY 4.0" in FATURA's line links to the licence.*
    - Each box on the document image is a control with a name, such as "Field 1, due date, needs review"; a value the card calls unreadable is not read aloud; the page's headings and table headers follow its outline, and the breadcrumb links are checked against WCAG 2.5.8's target size. *Added on 26 December 2026, after the review of entry 3.*
    - Widths, heights, letter-spacing, border widths and grid tracks, still raw values in the mock-ups of entry 3, come from tokens or are added to the token check. *Added on 26 December 2026, after the review of entry 3.*
    - *Added on 31 December 2026, in entry 15: a question shows both readings, A's and B's. On 265 of 272 and 173 of 177 printed values that a reader has right and the merge does not, the right one is B's, beside the A's it took; 165 of test's 173 are on our own papers, 92 of them on the 25 Vietnamese ones, where A lacks the letters. By source, after the review: a paper has 5 questions in the middle on our English papers of test, 14 on the Vietnamese ones, 8 on receipts and 7 on FATURA; the most, 55, are on a long English invoice. A printed value that neither reader gives is asked for only where the kind of paper needs the field; on test 18 were left out without a word, 16 of them on four receipts and two on a paper of ours that B has no answer for (`docs/merge.md`).*
    - *Added on 31 December 2026, in entry 16: `reconcile` gives each reason with its level, what the paper and the record say, the record's number, the values it waits for and the rules that did not run, and `inWords` makes a sentence of it; show the hold first. On 8 of test's 13 false holds and 33 of calibration's 48 one reading is the account on record, and on none of calibration's 83 changed accounts, so put both readings beside the record's account. That helps on English papers alone: 8 of 11 on test and 33 of 38 on calibration, and none of the 2 and of the 10 Vietnamese ones. There nothing stands to put beside the readings: on calibration the record of eight holds no account and for two no supplier is found, and on test none is found for either; the paper itself prints no account, so ask first whether it does. A supplier who is on record by its name alone is not done without a question either: none of its 15 papers on test is, so show the record's name beside the two readings. A clerk who can only choose between two readings makes false holds, and on calibration took two changed accounts off hold: let him type a value. No rule asks for an order number that both readers miss, nor for a supplier's name or tax number that both miss while the other one is accepted; decide what the screen asks there. Two rows on record with one name are told as "several fit".*
    - *Added on 31 December 2026, in entry 17: show why a paper has no reading. The word stands in `refused` of each reader's prediction ("guard: too many pixels", "broken: cannot be decoded", "not asked, the time was up"), and the merge keeps none of them: a paper without a reading in both readers is "neither reader has a reading" there, and one that a single reader lacks holds the other's values, all as questions, with nothing that says who is silent. So look into both readers' predictions for every paper. A question does not say that a printed line may be its cause, and on `generated-hi-000003` it offers the line's value alone: let the clerk see the paper beside it. An idea with no caller yet: tell him when a paper prints two different account numbers whose check digits hold. On calibration none of the 83 English papers does and 78 have exactly one, but they are all of one generator that prints one, and honest invoices often name two. A hit on `generated-hi-000001` would show nothing, since the rule was thought of with that paper in mind.*
19. **Scorecard** with one block per source and the visitor sentence. Verifiable: a test that every figure on the page equals its results file. Depends on: 15, 18.
    - *Added on 28 December 2026, in entry 9: the mock-ups of entry 3 still show an FCC block and the sentence with 270 documents; the scorecard takes its sentence and its blocks from sections 1 and 4.*
    - *Added on 29 December 2026, in entry 11: print only what `evals/results/` prints, with each figure's n and interval, and nothing it marks too small to print.*
    - *Added on 29 December 2026, after the review of entry 11: the golden set can never print some promised figures (the list is in `docs/metrics.md`, "What later entries must know"): among them the bank account, ten of FATURA's header fields, CORD's tax and unit price, any header field for one kind of damage, and the Vietnamese party fields. Print their counts and the word approximate where a results file marks it.*
    - *Added on 31 December 2026, in entry 15: the documents-opened curve of section 4 is this entry's; entry 15 left it out because it opens no paper. Print the faults among accepted values for each source beside the figure over all, which our own papers carry, and never the confidence of a value as its chance of being right: it says 99.84%, and on test 99.9% are right on ours, 95.4% on FATURA and 90.6% on CORD. Print our papers by language too: 91.8% of the printed values pass on the English ones and 73.6% on the Vietnamese ones.*
    - *Added on 31 December 2026, in entry 16: the straight-through rate asks for a paper that passes whole and matches. On test it is nought of the 71 invoices: only two hold no question at all, and neither is a match. Print the reconciliation beside its number of suppliers, with the sentence that no real document has records, and with A alone and B alone beside it, on sellers who are on record and on those who are not. That split stands in no file of `evals/results/` yet, and this entry prints only what stands there: it can be counted for calibration from the committed readings and has to be written into a results file first, and on test it is not known before entry 27.*
    - *Added on 1 January 2027, in entry 17: a paper can now be refused or not asked, and two tables take that for "nothing was given". The second review took ten papers of calibration from A, and "B alone right" went from 526 to 805 in `together`; it took ten from B, and its made-up fields went from 1,045 to 1,018 of 4,741. Look at `withoutReading` in the results file first, and print it beside every figure of a run that has any.*
    - *Built on 1 January 2027, in entry 19 (`docs/scorecard.md`, which says of each note above whether it was taken up, left out or given to a later entry): the page says first what is not right of the values that pass without a person, by source, and that no paper of the 150 goes through without one: on two nothing is left open, and both are on hold: their bank account is not the one on record. The visitor's sentence of section 1 counts what was read: 150 documents, 42 receipts of CORD, 25 of FATURA and 83 of our own; the author's receipts and the printed papers get their clause when they are there. The curve of documents opened is drawn on calibration alone. Left to entry 27: that curve on test, our English papers as a block of their own, and the sellers on and off the records. The trade-off curve is left out, since two accepted papers draw none.*
20. **Test-set gallery and "how it works"**, using a dev-split invoice. Verifiable: a test that every image shows its attribution. Depends on: 18.
    - *Added on 1 January 2027, in entry 19, after its review: the first commit counts on calibration, into a file of its own in `evals/results/`, which share of the printed values A alone and B alone could let pass by their own scores with at most 2% of these at fault, by source and beside the 87.0% of both. The scorecard says that no value of one reader passes by our choice, that B does not tell its wrong values from its right ones well enough, and that for A it was not measured. The reviewer measured it once: A 75.8% of all values, 82.2% on our own papers, 34.4% on receipts and 3.6% on FATURA; B none, at any threshold. The threshold was drawn on the same papers, which favours the one reader, so say how it is drawn. Then the page prints the figure and the sentence on A goes.*
    - *Counted on 1 January 2027, by a rule written and pushed before (`docs/merge.md`, "One reader alone"; `evals/results/alone-calibration.md`): with one threshold, drawn on other papers than it reads, A alone lets 45.8% of calibration's values pass and 3.6% of these are at fault, where both let 87.0% pass with 0.3%. By source and with a threshold of its own A reaches 64.9% on our papers, 12.9% on receipts and 3.6% on FATURA; B nothing. The reviewer's higher figures for A leave out the values in lines that the key does not have. The scorecard says so.*
    - The truth panel shows the generator's truth in entry 4's schema, not the flat keys and bare minor units of the mock-up. *Added on 26 December 2026, after the review of entry 3.*
    - The damage thumbnails fit their frames at every width, as the other documents do; in the mock-up the tilted and pitched ones are cut on the right. *Added on 26 December 2026, after the review of entry 3.*
    - *Built on 2 January 2027, in entry 20 (`docs/gallery.md`): "Papers" and not "test-set gallery", since no paper of test is shown. It has all ten papers of calibration, ours and FATURA's, on which a value passed that the key calls wrong, what these ten leave out, and one invoice under 27 damages. "How it works" follows one of those 27, a development paper that both frozen readers had read, through nine steps to the decision. The hidden-instruction papers are all in test and are named nowhere here; the receipts wait for the sign-off.*
21. **Independent QA, round 1.** A fresh agent rebuilds and replays everything. Verifiable: `docs/qa/round-1.md`. Depends on: 17, 19, 20.
    - *Done on 2 January 2027 (`docs/qa/round-1.md`); what it found is mended, and `docs/qa/entry-21-round-1-mended.md` says how, finding by finding.*

**▶ Gate P, Owner: his time.** The privacy sign-off on about 12 CORD images (15 min), a FATURA truth check of one document per template used, at most 25 documents (25 min), the print-and-capture photos (1 h 45 min), and optionally his own receipts (1 h 20 min). **21 entries before it.**

22. **Signed-off real images** committed; demo queue switched to them. Verifiable: `docs/qa/privacy-signoff.md` lists every committed real image. Depends on: Gate P, 21.
23. **Print-and-capture slice** aligned to truth. Verifiable: alignment check per page logged. Depends on: Gate P, 10.
    - *Added on 31 December 2026, in entry 17: the door takes PNG and JPEG up to 25 MB and 64 million pixels. A phone that saves HEIC or takes 108 megapixels is refused: set it to JPEG and to at most 50 megapixels.*
24. **Owner, optional: own receipts slice**, redacted, with checked truth. Verifiable: redaction log and truth sign-off. Depends on: Gate P, 10.
25. **Runs over the new slices** on runners, scorecard updated. Verifiable: results by source include the new blocks. Depends on: 22–24.

**▶ Gate G, Owner: one or two 3-hour slots on his computer, and his yes to download the llama.cpp CUDA binary and a Qwen3-VL-4B GGUF there.** Gates P and G are independent: whichever comes first runs first. **21 entries come before any gate after Gate 0.**

26. **GPU run.** Qwen3-VL-4B over test and calibration, logging seconds per page. Verifiable: `docs/qa/gpu-run.md` and committed predictions. Depends on: Gate G, 21.
    - *Added on 31 December 2026, in entry 17: an answer that runs on to its limit still costs ten to thirteen minutes. A limit on time would have told the two that ran on from the honest ones on calibration (571 and 646 seconds against 401 at most), but two are too few to set it by and the seconds hang on the runner, so entry 17 only stops asking after 150 minutes of a shard. A shard in which every asked page ran on is refused by the joining step and read again alone. Watching an answer for repetition while it is written would save the rest; it changes how the model is asked and needs a frozen record of its own. The guard runs on Linux alone: a Mac does not take its limit on memory, and every file ends there with a fault of our own.*
    - *Added on 31 December 2026, in entry 16: count how often the larger model writes a bank account on a Vietnamese paper, none of which prints one. What Qwen3-VL-2B writes there puts the paper on hold: on calibration that is all ten Vietnamese false holds, and on test the account is in question on four of the 15 papers of layout one, two of them false holds (`docs/reconcile.md`).*
26b. **A receipt's additions.** *Added on 31 December 2026, after the review of entry 15; it waits for no gate.* CORD labels what is printed under an item as a sub-item with its own count and price (`menu.sub`). The schema has no place for it and the key leaves it out. Entry 8 left it to entry 11 how such a receipt is scored, entry 11 did not take it up, and entry 15 met it as 13 of CORD's 18 accepted faults on test and 10 of 15 on calibration. Decide one of two: a place in the schema, a line that belongs to a line, which no reader is asked for today; or a rule in the scorer, by which a line that is a labelled sub-item is not made up. Write the decision and its expectations by hand before the scorer changes, make the keys anew, score every committed prediction again, and tell every published figure that moves beside the old one: the accepted faults, the lines A and B are said to make up, the papers wholly right, the marks of `lines-sum`. **Test was seen when this was planned,** value by value, so what moves there is a correction of the key and no gain of a reader. The merge, its calibrator and its threshold stay as they are. Verifiable: the decision with its reason in `docs/metrics.md`, the expectations, and one table of old and new figures by source. Depends on: 15.
    - *Built on 1 January 2027 (`docs/metrics.md`, "A receipt's additions"; `docs/evals/results.md`): a rule beside the scorer. The frozen records of entries 15 and 16 hold the schema, the keys and the scorer, and no reader gives an addition as such. So no key was made anew and no prediction was scored again: the additions have a key of their own, and `evals/results/additions.md` holds the old and the corrected figures side by side. Test was counted once, from `4230c59`, and a second count from the labels gives the same. On CORD's test receipts 18 of 192 accepted values count as faults, and at least 13 of these are printed on the receipt as additions, for which our key has no place, as many as entry 15 had found by hand; on calibration 15 of 503, and at least 10. Of the lines the scorer calls made up at least 8 of the merge's 58, 7 of A's 34 and 8 of B's 30 are additions, on calibration 13 of 104, 7 of 54 and 12 of 57. Of the papers wholly right A has 14 of 42, and at least 16 with the additions told (36 of 100 and 39), the oracle line 23 and 27 (60 and 65); the merge's and B's do not move. Neither do the marks of `lines-sum`, since the keys and the checks stay.*
27. **Recalibration and final comparison.** The sealed 30 are opened once; QA round 2. Verifiable: `docs/qa/round-2.md` and the `compare` output. Depends on: 25 (or 21 if Gate P is declined), 26 (skipped if Gate G is declined), 26b.
    - *Changed on 28 December 2026, in entry 9: the sealed 30 and the final comparison come from 230 test documents, none of them FCC's.*
    - *Added on 31 December 2026, in entry 15: recalibrate on calibration and new slices alone, since test's faults have now been read one by one. All agreeing values of all sources share one confidence, 99.84%, and it is true of our own papers alone (on test 95.4% on FATURA, 90.6% on CORD, where at least 13 of the 18 faults are printed as additions). A finer one needs more groups of papers than there are: four of ours and eight layouts of FATURA made this one, and no receipt did. Entry 26b comes first, and the final figures say which keys they stand on.*
    - *Added on 1 January 2027, in entry 26b: on the sealed papers the rule for a receipt's additions is older than the look, so there the corrected figure may lead, with the scorer's own beside it; on calibration and on test the scorer's leads for good. The rule is the one of these files, by the head of their SHA-256: `evals/src/additions.ts` `f97aaaeaf656`, `evals/fixtures/additions.json` `b7865c1a2a02` and `batch/src/fair_copy_batch/golden/additions.py` `0fdc10574236`. The last two changed after the review and before test was counted: one expectation more, for the last way to break a tie, and the maker passes a discount on an addition by, which stands on none of the 900 receipts; rule, key and figures stayed. If one of them has another hash by then, the scorer's figure leads there too. The command around them, `tools/additions.ts`, counts test once and has to learn to count the sealed apart. The sealed receipts have no key of their additions yet: this entry makes it with the same maker when it opens them. The gates stay on the scorer's figures.*
    - *Added on 31 December 2026, in entry 16: the 15 sealed cases are decided here, once, by the engine as frozen or by one that is frozen anew before it. Three questions wait for new papers and are not to be settled on test. Should a seller on no record whose name is in question be on hold? The supplier rule holds none of 7 on test and none of 65 Vietnamese ones on calibration, and a reader taken at its word holds them whatever name it reads: that is 69 of the 74 papers by which B alone is ahead of the merge on calibration (408 for 334 of 516). Should an account in question hold where the paper prints none? And on sellers who are on record, is a reader taken at its word better than the merge at all? On calibration B decides 261 of 368 rightly and A 281 for the merge's 256, with 60 and 76 false holds for 48, and B holds 71 of 83 changed accounts by their own rule for 82; on test B has 40 of the 46 English papers for 32, with 4 false holds for 11, and lets one Vietnamese copy through. Count the two kinds of seller apart.*
    - *Added on 2 January 2027, after round 1 of the quality rounds: three questions for the rules of `core`, each to be written down before new papers are read and not settled on the old ones. (1) The single tax rate of a paper whose lines hold several. If somebody takes one all the same, `core` marks nothing: on calibration the paper is released in 24 of 24 cases that are a match. On 30 of 31 such papers the lines hold two rates that both readers give alike, so a rule could see it. (2) What is on no record: a wrong series, due date, end of a period or amount due is released without a mark too (45 of 45, 6 of 6, 5 of 5 and 5 of 5 cases in which B gives a value for a field that the paper does not have). `docs/screens.md` lists every field. (3) Whether an answer about such a field should release a paper at all, or the release should say what was held against nothing.*

**▶ Gate L, Owner: launch.** Deploy to his Cloudflare account and subdomain, and announce it.

28. **Deploy and case study** with screenshots. Verifiable: the live URL serves the site, and the deploy log is in `docs/qa/`. Depends on: Gate L, 27.
    - *Added on 1 January 2027, in entry 18: five font files are 486 of the 787 kB of the first view (799 since entry 19), more than everything else together (`docs/screens.md`). Look at them first when the page has to become lighter: the pages need 134 characters and the files hold 919 to 1,372 each, and the italic serves one sentence of the headline. A cut has to keep every Vietnamese letter, since a visitor types names, and needs a tool.*
    - *Added on 2 January 2027, after round 1 of the quality rounds: the built script carries no licence notice of React and React DOM, whose MIT licence asks for its notice in every copy. Before the site goes out, put the notices of everything that is bundled into one file, serve it beside the site, link it from the foot of every page, and let a test fail when a bundled package is missing in it.*
29. **Owner, optional: "open your own document"** in the browser (D2). Verifiable: hostile fixtures rejected in a browser test, and the accuracy row shown. Depends on: 28.
    - *Added on 31 December 2026, in entry 17: take the rules, the numbers and the words of `docs/guard.md` over into the browser. There no process of its own limits the memory, so the look at the header has to come before any decoder, and a PDF needs a worker that can be ended.*
30. **Launch QA** by a fresh agent: links, licences, attributions. Verifiable: `docs/qa/launch.md`. Depends on: 28.

**Count:** 0 entries before Gate 0. 21 before Gate P or Gate G. 4 after Gate P (22–25), 2 after Gate G (26–27), 3 after Gate L (28–30). *10b and 26b wait for no gate and are not counted here.*

## 8. Owner decisions

| # | Decision | Options | Recommendation and reason |
|---|---|---|---|
| D1 | Name | **Fair Copy** / Spindle Desk | **Decided on 26 December 2026: Fair Copy.** **Fair Copy**: "a document … written neatly and correctly into its final form" ([Wiktionary][wikt-fair]), which is what the pipeline produces. Spindle reads as thread or an axle to most readers, and Spindle Desk sits close to Countersign Desk. |
| D2 | Visitors open their own document in the browser | no / yes, browser only, nothing uploaded | **Decided on 26 December 2026: no visitor upload at launch.** **No at launch.** Browser OCR reads worse than the scorecard, and a hiring reader judges by what they try. Revisit after launch; the test-document picker shows the same skill. |
| D3 | His time for documents | print-and-capture / plus own receipts / neither | **Decided on 26 December 2026: print-and-capture and own receipts after redaction.** **Print-and-capture (1 h 45 min) and own receipts (1 h 20 min)**: the first is the only real capture of multi-page tables, the second the only real Vietnamese evidence. |
| D4 | His computer | slots and the download | **Two 3-hour unattended slots**, plus the llama.cpp CUDA binary and a ~2.5 GB GGUF. Optional: the plan launches without it. |
| D5 | Launch | when, and on which subdomain | After entry 27 and QA round 2. |

**His total time**:
- 5 min for the name;
- 15 min for the image sign-off;
- 25 min for the FATURA truth check;
- 1 h 45 min for print-and-capture;
- 1 h 20 min for his own receipts (optional);
- 15 min to set up the GPU (the slots run unattended);
- 10 min to look at each of three screenshot rounds (optional);
- 20 min to review the launch.

That comes to **about 4 h 55 min with every option, or 3 h 5 min without his own receipts and the screenshot looks**.

**Name search** (2026-12-25: GitHub repository search for the full phrase, then the main word with invoice, receipt, OCR, extraction and reconciliation; npm registry; Hugging Face API):
- *Fair Copy*:
  - GitHub: 21 repositories for the phrase, none about documents (writing tools, a Jira contract-reading app). `"fair copy"` with invoice, receipt, OCR or extraction gives 0. `faircopy` with invoice gives 1, a UK freelancer invoice *generator*: same domain, different idea. 0 with OCR, extraction or reconciliation. `performant-software/faircopy` (16★) is a humanities word processor.
  - npm: `faircopy` is a landing-page copy linter; `fair-copy` is free.
  - Hugging Face: three classifier models named `fair-copy-*`; no datasets or Spaces.
- *Spindle Desk*: 0 repositories for the phrase; `spindle` with invoice, OCR, extraction or reconciliation gives 0; npm `spindle-desk` is free.
- Dropped: Spike File (reads as spiked or rejected, and SPIKEfile is a known fuzzer) and Bill Spike.
- Rejected earlier for the same idea: Tickmark, Crossfoot, Counterfoil, Docket, Vouch, Tally, Carbon, Footing Desk.
- Not searched: GitHub code and topics, GitLab, PyPI, domain names, trademarks.

## 9. Risks

| Risk | Response |
|---|---|
| B is slow or weak | The spike in entry 2 has exits; the review queue is the product, not perfect extraction. |
| GitHub limits heavy Actions use | 40 runner-hours a pass, at most 4 passes; Kane's GPU as the second home. |
| PaddleOCR breaks on the runner image | Tesseract fallback; versions pinned in a lockfile. |
| Augraphy is stale (last release 2023) | Pinned container. *Changed on 27 December 2026, entry 7: Augraphy is not used; NumPy and OpenCV are locked and CI checks the image hashes.* |
| Multi-page tables fail | PaddleOCR-VL-1.8 on Kane's GPU as a fallback, which would add one install to Gate G. |
| Qwen3-VL's Vietnamese is unknown | Measured on the generated and own-receipt slices, and labelled experimental if weak. |
| The real evidence is thin | Per-source blocks, the visitor sentence, and no real-data reconciliation claim. |
| FCC PDFs disappear | Entry 9's exit removes the slice and its clause. *Happened on 28 December 2026: entry 9 took the exit.* |
| Leakage through templates or suppliers | Splits by base document, supplier and template; a test-only family; a sealed set; the look log. |
| A licence changes (Vintern became non-commercial in Nov 2026, [card][vintern]) | Licences recorded with dates; no non-commercial dependency. |

## 10. Not verified

- Every per-page speed in section 3 except the published component figures. Entries 2 and 26 measure them.
- Whether Qwen3-VL-2B or 4B reads Vietnamese (the card says "32 languages" and lists none, [card][qwen2b]).
- PP-StructureV3 CPU speed, and whether it handles cross-page tables.
- How many of the FCC PDFs behind the CC0 labels can still be retrieved, and their image rights. *Answered on 28 December 2026, in entry 9: none of 40 sampled could be had through the FCC's API (`docs/data/licences.md`).*
- FATURA's region-text format, and whether its "plausible texts" include real company names.
- The Vietnamese font licences (entry 6). *The rasteriser licence of entry 5 is settled: Typst's own PNG export, Apache 2.0.*
- Whether CORD images show personal data (entry 22 sign-off).
- SROIE and MC-OCR terms behind registration or offline sites.
- Whether made-up bank account numbers can never match real ones (entry 6 checks the format). *Answered on 27 December 2026 in entry 6a: nothing makes a made-up British sort code and account number certain to belong to nobody, so the generator prints none; IBANs keep the bank code `EXMP` (`docs/generator.md`).*
- How Tesseract compares on these documents (only measured if the fallback is used).

[cord]: https://github.com/clovaai/cord
[cord-hf]: https://huggingface.co/datasets/naver-clova-ix/cord-v2
[ccby]: https://creativecommons.org/licenses/by/4.0/
[fatura]: https://zenodo.org/records/10371464
[fatura-paper]: https://arxiv.org/html/2311.11856v1
[deepform]: https://github.com/project-deepform/deepform
[byrnes]: https://github.com/alexbyrnes/FCC-Political-Ads
[realkie]: https://zenodo.org/records/13327077
[sroie]: https://rrc.cvc.uab.es/?ch=13
[funsd-terms]: https://guillaumejaume.github.io/FUNSD/work/
[docile]: https://docile.rossum.ai/
[xfund]: https://github.com/doc-analysis/XFUND
[paddle]: https://github.com/PaddlePaddle/PaddleOCR
[paddle-vi]: https://www.paddleocr.ai/latest/en/version3.x/algorithm/PP-OCRv5/PP-OCRv5_multi_languages.html
[paddle-times]: https://www.paddleocr.ai/latest/en/version3.x/pipeline_usage/OCR.html
[pypi-paddle]: https://pypi.org/project/paddlepaddle/#files
[ubuntu-tess]: https://packages.ubuntu.com/noble/tesseract-ocr-vie
[pvl18]: https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8
[qwen2b]: https://huggingface.co/Qwen/Qwen3-VL-2B-Instruct
[qwen4b]: https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct
[qwen-pre]: https://huggingface.co/Qwen/Qwen3-VL-2B-Instruct/blob/main/preprocessor_config.json
[qwen2b-gguf]: https://huggingface.co/ggml-org/Qwen3-VL-2B-Instruct-GGUF
[llama-rel]: https://github.com/ggml-org/llama.cpp/releases/tag/b13712
[llama-server]: https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md
[llama-9246]: https://github.com/ggml-org/llama.cpp/issues/9246
[cnx]: https://www.cnx-software.com/2026/12/22/when-2-cores-are-faster-than-4-llm-decoding-on-raspberry-pi-5/
[vk-board]: https://github.com/ggml-org/llama.cpp/discussions/10879
[olmocr]: https://github.com/allenai/olmocr
[vintern]: https://huggingface.co/5CD-AI/Vintern-1B-v3_5
[tjs]: https://github.com/naptha/tesseract.js
[typst]: https://github.com/typst/typst
[augraphy]: https://github.com/sparkfish/augraphy
[pypi-aug]: https://pypi.org/project/augraphy/
[pillow]: https://pillow.readthedocs.io/en/stable/reference/Image.html
[pillow-src]: https://github.com/python-pillow/Pillow/blob/main/src/PIL/Image.py
[rfc2606]: https://www.rfc-editor.org/rfc/rfc2606.html
[cf-assets]: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
[cf-limits]: https://developers.cloudflare.com/workers/platform/limits/
[gh-billing]: https://docs.github.com/en/billing/concepts/product-billing/github-actions
[gh-runners]: https://docs.github.com/en/actions/reference/runners/github-hosted-runners
[gh-limits]: https://docs.github.com/en/actions/reference/limits
[gh-terms]: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
[hf-spaces]: https://huggingface.co/docs/hub/spaces-overview
[hf-zero]: https://huggingface.co/docs/hub/spaces-zerogpu
[csd]: https://github.com/KaneNguyen03/countersign-desk/tree/main/eslint-rules
[wikt-fair]: https://en.wiktionary.org/wiki/fair_copy
