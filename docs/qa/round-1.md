# Round 1: the whole, as a stranger gets it

Plan entry 21, test log. Everything was done on 2 January 2027 (UTC) on `main` at `0c57dc7`, from a clone of its own. No model ran, nothing of the sealed thirty was opened, and nothing of a CORD receipt stands here. The author mends what is found, in a pull request of their own.

**Verdict: the next stage can begin once B1 is mended, which is three sentences and one list.** A clone works by the written steps, every gate is green, and the figures agree. What is not true is what the README says about the material in the repository.

**How far I was a stranger.** I had built nothing here. But `AGENTS.md` and short notes of earlier reviews of this project, made on the same machine, were in front of me before I began. I did not look any of them up.

## Findings

### Blocker

**B1. The README and the licence page say that nothing of CORD and FATURA is in the repository. Both are.** `README.md`, "Licences": "Neither is in the repository". `README.md`, "Two public sources": "Neither is committed". `docs/data/licences.md`, first paragraph: "Neither is committed".

- Ten whole pages of FATURA stand in `site/public/papers/` and `site/public/gallery/`, byte for byte as published. `tools/allowed_media.json` lists 30 files with the source `FATURA`. Its words and labels stand in `evals/words/` and `evals/keys/`.
- The amounts and quantities of the labels of 142 CORD receipts stand in `evals/keys/cord-*.json`, with the attribution in the file. No text does: all 301 texts in the key of test are `withheld`.
- Further down `licences.md` tells the ten pages rightly, so it contradicts its own first paragraph. Its list "What is committed" for CORD names the manifest, the hashes and counts, and leaves out the keys, `evals/additions/` and the predictions.
- To see it: `grep -n "Neither is" README.md docs/data/licences.md`, then `grep -c FATURA tools/allowed_media.json`.

Nothing private is out by this, and the licence allows all of it. It is the sentence that is false, in the place where somebody looks for the licence.

### Should-fix

**S1. Nothing says how to open the site.** The README calls it standing and not deployed, and gives no command and no picture of it. `AGENTS.md` has `npm run build` and the browser run, and neither shows the site to a person. Whoever builds it and opens `site/dist/index.html` gets an empty page, since its script is asked for at `/assets/`. There is no script to serve it. `npx --no-install vite preview site` works, and one has to know that. So the part with the most work in it is the part a stranger does not see.

**S2. The first invoice that the site offers is released with a wrong answer, and the question leads to it.** "Open an invoice on hold" opens `generated-000372`. It prints VAT at 20% and at 0%. The last question is "Tax rate", with "B reads 20%". The key has no rate there, because the field means the one rate of a paper that has only one. Nothing on the card says so, 20% stands on the page, and whoever takes it gets "Released" without a mark.

- The same question stands on four of the sixteen papers: `generated-000049`, `generated-000338`, `generated-000372` and `generated-long-000026`. On calibration's papers of ours B alone gives such a rate on 32, and on 31 of them the key has none.
- The project's own browser run does it too: `a_paper_is_released` in `tools/site_run.py` takes B's reading twice and expects "Released".
- `docs/screens.md` says that a wrong answer is taken as it is given. It does not say that this question asks for something other than what it seems to ask.

### Notes

