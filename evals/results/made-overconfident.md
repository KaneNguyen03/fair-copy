# a reader that says everything, sure, and errs once in ten

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 91.4% (86.2% to 95.1%) | 16 | 0 | 185 | 15 |
| supplierTaxId | 132 | 89.4% (85.6% to 92.3%, approximate) | 14 | 0 | 132 | 18 |
| supplierAddress | 166 | 91.6% (86.2% to 97.0%) | 14 | 0 | 166 | 27 |
| buyerName | 161 | 92.5% (89.7% to 95.4%) | 12 | 0 | 161 | 13 |
| buyerTaxId | 79 | 91.1% (85.2% to 96.5%, approximate) | 7 | 0 | 79 | 6 |
| buyerAddress | 114 | 79.8% (72.2% to 87.7%, approximate) | 23 | 0 | 114 | 22 |
| series | 40 | 97.5% (92.5% to 100.0%) | 1 | 0 | 40 | 6 |
| number | 182 | 86.3% (81.3% to 91.2%) | 25 | 0 | 182 | 5 |
| issueDate | 181 | 96.1% (93.4% to 98.9%) | 7 | 0 | 181 | 19 |
| dueDate | 123 | 91.1% (85.4% to 95.9%) | 11 | 0 | 123 | 4 |
| poNumber | 67 | 94.0% (88.1% to 98.5%) | 4 | 0 | 67 | 6 |
| periodStart | 17 | 14 of 17, too few to print | 3 | 0 | 17 | 1 |
| periodEnd | 17 | 14 of 17, too few to print | 3 | 0 | 17 | 1 |
| currency | 134 | 89.6% (84.3% to 94.8%) | 14 | 0 | 134 | 2 |
| subtotal | 213 | 92.5% (88.7% to 95.8%) | 16 | 0 | 146 | 10 |
| discount | 40 | 87.5% (77.5% to 97.5%) | 5 | 0 | 35 | 0 |
| taxRate | 117 | 90.6% (84.6% to 95.7%) | 11 | 0 | 117 | 2 |
| tax | 198 | 89.9% (85.4% to 93.9%) | 20 | 0 | 151 | 12 |
| serviceCharge | 13 | 10 of 13, too few to print | 3 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 90.3% (86.4% to 93.5%) | 27 | 0 | 181 | 7 |
| amountDue | 80 | 86.3% (78.8% to 92.5%) | 11 | 0 | 80 | 3 |
| bankAccount | 78 | 66 of 78, too few to print | 12 | 0 | 78 | 5 |
| lineItems.description | 1163 | 91.8% (88.6% to 94.9%) | 95 | 0 | 1163 | 161 |
| lineItems.quantity | 1456 | 90.3% (87.5% to 92.7%) | 141 | 0 | 1246 | 8 |
| lineItems.unitPrice | 1243 | 91.6% (88.6% to 94.8%) | 105 | 0 | 1193 | 61 |
| lineItems.discount | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 91.2% (82.3% to 97.8%) | 30 | 0 | 339 | 42 |
| lineItems.amount | 1476 | 87.1% (83.6% to 90.2%) | 189 | 1 | 1256 | 68 |
| all values | 8296 | 90.1% (89.9% to 90.3%) | | | 7583 | 524 |

- Invented: 4738 of 4741 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 1.3%, Wilson).
- Documents accepted: 297 of 300; of them not wholly right: 100.0% (98.7% to 100.0%, Wilson).
- Coverage: 100.0% (100.0% to 100.0%); error among accepted values: 9.9% (9.7% to 10.1%); silent error over all values: 9.9% (9.6% to 10.1%).
- With what is made up counted in: faults among accepted values 42.7% (41.1% to 44.4%); silent error over all values 67.0% (63.0% to 72.2%). Printed and left out without a word: 1 of 8296. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 25.
- Rows: 981 right of 1542 on the paper and 1542 given (precision 0.6362, recall 0.6362, F1 0.6362); 1 invented; cells 90.1% (89.8% to 90.4%).
- Calibration: 8295 values with a confidence, 0 without; ECE 0.0987 over 1 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 97.6% (93.6% to 100.0%, approximate) | 1 | 0 | 42 | 8 |
| supplierTaxId | 32 | 93.8% (87.5% to 100.0%, approximate) | 2 | 0 | 32 | 16 |
| supplierAddress | 34 | 97.1% (92.3% to 100.0%, approximate) | 1 | 0 | 34 | 16 |
| buyerName | 36 | 88.9% (80.8% to 95.7%, approximate) | 4 | 0 | 36 | 9 |
| buyerTaxId | 21 | 85.7% (70.0% to 100.0%, approximate) | 3 | 0 | 21 | 5 |
| buyerAddress | 32 | 78.1% (67.9% to 86.7%, approximate) | 7 | 0 | 32 | 13 |
| series | 10 | 9 of 10, too few to print | 1 | 0 | 10 | 5 |
| number | 43 | 81.4% (67.4% to 93.0%) | 8 | 0 | 43 | 5 |
| issueDate | 39 | 97.4% (92.3% to 100.0%) | 1 | 0 | 39 | 11 |
| dueDate | 24 | 95.8% (87.5% to 100.0%) | 1 | 0 | 24 | 4 |
| poNumber | 19 | 17 of 19, too few to print | 2 | 0 | 19 | 6 |
| periodStart | 5 | 4 of 5, too few to print | 1 | 0 | 5 | 1 |
| periodEnd | 5 | 4 of 5, too few to print | 1 | 0 | 5 | 1 |
| currency | 43 | 93.0% (86.1% to 100.0%) | 3 | 0 | 43 | 2 |
| subtotal | 37 | 97.3% (91.9% to 100.0%) | 1 | 0 | 37 | 8 |
| discount | 8 | 6 of 8, too few to print | 2 | 0 | 8 | 0 |
| taxRate | 36 | 94.4% (86.1% to 100.0%) | 2 | 0 | 36 | 2 |
| tax | 41 | 92.7% (82.9% to 100.0%) | 3 | 0 | 41 | 9 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 43 | 93.0% (83.7% to 100.0%) | 3 | 0 | 43 | 7 |
| amountDue | 25 | 84.0% (68.0% to 96.0%) | 4 | 0 | 25 | 3 |
| bankAccount | 23 | 19 of 23, too few to print | 4 | 0 | 23 | 5 |
| lineItems.description | 320 | 86.9% (79.6% to 94.0%) | 42 | 0 | 320 | 109 |
| lineItems.quantity | 398 | 89.2% (81.7% to 95.2%) | 43 | 0 | 398 | 8 |
| lineItems.unitPrice | 354 | 91.8% (87.2% to 97.0%) | 29 | 0 | 354 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 92.9% (76.0% to 100.0%) | 7 | 0 | 99 | 42 |
| lineItems.amount | 374 | 91.7% (86.6% to 95.6%) | 31 | 0 | 374 | 55 |
| all values | 2143 | 90.3% (89.9% to 90.9%) | | | 2143 | 402 |

