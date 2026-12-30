# Entry 15: merge, confidence and calibration

Plan entry 15. Branch `KaneNguyen03/fc-15-merge` from `main` at `56835d1`, after pull request 16 was merged. This log keeps the commands and what they gave; [merge.md](../merge.md) says what it means and [evals/results.md](../evals/results.md) holds the figures. No model ran, no picture was opened, the sealed thirty stayed sealed, and no package was added.

## The order of the work, on 30 December 2026 (UTC)

| Time      | What                                                                                                                                            | Commit    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 14:52     | the six Notes the closing look at entry 14 left, each checked against the stored answers: words only                                            | `d95756a` |
| 15:12     | the silent error counted anew, with made-up values in it, and what is left out without a word; no older figure moved, one expectation did (f12) | `b1ba0c9` |
| **15:33** | **the six candidates, their order, the folds, the measure, the fallback and the threshold pushed,** before any of them was tried on a reading   | `a434cb8` |
| 15:33     | the first run of the choice on calibration, until 15:36                                                                                         | `4b61c31` |
| 15:47     | the tables of the chosen rule on calibration, and its faults read one by one                                                                    |           |
| 16:12     | commas folded in addresses alone, after one of those faults; the choice made again until 16:19: the same                                        |           |
| **16:26** | **the freeze pushed:** `core/src/calibrator.json` and `evals/merge.frozen.json`                                                                 | `1f87fa5` |

Before 15:33 the calibration keys had been counted to find the groups, and every value of A and B had been checked to have its raw figure. Nothing had been merged but invented papers.

## Commands

| Command                                                                                                       | Result                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `node tools/merge.ts choose`                                                                                  | `evals/results/merge-choice.*`: M1 with agreement                                                                               |
| `node tools/merge.ts calibrate`, then `freeze`                                                                | `core/src/calibrator.json`, `evals/merge.frozen.json`                                                                           |
| `node tools/merge.ts predict calibration 1f87fa5…`                                                            | `evals/predictions/a-and-b-merged-calibration.json`, 300 papers, none refused                                                   |
| `npm run score`                                                                                               | every committed prediction at the threshold 0.98; a script held each older results file against the one before: 0 figures moved |
| `node tools/confidence.ts calibration`                                                                        | `evals/results/confidence-calibration.*`                                                                                        |
| `npm run compare -- evals/results/extractor-a-calibration.json evals/results/a-and-b-merged-calibration.json` | exit 0; all values +3.1 (+2.1 to +4.3), papers wholly right −25.0 (−30.3 to −19.3)                                              |
| the same against extractor B                                                                                  | exit 0; all values +1.0 (−0.5 to +2.9), papers wholly right −0.3 (−2.7 to +1.7)                                                 |

## Each new gate seen failing

One fault planted at a time, then taken out again.

| Planted                                                                     | What answered                                                                                        |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| a share in `core/src/calibrator.json` changed by hand                       | `tools/merge.test.ts`, "is what core holds"                                                          |
| the threshold in it lowered to 0.9                                          | `merge.ts predict test` refuses: "not the frozen one: core/src/calibrator.json"; nothing is written  |
| B taken where the readers differ                                            | `merge.test.ts`, "is what core makes of the two committed readings"                                  |
| the same, and test asked for                                                | `predict test` refuses: "not the frozen one: core/src/merge.ts"; nothing is written                  |
| one figure of the committed choice changed                                  | `merge.test.ts`, "is what the rule gives on calibration, made again"                                 |
| a raw figure of A taken away                                                | every step refuses: "generated-000004: extractor a gives total without a figure"                     |
| a silent error of 2.11%                                                     | `merge.test.ts`, "keeps the plan's threshold 3"                                                      |
| `compare`, the merged reading against itself with every confidence left out | exit 1: coverage and silent error, "b gives no confidence"                                           |
| the same with every value accepted                                          | exit 1: the silent error                                                                             |
| the same with no value accepted                                             | exit 1: the coverage                                                                                 |
| the same with the total left out on one paper in five                       | exit 1: the total, all values, the coverage                                                          |
| the same reading unchanged                                                  | exit 0                                                                                               |
| three new broken scorers and two new broken comparisons                     | each caught by the expectation named beside it (`evals/src/expectations.test.ts`, `compare.test.ts`) |
