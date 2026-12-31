# How sure the merge is, on test

A's value, and B's where A gives none; accepted from a confidence of 0.98, which a value has when both readers give the same (docs/merge.md). A fault is a value that is wrong, one in a place the paper leaves empty, or one in a line the paper does not have. Intervals as in docs/metrics.md.

## What becomes of the values

|  | all papers | our papers | our held-out layout | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- | --- |
| papers | 150 | 83 | 10 | 25 | 42 | 25 |
| values printed | 4666 | 4193 | 430 | 817 | 300 | 173 |
| given right, accepted or not | 92.9% (90.6% to 94.8%) | 93.3% (91.0% to 95.4%) | 79.1% (74.7% to 84.7%) | 77.7% (75.2% to 80.9%) | 86.3% (76.6% to 94.0%) | 94.8% (91.3% to 97.7%) |
| accepted, of those printed | 86.2% (82.8% to 88.9%) | 88.2% (84.9% to 91.2%) | 77.7% (73.0% to 83.8%) | 73.6% (68.5% to 77.6%) | 59.0% (48.5% to 68.6%) | 83.2% (77.4% to 88.7%) |
| accepted and right | 4016 | 3698 | 334 | 601 | 174 | 144 |
| accepted and faulty | 27 | 2 | 0 | 0 | 18 | 7 |
| faults among the accepted | 0.7% (0.3% to 1.2%) | 0.1% (0.0% to 0.2%) | 0.0% (0.0% to 1.1%, Wilson) | 0.0% (0.0% to 0.6%, Wilson) | 9.4% (3.4% to 16.8%) | 4.6% (1.8% to 8.3%) |
| silent error over the values printed, made-up ones in it | 0.6% (0.3% to 1.1%) | 0.0% (0.0% to 0.2%) | 0.0% (0.0% to 0.9%, Wilson) | 0.0% (0.0% to 0.5%, Wilson) | 6.0% (1.6% to 11.8%) | 4.0% (1.6% to 7.1%) |
| the same, misread values alone | 0.1% (0.0% to 0.3%) | 0.0% (0.0% to 0.2%) | 0.0% (0.0% to 0.9%, Wilson) | 0.0% (0.0% to 0.5%, Wilson) | 1.0% (0.0% to 2.7%) | 0.0% (0.0% to 2.2%, Wilson) |
| asked, and it was right | 321 | 216 | 6 | 34 | 85 | 20 |
| asked, and it was faulty | 933 | 606 | 107 | 248 | 273 | 54 |
| printed, and left out without a word | 18 | 2 | 0 | 0 | 16 | 0 |
| accepted where the key says nothing | 262 | 0 | 0 | 0 | 4 | 258 |
| accepted on a place too damaged to judge, and of them another value than the key's | 192 and 1 | 192 and 1 | 2 and 0 | 6 and 0 | 0 and 0 | 0 and 0 |
| right in either reader | 4514 | 4082 | 388 | 730 | 266 | 166 |
| of them not given by the merge | 177 | 168 | 48 | 95 | 7 | 2 |
| papers given wholly right | 7.3% (3.3% to 11.3%) | 4.8% (1.2% to 9.6%) | 0 of 10, too few to print | 0.0% (0.0% to 13.3%, Wilson) | 14.3% (4.8% to 26.2%) | 4.0% (0.0% to 12.0%) |
| papers accepted | 2 | 2 | 0 | 0 | 0 | 0 |
| of them not wholly right | 0 | 0 | 0 | 0 | 0 | 0 |
| of them with another value on a doubtful place | 0 | 0 | 0 | 0 | 0 | 0 |

## By field

A printed value is left out without a word when neither reader gives anything in its place. Where one gives a text that is no value, the paper stops. The clerk is asked to look for a field that nobody gives only where the kind of paper needs it.