- Invented: 1174 of 1174 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 50 of 50; of them not wholly right: 100.0% (92.9% to 100.0%, Wilson).
- Coverage: 100.0% (99.8% to 100.0%, Wilson); error among accepted values: 9.7% (9.1% to 10.1%); silent error over all values: 9.7% (9.1% to 10.2%).
- With what is made up counted in: faults among accepted values 41.6% (38.2% to 45.6%); silent error over all values 64.4% (56.5% to 75.9%). Printed and left out without a word: 0 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 14.
- Rows: 274 right of 426 on the paper and 426 given (precision 0.6432, recall 0.6432, F1 0.6432); 0 invented; cells 90.2% (89.5% to 91.0%).
- Calibration: 2143 values with a confidence, 0 without; ECE 0.0966 over 1 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 89.4% (81.4% to 100.0%, approximate) | 5 | 0 | 47 | 3 |
| supplierTaxId | 47 | 83.0% (68.6% to 93.2%, approximate) | 8 | 0 | 47 | 0 |
| supplierAddress | 48 | 95.8% (89.7% to 100.0%, approximate) | 2 | 0 | 48 | 2 |
| buyerName | 44 | 90.9% (82.0% to 98.0%, approximate) | 4 | 0 | 44 | 1 |
| buyerTaxId | 28 | 89.3% (79.2% to 96.5%, approximate) | 3 | 0 | 28 | 0 |
| buyerAddress | 43 | 81.4% (66.0% to 97.3%, approximate) | 8 | 0 | 43 | 2 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| number | 47 | 89.4% (80.8% to 97.9%) | 5 | 0 | 47 | 0 |
| issueDate | 48 | 93.8% (85.4% to 100.0%) | 3 | 0 | 48 | 2 |
| dueDate | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| poNumber | 20 | 90.0% (75.0% to 100.0%) | 2 | 0 | 20 | 0 |
| periodStart | 6 | 5 of 6, too few to print | 1 | 0 | 6 | 0 |
| periodEnd | 6 | 5 of 6, too few to print | 1 | 0 | 6 | 0 |
| currency | 45 | 86.7% (75.6% to 95.6%) | 6 | 0 | 45 | 0 |
| subtotal | 45 | 91.1% (82.2% to 97.8%) | 4 | 0 | 45 | 0 |
| discount | 14 | 13 of 14, too few to print | 1 | 0 | 14 | 0 |
| taxRate | 39 | 89.7% (79.5% to 97.4%) | 4 | 0 | 39 | 0 |
| tax | 50 | 84.0% (74.0% to 94.0%) | 8 | 0 | 50 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 94.0% (88.0% to 100.0%) | 3 | 0 | 50 | 0 |
| amountDue | 27 | 88.9% (74.1% to 100.0%) | 3 | 0 | 27 | 0 |
| bankAccount | 27 | 25 of 27, too few to print | 2 | 0 | 27 | 0 |
| lineItems.description | 430 | 92.3% (87.3% to 97.0%) | 33 | 0 | 430 | 10 |
| lineItems.quantity | 414 | 92.0% (87.0% to 96.7%) | 33 | 0 | 414 | 0 |
| lineItems.unitPrice | 414 | 90.1% (84.9% to 95.0%) | 41 | 0 | 414 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 93.5% (81.7% to 100.0%) | 8 | 0 | 123 | 0 |
| lineItems.amount | 440 | 84.5% (76.7% to 92.1%) | 68 | 0 | 440 | 0 |
| all values | 2544 | 89.9% (89.7% to 90.2%) | | | 2544 | 20 |

