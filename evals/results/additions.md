# A receipt's additions: what the scorer calls made up and CORD's label has

The rule stands in docs/metrics.md, "A receipt's additions". It corrects our key and is no gain of a reader: calibration and test had been seen before it was written. The scorer's own figure leads, and the keys and results it stands on are as they were. Made by `npm run additions -- <split>`.

## calibration: 100 receipts of CORD

18 of them have additions, 50 in all: 4 at a price, 10 at nought, 36 without a readable price in the label, which can never be told.

| Reader, on CORD | Accepted values | Lines it makes up, of those it gives | Of them additions: at a price, at nought | Of those that stay made up, as many may be additions without a price | Papers wholly right |
| --- | --- | --- | --- | --- | --- |
| A and B merged, calibration | 15 of 503 accepted values count as faults, and at least 10 of these are printed on the receipt as additions, for which our key has no place. | 104 of 325 | 13: 3, 10 | 31 of 91 | 10 of 100 |
| extractor A, calibration | It gives no confidence, so nothing is accepted. | 54 of 249 | 7: 3, 4 | 24 of 47 | 36, corrected 39 of 100 |
| extractor B, calibration | It gives no confidence, so nothing is accepted. | 57 of 275 | 12: 2, 10 | 21 of 45 | 6 of 100 |
| NotaBench deepseek-v4.1-flash:free | It gives no confidence, so nothing is accepted. | 43 of 264 | 11: 3, 8 | 27 of 32 | 11 of 100 |
| NotaBench mimo-v2.5:free | It gives no confidence, so nothing is accepted. | 23 of 217 | 7: 2, 5 | 15 of 16 | 11 of 100 |
| NotaBench mimo-v2.6-flash:free | It gives no confidence, so nothing is accepted. | 30 of 221 | 12: 3, 9 | 18 of 18 | 9 of 100 |
| oracle words, our rules, calibration | It gives no confidence, so nothing is accepted. | 63 of 266 | 11: 3, 8 | 27 of 52 | 60, corrected 65 of 100 |
| oracle words, the nearest number, calibration | It gives no confidence, so nothing is accepted. | 0 of 0 | 0: 0, 0 | 0 of 0 | 0 of 100 |
| words of A, the nearest number, calibration | It gives no confidence, so nothing is accepted. | 0 of 0 | 0: 0, 0 | 0 of 0 | 0 of 100 |

The shares, the scorer's own first. The corrected one never stands alone.

| Reader | Papers | Faults among accepted values | The same, corrected | Faults over all printed values | The same, corrected |
| --- | --- | --- | --- | --- | --- |
| A and B merged, calibration | CORD | 3.0% (1.2% to 5.2%) | 1.0% (0.2% to 1.9%) | 2.1% (0.8% to 4.0%) | 0.7% (0.1% to 1.3%) |
| A and B merged, calibration | all | 0.3% (0.2% to 0.5%) | 0.2% (0.1% to 0.3%) | 0.3% (0.2% to 0.5%) | 0.2% (0.1% to 0.3%) |

### What the rule leaves standing, and what it could let through

| Reader, on CORD | Values that leave the faults | Values on told lines that the label lacks, still faults | Lines more that would be told if the place did not matter | Made-up lines that repeat the item's own price, and how many are told | Lines told with a strange receipt's additions, over every other receipt: the mean and the most | Accepted faults that would leave by it: the mean and the most |
| --- | --- | --- | --- | --- | --- | --- |
| A and B merged, calibration | 18 | 22 | 0 | 35, 0 | 1.5, 6 | 0.5, 3 |
| extractor A, calibration | 10 | 0 | 0 | 3, 0 | 0.7, 2 | 0.0, 0 |
| extractor B, calibration | 17 | 19 | 1 | 23, 0 | 1.5, 6 | 0.0, 0 |
| NotaBench deepseek-v4.1-flash:free | 14 | 19 | 0 | 2, 0 | 2.6, 7 | 0.0, 0 |
| NotaBench mimo-v2.5:free | 10 | 11 | 0 | 0, 0 | 1.5, 7 | 0.0, 0 |
| NotaBench mimo-v2.6-flash:free | 16 | 20 | 0 | 0, 0 | 2.4, 7 | 0.0, 0 |
| oracle words, our rules, calibration | 14 | 0 | 0 | 2, 0 | 1.1, 4 | 0.0, 0 |
| oracle words, the nearest number, calibration | 0 | 0 | 0 | 0, 0 | 0.0, 0 | 0.0, 0 |
| words of A, the nearest number, calibration | 0 | 0 | 0 | 0, 0 | 0.0, 0 | 0.0, 0 |

| A perfect reader that also gives | Lines it makes up | Faults among accepted values | Papers wholly right |
| --- | --- | --- | --- |
| every addition, rightly | 50, corrected 36 | 45, corrected 26 of 758, corrected 739 | 82, corrected 91 |
| a 1 under every item | 221 | 221 of 934 | 0 |
| a nought under every item | 221, corrected 215 | 221, corrected 215 of 934, corrected 928 | 0, corrected 5 |
| a 1 at nought under every item | 221, corrected 215 | 442, corrected 432 of 1155, corrected 1145 | 0, corrected 3 |
| every item's own price again under it | 221, corrected 220 | 441, corrected 440 of 1154, corrected 1153 | 0 |
