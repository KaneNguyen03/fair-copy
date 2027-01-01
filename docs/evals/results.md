# Results by source

The figures of each reader that has read the papers, by source, with their 95% intervals. Every figure is made again from committed readings: `npm run score` for the results files, `node tools/losses.ts calibration test` for A's losses, `node tools/together.ts`, `tools/invented.ts` and `tools/signals.ts` for the two readers side by side, and `node tools/confidence.ts` for what the merge of the two accepts. [metrics.md](../metrics.md) says when a value is right and how an interval is drawn; [extractor-a.md](../extractor-a.md) and [extractor-b.md](../extractor-b.md) say how A and B read and what their figures are worth.

No figure of one source speaks for another. Our own papers are drawn by us and damaged by us; CORD is real and **possibly seen in training** by the models, since it has been public since 2019; FATURA is made up, on layouts copied from real invoices.

**What passes without a clerk, on test:** over all papers 0.7% of the accepted values are at fault and no gate of the plan is missed. By source the 2% is missed by CORD, where 18 of 192 accepted values count as faults, 9.4%, and at least 13 of these are printed on the receipt as additions, for which our key has no place, and by FATURA, with 4.6% ([A and B merged](#a-and-b-merged), [A receipt's additions](#a-receipts-additions)).

**Against the shop's records, on test:** no gate is missed; none of the 22 cases that must not go through does, 28% of the papers that need no hold are on hold, and 63% are decided rightly before a clerk answers ([Against the shop's records](#against-the-shops-records)).

## Extractor A: PP-OCRv5 and the rule mapper

Read once on each split on 29 December 2026, with rules, models and settings frozen beforehand ([test-looks.md](test-looks.md)). The project already knew the main fault: entry 12 had counted, on calibration and on test, that an item's word read as a label cost its rules most (542 of the 707 values they lost on test, with the words read perfectly), and this entry mended it before the reading. A gives no confidence yet: coverage, the error among accepted values, the silent errors and the calibration error have no meaning for it, and its results files print nought accepted. Its scores stand as raw features in `evals/features/`, for entry 15.

| Test                                           | Papers | Values right: A      | The same rules on perfect words | The nearest number, on A's words | Papers wholly right: A | The same, perfect words |
| ---------------------------------------------- | ------ | -------------------- | ------------------------------- | -------------------------------- | ---------------------- | ----------------------- |
| all papers                                     | 150    | 90.2% (87.4 to 92.6) | 96.5% (95.0 to 97.8)            | 2.0% (1.3 to 2.8)                | 23.3% (16.7 to 30.0)   | 55.3% (48.0 to 63.3)    |
| our papers                                     | 83     | 91.9% (89.4 to 94.3) | 97.5% (96.1 to 98.6)            | 0.7% (0.4 to 1.2)                | 13.3% (6.0 to 20.5)    | 65.1% (55.4 to 75.9)    |
| of ours, the layout no rule has seen, alone    | 10     | 78.8% (74.5 to 84.6) | 84.0% (81.0 to 88.3)            | —                                | 0 of 10, too few       | —                       |
| CORD, real receipts, possibly seen in training | 42     | 65.3% (54.3 to 75.3) | 87.7% (77.4 to 95.6)            | 3.7% (1.6 to 6.6)                | 33.3% (19.1 to 47.6)   | 54.8% (40.5 to 71.4)    |
| FATURA, made-up invoices on copied layouts     | 25     | 91.9% (87.6 to 95.7) | 87.9% (82.5 to 93.0)            | 28.9% (22.4 to 35.7)             | 40.0% (20.0 to 60.0)   | 24.0% (8.0 to 44.0)     |

| Calibration                                    | Papers | Values right: A      | The same rules on perfect words | The nearest number, on A's words | Papers wholly right: A | The same, perfect words |
| ---------------------------------------------- | ------ | -------------------- | ------------------------------- | -------------------------------- | ---------------------- | ----------------------- |
| all papers                                     | 300    | 91.2% (89.3 to 92.8) | 98.0% (97.3 to 98.5)            | 2.7% (2.1 to 3.4)                | 29.7% (24.7 to 34.7)   | 69.0% (64.0 to 74.0)    |
| our papers                                     | 150    | 92.7% (90.8 to 94.3) | 99.2% (98.9 to 99.5)            | 1.4% (1.0 to 1.8)                | 21.3% (14.7 to 28.0)   | 80.0% (73.3 to 86.7)    |
| CORD, real receipts, possibly seen in training | 100    | 75.5% (69.8 to 80.3) | 87.4% (81.9 to 92.2)            | 2.8% (1.6 to 4.4)                | 36.0% (27.0 to 46.0)   | 60.0% (50.0 to 69.0)    |
| FATURA, made-up invoices on copied layouts     | 50     | 93.0% (91.4 to 94.8) | 94.7% (93.0 to 96.4)            | 28.7% (24.9 to 32.5)             | 42.0% (28.0 to 54.0)   | 54.0% (40.0 to 68.0)    |

"The same rules on perfect words" is the oracle line, made again with A's own rules: what the rules lose before any reading. It is no ceiling. On FATURA's test papers A stands above it, by 4.0 points (1.8 to 6.5), because the gift there is the texts of the labelled regions, placed by the region and not by the print, and A's mended rules trust places.

Against the oracle line, in points, paired (`npm run compare`):

| A less the oracle line  | All values             | Total                 | Cells of the lines     | Papers wholly right    |
| ----------------------- | ---------------------- | --------------------- | ---------------------- | ---------------------- |
| test, all papers        | −6.3 (−8.9 to −4.5)    | −5.2 (−9.6 to −1.4)   | −5.2 (−7.7 to −3.2)    | −32.0 (−40.0 to −23.3) |
| test, our papers        | −5.6 (−7.9 to −3.9)    | −3.8 (−8.6 to +0.0)   | −3.7 (−6.1 to −2.0)    | −51.8 (−62.7 to −41.0) |
| test, CORD              | −22.3 (−31.5 to −12.9) | −10.3 (−23.5 to +0.0) | −27.3 (−39.6 to −15.6) | −21.4 (−35.7 to −7.1)  |
| test, FATURA            | +4.0 (+1.8 to +6.5)    | too small to compare  | too small to compare   | +16.0 (+4.0 to +32.0)  |
| calibration, all papers | −6.7 (−8.6 to −5.3)    | −3.2 (−6.0 to −0.7)   | −5.8 (−7.7 to −4.1)    | −39.3 (−44.7 to −33.7) |
| calibration, our papers | −6.5 (−8.3 to −5.0)    | −4.2 (−7.7 to −1.4)   | −4.9 (−6.7 to −3.4)    | −58.7 (−66.0 to −50.7) |
| calibration, CORD       | −11.9 (−18.2 to −5.1)  | −3.1 (−9.2 to +3.0)   | −15.9 (−24.5 to −7.5)  | −24.0 (−36.0 to −13.0) |
| calibration, FATURA     | −1.7 (−3.1 to −0.5)    | +0.0 (+0.0 to +0.0)   | too small to compare   | −12.0 (−20.0 to −4.0)  |

Against the nearest number on A's own words, A is higher in all values by 88.2 points on test (84.6 to 90.9), and no figure of the comparison drops.

### Lines, totals, and what is given where nothing stands

| Test                                           | Lines on the papers | Lines right | Lines made up | Fields given where the paper has none | Totals right | Totals wrong | Totals left out |
| ---------------------------------------------- | ------------------- | ----------- | ------------- | ------------------------------------- | ------------ | ------------ | --------------- |
| all papers                                     | 876                 | 671         | 35            | 20 of 2581                            | 123 of 135   | 4            | 8               |
| our papers                                     | 773                 | 628         | 1             | 1 of 2044                             | 76 of 80     | 1            | 3               |
| CORD, real receipts, possibly seen in training | 103                 | 43          | 34            | 5 of 363                              | 31 of 39     | 3            | 5               |
| FATURA, made-up invoices on copied layouts     | not labelled        | —           | —             | 14 of 174                             | 16 of 16     | 0            | 0               |

| Calibration                                    | Lines on the papers | Lines right | Lines made up | Fields given where the paper has none | Totals right | Totals wrong | Totals left out |
| ---------------------------------------------- | ------------------- | ----------- | ------------- | ------------------------------------- | ------------ | ------------ | --------------- |
| all papers                                     | 1542                | 1224        | 64            | 13 of 4741                            | 266 of 279   | 10           | 3               |
| our papers                                     | 1321                | 1096        | 10            | 1 of 3632                             | 137 of 143   | 4            | 2               |
| CORD, real receipts, possibly seen in training | 221                 | 128         | 54            | 2 of 768                              | 91 of 98     | 6            | 1               |
| FATURA, made-up invoices on copied layouts     | not labelled        | —           | —             | 10 of 341                             | 38 of 38     | 0            | 0               |

A total is counted here only where the key is sure of it. Beside the four wrong totals of the test split stand five totals given on papers whose key has none, two of CORD and three of FATURA; those three are the amount due printed on the paper. Among the totals left out are two receipts on test and one on calibration where A gave a text that has no readable value.

### What the losses are made of

| Test                                                              | all papers | our papers | our held-out layout | CORD, possibly seen in training | FATURA |
| ----------------------------------------------------------------- | ---------- | ---------- | ------------------- | ------------------------------- | ------ |
| papers                                                            | 150        | 83         | 10                  | 42                              | 25     |
| papers wholly right                                               | 35         | 11         | 0                   | 14                              | 10     |
| values on them                                                    | 4666       | 4193       | 430                 | 300                             | 173    |
| values right                                                      | 4208       | 3853       | 339                 | 196                             | 159    |
| the word was not found                                            | 23         | 3          | 0                   | 20                              | 0      |
| the word was read wrong                                           | 89         | 62         | 1                   | 27                              | 0      |
| the word was read wrong: it holds a letter the model cannot write | 162        | 162        | 78                  | 0                               | 0      |
| the words were right and the mapper failed                        | 166        | 113        | 12                  | 39                              | 14     |
| the words were right and the paper's language was taken wrongly   | 18         | 0          | 0                   | 18                              | 0      |
| the reader gave no result                                         | 0          | 0          | 0                   | 0                               | 0      |
| the label gives no place                                          | 0          | 0          | 0                   | 0                               | 0      |
| of the mapper's: lost on perfect words too                        | 66         | 40         | 12                  | 12                              | 14     |
| of the mapper's: right on perfect words                           | 100        | 73         | 0                   | 27                              | 0      |

| Calibration                                                       | all papers | our papers | CORD, possibly seen in training | FATURA |
| ----------------------------------------------------------------- | ---------- | ---------- | ------------------------------- | ------ |
| papers                                                            | 300        | 150        | 100                             | 50     |
| papers wholly right                                               | 89         | 32         | 36                              | 21     |
| values on them                                                    | 8296       | 7224       | 713                             | 359    |
| values right                                                      | 7570       | 6698       | 538                             | 334    |
| the word was not found                                            | 63         | 24         | 39                              | 0      |
| the word was read wrong                                           | 107        | 68         | 38                              | 1      |
| the word was read wrong: it holds a letter the model cannot write | 255        | 255        | 0                               | 0      |
| the words were right and the mapper failed                        | 295        | 179        | 92                              | 24     |
| the words were right and the paper's language was taken wrongly   | 6          | 0          | 6                               | 0      |
| the reader gave no result                                         | 0          | 0          | 0                               | 0      |
| the label gives no place                                          | 0          | 0          | 0                               | 0      |
| of the mapper's: lost on perfect words too                        | 109        | 56         | 40                              | 13     |
| of the mapper's: right on perfect words                           | 186        | 123        | 52                              | 11     |

### What A gives that is not so

| Test                                            | all papers | our papers | our held-out layout | CORD, possibly seen in training | FATURA |
| ----------------------------------------------- | ---------- | ---------- | ------------------- | ------------------------------- | ------ |
| total: a wrong value                            | 4          | 1          | 0                   | 3                               | 0      |
| line description: a wrong value                 | 116        | 116        | 50                  | 0                               | 0      |
| supplierAddress: a wrong value                  | 52         | 52         | 7                   | 0                               | 0      |
| supplierName: a wrong value                     | 39         | 39         | 9                   | 0                               | 0      |
| buyerName: a wrong value                        | 22         | 22         | 7                   | 0                               | 0      |
| buyerAddress: a wrong value                     | 21         | 21         | 7                   | 0                               | 0      |
| number: a wrong value                           | 13         | 13         | 10                  | 0                               | 0      |
| line amount: a wrong value                      | 5          | 1          | 0                   | 4                               | 0      |
| tax: a wrong value                              | 4          | 0          | 0                   | 4                               | 0      |
| subtotal: a wrong value                         | 3          | 1          | 0                   | 2                               | 0      |
| supplierTaxId: a wrong value                    | 2          | 0          | 0                   | 0                               | 2      |
| discount: a wrong value                         | 1          | 0          | 0                   | 1                               | 0      |
| line quantity: a wrong value                    | 1          | 0          | 0                   | 1                               | 0      |
| total: given where the paper has none           | 5          | 0          | 0                   | 2                               | 3      |
| supplierAddress: given where the paper has none | 4          | 0          | 0                   | 0                               | 4      |
| supplierName: given where the paper has none    | 4          | 0          | 0                   | 0                               | 4      |
| amountDue: given where the paper has none       | 3          | 0          | 0                   | 0                               | 3      |
| line unitPrice: given where the paper has none  | 1          | 0          | 0                   | 1                               | 0      |
| serviceCharge: given where the paper has none   | 1          | 0          | 0                   | 1                               | 0      |
| subtotal: given where the paper has none        | 1          | 0          | 0                   | 1                               | 0      |
| taxRate: given where the paper has none         | 1          | 1          | 0                   | 0                               | 0      |
| lines made up                                   | 35         | 1          | 0                   | 34                              | 0      |

| Calibration                                   | all papers | our papers | CORD, possibly seen in training | FATURA |
| --------------------------------------------- | ---------- | ---------- | ------------------------------- | ------ |
| total: a wrong value                          | 10         | 4          | 6                               | 0      |
| line description: a wrong value               | 158        | 158        | 0                               | 0      |
| supplierAddress: a wrong value                | 93         | 80         | 0                               | 13     |
| supplierName: a wrong value                   | 74         | 63         | 0                               | 11     |
| buyerName: a wrong value                      | 37         | 37         | 0                               | 0      |
| buyerAddress: a wrong value                   | 32         | 32         | 0                               | 0      |
| number: a wrong value                         | 6          | 6          | 0                               | 0      |
| tax: a wrong value                            | 6          | 2          | 4                               | 0      |
| line amount: a wrong value                    | 4          | 0          | 4                               | 0      |
| subtotal: a wrong value                       | 4          | 0          | 4                               | 0      |
| line quantity: a wrong value                  | 3          | 1          | 2                               | 0      |
| line unitPrice: a wrong value                 | 2          | 2          | 0                               | 0      |
| poNumber: a wrong value                       | 2          | 2          | 0                               | 0      |
| amountDue: a wrong value                      | 1          | 1          | 0                               | 0      |
| bankAccount: a wrong value                    | 1          | 1          | 0                               | 0      |
| issueDate: a wrong value                      | 1          | 1          | 0                               | 0      |
| serviceCharge: a wrong value                  | 1          | 0          | 1                               | 0      |
| amountDue: given where the paper has none     | 6          | 0          | 0                               | 6      |
| number: given where the paper has none        | 4          | 0          | 0                               | 4      |
| discount: given where the paper has none      | 2          | 0          | 2                               | 0      |
| line quantity: given where the paper has none | 1          | 1          | 0                               | 0      |
| lines made up                                 | 64         | 10         | 54                              | 0      |

### By field

| Test, by field   | All                                         | Our papers                                  | The held-out layout alone      | CORD                 | FATURA                         |
| ---------------- | ------------------------------------------- | ------------------------------------------- | ------------------------------ | -------------------- | ------------------------------ |
| supplierName     | 55.8% (25.8 to 84.3)                        | 49.4% (12.0 to 83.6, approximate)           | 0 of 9, too few                | —                    | 15 of 18, too few              |
| supplierTaxId    | 87.8% (71.0 to 97.3)                        | 97.2% (92.7 to 100.0, approximate)          | 10 of 10, too few              | —                    | 3 of 11, too few               |
| supplierAddress  | 32.1% (11.4 to 61.0)                        | 21.7% (3.3 to 52.0, approximate)            | 0 of 7, too few                | —                    | 12 of 15, too few              |
| buyerName        | 72.5% (49.4 to 90.5)                        | 63.8% (31.0 to 86.4, approximate)           | 0 of 7, too few                | —                    | 100.0% (85.1 to 100.0, Wilson) |
| buyerTaxId       | 100.0% (67.6 to 100.0, Wilson, approximate) | 100.0% (67.6 to 100.0, Wilson, approximate) | 10 of 10, too few              | —                    | —                              |
| buyerAddress     | 61.3% (32.7 to 80.9, approximate)           | 61.3% (36.2 to 82.3, approximate)           | 0 of 7, too few                | —                    | —                              |
| series           | 100.0% (86.2 to 100.0, Wilson)              | 100.0% (86.2 to 100.0, Wilson)              | 10 of 10, too few              | —                    | —                              |
| number           | 85.9% (78.8 to 91.9)                        | 81.6% (72.4 to 89.5)                        | 0 of 10, too few               | —                    | 100.0% (85.7 to 100.0, Wilson) |
| issueDate        | 100.0% (96.2 to 100.0, Wilson)              | 100.0% (95.0 to 100.0, Wilson)              | 8 of 8, too few                | —                    | 100.0% (86.7 to 100.0, Wilson) |
| dueDate          | 100.0% (92.4 to 100.0, Wilson)              | 100.0% (91.8 to 100.0, Wilson)              | —                              | —                    | 4 of 4, too few                |
| poNumber         | 97.8% (93.3 to 100.0)                       | 97.4% (92.3 to 100.0)                       | —                              | —                    | 6 of 6, too few                |
| periodStart      | 10 of 11, too few                           | 10 of 11, too few                           | —                              | —                    | —                              |
| periodEnd        | 10 of 11, too few                           | 10 of 11, too few                           | —                              | —                    | —                              |
| currency         | 93.8% (87.5 to 98.4)                        | 93.8% (87.5 to 98.4)                        | —                              | —                    | —                              |
| subtotal         | 91.2% (86.0 to 96.5)                        | 97.1% (92.8 to 100.0)                       | 10 of 10, too few              | 71.4% (53.6 to 89.3) | 17 of 17, too few              |
| discount         | 95.2% (85.7 to 100.0)                       | 14 of 14, too few                           | —                              | 4 of 5, too few      | 2 of 2, too few                |
| taxRate          | 98.2% (94.7 to 100.0)                       | 98.2% (94.7 to 100.0)                       | —                              | —                    | —                              |
| tax              | 94.1% (89.2 to 98.0)                        | 98.7% (96.0 to 100.0)                       | 10 of 10, too few              | 11 of 16, too few    | 11 of 11, too few              |
| serviceCharge    | 3 of 6, too few                             | —                                           | —                              | 3 of 6, too few      | —                              |
| rounding         | 1 of 1, too few                             | —                                           | —                              | 1 of 1, too few      | —                              |
| total            | 91.1% (85.9 to 95.6)                        | 95.0% (90.0 to 98.8)                        | 9 of 10, too few               | 79.5% (66.7 to 92.3) | 16 of 16, too few              |
| amountDue        | 100.0% (92.3 to 100.0, Wilson)              | 100.0% (91.8 to 100.0, Wilson)              | —                              | —                    | 3 of 3, too few                |
| bankAccount      | 39 of 41, too few                           | 39 of 41, too few                           | —                              | —                    | —                              |
| line description | 82.8% (72.9 to 90.1)                        | 82.8% (72.7 to 90.3)                        | 0 of 50, too few               | —                    | —                              |
| line quantity    | 91.8% (87.1 to 95.4)                        | 96.4% (92.7 to 99.1)                        | 100.0% (94.7 to 100.0, Wilson) | 51.8% (37.3 to 68.1) | —                              |
| line unitPrice   | 97.3% (95.1 to 98.8)                        | 98.4% (96.8 to 99.6)                        | 100.0% (94.7 to 100.0, Wilson) | 11 of 19, too few    | —                              |
| line taxRate     | 98.9% (95.8 to 100.0)                       | 98.9% (95.8 to 100.0)                       | 100.0% (94.7 to 100.0, Wilson) | —                    | —                              |
| line amount      | 95.3% (91.1 to 98.0)                        | 98.9% (97.7 to 99.7)                        | 100.0% (94.7 to 100.0, Wilson) | 69.9% (51.4 to 87.5) | —                              |

| Calibration, by field | All                                | Our papers                         | CORD                 | FATURA                             |
| --------------------- | ---------------------------------- | ---------------------------------- | -------------------- | ---------------------------------- |
| supplierName          | 60.0% (30.5 to 89.6)               | 53.3% (13.8 to 92.5, approximate)  | —                    | 78.0% (45.8 to 100.0, approximate) |
| supplierTaxId         | 99.2% (97.4 to 100.0, approximate) | 99.2% (97.3 to 100.0, approximate) | —                    | 7 of 7, too few                    |
| supplierAddress       | 42.8% (19.5 to 74.1)               | 33.3% (5.7 to 71.3, approximate)   | —                    | 69.8% (39.1 to 100.0, approximate) |
| buyerName             | 75.8% (47.7 to 99.2)               | 68.3% (35.2 to 98.4, approximate)  | —                    | 100.0% (90.8 to 100.0, Wilson)     |
| buyerTaxId            | 97.5% (94.0 to 100.0, approximate) | 97.5% (94.0 to 100.0, approximate) | —                    | —                                  |
| buyerAddress          | 69.3% (36.8 to 96.2, approximate)  | 69.3% (40.6 to 96.1, approximate)  | —                    | —                                  |
| series                | 100.0% (91.2 to 100.0, Wilson)     | 100.0% (91.2 to 100.0, Wilson)     | —                    | —                                  |
| number                | 94.0% (90.1 to 97.3)               | 92.0% (87.0 to 95.7)               | —                    | 100.0% (92.0 to 100.0, Wilson)     |
| issueDate             | 97.8% (95.6 to 99.5)               | 96.9% (93.9 to 99.2)               | —                    | 100.0% (92.9 to 100.0, Wilson)     |
| dueDate               | 95.9% (91.9 to 99.2)               | 94.9% (88.6 to 98.7)               | —                    | 97.7% (93.2 to 100.0)              |
| poNumber              | 97.0% (92.5 to 100.0)              | 96.7% (91.8 to 100.0)              | —                    | 6 of 6, too few                    |
| periodStart           | 14 of 17, too few                  | 14 of 17, too few                  | —                    | —                                  |
| periodEnd             | 14 of 17, too few                  | 14 of 17, too few                  | —                    | —                                  |
| currency              | 93.3% (88.8 to 97.0)               | 93.3% (88.8 to 97.0)               | —                    | —                                  |
| subtotal              | 95.3% (92.0 to 98.1)               | 100.0% (97.0 to 100.0, Wilson)     | 85.1% (76.1 to 92.5) | 100.0% (83.9 to 100.0, Wilson)     |
| discount              | 100.0% (91.2 to 100.0, Wilson)     | 100.0% (88.3 to 100.0, Wilson)     | 5 of 5, too few      | 6 of 6, too few                    |
| taxRate               | 99.1% (97.4 to 100.0)              | 99.1% (97.4 to 100.0)              | —                    | —                                  |
| tax                   | 96.5% (93.9 to 99.0)               | 98.6% (96.4 to 100.0)              | 89.4% (80.8 to 97.9) | 13 of 13, too few                  |
| serviceCharge         | 9 of 13, too few                   | —                                  | 9 of 13, too few     | —                                  |
| total                 | 95.3% (92.5 to 97.5)               | 95.8% (91.6 to 98.6)               | 92.9% (87.8 to 96.9) | 100.0% (90.8 to 100.0, Wilson)     |
| amountDue             | 96.3% (91.3 to 100.0)              | 96.3% (91.3 to 100.0)              | —                    | —                                  |
| bankAccount           | 76 of 78, too few                  | 76 of 78, too few                  | —                    | —                                  |
| line description      | 86.3% (80.9 to 90.9)               | 86.3% (80.8 to 90.6)               | —                    | —                                  |
| line quantity         | 89.8% (85.9 to 93.0)               | 95.0% (91.2 to 97.7)               | 58.6% (48.1 to 68.2) | —                                  |
| line unitPrice        | 96.5% (94.8 to 97.7)               | 98.8% (97.9 to 99.6)               | 40.0% (22.6 to 56.7) | —                                  |
| line discount         | 0 of 3, too few                    | —                                  | 0 of 3, too few      | —                                  |
| line taxRate          | 97.9% (93.5 to 100.0)              | 97.9% (93.7 to 100.0)              | —                    | —                                  |
| line amount           | 97.2% (95.7 to 98.4)               | 99.0% (97.9 to 99.8)               | 86.8% (79.8 to 91.9) | —                                  |

### What it cost

| Runner time, in minutes                             | Calibration, 318 pages | Test, 161 pages |
| --------------------------------------------------- | ---------------------- | --------------- |
| install both environments                           | 1.0                    | 0.9             |
| fetch models, papers and labels                     | 1.7                    | 1.8             |
| lay out the pictures (our papers are damaged again) | 1.5                    | 0.7             |
| **read the pictures**                               | **8.2**                | **3.8**         |
| words into fields, truths, judging, packing         | 1.9                    | 0.9             |
| all steps                                           | 14.3                   | 8.1             |
| all jobs, as GitHub counts them                     | 16.1                   | 9.8             |

A page takes 1.1 seconds on calibration and 0.9 on test, 3.1 at most, on four processors: 0.02 minutes, where the plan guessed 0.05. The whole entry, its development runs and its dead shards included, took 3.4 runner-hours of the 40 the plan allows a pass, and no money.

## Extractor B: Qwen3-VL-2B, one form for every paper

Read once on each split on 30 December 2026, with the prompt, the form, the model and the settings frozen beforehand ([test-looks.md](test-looks.md)). B's figure on CORD is that of a model that may have seen these very receipts, more surely than A's may, so no sentence here sets B above A on receipts without that. B gives no confidence yet. It leaves a line's discount out by design; the calibration key holds three, which A leaves out too, and the test key none.

| Test                                           | Papers | Values right: B      | A                    | A's rules on perfect words | Papers wholly right: B | A                    |
| ---------------------------------------------- | ------ | -------------------- | -------------------- | -------------------------- | ---------------------- | -------------------- |
| all papers                                     | 150    | 92.6% (90.0 to 94.8) | 90.2% (87.4 to 92.6) | 96.5% (95.0 to 97.8)       | 10.0% (5.3 to 15.3)    | 23.3% (16.7 to 30.0) |
| our papers                                     | 83     | 93.6% (90.6 to 95.9) | 91.9% (89.4 to 94.3) | 97.5% (96.1 to 98.6)       | 10.8% (4.8 to 18.1)    | 13.3% (6.0 to 20.5)  |
| of ours, the layout no rule has seen, alone    | 10     | 89.1% (85.7 to 92.9) | 78.8% (74.5 to 84.6) | —                          | —                      | —                    |
| of ours, the Vietnamese ones alone             | 25     | 86.3% (82.0 to 89.4) | 76.5% (73.0 to 79.8) | —                          | —                      | —                    |
| CORD, real receipts, possibly seen in training | 42     | 81.3% (70.7 to 90.8) | 65.3% (54.3 to 75.3) | 87.7% (77.4 to 95.6)       | 9.5% (2.4 to 19.1)     | 33.3% (19.1 to 47.6) |
| FATURA, made-up invoices on copied layouts     | 25     | 87.3% (81.7 to 91.8) | 91.9% (87.6 to 95.7) | 87.9% (82.5 to 93.0)       | 8.0% (0.0 to 20.0)     | 40.0% (20.0 to 60.0) |

| Calibration                                    | Papers | Values right: B      | A                    | A's rules on perfect words | Papers wholly right: B    | A                    |
| ---------------------------------------------- | ------ | -------------------- | -------------------- | -------------------------- | ------------------------- | -------------------- |
| all papers                                     | 300    | 93.3% (91.3 to 94.9) | 91.2% (89.3 to 92.8) | 98.0% (97.3 to 98.5)       | 5.0% (2.7 to 7.7)         | 29.7% (24.7 to 34.7) |
| our papers                                     | 150    | 93.6% (91.4 to 95.4) | 92.7% (90.8 to 94.3) | 99.2% (98.9 to 99.5)       | 6.0% (2.7 to 10.0)        | 21.3% (14.7 to 28.0) |
| of ours, the Vietnamese ones alone             | 46     | 84.0% (80.9 to 86.7) | 76.6% (74.2 to 78.9) | —                          | —                         | —                    |
| CORD, real receipts, possibly seen in training | 100    | 91.0% (87.9 to 93.7) | 75.5% (69.8 to 80.3) | 87.4% (81.9 to 92.2)       | 6.0% (2.0 to 11.0)        | 36.0% (27.0 to 46.0) |
| FATURA, made-up invoices on copied layouts     | 50     | 91.4% (88.5 to 93.8) | 93.0% (91.4 to 94.8) | 94.7% (93.0 to 96.4)       | 0.0% (0.0 to 7.1, Wilson) | 42.0% (28.0 to 54.0) |

B is ahead of A on the receipts, which it may have seen in training. On our papers it is ahead and on FATURA behind, and neither is shown: both intervals hold nought (below). It leaves fewer papers whole on every source, since a paper is whole only when nothing is made up on it either. Two papers of each split have no usable answer. With the values given in empty places left aside, 60 of the 150 test papers are whole for B and 39 for A (calibration: 133 and 93 of 300).

In points, paired (`npm run compare`):

| B less A                              | All values            | Total                 | Cells of the lines    | Papers wholly right    |
| ------------------------------------- | --------------------- | --------------------- | --------------------- | ---------------------- |
| test, all papers                      | +2.4 (−0.3 to +5.3)   | −2.2 (−7.8 to +3.7)   | +2.1 (−1.5 to +5.5)   | −13.3 (−21.3 to −5.3)  |
| test, our papers                      | +1.7 (−1.1 to +4.5)   | −2.5 (−8.6 to +3.6)   | +0.7 (−2.4 to +3.9)   | −2.4 (−10.8 to +8.4)   |
| test, CORD, possibly seen in training | +16.0 (+5.6 to +25.5) | −2.6 (−16.7 to +12.8) | +22.9 (+9.4 to +36.5) | −23.8 (−40.5 to −9.5)  |
| test, FATURA                          | −4.6 (−9.2 to +0.0)   | too small to compare  | too small to compare  | −32.0 (−52.0 to −12.0) |

| B less A's rules on perfect words     | All values           | Total                 | Cells of the lines   | Papers wholly right    |
| ------------------------------------- | -------------------- | --------------------- | -------------------- | ---------------------- |
| test, all papers                      | −3.9 (−6.3 to −1.8)  | −7.4 (−12.7 to −2.9)  | −3.1 (−6.6 to −0.7)  | −45.3 (−54.0 to −37.3) |
| test, our papers                      | −3.9 (−6.6 to −1.7)  | −6.3 (−12.0 to −1.3)  | −3.0 (−6.0 to −0.4)  | −54.2 (−65.1 to −43.4) |
| test, CORD, possibly seen in training | −6.3 (−15.2 to +1.5) | −12.8 (−25.0 to −2.4) | −4.4 (−14.2 to +4.2) | −45.2 (−61.9 to −31.0) |
| test, FATURA                          | −0.6 (−5.8 to +4.7)  | too small to compare  | too small to compare | −16.0 (−32.0 to +0.0)  |

| B less A                                     | All values            | Total                | Cells of the lines     | Papers wholly right    |
| -------------------------------------------- | --------------------- | -------------------- | ---------------------- | ---------------------- |
| calibration, all papers                      | +2.0 (−0.1 to +4.1)   | −1.4 (−5.1 to +2.1)  | +2.5 (−0.3 to +5.1)    | −24.7 (−30.7 to −18.3) |
| calibration, our papers                      | +0.9 (−1.5 to +2.8)   | +0.7 (−3.5 to +4.9)  | +0.4 (−2.3 to +3.2)    | −15.3 (−22.7 to −8.0)  |
| calibration, CORD, possibly seen in training | +15.6 (+9.4 to +21.5) | −2.0 (−10.1 to +6.1) | +24.2 (+16.6 to +32.0) | −30.0 (−41.0 to −19.0) |
| calibration, FATURA                          | −1.7 (−5.1 to +1.4)   | −7.9 (−16.7 to +0.0) | too small to compare   | −42.0 (−56.0 to −30.0) |

| B less A's rules on perfect words            | All values           | Total                | Cells of the lines   | Papers wholly right    |
| -------------------------------------------- | -------------------- | -------------------- | -------------------- | ---------------------- |
| calibration, all papers                      | −4.7 (−6.8 to −2.9)  | −4.7 (−7.6 to −1.8)  | −3.4 (−5.8 to −1.5)  | −64.0 (−69.3 to −58.0) |
| calibration, our papers                      | −5.6 (−7.9 to −3.7)  | −3.5 (−7.0 to −0.7)  | −4.4 (−6.7 to −2.2)  | −74.0 (−82.7 to −64.7) |
| calibration, CORD, possibly seen in training | +3.6 (−2.0 to +10.1) | −5.1 (−12.2 to +1.0) | +8.3 (+1.4 to +15.9) | −54.0 (−65.0 to −44.0) |
| calibration, FATURA                          | −3.3 (−6.9 to −0.3)  | −7.9 (−16.7 to +0.0) | too small to compare | −54.0 (−68.0 to −40.0) |

On our papers and over all papers no difference in all values is shown on either split: the interval holds nought. On the receipts it is shown, and there B may be remembering. On the layout no rule has seen, B's 89.1% stands against A's 78.8%, most of it Vietnamese letters that A's model cannot write ([extractor-b.md](../extractor-b.md)).

### Lines, totals, and what is given where nothing stands

| Test                                           | Lines on the papers | Lines right: B | A   | Lines made up: B | A   | Fields given where the paper has none: B | A   | Totals right: B | Totals wrong: B | A   | Totals left out: B | A   |
| ---------------------------------------------- | ------------------- | -------------- | --- | ---------------- | --- | ---------------------------------------- | --- | --------------- | --------------- | --- | ------------------ | --- |
| all papers                                     | 876                 | 734            | 671 | 31               | 35  | 538 of 2581                              | 20  | 120 of 135      | 12              | 4   | 3                  | 8   |
| our papers                                     | 773                 | 657            | 628 | 1                | 1   | 326 of 2044                              | 1   | 74 of 80        | 4               | 1   | 2                  | 3   |
| CORD, real receipts, possibly seen in training | 103                 | 77             | 43  | 30               | 34  | 161 of 363                               | 5   | 30 of 39        | 8               | 3   | 1                  | 5   |
| FATURA, made-up invoices on copied layouts     | not labelled        | —              | —   | —                | —   | 51 of 174                                | 14  | 16 of 16        | 0               | 0   | 0                  | 0   |

| Calibration                                    | Lines on the papers | Lines right: B | A    | Lines made up: B | A   | Fields given where the paper has none: B | A   | Totals right: B | Totals wrong: B | A   | Totals left out: B | A   |
| ---------------------------------------------- | ------------------- | -------------- | ---- | ---------------- | --- | ---------------------------------------- | --- | --------------- | --------------- | --- | ------------------ | --- |
| all papers                                     | 1542                | 1348           | 1224 | 59               | 64  | 1045 of 4741                             | 13  | 262 of 279      | 12              | 10  | 5                  | 3   |
| our papers                                     | 1321                | 1157           | 1096 | 2                | 10  | 533 of 3632                              | 1   | 138 of 143      | 4               | 4   | 1                  | 2   |
| CORD, real receipts, possibly seen in training | 221                 | 191            | 128  | 57               | 54  | 386 of 768                               | 2   | 89 of 98        | 6               | 6   | 3                  | 1   |
| FATURA, made-up invoices on copied layouts     | not labelled        | —              | —    | —                | —   | 126 of 341                               | 10  | 35 of 38        | 2               | 0   | 1                  | 0   |

### What B gives that is not on the paper

The tables by field stand in [invented-test.md](../../evals/results/invented-test.md) and [invented-calibration.md](../../evals/results/invented-calibration.md), the total first; [extractor-b.md](../extractor-b.md) says what they mean.

### Does anything in B's answer say so?

How often, of a right value and a faulty one drawn at random, the right one has the higher probability (1 always, 0.5 a coin), and what the rules of `core` mark. The rest is in [signals-test.md](../../evals/results/signals-test.md) and [signals-calibration.md](../../evals/results/signals-calibration.md).

| Probability, right against                  | test, ours  | test, CORD | test, FATURA | calibration, ours | calibration, CORD | calibration, FATURA |
| ------------------------------------------- | ----------- | ---------- | ------------ | ----------------- | ----------------- | ------------------- |
| lowest inside the quotes, a misread value   | 0.876       | 0.792      | 0.828        | 0.910             | 0.760             | 0.968               |
| lowest inside the quotes, a made-up value   | 0.733       | 0.698      | 0.818        | 0.764             | 0.652             | 0.729               |
| of the token that opens it, a misread value | 0.546       | 0.595      | 0.529        | 0.548             | 0.592             | 0.482               |
| of the token that opens it, a made-up value | 0.777       | 0.619      | 0.876        | 0.806             | 0.646             | 0.914               |
| right values a rule of `core` marks         | 232 of 3926 | 63 of 244  | 48 of 151    | 307 of 6763       | 174 of 649        | 107 of 328          |
| wrong values a rule of `core` marks         | 25 of 181   | 25 of 28   | 1 of 16      | 75 of 333         | 35 of 46          | 1 of 23             |
| invented values a rule of `core` marks      | 51 of 326   | 65 of 161  | 10 of 51     | 52 of 533         | 170 of 386        | 37 of 126           |

### By field

| Test, by field, B | All                                | Our papers                         | CORD                  | FATURA                         |
| ----------------- | ---------------------------------- | ---------------------------------- | --------------------- | ------------------------------ |
| supplierName      | 90.5% (82.3 to 95.9)               | 89.6% (77.8 to 95.8, approximate)  | —                     | 17 of 18, too few              |
| supplierTaxId     | 91.5% (78.1 to 98.9)               | 97.2% (92.3 to 100.0, approximate) | —                     | 6 of 11, too few               |
| supplierAddress   | 65.5% (39.3 to 81.8)               | 66.7% (31.9 to 86.5, approximate)  | —                     | 9 of 15, too few               |
| buyerName         | 75.8% (55.7 to 90.9)               | 73.9% (47.2 to 92.2, approximate)  | —                     | 81.8% (63.6 to 95.5)           |
| buyerTaxId        | 92.9% (86.7 to 100.0, approximate) | 92.9% (86.8 to 97.9, approximate)  | —                     | —                              |
| buyerAddress      | 62.9% (38.7 to 78.5, approximate)  | 62.9% (40.0 to 78.5, approximate)  | —                     | —                              |
| series            | 66.7% (45.8 to 83.3)               | 66.7% (45.8 to 83.3)               | —                     | —                              |
| number            | 93.9% (88.9 to 98.0)               | 93.4% (86.8 to 98.7)               | —                     | 95.7% (87.0 to 100.0)          |
| issueDate         | 99.0% (96.9 to 100.0)              | 98.6% (94.5 to 100.0)              | —                     | 100.0% (86.7 to 100.0, Wilson) |
| dueDate           | 95.7% (89.4 to 100.0)              | 95.3% (88.4 to 100.0)              | —                     | 4 of 4, too few                |
| poNumber          | 88.9% (77.8 to 97.8)               | 97.4% (92.3 to 100.0)              | —                     | 2 of 6, too few                |
| periodStart       | 11 of 11, too few                  | 11 of 11, too few                  | —                     | —                              |
| periodEnd         | 11 of 11, too few                  | 11 of 11, too few                  | —                     | —                              |
| currency          | 98.4% (95.3 to 100.0)              | 98.4% (95.3 to 100.0)              | —                     | —                              |
| subtotal          | 91.2% (86.0 to 96.5)               | 91.3% (84.1 to 97.1)               | 89.3% (75.0 to 100.0) | 16 of 17, too few              |
| discount          | 90.5% (76.2 to 100.0)              | 13 of 14, too few                  | 4 of 5, too few       | 2 of 2, too few                |
| taxRate           | 98.2% (94.7 to 100.0)              | 98.2% (94.7 to 100.0)              | —                     | —                              |
| tax               | 89.2% (83.3 to 95.1)               | 94.7% (89.3 to 98.7)               | 9 of 16, too few      | 11 of 11, too few              |
| serviceCharge     | 2 of 6, too few                    | —                                  | 2 of 6, too few       | —                              |
| rounding          | 1 of 1, too few                    | —                                  | 1 of 1, too few       | —                              |
| total             | 88.9% (83.7 to 94.1)               | 92.5% (86.3 to 97.5)               | 76.9% (64.1 to 89.7)  | 16 of 16, too few              |
| amountDue         | 97.8% (93.5 to 100.0)              | 97.7% (93.0 to 100.0)              | —                     | 3 of 3, too few                |
| bankAccount       | 32 of 41, too few                  | 32 of 41, too few                  | —                     | —                              |
| line description  | 89.7% (81.1 to 95.5)               | 89.7% (81.1 to 95.5)               | —                     | —                              |
| line quantity     | 94.4% (87.1 to 98.9)               | 94.9% (87.0 to 99.7)               | 90.4% (80.6 to 97.5)  | —                              |
| line unitPrice    | 97.7% (95.3 to 99.4)               | 98.2% (95.9 to 99.7)               | 15 of 19, too few     | —                              |
| line taxRate      | 99.6% (98.9 to 100.0)              | 99.6% (98.9 to 100.0)              | —                     | —                              |
| line amount       | 94.7% (90.3 to 97.7)               | 96.7% (93.7 to 98.8)               | 80.6% (63.2 to 94.8)  | —                              |

| Calibration, by field, B | All                               | Our papers                         | CORD                  | FATURA                                      |
| ------------------------ | --------------------------------- | ---------------------------------- | --------------------- | ------------------------------------------- |
| supplierName             | 83.2% (64.3 to 98.1)              | 77.0% (49.6 to 96.3, approximate)  | —                     | 100.0% (67.6 to 100.0, Wilson, approximate) |
| supplierTaxId            | 93.9% (89.9 to 97.3, approximate) | 95.2% (92.8 to 98.0, approximate)  | —                     | 5 of 7, too few                             |
| supplierAddress          | 63.9% (33.9 to 84.0)              | 65.9% (28.4 to 90.9, approximate)  | —                     | 58.1% (30.9 to 84.4, approximate)           |
| buyerName                | 82.0% (62.2 to 99.3)              | 77.2% (52.5 to 100.0, approximate) | —                     | 97.4% (92.1 to 100.0)                       |
| buyerTaxId               | 88.6% (85.1 to 91.7, approximate) | 88.6% (85.1 to 91.7, approximate)  | —                     | —                                           |
| buyerAddress             | 70.2% (39.4 to 96.6, approximate) | 70.2% (41.3 to 96.4, approximate)  | —                     | —                                           |
| series                   | 92.5% (82.5 to 100.0)             | 92.5% (85.0 to 100.0)              | —                     | —                                           |
| number                   | 87.9% (83.0 to 92.3)              | 84.1% (77.5 to 89.9)               | —                     | 100.0% (92.0 to 100.0, Wilson)              |
| issueDate                | 99.4% (97.8 to 100.0)             | 99.2% (97.7 to 100.0)              | —                     | 100.0% (92.9 to 100.0, Wilson)              |
| dueDate                  | 95.1% (91.1 to 98.4)              | 92.4% (86.1 to 97.5)               | —                     | 100.0% (92.0 to 100.0, Wilson)              |
| poNumber                 | 85.1% (76.1 to 92.5)              | 93.4% (86.9 to 98.4)               | —                     | 0 of 6, too few                             |
| periodStart              | 17 of 17, too few                 | 17 of 17, too few                  | —                     | —                                           |
| periodEnd                | 16 of 17, too few                 | 16 of 17, too few                  | —                     | —                                           |
| currency                 | 99.3% (97.8 to 100.0)             | 99.3% (97.8 to 100.0)              | —                     | —                                           |
| subtotal                 | 94.4% (91.1 to 97.2)              | 95.2% (91.3 to 98.4)               | 91.0% (83.6 to 97.0)  | 100.0% (83.9 to 100.0, Wilson)              |
| discount                 | 90.0% (80.0 to 97.5)              | 93.1% (82.8 to 100.0)              | 4 of 5, too few       | 5 of 6, too few                             |
| taxRate                  | 99.1% (97.4 to 100.0)             | 99.1% (97.4 to 100.0)              | —                     | —                                           |
| tax                      | 90.4% (86.4 to 94.4)              | 92.8% (88.4 to 97.1)               | 80.9% (68.1 to 91.5)  | 13 of 13, too few                           |
| serviceCharge            | 6 of 13, too few                  | —                                  | 6 of 13, too few      | —                                           |
| total                    | 93.9% (91.0 to 96.4)              | 96.5% (93.0 to 99.3)               | 90.8% (84.7 to 95.9)  | 92.1% (84.2 to 100.0)                       |
| amountDue                | 98.8% (96.3 to 100.0)             | 98.8% (96.3 to 100.0)              | —                     | —                                           |
| bankAccount              | 61 of 78, too few                 | 61 of 78, too few                  | —                     | —                                           |
| line description         | 93.3% (89.9 to 96.1)              | 93.3% (89.9 to 96.0)               | —                     | —                                           |
| line quantity            | 93.1% (87.0 to 97.3)              | 92.9% (86.0 to 98.0)               | 94.3% (91.1 to 97.3)  | —                                           |
| line unitPrice           | 97.6% (95.1 to 99.4)              | 97.6% (95.2 to 99.3)               | 98.0% (93.3 to 100.0) | —                                           |
| line discount            | 0 of 3, too few                   | —                                  | 0 of 3, too few       | —                                           |
| line taxRate             | 99.7% (99.1 to 100.0)             | 99.7% (99.1 to 100.0)              | —                     | —                                           |
| line amount              | 96.5% (94.0 to 98.3)              | 97.2% (94.6 to 99.1)               | 92.7% (86.6 to 96.9)  | —                                           |

### What it cost

| Runner time, in minutes                             | Calibration, 318 pages | Test, 161 pages |
| --------------------------------------------------- | ---------------------- | --------------- |
| install both environments                           | 2.0                    | 2.1             |
| check the model, fetch papers and labels            | 2.5                    | 2.5             |
| lay out the pictures (our papers are damaged again) | 1.6                    | 1.0             |
| **read the pictures**                               | **721.9**              | **399.3**       |
| answers into fields, truths, judging, packing       | 1.8                    | 1.2             |
| all steps                                           | 729.8                  | 406.1           |
| all jobs, as GitHub counts them                     | 739.8                  | 415.8           |

The pass over both splits took 19.3 runner-hours of the 40 the plan allows, and no money. A page of ours takes 190 seconds on average, half of it to look at the picture and half to write some 840 tokens; a receipt 87, a FATURA page 66; the longest took 12.7 minutes, an answer that ran to its limit. The reading takes about ninety times as long as A's. The development runs before and beside it took 34.0 runner-hours more, so the whole entry took 53.3. The model files and FATURA's archive were fetched from their hosts once and came from the cache after that.

## A and B together, value by value

Counted and not merged; the merge follows below. By field in [together-test.md](../../evals/results/together-test.md) and [together-calibration.md](../../evals/results/together-calibration.md).

| Test: Values the paper prints | all papers           | our papers           | our held-out layout  | our Vietnamese papers | CORD, possibly seen in training | FATURA               |
| ----------------------------- | -------------------- | -------------------- | -------------------- | --------------------- | ------------------------------- | -------------------- |
| both right                    | 4015                 | 3697                 | 334                  | 600                   | 174                             | 144                  |
| A alone right                 | 193                  | 156                  | 5                    | 25                    | 22                              | 15                   |
| B alone right                 | 306                  | 229                  | 49                   | 105                   | 70                              | 7                    |
| both wrong, the same value    | 5                    | 2                    | 0                    | 0                     | 3                               | 0                    |
| both wrong, two values        | 97                   | 94                   | 42                   | 82                    | 3                               | 0                    |
| one wrong, the other silent   | 27                   | 9                    | 0                    | 4                     | 12                              | 6                    |
| both silent                   | 23                   | 6                    | 0                    | 1                     | 16                              | 1                    |
| A right                       | 90.2% (87.4 to 92.6) | 91.9% (89.4 to 94.3) | 78.8% (74.5 to 84.6) | 76.5% (73.0 to 79.8)  | 65.3% (54.3 to 75.3)            | 91.9% (87.6 to 95.7) |
| B right                       | 92.6% (90.0 to 94.8) | 93.6% (90.6 to 95.9) | 89.1% (85.7 to 92.9) | 86.3% (82.0 to 89.4)  | 81.3% (70.7 to 90.8)            | 87.3% (81.7 to 91.8) |
| a perfect choice              | 96.7% (95.3 to 97.8) | 97.4% (96.1 to 98.4) | 90.2% (86.7 to 94.0) | 89.4% (86.8 to 91.6)  | 88.7% (77.2 to 96.8)            | 96.0% (92.7 to 98.4) |

| Test: Places the paper leaves empty | all papers | our papers | our held-out layout | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| ----------------------------------- | ---------- | ---------- | ------------------- | --------------------- | ------------------------------- | ------ |
| both leave it empty                 | 2041       | 1718       | 151                 | 327                   | 202                             | 121    |
| A alone fills it                    | 2          | 0          | 0                   | 0                     | 0                               | 2      |
| B alone fills it                    | 520        | 325        | 17                  | 59                    | 156                             | 39     |
| both fill it, the same value        | 9          | 0          | 0                   | 0                     | 2                               | 7      |
| both fill it, two values            | 9          | 1          | 0                   | 1                     | 3                               | 5      |

| Calibration: Values the paper prints | all papers           | our papers           | our Vietnamese papers | CORD, possibly seen in training | FATURA                |
| ------------------------------------ | -------------------- | -------------------- | --------------------- | ------------------------------- | --------------------- |
| both right                           | 7214                 | 6420                 | 963                   | 489                             | 305                   |
| A alone right                        | 356                  | 278                  | 50                    | 49                              | 29                    |
| B alone right                        | 526                  | 343                  | 147                   | 160                             | 23                    |
| both wrong, the same value           | 2                    | 2                    | 1                     | 0                               | 0                     |
| both wrong, two values               | 163                  | 159                  | 148                   | 2                               | 2                     |
| one wrong, the other silent          | 23                   | 16                   | 13                    | 7                               | 0                     |
| both silent                          | 12                   | 6                    | 0                     | 6                               | 0                     |
| A right                              | 91.2% (89.3 to 92.8) | 92.7% (90.8 to 94.3) | 76.6% (74.2 to 78.9)  | 75.5% (69.8 to 80.3)            | 93.0% (91.4 to 94.8)  |
| B right                              | 93.3% (91.3 to 94.9) | 93.6% (91.4 to 95.4) | 84.0% (80.9 to 86.7)  | 91.0% (87.9 to 93.7)            | 91.4% (88.5 to 93.8)  |
| a perfect choice                     | 97.6% (96.8 to 98.3) | 97.5% (96.6 to 98.2) | 87.7% (85.6 to 89.7)  | 97.9% (96.6 to 99.0)            | 99.4% (98.6 to 100.0) |

| Calibration: Places the paper leaves empty | all papers | our papers | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| ------------------------------------------ | ---------- | ---------- | --------------------- | ------------------------------- | ------ |
| both leave it empty                        | 3692       | 3099       | 710                   | 382                             | 211    |
| A alone fills it                           | 4          | 0          | 0                     | 0                               | 4      |
| B alone fills it                           | 1036       | 532        | 108                   | 384                             | 120    |
| both fill it, the same value               | 7          | 0          | 0                     | 1                               | 6      |
| both fill it, two values                   | 2          | 1          | 0                     | 1                               | 0      |

**Where the two give the same value it is right:** 4,015 of 4,029 times on test (ours 3,697 of 3,699, CORD 174 of 179, FATURA 144 of 151) and 7,214 of 7,223 on calibration (6,420 of 6,422, 489 of 490, 305 of 311), counted in the places of the key only. Of the 23 exceptions 13 are values FATURA's key calls absent. They never agree on a wrong total that the key can judge. A perfect choice between them would have 96.7% on test, six and a half points above A and four above B; what the rule of entry 15 makes of that stands below.

## A and B merged

A's value, and B's where A gives none; accepted when both give the same ([merge.md](../merge.md)). The rule was chosen on calibration, frozen, and scored once on test on 31 December 2026 ([test-looks.md](test-looks.md)). All tables stand in [confidence-test.md](../../evals/results/confidence-test.md) and [confidence-calibration.md](../../evals/results/confidence-calibration.md), the comparisons in `evals/results/a-and-b-merged-*-against-*.md`.

| Test                                           | Values right: merge  | A                    | B                    | A perfect choice     | Papers wholly right: merge | A                    | B                   |
| ---------------------------------------------- | -------------------- | -------------------- | -------------------- | -------------------- | -------------------------- | -------------------- | ------------------- |
| all papers                                     | 92.9% (90.6 to 94.8) | 90.2% (87.4 to 92.6) | 92.6% (90.0 to 94.8) | 96.7% (95.3 to 97.8) | 7.3% (3.3 to 11.3)         | 23.3% (16.7 to 30.0) | 10.0% (5.3 to 15.3) |
| our papers                                     | 93.3% (91.0 to 95.4) | 91.9% (89.4 to 94.3) | 93.6% (90.6 to 95.9) | 97.4% (96.1 to 98.4) | 4.8% (1.2 to 9.6)          | 13.3% (6.0 to 20.5)  | 10.8% (4.8 to 18.1) |
| CORD, real receipts, possibly seen in training | 86.3% (76.6 to 94.0) | 65.3% (54.3 to 75.3) | 81.3% (70.7 to 90.8) | 88.7% (77.2 to 96.8) | 14.3% (4.8 to 26.2)        | 33.3% (19.1 to 47.6) | 9.5% (2.4 to 19.1)  |
| FATURA, made-up invoices on copied layouts     | 94.8% (91.3 to 97.7) | 91.9% (87.6 to 95.7) | 87.3% (81.7 to 91.8) | 96.0% (92.7 to 98.4) | 4.0% (0.0 to 12.0)         | 40.0% (20.0 to 60.0) | 8.0% (0.0 to 20.0)  |

| Test                                           | Accepted, of the values printed | Faults among the accepted                                                 | Silent error, made-up values in it | Fields given where the paper has none: merge | A   | B   | Lines made up: merge | A   | B   | Totals right, wrong and left out: merge |
| ---------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------- | --- | --- | -------------------- | --- | --- | --------------------------------------- |
| all papers                                     | 86.2% (82.8 to 88.9)            | 27 of 4,043: 0.7% (0.3 to 1.2)                                            | 0.6% (0.3 to 1.1)                  | 540 of 2581                                  | 20  | 538 | 62                   | 35  | 31  | 127, 8 and 0                            |
| our papers                                     | 88.2% (84.9 to 91.2)            | 2 of 3,700: 0.1% (0.0 to 0.2)                                             | 0.0% (0.0 to 0.2)                  | 326 of 2044                                  | 1   | 326 | 4                    | 1   | 1   | 78, 2 and 0                             |
| CORD, real receipts, possibly seen in training | 59.0% (48.5 to 68.6)            | 18 of 192: 9.4% (3.4 to 16.8), at least 13 of the 18 printed as additions | 6.0% (1.6 to 11.8)                 | 161 of 363                                   | 5   | 161 | 58                   | 34  | 30  | 33, 6 and 0                             |
| FATURA, made-up invoices on copied layouts     | 83.2% (77.4 to 88.7)            | 7 of 151: 4.6% (1.8 to 8.3)                                               | 4.0% (1.6 to 7.1)                  | 53 of 174                                    | 14  | 51  | —                    | —   | —   | 16, 0 and 0                             |

| Calibration                                    | Values right: merge  | A                    | B                    | A perfect choice      | Papers wholly right: merge | A                    | B                  |
| ---------------------------------------------- | -------------------- | -------------------- | -------------------- | --------------------- | -------------------------- | -------------------- | ------------------ |
| all papers                                     | 94.3% (92.9 to 95.4) | 91.2% (89.3 to 92.8) | 93.3% (91.3 to 94.9) | 97.6% (96.8 to 98.3)  | 4.7% (2.3 to 7.0)          | 29.7% (24.7 to 34.7) | 5.0% (2.7 to 7.7)  |
| our papers                                     | 94.3% (92.8 to 95.5) | 92.7% (90.8 to 94.3) | 93.6% (91.4 to 95.4) | 97.5% (96.6 to 98.2)  | 2.7% (0.7 to 5.3)          | 21.3% (14.7 to 28.0) | 6.0% (2.7 to 10.0) |
| CORD, real receipts, possibly seen in training | 95.1% (92.9 to 97.1) | 75.5% (69.8 to 80.3) | 91.0% (87.9 to 93.7) | 97.9% (96.6 to 99.0)  | 10.0% (5.0 to 16.0)        | 36.0% (27.0 to 46.0) | 6.0% (2.0 to 11.0) |
| FATURA, made-up invoices on copied layouts     | 93.3% (91.6 to 95.1) | 93.0% (91.4 to 94.8) | 91.4% (88.5 to 93.8) | 99.4% (98.6 to 100.0) | 0.0% (0.0 to 7.1)          | 42.0% (28.0 to 54.0) | 0.0% (0.0 to 7.1)  |

| Calibration                                    | Accepted, of the values printed | Faults among the accepted                                                | Silent error, made-up values in it | Fields given where the paper has none: merge | A   | B    | Lines made up: merge | A   | B   | Totals right, wrong and left out: merge |
| ---------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------ | ---------------------------------- | -------------------------------------------- | --- | ---- | -------------------- | --- | --- | --------------------------------------- |
| all papers                                     | 87.0% (84.2 to 89.0)            | 25 of 7,236: 0.3% (0.2 to 0.5)                                           | 0.3% (0.2 to 0.5)                  | 1049 of 4741                                 | 13  | 1045 | 116                  | 64  | 59  | 267, 11 and 1                           |
| our papers                                     | 88.9% (86.1 to 91.1)            | 4 of 6,422: 0.1% (0.0 to 0.1)                                            | 0.1% (0.0 to 0.1)                  | 533 of 3632                                  | 1   | 533  | 12                   | 10  | 2   | 138, 5 and 0                            |
| CORD, real receipts, possibly seen in training | 68.6% (63.4 to 74.0)            | 15 of 503: 3.0% (1.2 to 5.2), at least 10 of the 15 printed as additions | 2.1% (0.8 to 4.0)                  | 386 of 768                                   | 2   | 386  | 104                  | 54  | 57  | 91, 6 and 1                             |
| FATURA, made-up invoices on copied layouts     | 85.0% (82.0 to 88.0)            | 6 of 311: 1.9% (0.7 to 3.5)                                              | 1.7% (0.6 to 3.0)                  | 130 of 341                                   | 10  | 126  | —                    | —   | —   | 38, 0 and 0                             |

- **CORD and FATURA miss the 2%.** On CORD 18 of 192 accepted values count as faults, 9.4%, and at least 13 of these are printed on the receipt as additions, for which our key has no place; FATURA has 4.6%. Over all papers the gates hold: a silent error of 0.6%, 86.2% accepted, two papers accepted and neither faulty, and on our papers no drop against A or B on the figures of threshold 4. That is our own papers' doing, nine tenths of the values.
- **Test confirms and is no blind trial.** All 27 faults could be counted before the rule: 14 of the 4,029 values both give alike in the places of the key, and 13 in lines of receipts the key does not have ([extractor-b.md](../extractor-b.md)). New is what the 13 are: the count or the price of a sub-item, printed on the receipt, read right and left out of our key. Entry 26b tells as many by a rule (below). The other nine values that count as made up are printed too, but in a wrong place or currency.
- **Against A** the merge has 2.8 points more of the values on test (1.8 to 4.2) and 16.0 points fewer papers wholly right (10.0 to 22.7). **Against B** no difference is shown in either: +0.3 (−1.9 to +2.5) and −2.7 (−7.3 to +1.3).
- **It gives more lines that the key does not have** than either reader, since a line only one of them gives stays in.

### One reader alone

What A or B could let pass by its own scores, counted on calibration alone, by a rule written before ([merge.md](../merge.md#one-reader-alone), [alone-calibration.md](../../evals/results/alone-calibration.md)). With one threshold for all papers, drawn on other papers than it reads, A lets 45.8% of the printed values pass (42.8 to 48.5), and 141 of these 3,941 are at fault, 3.6% (2.6 to 4.7). Both let 87.0% pass with 0.3% at fault. B lets nothing pass: no threshold keeps its faults at 2%.

## A receipt's additions

CORD labels what is printed under an item as a sub-item, for which our key has no place, so a reader that gives one rightly is told that it made it up. Entry 26b sets a rule beside the scorer that tells such lines from the labels, by their price and their place ([metrics.md](../metrics.md#a-receipts-additions)). **It was written after both splits had been seen, so it corrects our key and is no gain of a reader,** and the scorer's own figure leads here. It tells the least there are: an addition without a price in the label can never be told. Test was counted once, on 1 January 2027 ([test-looks.md](test-looks.md)), and a second program that reads the labels itself gives the same. All of it, with the corrected shares beside the scorer's, stands in [additions.md](../../evals/results/additions.md).

| CORD, test: 42 receipts, 8 of them with 14 additions | Accepted values that count as faults           | Lines made up, of those given                 | Papers wholly right                         |
| ---------------------------------------------------- | ---------------------------------------------- | --------------------------------------------- | ------------------------------------------- |
| A and B merged                                       | 18 of 192, at least 13 of the 18 are additions | 58 of 149, at least 8 of the 58 are additions | 6, and no more with the additions told      |
| extractor A                                          | accepts nothing                                | 34 of 111, at least 7 of the 34 are additions | 14, and at least 16 with the additions told |
| extractor B                                          | accepts nothing                                | 30 of 118, at least 8 of the 30 are additions | 4, and no more with the additions told      |
| the same rules on perfect words                      | accepts nothing                                | 23 of 114, at least 7 of the 23 are additions | 23, and at least 27 with the additions told |

| CORD, calibration: 100 receipts, 18 of them with 50 additions | Accepted values that count as faults           | Lines made up, of those given                    | Papers wholly right                         |
| ------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------ | ------------------------------------------- |
| A and B merged                                                | 15 of 503, at least 10 of the 15 are additions | 104 of 325, at least 13 of the 104 are additions | 10, and no more with the additions told     |
| extractor A                                                   | accepts nothing                                | 54 of 249, at least 7 of the 54 are additions    | 36, and at least 39 with the additions told |
| extractor B                                                   | accepts nothing                                | 57 of 275, at least 12 of the 57 are additions   | 6, and no more with the additions told      |
| the same rules on perfect words                               | accepts nothing                                | 63 of 266, at least 11 of the 63 are additions   | 60, and at least 65 with the additions told |

- **The 13 on test and the 10 on calibration** are as many as entry 15 had found by hand, and they stand on the same receipts.
- **What is left on test.** The merge's other five accepted faults are three wrong values and two given where the paper has none, and none of the five is on a line that the key lacks. Of its 50 lines that stay made up 3 may be additions without a price.
- **B has 12 on calibration where entry 15 had counted 13** by the price alone: one addition hangs under an item that B misread, and the rule asks for the place.

## Against the shop's records

The engine of entry 16 on the invoices we drew ourselves, with records we dealt ourselves; no receipt and no FATURA paper has any. Test is the 71 papers outside the sealed ones, decided once on 31 December 2026 with everything frozen beforehand ([test-looks.md](test-looks.md)); calibration is 129 papers in four rounds of records. [reconcile.md](../reconcile.md) says what the figures mean, what was expected and what they cannot show; all tables are in [reconcile-test.md](../../evals/results/reconcile-test.md) and [reconcile-calibration.md](../../evals/results/reconcile-calibration.md), made again in CI. `node tools/reconcile.ts judge calibration` makes the second; `judge test` refuses to run again.

| At once, on the merged reading                                               | Test                                             | Calibration                                      | Test, English                                   | Test, Vietnamese                               |
| ---------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------ | ----------------------------------------------- | ---------------------------------------------- |
| papers                                                                       | 71                                               | 129 in four rounds, 516                          | 46                                              | 25                                             |
| a changed account, held by its own rule                                      | 10 of 10, 100% (72 to 100; one supplier alone)   | 82 of 83, 99% (96 to 100; by supplier 96 to 100) | 10 of 10, 100% (72 to 100; one supplier alone)  | no such case                                   |
| a second copy, held by its own rule                                          | 10 of 12, 83% (58 to 100; by supplier 60 to 100) | 60 of 81, 74% (63 to 85; by supplier 62 to 96)   | 5 of 5, 100% (57 to 100; one supplier alone)    | 5 of 7, 71% (29 to 100; by supplier 60 to 100) |
| such a case that ends in a match, or whose rule did not run and is not named | 0                                                | 0                                                | 0                                               | 0                                              |
| a match that is none                                                         | 0                                                | 0                                                | 0                                               | 0                                              |
| false holds, of the papers that need none                                    | 13 of 47, 28% (15 to 40; by supplier 12 to 31)   | 48 of 219, 22% (15 to 30; by supplier 12 to 31)  | 11 of 36, 31% (17 to 44; by supplier 29 to 33)  | 2 of 11, 18% (0 to 45; by supplier 0 to 25)    |
| no rule waits for a value                                                    | 23 of 71, 32% (23 to 44; by supplier 0 to 59)    | 163 of 516, 32% (24 to 40; by supplier 7 to 52)  | 23 of 46, 50% (35 to 65; by supplier 0 to 90)   | 0 of 25, 0% (0 to 13; by supplier 0 to 49)     |
| papers that match and are found to match                                     | 4 of 12                                          | 45 of 122                                        | 4 of 10                                         | 0 of 2                                         |
| right decision                                                               | 45 of 71, 63% (51 to 73; by supplier 41 to 82)   | 334 of 516, 65% (59 to 70; by supplier 48 to 79) | 32 of 46, 70% (57 to 83; by supplier 47 to 100) | 13 of 25, 52% (32 to 72; by supplier 10 to 80) |

On test each supplier plays one part, so a figure for a case there is a figure for a supplier. The target for false holds is 30% and the floor for papers decided without a question 24%, both set on calibration.

| Given                         | Right decision, test                           | The same, calibration                            | False holds, test | Cases held by their own rule | Cases that end in a match | True matches found | Decided without a question |
| ----------------------------- | ---------------------------------------------- | ------------------------------------------------ | ----------------- | ---------------------------- | ------------------------- | ------------------ | -------------------------- |
| the merge                     | 45 of 71, 63% (51 to 73; by supplier 41 to 82) | 334 of 516, 65% (59 to 70; by supplier 48 to 79) | 13 of 47          | 20 of 22                     | 0                         | 4 of 12            | 23                         |
| A alone                       | 46 of 71, 65% (55 to 75; by supplier 28 to 91) | 429 of 516, 83% (80 to 86; by supplier 74 to 92) | 25 of 47          | 15 of 22                     | 0                         | 8 of 12            | 68                         |
| B alone                       | 60 of 71, 85% (76 to 92; by supplier 74 to 94) | 408 of 516, 79% (75 to 84; by supplier 66 to 87) | 7 of 47           | 19 of 22                     | 1                         | 10 of 12           | 61                         |
| hold everything               | 24 of 71, 34% (24 to 45; by supplier 6 to 78)  | 297 of 516, 58% (55 to 60; by supplier 53 to 66) | 47 of 47          | 0 of 22                      | 0                         | 0 of 12            | 71                         |
| hold nothing                  | 12 of 71, 17% (8 to 27; by supplier 3 to 29)   | 122 of 516, 24% (20 to 27; by supplier 17 to 30) | 0 of 47           | 0 of 22                      | 22                        | 12 of 12           | 71                         |
| hold when any question stands | 22 of 71, 31% (21 to 42; by supplier 6 to 67)  | 294 of 516, 57% (54 to 60; by supplier 52 to 66) | 47 of 47          | 0 of 22                      | 2                         | 0 of 12            | 71                         |

- **B alone decides more papers rightly than the merge on test,** 60 of 71 for 45, and lets one second copy through, which the merge does not. On calibration A alone decides the most, 429 of 516 for B's 408 and the merge's 334, with 76 and 60 false holds for the merge's 48.
- **Most of such a lead says little of the reader.** Taken at its word a reader holds a seller who is on no record whatever name it reads, also a misread one. On calibration 69 of B's 74 papers of lead and 70 of A's 95 are such sellers; on the 368 papers of sellers on record the merge has 256 right, A 281 and B 261. On test 8 of B's 15 are English papers, where every seller is on record, and 7 are Vietnamese; how many of those are sellers on no record is not known ([reconcile.md](../reconcile.md#beside-those-that-know-less)).
- **Every false hold is a bank account in question** between the two readers. On 8 of the 13 one reading is the account on record.
- **No test paper goes through without a person:** two of the 71 hold no question at all, and neither is a match.
- **Where nothing is asked nothing is wrong:** 23 of 23 papers on test and 163 of 163 on calibration.