- Invented: 1221 of 1221 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 50 of 50; of them not wholly right: 100.0% (92.9% to 100.0%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%, Wilson); error among accepted values: 10.1% (9.8% to 10.3%); silent error over all values: 10.1% (9.8% to 10.3%).
- With what is made up counted in: faults among accepted values 39.2% (36.7% to 42.5%); silent error over all values 58.1% (51.5% to 65.3%). Printed and left out without a word: 0 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 2.
- Rows: 257 right of 440 on the paper and 440 given (precision 0.5841, recall 0.5841, F1 0.5841); 0 invented; cells 90.0% (89.6% to 90.4%).
- Calibration: 2544 values with a confidence, 0 without; ECE 0.1006 over 1 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 93.5% (84.1% to 98.6%, approximate) | 3 | 0 | 46 | 4 |
| supplierTaxId | 46 | 93.5% (84.9% to 98.3%, approximate) | 3 | 0 | 46 | 2 |
| supplierAddress | 41 | 85.4% (75.0% to 100.0%, approximate) | 6 | 0 | 41 | 9 |
| buyerName | 43 | 93.0% (85.4% to 98.0%, approximate) | 3 | 0 | 43 | 3 |
| buyerTaxId | 30 | 96.7% (88.5% to 100.0%, approximate) | 1 | 0 | 30 | 1 |
| buyerAddress | 39 | 79.5% (64.1% to 94.6%, approximate) | 8 | 0 | 39 | 7 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| number | 48 | 87.5% (79.2% to 95.8%) | 6 | 0 | 48 | 0 |
| issueDate | 44 | 95.5% (88.6% to 100.0%) | 2 | 0 | 44 | 6 |
| dueDate | 28 | 92.9% (82.1% to 100.0%) | 2 | 0 | 28 | 0 |
| poNumber | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| periodStart | 6 | 5 of 6, too few to print | 1 | 0 | 6 | 0 |
| periodEnd | 6 | 5 of 6, too few to print | 1 | 0 | 6 | 0 |
| currency | 46 | 89.1% (78.3% to 97.8%) | 5 | 0 | 46 | 0 |
| subtotal | 44 | 86.4% (77.3% to 95.5%) | 6 | 0 | 44 | 2 |
| discount | 7 | 5 of 7, too few to print | 2 | 0 | 7 | 0 |
| taxRate | 42 | 88.1% (76.2% to 97.6%) | 5 | 0 | 42 | 0 |
| tax | 47 | 97.9% (93.6% to 100.0%) | 1 | 0 | 47 | 3 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 86.0% (76.0% to 94.0%) | 7 | 0 | 50 | 0 |
| amountDue | 28 | 85.7% (71.4% to 96.4%) | 4 | 0 | 28 | 0 |
| bankAccount | 28 | 22 of 28, too few to print | 6 | 0 | 28 | 0 |
| lineItems.description | 413 | 95.2% (90.6% to 98.6%) | 20 | 0 | 413 | 42 |
| lineItems.quantity | 434 | 88.9% (85.0% to 93.0%) | 48 | 0 | 434 | 0 |
| lineItems.unitPrice | 425 | 92.9% (86.2% to 98.4%) | 30 | 0 | 425 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 102 of 117, too few to print | 15 | 0 | 117 | 0 |
| lineItems.amount | 442 | 85.3% (80.2% to 90.3%) | 65 | 0 | 442 | 13 |
| all values | 2537 | 90.1% (89.9% to 90.4%) | | | 2537 | 102 |

- Invented: 1237 of 1237 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 50 of 50; of them not wholly right: 100.0% (92.9% to 100.0%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%, Wilson); error among accepted values: 9.9% (9.6% to 10.1%); silent error over all values: 9.9% (9.6% to 10.1%).
- With what is made up counted in: faults among accepted values 39.4% (36.6% to 42.8%); silent error over all values 58.6% (51.5% to 66.5%). Printed and left out without a word: 0 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 9.
- Rows: 277 right of 455 on the paper and 455 given (precision 0.6088, recall 0.6088, F1 0.6088); 0 invented; cells 90.3% (89.9% to 90.7%).
- Calibration: 2537 values with a confidence, 0 without; ECE 0.0985 over 1 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 86.0% (75.0% to 94.1%, approximate) | 7 | 0 | 50 | 0 |
| supplierTaxId | 7 | 6 of 7, too few to print | 1 | 0 | 7 | 0 |
| supplierAddress | 43 | 88.4% (83.7% to 93.2%, approximate) | 5 | 0 | 43 | 0 |
| buyerName | 38 | 97.4% (92.1% to 100.0%) | 1 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 86.4% (77.3% to 95.5%) | 6 | 0 | 44 | 0 |
| issueDate | 50 | 98.0% (92.0% to 100.0%) | 1 | 0 | 50 | 0 |
| dueDate | 44 | 81.8% (70.5% to 93.2%) | 8 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 87 | 94.3% (89.7% to 98.9%) | 5 | 0 | 20 | 0 |
| discount | 11 | 11 of 11, too few to print | 0 | 0 | 6 | 0 |
| tax | 60 | 86.7% (76.7% to 95.0%) | 8 | 0 | 13 | 0 |
| serviceCharge | 13 | 10 of 13, too few to print | 3 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 89.7% (83.8% to 94.8%) | 14 | 0 | 38 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 91.9% (88.4% to 95.1%) | 17 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 90.0% (81.5% to 97.7%) | 5 | 0 | 0 | 0 |
| lineItems.discount | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 220 | 88.2% (84.4% to 92.0%) | 25 | 1 | 0 | 0 |
| all values | 1072 | 90.0% (89.0% to 91.0%) | | | 359 | 0 |

- Invented: 1106 of 1109 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 147 of 150; of them not wholly right: 100.0% (97.5% to 100.0%, Wilson).
- Coverage: 99.9% (99.7% to 100.0%); error among accepted values: 9.9% (8.9% to 10.9%); silent error over all values: 9.9% (9.0% to 10.9%).
- With what is made up counted in: faults among accepted values 55.8% (54.1% to 57.4%); silent error over all values 1216 of 1072, too few to print. Printed and left out without a word: 1 of 1072. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 173 right of 221 on the paper and 221 given (precision 0.7828, recall 0.7828, F1 0.7828); 1 invented; cells 90.1% (88.2% to 91.8%).
- Calibration: 1071 values with a confidence, 0 without; ECE 0.099 over 1 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 94.0% (88.1% to 98.5%) | 4 | 0 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 47 | 87.2% (76.6% to 95.7%) | 6 | 0 | 0 | 0 |
| serviceCharge | 13 | 10 of 13, too few to print | 3 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 89.8% (83.7% to 94.9%) | 10 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 91.9% (88.3% to 95.2%) | 17 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 90.0% (82.0% to 97.7%) | 5 | 0 | 0 | 0 |
| lineItems.discount | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 220 | 88.2% (84.2% to 91.9%) | 25 | 1 | 0 | 0 |
| all values | 713 | 90.0% (88.7% to 91.2%) | | | 0 | 0 |

