# A and B merged, calibration

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 60.0% (29.0% to 87.8%) | 74 | 0 | 111 | 15 |
| supplierTaxId | 132 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 130 | 18 |
| supplierAddress | 166 | 43.4% (18.4% to 75.1%) | 94 | 0 | 66 | 27 |
| buyerName | 161 | 76.4% (51.3% to 100.0%) | 38 | 0 | 123 | 13 |
| buyerTaxId | 79 | 97.5% (94.4% to 100.0%, approximate) | 2 | 0 | 75 | 6 |
| buyerAddress | 114 | 70.2% (36.0% to 97.2%, approximate) | 34 | 0 | 80 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 182 | 96.2% (92.9% to 98.9%) | 7 | 0 | 174 | 5 |
| issueDate | 181 | 98.9% (97.2% to 100.0%) | 1 | 1 | 170 | 19 |
| dueDate | 123 | 97.6% (94.3% to 100.0%) | 0 | 3 | 120 | 4 |
| poNumber | 67 | 97.0% (92.5% to 100.0%) | 2 | 0 | 65 | 6 |
| periodStart | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| periodEnd | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| currency | 134 | 99.3% (97.8% to 100.0%) | 0 | 1 | 132 | 2 |
| subtotal | 213 | 97.7% (95.8% to 99.5%) | 5 | 0 | 134 | 10 |
| discount | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 35 | 0 |
| taxRate | 117 | 100.0% (96.8% to 100.0%, Wilson) | 0 | 0 | 117 | 2 |
| tax | 198 | 96.5% (93.9% to 98.5%) | 7 | 0 | 147 | 12 |
| serviceCharge | 13 | 10 of 13, too few to print | 3 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 95.7% (93.2% to 97.9%) | 11 | 1 | 160 | 7 |
| amountDue | 80 | 98.8% (96.3% to 100.0%) | 1 | 0 | 76 | 3 |
| bankAccount | 78 | 76 of 78, too few to print | 1 | 1 | 76 | 5 |
| lineItems.description | 1163 | 86.4% (81.2% to 91.0%) | 158 | 0 | 1005 | 161 |
| lineItems.quantity | 1456 | 99.2% (98.2% to 99.8%) | 12 | 0 | 1238 | 8 |
| lineItems.unitPrice | 1243 | 99.5% (99.0% to 99.9%) | 5 | 1 | 1182 | 61 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1476 | 99.6% (99.2% to 99.9%) | 5 | 1 | 1252 | 68 |
| all values | 8296 | 94.3% (92.9% to 95.4%) | | | 7081 | 524 |

- Invented: 1049 of 4741 fields the paper does not print.
- Whole documents right: 4.7% (2.3% to 7.0%).
- Documents accepted: 2 of 300; of them not wholly right: 0 of 2, too few to print.
- Coverage: 87.0% (84.2% to 89.0%); error among accepted values: 0.1% (0.0% to 0.1%); silent error over all values: 0.0% (0.0% to 0.1%).
- With what is made up counted in: faults among accepted values 0.3% (0.2% to 0.5%); silent error over all values 0.3% (0.2% to 0.5%). Printed and left out without a word: 6 of 8296. Accepted where the key says nothing: 460. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1366 right of 1542 on the paper and 1658 given (precision 0.8239, recall 0.8859, F1 0.8537); 116 invented; cells 96.7% (95.5% to 97.7%).
- Calibration: 8284 values with a confidence, 0 without; ECE 0.0395 over 2 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 57.1% (16.7% to 92.5%, approximate) | 18 | 0 | 24 | 8 |
| supplierTaxId | 32 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 32 | 16 |
| supplierAddress | 34 | 38.2% (5.4% to 82.6%, approximate) | 21 | 0 | 11 | 16 |
| buyerName | 36 | 72.2% (31.8% to 100.0%, approximate) | 10 | 0 | 26 | 9 |
| buyerTaxId | 21 | 90.5% (76.5% to 100.0%, approximate) | 2 | 0 | 19 | 5 |
| buyerAddress | 32 | 71.9% (36.4% to 100.0%, approximate) | 9 | 0 | 23 | 13 |
| series | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| number | 43 | 90.7% (81.4% to 97.7%) | 4 | 0 | 39 | 5 |
| issueDate | 39 | 97.4% (92.3% to 100.0%) | 0 | 1 | 36 | 11 |
| dueDate | 24 | 87.5% (70.8% to 100.0%) | 0 | 3 | 21 | 4 |
| poNumber | 19 | 18 of 19, too few to print | 1 | 0 | 18 | 6 |
| periodStart | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 1 |
| periodEnd | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 1 |
| currency | 43 | 97.7% (93.0% to 100.0%) | 0 | 1 | 42 | 2 |
| subtotal | 37 | 100.0% (90.6% to 100.0%, Wilson) | 0 | 0 | 37 | 8 |
| discount | 8 | 8 of 8, too few to print | 0 | 0 | 8 | 0 |
| taxRate | 36 | 100.0% (90.4% to 100.0%, Wilson) | 0 | 0 | 36 | 2 |
| tax | 41 | 95.1% (87.8% to 100.0%) | 2 | 0 | 37 | 9 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 43 | 88.4% (79.1% to 97.7%) | 5 | 0 | 37 | 7 |
| amountDue | 25 | 96.0% (88.0% to 100.0%) | 1 | 0 | 21 | 3 |
| bankAccount | 23 | 23 of 23, too few to print | 0 | 0 | 23 | 5 |
| lineItems.description | 320 | 85.3% (72.5% to 93.2%) | 47 | 0 | 273 | 109 |
| lineItems.quantity | 398 | 98.5% (95.3% to 100.0%) | 6 | 0 | 392 | 8 |
| lineItems.unitPrice | 354 | 98.9% (97.3% to 100.0%) | 4 | 0 | 348 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 100.0% (96.3% to 100.0%, Wilson) | 0 | 0 | 99 | 42 |
| lineItems.amount | 374 | 100.0% (99.0% to 100.0%, Wilson) | 0 | 0 | 372 | 55 |
| all values | 2143 | 93.7% (90.3% to 96.0%) | | | 1994 | 402 |

