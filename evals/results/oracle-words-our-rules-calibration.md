# oracle words, our rules, calibration

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 85.4% (58.3% to 100.0%) | 27 | 0 | 158 | 15 |
| supplierTaxId | 132 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 132 | 18 |
| supplierAddress | 166 | 73.5% (45.5% to 95.8%) | 38 | 6 | 122 | 27 |
| buyerName | 161 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 161 | 13 |
| buyerTaxId | 79 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 79 | 6 |
| buyerAddress | 114 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 114 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 182 | 100.0% (97.9% to 100.0%, Wilson) | 0 | 0 | 182 | 5 |
| issueDate | 181 | 100.0% (97.9% to 100.0%, Wilson) | 0 | 0 | 172 | 19 |
| dueDate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 4 |
| poNumber | 67 | 100.0% (94.6% to 100.0%, Wilson) | 0 | 0 | 67 | 6 |
| periodStart | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| periodEnd | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| currency | 134 | 100.0% (97.2% to 100.0%, Wilson) | 0 | 0 | 134 | 2 |
| subtotal | 213 | 96.2% (93.4% to 98.6%) | 3 | 5 | 136 | 10 |
| discount | 40 | 95.0% (87.5% to 100.0%) | 1 | 1 | 35 | 0 |
| taxRate | 117 | 100.0% (96.8% to 100.0%, Wilson) | 0 | 0 | 117 | 2 |
| tax | 198 | 99.0% (97.5% to 100.0%) | 2 | 0 | 151 | 12 |
| serviceCharge | 13 | 11 of 13, too few to print | 1 | 1 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 98.6% (97.1% to 99.6%) | 3 | 1 | 166 | 7 |
| amountDue | 80 | 100.0% (95.4% to 100.0%, Wilson) | 0 | 0 | 80 | 3 |
| bankAccount | 78 | 78 of 78, too few to print | 0 | 0 | 78 | 5 |
| lineItems.description | 1163 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1163 | 161 |
| lineItems.quantity | 1456 | 97.5% (95.8% to 98.8%) | 0 | 36 | 1246 | 8 |
| lineItems.unitPrice | 1243 | 98.9% (98.0% to 99.5%) | 0 | 14 | 1193 | 61 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1476 | 98.7% (97.6% to 99.5%) | 0 | 19 | 1256 | 68 |
| all values | 8296 | 98.0% (97.3% to 98.5%) | | | 7472 | 524 |

- Invented: 15 of 4741 fields the paper does not print.
- Whole documents right: 69.0% (64.0% to 74.0%).
- Documents accepted: 0 of 300; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 89 of 8296. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1500 right of 1542 on the paper and 1587 given (precision 0.9452, recall 0.9728, F1 0.9588); 63 invented; cells 98.7% (98.0% to 99.3%).
- Calibration: 0 values with a confidence, 8204 without; ECE none over 0 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 81.0% (42.9% to 100.0%, approximate) | 8 | 0 | 34 | 8 |
| supplierTaxId | 32 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 32 | 16 |
| supplierAddress | 34 | 82.4% (48.6% to 100.0%, approximate) | 6 | 0 | 28 | 16 |
| buyerName | 36 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 36 | 9 |
| buyerTaxId | 21 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 21 | 5 |
| buyerAddress | 32 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 32 | 13 |
| series | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| number | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 5 |
| issueDate | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 37 | 11 |
| dueDate | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 4 |
| poNumber | 19 | 19 of 19, too few to print | 0 | 0 | 19 | 6 |
| periodStart | 5 | 4 of 5, too few to print | 0 | 1 | 4 | 1 |
| periodEnd | 5 | 4 of 5, too few to print | 0 | 1 | 4 | 1 |
| currency | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 2 |
| subtotal | 37 | 100.0% (90.6% to 100.0%, Wilson) | 0 | 0 | 37 | 8 |
| discount | 8 | 8 of 8, too few to print | 0 | 0 | 8 | 0 |
| taxRate | 36 | 100.0% (90.4% to 100.0%, Wilson) | 0 | 0 | 36 | 2 |
| tax | 41 | 100.0% (91.4% to 100.0%, Wilson) | 0 | 0 | 41 | 9 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 7 |
| amountDue | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 3 |
| bankAccount | 23 | 23 of 23, too few to print | 0 | 0 | 23 | 5 |
| lineItems.description | 320 | 100.0% (98.8% to 100.0%, Wilson) | 0 | 0 | 320 | 109 |
| lineItems.quantity | 398 | 100.0% (99.0% to 100.0%, Wilson) | 0 | 0 | 398 | 8 |
| lineItems.unitPrice | 354 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 354 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 100.0% (96.3% to 100.0%, Wilson) | 0 | 0 | 99 | 42 |
| lineItems.amount | 374 | 100.0% (99.0% to 100.0%, Wilson) | 0 | 0 | 374 | 55 |
| all values | 2143 | 99.3% (98.8% to 99.6%) | | | 2125 | 402 |

