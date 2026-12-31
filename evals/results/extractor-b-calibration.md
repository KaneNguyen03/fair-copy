# extractor B, calibration

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 83.2% (64.3% to 98.1%) | 30 | 1 | 154 | 15 |
| supplierTaxId | 132 | 93.9% (89.9% to 97.3%, approximate) | 8 | 0 | 114 | 18 |
| supplierAddress | 166 | 63.9% (33.9% to 84.0%) | 60 | 0 | 103 | 27 |
| buyerName | 161 | 82.0% (62.2% to 99.3%) | 29 | 0 | 132 | 13 |
| buyerTaxId | 79 | 88.6% (85.1% to 91.7%, approximate) | 8 | 1 | 68 | 6 |
| buyerAddress | 114 | 70.2% (39.4% to 96.6%, approximate) | 33 | 1 | 76 | 22 |
| series | 40 | 92.5% (82.5% to 100.0%) | 3 | 0 | 37 | 6 |
| number | 182 | 87.9% (83.0% to 92.3%) | 22 | 0 | 158 | 5 |
| issueDate | 181 | 99.4% (97.8% to 100.0%) | 0 | 1 | 142 | 19 |
| dueDate | 123 | 95.1% (91.1% to 98.4%) | 1 | 5 | 117 | 4 |
| poNumber | 67 | 85.1% (76.1% to 92.5%) | 3 | 7 | 57 | 6 |
| periodStart | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| periodEnd | 17 | 16 of 17, too few to print | 1 | 0 | 16 | 1 |
| currency | 134 | 99.3% (97.8% to 100.0%) | 0 | 1 | 132 | 2 |
| subtotal | 213 | 94.4% (91.1% to 97.2%) | 8 | 4 | 40 | 10 |
| discount | 40 | 90.0% (80.0% to 97.5%) | 3 | 1 | 0 | 0 |
| taxRate | 117 | 99.1% (97.4% to 100.0%) | 0 | 1 | 116 | 2 |
| tax | 198 | 90.4% (86.4% to 94.4%) | 16 | 3 | 51 | 12 |
| serviceCharge | 13 | 6 of 13, too few to print | 7 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 93.9% (91.0% to 96.4%) | 12 | 5 | 42 | 7 |
| amountDue | 80 | 98.8% (96.3% to 100.0%) | 0 | 1 | 1 | 3 |
| bankAccount | 78 | 61 of 78, too few to print | 6 | 11 | 56 | 5 |
| lineItems.description | 1163 | 93.3% (89.9% to 96.1%) | 71 | 7 | 1084 | 161 |
| lineItems.quantity | 1456 | 93.1% (87.0% to 97.3%) | 34 | 66 | 1152 | 8 |
| lineItems.unitPrice | 1243 | 97.6% (95.1% to 99.4%) | 15 | 15 | 632 | 61 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.taxRate | 339 | 99.7% (99.1% to 100.0%) | 1 | 0 | 338 | 42 |
| lineItems.amount | 1476 | 96.5% (94.0% to 98.3%) | 31 | 20 | 664 | 68 |
| all values | 8296 | 93.3% (91.3% to 94.9%) | | | 5499 | 524 |