- Invented: 765 of 768 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 3.7%, Wilson).
- Documents accepted: 97 of 100; of them not wholly right: 100.0% (96.2% to 100.0%, Wilson).
- Coverage: 99.9% (99.6% to 100.0%); error among accepted values: 9.8% (8.5% to 11.1%); silent error over all values: 9.8% (8.6% to 11.1%).
- With what is made up counted in: faults among accepted values 56.7% (54.9% to 58.5%); silent error over all values 839 of 713, too few to print. Printed and left out without a word: 1 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 173 right of 221 on the paper and 221 given (precision 0.7828, recall 0.7828, F1 0.7828); 1 invented; cells 90.1% (88.3% to 91.9%).
- Calibration: 712 values with a confidence, 0 without; ECE 0.0983 over 1 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 86.0% (75.0% to 95.8%, approximate) | 7 | 0 | 50 | 0 |
| supplierTaxId | 7 | 6 of 7, too few to print | 1 | 0 | 7 | 0 |
| supplierAddress | 43 | 88.4% (83.7% to 93.0%, approximate) | 5 | 0 | 43 | 0 |
| buyerName | 38 | 97.4% (92.1% to 100.0%) | 1 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 86.4% (75.0% to 95.5%) | 6 | 0 | 44 | 0 |
| issueDate | 50 | 98.0% (94.0% to 100.0%) | 1 | 0 | 50 | 0 |
| dueDate | 44 | 81.8% (70.5% to 93.2%) | 8 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 20 | 95.0% (85.0% to 100.0%) | 1 | 0 | 20 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| tax | 13 | 11 of 13, too few to print | 2 | 0 | 13 | 0 |
| total | 38 | 89.5% (79.0% to 97.4%) | 4 | 0 | 38 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 90.0% (88.3% to 91.6%) | | | 359 | 0 |

- Invented: 341 of 341 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 50 of 50; of them not wholly right: 100.0% (92.9% to 100.0%, Wilson).
- Coverage: 100.0% (98.9% to 100.0%, Wilson); error among accepted values: 10.0% (8.3% to 11.6%); silent error over all values: 10.0% (8.4% to 11.7%).
- With what is made up counted in: faults among accepted values 53.9% (50.9% to 57.0%); silent error over all values 377 of 359, too few to print. Printed and left out without a word: 0 of 359. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 359 values with a confidence, 0 without; ECE 0.1003 over 1 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 93.3% (88.7% to 97.8%, approximate) | 9 | 0 | 135 | 15 |
| supplierTaxId | 125 | 89.6% (85.7% to 92.8%, approximate) | 13 | 0 | 125 | 18 |
| supplierAddress | 123 | 92.7% (85.6% to 100.0%, approximate) | 9 | 0 | 123 | 27 |
| buyerName | 123 | 91.1% (87.5% to 93.8%, approximate) | 11 | 0 | 123 | 13 |
| buyerTaxId | 79 | 91.1% (85.1% to 96.3%, approximate) | 7 | 0 | 79 | 6 |
| buyerAddress | 114 | 79.8% (72.5% to 88.2%, approximate) | 23 | 0 | 114 | 22 |
| series | 40 | 97.5% (92.5% to 100.0%) | 1 | 0 | 40 | 6 |
| number | 138 | 86.2% (80.4% to 92.0%) | 19 | 0 | 138 | 5 |
| issueDate | 131 | 95.4% (91.6% to 98.5%) | 6 | 0 | 131 | 19 |
| dueDate | 79 | 96.2% (91.1% to 100.0%) | 3 | 0 | 79 | 4 |
| poNumber | 61 | 93.4% (85.3% to 98.4%) | 4 | 0 | 61 | 6 |
| periodStart | 17 | 14 of 17, too few to print | 3 | 0 | 17 | 1 |
| periodEnd | 17 | 14 of 17, too few to print | 3 | 0 | 17 | 1 |
| currency | 134 | 89.6% (83.6% to 94.8%) | 14 | 0 | 134 | 2 |
| subtotal | 126 | 91.3% (85.7% to 96.0%) | 11 | 0 | 126 | 10 |
| discount | 29 | 82.8% (69.0% to 96.5%) | 5 | 0 | 29 | 0 |
| taxRate | 117 | 90.6% (84.6% to 95.7%) | 11 | 0 | 117 | 2 |
| tax | 138 | 91.3% (86.2% to 95.7%) | 12 | 0 | 138 | 12 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 143 | 90.9% (86.0% to 95.8%) | 13 | 0 | 143 | 7 |
| amountDue | 80 | 86.3% (77.5% to 92.5%) | 11 | 0 | 80 | 3 |
| bankAccount | 78 | 66 of 78, too few to print | 12 | 0 | 78 | 5 |
| lineItems.description | 1163 | 91.8% (88.6% to 94.7%) | 95 | 0 | 1163 | 161 |
| lineItems.quantity | 1246 | 90.0% (86.6% to 93.1%) | 124 | 0 | 1246 | 8 |
| lineItems.unitPrice | 1193 | 91.6% (88.4% to 94.7%) | 100 | 0 | 1193 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 91.2% (82.2% to 97.6%) | 30 | 0 | 339 | 42 |
| lineItems.amount | 1256 | 86.9% (82.8% to 90.3%) | 164 | 0 | 1256 | 68 |
| all values | 7224 | 90.1% (89.9% to 90.3%) | | | 7224 | 524 |