- Invented: 0 of 1174 fields the paper does not print.
- Whole documents right: 82.0% (72.0% to 90.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 2 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 426 right of 426 on the paper and 426 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.8% to 100.0%, Wilson).
- Calibration: 0 values with a confidence, 2141 without; ECE none over 0 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 89.4% (64.7% to 100.0%, approximate) | 5 | 0 | 42 | 3 |
| supplierTaxId | 47 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 47 | 0 |
| supplierAddress | 48 | 89.6% (63.0% to 100.0%, approximate) | 5 | 0 | 43 | 2 |
| buyerName | 44 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 44 | 1 |
| buyerTaxId | 28 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 28 | 0 |
| buyerAddress | 43 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 43 | 2 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| number | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 0 |
| issueDate | 48 | 100.0% (92.6% to 100.0%, Wilson) | 0 | 0 | 45 | 2 |
| dueDate | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| poNumber | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 20 | 0 |
| periodStart | 6 | 4 of 6, too few to print | 0 | 2 | 4 | 0 |
| periodEnd | 6 | 4 of 6, too few to print | 0 | 2 | 4 | 0 |
| currency | 45 | 100.0% (92.1% to 100.0%, Wilson) | 0 | 0 | 45 | 0 |
| subtotal | 45 | 100.0% (92.1% to 100.0%, Wilson) | 0 | 0 | 45 | 0 |
| discount | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| taxRate | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 39 | 0 |
| tax | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| amountDue | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| bankAccount | 27 | 27 of 27, too few to print | 0 | 0 | 27 | 0 |
| lineItems.description | 430 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 430 | 10 |
| lineItems.quantity | 414 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 414 | 0 |
| lineItems.unitPrice | 414 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 414 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 0 |
| lineItems.amount | 440 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 440 | 0 |
| all values | 2544 | 99.4% (99.0% to 99.8%) | | | 2527 | 20 |

- Invented: 0 of 1221 fields the paper does not print.
- Whole documents right: 86.0% (76.0% to 94.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 4 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 440 right of 440 on the paper and 440 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.8% to 100.0%, Wilson).
- Calibration: 0 values with a confidence, 2540 without; ECE none over 0 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 69.6% (28.8% to 100.0%, approximate) | 14 | 0 | 32 | 4 |
| supplierTaxId | 46 | 100.0% (61.0% to 100.0%, Wilson, approximate) | 0 | 0 | 46 | 2 |
| supplierAddress | 41 | 65.9% (25.3% to 100.0%, approximate) | 14 | 0 | 27 | 9 |
| buyerName | 43 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 43 | 3 |
| buyerTaxId | 30 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 30 | 1 |
| buyerAddress | 39 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 39 | 7 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| number | 48 | 100.0% (92.6% to 100.0%, Wilson) | 0 | 0 | 48 | 0 |
| issueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| dueDate | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| poNumber | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| periodStart | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| periodEnd | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| currency | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 46 | 0 |
| subtotal | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 2 |
| discount | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| taxRate | 42 | 100.0% (91.6% to 100.0%, Wilson) | 0 | 0 | 42 | 0 |
| tax | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| amountDue | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| bankAccount | 28 | 28 of 28, too few to print | 0 | 0 | 28 | 0 |
| lineItems.description | 413 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 413 | 42 |
| lineItems.quantity | 434 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 434 | 0 |
| lineItems.unitPrice | 425 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 425 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 117 of 117, too few to print | 0 | 0 | 117 | 0 |
| lineItems.amount | 442 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 442 | 13 |
| all values | 2537 | 98.9% (98.3% to 99.4%) | | | 2505 | 102 |

- Invented: 0 of 1237 fields the paper does not print.
- Whole documents right: 72.0% (60.0% to 86.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 0 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 455 right of 455 on the paper and 455 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.8% to 100.0%, Wilson).
- Calibration: 0 values with a confidence, 2537 without; ECE none over 0 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 55.8% (26.7% to 85.7%, approximate) | 13 | 6 | 24 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 87 | 90.8% (85.1% to 96.5%) | 3 | 5 | 10 | 0 |
| discount | 11 | 9 of 11, too few to print | 1 | 1 | 6 | 0 |
| tax | 60 | 96.7% (91.7% to 100.0%) | 2 | 0 | 13 | 0 |
| serviceCharge | 13 | 11 of 13, too few to print | 1 | 1 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 97.1% (94.1% to 99.3%) | 3 | 1 | 23 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 82.9% (73.3% to 90.8%) | 0 | 36 | 0 | 0 |
| lineItems.unitPrice | 50 | 72.0% (55.8% to 85.7%) | 0 | 14 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 91.4% (85.0% to 96.3%) | 0 | 19 | 0 | 0 |
| all values | 1072 | 89.8% (86.1% to 93.1%) | | | 315 | 0 |