- Invented: 1045 of 4741 fields the paper does not print.
- Whole documents right: 5.0% (2.7% to 7.7%).
- Documents accepted: 0 of 300; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 77 of 8296. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1348 right of 1542 on the paper and 1584 given (precision 0.851, recall 0.8742, F1 0.8624); 59 invented; cells 95.4% (93.0% to 97.2%).
- Calibration: 0 values with a confidence, 8142 without; ECE none over 0 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 81.0% (61.1% to 95.1%, approximate) | 7 | 1 | 34 | 8 |
| supplierTaxId | 32 | 90.6% (83.3% to 97.1%, approximate) | 3 | 0 | 26 | 16 |
| supplierAddress | 34 | 67.6% (30.0% to 91.7%, approximate) | 11 | 0 | 23 | 16 |
| buyerName | 36 | 77.8% (42.9% to 100.0%, approximate) | 8 | 0 | 28 | 9 |
| buyerTaxId | 21 | 76.2% (64.7% to 87.5%, approximate) | 4 | 1 | 15 | 5 |
| buyerAddress | 32 | 68.8% (33.3% to 94.6%, approximate) | 9 | 1 | 22 | 13 |
| series | 10 | 9 of 10, too few to print | 1 | 0 | 9 | 5 |
| number | 43 | 86.0% (74.4% to 95.3%) | 6 | 0 | 37 | 5 |
| issueDate | 39 | 97.4% (92.3% to 100.0%) | 0 | 1 | 28 | 11 |
| dueDate | 24 | 79.2% (62.5% to 95.8%) | 0 | 5 | 19 | 4 |
| poNumber | 19 | 16 of 19, too few to print | 2 | 1 | 16 | 6 |
| periodStart | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 1 |
| periodEnd | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 1 |
| currency | 43 | 97.7% (93.0% to 100.0%) | 0 | 1 | 42 | 2 |
| subtotal | 37 | 91.9% (81.1% to 100.0%) | 2 | 1 | 11 | 8 |
| discount | 8 | 7 of 8, too few to print | 1 | 0 | 0 | 0 |
| taxRate | 36 | 97.2% (91.7% to 100.0%) | 0 | 1 | 35 | 2 |
| tax | 41 | 90.2% (80.5% to 97.6%) | 3 | 1 | 11 | 9 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 43 | 95.3% (88.4% to 100.0%) | 1 | 1 | 12 | 7 |
| amountDue | 25 | 96.0% (88.0% to 100.0%) | 0 | 1 | 1 | 3 |
| bankAccount | 23 | 18 of 23, too few to print | 2 | 3 | 17 | 5 |
| lineItems.description | 320 | 90.0% (81.1% to 96.4%) | 26 | 6 | 288 | 109 |
| lineItems.quantity | 398 | 92.2% (83.5% to 98.4%) | 18 | 13 | 367 | 8 |
| lineItems.unitPrice | 354 | 94.6% (85.7% to 99.3%) | 6 | 13 | 160 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 100.0% (96.3% to 100.0%, Wilson) | 0 | 0 | 99 | 42 |
| lineItems.amount | 374 | 93.9% (84.6% to 99.2%) | 10 | 13 | 161 | 55 |
| all values | 2143 | 91.4% (85.0% to 96.1%) | | | 1471 | 402 |

