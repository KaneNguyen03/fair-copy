# What one reader alone could let pass, on calibration

By its own scores, with at most 2.0% of what passes at fault. How a threshold is drawn stands in docs/merge.md, "One reader alone". "In parts" is the figure to go by: each paper is read by the threshold of the other four parts. "Drawn on the same papers" is the kinder one. A share of what passes is the right values that pass, of all that are printed. Made by `node tools/alone.ts`.

Papers in each part: generated 90, 46, 9, 5, 0; cord 20, 20, 20, 20, 20; fatura 7, 7, 12, 12, 12.

## Both readers, as the merge lets pass

| Papers | Passes | At fault of it |
| --- | --- | --- |
| all papers | 87.0%, 7215 of 8296 (84.2% to 89.0%) | 0.3%, 25 of 7236 (0.2% to 0.5%) |
| our papers | 88.9%, 6421 of 7224 (86.1% to 91.1%) | 0.1%, 4 of 6422 (0.0% to 0.1%) |
| CORD, possibly seen in training | 68.6%, 489 of 713 (63.4% to 74.0%) | 3.0%, 15 of 503 (1.2% to 5.2%) |
| FATURA | 85.0%, 305 of 359 (82.0% to 88.0%) | 1.9%, 6 of 311 (0.7% to 3.5%) |

## A alone, by the lowest score of its lines

| Threshold drawn on | Papers | Passes, read in parts | At fault of it | Passes, drawn on the same papers | At fault of it | Thresholds of the five parts, and of all |
| --- | --- | --- | --- | --- | --- | --- |
| all papers | all papers | 45.8%, 3800 of 8296 (42.8% to 48.5%) | 3.6%, 141 of 3941 (2.6% to 4.7%) | 70.6%, 5857 of 8296 (68.2% to 72.8%) | 2.0%, 119 of 5976 (1.5% to 2.6%) | 0.9998, 0.9771, 0.9897, 0.9896, 0.9901, 0.9902 |
| all papers | our papers | 46.3%, 3342 of 7224 (42.7% to 49.3%) | 3.1%, 106 of 3448 (2.1% to 4.3%) | 74.0%, 5347 of 7224 (71.8% to 76.1%) | 1.5%, 84 of 5431 (1.1% to 2.1%) | 0.9998, 0.9771, 0.9897, 0.9896, 0.9901, 0.9902 |
| all papers | CORD, possibly seen in training | 38.1%, 272 of 713 (32.1% to 45.0%) | 7.8%, 23 of 295 (4.5% to 11.7%) | 43.3%, 309 of 713 (38.1% to 48.7%) | 7.5%, 25 of 334 (4.1% to 11.6%) | 0.9998, 0.9771, 0.9897, 0.9896, 0.9901, 0.9902 |
| all papers | FATURA | 51.8%, 186 of 359 (43.8% to 59.2%) | 6.1%, 12 of 198 (3.6% to 8.2%) | 56.0%, 201 of 359 (52.6% to 59.7%) | 4.7%, 10 of 211 (2.3% to 7.2%) | 0.9998, 0.9771, 0.9897, 0.9896, 0.9901, 0.9902 |
| its own source | our papers | 64.9%, 4686 of 7224 (62.5% to 67.3%) | 5.9%, 296 of 4982 (4.1% to 8.0%) | 78.8%, 5695 of 7224 (76.6% to 81.0%) | 2.0%, 114 of 5809 (1.5% to 2.6%) | 0.9985, 0.8523, 0.9853, 0.9855, 0.9855, 0.9855 |
| its own source | CORD, possibly seen in training | 12.9%, 92 of 713 (9.4% to 16.7%) | 4.2%, 4 of 96 (0.0% to 9.4%) | 14.2%, 101 of 713 (10.4% to 18.2%) | 1.9%, 2 of 103 (0.0% to 5.0%) | 0.9993, 0.9989, 0.9996, 0.9996, 0.9996, 0.9993 |
| its own source | FATURA | 3.6%, 13 of 359 (1.9% to 5.5%) | 0 of 13, too few to print | 3.6%, 13 of 359 (1.9% to 5.6%) | 0 of 13, too few to print | 0.9998, 0.9998, 0.9998, 0.9998, 0.9998, 0.9998 |

## A alone, by the mean score of its lines

