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
- **The duplicates told by the paper.** Dealt in the order of the papers' names, the duplicate cases were told at 0.485, chance 0.25, p 0.005; dealt over a shuffled order, 0.288, p 0.144. _Corrected in the second round:_ this log first said the duplicates of the first draw fell mostly on Vietnamese papers. They did not: no duplicate ever fell on a Vietnamese paper, in either draw, since the dealing counted `not printed` as an outcome already taken (the attack's R5); the 0.485 came from the English papers' order of names.

## The sets, the cases and the figures

In `docs/golden.md`: the sets by source and split, and the generated papers by kind; the reconciliation cases with their outcomes (each at least 10 test papers) and decisions (auto-accepted 23, needs review 19, on hold 44); the trivial reader's figures before and after; the plainly readable and doubtful values of every field by split and level; the CORD and FATURA fields with the plan's intervals against the drawn ones. The sealed thirty's hash is `e716452b3fd8a6132dd90923912b1fa9c48b01c6aeffcada2c877b328be96e98`. _Corrected in the third round:_ that was the first round's set. The cases now hold no outcome to ten papers (the plan no longer asks it), the decisions are auto-accepted 13, needs review 46, on hold 27, and the sealed thirty's hash is `b91cefe0…`.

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

## The second round: the attack, the review and the planner's decision

Read first: the attack on `d1b6361` (eight findings on the cases, eight on the splits, two missed by each attacker), the review of `d1b6361` (B1, S1 to S4, N1 to N7) and the planner's amendment to section 2 for an invoice that prints no order number, now in the plan with its date and reason.

**The broken engines, red first.** `batch/tests/test_golden_engines.py` was written before the cases were dealt again, and run on the cases and records of `d1b6361`: the decider of section 2 (with the amendment) got all 86 decisions, and eleven of the twenty-one broken engines lost fewer than five, nine of them none. Then the cases were dealt again; the same test, now:

| Engine                                       | `d1b6361`, all 86 | `d1b6361`, without its sealed 71 | Now, all 86 | Now, without the sealed 71 |
| -------------------------------------------- | ----------------- | -------------------------------- | ----------- | -------------------------- |
| the decider of section 2                     | 0 of 86           | 0 of 71                          | 0 of 86     | 0 of 71                    |
| no order rule                                | 3 of 86           | 3 of 71                          | 24 of 86    | 20 of 71                   |
| closed orders accepted                       | 0 of 86           | 0 of 71                          | 5 of 86     | 4 of 71                    |
| another supplier's order accepted            | 0 of 86           | 0 of 71                          | 5 of 86     | 4 of 71                    |
| overcharges passed                           | 0 of 86           | 0 of 71                          | 6 of 86     | 3 of 71                    |
| undercharges passed                          | 10 of 86          | 9 of 71                          | 6 of 86     | 4 of 71                    |
| 1% lost, GBP                                 | 0 of 86           | 0 of 71                          | 5 of 86     | 2 of 71                    |
| 1% lost, VND                                 | 0 of 86           | 0 of 71                          | 0 of 86     | 0 of 71                    |
| cap lost, GBP                                | 7 of 86           | 6 of 71                          | 6 of 86     | 4 of 71                    |
| cap lost, VND                                | 2 of 86           | 2 of 71                          | 6 of 86     | 5 of 71                    |
| received quantity never read                 | 6 of 86           | 5 of 71                          | 5 of 86     | 3 of 71                    |
| ordered quantity never read                  | 0 of 86           | 0 of 71                          | 5 of 86     | 5 of 71                    |
| duplicates by number only                    | 7 of 86           | 7 of 71                          | 5 of 86     | 4 of 71                    |
| duplicates by total only                     | 9 of 86           | 8 of 71                          | 5 of 86     | 3 of 71                    |
| duplicates over all suppliers                | 0 of 86           | 0 of 71                          | 6 of 86     | 5 of 71                    |
| duplicate window of 6 days                   | 7 of 86           | 7 of 71                          | 5 of 86     | 4 of 71                    |
| duplicate window of 8 days                   | 7 of 86           | 5 of 71                          | 6 of 86     | 4 of 71                    |
| no bank rule                                 | 12 of 86          | 9 of 71                          | 5 of 86     | 5 of 71                    |
| name at any distance up to 15 letters        | 0 of 86           | 0 of 71                          | 7 of 86     | 7 of 71                    |
| an exact name refused                        | 19 of 86          | 15 of 71                         | 28 of 86    | 23 of 71                   |
| a doubt about the order passed over          | 0 of 86           | 0 of 71                          | 5 of 86     | 5 of 71                    |
| an invoice equal to its order sent to review | 19 of 86          | 15 of 71                         | 12 of 86    | 11 of 71                   |