- Invented: 3632 of 3632 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 150 of 150; of them not wholly right: 100.0% (97.5% to 100.0%, Wilson).
- Coverage: 100.0% (100.0% to 100.0%, Wilson); error among accepted values: 9.9% (9.6% to 10.1%); silent error over all values: 9.9% (9.7% to 10.1%).
- With what is made up counted in: faults among accepted values 40.0% (38.2% to 41.9%); silent error over all values 60.1% (55.7% to 64.9%). Printed and left out without a word: 0 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 25.
- Rows: 808 right of 1321 on the paper and 1321 given (precision 0.6117, recall 0.6117, F1 0.6117); 0 invented; cells 90.1% (89.9% to 90.4%).
- Calibration: 7224 values with a confidence, 0 without; ECE 0.0987 over 1 non-empty bins.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 87.4% (78.0% to 94.6%) | 12 | 0 | 95 | 6 |
| supplierTaxId | 82 | 95.1% (90.0% to 100.0%) | 4 | 0 | 82 | 8 |
| supplierAddress | 84 | 88.1% (79.4% to 95.0%) | 10 | 0 | 84 | 14 |
| buyerName | 91 | 93.4% (87.8% to 98.5%) | 6 | 0 | 91 | 6 |
| buyerTaxId | 42 | 90.5% (80.0% to 100.0%, approximate) | 4 | 0 | 42 | 4 |
| buyerAddress | 62 | 87.1% (77.4% to 93.8%, approximate) | 8 | 0 | 62 | 13 |
| series | 24 | 91.7% (79.2% to 100.0%) | 2 | 0 | 24 | 1 |
| number | 99 | 90.9% (84.9% to 96.0%) | 9 | 0 | 99 | 3 |
| issueDate | 98 | 90.8% (84.7% to 95.9%) | 9 | 0 | 98 | 10 |
| dueDate | 47 | 85.1% (74.5% to 93.6%) | 7 | 0 | 47 | 3 |
| poNumber | 45 | 93.3% (84.4% to 100.0%) | 3 | 0 | 45 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 8 of 11, too few to print | 3 | 0 | 11 | 0 |
| currency | 64 | 89.1% (81.3% to 96.9%) | 7 | 0 | 64 | 1 |
| subtotal | 114 | 86.8% (80.7% to 92.1%) | 15 | 0 | 86 | 6 |
| discount | 21 | 90.5% (76.2% to 100.0%) | 2 | 0 | 16 | 1 |
| taxRate | 57 | 93.0% (86.0% to 98.3%) | 4 | 0 | 57 | 3 |
| tax | 102 | 91.2% (85.3% to 96.1%) | 9 | 0 | 86 | 8 |
| serviceCharge | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 135 | 93.3% (88.9% to 97.0%) | 9 | 0 | 96 | 3 |
| amountDue | 46 | 87.0% (76.1% to 95.7%) | 6 | 0 | 46 | 3 |
| bankAccount | 41 | 39 of 41, too few to print | 2 | 0 | 41 | 5 |
| lineItems.description | 681 | 86.2% (80.9% to 91.0%) | 94 | 0 | 681 | 100 |
| lineItems.quantity | 803 | 91.5% (86.4% to 95.6%) | 68 | 0 | 720 | 9 |
| lineItems.unitPrice | 704 | 86.5% (81.0% to 92.0%) | 95 | 0 | 685 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 94.3% (86.1% to 99.6%) | 15 | 0 | 263 | 38 |
| lineItems.amount | 837 | 93.4% (90.2% to 95.9%) | 53 | 2 | 734 | 47 |
| all values | 4666 | 90.2% (89.8% to 90.6%) | | | 4366 | 340 |

- Invented: 2575 of 2581 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 146 of 150; of them not wholly right: 100.0% (97.4% to 100.0%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%); error among accepted values: 9.8% (9.4% to 10.1%); silent error over all values: 9.8% (9.4% to 10.1%).
- With what is made up counted in: faults among accepted values 41.9% (39.6% to 44.8%); silent error over all values 65.1% (58.8% to 72.6%). Printed and left out without a word: 2 of 4666. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 14.
- Rows: 549 right of 876 on the paper and 876 given (precision 0.6267, recall 0.6267, F1 0.6267); 2 invented; cells 90.1% (89.6% to 90.5%).
- Calibration: 4664 values with a confidence, 0 without; ECE 0.0978 over 1 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 90.9% (75.0% to 100.0%, approximate) | 2 | 0 | 22 | 5 |
| supplierTaxId | 19 | 18 of 19, too few to print | 1 | 0 | 19 | 7 |
| supplierAddress | 21 | 85.7% (66.7% to 96.8%, approximate) | 3 | 0 | 21 | 6 |
| buyerName | 22 | 86.4% (68.2% to 100.0%, approximate) | 3 | 0 | 22 | 2 |
| buyerTaxId | 12 | 10 of 12, too few to print | 2 | 0 | 12 | 4 |
| buyerAddress | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 7 |
| series | 7 | 6 of 7, too few to print | 1 | 0 | 7 | 1 |
| number | 23 | 87.0% (73.9% to 100.0%) | 3 | 0 | 23 | 3 |
| issueDate | 22 | 86.4% (68.2% to 100.0%) | 3 | 0 | 22 | 5 |
| dueDate | 12 | 10 of 12, too few to print | 2 | 0 | 12 | 3 |
| poNumber | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 3 |
| periodStart | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| periodEnd | 3 | 2 of 3, too few to print | 1 | 0 | 3 | 0 |
| currency | 21 | 90.5% (76.2% to 100.0%) | 2 | 0 | 21 | 1 |
| subtotal | 18 | 18 of 18, too few to print | 0 | 0 | 18 | 6 |
| discount | 3 | 1 of 3, too few to print | 2 | 0 | 3 | 1 |
| taxRate | 16 | 14 of 16, too few to print | 2 | 0 | 16 | 3 |
| tax | 20 | 85.0% (70.0% to 100.0%) | 3 | 0 | 20 | 7 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 3 |
| amountDue | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| bankAccount | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| lineItems.description | 162 | 79.6% (68.6% to 90.2%) | 33 | 0 | 162 | 69 |
| lineItems.quantity | 209 | 91.4% (80.4% to 97.7%) | 18 | 0 | 209 | 9 |
| lineItems.unitPrice | 178 | 91.0% (83.9% to 98.4%) | 16 | 0 | 178 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 74 of 74, too few to print | 0 | 0 | 74 | 38 |
| lineItems.amount | 188 | 95.2% (88.2% to 99.2%) | 9 | 0 | 188 | 43 |
| all values | 1128 | 90.6% (89.5% to 91.6%) | | | 1128 | 274 |

