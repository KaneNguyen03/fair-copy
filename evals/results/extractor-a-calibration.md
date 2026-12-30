# extractor A, calibration

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 60.0% (30.5% to 89.6%) | 74 | 0 | 111 | 15 |
| supplierTaxId | 132 | 99.2% (97.4% to 100.0%, approximate) | 0 | 1 | 129 | 18 |
| supplierAddress | 166 | 42.8% (19.5% to 74.1%) | 93 | 2 | 65 | 27 |
| buyerName | 161 | 75.8% (47.7% to 99.2%) | 37 | 2 | 122 | 13 |
| buyerTaxId | 79 | 97.5% (94.0% to 100.0%, approximate) | 0 | 2 | 75 | 6 |
| buyerAddress | 114 | 69.3% (36.8% to 96.2%, approximate) | 32 | 3 | 79 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 182 | 94.0% (90.1% to 97.3%) | 6 | 5 | 170 | 5 |
| issueDate | 181 | 97.8% (95.6% to 99.5%) | 1 | 3 | 169 | 19 |
| dueDate | 123 | 95.9% (91.9% to 99.2%) | 0 | 5 | 118 | 4 |
| poNumber | 67 | 97.0% (92.5% to 100.0%) | 2 | 0 | 65 | 6 |
| periodStart | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| periodEnd | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| currency | 134 | 93.3% (88.8% to 97.0%) | 0 | 9 | 125 | 2 |
| subtotal | 213 | 95.3% (92.0% to 98.1%) | 4 | 6 | 134 | 10 |
| discount | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 35 | 0 |
| taxRate | 117 | 99.1% (97.4% to 100.0%) | 0 | 1 | 116 | 2 |
| tax | 198 | 96.5% (93.9% to 99.0%) | 6 | 1 | 147 | 12 |
| serviceCharge | 13 | 9 of 13, too few to print | 1 | 3 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 95.3% (92.5% to 97.5%) | 10 | 3 | 160 | 7 |
| amountDue | 80 | 96.3% (91.3% to 100.0%) | 1 | 2 | 76 | 3 |
| bankAccount | 78 | 76 of 78, too few to print | 1 | 1 | 76 | 5 |
| lineItems.description | 1163 | 86.3% (80.9% to 90.9%) | 158 | 1 | 1004 | 161 |
| lineItems.quantity | 1456 | 89.8% (85.9% to 93.0%) | 3 | 146 | 1184 | 8 |
| lineItems.unitPrice | 1243 | 96.5% (94.8% to 97.7%) | 2 | 42 | 1174 | 61 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.taxRate | 339 | 97.9% (93.5% to 100.0%) | 0 | 7 | 332 | 42 |
| lineItems.amount | 1476 | 97.2% (95.7% to 98.4%) | 4 | 37 | 1243 | 68 |
| all values | 8296 | 91.2% (89.3% to 92.8%) | | | 6977 | 524 |

