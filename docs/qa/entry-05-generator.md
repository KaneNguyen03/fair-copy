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

- Whether a town or a company name matches a real one the search did not show, and whether a VAT number not registered on 26 December 2026 is issued later.
- Whether `EXMP` is free as a bank code in the BIC directory, which was not read.
- How the page looks in PDF viewers other than Typst's own renderer and pdfium.

## Round 2: the review of the pages and the engineering review

Run on 26 December 2026 (UTC) on the same machine, each command under `nice -n 10`. The changes are listed in the pull request; what they rest on is here.

**The VAT numbers.** The twenty numbers in `name_check.py` were each looked up once on HMRC's public page on 26 December 2026 and answered "not found". One supplier's number was replaced before that look-up.

**The rates.** Each catalogue follows the notice named for it in `docs/generator.md`: 701/10 for books and printed matter, 709/1 (2.2.2) for food from a caterer, 701/30 (1.2) for courses from a trainer that is not an eligible body, 708 (2.1, 7.1.1) for work to an existing building, 700/24 (4.1) and 744B (4.1) for deliveries, and 700 (3.2, 3.3) for the rest. Three items whose rate depends on facts the page cannot show were left out: insurance arranged by a courier, e-learning licences and proofs charged apart from the printing.

**The town.** "Corvenhurst" was searched as an exact phrase on 26 December 2026: one hit, an invented plant-hire firm in an example on a marketing site; no place.

### The attack again, over 200 seeds

Seeds 1 to 200 were built, filled and validated again by a script outside the repository (`build`, `fill`, `written`), and the text layer of every page was read.

| Question               | Answer                                                                                                                                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Written                | 200 of 200; no schema error, no flag, no second page                                                                                                                                                             |
| Closest rule to a flag | `tax-rate`: the printed tax differs from its exact value by at most 0.49p (seed 2) against a tolerance of 1p; the largest total is £19,479.55 (seed 182); the shortest gap between issue and due date is 14 days |
| What wrapped           | the supplier name on 46 documents (the two longest names); no buyer name, address or line description wrapped                                                                                                    |
| Smallest box           | the quantity "1" of seed 3, 4.6 by 8.4 points                                                                                                                                                                    |
| Overflow               | none: every document is one page, and the lowest box (the amount due of seed 124) ends 736 points down a page of 842, above the footer                                                                           |
| Line counts            | every count from 1 (35 documents) to 20 (6 documents)                                                                                                                                                            |
| Repeated items         | none: no invoice prints a description twice; the 1,542 rows use all 215 items                                                                                                                                    |
| VAT numbers            | the text layers of the 200 pages print 20 different numbers, all of them on the looked-up list                                                                                                                   |

### The four faults of the brief, on the new samples

Planted by hand one at a time on the new pools and samples; each run took the whole of `test_generator.py` (138 tests).

| Fault                                               | Tests that turn red                                                                                                                                                                                                                |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The template prints the subtotal in the total's row | `test_every_box_holds_its_own_text` (20 seeds) and the samples test (3); 23 failed                                                                                                                                                 |
| The truth's total takes the subtotal's text         | `test_truth_fits_the_schema_and_raises_no_flag` (`total-arithmetic`), `test_every_box_holds_its_own_text`, the samples test, the two-process test, and the four new refusal tests, whose first step needs a clean truth; 48 failed |
| The total's box moved down by its own height        | `test_every_box_holds_its_own_text` and the samples test; 23 failed                                                                                                                                                                |
| "Ref 4417" added to the footer                      | `test_the_page_holds_no_number_the_truth_does_not_know` and the samples test; 23 failed                                                                                                                                            |

As in the first round, the text-layer test stays green under the first fault, because "Amount due" still prints the total's text on the page.

### Each new test failing once

