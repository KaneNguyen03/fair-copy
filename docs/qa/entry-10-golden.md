# Entry 10: the golden set

The sets every later figure is counted on, drawn by `npm run golden` from seeds and from entry 8's labels, with the splits held by tests, thirty test documents sealed by hash, the damage spread by a plan, the shop's records for the reconciliation cases, and what a reader that never reads a field can tell. Branch `KaneNguyen03/fc-10-golden` from `main` at `3f7f516`. `docs/golden.md` describes it; this log keeps the commands and what they gave.

## What was read first

- In the plan: entries 10, 11, 12, 13, 15, 16, 21 and 27; section 2's reconciliation rules; section 4 whole; section 5.
- `docs/schema.md`, `docs/generator.md` ("Splits" most), `docs/damage.md` (doubt, the record, what these pages cannot show), `docs/data/licences.md`, `docs/data/manifest.json`, `docs/data/fatura-templates.json`, `docs/qa/spike-1.md` and its results; `AGENTS.md` rules 6 and 7.

## The first commit: the last condition of pull request 11

`5ed9796`: "the one still there" in `README.md`, `docs/plan.md` and `docs/qa/entry-09-fcc.md` read as one of the 2014 forty; it was one of ten drawn from Deepform's 2020 labels. With it the review's Notes: the printed papers are ours and FATURA's, "most are gone" became "9 of 10 drawn answer 'Invalid File ID'", and the design note says which screenshots show what.

## The commands