- Invented: 600 of 600 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 12.5%, Wilson).
- Documents accepted: 27 of 27; of them not wholly right: 100.0% (87.5% to 100.0%, Wilson).
- Coverage: 100.0% (99.7% to 100.0%, Wilson); error among accepted values: 9.4% (8.5% to 10.4%); silent error over all values: 9.4% (8.4% to 10.4%).
- With what is made up counted in: faults among accepted values 40.9% (35.9% to 46.9%); silent error over all values 62.6% (51.3% to 80.9%). Printed and left out without a word: 0 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 9.
- Rows: 147 right of 223 on the paper and 223 given (precision 0.6592, recall 0.6592, F1 0.6592); 0 invented; cells 90.6% (89.3% to 91.8%).
- Calibration: 1128 values with a confidence, 0 without; ECE 0.094 over 1 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 88.5% (73.9% to 100.0%, approximate) | 3 | 0 | 26 | 1 |
| supplierTaxId | 26 | 96.2% (83.3% to 100.0%, approximate) | 1 | 0 | 26 | 0 |
| supplierAddress | 24 | 91.7% (76.9% to 100.0%, approximate) | 2 | 0 | 24 | 3 |
| buyerName | 23 | 95.7% (87.5% to 100.0%, approximate) | 1 | 0 | 23 | 1 |
| buyerTaxId | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| buyerAddress | 21 | 76.2% (57.9% to 93.8%, approximate) | 5 | 0 | 21 | 3 |
| series | 8 | 7 of 8, too few to print | 1 | 0 | 8 | 0 |
| number | 26 | 92.3% (80.8% to 100.0%) | 2 | 0 | 26 | 0 |
| issueDate | 25 | 92.0% (80.0% to 100.0%) | 2 | 0 | 25 | 2 |
| dueDate | 15 | 13 of 15, too few to print | 2 | 0 | 15 | 0 |
| poNumber | 14 | 13 of 14, too few to print | 1 | 0 | 14 | 0 |
| periodStart | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| periodEnd | 4 | 3 of 4, too few to print | 1 | 0 | 4 | 0 |
| currency | 20 | 85.0% (70.0% to 100.0%) | 3 | 0 | 20 | 0 |
| subtotal | 24 | 91.7% (79.2% to 100.0%) | 2 | 0 | 24 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| taxRate | 18 | 18 of 18, too few to print | 0 | 0 | 18 | 0 |
| tax | 27 | 92.6% (81.5% to 100.0%) | 2 | 0 | 27 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 27 | 88.9% (74.1% to 100.0%) | 3 | 0 | 27 | 0 |
| amountDue | 15 | 12 of 15, too few to print | 3 | 0 | 15 | 0 |
| bankAccount | 15 | 14 of 15, too few to print | 1 | 0 | 15 | 0 |
| lineItems.description | 283 | 87.6% (77.9% to 96.7%) | 35 | 0 | 283 | 11 |
| lineItems.quantity | 263 | 90.5% (79.1% to 98.3%) | 25 | 0 | 263 | 0 |
| lineItems.unitPrice | 263 | 87.8% (77.4% to 98.6%) | 32 | 0 | 263 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 125 of 135, too few to print | 10 | 0 | 135 | 0 |
| lineItems.amount | 294 | 91.8% (84.0% to 96.9%) | 24 | 0 | 294 | 0 |
| all values | 1620 | 90.1% (89.6% to 90.5%) | | | 1620 | 21 |

- Invented: 737 of 737 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 12.5%, Wilson).
- Documents accepted: 27 of 27; of them not wholly right: 100.0% (87.5% to 100.0%, Wilson).
- Coverage: 100.0% (99.8% to 100.0%, Wilson); error among accepted values: 9.9% (9.5% to 10.4%); silent error over all values: 9.9% (9.5% to 10.4%).
- With what is made up counted in: faults among accepted values 38.1% (33.2% to 43.8%); silent error over all values 55.4% (45.6% to 70.5%). Printed and left out without a word: 0 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 2.
- Rows: 168 right of 294 on the paper and 294 given (precision 0.5714, recall 0.5714, F1 0.5714); 0 invented; cells 89.8% (89.3% to 90.2%).
- Calibration: 1620 values with a confidence, 0 without; ECE 0.0994 over 1 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 86.2% (66.7% to 100.0%, approximate) | 4 | 0 | 29 | 0 |
| supplierTaxId | 26 | 96.2% (90.0% to 100.0%, approximate) | 1 | 0 | 26 | 1 |
| supplierAddress | 24 | 83.3% (63.6% to 95.7%, approximate) | 4 | 0 | 24 | 5 |
| buyerName | 24 | 95.8% (85.0% to 100.0%, approximate) | 1 | 0 | 24 | 3 |
| buyerTaxId | 16 | 14 of 16, too few to print | 2 | 0 | 16 | 0 |
| buyerAddress | 24 | 87.5% (74.1% to 96.7%, approximate) | 3 | 0 | 24 | 3 |
| series | 9 | 9 of 9, too few to print | 0 | 0 | 9 | 0 |
| number | 27 | 96.3% (88.9% to 100.0%) | 1 | 0 | 27 | 0 |
| issueDate | 26 | 92.3% (80.8% to 100.0%) | 2 | 0 | 26 | 3 |
| dueDate | 16 | 13 of 16, too few to print | 3 | 0 | 16 | 0 |
| poNumber | 15 | 14 of 15, too few to print | 1 | 0 | 15 | 1 |
| periodStart | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| periodEnd | 4 | 3 of 4, too few to print | 1 | 0 | 4 | 0 |
| currency | 23 | 91.3% (78.3% to 100.0%) | 2 | 0 | 23 | 0 |
| subtotal | 27 | 70.4% (51.8% to 85.2%) | 8 | 0 | 27 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 0 |
| taxRate | 23 | 91.3% (78.3% to 100.0%) | 2 | 0 | 23 | 0 |
| tax | 28 | 96.4% (89.3% to 100.0%) | 1 | 0 | 28 | 1 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 29 | 93.1% (82.8% to 100.0%) | 2 | 0 | 29 | 0 |
| amountDue | 16 | 14 of 16, too few to print | 2 | 0 | 16 | 0 |
| bankAccount | 16 | 15 of 16, too few to print | 1 | 0 | 16 | 0 |
| lineItems.description | 236 | 89.0% (83.8% to 94.4%) | 26 | 0 | 236 | 20 |
| lineItems.quantity | 248 | 93.5% (86.5% to 97.9%) | 16 | 0 | 248 | 0 |
| lineItems.unitPrice | 244 | 80.7% (72.3% to 88.4%) | 47 | 0 | 244 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 49 of 54, too few to print | 5 | 0 | 54 | 0 |
| lineItems.amount | 252 | 96.4% (92.1% to 99.5%) | 9 | 0 | 252 | 4 |
| all values | 1445 | 90.0% (89.6% to 90.5%) | | | 1445 | 45 |