- Invented: 202 of 1174 fields the paper does not print.
- Whole documents right: 4.0% (0.0% to 10.0%).
- Documents accepted: 2 of 50; of them not wholly right: 0 of 2, too few to print.
- Coverage: 84.4% (76.6% to 90.1%); error among accepted values: 0.0% (0.0% to 0.2%, Wilson); silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0.1% (0.0% to 0.2%); silent error over all values 0.0% (0.0% to 0.2%). Printed and left out without a word: 3 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 376 right of 426 on the paper and 433 given (precision 0.8684, recall 0.8826, F1 0.8754); 7 invented; cells 96.3% (93.5% to 98.3%).
- Calibration: 2138 values with a confidence, 0 without; ECE 0.0523 over 2 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 61.7% (22.2% to 90.5%, approximate) | 18 | 0 | 29 | 3 |
| supplierTaxId | 47 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 46 | 0 |
| supplierAddress | 48 | 41.7% (7.1% to 78.3%, approximate) | 28 | 0 | 19 | 2 |
| buyerName | 44 | 65.9% (31.9% to 97.8%, approximate) | 15 | 0 | 29 | 1 |
| buyerTaxId | 28 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 28 | 0 |
| buyerAddress | 43 | 67.4% (33.3% to 100.0%, approximate) | 14 | 0 | 29 | 2 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| number | 47 | 97.9% (93.6% to 100.0%) | 1 | 0 | 46 | 0 |
| issueDate | 48 | 100.0% (92.6% to 100.0%, Wilson) | 0 | 0 | 45 | 2 |
| dueDate | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| poNumber | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 20 | 0 |
| periodStart | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| periodEnd | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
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
| lineItems.description | 430 | 84.2% (72.5% to 92.3%) | 68 | 0 | 362 | 10 |
| lineItems.quantity | 414 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 414 | 0 |
| lineItems.unitPrice | 414 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 412 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 0 |
| lineItems.amount | 440 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 439 | 0 |
| all values | 2544 | 94.3% (91.2% to 96.5%) | | | 2391 | 20 |