- Invented: 15 of 1109 fields the paper does not print.
- Whole documents right: 58.0% (50.0% to 66.0%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.4%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.4%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.4%, Wilson). Printed and left out without a word: 83 of 1072. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 179 right of 221 on the paper and 266 given (precision 0.6729, recall 0.81, F1 0.7351); 63 invented; cells 85.1% (77.6% to 91.3%).
- Calibration: 0 values with a confidence, 986 without; ECE none over 0 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 88.1% (79.1% to 95.5%) | 3 | 5 | 0 | 0 |
| discount | 5 | 3 of 5, too few to print | 1 | 1 | 0 | 0 |
| tax | 47 | 95.7% (89.4% to 100.0%) | 2 | 0 | 0 | 0 |
| serviceCharge | 13 | 11 of 13, too few to print | 1 | 1 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 95.9% (91.8% to 99.0%) | 3 | 1 | 0 | 0 |
| lineItems.quantity | 210 | 82.9% (72.8% to 91.5%) | 0 | 36 | 0 | 0 |
| lineItems.unitPrice | 50 | 72.0% (55.6% to 85.4%) | 0 | 14 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 91.4% (84.4% to 96.4%) | 0 | 19 | 0 | 0 |
| all values | 713 | 87.4% (81.9% to 92.2%) | | | 0 | 0 |

- Invented: 5 of 768 fields the paper does not print.
- Whole documents right: 60.0% (50.0% to 69.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 77 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 179 right of 221 on the paper and 266 given (precision 0.6729, recall 0.81, F1 0.7351); 63 invented; cells 85.1% (77.4% to 91.1%).
- Calibration: 0 values with a confidence, 633 without; ECE none over 0 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 55.8% (26.1% to 85.7%, approximate) | 13 | 6 | 24 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 10 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| tax | 13 | 13 of 13, too few to print | 0 | 0 | 13 | 0 |
| total | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 94.7% (93.0% to 96.4%) | | | 315 | 0 |

- Invented: 10 of 341 fields the paper does not print.
- Whole documents right: 54.0% (40.0% to 68.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.1%, Wilson). Printed and left out without a word: 6 of 359. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 353 without; ECE none over 0 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 80.0% (39.2% to 100.0%, approximate) | 27 | 0 | 108 | 15 |
| supplierTaxId | 125 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 125 | 18 |
| supplierAddress | 123 | 79.7% (44.7% to 100.0%, approximate) | 25 | 0 | 98 | 27 |
| buyerName | 123 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 123 | 13 |
| buyerTaxId | 79 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 79 | 6 |
| buyerAddress | 114 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 114 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 138 | 100.0% (97.3% to 100.0%, Wilson) | 0 | 0 | 138 | 5 |
| issueDate | 131 | 100.0% (97.2% to 100.0%, Wilson) | 0 | 0 | 122 | 19 |
| dueDate | 79 | 100.0% (95.4% to 100.0%, Wilson) | 0 | 0 | 79 | 4 |
| poNumber | 61 | 100.0% (94.1% to 100.0%, Wilson) | 0 | 0 | 61 | 6 |
| periodStart | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| periodEnd | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| currency | 134 | 100.0% (97.2% to 100.0%, Wilson) | 0 | 0 | 134 | 2 |
| subtotal | 126 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 126 | 10 |
| discount | 29 | 100.0% (88.3% to 100.0%, Wilson) | 0 | 0 | 29 | 0 |
| taxRate | 117 | 100.0% (96.8% to 100.0%, Wilson) | 0 | 0 | 117 | 2 |
| tax | 138 | 100.0% (97.3% to 100.0%, Wilson) | 0 | 0 | 138 | 12 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 143 | 100.0% (97.4% to 100.0%, Wilson) | 0 | 0 | 143 | 7 |
| amountDue | 80 | 100.0% (95.4% to 100.0%, Wilson) | 0 | 0 | 80 | 3 |
| bankAccount | 78 | 78 of 78, too few to print | 0 | 0 | 78 | 5 |
| lineItems.description | 1163 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1163 | 161 |
| lineItems.quantity | 1246 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1246 | 8 |
| lineItems.unitPrice | 1193 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1193 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1256 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1256 | 68 |
| all values | 7224 | 99.2% (98.9% to 99.5%) | | | 7157 | 524 |

- Invented: 0 of 3632 fields the paper does not print.
- Whole documents right: 80.0% (73.3% to 86.7%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 6 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1321 right of 1321 on the paper and 1321 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.9% to 100.0%, Wilson).
- Calibration: 0 values with a confidence, 7218 without; ECE none over 0 non-empty bins.
