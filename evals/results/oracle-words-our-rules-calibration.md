# oracle words, our rules, calibration

Threshold 0.5. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 85.4% (58.3% to 100.0%) | 27 | 0 | 158 | 15 |
| supplierTaxId | 132 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 132 | 18 |
| supplierAddress | 166 | 73.5% (45.0% to 95.2%) | 44 | 0 | 122 | 27 |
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
| subtotal | 213 | 95.8% (93.0% to 98.1%) | 5 | 4 | 136 | 10 |
| discount | 40 | 97.5% (92.5% to 100.0%) | 1 | 0 | 29 | 0 |
| taxRate | 117 | 100.0% (96.8% to 100.0%, Wilson) | 0 | 0 | 117 | 2 |
| tax | 198 | 99.0% (97.5% to 100.0%) | 2 | 0 | 151 | 12 |
| serviceCharge | 13 | 10 of 13, too few to print | 2 | 1 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 97.1% (95.0% to 98.9%) | 4 | 4 | 166 | 7 |
| amountDue | 80 | 100.0% (95.4% to 100.0%, Wilson) | 0 | 0 | 80 | 3 |
| bankAccount | 78 | 78 of 78, too few to print | 0 | 0 | 78 | 5 |
| lineItems.description | 1163 | 73.3% (62.2% to 84.2%) | 0 | 311 | 852 | 161 |
| lineItems.quantity | 1456 | 75.1% (66.0% to 84.1%) | 0 | 363 | 920 | 8 |
| lineItems.unitPrice | 1243 | 72.7% (62.3% to 82.4%) | 0 | 340 | 867 | 61 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1476 | 76.6% (68.1% to 84.7%) | 2 | 343 | 933 | 68 |
| all values | 8296 | 82.4% (75.6% to 88.3%) | | | 6180 | 524 |

- Invented: 45 of 4741 fields the paper does not print.
- Whole documents right: 58.7% (53.3% to 64.0%).
- Documents accepted: 0 of 300; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- Rows: 1170 right of 1542 on the paper and 1252 given (precision 0.9345, recall 0.7588, F1 0.8375); 55 invented; cells 76.0% (66.4% to 85.2%).
- Calibration: 0 values with a confidence, 6921 without; ECE none over 0 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 81.0% (42.9% to 100.0%, approximate) | 8 | 0 | 34 | 8 |
| supplierTaxId | 32 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 32 | 16 |
| supplierAddress | 34 | 82.3% (48.6% to 100.0%, approximate) | 6 | 0 | 28 | 16 |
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
| lineItems.description | 320 | 78.4% (60.7% to 92.6%) | 0 | 69 | 251 | 109 |
| lineItems.quantity | 398 | 79.4% (64.0% to 92.3%) | 0 | 82 | 316 | 8 |
| lineItems.unitPrice | 354 | 76.8% (60.8% to 90.8%) | 0 | 82 | 272 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 100.0% (96.3% to 100.0%, Wilson) | 0 | 0 | 99 | 42 |
| lineItems.amount | 374 | 78.1% (61.4% to 91.2%) | 0 | 82 | 292 | 55 |
| all values | 2143 | 84.5% (74.1% to 94.0%) | | | 1810 | 402 |