| Planted fault                                 | Result                                                                                             |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Items drawn with replacement (`rng.choices`)  | `test_no_invoice_prints_a_description_twice` red                                                   |
| A supplier's printed number reversed          | `test_no_page_prints_a_vat_number_that_was_not_looked_up` red                                      |
| An item renamed "Winter car park sweeping"    | `test_no_item_names_a_season_or_a_year` red                                                        |
| `fill.ts` returns `errors: []`                | `core/src/fill.test.ts`: "reports the schema errors of a draft that breaks the schema" red         |
| `written()` without `not filled.errors`       | `test_a_draft_that_breaks_the_schema_is_not_written` red                                           |
| `written()` without `not filled.flags`        | `test_a_truth_written_by_hand_wrong_is_flagged_and_not_written` red                                |
| `written()` without the page count            | `test_a_second_page_is_not_written` red                                                            |
| `written()` without the id                    | `test_the_truth_of_another_document_is_not_written` red                                            |
| `generate` without `continue` after a refusal | `test_generate_passes_over_a_refused_seed_and_draws_the_next` red: the refused seed 12 was written |

### Pages looked at

Eleven pages, at full size or four to a sheet: seeds 1, 9, 15, 31 and 45 (one line each), 24, 137, 175, 333 and 395 (twenty lines each) and 32 (eleven lines, two rates and a discount). The totals' figures stand under the Amount column on every one, with air between the rule and Total; no text runs over another, no description wraps, and the twenty-line pages end above the footer.

### The gates

| Command                          | Exit    | Result                                                                                                                                                                                                                         |
| -------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run lint`                   | 0       | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean                                                                                                                                                |
| `npm run typecheck`              | 0       | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`; mypy: `Success: no issues found in 42 source files`                                                                                                           |
| `npm run build`                  | 0       | the placeholder site builds                                                                                                                                                                                                    |
| `npm run schema:types`           | 0       | no change to `core/src/document.generated.ts`                                                                                                                                                                                  |
| `npm test`, first try            | 1       | Vitest 2 failed, 668 passed, so pytest did not run: two timing tests of entry 4 in `core/src/normalise.test.ts` ("refuses 100,000 characters as invalid within a second") took 1,294 ms and 1,082 ms at a load average near 17 |
| `npm test`, three times in a row | 0, 0, 0 | Vitest 670 passed and pytest 417 passed each time; 123 s, 129 s and 87 s at load averages of 12.7, 12.2 and 11.1                                                                                                               |

CI rebuilds the three new samples on GitHub's x86-64 runner; the run is named in the pull request.

## Round 3: the timing guards of entry 4

The two timing tests of the length guard in `core/src/normalise.test.ts` measured the wall clock, which a load near 17 on this two-core machine stretched past one second. Both now measure the processor time of the test's process (`process.cpuUsage`, user and system) around the parser calls, with the same bounds: 1,000 ms for the 100,000-character texts and 500 ms for the worst shapes at the limit. `core` has no Node types, so the test declares the one call it uses.

| Measured outside Vitest, at a load average near 11.5                                   | Processor time | Wall clock  |
| -------------------------------------------------------------------------------------- | -------------- | ----------- |
| Every parser, the ten shapes of 100,000 characters                                     | 9 to 28 ms     | 20 to 43 ms |
| Every parser, the ten shapes at the limit                                              | 0.3 to 10.6 ms | 0 to 18 ms  |
| The slowest guarded text, "1234567 " and 1,992 commas, with today's `parseBankAccount` | 4.8 ms         |             |
| The same text with `b1c9f43`'s `bankNamed`                                             | 5,075 ms       |             |
| `parseBankAccount`'s ten shapes at the limit with `b1c9f43`'s `bankNamed`              | 10,128 ms      | 39,740 ms   |

With `b1c9f43`'s `bankNamed` planted back in `core/src/normalise.ts`, the row at the limit fails: `expected 10287.196 to be less than 500`, after 48,805 ms on the wall clock; the file was restored. The 100,000-character rows stay green under that plant, because the length is refused before any pattern runs.

`npm test` three times in a row, all exit 0 with Vitest 670 passed and pytest 417 passed: 113 s at a load average of 11.8, 158 s with the load rising from 11.7 to 19.6, and 106 s with the load falling from 19.6 to 10.9.
