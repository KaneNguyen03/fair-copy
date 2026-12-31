# How sure the merge is, on calibration

A's value, and B's where A gives none; accepted from a confidence of 0.98, which a value has when both readers give the same (docs/merge.md). A fault is a value that is wrong, one in a place the paper leaves empty, or one in a line the paper does not have. Intervals as in docs/metrics.md.

## What becomes of the values

|  | all papers | our papers | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- |
| papers | 300 | 150 | 46 | 100 | 50 |
| values printed | 8296 | 7224 | 1322 | 713 | 359 |
| given right, accepted or not | 94.3% (92.9% to 95.4%) | 94.3% (92.8% to 95.5%) | 79.1% (76.6% to 81.9%) | 95.1% (92.9% to 97.1%) | 93.3% (91.6% to 95.1%) |
| accepted, of those printed | 87.0% (84.2% to 89.0%) | 88.9% (86.1% to 91.1%) | 72.8% (69.8% to 75.6%) | 68.6% (63.4% to 74.0%) | 85.0% (82.0% to 88.0%) |
| accepted and right | 7211 | 6418 | 961 | 488 | 305 |
| accepted and faulty | 25 | 4 | 3 | 15 | 6 |
| faults among the accepted | 0.3% (0.2% to 0.5%) | 0.1% (0.0% to 0.1%) | 0.3% (0.0% to 0.7%) | 3.0% (1.2% to 5.2%) | 1.9% (0.7% to 3.5%) |
| silent error over the values printed, made-up ones in it | 0.3% (0.2% to 0.5%) | 0.1% (0.0% to 0.1%) | 0.2% (0.0% to 0.5%) | 2.1% (0.8% to 4.0%) | 1.7% (0.6% to 3.0%) |
| the same, misread values alone | 0.0% (0.0% to 0.1%) | 0.0% (0.0% to 0.1%) | 0.2% (0.0% to 0.4%) | 0.1% (0.0% to 0.4%) | 0.0% (0.0% to 1.1%, Wilson) |
| asked, and it was right | 613 | 393 | 85 | 190 | 30 |
| asked, and it was faulty | 1725 | 973 | 407 | 604 | 148 |
| printed, and left out without a word | 6 | 3 | 0 | 3 | 0 |
| accepted where the key says nothing | 460 | 0 | 0 | 7 | 453 |
| accepted on a place too damaged to judge, and of them another value than the key's | 262 and 0 | 262 and 0 | 57 and 0 | 0 and 0 | 0 and 0 |
| right in either reader | 8096 | 7041 | 1160 | 698 | 357 |
| of them not given by the merge | 272 | 230 | 114 | 20 | 22 |
| papers given wholly right | 4.7% (2.3% to 7.0%) | 2.7% (0.7% to 5.3%) | 0.0% (0.0% to 7.7%, Wilson) | 10.0% (5.0% to 16.0%) | 0.0% (0.0% to 7.1%, Wilson) |
| papers accepted | 2 | 2 | 0 | 0 | 0 |
| of them not wholly right | 0 | 0 | 0 | 0 | 0 |
| of them with another value on a doubtful place | 0 | 0 | 0 | 0 | 0 |

## By field

A printed value is left out without a word when neither reader gives anything in its place. Where one gives a text that is no value, the paper stops. The clerk is asked to look for a field that nobody gives only where the kind of paper needs it.