- Invented: 202 of 1174 fields the paper does not print.
- Whole documents right: 8.0% (2.0% to 16.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 4 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 373 right of 426 on the paper and 415 given (precision 0.8988, recall 0.8756, F1 0.887); 2 invented; cells 93.2% (85.9% to 98.5%).
- Calibration: 0 values with a confidence, 2079 without; ECE none over 0 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 78.7% (50.0% to 100.0%, approximate) | 10 | 0 | 37 | 3 |
| supplierTaxId | 47 | 97.9% (93.5% to 100.0%, approximate) | 1 | 0 | 43 | 0 |
| supplierAddress | 48 | 64.6% (21.2% to 95.3%, approximate) | 17 | 0 | 30 | 2 |
| buyerName | 44 | 70.5% (37.7% to 97.9%, approximate) | 13 | 0 | 31 | 1 |
| buyerTaxId | 28 | 89.3% (71.4% to 100.0%, approximate) | 3 | 0 | 24 | 0 |
| buyerAddress | 43 | 69.8% (36.0% to 100.0%, approximate) | 13 | 0 | 29 | 2 |
| series | 15 | 14 of 15, too few to print | 1 | 0 | 14 | 0 |
| number | 47 | 78.7% (68.1% to 89.4%) | 10 | 0 | 37 | 0 |
| issueDate | 48 | 100.0% (92.6% to 100.0%, Wilson) | 0 | 0 | 32 | 2 |
| dueDate | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| poNumber | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 20 | 0 |
| periodStart | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| periodEnd | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| currency | 45 | 100.0% (92.1% to 100.0%, Wilson) | 0 | 0 | 45 | 0 |
| subtotal | 45 | 93.3% (86.7% to 100.0%) | 2 | 1 | 13 | 0 |
| discount | 14 | 14 of 14, too few to print | 0 | 0 | 0 | 0 |
| taxRate | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 39 | 0 |
| tax | 50 | 92.0% (84.0% to 98.0%) | 4 | 0 | 13 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 96.0% (90.0% to 100.0%) | 2 | 0 | 14 | 0 |
| amountDue | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| bankAccount | 27 | 20 of 27, too few to print | 2 | 5 | 18 | 0 |
| lineItems.description | 430 | 94.0% (88.8% to 97.4%) | 26 | 0 | 403 | 10 |
| lineItems.quantity | 414 | 99.3% (98.2% to 100.0%) | 2 | 1 | 408 | 0 |
| lineItems.unitPrice | 414 | 99.8% (99.2% to 100.0%) | 1 | 0 | 286 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 0 |
| lineItems.amount | 440 | 99.8% (99.2% to 100.0%) | 1 | 0 | 302 | 0 |
| all values | 2544 | 95.5% (92.9% to 97.3%) | | | 2000 | 20 |

- Invented: 159 of 1221 fields the paper does not print.
- Whole documents right: 4.0% (0.0% to 10.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 3 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 411 right of 440 on the paper and 440 given (precision 0.9341, recall 0.9341, F1 0.9341); 0 invented; cells 98.3% (96.9% to 99.2%).
- Calibration: 0 values with a confidence, 2537 without; ECE none over 0 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 71.7% (31.3% to 96.4%, approximate) | 13 | 0 | 33 | 4 |
| supplierTaxId | 46 | 95.7% (90.6% to 100.0%, approximate) | 2 | 0 | 41 | 2 |
| supplierAddress | 41 | 65.9% (27.3% to 87.7%, approximate) | 14 | 0 | 25 | 9 |
| buyerName | 43 | 83.7% (66.0% to 100.0%, approximate) | 7 | 0 | 36 | 3 |
| buyerTaxId | 30 | 96.7% (91.9% to 100.0%, approximate) | 1 | 0 | 29 | 1 |
| buyerAddress | 39 | 71.8% (37.5% to 97.7%, approximate) | 11 | 0 | 25 | 7 |
| series | 15 | 14 of 15, too few to print | 1 | 0 | 14 | 1 |
| number | 48 | 87.5% (77.1% to 95.8%) | 6 | 0 | 42 | 0 |
| issueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 32 | 6 |
| dueDate | 28 | 96.4% (89.3% to 100.0%) | 1 | 0 | 27 | 0 |
| poNumber | 22 | 95.5% (86.4% to 100.0%) | 1 | 0 | 21 | 0 |
| periodStart | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| periodEnd | 6 | 5 of 6, too few to print | 1 | 0 | 5 | 0 |
| currency | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 45 | 0 |
| subtotal | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 16 | 2 |
| discount | 7 | 6 of 7, too few to print | 1 | 0 | 0 | 0 |
| taxRate | 42 | 100.0% (91.6% to 100.0%, Wilson) | 0 | 0 | 42 | 0 |
| tax | 47 | 95.7% (89.4% to 100.0%) | 2 | 0 | 14 | 3 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 98.0% (94.0% to 100.0%) | 1 | 0 | 16 | 0 |
| amountDue | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| bankAccount | 28 | 23 of 28, too few to print | 2 | 3 | 21 | 0 |
| lineItems.description | 413 | 95.2% (91.0% to 98.4%) | 19 | 1 | 393 | 42 |
| lineItems.quantity | 434 | 87.6% (71.6% to 99.4%) | 3 | 51 | 377 | 0 |
| lineItems.unitPrice | 425 | 97.9% (94.9% to 100.0%) | 8 | 1 | 186 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 116 of 117, too few to print | 1 | 0 | 116 | 0 |
| lineItems.amount | 442 | 97.5% (94.8% to 99.7%) | 10 | 1 | 201 | 13 |
| all values | 2537 | 93.6% (90.8% to 96.0%) | | | 1763 | 102 |

- Invented: 172 of 1237 fields the paper does not print.
- Whole documents right: 6.0% (0.0% to 14.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 57 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 373 right of 455 on the paper and 454 given (precision 0.8216, recall 0.8198, F1 0.8207); 0 invented; cells 94.8% (90.7% to 98.1%).
- Calibration: 0 values with a confidence, 2480 without; ECE none over 0 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 5 of 7, too few to print | 2 | 0 | 4 | 0 |
| supplierAddress | 43 | 58.1% (28.6% to 84.4%, approximate) | 18 | 0 | 25 | 0 |
| buyerName | 38 | 97.4% (92.1% to 100.0%) | 1 | 0 | 37 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 42 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| subtotal | 87 | 93.1% (87.4% to 97.7%) | 4 | 2 | 0 | 0 |
| discount | 11 | 9 of 11, too few to print | 1 | 1 | 0 | 0 |
| tax | 60 | 85.0% (75.0% to 93.3%) | 7 | 2 | 13 | 0 |
| serviceCharge | 13 | 6 of 13, too few to print | 7 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 91.2% (86.0% to 95.6%) | 8 | 4 | 0 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 94.3% (91.2% to 97.3%) | 11 | 1 | 0 | 0 |
| lineItems.unitPrice | 50 | 98.0% (93.0% to 100.0%) | 0 | 1 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 92.7% (86.5% to 97.2%) | 10 | 6 | 0 | 0 |
| all values | 1072 | 91.1% (88.8% to 93.3%) | | | 265 | 0 |

- Invented: 512 of 1109 fields the paper does not print.
- Whole documents right: 4.0% (1.3% to 7.3%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.4%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.4%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.4%, Wilson). Printed and left out without a word: 13 of 1072. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 191 right of 221 on the paper and 275 given (precision 0.6945, recall 0.8643, F1 0.7702); 57 invented; cells 93.4% (90.0% to 95.9%).
- Calibration: 0 values with a confidence, 1046 without; ECE none over 0 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 91.0% (83.6% to 97.0%) | 4 | 2 | 0 | 0 |
| discount | 5 | 4 of 5, too few to print | 1 | 0 | 0 | 0 |
| tax | 47 | 80.9% (68.1% to 91.5%) | 7 | 2 | 0 | 0 |
| serviceCharge | 13 | 6 of 13, too few to print | 7 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 90.8% (84.7% to 95.9%) | 6 | 3 | 0 | 0 |
| lineItems.quantity | 210 | 94.3% (91.1% to 97.3%) | 11 | 1 | 0 | 0 |
| lineItems.unitPrice | 50 | 98.0% (93.3% to 100.0%) | 0 | 1 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 92.7% (86.6% to 96.9%) | 10 | 6 | 0 | 0 |
| all values | 713 | 91.0% (87.9% to 93.7%) | | | 0 | 0 |

- Invented: 386 of 768 fields the paper does not print.
- Whole documents right: 6.0% (2.0% to 11.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 7 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 191 right of 221 on the paper and 275 given (precision 0.6945, recall 0.8643, F1 0.7702); 57 invented; cells 93.4% (89.9% to 95.9%).
- Calibration: 0 values with a confidence, 695 without; ECE none over 0 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 5 of 7, too few to print | 2 | 0 | 4 | 0 |
| supplierAddress | 43 | 58.1% (30.9% to 84.4%, approximate) | 18 | 0 | 25 | 0 |
| buyerName | 38 | 97.4% (92.1% to 100.0%) | 1 | 0 | 37 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 42 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| subtotal | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| discount | 6 | 5 of 6, too few to print | 0 | 1 | 0 | 0 |
| tax | 13 | 13 of 13, too few to print | 0 | 0 | 13 | 0 |
| total | 38 | 92.1% (84.2% to 100.0%) | 2 | 1 | 0 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 91.4% (88.5% to 93.8%) | | | 265 | 0 |

- Invented: 126 of 341 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.1%, Wilson). Printed and left out without a word: 6 of 359. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 351 without; ECE none over 0 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 77.0% (49.6% to 96.3%, approximate) | 30 | 1 | 104 | 15 |
| supplierTaxId | 125 | 95.2% (92.8% to 98.0%, approximate) | 6 | 0 | 110 | 18 |
| supplierAddress | 123 | 65.9% (28.4% to 90.9%, approximate) | 42 | 0 | 78 | 27 |
| buyerName | 123 | 77.2% (52.5% to 100.0%, approximate) | 28 | 0 | 95 | 13 |
| buyerTaxId | 79 | 88.6% (85.1% to 91.7%, approximate) | 8 | 1 | 68 | 6 |
| buyerAddress | 114 | 70.2% (41.3% to 96.4%, approximate) | 33 | 1 | 76 | 22 |
| series | 40 | 92.5% (85.0% to 100.0%) | 3 | 0 | 37 | 6 |
| number | 138 | 84.1% (77.5% to 89.9%) | 22 | 0 | 116 | 5 |
| issueDate | 131 | 99.2% (97.7% to 100.0%) | 0 | 1 | 92 | 19 |
| dueDate | 79 | 92.4% (86.1% to 97.5%) | 1 | 5 | 73 | 4 |
| poNumber | 61 | 93.4% (86.9% to 98.4%) | 3 | 1 | 57 | 6 |
| periodStart | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| periodEnd | 17 | 16 of 17, too few to print | 1 | 0 | 16 | 1 |
| currency | 134 | 99.3% (97.8% to 100.0%) | 0 | 1 | 132 | 2 |
| subtotal | 126 | 95.2% (91.3% to 98.4%) | 4 | 2 | 40 | 10 |
| discount | 29 | 93.1% (82.8% to 100.0%) | 2 | 0 | 0 | 0 |
| taxRate | 117 | 99.1% (97.4% to 100.0%) | 0 | 1 | 116 | 2 |
| tax | 138 | 92.8% (88.4% to 97.1%) | 9 | 1 | 38 | 12 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 143 | 96.5% (93.0% to 99.3%) | 4 | 1 | 42 | 7 |
| amountDue | 80 | 98.8% (96.3% to 100.0%) | 0 | 1 | 1 | 3 |
| bankAccount | 78 | 61 of 78, too few to print | 6 | 11 | 56 | 5 |
| lineItems.description | 1163 | 93.3% (89.9% to 96.0%) | 71 | 7 | 1084 | 161 |
| lineItems.quantity | 1246 | 92.9% (86.0% to 98.0%) | 23 | 65 | 1152 | 8 |
| lineItems.unitPrice | 1193 | 97.6% (95.2% to 99.3%) | 15 | 14 | 632 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 99.7% (99.1% to 100.0%) | 1 | 0 | 338 | 42 |
| lineItems.amount | 1256 | 97.2% (94.6% to 99.1%) | 21 | 14 | 664 | 68 |
| all values | 7224 | 93.6% (91.4% to 95.4%) | | | 5234 | 524 |

- Invented: 533 of 3632 fields the paper does not print.
- Whole documents right: 6.0% (2.7% to 10.0%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 64 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1157 right of 1321 on the paper and 1309 given (precision 0.8839, recall 0.8759, F1 0.8798); 2 invented; cells 95.6% (93.1% to 97.6%).
- Calibration: 0 values with a confidence, 7096 without; ECE none over 0 non-empty bins.
