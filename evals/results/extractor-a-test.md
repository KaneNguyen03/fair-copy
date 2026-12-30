# extractor A, test

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 55.8% (25.8% to 84.3%) | 39 | 3 | 53 | 6 |
| supplierTaxId | 82 | 87.8% (71.0% to 97.3%) | 2 | 8 | 71 | 8 |
| supplierAddress | 84 | 32.1% (11.4% to 61.0%) | 52 | 5 | 27 | 14 |
| buyerName | 91 | 72.5% (49.4% to 90.5%) | 22 | 3 | 66 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 61.3% (32.7% to 80.9%, approximate) | 21 | 3 | 38 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 99 | 85.9% (78.8% to 91.9%) | 13 | 1 | 85 | 3 |
| issueDate | 98 | 100.0% (96.2% to 100.0%, Wilson) | 0 | 0 | 98 | 10 |
| dueDate | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| poNumber | 45 | 97.8% (93.3% to 100.0%) | 0 | 1 | 44 | 4 |
| periodStart | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| periodEnd | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| currency | 64 | 93.8% (87.5% to 98.4%) | 0 | 4 | 59 | 1 |
| subtotal | 114 | 91.2% (86.0% to 96.5%) | 3 | 7 | 80 | 6 |
| discount | 21 | 95.2% (85.7% to 100.0%) | 1 | 0 | 15 | 1 |
| taxRate | 57 | 98.2% (94.7% to 100.0%) | 0 | 1 | 56 | 3 |
| tax | 102 | 94.1% (89.2% to 98.0%) | 4 | 2 | 82 | 8 |
| serviceCharge | 6 | 3 of 6, too few to print | 0 | 3 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 135 | 91.1% (85.9% to 95.6%) | 4 | 8 | 86 | 3 |
| amountDue | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 46 | 3 |
| bankAccount | 41 | 39 of 41, too few to print | 0 | 2 | 39 | 5 |
| lineItems.description | 681 | 82.8% (72.9% to 90.1%) | 116 | 1 | 564 | 100 |
| lineItems.quantity | 803 | 91.8% (87.1% to 95.4%) | 1 | 65 | 694 | 9 |
| lineItems.unitPrice | 704 | 97.3% (95.1% to 98.8%) | 0 | 19 | 669 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 98.9% (95.8% to 100.0%) | 0 | 3 | 260 | 38 |
| lineItems.amount | 837 | 95.3% (91.1% to 98.0%) | 5 | 34 | 724 | 47 |
| all values | 4666 | 90.2% (87.4% to 92.6%) | | | 3989 | 340 |