| Command                                         | Where                                         | Result                                                                                                                                                                                     |
| ----------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run golden`                                | this machine, with CORD and FATURA imported   | the files of `docs/golden/` and `db/seed.sql`; 1,519 documents: test 230, calibration 300, dev 989                                                                                         |
| `uv run pytest -q batch/tests/test_golden.py`   | this machine                                  | 13 passed                                                                                                                                                                                  |
| `golden.yml`, job `list`, on `d44958a`          | GitHub runners, x86 and Arm (run 52356543043) | after `fair_copy_batch.public fetch` and `import` of CORD and FATURA, `npm run golden` gave every file byte for byte as committed on both: `git diff --exit-code -- docs/golden db` exit 0 |
| `golden.yml`, job `readability`, 8 shards       | GitHub runners, x86 (run 52356543043)         | 250 test and calibration papers damaged by their plan, every value counted plainly readable or doubtful                                                                                    |
| `npm run golden -- merge --folder <the shards>` | this machine                                  | `docs/golden/readability.json`                                                                                                                                                             |

The hashes the runners printed for the files they made: `sets.json` `f17d66a2…`, `cases.json` `c762f06f…`, `sealed.json` `af8c0008…`, `fields.json` `59de5f3c…`, `trivial.json` `0ccac4c7…`, `seed.sql` `157fbc1d…`, the same on both platforms and the same as committed.

## What the draws found

- **Two seeds gave one paper.** The first draw stopped: layout one's seed 28 was drawn into calibration, and it is the base of HI-5, whose truth differs from it by its id alone (the hidden line is not a truth field). The supplier and number of an HI paper now count with its base's papers, so the bases of HI-1 to HI-6 are refused as papers of their own; a test holds it.
- **The spike's 20 receipts match 29 labels** of CORD's dev split by their four amounts: several receipts print only a total, and their images, which would tell them apart, were never fetched. All 29 are kept out of the fit.
- **Test told from calibration.** With calibration's first mix of papers (55 invoices, 15 long, 40 of layout one, 25 receipts, 15 orders), the trivial reader told test from calibration on the papers they share at 0.596, chance 0.5, p 0.01. Calibration's mix now follows the test split's (65, 18, 46, 14, 7): 0.561, p 0.095.
- **The duplicates told by the paper.** Dealt in the order of the papers' names, the duplicate cases fell mostly on Vietnamese papers and were told at 0.485, chance 0.25, p 0.005; dealt over a shuffled order, 0.288, p 0.144.

## The sets, the cases and the figures

In `docs/golden.md`: the sets by source and split, and the generated papers by kind; the reconciliation cases with their outcomes (each at least 10 test papers) and decisions (auto-accepted 23, needs review 19, on hold 44); the trivial reader's figures before and after; the plainly readable and doubtful values of every field by split and level; the CORD and FATURA fields with the plan's intervals against the drawn ones. The sealed thirty's hash is `e716452b3fd8a6132dd90923912b1fa9c48b01c6aeffcada2c877b328be96e98`.

## Each new test failing once

A script outside the repository writes each fault into its file, runs the test named and restores the file.

| Planted fault                                                        | Exit | Red                                                                    |
| -------------------------------------------------------------------- | ---- | ---------------------------------------------------------------------- |
| G1 a document moved by hand from test to dev                         | 1    | test_every_document_stands_once_and_in_the_split_of_its_parties        |
| G2 a supplier's tax number changed in the generator after the freeze | 1    | test_every_drawing_comes_out_again_from_its_seed                       |
| G3 the base of HI-5 drawn again as a paper of its own                | 1    | test_no_two_seeds_give_one_paper                                       |
| G4 every long invoice blurred                                        | 1    | test_the_damage_is_spread_by_its_plan                                  |
| G5 a page's hash changed                                             | 1    | test_one_paper_of_each_split_and_kind_renders_to_its_hashes            |
| G6 a receipt of the spike let into the fit                           | 1    | test_the_spike_receipts_are_a_look_and_stay_out_of_the_fit             |
| G7 a decision written by hand against the rules                      | 1    | test_each_outcome_of_each_rule_has_ten_test_documents_and_its_decision |
| G8 an outcome left with no documents                                 | 1    | test_each_outcome_of_each_rule_has_ten_test_documents_and_its_decision |
| G9 two test invoices of one supplier with one number                 | 1    | test_the_records_make_each_case_and_no_order_or_shared_order_matters   |
| G10 one purchase order for two invoices                              | 1    | test_the_records_make_each_case_and_no_order_or_shared_order_matters   |
| G11 another file reads the sealed list                               | 1    | test_nothing_but_the_open_command_reads_the_sealed_list                |
| G12 a supplier renamed by one letter not caught                      | 1    | test_a_supplier_renamed_by_one_letter_is_the_same_supplier             |

Two tests failed first on the code they test, before it was right: the sealed thirty's test counted the refusal's words with the thirty, and the reader test refused `command.py`, which then wrote the sealed list; the list is now written by `sealed.py` alone.

## Departures

- **No unreadable bank account.** The case is in the rule, but no value of a generated paper is known to be unreadable (`docs/damage.md`); it waits for entry 10b, now in the plan.
- **Supplier and bank outcomes go by supplier**, since they live in a supplier's record: the 16 papers of `one-digit` are one supplier's, and the supplier outcomes stand on one to three suppliers each.
- **The 20 receipts of the spike are 29**, by their labels; all 29 are kept out of the fit.
- **The CORD and FATURA documents of the sealed thirty are hashed over their labels**, not their images, which no entry has fetched.
- **CORD's and FATURA's counts are below what the plan foresaw**: 46 CORD receipts with a total (±8.9 points, not ±8.5), 105 of CORD's four amount fields (±5.8, not ±4.8 to ±4.2), 124 rows (±6.3, not ±4.7), 204 FATURA header fields (±4.1, not ±3.4). Every field can still be scored with its interval.
- **Calibration's mix of papers** is the test split's, not the first draw's.
- **The Vietnamese papers print no order number or bank account**: their order is found by supplier and total, and the order, amount, lines and bank rules are written `not printed` for them.
- **The tolerance's "1.00 USD" is read as 1.00 of the currency** for pounds, dollars and euros.
- **The sizes of the dev sets**, which the plan leaves open: 100 generated papers, 100 FATURA invoices, all 789 CORD train receipts.
- **CI reproduces the drawings, the plan, the cases and the sealed list on every run, and renders one paper of each kind in each split**; the whole list, byte for byte, is made again by `golden.yml` on both platforms, not on every run.
- **`docs/golden/` joins `.prettierignore`**, as `docs/generator/samples/` did: Prettier would reformat files `npm run golden` makes byte for byte.
- **`readability.json` comes from the runners**, merged here; `npm run golden` does not make it, since the damage takes a runner's hour.

## The gates

| Command                                            | Exit        | Result                                                                                |
| -------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `npm run lint`                                     | 0           | ESLint twice, Prettier, Ruff, `no_comments.py`, `privacy_gate.py` and `cord_lines.py` |
| `npm run typecheck`                                | 0           | `tsc -b`, Ruff's ANN rules, mypy strict over 80 files                                 |
| `npm test`, three times in a row on the final head | in the logs | each run's end is in the pull request's logs comment                                  |
| CI on the pull request                             | in the body | `lint`, `types`, `test`                                                               |

Before every push, every added line was counted against the 7,311 printed rows of CORD's labels: matches standing on one or two receipts are two-token coincidences of the code and of a count (`missing % 2 == 0`, an index, `"rounding": 2` in `fields.json`).

## Not verified

- The trivial reader is one reader of a few features; a cleverer one could tell more.
- The fuzzy threshold that entry 16 will set must accept a name one letter away; this entry writes that decision down but cannot check a threshold that does not exist yet.
- Kane's papers and receipts are empty places.