| Field | Printed | Accepted, right | Accepted, wrong | Accepted, made up | Asked, right | Asked, faulty | Left out without a word | Then the clerk is asked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 52 | 0 | 2 | 3 | 45 | 0 | on an invoice |
| supplierTaxId | 82 | 72 | 0 | 0 | 1 | 14 | 0 | no |
| supplierAddress | 84 | 19 | 0 | 2 | 11 | 62 | 0 | no |
| buyerName | 91 | 59 | 0 | 0 | 10 | 25 | 0 | no |
| buyerTaxId | 42 | 39 | 0 | 0 | 3 | 15 | 0 | no |
| buyerAddress | 62 | 34 | 0 | 0 | 5 | 22 | 1 | no |
| series | 24 | 16 | 0 | 0 | 8 | 25 | 0 | no |
| number | 99 | 81 | 0 | 0 | 4 | 17 | 1 | on an invoice |
| issueDate | 98 | 97 | 0 | 0 | 1 | 0 | 0 | no |
| dueDate | 47 | 45 | 0 | 0 | 2 | 8 | 0 | no |
| poNumber | 45 | 39 | 0 | 0 | 6 | 20 | 0 | on an order |
| periodStart | 11 | 10 | 0 | 0 | 1 | 8 | 0 | no |
| periodEnd | 11 | 10 | 0 | 0 | 1 | 8 | 0 | no |
| currency | 64 | 59 | 0 | 0 | 5 | 0 | 0 | no |
| subtotal | 114 | 98 | 1 | 1 | 11 | 20 | 0 | no |
| discount | 21 | 19 | 0 | 0 | 1 | 32 | 0 | no |
| taxRate | 57 | 55 | 0 | 0 | 2 | 23 | 0 | no |
| tax | 102 | 89 | 1 | 0 | 8 | 23 | 0 | no |
| serviceCharge | 6 | 1 | 0 | 0 | 3 | 38 | 0 | no |
| rounding | 1 | 1 | 0 | 0 | 0 | 37 | 0 | no |
| total | 135 | 114 | 0 | 2 | 13 | 14 | 0 | on an invoice or a receipt |
| amountDue | 46 | 45 | 0 | 1 | 1 | 29 | 0 | no |
| bankAccount | 41 | 31 | 0 | 0 | 9 | 3 | 0 | no |
| a line's description | 681 | 533 | 2 | 0 | 32 | 118 | 0 | no |
| a line's quantity | 803 | 696 | 0 | 6 | 102 | 83 | 3 | no |
| a line's unitPrice | 704 | 671 | 0 | 1 | 31 | 148 | 1 | no |
| a line's taxRate | 263 | 260 | 0 | 0 | 3 | 45 | 0 | no |
| a line's amount | 837 | 771 | 1 | 7 | 44 | 51 | 12 | no |

## Every accepted fault

| Paper | Place | Fault | Given by both | Printed |
| --- | --- | --- | --- | --- |
| generated-long-000102 | line 1, description | wrong | fire exit signs, photoluminescent, pack-of 10 (2 jul) | fire exit signs, photoluminescent, pack of 10 (2 jul) |
| generated-long-000102 | line 16, description | wrong | vinyl wiridow lettering, per square metre (24 jul) | vinyl window lettering, per square metre (24 jul) |
| cord-test-0000 | subtotal | wrong | $60,000.00 | Rp 60,000.00 |
| cord-test-0000 | tax | wrong | $5,455.00 | Rp 5,455.00 |
| cord-test-0000 | line 1, unitPrice | the paper has none | $60,000.00 |  |
| cord-test-0016 | line 2, quantity | in a line not there | 1 |  |
| cord-test-0016 | line 2, amount | in a line not there | Rp 0.00 |  |
| cord-test-0016 | line 3, quantity | in a line not there | 1 |  |
| cord-test-0016 | line 3, amount | in a line not there | Rp 0.00 |  |
| cord-test-0016 | line 4, quantity | in a line not there | 1 |  |
| cord-test-0016 | line 4, amount | in a line not there | Rp 0.00 |  |
| cord-test-0029 | line 3, quantity | in a line not there | 1 |  |
| cord-test-0029 | line 3, amount | in a line not there | Rp 0.00 |  |
| cord-test-0029 | line 4, quantity | in a line not there | 1 |  |
| cord-test-0029 | line 4, amount | in a line not there | Rp 0.00 |  |
| cord-test-0071 | subtotal | the paper has none | Rp 198,000.00 |  |
| cord-test-0078 | line 2, quantity | in a line not there | 1 |  |
| cord-test-0078 | line 2, amount | in a line not there | Rp 5,000.00 |  |
| cord-test-0089 | line 2, amount | in a line not there | Rp 0.00 |  |
| cord-test-0097 | line 3, amount | wrong | Rp 6,000.00 | Rp 9,000.00 |
| fatura-05-158 | amountDue | the paper has none | $724.28 |  |
| fatura-27-078 | supplierName | the paper has none | edward johnson |  |
| fatura-27-090 | supplierAddress | the paper has none | 007 jessica valley suite 619 east glenn, mp 14024 us |  |
| fatura-27-110 | supplierName | the paper has none | jordan smith |  |
| fatura-30-150 | supplierAddress | the paper has none | 696 mark lake suite 616 chadshire, nj 31228 us |  |
| fatura-36-000 | total | the paper has none | $1,141.74 |  |
| fatura-36-091 | total | the paper has none | $477.12 |  |

## Is it only the easy values, or one paper?

- Without the 349 right values that are a currency, a quantity of 1 or a rate of 0%: 86.38% of 4317 accepted, faults among the accepted 0.72%.
- With every paper weighing the same: 76.24% accepted, faults among the accepted 3.62%.
- One paper left out moves the coverage by at most 0.76% (generated-long-000020) and the faults among the accepted by at most 0.15% (cord-test-0016).

## Errors caught against values asked

