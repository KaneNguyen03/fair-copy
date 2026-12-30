# Entry 14: extractor B reads the papers

Plan entry 14. Branch `KaneNguyen03/fc-14-extractor-b` from `main` at `143bf9e`, after pull request 15 was merged. This log keeps the commands, the runs and what they gave; [extractor-b.md](../extractor-b.md) says what it means and [evals/results.md](../evals/results.md) holds the figures.

## What the closing review of entry 13 left

| Note                                       | Change                                                                                                                                                                                                                              |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N1, the sixth rule and the eight papers    | `docs/extractor-a.md`: the rule without a paper behind it is the strip round a printed currency code; eight papers and not fifteen show the other. The rule was switched off over 1,189 sets of development words: no paper changes |
| N2, the fold's eleven papers               | `docs/extractor-a.md`: the share stands on eleven papers and is left unprinted for another reason than their number                                                                                                                 |
| N3, HI-2 misses the threshold too          | `docs/extractor-a.md` and the plan, twice                                                                                                                                                                                           |
| N4, a mark refuses whatever the confidence | the plan's note for entry 15                                                                                                                                                                                                        |
| N5, a receipt's flags                      | `docs/metrics.md`                                                                                                                                                                                                                   |
| N6, five printed ends of intervals         | `docs/qa/entry-13-extractor-a.md`                                                                                                                                                                                                   |
| N7, two cases of the leak test             | `batch/tests/test_reader.py`: the nearest number's receipts and a receipt of two pages; both bends seen red                                                                                                                         |

Words and tests only: no figure moved.

## The order of the work, on 30 December 2026 (UTC)

| Time      | What                                                                                                                                             | Runner-hours | Where                           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ | ------------------------------- |
| 01:43     | the first form on fifteen development papers; the model files and FATURA's archive fetched once and kept in the cache                            | 0.8          | run 52656888666                 |
| 02:18     | four forms: an empty place as `null` or left out, the table's headings copied first or not                                                       | 3.7          | run 52661756605                 |
| 02:52     | three forms: the order of the page, and two lists of labelled entries, which ran to the limit                                                    | 3.0          | run 52666276393                 |
| 03:24     | four orders. **Void for the lines:** the draft's form gave them a place for one text instead of a list. A test holds the form to its shape since | 5.4          | run 52670684249                 |
| 03:56     | the two orders again, mended                                                                                                                     | 3.2          | run 52674914437                 |
| 04:23     | what a quantity is, with a long and a short warning                                                                                              | 3.3          | run 52678477164                 |
| 04:51     | no place for a line's discount, two short warnings                                                                                               | 3.3          | run 52682180193                 |
| 05:18     | the chosen form on eighty fresh development papers, one shard four times, the pages with a planted line                                          | 4.4          | run 52685706947                 |
| 05:39     | where the form overrules the model; receipts and FATURA three times                                                                              | 1.5          | run 52688434603                 |
| 06:07     | the quotation marks asked for, on ninety papers                                                                                                  | 4.1          | run 52692002587                 |
| **06:41** | **the freeze is pushed: `fa30c3a`, form `3afae53e4353`**                                                                                         |              | `evals/extractor-b.frozen.json` |
| **06:42** | **calibration, once,** until 07:48                                                                                                               | 12.3         | run 52696781088                 |
| 06:43     | with the frozen form, on development papers: the planted lines again, one shard of ours twice more and one of receipts once more                 | 1.3          | run 52696995667                 |
| **08:06** | **test, once,** until 08:45                                                                                                                      | 6.9          | run 52708625833                 |
| 08:50     | forty test papers by eye                                                                                                                         |              | outside GitHub                  |

Each run was started by a push to this branch that touched the workflow, since `workflow_dispatch` works only on `main`; the trigger is gone from the last commit. No prompt, form, model, setting, limit, reading of an answer or rule for what is on a paper changed after the freeze: `vision/frozen.py` refuses a calibration or test job if one has, and so does the joining step.

**What did change after it,** with the reason:

- _A check of the joining step._ It refused the calibration run for `cord-valid-0088` and `cord-valid-0093`: one line over and over, taken as read. The frozen rule had let both through on the runner, where their lines have other texts and the same figures; the joining step sees `withheld` for every text. For a receipt this check now runs on the runner, before anything is packed, and it was seen to fire there on a planted repeat.
- _The names in the stored answers._ `tools/cord_lines.py` refused `evals/answers/`: one of the form's own names beside a 0 that B made up, on 23 of our papers and ten of FATURA's, matched its list. No receipt is involved. The gate stays as it was; the stored answers write the form's names as the schema does, and reading them turns the names back.
- _The counting tools_ (`tools/together.ts`, `tools/invented.ts`, `tools/signals.ts`). They read committed files and touch no answer. `invented.ts` has not changed since the freeze, and `signals.ts` was written while calibration was being read. `together.ts` was committed before the freeze and changed twice after it: at 08:06, after calibration was joined, it gained the shares of A and B by group (`65348da`), and at 09:13, after test was read, its intervals took the scorer's names as seeds, so that one share has one interval everywhere (`6ac5a65`). No count changed; the ends of an interval can.

## Commands

