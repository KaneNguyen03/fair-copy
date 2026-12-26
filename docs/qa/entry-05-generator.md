# Entry 5: the generator, part 1

Plan entry 5 (`docs/plan.md`, section 7). What was built is in [../generator.md](../generator.md); this log holds the commands, the attacks and the failing runs. Run on 26 December 2026 (UTC) with Node 26.13.1 and uv 0.13.13 on the shared ARM build machine, each command under `nice -n 10`, while other jobs loaded it.

## Packages added

`uv add --package fair-copy-batch typst==0.15.2 pypdfium2==5.16.0` and `uv add --dev mypy==2.5.0`; `uv sync --locked` at the root installs all three. mypy 2.5.0 is the version the sibling projects pin; PyPI shows it unyanked, uploaded on 16 December 2026. Licences and sizes are in `docs/generator.md`.

## mypy over entry 2's code

The first run of `mypy` in strict mode found 43 errors in 10 files. All were fixed, none was ignored: type arguments for `dict`, a typed `Record` in `report.py`, `Mapping` where a function only reads, a `Predictor` protocol for PaddleOCR's pipelines, `hashlib.new` for both hash kinds in `fetch.py`, and two helpers in `paddle.py` that take any iterable and anything with `__float__`, as the code before did. Pillow, pyarrow, PaddleOCR and PaddleX are installed only in `batch/models`, so `pyproject.toml` lets mypy import exactly those four without stubs. pypdfium2 ships no type marker; `batch/stubs/pypdfium2/__init__.pyi` types the calls the tests make. typst-py's stubs accept a path or bytes, not a dictionary of files, so the template is compiled from its path and the data passed as `sys.inputs`; the PDF is the same bytes either way and does not depend on the template's folder (checked by compiling a copy from another folder).

## The attack, over 200 seeds

Seeds 1 to 200 were built, filled and validated by a script outside the repository (`build`, `fill`, `written`).

| Question               | Answer                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Written                | 200 of 200; no schema error, no flag, no second page                                                                                                                                                                                                                                                                                                        |
| Closest rule to a flag | `tax-rate`: the printed tax differs from its exact value by at most 0.42p (seed 79) against a tolerance of 1p, because the tax is rounded once, half up. `total-arithmetic` and `line-arithmetic` are exact by construction; the largest total (£99,253.46, seed 196) is 0.99% of the invoice bound; the shortest gap between issue and due date is 14 days |
| What wrapped           | the supplier name on 46 documents (the two longest names); no buyer name, address or line description wrapped                                                                                                                                                                                                                                               |
| Smallest box           | the quantity "1" of seed 3, 4.6 by 8.4 points                                                                                                                                                                                                                                                                                                               |
| Overflow               | none: every document is one page, and the lowest box (the amount due of seed 124) ends 733 points down a page of 842, above the footer                                                                                                                                                                                                                      |
| Line counts            | every count from 1 (35 documents) to 20 (6 documents)                                                                                                                                                                                                                                                                                                       |

The four faults the brief names, planted by hand one at a time:

| Fault                                               | Tests that turn red                                                                                                                                                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The template prints the subtotal in the total's row | `test_every_box_holds_its_own_text` (20 seeds) and `test_the_committed_samples_are_what_the_seed_gives`. The text-layer test stays green, because "Amount due" still prints the total's text on the same page |
| The truth's total takes the subtotal's text         | `test_truth_fits_the_schema_and_raises_no_flag` (`total-arithmetic`), `test_every_box_holds_its_own_text`, the samples test and the two-process test (the command refuses to write the flagged documents)     |
| The total's box moved down by its own height        | `test_every_box_holds_its_own_text` and the samples test                                                                                                                                                      |
| "Ref 4417" added to the footer                      | `test_the_page_holds_no_number_the_truth_does_not_know` and the samples test                                                                                                                                  |

## Each new test failing once

Each fault was planted by a script outside the repository, the tests it targets were run, and the file was restored. The four above ran the whole of `test_generator.py`; under the machine's load each run took 1.5 to 5 minutes, so the others ran the tests they guard.