| Field | Printed | Accepted, right | Accepted, wrong | Accepted, made up | Asked, right | Asked, faulty | Left out without a word | Then the clerk is asked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 102 | 0 | 0 | 9 | 74 | 0 | on an invoice |
| supplierTaxId | 132 | 123 | 0 | 0 | 9 | 16 | 0 | no |
| supplierAddress | 166 | 47 | 0 | 0 | 25 | 101 | 0 | no |
| buyerName | 161 | 120 | 0 | 0 | 3 | 48 | 0 | no |
| buyerTaxId | 79 | 70 | 0 | 0 | 7 | 25 | 0 | no |
| buyerAddress | 114 | 75 | 0 | 0 | 5 | 36 | 0 | no |
| series | 40 | 37 | 0 | 0 | 3 | 49 | 0 | no |
| number | 182 | 152 | 0 | 0 | 23 | 18 | 0 | on an invoice |
| issueDate | 181 | 177 | 0 | 0 | 2 | 1 | 1 | no |
| dueDate | 123 | 115 | 0 | 0 | 5 | 18 | 1 | no |
| poNumber | 67 | 55 | 0 | 0 | 10 | 50 | 0 | on an order |
| periodStart | 17 | 14 | 0 | 0 | 3 | 8 | 0 | no |
| periodEnd | 17 | 13 | 0 | 0 | 4 | 8 | 0 | no |
| currency | 134 | 125 | 0 | 0 | 8 | 0 | 1 | no |
| subtotal | 213 | 192 | 0 | 0 | 16 | 66 | 0 | no |
| discount | 40 | 36 | 0 | 1 | 4 | 77 | 0 | no |
| taxRate | 117 | 115 | 0 | 0 | 2 | 31 | 0 | no |
| tax | 198 | 174 | 0 | 0 | 17 | 66 | 0 | no |
| serviceCharge | 13 | 5 | 0 | 0 | 5 | 71 | 0 | no |
| rounding | 0 | 0 | 0 | 0 | 0 | 76 | 0 | no |
| total | 279 | 251 | 0 | 0 | 16 | 19 | 0 | on an invoice or a receipt |
| amountDue | 80 | 76 | 0 | 6 | 3 | 61 | 0 | no |
| bankAccount | 78 | 60 | 0 | 0 | 16 | 2 | 0 | no |
| a line's description | 1163 | 975 | 2 | 0 | 30 | 167 | 0 | no |
| a line's quantity | 1456 | 1216 | 1 | 5 | 228 | 151 | 0 | no |
| a line's unitPrice | 1243 | 1168 | 0 | 0 | 69 | 295 | 0 | no |
| a line's discount | 3 | 0 | 0 | 0 | 0 | 0 | 3 | no |
| a line's taxRate | 339 | 331 | 0 | 0 | 8 | 87 | 0 | no |
| a line's amount | 1476 | 1387 | 1 | 9 | 83 | 104 | 0 | no |

## Every accepted fault

| Paper | Place | Fault | Given by both | Printed |
| --- | --- | --- | --- | --- |
| generated-000312 | line 3, description | wrong | pastries and biscuits, per.person | pastries and biscuits, per person |
| generated-vn1-000015 | line 1, quantity | in a line not there | 1 |  |
| generated-vn1-000087 | line 8, description | wrong | máy in da năng (in, scan, photocopy) | máy in đa năng (in, scan, photocopy) |
| generated-vn1-000102 | line 1, quantity | wrong | 1 | 2 |
| cord-valid-0005 | line 1, amount | wrong | Rp 7,273.00 | Rp 8,000.00 |
| cord-valid-0021 | discount | the paper has none | Rp 34,363.00 |  |
| cord-valid-0036 | line 4, amount | in a line not there | Rp 0.00 |  |
| cord-valid-0041 | line 11, amount | in a line not there | Rp 0.00 |  |
| cord-valid-0053 | line 2, quantity | in a line not there | 1 |  |
| cord-valid-0053 | line 2, amount | in a line not there | Rp 0.00 |  |
| cord-valid-0053 | line 4, quantity | in a line not there | 1 |  |
| cord-valid-0053 | line 4, amount | in a line not there | Rp 0.00 |  |
| cord-valid-0071 | line 2, quantity | in a line not there | 1 |  |
| cord-valid-0071 | line 2, amount | in a line not there | Rp 1,000.00 |  |
| cord-valid-0084 | line 2, amount | in a line not there | Rp 4,000.00 |  |
| cord-valid-0091 | line 2, amount | in a line not there | Rp 909.00 |  |
| cord-valid-0093 | line 18, quantity | in a line not there | 1 |  |
| cord-valid-0096 | line 1, amount | the paper has none | Rp 13,636.00 |  |
| cord-valid-0099 | line 2, amount | in a line not there | Rp 0.00 |  |
| fatura-48-053 | amountDue | the paper has none | $95.87 |  |
| fatura-48-067 | amountDue | the paper has none | $449.83 |  |
| fatura-48-088 | amountDue | the paper has none | $445.48 |  |
| fatura-48-153 | amountDue | the paper has none | $449.84 |  |
| fatura-48-190 | amountDue | the paper has none | $925.17 |  |
| fatura-48-196 | amountDue | the paper has none | $613.42 |  |

## Is it only the easy values, or one paper?

- Without the 732 right values that are a currency, a quantity of 1 or a rate of 0%: 87.32% of 7564 accepted, faults among the accepted 0.38%.
- With every paper weighing the same: 78.87% accepted, faults among the accepted 1.27%.
- One paper left out moves the coverage by at most 0.57% (generated-000675) and the faults among the accepted by at most 0.06% (cord-valid-0053).

## Errors caught against values asked

If a clerk is asked about this share of the values given, the least sure first, this share of the faults is among them. Random order and the reader's own figure (A's lowest score, or B's probability where only B gives the value) are the lines to beat; perfect knows the faults. Agreement has two levels, so between them its order is chance.