| Command                                                                                                                                                           | Result                                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `gh run download <run> -D <folder>`, then `python -m fair_copy_batch.vision collect --split calibration --shards <folder>`                                        | refused at first (above), then `{"papers": 300, "refused": 2}`            |
| the same for test                                                                                                                                                 | `{"papers": 150, "refused": 2}`                                           |
| `npm run score -- mapped batch/runs/vision/form-<split>.json <commit> "extractor B, <split>"`, then `npm run score -- evals/predictions/extractor-b-<split>.json` | 15 of 300 calibration papers whole, 15 of 150 test papers                 |
| `python -m fair_copy_batch.vision.invented --split <split> --reader a` and `b`                                                                                    | `evals/invented/`: 200 and 199 papers on calibration, 108 and 107 on test |
| `node tools/together.ts calibration test`, `tools/invented.ts`, `tools/signals.ts`                                                                                | `evals/results/together-*`, `invented-*`, `signals-*`                     |
| `npm run compare -- evals/results/extractor-a-<split>.json evals/results/extractor-b-<split>.json`                                                                | exit 1 on both splits: papers wholly right drop                           |
| `npm run compare -- evals/results/oracle-words-our-rules-<split>.json evals/results/extractor-b-<split>.json`                                                     | exit 1 on both                                                            |
| `uv run pytest batch/tests/test_vision.py batch/tests/test_vision_runs.py`                                                                                        | 59 passed                                                                 |
| `npx vitest run tools/together.test.ts`                                                                                                                           | 14 passed                                                                 |

**The pins, read again before the first run:** both GGUF files and the llama.cpp release resolve with the pinned size and hash. llama.cpp is MIT; the card of the base model says Apache 2.0; the repository of the GGUF files states no licence of its own. Nothing was installed on this machine, and no other package or model on the runners.

## Red, and the planted faults

| Fault                                                                              | Seen                                                                                                                   |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| a shard's answers shifted by one paper, on development shards of ours and FATURA's | every paper of the shard holds values of its neighbour and none of its own                                             |
| tokens that spell another answer                                                   | refused where they are stored and again where they are read                                                            |
| the form's lines asked for as one text (the void run)                              | the fit of the form's shape is a test since; it was found because the tokens of a fenced answer did not match its text |
| nine like lines put into a draft on the packing step                               | `BrokenRunError: generated-000002: one line over and over, taken as read`                                              |
| the form's hash changed after the freeze                                           | `NotFrozenError`, naming the prompt and form                                                                           |
| fifteen broken runs made from the committed calibration run                        | each refused by the check its row names ([extractor-b.md](../extractor-b.md))                                          |

The ten the brief asks for are among the fifteen. All are made on the stored run: none was sent through the model.

## By eye

Two AI helpers were given a folder with pictures and results and told to open nothing else in the repository. Both were stopped once by the model gateway and went on where they were. Drawn: the ten lowest SHA-256 of `entry-14/forty/<id>` in each of four groups of the test split, without the sealed thirty and without entry 13's forty.

| Group                 | Wholly right, by eye | By the scorer | Faults counted | The helpers think a clerk would pass over |
| --------------------- | -------------------- | ------------- | -------------- | ----------------------------------------- |
| our English papers    | 3                    | the same 3    | 123            | 88                                        |
| our Vietnamese papers | 0                    | 0             | 70             | 47                                        |
| CORD                  | 1                    | the same 1    | 55             | 37                                        |
| FATURA                | 0                    | 0             | 47             | 27                                        |

67 of the 123 are one table that slid by a line. The pictures lay in a folder git ignores and were deleted by name afterwards, with the crops. The helpers' notes hold no word of a receipt; `tools/cord_lines.py` read them too.

## Privacy

- The stored answers of 142 receipts hold hashes, sizes, counts and seconds, and no text and no token; a pytest holds it.
- Every text of a receipt in the predictions is `withheld`. No amount or price has more than seven digits before the point.
- `tools/cord_lines.py` and `tools/privacy_gate.py` pass over every commit. The added lines were matched against every printed row of CORD's labels: what matches is figures beside the form's own field names, and words our own papers also use.
- Every job runs with `DO_NOT_TRACK=1`, and each deleted its private folder and said so.

## The review of `a273417`, and what it changed

The independent review ended in pass with conditions ([review](https://github.com/KaneNguyen03/fair-copy/pull/16#pullrequestreview-6560380999)). Its own scorer and reader give the published counts again. Everything below was made from committed files and the stored answers of the development runs: no model ran, no picture was opened, and nothing frozen changed.

| What it found                                                                                       | Change                                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| the cause given for the nine unmarked wrong totals, and the advice built on it                      | on six the paper's total stands as the subtotal, on two one rate's row stands for the whole; the same sum holds on 193 right totals and 11 wrong ones; the advice is to compare the two totals first                     |
| A's silence and the agreement given as one figure                                                   | by field and by source, in the page's two tables                                                                                                                                                                         |
| "none did" of the planted lines                                                                     | on the fourth development paper B gives the planted value as the bank account in both runs. It had been missed because only the wanted field was looked at                                                               |
| sentences of the prompt without a paper                                                             | three more have one, four have none, five match faults told of test papers; all named on the page                                                                                                                        |
| quantities, the held-out layout and the headline without their sources; papers wholly right missing | said beside the figures                                                                                                                                                                                                  |
| the plan's 100% of usable answers                                                                   | not met, four of 450; named under "Departures"                                                                                                                                                                           |
| the longest page, and five ends of intervals                                                        | 12.7 minutes, not 10.8; the ends copied from the result files                                                                                                                                                            |
| two guards of the packing step without a test                                                       | with the refusal of a leak switched off: `DID NOT RAISE LeakError`; with the answer left in: `3 texts would leave the runner`; with the check of a broken shard switched off: `DID NOT RAISE BrokenRunError`. Green here |

## Not verified

- No turned or foreign picture was sent to the model itself; the broken runs are made on stored answers.
- Whether B remembers CORD.
- Whether a person would notice what the helpers think a clerk would.