- Invented: 11 of 1174 fields the paper does not print.
- Whole documents right: 68.0% (56.0% to 80.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- Rows: 344 right of 426 on the paper and 344 given (precision 1, recall 0.8075, F1 0.8935); 0 invented; cells 79.6% (62.8% to 93.1%).
- Calibration: 0 values with a confidence, 1826 without; ECE none over 0 non-empty bins.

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
| lineItems.description | 430 | 62.6% (46.0% to 84.1%) | 0 | 161 | 269 | 10 |
| lineItems.quantity | 414 | 60.9% (43.4% to 85.4%) | 0 | 162 | 252 | 0 |
| lineItems.unitPrice | 414 | 60.9% (43.0% to 84.7%) | 0 | 162 | 252 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 0 |
| lineItems.amount | 440 | 63.2% (45.0% to 86.4%) | 0 | 162 | 278 | 0 |
| all values | 2544 | 74.0% (59.1% to 90.5%) | | | 1880 | 20 |

- Invented: 10 of 1221 fields the paper does not print.
- Whole documents right: 70.0% (56.0% to 82.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- Rows: 278 right of 440 on the paper and 278 given (precision 1, recall 0.6318, F1 0.7744); 0 invented; cells 64.5% (46.4% to 86.3%).
- Calibration: 0 values with a confidence, 1893 without; ECE none over 0 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 69.6% (28.8% to 100.0%, approximate) | 14 | 0 | 32 | 4 |
| supplierTaxId | 46 | 100.0% (61.0% to 100.0%, Wilson, approximate) | 0 | 0 | 46 | 2 |
| supplierAddress | 41 | 65.8% (25.3% to 100.0%, approximate) | 14 | 0 | 27 | 9 |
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
| lineItems.description | 413 | 80.4% (66.6% to 92.4%) | 0 | 81 | 332 | 42 |
| lineItems.quantity | 434 | 81.1% (66.8% to 92.1%) | 0 | 82 | 352 | 0 |
| lineItems.unitPrice | 425 | 80.7% (66.9% to 92.0%) | 0 | 82 | 343 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 117 of 117, too few to print | 0 | 0 | 117 | 0 |
| lineItems.amount | 442 | 82.1% (68.9% to 93.1%) | 0 | 79 | 363 | 13 |
| all values | 2537 | 86.1% (76.1% to 93.7%) | | | 2181 | 102 |

- Invented: 9 of 1237 fields the paper does not print.
- Whole documents right: 64.0% (50.0% to 78.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- Rows: 373 right of 455 on the paper and 373 given (precision 1, recall 0.8198, F1 0.901); 0 invented; cells 82.3% (68.9% to 92.3%).
- Calibration: 0 values with a confidence, 2213 without; ECE none over 0 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 55.8% (14.0% to 85.7%, approximate) | 19 | 0 | 24 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 87 | 89.7% (83.9% to 95.4%) | 5 | 4 | 10 | 0 |
| discount | 11 | 10 of 11, too few to print | 1 | 0 | 0 | 0 |
| tax | 60 | 96.7% (91.7% to 100.0%) | 2 | 0 | 13 | 0 |
| serviceCharge | 13 | 10 of 13, too few to print | 2 | 1 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 94.1% (89.7% to 97.8%) | 4 | 4 | 23 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 82.4% (73.1% to 89.9%) | 0 | 37 | 0 | 0 |
| lineItems.unitPrice | 50 | 72.0% (54.2% to 85.2%) | 0 | 14 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 90.0% (84.1% to 95.2%) | 2 | 20 | 0 | 0 |
| all values | 1072 | 89.0% (85.4% to 92.2%) | | | 309 | 0 |

- Invented: 15 of 1109 fields the paper does not print.
- Whole documents right: 50.0% (42.7% to 58.0%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.4%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.4%, Wilson).
- Rows: 175 right of 221 on the paper and 257 given (precision 0.6809, recall 0.7919, F1 0.7322); 55 invented; cells 84.3% (77.0% to 90.1%).
- Calibration: 0 values with a confidence, 989 without; ECE none over 0 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 86.6% (77.6% to 94.0%) | 5 | 4 | 0 | 0 |
| discount | 5 | 4 of 5, too few to print | 1 | 0 | 0 | 0 |
| tax | 47 | 95.7% (89.4% to 100.0%) | 2 | 0 | 0 | 0 |
| serviceCharge | 13 | 10 of 13, too few to print | 2 | 1 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 91.8% (85.7% to 96.9%) | 4 | 4 | 0 | 0 |
| lineItems.quantity | 210 | 82.4% (73.0% to 90.4%) | 0 | 37 | 0 | 0 |
| lineItems.unitPrice | 50 | 72.0% (54.4% to 86.0%) | 0 | 14 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 90.0% (83.5% to 95.3%) | 2 | 20 | 0 | 0 |
| all values | 713 | 86.1% (80.6% to 90.9%) | | | 0 | 0 |

- Invented: 5 of 768 fields the paper does not print.
- Whole documents right: 54.0% (44.0% to 64.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- Rows: 175 right of 221 on the paper and 257 given (precision 0.6809, recall 0.7919, F1 0.7322); 55 invented; cells 84.3% (77.3% to 90.3%).
- Calibration: 0 values with a confidence, 630 without; ECE none over 0 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 55.8% (14.0% to 85.7%, approximate) | 19 | 0 | 24 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 10 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| tax | 13 | 13 of 13, too few to print | 0 | 0 | 13 | 0 |
| total | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 94.7% (93.0% to 96.4%) | | | 309 | 0 |

- Invented: 10 of 341 fields the paper does not print.
- Whole documents right: 42.0% (28.0% to 56.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 359 without; ECE none over 0 non-empty bins.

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
| lineItems.description | 1163 | 73.3% (61.9% to 83.1%) | 0 | 311 | 852 | 161 |
| lineItems.quantity | 1246 | 73.8% (64.3% to 84.3%) | 0 | 326 | 920 | 8 |
| lineItems.unitPrice | 1193 | 72.7% (61.9% to 82.3%) | 0 | 326 | 867 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1256 | 74.3% (63.8% to 83.8%) | 0 | 323 | 933 | 68 |
| all values | 7224 | 81.4% (73.8% to 88.4%) | | | 5871 | 524 |

- Invented: 30 of 3632 fields the paper does not print.
- Whole documents right: 67.3% (58.7% to 75.3%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- Rows: 995 right of 1321 on the paper and 995 given (precision 1, recall 0.7532, F1 0.8592); 0 invented; cells 75.3% (64.7% to 84.7%).
- Calibration: 0 values with a confidence, 5932 without; ECE none over 0 non-empty bins.