1. **No gate stops an unpinned action.** With `actions/checkout@v7` in `ci.yml` the lint's gates stay green, and no test reads the workflows. All 59 uses are pinned by commit today.
2. **The README's figures are typed by hand, and little holds them.** With 8.4% for 9.4% in the README's table the tests of the scorecard, the records and the additions stay green. Today they all agree (below).
3. **One documented command does not give the committed file.** `node tools/merge.ts predict calibration` writes the commit of today into the head, so two lines differ; all 300 documents are the same. The next command of the same line in `AGENTS.md`, `npm run compare … > …`, then refuses and leaves the committed comparison empty, unless the prediction is scored first.
4. **The pictures in `docs/screens/` depend on which Chromium is used, and no page says which.** With Chromium's headless shell 159 all 25 come out byte for byte. With Chrome for Testing of the same version all 25 differ, and 16 have another size. `AGENTS.md` asks for "a Chromium or Chrome".
5. **The README's "Not built yet" leaves out entry 10b**, the surely unreadable values, and the evidence check that the plan's section 5 asks of every value. `docs/guard.md`, `docs/golden.md` and the plan say both.
6. **The README's drawing "How it works" stops before the readers.** It shows how the papers and labels are made, and not the two readers, the merge, the records or the site.
7. **`licences.md` gives for CORD an "attribution line the site shows". The site shows it nowhere.** The scorecard names CORD and prints its figures, without its authors or a link.
8. **One command in `AGENTS.md` fails as written:** `uv run python -m fair_copy_batch.public fetch|import cord|fatura` needs `PYTHONPATH=batch/src`, as the other commands there have it. `npm run golden` cannot be replayed without it.
9. **Sentences that were overtaken.** `docs/golden.md` says that no entry has fetched the images of CORD and FATURA; entry 13 did. `docs/metrics.md`, under its limits, has twenty broken scorers where there are twenty-eight. `AGENTS.md`, rule 7, waits for a protection rule on `main`; it stands and asks for the three jobs and `qa-review`.
10. **Sizes that no test holds have moved a little:** `drawn.json` has 222,945 bytes for 222,934, the first view weighs 819 kB for 817, `figures.json` 17.5 kB for 15.
11. **GitHub's line about the repository is of the first days:** "In progress … Has a generator of papers with exact truth."
12. **The built script carries no licence notice of React,** whose MIT licence asks for one in copies. It matters when the site is deployed. The five fonts carry theirs inside the file.
13. **`npm audit` names one moderate fault,** in `minimatch` 11, which only the lint uses.

## 1. As a stranger

Written at 07:57, from `README.md` and four pages it leads to: `docs/README.md`, `docs/scorecard.md`, `docs/screens.md` and `docs/data/licences.md`. The text is as it was, but for its first line, which gave a wrong end time.

> - **What it is.** A document reader for invoices and receipts that is built in the open, step by step, by one person with agents. Two free models read a picture, a deterministic TypeScript step keeps what both agree on, checks it against a shop's suppliers and orders, and asks a person about the rest. The site is the clerk's desk plus an honest scorecard. It is a portfolio piece and not a product.
> - **What works.** I can clone it, run the checks, draw invoices and receipts from a seed, and open a site with a queue of sixteen papers, a scorecard, a gallery of faults and a walk through one invoice. I cannot put in a paper of my own: the models ran earlier, as batch jobs, and nothing says how I would read a picture of mine. The README does not say how to start the site.
> - **How good it is.** On its own made-up papers about 92 to 93 values in 100 are right, on real receipts 65 to 81, on FATURA 87 to 92. Of what passes without a person 0.1% is wrong on its own papers, 9.4% on real receipts, 4.6% on FATURA, and the plan allowed 2%. 86% of the values pass, but not one of 150 papers goes through without a person. The thirty sealed papers are not in the figures.
> - **What it does not do.** Nothing is deployed. No real invoice was ever read. No PDF is read. No Vietnamese name can be written by reader A. No receipt is shown.
> - **What I believe about the material.** No picture and no text of CORD or FATURA is in the repository ("Neither is in the repository"). Everything I see is invented by the generator.
> - **What I expect of the checks.** Node 26 and uv are all I need; the six commands under "Run the checks" pass on a clean machine.

**What of it was wrong.** The fifth point, by the two sentences of B1. In the second, "open a site": I could not, by anything written (S1). The rest held.

## 2. From nothing

Fresh clone, empty caches for npm, uv and Python, Node 26.13.1, uv 0.13.13, Python 3.12.16 on Arm. The machine was shared and under a load of 10 to 45 on two cores, so the times say nothing about the project.

| Command                      | Result                                                              |
| ---------------------------- | ------------------------------------------------------------------- |
| `npm ci`, `uv sync --locked` | exit 0, 16 seconds together                                         |
| `npm run lint`               | exit 0, 3 min 43 s                                                  |
| `npm run typecheck`          | exit 0, 2 min 12 s                                                  |
| `npm test`                   | exit 0, 52 min 52 s: 1,343 passed in Vitest and 2,079 in pytest     |
| `npm run build`              | exit 0                                                              |
| `npm run generate`, damage   | ten invoices and 27 damaged ones, as the README and `AGENTS.md` say |
| `tools/site_run.py`, whole   | exit 0, 168 states in 871 seconds, Chrome for Testing 159           |

What I had to know and could not read: how to open the site (S1), and the path for the fetchers (note 8).

## 3. Replay

Each command ran in a second clone and wrote over its files there; then git compared them with the committed ones. I checked for each that the files had been written. "Same" means byte for byte.

