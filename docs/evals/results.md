# Results by source

The figures of each reader that has read the papers, by source, with their 95% intervals. Every figure is made again from committed readings: `npm run score` for the results files, `node tools/losses.ts calibration test` for the losses. [metrics.md](../metrics.md) says when a value is right and how an interval is drawn; [extractor-a.md](../extractor-a.md) says how A reads and what its figures are worth.

No figure of one source speaks for another. Our own papers are drawn by us and damaged by us; CORD is real and **possibly seen in training** by the models, since it has been public since 2019; FATURA is made up, on layouts copied from real invoices.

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