- Invented: 159 of 1221 fields the paper does not print.
- Whole documents right: 4.0% (0.0% to 10.0%).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 92.1% (88.8% to 94.5%); error among accepted values: 0.0% (0.0% to 0.1%); silent error over all values: 0.0% (0.0% to 0.1%).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.1%); silent error over all values 0.0% (0.0% to 0.1%). Printed and left out without a word: 0 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 372 right of 440 on the paper and 441 given (precision 0.8435, recall 0.8455, F1 0.8445); 1 invented; cells 96.3% (93.5% to 98.2%).
- Calibration: 2543 values with a confidence, 0 without; ECE 0.0022 over 2 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 41.3% (7.7% to 90.2%, approximate) | 27 | 0 | 19 | 4 |
| supplierTaxId | 46 | 100.0% (61.0% to 100.0%, Wilson, approximate) | 0 | 0 | 45 | 2 |
| supplierAddress | 41 | 22.0% (3.8% to 59.1%, approximate) | 32 | 0 | 6 | 9 |
| buyerName | 43 | 69.8% (33.3% to 100.0%, approximate) | 13 | 0 | 30 | 3 |
| buyerTaxId | 30 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 28 | 1 |
| buyerAddress | 39 | 71.8% (38.9% to 97.4%, approximate) | 11 | 0 | 28 | 7 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| number | 48 | 95.8% (89.6% to 100.0%) | 2 | 0 | 45 | 0 |
| issueDate | 44 | 97.7% (93.2% to 100.0%) | 1 | 0 | 39 | 6 |
| dueDate | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| poNumber | 22 | 95.5% (86.4% to 100.0%) | 1 | 0 | 21 | 0 |
| periodStart | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| periodEnd | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| currency | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 45 | 0 |
| subtotal | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 42 | 2 |
| discount | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| taxRate | 42 | 100.0% (91.6% to 100.0%, Wilson) | 0 | 0 | 42 | 0 |
| tax | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| amountDue | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| bankAccount | 28 | 27 of 28, too few to print | 1 | 0 | 27 | 0 |
| lineItems.description | 413 | 89.6% (82.2% to 94.9%) | 43 | 0 | 370 | 42 |
| lineItems.quantity | 434 | 99.8% (99.1% to 100.0%) | 1 | 0 | 432 | 0 |
| lineItems.unitPrice | 425 | 99.8% (99.2% to 100.0%) | 1 | 0 | 422 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 117 of 117, too few to print | 0 | 0 | 117 | 0 |
| lineItems.amount | 442 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 441 | 13 |
| all values | 2537 | 94.8% (92.5% to 96.3%) | | | 2386 | 102 |

- Invented: 172 of 1237 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 89.5% (86.0% to 92.5%); error among accepted values: 0.1% (0.0% to 0.2%); silent error over all values: 0.1% (0.0% to 0.2%).
- With what is made up counted in: faults among accepted values 0.1% (0.0% to 0.3%); silent error over all values 0.1% (0.0% to 0.2%). Printed and left out without a word: 0 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 411 right of 455 on the paper and 459 given (precision 0.8954, recall 0.9033, F1 0.8993); 4 invented; cells 97.5% (95.8% to 98.7%).
- Calibration: 2537 values with a confidence, 0 without; ECE 0.0254 over 2 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 78.0% (44.9% to 100.0%, approximate) | 11 | 0 | 39 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 69.8% (39.1% to 100.0%, approximate) | 13 | 0 | 30 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 87 | 94.3% (88.5% to 98.9%) | 5 | 0 | 10 | 0 |
| discount | 11 | 11 of 11, too few to print | 0 | 0 | 6 | 0 |
| tax | 60 | 91.7% (85.0% to 98.3%) | 5 | 0 | 13 | 0 |
| serviceCharge | 13 | 10 of 13, too few to print | 3 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 94.9% (91.2% to 97.8%) | 6 | 1 | 23 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 97.6% (94.9% to 99.5%) | 5 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 98.0% (93.2% to 100.0%) | 0 | 1 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 97.3% (94.9% to 99.2%) | 5 | 1 | 0 | 0 |
| all values | 1072 | 94.5% (92.9% to 96.0%) | | | 310 | 0 |