| Threshold drawn on | Papers | Passes, read in parts | At fault of it | Passes, drawn on the same papers | At fault of it | Thresholds of the five parts, and of all |
| --- | --- | --- | --- | --- | --- | --- |
| all papers | all papers | 45.1%, 3740 of 8296 (42.3% to 47.9%) | 3.1%, 120 of 3860 (2.3% to 4.2%) | 69.0%, 5725 of 8296 (66.5% to 71.3%) | 2.0%, 116 of 5841 (1.5% to 2.5%) | 0.9998, 0.9839, 0.9911, 0.991, 0.9915, 0.9915 |
| all papers | our papers | 45.8%, 3312 of 7224 (42.3% to 49.0%) | 2.6%, 87 of 3399 (1.7% to 3.6%) | 72.5%, 5236 of 7224 (70.0% to 74.7%) | 1.5%, 81 of 5317 (1.1% to 2.1%) | 0.9998, 0.9839, 0.9911, 0.991, 0.9915, 0.9915 |
| all papers | CORD, possibly seen in training | 35.8%, 255 of 713 (29.5% to 41.7%) | 7.9%, 22 of 277 (4.7% to 11.6%) | 41.1%, 293 of 713 (35.5% to 46.5%) | 7.9%, 25 of 318 (4.4% to 11.7%) | 0.9998, 0.9839, 0.9911, 0.991, 0.9915, 0.9915 |
| all papers | FATURA | 48.2%, 173 of 359 (41.3% to 54.8%) | 6.0%, 11 of 184 (3.2% to 8.6%) | 54.6%, 196 of 359 (50.1% to 58.8%) | 4.9%, 10 of 206 (2.4% to 7.3%) | 0.9998, 0.9839, 0.9911, 0.991, 0.9915, 0.9915 |
| its own source | our papers | 64.8%, 4681 of 7224 (62.3% to 67.1%) | 6.0%, 298 of 4979 (4.2% to 7.7%) | 74.9%, 5409 of 7224 (72.6% to 77.0%) | 2.0%, 110 of 5519 (1.5% to 2.6%) | 0.9985, 0.864, 0.9892, 0.9898, 0.9897, 0.9897 |
| its own source | CORD, possibly seen in training | 12.9%, 92 of 713 (9.5% to 16.3%) | 4.2%, 4 of 96 (0.0% to 9.5%) | 14.2%, 101 of 713 (10.3% to 18.0%) | 1.9%, 2 of 103 (0.0% to 5.1%) | 0.9993, 0.9989, 0.9996, 0.9996, 0.9996, 0.9993 |
| its own source | FATURA | 3.6%, 13 of 359 (1.7% to 5.5%) | 0 of 13, too few to print | 3.6%, 13 of 359 (1.9% to 5.6%) | 0 of 13, too few to print | 0.9998, 0.9998, 0.9998, 0.9998, 0.9998, 0.9998 |

## B alone, by the lowest probability inside it

| Threshold drawn on | Papers | Passes, read in parts | At fault of it | Passes, drawn on the same papers | At fault of it | Thresholds of the five parts, and of all |
| --- | --- | --- | --- | --- | --- | --- |
| all papers | all papers | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | our papers | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| all papers | FATURA | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, none, none |
| its own source | our papers | 1.2%, 87 of 7224 (0.4% to 2.3%) | 84 of 171, too few to print | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, 0.9999, none, none, none |
| its own source | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| its own source | FATURA | 5.6%, 20 of 359 (2.0% to 9.7%) | 20.0%, 5 of 25 (8.7% to 33.3%) | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, 1, none |

## B alone, by the mean probability inside it

| Threshold drawn on | Papers | Passes, read in parts | At fault of it | Passes, drawn on the same papers | At fault of it | Thresholds of the five parts, and of all |
| --- | --- | --- | --- | --- | --- | --- |
| all papers | all papers | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | our papers | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| all papers | FATURA | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, none, none |
| its own source | our papers | 1.4%, 101 of 7224 (0.5% to 2.8%) | 79 of 180, too few to print | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, 0.99991, none, none, none |
| its own source | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| its own source | FATURA | 8.1%, 29 of 359 (3.8% to 12.6%) | 14.7%, 5 of 34 (6.3% to 22.7%) | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, 0.99999, none |

## B alone, by the probability that it opens

| Threshold drawn on | Papers | Passes, read in parts | At fault of it | Passes, drawn on the same papers | At fault of it | Thresholds of the five parts, and of all |
| --- | --- | --- | --- | --- | --- | --- |
| all papers | all papers | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | our papers | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| all papers | FATURA | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, none, none |
| its own source | our papers | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| its own source | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| its own source | FATURA | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, none, none |

## B alone, by the lower of the lowest and of its opening

| Threshold drawn on | Papers | Passes, read in parts | At fault of it | Passes, drawn on the same papers | At fault of it | Thresholds of the five parts, and of all |
| --- | --- | --- | --- | --- | --- | --- |
| all papers | all papers | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 8296 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | our papers | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, none, none, none, none |
| all papers | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| all papers | FATURA | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, none, none |
| its own source | our papers | 1.2%, 86 of 7224 (0.4% to 2.3%) | 79 of 165, too few to print | 0.0%, 0 of 7224 (0.0% to 0.1%) | nothing passes | none, none, 0.9999, none, none, none |
| its own source | CORD, possibly seen in training | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | 0.0%, 0 of 713 (0.0% to 0.5%) | nothing passes | none, none, none, none, none, none |
| its own source | FATURA | 10.6%, 38 of 359 (4.9% to 16.8%) | 15.6%, 7 of 45 (9.1% to 21.6%) | 0.0%, 0 of 359 (0.0% to 1.1%) | nothing passes | none, none, none, none, 0.9999, none |

## A alone on our papers, group by group

By the lowest score of its lines and the threshold of our own papers, read in parts. A group holds the papers that share a supplier or a buyer, and its threshold is drawn without it.

| Papers | Language | Threshold | Passes | At fault of it |
| --- | --- | --- | --- | --- |
| 90 | en | 0.9985 | 61.9%, 3476 of 5619 (58.6% to 64.7%) | 0.3%, 12 of 3488 (0.1% to 0.6%) |
| 46 | vi | 0.8523 | 76.3%, 1009 of 1322 (73.9% to 78.5%) | 21.7%, 279 of 1288 (19.4% to 23.6%) |
| 9 | en | 0.9853 | 138 of 200, too few to print | 5 of 143, too few to print |
| 5 | en | 0.9855 | 63 of 83, too few to print | 0 of 63, too few to print |
