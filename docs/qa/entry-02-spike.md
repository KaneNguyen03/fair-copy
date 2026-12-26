# Entry 2: the spike on the free runner

Plan entry 2 (`docs/plan.md`, section 7). The questions, pass lines, rules, results and verdict are in [spike-1.md](spike-1.md); this log holds the commands, the gates and the checks. Run on 25 and 26 December 2026 (UTC), with Node 26.13.1, npm 11.20.0, uv 0.13.13 and CPython 3.12.16 on the build machine, each command under `nice -n 10`. No model, dataset or model package was downloaded or installed on the build machine: every model step ran on GitHub's runners.

## What was built

| Part                                                                                                                                                                                                                                                    | Where                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| The pre-registration, committed alone before any spike code or run                                                                                                                                                                                      | `docs/qa/spike-1.md`, commit `ef49379`                                            |
| The spike's Python: fetch by pinned hash, image normalising, A (PaddleOCR) and B (`llama-server`) runners, A's rules, B's prompts, scoring, miss tests, the results sanitizer, the failure summary, the search, the report                              | `batch/src/fair_copy_batch/spike/`                                                |
| Its tests, with no model: amounts, labels, rules, scoring and Wilson intervals, token probabilities, sanitizer, failure summary, selection, crops, fetch, search words; and the check that every table in `spike-1.md` comes from the committed results | `batch/tests/test_spike.py`, `batch/tests/test_spike_report.py`                   |
| The model jobs' own uv project and lock, made on an x86 runner, excluded from the root workspace                                                                                                                                                        | `batch/models/pyproject.toml`, `batch/models/uv.lock`                             |
| Every model file, binary and dataset pinned by URL, size and hash                                                                                                                                                                                       | `batch/models/models.json`, `batch/models/data.json`                              |
| The workflow, a job of its own with `workflow_dispatch` only                                                                                                                                                                                            | `.github/workflows/spike.yml`                                                     |
| The privacy gate, in `npm run lint`, with its tests and its list of files allowed by licence                                                                                                                                                            | `tools/privacy_gate.py`, `tools/test_privacy_gate.py`, `tools/allowed_media.json` |
| The results of every run, as the jobs wrote them                                                                                                                                                                                                        | `docs/qa/spike-1/results/`                                                        |

## Sources read before use

Each on 25 December 2026, at the version pinned:

- PaddleOCR 3.x documentation: the OCR pipeline (PP-OCRv5 mobile models, parameters, result fields, CPU timings) and PP-StructureV3; the PaddleOCR 3.8.0 and PaddleX 3.8.0 sources of `PPStructureV3`, the pipeline configurations and the table step.
- `llama-server`'s README at the commit of release `b13712`: images in `/v1/chat/completions`, `response_format` with `json_schema`, `n_probs`, `--host` on a Unix socket, `--offline`, timings.
- The Hugging Face API for `ggml-org/Qwen3-VL-2B-Instruct-GGUF` (revision, files, LFS SHA-256), for the nine PaddleOCR model repositories and for `naver-clova-ix/cord-v2` (licence CC BY 4.0, splits, parquet hashes).
- Zenodo's API for FATURA, record 10371464 (licence CC BY 4.0, `FATURA2.zip` and its MD5).
- GitHub's documentation of hosted runners (4 CPU, 16 GB, `ubuntu-24.04`) and the release assets of `llama.cpp` with their SHA-256 digests.

## How the workflow ran before it reached `main`

`workflow_dispatch` works only for a workflow on the default branch. While this branch was open, the workflow also had a `push` trigger limited to this branch and to the file `batch/models/run-request.json`, which named the mode; a push that did not change that file started nothing. The last commit removes both the trigger and the file, so the pull request's final state has `workflow_dispatch` only. Each job has its own least permissions (`contents: read`, and `actions: read` for the search), no secret, a timeout, actions pinned by commit, `setup-uv` with its cache and problem matchers off, and one cache, the pinned model files, keyed by the hash of `models.json`.

## The gates, green

On the head of the pull request:

| Command                         | Exit | Result                                                                                                    |
| ------------------------------- | ---- | --------------------------------------------------------------------------------------------------------- |
| `npm ci` and `uv sync --locked` | 0    | the root lock is unchanged; the model lock is not read here                                               |
| `npm run lint`                  | 0    | both ESLint passes clean, Prettier clean, Ruff clean, the comment twin and the privacy gate print nothing |
| `npm run typecheck`             | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`                                           |
| `npm test`                      | 0    | Vitest `Tests 107 passed (107)`; pytest `226 passed`                                                      |

## Each new gate failing once

Each fault was planted by a script outside the repository and removed after the run; `git status --porcelain` was clean afterwards.

| Gate              | Planted fault                                                                                         | Command                                          | Exit | Decisive output                                                                                                                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Privacy gate      | `data/planted-receipt.png` (PNG bytes), `docs/planted-invoice.pdf` (`%PDF-`), `batch/planted-ocr.txt` | `npm run lint`                                   | 1    | `data/planted-receipt.png: an image that is neither signed off in docs/qa/privacy-signoff.md nor listed with its hash and licence in tools/allowed_media.json`, and the same line for `a PDF` and `OCR text` |
| Report check      | the dev table's B total changed from `20 of 20` to `19 of 20` in `spike-1.md`                         | `uv run pytest batch/tests/test_spike_report.py` | 1    | `AssertionError: assert ['cord-dev-quality'] == []`                                                                                                                                                          |
| Results sanitizer | a results file with free text in `a_rule` and an unknown key `ocr`                                    | `python -m fair_copy_batch.spike.sanitize`       | 1    | `$.receipts[0].fields.total.a_rule: free text`, `$.receipts[1]: unknown key`                                                                                                                                 |

The unit tests cover the rest: the privacy gate refuses a JPEG under a `.md` suffix, a PDF without a suffix, a hOCR file, an SVG, a WebP image, PaddleOCR's JSON and a CORD label with its word lines, a signed-off file whose bytes changed and a signed-off name at another path, and keeps FATURA and generated files only with the right licence and hash. The failure summary prints the frames and the error type of a traceback and withholds any message it did not write.

## Privacy checks

- The first runs read only FATURA pages. The log of run 51861777635, the first to reach every tool, was read here before any receipt was loaded: PaddleOCR prints only `Creating model` lines and a warning about `ccache`, and `llama-server` at its default verbosity prints only timings, never a prompt or a reply. The text in that log is the job's own printing of B's replies on synthetic FATURA pages.
- In a CORD job, everything the job and the tools print goes to a private folder of the runner, which a later step deletes with the dataset; the step prints only the failure summary if it fails. The results file is checked by the sanitizer before upload and printed only after it passes.
- The search of every log, artifact and cache of the runs is in [spike-1.md](spike-1.md), under "Privacy check": 79 words of the 20 dev receipts searched in 347 files, 8 found, each a generic word of this project's code or the runner's tools, named by hashing the same public logs here. No run had to be deleted.

## Departures from the brief or the plan

- PaddlePaddle is 3.2.2, not 3.3.1: 3.3 crashes on x86 in its oneDNN executor.
- B's speed on FATURA is for 72 dpi pages; the receipts give the second, larger speed point.
- Commits carry the GitHub noreply address of this repository's history through `git -c` on each commit, from the first; the build machine's own Git identity is a personal address and was never used.
- The changes after the pre-registration are listed and measured in `spike-1.md`, "Changes after the pre-registration".

## Not verified

- That CI's `lint`, `types` and `test` pass on the head: linked in the pull request's "logs" comment.
- Anything listed in `spike-1.md` under "What this spike did not measure".