| What                                                       | Command                                                                 | Same                                                     |
| ---------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------- |
| The samples, 29 files of nine papers                       | `npm run generate` with each paper's seed                               | yes                                                      |
| The damage, 45 images                                      | `python -m fair_copy_batch.damage.hashes`                               | yes                                                      |
| The golden list, records and keys                          | `npm run golden`, after fetching and importing both sources             | yes, 23 files                                            |
| The same with the additions' keys, x86 and Arm             | workflow `golden.yml`, run 53270095129                                  | yes, all 26 files it hashes, on both                     |
| `docs/golden/readability.json`                             | the same run, eight shards and the merge                                | yes                                                      |
| Results of every committed prediction                      | `npm run score`                                                         | yes                                                      |
| Losses, A and B side by side, made-up values, signals      | `tools/losses.ts`, `together.ts`, `invented.ts`, `signals.ts`           | yes, both splits                                         |
| What passes and what is at fault                           | `node tools/confidence.ts calibration test`                             | yes                                                      |
| One reader alone                                           | `node tools/alone.ts`, `tools/alone_again.py`                           | yes; the second count finds none of 42 rows otherwise    |
| Choice, calibrator and frozen record of the merge          | `node tools/merge.ts choose`, `calibrate`, `freeze`                     | yes                                                      |
| The merged prediction of calibration                       | `node tools/merge.ts predict calibration`                               | **no:** the commit and the hash in the head (note 3)     |
| The merge against A and against B, both splits             | `npm run compare`                                                       | yes, four files                                          |
| The records: calibration's decisions, gate, record, tables | `node tools/reconcile.ts judge calibration`, `gate`, `freeze`, `table`  | yes                                                      |
| A receipt's additions                                      | `npm run additions -- calibration`, then `golden.recount`               | yes, and the second count agrees                         |
| Which values are printed on their paper, calibration       | `python -m fair_copy_batch.vision.invented`                             | yes                                                      |
| The queue, the places, the scorecard, the papers, the walk | `tools/desk.ts`, `desk places`, `scorecard.ts`, `gallery.ts`, `walk.ts` | yes                                                      |
| The 110 pictures of the site                               | `desk fetch`, `desk pictures`, `desk.gallery fetch`, `desk.gallery`     | yes, FATURA's ten taken from Zenodo again                |
| The 12 mock-ups and the 25 pictures of the site            | `tools/design_screenshots.py`, `tools/site_run.py --shots`              | yes with the headless shell, **no** with Chrome (note 4) |
| The types of the schema                                    | `npm run schema:types`                                                  | yes                                                      |

Of the 73 files in `evals/results/` I made 69 again. `reconcile-test.json` comes from a command that runs once; `npm test` decides its cases again and compares. The three NotaBench comparisons need that project's own files.

**What no command makes again without a model or a run on GitHub:** the words, answers, raw features and frozen records of A and B, their predictions' heads, the two readings in `evals/walk/`, `docs/qa/spike-1/results/`, and `docs/damage/eye-check.json`. `tools/cord_lines.json` has a new salt each time it is made. CI holds the fields of our papers and of FATURA to the committed words and answers.

## 4. The figures across the documents

Each was worked out from its results file by a script and then looked for in the README, `docs/`, the plan and the texts of the 25 pull requests. **All agree.** No older figure is left standing as today's; where one is told, as the reviewer's 75.8% for A alone, the page says what it was.