- Invented: 20 of 2581 fields the paper does not print.
- Whole documents right: 23.3% (16.7% to 30.0%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 161 of 4666. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 671 right of 876 on the paper and 879 given (precision 0.7634, recall 0.766, F1 0.7647); 35 invented; cells 92.6% (89.3% to 94.9%).
- Calibration: 0 values with a confidence, 4491 without; ECE none over 0 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 54.5% (9.1% to 91.7%, approximate) | 10 | 0 | 12 | 5 |
| supplierTaxId | 19 | 18 of 19, too few to print | 0 | 1 | 17 | 7 |
| supplierAddress | 21 | 19.0% (0.0% to 54.5%, approximate) | 15 | 2 | 4 | 6 |
| buyerName | 22 | 54.5% (22.2% to 82.6%, approximate) | 7 | 3 | 12 | 2 |
| buyerTaxId | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 4 |
| buyerAddress | 17 | 8 of 17, too few to print | 7 | 2 | 8 | 7 |
| series | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 1 |
| number | 23 | 82.6% (65.2% to 95.7%) | 3 | 1 | 19 | 3 |
| issueDate | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 5 |
| dueDate | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| poNumber | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 3 |
| periodStart | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| periodEnd | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| currency | 21 | 85.7% (71.4% to 100.0%) | 0 | 3 | 17 | 1 |
| subtotal | 18 | 17 of 18, too few to print | 0 | 1 | 17 | 6 |
| discount | 3 | 3 of 3, too few to print | 0 | 0 | 2 | 1 |
| taxRate | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 3 |
| tax | 20 | 95.0% (85.0% to 100.0%) | 0 | 1 | 18 | 7 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 24 | 83.3% (66.7% to 95.8%) | 1 | 3 | 20 | 3 |
| amountDue | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| bankAccount | 10 | 9 of 10, too few to print | 0 | 1 | 9 | 5 |
| lineItems.description | 162 | 73.5% (47.6% to 90.0%) | 43 | 0 | 119 | 69 |
| lineItems.quantity | 209 | 92.3% (81.8% to 100.0%) | 0 | 16 | 193 | 9 |
| lineItems.unitPrice | 178 | 97.8% (92.9% to 100.0%) | 0 | 4 | 174 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 71 of 74, too few to print | 0 | 3 | 71 | 38 |
| lineItems.amount | 188 | 97.9% (94.0% to 99.6%) | 1 | 3 | 184 | 43 |
| all values | 1128 | 88.4% (82.2% to 92.8%) | | | 993 | 274 |

- Invented: 1 of 600 fields the paper does not print.
- Whole documents right: 11.1% (0.0% to 22.2%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 40 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 164 right of 223 on the paper and 219 given (precision 0.7489, recall 0.7354, F1 0.7421); 1 invented; cells 91.4% (84.1% to 95.6%).
- Calibration: 0 values with a confidence, 1084 without; ECE none over 0 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 46.2% (10.3% to 77.1%, approximate) | 14 | 0 | 12 | 1 |
| supplierTaxId | 26 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 0 |
| supplierAddress | 24 | 25.0% (0.0% to 62.5%, approximate) | 18 | 0 | 6 | 3 |
| buyerName | 23 | 69.6% (31.6% to 92.9%, approximate) | 7 | 0 | 16 | 1 |
| buyerTaxId | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| buyerAddress | 21 | 76.2% (42.9% to 96.0%, approximate) | 5 | 0 | 16 | 3 |
| series | 8 | 8 of 8, too few to print | 0 | 0 | 8 | 0 |
| number | 26 | 76.9% (61.5% to 92.3%) | 6 | 0 | 20 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 2 |
| dueDate | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| poNumber | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| periodStart | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| periodEnd | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| currency | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 20 | 0 |
| subtotal | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| taxRate | 18 | 18 of 18, too few to print | 0 | 0 | 18 | 0 |
| tax | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| amountDue | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| bankAccount | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| lineItems.description | 283 | 88.3% (71.6% to 97.8%) | 33 | 0 | 250 | 11 |
| lineItems.quantity | 263 | 99.6% (98.6% to 100.0%) | 0 | 1 | 262 | 0 |
| lineItems.unitPrice | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 135 of 135, too few to print | 0 | 0 | 135 | 0 |
| lineItems.amount | 294 | 100.0% (98.7% to 100.0%, Wilson) | 0 | 0 | 293 | 0 |
| all values | 1620 | 94.8% (90.3% to 97.4%) | | | 1535 | 21 |

- Invented: 0 of 737 fields the paper does not print.
- Whole documents right: 22.2% (7.4% to 37.0%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 1 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 261 right of 294 on the paper and 294 given (precision 0.8878, recall 0.8878, F1 0.8878); 0 invented; cells 97.3% (93.5% to 99.4%).
- Calibration: 0 values with a confidence, 1619 without; ECE none over 0 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 48.3% (12.5% to 86.7%, approximate) | 15 | 0 | 14 | 0 |
| supplierTaxId | 26 | 96.2% (88.6% to 100.0%, approximate) | 0 | 1 | 25 | 1 |
| supplierAddress | 24 | 20.8% (0.0% to 48.1%, approximate) | 19 | 0 | 5 | 5 |
| buyerName | 24 | 66.7% (29.4% to 93.3%, approximate) | 8 | 0 | 16 | 3 |
| buyerTaxId | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| buyerAddress | 24 | 58.3% (27.8% to 81.5%, approximate) | 9 | 1 | 14 | 3 |
| series | 9 | 9 of 9, too few to print | 0 | 0 | 9 | 0 |
| number | 27 | 85.2% (70.4% to 96.3%) | 4 | 0 | 23 | 0 |
| issueDate | 26 | 100.0% (87.1% to 100.0%, Wilson) | 0 | 0 | 26 | 3 |
| dueDate | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| poNumber | 15 | 14 of 15, too few to print | 0 | 1 | 14 | 1 |
| periodStart | 4 | 3 of 4, too few to print | 0 | 1 | 3 | 0 |
| periodEnd | 4 | 3 of 4, too few to print | 0 | 1 | 3 | 0 |
| currency | 23 | 95.7% (87.0% to 100.0%) | 0 | 1 | 22 | 0 |
| subtotal | 27 | 96.3% (88.9% to 100.0%) | 1 | 0 | 26 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 0 |
| taxRate | 23 | 95.7% (87.0% to 100.0%) | 0 | 1 | 22 | 0 |
| tax | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 27 | 1 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 29 | 100.0% (88.3% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| amountDue | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| bankAccount | 16 | 15 of 16, too few to print | 0 | 1 | 15 | 0 |
| lineItems.description | 236 | 82.6% (67.9% to 91.7%) | 40 | 1 | 195 | 20 |
| lineItems.quantity | 248 | 96.4% (91.5% to 100.0%) | 0 | 9 | 239 | 0 |
| lineItems.unitPrice | 244 | 97.1% (93.8% to 100.0%) | 0 | 7 | 232 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 54 of 54, too few to print | 0 | 0 | 54 | 0 |
| lineItems.amount | 252 | 98.4% (96.0% to 100.0%) | 0 | 4 | 247 | 4 |
| all values | 1445 | 91.3% (86.7% to 95.2%) | | | 1312 | 45 |

- Invented: 0 of 707 fields the paper does not print.
- Whole documents right: 6.9% (0.0% to 17.2%).
- Documents accepted: 0 of 29; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 24 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 203 right of 256 on the paper and 255 given (precision 0.7961, recall 0.793, F1 0.7945); 0 invented; cells 94.1% (89.2% to 97.7%).
- Calibration: 0 values with a confidence, 1416 without; ECE none over 0 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 0 | 3 | 15 | 0 |
| supplierTaxId | 11 | 3 of 11, too few to print | 2 | 6 | 3 | 0 |
| supplierAddress | 15 | 12 of 15, too few to print | 0 | 3 | 12 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 45 | 82.2% (71.1% to 93.3%) | 2 | 6 | 13 | 0 |
| discount | 7 | 6 of 7, too few to print | 1 | 0 | 2 | 0 |
| tax | 27 | 81.5% (66.7% to 96.3%) | 4 | 1 | 10 | 0 |
| serviceCharge | 6 | 3 of 6, too few to print | 0 | 3 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 55 | 85.5% (76.4% to 94.5%) | 3 | 5 | 11 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| lineItems.quantity | 83 | 51.8% (37.6% to 67.9%) | 1 | 39 | 0 | 0 |
| lineItems.unitPrice | 19 | 11 of 19, too few to print | 0 | 8 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 69.9% (52.2% to 88.2%) | 4 | 27 | 0 | 0 |
| all values | 473 | 75.1% (67.2% to 82.5%) | | | 149 | 0 |

- Invented: 19 of 537 fields the paper does not print.
- Whole documents right: 35.8% (25.4% to 47.8%).
- Documents accepted: 0 of 67; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.8%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.8%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.8%, Wilson). Printed and left out without a word: 96 of 473. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 43 right of 103 on the paper and 111 given (precision 0.3874, recall 0.4175, F1 0.4019); 34 invented; cells 61.5% (48.4% to 74.4%).
- Calibration: 0 values with a confidence, 372 without; ECE none over 0 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 71.4% (53.6% to 89.3%) | 2 | 6 | 0 | 0 |
| discount | 5 | 4 of 5, too few to print | 1 | 0 | 0 | 0 |
| tax | 16 | 11 of 16, too few to print | 4 | 1 | 0 | 0 |
| serviceCharge | 6 | 3 of 6, too few to print | 0 | 3 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 39 | 79.5% (66.7% to 92.3%) | 3 | 5 | 0 | 0 |
| lineItems.quantity | 83 | 51.8% (37.3% to 68.1%) | 1 | 39 | 0 | 0 |
| lineItems.unitPrice | 19 | 11 of 19, too few to print | 0 | 8 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 69.9% (51.4% to 87.5%) | 4 | 27 | 0 | 0 |
| all values | 300 | 65.3% (54.3% to 75.3%) | | | 0 | 0 |

- Invented: 5 of 363 fields the paper does not print.
- Whole documents right: 33.3% (19.1% to 47.6%).
- Documents accepted: 0 of 42; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.3%, Wilson). Printed and left out without a word: 84 of 300. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 43 right of 103 on the paper and 111 given (precision 0.3874, recall 0.4175, F1 0.4019); 34 invented; cells 61.5% (48.7% to 74.2%).
- Calibration: 0 values with a confidence, 211 without; ECE none over 0 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 0 | 3 | 15 | 0 |
| supplierTaxId | 11 | 3 of 11, too few to print | 2 | 6 | 3 | 0 |
| supplierAddress | 15 | 12 of 15, too few to print | 0 | 3 | 12 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 17 | 17 of 17, too few to print | 0 | 0 | 13 | 0 |
| discount | 2 | 2 of 2, too few to print | 0 | 0 | 2 | 0 |
| tax | 11 | 11 of 11, too few to print | 0 | 0 | 10 | 0 |
| total | 16 | 16 of 16, too few to print | 0 | 0 | 11 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| all values | 173 | 91.9% (87.6% to 95.7%) | | | 149 | 0 |

- Invented: 14 of 174 fields the paper does not print.
- Whole documents right: 40.0% (20.0% to 60.0%).
- Documents accepted: 0 of 25; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 2.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 2.2%, Wilson). Printed and left out without a word: 12 of 173. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 161 without; ECE none over 0 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 49.4% (12.0% to 83.6%, approximate) | 39 | 0 | 38 | 6 |
| supplierTaxId | 71 | 97.2% (92.7% to 100.0%, approximate) | 0 | 2 | 68 | 8 |
| supplierAddress | 69 | 21.7% (3.3% to 52.0%, approximate) | 52 | 2 | 15 | 14 |
| buyerName | 69 | 63.8% (31.0% to 86.4%, approximate) | 22 | 3 | 44 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 61.3% (36.2% to 82.3%, approximate) | 21 | 3 | 38 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 76 | 81.6% (72.4% to 89.5%) | 13 | 1 | 62 | 3 |
| issueDate | 73 | 100.0% (95.0% to 100.0%, Wilson) | 0 | 0 | 73 | 10 |
| dueDate | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| poNumber | 39 | 97.4% (92.3% to 100.0%) | 0 | 1 | 38 | 4 |
| periodStart | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| periodEnd | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| currency | 64 | 93.8% (87.5% to 98.4%) | 0 | 4 | 59 | 1 |
| subtotal | 69 | 97.1% (92.8% to 100.0%) | 1 | 1 | 67 | 6 |
| discount | 14 | 14 of 14, too few to print | 0 | 0 | 13 | 1 |
| taxRate | 57 | 98.2% (94.7% to 100.0%) | 0 | 1 | 56 | 3 |
| tax | 75 | 98.7% (96.0% to 100.0%) | 0 | 1 | 72 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 95.0% (90.0% to 98.8%) | 1 | 3 | 75 | 3 |
| amountDue | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| bankAccount | 41 | 39 of 41, too few to print | 0 | 2 | 39 | 5 |
| lineItems.description | 681 | 82.8% (72.7% to 90.3%) | 116 | 1 | 564 | 100 |
| lineItems.quantity | 720 | 96.4% (92.7% to 99.1%) | 0 | 26 | 694 | 9 |
| lineItems.unitPrice | 685 | 98.4% (96.8% to 99.6%) | 0 | 11 | 669 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 98.9% (95.8% to 100.0%) | 0 | 3 | 260 | 38 |
| lineItems.amount | 734 | 98.9% (97.7% to 99.7%) | 1 | 7 | 724 | 47 |
| all values | 4193 | 91.9% (89.4% to 94.3%) | | | 3840 | 340 |

- Invented: 1 of 2044 fields the paper does not print.
- Whole documents right: 13.3% (6.0% to 20.5%).
- Documents accepted: 0 of 83; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 65 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 628 right of 773 on the paper and 768 given (precision 0.8177, recall 0.8124, F1 0.8151); 1 invented; cells 94.6% (92.2% to 96.8%).
- Calibration: 0 values with a confidence, 4119 without; ECE none over 0 non-empty bins.