- Invented: 13 of 4741 fields the paper does not print.
- Whole documents right: 29.7% (24.7% to 34.7%).
- Documents accepted: 0 of 300; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 276 of 8296. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1224 right of 1542 on the paper and 1567 given (precision 0.7811, recall 0.7938, F1 0.7874); 64 invented; cells 92.9% (90.5% to 94.7%).
- Calibration: 0 values with a confidence, 8005 without; ECE none over 0 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 57.1% (16.7% to 100.0%, approximate) | 18 | 0 | 24 | 8 |
| supplierTaxId | 32 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 32 | 16 |
| supplierAddress | 34 | 38.2% (5.4% to 76.2%, approximate) | 21 | 0 | 11 | 16 |
| buyerName | 36 | 69.4% (31.8% to 100.0%, approximate) | 9 | 2 | 25 | 9 |
| buyerTaxId | 21 | 90.5% (76.5% to 100.0%, approximate) | 0 | 2 | 19 | 5 |
| buyerAddress | 32 | 68.8% (31.3% to 93.5%, approximate) | 9 | 1 | 22 | 13 |
| series | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| number | 43 | 83.7% (72.1% to 93.0%) | 3 | 4 | 36 | 5 |
| issueDate | 39 | 94.9% (87.2% to 100.0%) | 0 | 2 | 35 | 11 |
| dueDate | 24 | 83.3% (66.7% to 95.8%) | 0 | 4 | 20 | 4 |
| poNumber | 19 | 18 of 19, too few to print | 1 | 0 | 18 | 6 |
| periodStart | 5 | 4 of 5, too few to print | 0 | 1 | 4 | 1 |
| periodEnd | 5 | 4 of 5, too few to print | 0 | 1 | 4 | 1 |
| currency | 43 | 88.4% (79.1% to 97.7%) | 0 | 5 | 38 | 2 |
| subtotal | 37 | 100.0% (90.6% to 100.0%, Wilson) | 0 | 0 | 37 | 8 |
| discount | 8 | 8 of 8, too few to print | 0 | 0 | 8 | 0 |
| taxRate | 36 | 100.0% (90.4% to 100.0%, Wilson) | 0 | 0 | 36 | 2 |
| tax | 41 | 95.1% (87.8% to 100.0%) | 2 | 0 | 37 | 9 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 43 | 86.0% (74.4% to 95.3%) | 4 | 2 | 37 | 7 |
| amountDue | 25 | 88.0% (76.0% to 100.0%) | 1 | 2 | 21 | 3 |
| bankAccount | 23 | 23 of 23, too few to print | 0 | 0 | 23 | 5 |
| lineItems.description | 320 | 85.0% (72.2% to 92.9%) | 47 | 1 | 272 | 109 |
| lineItems.quantity | 398 | 87.9% (76.9% to 95.6%) | 1 | 47 | 350 | 8 |
| lineItems.unitPrice | 354 | 98.0% (94.9% to 100.0%) | 2 | 5 | 345 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 92.9% (75.9% to 100.0%) | 0 | 7 | 92 | 42 |
| lineItems.amount | 374 | 98.1% (94.3% to 100.0%) | 0 | 7 | 367 | 55 |
| all values | 2143 | 90.2% (85.0% to 93.9%) | | | 1923 | 402 |