| Figure                                               | From the results file          | Also in                                                                             |
| ---------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------- |
| A, values right, test                                | 90.2% (87.4 to 92.6)           | README, results, extractor-a, extractor-b, plan                                     |
| B, values right, test                                | 92.6% (90.0 to 94.8)           | README, results, extractor-b, plan                                                  |
| The merge, values right, test                        | 92.9%                          | README, results, merge, plan                                                        |
| The rules on perfect words, test                     | 96.5% (95.0 to 97.8)           | README, results                                                                     |
| A on ours, on CORD, on FATURA                        | 91.9%, 65.3%, 91.9%            | README, results, extractor-a, extractor-b, pull request 15                          |
| B on ours, on CORD, on FATURA                        | 93.6%, 81.3%, 87.3%            | README, results, extractor-b                                                        |
| Papers wholly right: A, B, the merge                 | 35, 15 and 11 of 150           | README, results, merge, plan, pull request 17                                       |
| Totals of A and of B                                 | 123 and 120 of 135             | README (A), results                                                                 |
| Places filled by B, test and calibration             | 538 of 2,581; 1,045 of 4,741   | results, extractor-b, plan                                                          |
| Passes, all papers, test and calibration             | 86.2%; 87.0%                   | README, results, merge, plan, pull requests 17 and 24                               |
| Passes, by source, test                              | 88.2%, 59.0%, 83.2%            | README, results, merge, the site                                                    |
| At fault of what passes, all, test                   | 27 of 4,043, 0.7% (0.3 to 1.2) | results, merge, plan, the site, pull request 17                                     |
| The same, calibration                                | 25 of 7,236, 0.3%              | README, results, merge                                                              |
| The same on ours                                     | 2 of 3,700, 0.1%               | README, results, the site, pull request 17                                          |
| The same on CORD                                     | 18 of 192, 9.4% (3.4 to 16.8)  | README, results, merge, plan, the site, pull requests 17, 22, 23                    |
| The same on FATURA                                   | 7 of 151, 4.6% (1.8 to 8.3)    | README, results, merge, plan, the site, pull request 17                             |
| Of CORD's 18, additions                              | at least 13                    | README, results, merge, metrics, scorecard, plan, the site, pull requests 22 and 23 |
| CORD on calibration, and additions                   | 15 of 503; at least 10         | README, results, merge, metrics, gallery, plan, the site, pull request 22           |
| A alone, one threshold                               | 45.8% passes, 3.6% at fault    | README, results, merge, plan, pull request 24                                       |
| A alone, each source its own threshold               | 64.9%, 12.9%, 3.6%             | merge, plan                                                                         |
| B alone                                              | nothing passes                 | README, results, merge, plan, the site, pull request 24                             |
| Papers with a wrong value that passed                | ten of 6,733 values            | README, gallery, the site                                                           |
| Passed on FATURA without a label; on doubtful places | 453; 262                       | gallery, the site                                                                   |
| Right decisions at once, test and calibration        | 45 of 71; 334 of 516           | README, results, reconcile, plan, the site                                          |
| The same by A alone and B alone, test                | 46 and 60 of 71                | README, results, reconcile, plan, the site                                          |
| False holds, test and calibration                    | 13 of 47; 48 of 219            | README, results, reconcile, plan                                                    |
| Decided without a question                           | 23 of 71; 163 of 516           | README, results, reconcile, plan                                                    |
| Second copies held by their own rule, test           | 10 of 12                       | README, reconcile, plan                                                             |
| Questions on a paper, the middle one, test           | 8                              | the site                                                                            |
| The queue: values alike, questions                   | 520 of 729; 248                | screens, the site                                                                   |
| Files in the allow list                              | 167                            | README                                                                              |
| States of the browser run                            | 168                            | README, screens, entry 20's log, pull requests 24 and 25                            |

"54 of the 83 are whole" with names, addresses and item texts left aside stands in the README alone. I counted it with the project's scorer, and it is right.

## 5. The promises of the plan

| Promise                                                         | Today                                                                                  |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Threshold 1: every output fits the schema                       | not met by B, 446 of 450 papers; said in the plan and in `extractor-b.md`              |
| Threshold 2: the results come out again                         | kept; planted faults turn it red                                                       |
| Threshold 3: at most 2% at fault, half accepted                 | kept over all papers; the README and the site say that two sources miss it             |
| Threshold 4: no drop against A or B                             | kept, on figures named beforehand                                                      |
| Threshold 5: no missed hold; false holds under the target       | kept, 27.7% for at most 30%                                                            |
| Threshold 6: hidden instructions                                | kept by a reading that was chosen with its result known; said                          |
| Threshold 7: tests of the normalisers                           | kept                                                                                   |
| Limits on files: size, first bytes, pixels, pages, time         | kept, stricter than promised; on Linux alone, said                                     |
| The evidence check; the blur score                              | not built; said in the plan, `merge.md` and `guard.md`, and not in the README (note 5) |
| No real image before the sign-off                               | kept; no file of the sign-off exists, and the gate works                               |
| Answers stay in the browser; no upload                          | kept; the run finds no request to another host                                         |
| Licences listed, attribution shown                              | FATURA's kept; CORD's line is not on the site (note 7), and B1                         |
| One block by source with intervals; the visitor's sentence      | kept, with the counts of what was read                                                 |
| Curves: flagged fields, trade-off, reliability                  | left out of the page; said in `scorecard.md`                                           |
| A queue with filters and a button to hold                       | otherwise; said in `screens.md` and the plan                                           |
| Structured tables by PP-StructureV3; a container for the damage | otherwise; said                                                                        |
| Runner-hours, at most 40 a pass                                 | kept: 3.4 and 19.3                                                                     |
| `axe-core` on each state, 390 and 1,280 pixels                  | kept                                                                                   |
| FCC's invoices; 230 test documents                              | dropped with its reason; 150 read and 30 sealed, the rest waits for Kane               |
| Entry 10b, surely unreadable values                             | not begun; in the plan, and not in the README (note 5)                                 |