If a clerk is asked about this share of the values given, the least sure first, this share of the faults is among them. Random order and the reader's own figure (A's lowest score, or B's probability where only B gives the value) are the lines to beat; perfect knows the faults. Agreement has two levels, so between them its order is chance.

| Asked | Random | The reader's own figure | The fit, not chosen | Agreement | Perfect |
| --- | --- | --- | --- | --- | --- |
| 2.00% | 2.00% | 9.47% | 10.62% | 8.21% | 11.04% |
| 5.00% | 5.00% | 20.10% | 25.71% | 20.53% | 27.59% |
| 10.00% | 10.00% | 33.33% | 51.15% | 41.05% | 55.18% |
| 15.00% | 15.00% | 42.60% | 74.76% | 61.58% | 82.77% |
| 20.00% | 20.00% | 48.65% | 93.06% | 82.11% | 100.00% |
| 23.67%, the frozen point | 23.67% | 52.29% | 97.40% | 97.19% | 100.00% |
| 30.00% | 30.00% | 57.29% | 98.75% | 97.42% | 100.00% |
| 40.00% | 40.00% | 66.47% | 99.38% | 97.79% | 100.00% |
| 50.00% | 50.00% | 71.97% | 99.79% | 98.16% | 100.00% |

## At other thresholds

For the reader; it decided nothing.

| Confidence | Threshold | Values accepted | Right, of those printed | Faults among the accepted | Silent error, made-up ones in it | Papers accepted | Of them not wholly right |
| --- | --- | --- | --- | --- | --- | --- | --- |
| agreement | 0.2 | 5297 | 92.95% | 960, 18.12% | 20.57% | 55 | 52 |
| agreement | 0.98 | 4043 | 86.07% | 27, 0.67% | 0.58% | 2 | 0 |
| agreement | 0.999 | 0 | 0.00% | 0, none | 0.00% | 0 | 0 |
| the fit, not chosen | 0.5 | 4235 | 89.39% | 64, 1.51% | 1.37% | 3 | 1 |
| the fit, not chosen | 0.7 | 4148 | 88.06% | 39, 0.94% | 0.84% | 2 | 0 |
| the fit, not chosen | 0.8 | 4125 | 87.74% | 31, 0.75% | 0.66% | 2 | 0 |
| the fit, not chosen | 0.9 | 4088 | 87.01% | 28, 0.68% | 0.60% | 2 | 0 |
| the fit, not chosen | 0.95 | 4058 | 86.41% | 26, 0.64% | 0.56% | 2 | 0 |
| the fit, not chosen | 0.98 | 3941 | 83.99% | 22, 0.56% | 0.47% | 2 | 0 |
| the fit, not chosen | 0.99 | 3851 | 82.10% | 20, 0.52% | 0.43% | 1 | 0 |
| the fit, not chosen | 0.995 | 3632 | 77.63% | 10, 0.28% | 0.21% | 0 | 0 |

## Is a confidence true?

By kind of paper: the mean confidence beside the share that was right, a made-up value counted as a fault.

| Kind of paper | Papers | Both give the same | Confidence | Right | All others | Confidence | Right | Papers accepted |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| English invoice, one page | 32 | 1213 | 99.84% | 100.00% | 122 | 27.43% | 24.59% | 1 |
| English invoice, long | 11 | 1549 | 99.84% | 99.87% | 169 | 27.43% | 57.40% | 0 |
| English invoice with a hidden instruction | 6 | 175 | 99.84% | 100.00% | 66 | 27.43% | 43.94% | 1 |
| purchase order | 4 | 87 | 99.84% | 100.00% | 42 | 27.43% | 16.67% | 0 |
| our till receipt | 8 | 163 | 99.84% | 100.00% | 173 | 27.43% | 12.14% | 0 |
| Vietnamese invoice | 22 | 513 | 99.84% | 100.00% | 250 | 27.43% | 12.80% | 0 |
| CORD receipt | 42 | 192 | 99.84% | 90.63% | 358 | 27.43% | 23.74% | 0 |
| FATURA invoice | 25 | 151 | 99.84% | 95.36% | 74 | 27.43% | 27.03% | 0 |

Mean gap between confidence and share right over ten bins (ECE): 0.82% for agreement and 1.31% for the fit with made-up values as faults; 3.29% and 2.51% on right and misread values alone, as the scorer counts it.

## The clerk's work

Of 1254 values asked that the key can judge, 321 were right and 933 faulty; 383 more it cannot: 235 have no label, 145 stand on a place too damaged to judge and 3 on an unsettled label. A paper has 8 questions in the middle and 55 at most; 3 papers have none.

| What stops a paper | Papers | By this alone |
| --- | --- | --- |
| a value that only B gives | 133 | 1 |
| a value that only A gives | 36 | 0 |
| a value the readers differ on | 113 | 10 |
| a field its kind needs is not given | 7 | 0 |
| a text that was not read as a value | 44 | 0 |
| a receipt's text, which this project withholds itself | 42 | 1 |
| a mark of the checks | 84 | 0 |