- Invented: 1 of 1174 fields the paper does not print.
- Whole documents right: 26.0% (14.0% to 38.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 92 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 333 right of 426 on the paper and 419 given (precision 0.7947, recall 0.7817, F1 0.7882); 5 invented; cells 92.4% (86.6% to 96.4%).
- Calibration: 0 values with a confidence, 2050 without; ECE none over 0 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 61.7% (17.1% to 89.7%, approximate) | 18 | 0 | 29 | 3 |
| supplierTaxId | 47 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 46 | 0 |
| supplierAddress | 48 | 41.7% (7.3% to 79.7%, approximate) | 28 | 0 | 19 | 2 |
| buyerName | 44 | 65.9% (31.7% to 97.6%, approximate) | 15 | 0 | 29 | 1 |
| buyerTaxId | 28 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 28 | 0 |
| buyerAddress | 43 | 67.4% (32.7% to 100.0%, approximate) | 13 | 1 | 29 | 2 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| number | 47 | 97.9% (93.6% to 100.0%) | 1 | 0 | 46 | 0 |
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
| bankAccount | 27 | 26 of 27, too few to print | 0 | 1 | 26 | 0 |
| lineItems.description | 430 | 84.2% (71.5% to 92.0%) | 68 | 0 | 362 | 10 |
| lineItems.quantity | 414 | 99.0% (97.2% to 100.0%) | 0 | 4 | 410 | 0 |
| lineItems.unitPrice | 414 | 99.0% (97.9% to 100.0%) | 0 | 4 | 409 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 0 |
| lineItems.amount | 440 | 99.8% (99.2% to 100.0%) | 0 | 1 | 439 | 0 |
| all values | 2544 | 93.8% (91.2% to 96.0%) | | | 2380 | 20 |

- Invented: 0 of 1221 fields the paper does not print.
- Whole documents right: 30.0% (18.0% to 42.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 10 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 363 right of 440 on the paper and 441 given (precision 0.8231, recall 0.825, F1 0.8241); 1 invented; cells 95.8% (93.2% to 97.8%).
- Calibration: 0 values with a confidence, 2529 without; ECE none over 0 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 41.3% (7.3% to 90.3%, approximate) | 27 | 0 | 19 | 4 |
| supplierTaxId | 46 | 97.8% (91.7% to 100.0%, approximate) | 0 | 1 | 44 | 2 |
| supplierAddress | 41 | 19.5% (1.8% to 57.1%, approximate) | 31 | 2 | 5 | 9 |
| buyerName | 43 | 69.8% (35.6% to 100.0%, approximate) | 13 | 0 | 30 | 3 |
| buyerTaxId | 30 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 28 | 1 |
| buyerAddress | 39 | 71.8% (39.5% to 100.0%, approximate) | 10 | 1 | 28 | 7 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| number | 48 | 93.8% (87.5% to 100.0%) | 2 | 1 | 44 | 0 |
| issueDate | 44 | 95.5% (88.6% to 100.0%) | 1 | 1 | 39 | 6 |
| dueDate | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| poNumber | 22 | 95.5% (86.4% to 100.0%) | 1 | 0 | 21 | 0 |
| periodStart | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| periodEnd | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| currency | 46 | 91.3% (82.6% to 97.8%) | 0 | 4 | 42 | 0 |
| subtotal | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 42 | 2 |
| discount | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| taxRate | 42 | 97.6% (92.9% to 100.0%) | 0 | 1 | 41 | 0 |
| tax | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| amountDue | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| bankAccount | 28 | 27 of 28, too few to print | 1 | 0 | 27 | 0 |
| lineItems.description | 413 | 89.6% (80.9% to 94.6%) | 43 | 0 | 370 | 42 |
| lineItems.quantity | 434 | 97.7% (94.8% to 99.4%) | 0 | 10 | 424 | 0 |
| lineItems.unitPrice | 425 | 99.3% (98.0% to 100.0%) | 0 | 3 | 420 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 117 of 117, too few to print | 0 | 0 | 117 | 0 |
| lineItems.amount | 442 | 99.1% (97.3% to 100.0%) | 0 | 4 | 437 | 13 |
| all values | 2537 | 93.8% (91.3% to 95.6%) | | | 2365 | 102 |

- Invented: 0 of 1237 fields the paper does not print.
- Whole documents right: 8.0% (2.0% to 16.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 23 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 400 right of 455 on the paper and 458 given (precision 0.8734, recall 0.8791, F1 0.8762); 4 invented; cells 96.7% (94.8% to 98.1%).
- Calibration: 0 values with a confidence, 2509 without; ECE none over 0 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 78.0% (52.0% to 100.0%, approximate) | 11 | 0 | 39 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 69.8% (40.0% to 100.0%, approximate) | 13 | 0 | 30 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 97.7% (93.2% to 100.0%) | 0 | 1 | 43 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 87 | 88.5% (81.6% to 95.4%) | 4 | 6 | 10 | 0 |
| discount | 11 | 11 of 11, too few to print | 0 | 0 | 6 | 0 |
| tax | 60 | 91.7% (83.3% to 98.3%) | 4 | 1 | 13 | 0 |
| serviceCharge | 13 | 9 of 13, too few to print | 1 | 3 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 94.9% (91.2% to 97.8%) | 6 | 1 | 23 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 58.6% (48.7% to 67.9%) | 2 | 85 | 0 | 0 |
| lineItems.unitPrice | 50 | 40.0% (21.7% to 57.9%) | 0 | 30 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 86.8% (80.2% to 92.2%) | 4 | 25 | 0 | 0 |
| all values | 1072 | 81.3% (77.7% to 84.9%) | | | 309 | 0 |

- Invented: 12 of 1109 fields the paper does not print.
- Whole documents right: 38.0% (30.0% to 46.0%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.4%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.4%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.4%, Wilson). Printed and left out without a word: 151 of 1072. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 128 right of 221 on the paper and 249 given (precision 0.5141, recall 0.5792, F1 0.5447); 54 invented; cells 69.2% (62.3% to 75.8%).
- Calibration: 0 values with a confidence, 917 without; ECE none over 0 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 85.1% (76.1% to 92.5%) | 4 | 6 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 47 | 89.4% (80.8% to 97.9%) | 4 | 1 | 0 | 0 |
| serviceCharge | 13 | 9 of 13, too few to print | 1 | 3 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 92.9% (87.8% to 96.9%) | 6 | 1 | 0 | 0 |
| lineItems.quantity | 210 | 58.6% (48.1% to 68.2%) | 2 | 85 | 0 | 0 |
| lineItems.unitPrice | 50 | 40.0% (22.6% to 56.7%) | 0 | 30 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 86.8% (79.8% to 91.9%) | 4 | 25 | 0 | 0 |
| all values | 713 | 75.5% (69.8% to 80.3%) | | | 0 | 0 |

- Invented: 2 of 768 fields the paper does not print.
- Whole documents right: 36.0% (27.0% to 46.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 151 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 128 right of 221 on the paper and 249 given (precision 0.5141, recall 0.5792, F1 0.5447); 54 invented; cells 69.2% (61.4% to 75.9%).
- Calibration: 0 values with a confidence, 559 without; ECE none over 0 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 78.0% (45.8% to 100.0%, approximate) | 11 | 0 | 39 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 69.8% (39.1% to 100.0%, approximate) | 13 | 0 | 30 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 97.7% (93.2% to 100.0%) | 0 | 1 | 43 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 10 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| tax | 13 | 13 of 13, too few to print | 0 | 0 | 13 | 0 |
| total | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 93.0% (91.4% to 94.8%) | | | 309 | 0 |

- Invented: 10 of 341 fields the paper does not print.
- Whole documents right: 42.0% (28.0% to 54.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.1%, Wilson). Printed and left out without a word: 0 of 359. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 358 without; ECE none over 0 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 53.3% (13.8% to 92.5%, approximate) | 63 | 0 | 72 | 15 |
| supplierTaxId | 125 | 99.2% (97.3% to 100.0%, approximate) | 0 | 1 | 122 | 18 |
| supplierAddress | 123 | 33.3% (5.7% to 71.3%, approximate) | 80 | 2 | 35 | 27 |
| buyerName | 123 | 68.3% (35.2% to 98.4%, approximate) | 37 | 2 | 84 | 13 |
| buyerTaxId | 79 | 97.5% (94.0% to 100.0%, approximate) | 0 | 2 | 75 | 6 |
| buyerAddress | 114 | 69.3% (40.6% to 96.1%, approximate) | 32 | 3 | 79 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 138 | 92.0% (87.0% to 95.7%) | 6 | 5 | 126 | 5 |
| issueDate | 131 | 96.9% (93.9% to 99.2%) | 1 | 3 | 119 | 19 |
| dueDate | 79 | 94.9% (88.6% to 98.7%) | 0 | 4 | 75 | 4 |
| poNumber | 61 | 96.7% (91.8% to 100.0%) | 2 | 0 | 59 | 6 |
| periodStart | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| periodEnd | 17 | 14 of 17, too few to print | 0 | 3 | 14 | 1 |
| currency | 134 | 93.3% (88.8% to 97.0%) | 0 | 9 | 125 | 2 |
| subtotal | 126 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 124 | 10 |
| discount | 29 | 100.0% (88.3% to 100.0%, Wilson) | 0 | 0 | 29 | 0 |
| taxRate | 117 | 99.1% (97.4% to 100.0%) | 0 | 1 | 116 | 2 |
| tax | 138 | 98.6% (96.4% to 100.0%) | 2 | 0 | 134 | 12 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 143 | 95.8% (91.6% to 98.6%) | 4 | 2 | 137 | 7 |
| amountDue | 80 | 96.3% (91.3% to 100.0%) | 1 | 2 | 76 | 3 |
| bankAccount | 78 | 76 of 78, too few to print | 1 | 1 | 76 | 5 |
| lineItems.description | 1163 | 86.3% (80.8% to 90.6%) | 158 | 1 | 1004 | 161 |
| lineItems.quantity | 1246 | 95.0% (91.2% to 97.7%) | 1 | 61 | 1184 | 8 |
| lineItems.unitPrice | 1193 | 98.8% (97.9% to 99.6%) | 2 | 12 | 1174 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 97.9% (93.7% to 100.0%) | 0 | 7 | 332 | 42 |
| lineItems.amount | 1256 | 99.0% (97.9% to 99.8%) | 0 | 12 | 1243 | 68 |
| all values | 7224 | 92.7% (90.8% to 94.3%) | | | 6668 | 524 |

- Invented: 1 of 3632 fields the paper does not print.
- Whole documents right: 21.3% (14.7% to 28.0%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 125 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1096 right of 1321 on the paper and 1318 given (precision 0.8316, recall 0.8297, F1 0.8306); 10 invented; cells 95.1% (93.2% to 96.7%).
- Calibration: 0 values with a confidence, 7088 without; ECE none over 0 non-empty bins.