I found nothing that vanished from all the documents without a word. What the README leaves out is in the notes.

## 6. The site by hand

By keys alone, in Chrome for Testing 159, at 390 and at 1,280 pixels.

- **An invoice to its release.** From the queue `generated-000372` is seven Tabs away. Its account was answered with A's reading, which lifts the hold, then its address, then its rate. The focus went to the next question each time, was in sight and had a ring, and the page said how many were left. That way ends in S2.
- **A wrong answer.** An account with one wrong digit keeps the paper on hold: "Bank account is not on record for this supplier", and "does not pass its check". After a reload the answer is still there, can be taken back, and the queue counts it.
- **Every page from every other.** From the four pages, a paper and a wrong address to each of the four, at both widths: 48 of 48 ways, each with the focus on the heading at the top. The way back of the browser works. A large page opens, closes with Escape and gives the focus back.
- **Width.** Nothing is wider than its window at 320, 390 and 1,280 pixels.
- **Whether to trust it.** The scorecard says the worst first and says what it does not show. Somebody who wants to know gets the answer in the first two sentences.
- **The tree for readers by ear,** from top to bottom on the four pages, a held paper, a FATURA paper and a wrong address: one first heading each, the outline without gaps, every box, button and field with a name. It was read as text and not heard.

## 7. A bad day

Each fault alone, in a copy, under a limit of time, and taken back after.

| Fault                                                       | What stops it                                                               |
| ----------------------------------------------------------- | --------------------------------------------------------------------------- |
| A results file is missing                                   | `tools/scorecard.test.ts`                                                   |
| A picture of the site is missing                            | `tools/desk.test.ts`                                                        |
| One value of a prediction changed                           | `tools/score.test.ts`, twice: by the hash and by the rules                  |
| One figure of a results page changed by hand, four pages    | the tests of the score, the records, one reader alone and the additions     |
| One figure of the site's file changed                       | `tools/scorecard.test.ts`                                                   |
| A picture outside the allow list, also under another suffix | `tools/privacy_gate.py`                                                     |
| A listed picture with one byte more                         | `tools/privacy_gate.py`                                                     |
| A label line of CORD in a page, and in a commit message     | `tools/cord_lines.py`, both; it prints a count and no text                  |
| The same line broken over two lines                         | nothing; `entry-08-public-data.md` says so                                  |
| An action that is not pinned                                | **nothing** (note 1)                                                        |
| A figure of the README's table changed                      | **nothing** in the three tests that read the README or its figures (note 2) |

## 8. Links and licences

- **Inside:** 242 links in 85 Markdown files, with their anchors: none is broken.
- **Outside:** 100 addresses, one pass, one every two seconds, as a plain client. 87 answer. Eleven refuse such a client with 403: ten pages of Vietnamese law at two sites and one of the FCC. Two gave no answer in 25 seconds: `rrc.cvc.uab.es` and `vaft.edu.vn`. None says that a page is gone.
- **Pictures:** all 167 are in the list with hash, source and licence. On the site each picture of FATURA has its line with the licence, and the whole attribution stands on the queue, on its papers and on "Papers".
- **Fonts:** each of the three folders has its licence, and the five fonts of the site carry copyright and licence inside.
- **Private things:** no path of a home folder, no address, no key and no machine's name in the tracked files or the texts of the pull requests. Every commit in the public history has the noreply address.

## Not checked

- A screen reader, a phone, Firefox, Safari, and the site on paper.
- The commands that run once on test, and the test halves of `vision.invented` and of the rule mapper. The results on test were made again from the committed predictions alone.
- The workflows of A, B, the spike and the damage. That the words and answers are what the models gave stands on the earlier reviews.
- Whether the eleven pages behind a 403 hold what is said of them.
- x86 beyond the golden workflow and CI.
- The unpinned action and the changed README against the whole of `npm test`; I ran the gates of the lint and three test files, and looked through the tests for anything that reads a workflow.