- Invented: 516 of 1109 fields the paper does not print.
- Whole documents right: 6.7% (3.3% to 11.3%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 74.1% (70.1% to 77.9%); error among accepted values: 0.1% (0.0% to 0.4%); silent error over all values: 0.1% (0.0% to 0.3%).
- With what is made up counted in: faults among accepted values 2.6% (1.3% to 4.0%); silent error over all values 2.0% (1.1% to 3.1%). Printed and left out without a word: 3 of 1072. Accepted where the key says nothing: 460. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 207 right of 221 on the paper and 325 given (precision 0.6369, recall 0.9367, F1 0.7582); 104 invented; cells 96.9% (95.1% to 98.5%).
- Calibration: 1066 values with a confidence, 0 without; ECE 0.1367 over 2 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 92.5% (86.6% to 98.5%) | 5 | 0 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 47 | 89.4% (78.7% to 97.9%) | 5 | 0 | 0 | 0 |
| serviceCharge | 13 | 10 of 13, too few to print | 3 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 92.9% (87.8% to 96.9%) | 6 | 1 | 0 | 0 |
| lineItems.quantity | 210 | 97.6% (95.1% to 99.5%) | 5 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 98.0% (93.0% to 100.0%) | 0 | 1 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 97.3% (94.7% to 99.2%) | 5 | 1 | 0 | 0 |
| all values | 713 | 95.1% (92.9% to 97.1%) | | | 0 | 0 |

- Invented: 386 of 768 fields the paper does not print.
- Whole documents right: 10.0% (5.0% to 16.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 68.6% (63.4% to 74.0%); error among accepted values: 0.2% (0.0% to 0.7%); silent error over all values: 0.1% (0.0% to 0.4%).
- With what is made up counted in: faults among accepted values 3.0% (1.2% to 5.2%); silent error over all values 2.1% (0.8% to 4.0%). Printed and left out without a word: 3 of 713. Accepted where the key says nothing: 7. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 207 right of 221 on the paper and 325 given (precision 0.6369, recall 0.9367, F1 0.7582); 104 invented; cells 96.9% (95.1% to 98.4%).
- Calibration: 707 values with a confidence, 0 without; ECE 0.1845 over 2 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 78.0% (46.9% to 100.0%, approximate) | 11 | 0 | 39 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 69.8% (39.1% to 100.0%, approximate) | 13 | 0 | 30 | 0 |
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
| all values | 359 | 93.3% (91.6% to 95.1%) | | | 310 | 0 |

- Invented: 130 of 341 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 85.0% (82.0% to 88.0%); error among accepted values: 0.0% (0.0% to 1.2%, Wilson); silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- With what is made up counted in: faults among accepted values 1.9% (0.7% to 3.5%); silent error over all values 1.7% (0.6% to 3.0%). Printed and left out without a word: 0 of 359. Accepted where the key says nothing: 453. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 359 values with a confidence, 0 without; ECE 0.0437 over 2 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 53.3% (12.9% to 92.3%, approximate) | 63 | 0 | 72 | 15 |
| supplierTaxId | 125 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 123 | 18 |
| supplierAddress | 123 | 34.1% (6.3% to 71.4%, approximate) | 81 | 0 | 36 | 27 |
| buyerName | 123 | 69.1% (38.5% to 100.0%, approximate) | 38 | 0 | 85 | 13 |
| buyerTaxId | 79 | 97.5% (94.4% to 100.0%, approximate) | 2 | 0 | 75 | 6 |
| buyerAddress | 114 | 70.2% (38.6% to 97.2%, approximate) | 34 | 0 | 80 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 138 | 94.9% (91.3% to 97.8%) | 7 | 0 | 130 | 5 |
| issueDate | 131 | 98.5% (96.2% to 100.0%) | 1 | 1 | 120 | 19 |
| dueDate | 79 | 96.2% (91.1% to 100.0%) | 0 | 3 | 76 | 4 |
| poNumber | 61 | 96.7% (91.8% to 100.0%) | 2 | 0 | 59 | 6 |
| periodStart | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| periodEnd | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| currency | 134 | 99.3% (97.8% to 100.0%) | 0 | 1 | 132 | 2 |
| subtotal | 126 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 124 | 10 |
| discount | 29 | 100.0% (88.3% to 100.0%, Wilson) | 0 | 0 | 29 | 0 |
| taxRate | 117 | 100.0% (96.8% to 100.0%, Wilson) | 0 | 0 | 117 | 2 |
| tax | 138 | 98.6% (96.4% to 100.0%) | 2 | 0 | 134 | 12 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 143 | 96.5% (93.0% to 99.3%) | 5 | 0 | 137 | 7 |
| amountDue | 80 | 98.8% (96.3% to 100.0%) | 1 | 0 | 76 | 3 |
| bankAccount | 78 | 76 of 78, too few to print | 1 | 1 | 76 | 5 |
| lineItems.description | 1163 | 86.4% (81.0% to 91.1%) | 158 | 0 | 1005 | 161 |
| lineItems.quantity | 1246 | 99.4% (98.4% to 100.0%) | 7 | 0 | 1238 | 8 |
| lineItems.unitPrice | 1193 | 99.6% (99.1% to 99.9%) | 5 | 0 | 1182 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1256 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1252 | 68 |
| all values | 7224 | 94.3% (92.8% to 95.5%) | | | 6771 | 524 |

- Invented: 533 of 3632 fields the paper does not print.
- Whole documents right: 2.7% (0.7% to 5.3%).
- Documents accepted: 2 of 150; of them not wholly right: 0 of 2, too few to print.
- Coverage: 88.9% (86.1% to 91.1%); error among accepted values: 0.0% (0.0% to 0.1%); silent error over all values: 0.0% (0.0% to 0.1%).
- With what is made up counted in: faults among accepted values 0.1% (0.0% to 0.1%); silent error over all values 0.1% (0.0% to 0.1%). Printed and left out without a word: 3 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1159 right of 1321 on the paper and 1333 given (precision 0.8695, recall 0.8774, F1 0.8734); 12 invented; cells 96.7% (95.4% to 97.8%).
- Calibration: 7218 values with a confidence, 0 without; ECE 0.0252 over 2 non-empty bins.