| Asked | Random | The reader's own figure | The fit, not chosen | Agreement | Perfect |
| --- | --- | --- | --- | --- | --- |
| 2.00% | 2.00% | 9.80% | 10.60% | 8.07% | 10.94% |
| 5.00% | 5.00% | 19.60% | 25.81% | 20.18% | 27.35% |
| 10.00% | 10.00% | 28.84% | 48.48% | 40.36% | 54.71% |
| 15.00% | 15.00% | 37.86% | 69.49% | 60.55% | 82.06% |
| 20.00% | 20.00% | 43.20% | 89.60% | 80.73% | 100.00% |
| 24.42%, the frozen point | 24.42% | 47.61% | 97.43% | 98.57% | 100.00% |
| 30.00% | 30.00% | 51.90% | 98.23% | 98.68% | 100.00% |
| 40.00% | 40.00% | 61.11% | 99.09% | 98.87% | 100.00% |
| 50.00% | 50.00% | 69.80% | 99.49% | 99.05% | 100.00% |

## At other thresholds

For the reader; it decided nothing.

| Confidence | Threshold | Values accepted | Right, of those printed | Faults among the accepted | Silent error, made-up ones in it | Papers accepted | Of them not wholly right |
| --- | --- | --- | --- | --- | --- | --- | --- |
| agreement | 0.2 | 9574 | 94.31% | 1750, 18.28% | 21.09% | 86 | 82 |
| agreement | 0.98 | 7236 | 86.92% | 25, 0.35% | 0.30% | 2 | 0 |
| agreement | 0.999 | 0 | 0.00% | 0, none | 0.00% | 0 | 0 |
| the fit, not chosen | 0.5 | 7588 | 89.78% | 140, 1.85% | 1.69% | 3 | 0 |
| the fit, not chosen | 0.7 | 7432 | 88.61% | 81, 1.09% | 0.98% | 1 | 0 |
| the fit, not chosen | 0.8 | 7319 | 87.55% | 56, 0.77% | 0.68% | 0 | 0 |
| the fit, not chosen | 0.9 | 7259 | 86.95% | 46, 0.63% | 0.55% | 0 | 0 |
| the fit, not chosen | 0.95 | 7136 | 85.56% | 38, 0.53% | 0.46% | 0 | 0 |
| the fit, not chosen | 0.98 | 6517 | 78.19% | 30, 0.46% | 0.36% | 0 | 0 |
| the fit, not chosen | 0.99 | 5968 | 71.69% | 21, 0.35% | 0.25% | 0 | 0 |
| the fit, not chosen | 0.995 | 5456 | 65.61% | 13, 0.24% | 0.16% | 0 | 0 |

## Is a confidence true?

By kind of paper: the mean confidence beside the share that was right, a made-up value counted as a fault.

| Kind of paper | Papers | Both give the same | Confidence | Right | All others | Confidence | Right | Papers accepted |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| English invoice, one page | 65 | 2560 | 99.84% | 99.96% | 313 | 27.43% | 46.65% | 2 |
| English invoice, long | 18 | 2431 | 99.84% | 100.00% | 240 | 27.43% | 51.67% | 0 |
| purchase order | 7 | 224 | 99.84% | 100.00% | 63 | 27.43% | 7.94% | 0 |
| our till receipt | 14 | 243 | 99.84% | 100.00% | 258 | 27.43% | 12.79% | 0 |
| Vietnamese invoice | 46 | 964 | 99.84% | 99.69% | 492 | 27.43% | 17.28% | 0 |
| CORD receipt | 100 | 503 | 99.84% | 97.02% | 794 | 27.43% | 23.93% | 0 |
| FATURA invoice | 50 | 311 | 99.84% | 98.07% | 178 | 27.43% | 16.85% | 0 |

Mean gap between confidence and share right over ten bins (ECE): 0.43% for agreement and 1.12% for the fit with made-up values as faults; 3.95% and 3.07% on right and misread values alone, as the scorer counts it.

## The clerk's work

Of 2338 values asked that the key can judge, 613 were right and 1725 faulty; 826 more it cannot: 565 have no label, 259 stand on a place too damaged to judge and 2 on an unsettled label. A paper has 9 questions in the middle and 80 at most; 2 papers have none.

| What stops a paper | Papers | By this alone |
| --- | --- | --- |
| a value that only B gives | 283 | 10 |
| a value that only A gives | 83 | 1 |
| a value the readers differ on | 203 | 11 |
| a field its kind needs is not given | 10 | 0 |
| a text that was not read as a value | 105 | 0 |
| a receipt's text, which this project withholds itself | 100 | 0 |
| a mark of the checks | 187 | 0 |