- Invented: 707 of 707 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 11.7%, Wilson).
- Documents accepted: 29 of 29; of them not wholly right: 100.0% (88.3% to 100.0%, Wilson).
- Coverage: 100.0% (99.7% to 100.0%, Wilson); error among accepted values: 10.0% (9.5% to 10.3%); silent error over all values: 10.0% (9.5% to 10.4%).
- With what is made up counted in: faults among accepted values 39.5% (36.8% to 42.7%); silent error over all values 58.9% (51.9% to 67.2%). Printed and left out without a word: 0 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 3.
- Rows: 153 right of 256 on the paper and 256 given (precision 0.5977, recall 0.5977, F1 0.5977); 0 invented; cells 90.0% (89.4% to 90.7%).
- Calibration: 1445 values with a confidence, 0 without; ECE 0.0997 over 1 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 3 | 0 | 18 | 0 |
| supplierTaxId | 11 | 10 of 11, too few to print | 1 | 0 | 11 | 0 |
| supplierAddress | 15 | 14 of 15, too few to print | 1 | 0 | 15 | 0 |
| buyerName | 22 | 95.5% (86.4% to 100.0%) | 1 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 87.0% (69.6% to 100.0%) | 3 | 0 | 23 | 0 |
| issueDate | 25 | 92.0% (80.0% to 100.0%) | 2 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 5 of 6, too few to print | 1 | 0 | 6 | 0 |
| subtotal | 45 | 88.9% (77.8% to 97.8%) | 5 | 0 | 17 | 0 |
| discount | 7 | 7 of 7, too few to print | 0 | 0 | 2 | 0 |
| tax | 27 | 88.9% (77.8% to 100.0%) | 3 | 0 | 11 | 0 |
| serviceCharge | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 55 | 92.7% (85.5% to 98.2%) | 4 | 0 | 16 | 0 |
| amountDue | 3 | 2 of 3, too few to print | 1 | 0 | 3 | 0 |
| lineItems.quantity | 83 | 89.2% (81.9% to 95.5%) | 9 | 0 | 0 | 0 |
| lineItems.unitPrice | 19 | 19 of 19, too few to print | 0 | 0 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 87.4% (81.5% to 93.3%) | 11 | 2 | 0 | 0 |
| all values | 473 | 90.1% (88.5% to 91.6%) | | | 173 | 0 |

- Invented: 531 of 537 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 5.4%, Wilson).
- Documents accepted: 63 of 67; of them not wholly right: 100.0% (94.3% to 100.0%, Wilson).
- Coverage: 99.6% (99.0% to 100.0%); error among accepted values: 9.6% (7.9% to 11.3%); silent error over all values: 9.5% (7.7% to 11.2%).
- With what is made up counted in: faults among accepted values 57.8% (54.9% to 60.8%); silent error over all values 584 of 473, too few to print. Printed and left out without a word: 2 of 473. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 81 right of 103 on the paper and 103 given (precision 0.7864, recall 0.7864, F1 0.7864); 2 invented; cells 89.3% (86.1% to 92.2%).
- Calibration: 471 values with a confidence, 0 without; ECE 0.0955 over 1 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 85.7% (71.4% to 96.4%) | 4 | 0 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 16 | 15 of 16, too few to print | 1 | 0 | 0 | 0 |
| serviceCharge | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 39 | 92.3% (82.0% to 100.0%) | 3 | 0 | 0 | 0 |
| lineItems.quantity | 83 | 89.2% (81.8% to 95.1%) | 9 | 0 | 0 | 0 |
| lineItems.unitPrice | 19 | 19 of 19, too few to print | 0 | 0 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 87.4% (81.4% to 92.8%) | 11 | 2 | 0 | 0 |
| all values | 300 | 90.0% (87.9% to 92.0%) | | | 0 | 0 |