| Planted fault                                            | Result                                                                                                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `set document(date: auto)`                               | `test_the_pdf_carries_no_date_and_no_random_id`, `test_the_same_seed_gives_the_same_bytes_in_two_processes` red                                                                            |
| The invoice number drawn with the unseeded `random`      | `test_the_same_seed_gives_the_same_bytes_twice_in_one_process`, the samples test red                                                                                                       |
| The title picked from a set, which follows the hash seed | `test_the_same_seed_gives_the_same_bytes_in_two_processes` red                                                                                                                             |
| One accent colour changed                                | the samples test red                                                                                                                                                                       |
| A rejected name in the buyers                            | `test_every_name_was_searched_and_none_rejected_is_used` red                                                                                                                               |
| A telephone prefix outside Ofcom's ranges                | first green: the test read its ranges from the same pool constant the fault changed. The test now holds Ofcom's ranges itself, and the fault turns `test_contact_details_reach_nobody` red |
| One line on every invoice                                | `test_what_varies_covers_its_whole_range` red                                                                                                                                              |
| Supplier names that cannot wrap                          | first green: the fault changed one layout of three. In all three, `test_some_names_wrap_onto_a_second_line` turns red                                                                      |
| An A6 page                                               | `test_every_document_is_one_page` red (20 of 20)                                                                                                                                           |
| The Node step drops its flags                            | `test_a_truth_written_by_hand_wrong_is_refused` red                                                                                                                                        |
| `// grey` in the template                                | `test_the_template_holds_no_comment` red                                                                                                                                                   |
| `fillTruth` leaves row cells unread                      | `core/src/fill.test.ts`: 2 failed, 2 passed                                                                                                                                                |
| `money()` declared to return `int`                       | `mypy`: `Incompatible return value type (got "str", expected "int")`, exit 1                                                                                                               |

## The gates

| Command                | Exit | Result                                                                                                               |
| ---------------------- | ---- | -------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`         | 0    | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean                                      |
| `npm run typecheck`    | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`; mypy: `Success: no issues found in 42 source files` |
| `npm test`             | 0    | Vitest `Test Files 10 passed (10)`, `Tests 669 passed (669)`; pytest `410 passed`                                    |
| `npm run build`        | 0    | the placeholder site builds                                                                                          |
| `npm run schema:types` | 0    | rewrites `core/src/document.generated.ts` with no change                                                             |

The first full run failed twice, and both were fixed: Prettier had reformatted the samples' truth files, so they no longer matched what the seed gives (`docs/generator/samples/` is now left out of Prettier), and `tools/allowed_media.json` must list other files before the design screenshots, as `tools/design_screenshots.py` writes it.

**The same bytes on both kinds of machine.** The three samples were written on the ARM build machine (aarch64). CI run 51921547962 rebuilt them on GitHub's `ubuntu-latest` x86-64 runner, and `test_the_committed_samples_are_what_the_seed_gives` passed for all three: the PDF, the PNG and the truth are the same bytes on both. Entries 7 and 10 can therefore hash the pages as they are; nothing has to allow for a difference between the two.

## Departures from the brief or the plan

- **The data travels as one JSON string**, `sys.inputs.invoice`, not a file on disk: typst-py's typed API takes a path or bytes, and a path for the data would put the build folder into the inputs. The template reads that one object and nothing else.
- **The tools project now reads `core/src`** (`tsconfig.tools.json`), because `core` emits nothing and `tools/fill-truth.ts` imports `core/src/fill.ts`. ESLint's purity rules still apply to `core` itself.
- **The name check searches the web**, one exact phrase for each of the 20 company names, instead of public-figure lists: the parties are companies, and no person is named on the documents.
- **Two numbers on the page have no field**: the supplier's telephone number and the payment terms. The text-layer test lists them.
- **The VAT rates are 20% and 0%**; no catalogue item is reduced-rated at 5% yet.

## Not verified

- Whether a VAT number, a town or a company name matches a real one the search did not show.
- Whether `EXMP` is free as a bank code in the BIC directory, which was not read.
- How the page looks in PDF viewers other than Typst's own renderer and pdfium.