`1% lost, VND` cannot be made to fail: no Vietnamese paper totals under 1,000,000 VND, so 1% of its order always exceeds 10,000 VND and the cap is the tighter half. It is named as untried in `docs/golden.md`, and the test holds that it loses nothing. Without the sealed thirty, eleven engines lose fewer than five; the document says entry 16 prints that column and entry 27 scores all 86.

**What moved, and why.** No English test invoice totalled under 149.93, so no order was small enough for 1% to bind (the attack's R3), and Lowmoor, whose changed account holds every one of its papers, had 18. The rule for test and dev invoices now takes at most six of the changed account's supplier and the first eight under 100.00 of the others. Test: seeds 212, 248, 265, 301, 306, 340, 349 and 376 (Lowmoor) out; 850, 987, 2453, 3521, 3902, 4564, 6083 and 6236 (Quillfield and Silverbirch) in. Dev: 62, 101, 126, 147, 181, 194 (Fennhallow), 218 and 231 out; 238, 897, 903, 1027, 1100, 1105, 1163 and 1207 in. The damage plan was dealt again over the new list, the sealed thirty drawn again by their seed (`b91cefe0…`), and the readability counted again on the runners. Calibration did not move.

| Finding                                                     | What was done                                                                                                                                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1, SPLIT-1: the order rule decided no paper                | the cases are dealt again by templates; each outcome that changes a decision is the only reason on at least two papers, and the order rule's engines lose 5 to 24 decisions           |
| R2, SPLIT-3: no clean English invoice                       | ten wholly clean English papers, all unsealed, a test holds ten; decisions by language and layout, the silent-error denominators and what gave are in `docs/golden.md`                |
| R3, SPLIT-4: one sign, no small order, no over-ordered line | both signs of `within`, `cap`, `one per cent` and `outside`, held by a test; eight invoices under 100.00; `over order` beside `short`; VND judged against the order found             |
| R4, SPLIT-2: outcomes nobody could find                     | the amendment; an order no paper names is filed without a number; amount and lines are `no order` where there is none; the decider skips no paper                                     |
| R5: no Vietnamese duplicate                                 | duplicates on layout one; another supplier's earlier invoice with a paper's number or total; the first-draw sentences corrected here and in `docs/golden.md`                          |
| R6, SPLIT-5: one supplier for name and bank                 | the changed account is Lowmoor's, found by tax number; a firm three letters from layout two's off-file seller is on file; letters and digits change in the middle                     |
| R7: decisions on doubtful values                            | `readability.json` lists each case's doubtful rule inputs; entry 16 reports those papers apart                                                                                        |
| R8, B1: the sealed thirty in every count                    | every count stands beside its count without the thirty; the outcomes under ten are named; which entry may score what is written in `docs/golden.md` and in plan entries 11, 13 and 16 |
| Missed: no cases outside the test split                     | `db/seed-dev.sql` and `cases-dev.json`, dealt the same way; "accept a name one letter away" is gone                                                                                   |
| Missed: no denominator for silent errors                    | 13 right acceptances, by language and layout, with their Wilson bounds                                                                                                                |
| SPLIT-6                                                     | `docs/golden/distinct.json` counts the distinct values behind each field; the half-width is called a lower bound; entry 11 resamples by party and by document                         |
| SPLIT-7                                                     | the mix is kept because it is the test split's; the splits are still told apart within each kind                                                                                      |
| SPLIT-8, S1                                                 | 8 calibration and 29 dev templates of FATURA, with 6 or 7 and 3 or 4 documents                                                                                                        |
| S2                                                          | the workflow's job `merge` merges the shards and fails on a difference; it went red first on the stale file                                                                           |
| S3                                                          | tests of the decision table, the empty places, the spike's mark, the papers of each kind and the invoice rule; what only the workflow holds is said in `docs/golden.md`               |
| S4                                                          | the README lists the golden set under what works                                                                                                                                      |
| N1, N2, N5, N6, N7                                          | in words, in `docs/golden.md` and in plan entries 10b, 11, 13, 15 and 16                                                                                                              |
| N3, N4                                                      | limits in `docs/golden.md`, for entry 12                                                                                                                                              |

**Each new test failing once**, by the same kind of script:

| Planted fault                                                | Exit | Red                                                                 |
| ------------------------------------------------------------ | ---- | ------------------------------------------------------------------- |
| E1 a label written by hand against the records               | 1    | test_the_decider_of_section_2_finds_every_label_of_every_paper      |
| E2 the cases and records of d1b6361                          | 1    | test_every_broken_engine_loses_five_decisions_or_is_named_untried   |
| E3 a number of the engines table changed                     | 1    | test_the_document_prints_the_engines_table                          |
| E4 a dev decision written by hand against the table          | 1    | test_the_decision_table_of_cases_gives_every_committed_decision     |
| E5 every outside amount on one side                          | 1    | test_each_changing_outcome_is_the_only_reason_on_some_papers        |
| E6 a clean invoice given a near miss                         | 1    | test_ten_english_invoices_are_wholly_clean                          |
| E7 a count of the outcomes table changed                     | 1    | test_the_document_prints_every_outcome_with_and_without_the_sealed  |
| E8 five invoices of the changed account allowed              | 1    | test_small_invoices_and_the_changed_account_are_drawn_by_their_rule |
| E9 an empty place moved from test to dev                     | 1    | test_every_split_holds_the_papers_it_was_drawn_with                 |
| E10 the spike's mark moved to another label                  | 1    | test_the_spike_mark_stands_on_the_labels_it_was_matched_to          |
| E11 two papers of one supplier with one order number         | 1    | test_no_two_papers_meet_a_rule_between_them                         |
| S2: `readability.json` left as it was while the papers moved | 1    | the workflow's job `merge`, on the first run of this round          |

**The runs of this round.** `golden.yml` run 52389650593 on `469768e`: the job `list` made every file of `docs/golden` and `db` byte for byte as committed on x86 and on Arm (`sets.json` `13a4c5c5…`, `cases.json` `16ed0107…`, `cases-dev.json` `0ea7b533…`, `sealed.json` `16c9ca61…`, `trivial.json` `5c8e8cb2…`, `seed.sql` `3232a777…`, the same on both); `readability` damaged the 250 papers in eight shards; `merge` failed on the stale `readability.json`, as planted. `npm run golden -- merge` here wrote it from those shards (`fe2b2fa6…`). Run 52390710292 on `653802b` made all of it again, `list` on both platforms and `merge` green. The workflow runs by `workflow_dispatch` only again; the push trigger was this round's alone.

## The third round: the re-review

Read first: the re-review of `d8c1f9b` (B2, S-a, S-b, N-a to N-d) and the coordinator's word as the plan's keeper.

**Red first.** The seven engines the re-review added, and the reasons counted beside the decisions, were run on the cases and records of `d8c1f9b`: the engine that looks an unnamed order up over every supplier's orders and the one that counts a closed order found by total failed no paper, decision or reasons, since no paper that prints no order number had another firm's open order or a closed order of its own within the tolerance.

| Engine                                              | `d8c1f9b`: decisions, reasons, either (of 86) | Now: decisions, reasons, either (of 86) | Now, of 71 unsealed: decisions, reasons |
| --------------------------------------------------- | --------------------------------------------- | --------------------------------------- | --------------------------------------- |
| an unnamed order looked up over every supplier      | 0, 0, 0                                       | 0, 5, 5                                 | 0, 4                                    |
| a closed order found by total                       | 0, 0, 0                                       | 3, 5, 5                                 | 2, 2                                    |
| the name tried before the tax number                | 0, 8, 8                                       | 0, 8, 8                                 | 0, 8                                    |
| the duplicate window counted from the goods receipt | 4, 5, 5                                       | 4, 5, 5                                 | 2, 3                                    |
| the amount's reason written as purchase order       | 0, 15, 15                                     | 0, 15, 15                               | 0, 10                                   |
| 1% of the invoice, not of the order                 | 2, 2, 2                                       | 2, 2, 2                                 | 1, 1                                    |
| the reason found by total left out                  | 0, 17, 17                                     | 0, 17, 17                               | 0, 13                                   |

**What moved.** Records and cases only; no paper, damage, seal or image changed. Five test and five dev papers found by total got, in the records, another firm's open order with their total (`found by total, another firm near`), and five more each a closed order of their own supplier with their total (`found by total, closed near`), on papers whose total stands more than 2% from every other paper's. In test, `found by total` went from 17 papers to 7, 5 and 5; in dev from 26 to 16, 5 and 5. No decision and no reason moved; `trivial.json` moved with the order outcome's labels.

**The plan.** Lines 21 and 290 no longer ask for ten test documents a case, with the date and the reason: ten of each let an engine without its main rule pass. In their place each clause of the rules is tried, shown by an engine without it that fails, and every figure prints its own n; line 210 keeps ten of ten only as an example of what a small n says, and the note of entry 16 no longer says "until entry 27".

**The runs of this round.** `golden.yml` run 52411346251 on `e45f7b9`, from a push to the branch: `list` made every file of `docs/golden` and `db` byte for byte as committed on x86 and on Arm (`cases.json` `d1df4936…`, `cases-dev.json` `e32b9d52…`, `trivial.json` `eac1e648…`, `seed.sql` `93a5efa2…`, `seed-dev.sql` `e81c60d9…`, the same on both), and `readability` and `merge` were green with `readability.json` unchanged. The push trigger is gone again.

**Each changed test failing once**, by the same kind of script:

| Planted fault                                           | Exit | Red                                                            |
| ------------------------------------------------------- | ---- | -------------------------------------------------------------- |
| F1 the cases and records of d8c1f9b                     | 1    | test_every_broken_engine_loses_five_papers_or_is_named         |
| F2 a near order's label written as plain found by total | 1    | test_the_decider_of_section_2_finds_every_label_of_every_paper |
| F3 a reasons count of the engines table changed         | 1    | test_the_document_prints_the_engines_table                     |

## Departures

- **No unreadable bank account.** The case is in the rule, but no value of a generated paper is known to be unreadable (`docs/damage.md`); it waits for entry 10b, now in the plan.
- **Supplier and bank outcomes go by supplier**, since they live in a supplier's record: the 10 papers of `changed` are Lowmoor's, found by its tax number, and each supplier outcome stands on one to three suppliers.
- **The 20 receipts of the spike are 29**, by their labels; all 29 are kept out of the fit.
- **The CORD and FATURA documents of the sealed thirty are hashed over their labels**, not their images, which no entry has fetched.
- **CORD's and FATURA's counts are below what the plan foresaw**: 46 CORD receipts with a total (±8.9 points, not ±8.5), 105 of CORD's four amount fields (±5.8, not ±4.8 to ±4.2), 124 rows (±6.3, not ±4.7), 204 FATURA header fields (±4.1, not ±3.4). Every field can still be scored with its interval.
- **Calibration's mix of papers** is the test split's, not the first draw's.
- **The Vietnamese papers print no order number or bank account**: by the planner's amendment to section 2 their order is found by supplier and total, and the amount and lines are judged against it; the bank rule is `not printed` for them.
- **The tolerance's "1.00 USD" is read as 1.00 of the currency** for pounds, dollars and euros.
- **The sizes of the dev sets**, which the plan leaves open: 100 generated papers, 100 FATURA invoices, all 789 CORD train receipts.
- **CI reproduces the drawings, the damage plan and the sealed list on every run, and renders one paper of each kind in each split**; the cases, the readability and the trivial reader are made again only by `golden.yml`, on both platforms, run by hand. _Corrected in the second round:_ this line first said CI reproduces the cases; no test called `cases.py`, `readable.py` or `trivial.py` (the review's S3).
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
- Kane's papers and receipts are empty places.