- Invented: 357 of 363 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 8.4%, Wilson).
- Documents accepted: 41 of 42; of them not wholly right: 100.0% (91.4% to 100.0%, Wilson).
- Coverage: 99.3% (98.4% to 100.0%); error among accepted values: 9.4% (7.1% to 11.7%); silent error over all values: 9.3% (7.1% to 11.6%).
- With what is made up counted in: faults among accepted values 59.3% (55.6% to 63.1%); silent error over all values 393 of 300, too few to print. Printed and left out without a word: 2 of 300. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 81 right of 103 on the paper and 103 given (precision 0.7864, recall 0.7864, F1 0.7864); 2 invented; cells 89.3% (86.0% to 92.3%).
- Calibration: 298 values with a confidence, 0 without; ECE 0.094 over 1 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 3 | 0 | 18 | 0 |
| supplierTaxId | 11 | 10 of 11, too few to print | 1 | 0 | 11 | 0 |
| supplierAddress | 15 | 14 of 15, too few to print | 1 | 0 | 15 | 0 |
| buyerName | 22 | 95.5% (86.4% to 100.0%) | 1 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 87.0% (73.9% to 100.0%) | 3 | 0 | 23 | 0 |
| issueDate | 25 | 92.0% (80.0% to 100.0%) | 2 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 5 of 6, too few to print | 1 | 0 | 6 | 0 |
| subtotal | 17 | 16 of 17, too few to print | 1 | 0 | 17 | 0 |
| discount | 2 | 2 of 2, too few to print | 0 | 0 | 2 | 0 |
| tax | 11 | 9 of 11, too few to print | 2 | 0 | 11 | 0 |
| total | 16 | 15 of 16, too few to print | 1 | 0 | 16 | 0 |
| amountDue | 3 | 2 of 3, too few to print | 1 | 0 | 3 | 0 |
| all values | 173 | 90.2% (87.8% to 92.8%) | | | 173 | 0 |

- Invented: 174 of 174 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 13.3%, Wilson).
- Documents accepted: 22 of 25; of them not wholly right: 100.0% (85.1% to 100.0%, Wilson).
- Coverage: 100.0% (97.8% to 100.0%, Wilson); error among accepted values: 9.8% (7.2% to 12.4%); silent error over all values: 9.8% (7.1% to 12.3%).
- With what is made up counted in: faults among accepted values 55.0% (50.9% to 59.7%); silent error over all values 191 of 173, too few to print. Printed and left out without a word: 0 of 173. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 173 values with a confidence, 0 without; ECE 0.0983 over 1 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 88.3% (76.3% to 96.6%, approximate) | 9 | 0 | 77 | 6 |
| supplierTaxId | 71 | 95.8% (90.8% to 100.0%, approximate) | 3 | 0 | 71 | 8 |
| supplierAddress | 69 | 87.0% (76.5% to 94.4%, approximate) | 9 | 0 | 69 | 14 |
| buyerName | 69 | 92.8% (86.7% to 98.6%, approximate) | 5 | 0 | 69 | 6 |
| buyerTaxId | 42 | 90.5% (80.0% to 100.0%, approximate) | 4 | 0 | 42 | 4 |
| buyerAddress | 62 | 87.1% (78.0% to 94.4%, approximate) | 8 | 0 | 62 | 13 |
| series | 24 | 91.7% (79.2% to 100.0%) | 2 | 0 | 24 | 1 |
| number | 76 | 92.1% (85.5% to 97.4%) | 6 | 0 | 76 | 3 |
| issueDate | 73 | 90.4% (83.6% to 97.3%) | 7 | 0 | 73 | 10 |
| dueDate | 43 | 83.7% (72.1% to 93.0%) | 7 | 0 | 43 | 3 |
| poNumber | 39 | 94.9% (87.2% to 100.0%) | 2 | 0 | 39 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 8 of 11, too few to print | 3 | 0 | 11 | 0 |
| currency | 64 | 89.1% (81.3% to 95.3%) | 7 | 0 | 64 | 1 |
| subtotal | 69 | 85.5% (76.8% to 92.8%) | 10 | 0 | 69 | 6 |
| discount | 14 | 12 of 14, too few to print | 2 | 0 | 14 | 1 |
| taxRate | 57 | 93.0% (86.0% to 98.3%) | 4 | 0 | 57 | 3 |
| tax | 75 | 92.0% (85.3% to 97.3%) | 6 | 0 | 75 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 93.8% (87.5% to 98.8%) | 5 | 0 | 80 | 3 |
| amountDue | 43 | 88.4% (79.1% to 97.7%) | 5 | 0 | 43 | 3 |
| bankAccount | 41 | 39 of 41, too few to print | 2 | 0 | 41 | 5 |
| lineItems.description | 681 | 86.2% (81.0% to 91.2%) | 94 | 0 | 681 | 100 |
| lineItems.quantity | 720 | 91.8% (86.5% to 96.1%) | 59 | 0 | 720 | 9 |
| lineItems.unitPrice | 685 | 86.1% (80.6% to 91.2%) | 95 | 0 | 685 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 94.3% (86.1% to 99.5%) | 15 | 0 | 263 | 38 |
| lineItems.amount | 734 | 94.3% (90.9% to 97.0%) | 42 | 0 | 734 | 47 |
| all values | 4193 | 90.2% (89.8% to 90.6%) | | | 4193 | 340 |

- Invented: 2044 of 2044 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 4.4%, Wilson).
- Documents accepted: 83 of 83; of them not wholly right: 100.0% (95.6% to 100.0%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%, Wilson); error among accepted values: 9.8% (9.4% to 10.2%); silent error over all values: 9.8% (9.4% to 10.2%).
- With what is made up counted in: faults among accepted values 39.4% (36.7% to 42.1%); silent error over all values 58.5% (52.3% to 65.8%). Printed and left out without a word: 0 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 14.
- Rows: 468 right of 773 on the paper and 773 given (precision 0.6054, recall 0.6054, F1 0.6054); 0 invented; cells 90.1% (89.7% to 90.6%).
- Calibration: 4193 values with a confidence, 0 without; ECE 0.098 over 1 non-empty bins.
