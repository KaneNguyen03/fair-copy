# extractor B, test

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 90.5% (82.3% to 95.9%) | 8 | 1 | 86 | 6 |
| supplierTaxId | 82 | 91.5% (78.1% to 98.9%) | 6 | 1 | 73 | 8 |
| supplierAddress | 84 | 65.5% (39.3% to 81.8%) | 27 | 2 | 40 | 14 |
| buyerName | 91 | 75.8% (55.7% to 90.9%) | 22 | 0 | 68 | 6 |
| buyerTaxId | 42 | 92.9% (86.7% to 100.0%, approximate) | 3 | 0 | 39 | 4 |
| buyerAddress | 62 | 62.9% (38.7% to 78.5%, approximate) | 22 | 1 | 28 | 13 |
| series | 24 | 66.7% (45.8% to 83.3%) | 8 | 0 | 16 | 1 |
| number | 99 | 93.9% (88.9% to 98.0%) | 5 | 1 | 93 | 3 |
| issueDate | 98 | 99.0% (96.9% to 100.0%) | 0 | 1 | 74 | 10 |
| dueDate | 47 | 95.7% (89.4% to 100.0%) | 0 | 2 | 45 | 3 |
| poNumber | 45 | 88.9% (77.8% to 97.8%) | 1 | 4 | 39 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| currency | 64 | 98.4% (95.3% to 100.0%) | 0 | 1 | 63 | 1 |
| subtotal | 114 | 91.2% (86.0% to 96.5%) | 7 | 3 | 20 | 6 |
| discount | 21 | 90.5% (76.2% to 100.0%) | 2 | 0 | 0 | 1 |
| taxRate | 57 | 98.2% (94.7% to 100.0%) | 0 | 1 | 56 | 3 |
| tax | 102 | 89.2% (83.3% to 95.1%) | 9 | 2 | 26 | 8 |
| serviceCharge | 6 | 2 of 6, too few to print | 4 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 135 | 88.9% (83.7% to 94.1%) | 12 | 3 | 23 | 3 |
| amountDue | 46 | 97.8% (93.5% to 100.0%) | 0 | 1 | 0 | 3 |
| bankAccount | 41 | 32 of 41, too few to print | 2 | 7 | 32 | 5 |
| lineItems.description | 681 | 89.7% (81.1% to 95.5%) | 64 | 6 | 611 | 100 |
| lineItems.quantity | 803 | 94.4% (87.1% to 98.9%) | 4 | 41 | 680 | 9 |
| lineItems.unitPrice | 704 | 97.7% (95.3% to 99.4%) | 4 | 12 | 316 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 99.6% (98.9% to 100.0%) | 0 | 1 | 262 | 38 |
| lineItems.amount | 837 | 94.7% (90.3% to 97.7%) | 15 | 29 | 352 | 47 |
| all values | 4666 | 92.6% (90.0% to 94.8%) | | | 3064 | 340 |

- Invented: 538 of 2581 fields the paper does not print.
- Whole documents right: 10.0% (5.3% to 15.3%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 65 of 4666. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 734 right of 876 on the paper and 882 given (precision 0.8322, recall 0.8379, F1 0.835); 31 invented; cells 94.6% (91.9% to 97.1%).
- Calibration: 0 values with a confidence, 4546 without; ECE none over 0 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 86.4% (68.4% to 100.0%, approximate) | 2 | 1 | 19 | 5 |
| supplierTaxId | 19 | 18 of 19, too few to print | 1 | 0 | 18 | 7 |
| supplierAddress | 21 | 57.1% (20.0% to 80.0%, approximate) | 8 | 1 | 9 | 6 |
| buyerName | 22 | 68.2% (35.3% to 96.2%, approximate) | 7 | 0 | 15 | 2 |
| buyerTaxId | 12 | 11 of 12, too few to print | 1 | 0 | 11 | 4 |
| buyerAddress | 17 | 9 of 17, too few to print | 7 | 1 | 8 | 7 |
| series | 7 | 6 of 7, too few to print | 1 | 0 | 6 | 1 |
| number | 23 | 91.3% (78.3% to 100.0%) | 1 | 1 | 21 | 3 |
| issueDate | 22 | 95.5% (86.4% to 100.0%) | 0 | 1 | 13 | 5 |
| dueDate | 12 | 11 of 12, too few to print | 0 | 1 | 11 | 3 |
| poNumber | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 3 |
| periodStart | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| periodEnd | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| currency | 21 | 95.2% (85.7% to 100.0%) | 0 | 1 | 20 | 1 |
| subtotal | 18 | 14 of 18, too few to print | 3 | 1 | 5 | 6 |
| discount | 3 | 2 of 3, too few to print | 1 | 0 | 0 | 1 |
| taxRate | 16 | 15 of 16, too few to print | 0 | 1 | 15 | 3 |
| tax | 20 | 90.0% (75.0% to 100.0%) | 1 | 1 | 6 | 7 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 24 | 87.5% (70.8% to 100.0%) | 2 | 1 | 6 | 3 |
| amountDue | 12 | 11 of 12, too few to print | 0 | 1 | 0 | 3 |
| bankAccount | 10 | 8 of 10, too few to print | 0 | 2 | 8 | 5 |
| lineItems.description | 162 | 85.8% (69.9% to 94.9%) | 19 | 4 | 139 | 69 |
| lineItems.quantity | 209 | 83.3% (64.0% to 99.4%) | 1 | 34 | 173 | 9 |
| lineItems.unitPrice | 178 | 95.5% (84.9% to 100.0%) | 1 | 7 | 89 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 73 of 74, too few to print | 0 | 1 | 73 | 38 |
| lineItems.amount | 188 | 91.5% (77.6% to 99.3%) | 5 | 11 | 90 | 43 |
| all values | 1128 | 88.3% (80.5% to 93.7%) | | | 771 | 274 |

- Invented: 90 of 600 fields the paper does not print.
- Whole documents right: 11.1% (0.0% to 25.9%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 35 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 160 right of 223 on the paper and 215 given (precision 0.7442, recall 0.7175, F1 0.7306); 0 invented; cells 89.8% (82.6% to 95.4%).
- Calibration: 0 values with a confidence, 1057 without; ECE none over 0 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 92.3% (77.8% to 100.0%, approximate) | 2 | 0 | 24 | 1 |
| supplierTaxId | 26 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 0 |
| supplierAddress | 24 | 75.0% (37.5% to 93.9%, approximate) | 6 | 0 | 11 | 3 |
| buyerName | 23 | 78.3% (50.0% to 95.8%, approximate) | 5 | 0 | 18 | 1 |
| buyerTaxId | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| buyerAddress | 21 | 76.2% (46.7% to 92.3%, approximate) | 5 | 0 | 10 | 3 |
| series | 8 | 5 of 8, too few to print | 3 | 0 | 5 | 0 |
| number | 26 | 88.5% (76.9% to 100.0%) | 3 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 16 | 2 |
| dueDate | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| poNumber | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| periodStart | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| periodEnd | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| currency | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 20 | 0 |
| subtotal | 24 | 91.7% (79.2% to 100.0%) | 1 | 1 | 6 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| taxRate | 18 | 18 of 18, too few to print | 0 | 0 | 18 | 0 |
| tax | 27 | 96.3% (88.9% to 100.0%) | 1 | 0 | 7 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 27 | 88.9% (74.1% to 100.0%) | 2 | 1 | 7 | 0 |
| amountDue | 15 | 15 of 15, too few to print | 0 | 0 | 0 | 0 |
| bankAccount | 15 | 13 of 15, too few to print | 0 | 2 | 13 | 0 |
| lineItems.description | 283 | 97.2% (92.3% to 100.0%) | 7 | 1 | 275 | 11 |
| lineItems.quantity | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 262 | 0 |
| lineItems.unitPrice | 263 | 99.2% (97.4% to 100.0%) | 2 | 0 | 122 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 135 of 135, too few to print | 0 | 0 | 135 | 0 |
| lineItems.amount | 294 | 98.3% (95.8% to 99.7%) | 3 | 2 | 150 | 0 |
| all values | 1620 | 97.1% (94.6% to 98.6%) | | | 1199 | 21 |

- Invented: 138 of 737 fields the paper does not print.
- Whole documents right: 14.8% (3.7% to 29.6%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 4 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 282 right of 294 on the paper and 293 given (precision 0.9625, recall 0.9592, F1 0.9608); 0 invented; cells 98.8% (97.1% to 99.7%).
- Calibration: 0 values with a confidence, 1613 without; ECE none over 0 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 89.7% (75.0% to 97.8%, approximate) | 3 | 0 | 26 | 0 |
| supplierTaxId | 26 | 96.2% (88.5% to 100.0%, approximate) | 1 | 0 | 24 | 1 |
| supplierAddress | 24 | 66.7% (31.3% to 90.0%, approximate) | 8 | 0 | 12 | 5 |
| buyerName | 24 | 75.0% (50.0% to 93.3%, approximate) | 6 | 0 | 18 | 3 |
| buyerTaxId | 16 | 14 of 16, too few to print | 2 | 0 | 14 | 0 |
| buyerAddress | 24 | 58.3% (37.5% to 75.0%, approximate) | 10 | 0 | 10 | 3 |
| series | 9 | 5 of 9, too few to print | 4 | 0 | 5 | 0 |
| number | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| issueDate | 26 | 100.0% (87.1% to 100.0%, Wilson) | 0 | 0 | 20 | 3 |
| dueDate | 16 | 15 of 16, too few to print | 0 | 1 | 15 | 0 |
| poNumber | 15 | 14 of 15, too few to print | 1 | 0 | 14 | 1 |
| periodStart | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| periodEnd | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| currency | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| subtotal | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 9 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| taxRate | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| tax | 28 | 96.4% (89.3% to 100.0%) | 1 | 0 | 10 | 1 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 29 | 100.0% (88.3% to 100.0%, Wilson) | 0 | 0 | 10 | 0 |
| amountDue | 16 | 16 of 16, too few to print | 0 | 0 | 0 | 0 |
| bankAccount | 16 | 11 of 16, too few to print | 2 | 3 | 11 | 0 |
| lineItems.description | 236 | 83.5% (65.1% to 96.6%) | 38 | 1 | 197 | 20 |
| lineItems.quantity | 248 | 99.2% (97.9% to 100.0%) | 1 | 1 | 245 | 0 |
| lineItems.unitPrice | 244 | 99.2% (98.3% to 100.0%) | 1 | 1 | 105 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 54 of 54, too few to print | 0 | 0 | 54 | 0 |
| lineItems.amount | 252 | 98.8% (97.5% to 100.0%) | 2 | 1 | 112 | 4 |
| all values | 1445 | 93.9% (90.2% to 96.7%) | | | 992 | 45 |

- Invented: 98 of 707 fields the paper does not print.
- Whole documents right: 6.9% (0.0% to 17.2%).
- Documents accepted: 0 of 29; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 6 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 215 right of 256 on the paper and 256 given (precision 0.8398, recall 0.8398, F1 0.8398); 1 invented; cells 95.6% (90.8% to 98.9%).
- Calibration: 0 values with a confidence, 1437 without; ECE none over 0 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 17 of 18, too few to print | 1 | 0 | 17 | 0 |
| supplierTaxId | 11 | 6 of 11, too few to print | 4 | 1 | 5 | 0 |
| supplierAddress | 15 | 9 of 15, too few to print | 5 | 1 | 8 | 0 |
| buyerName | 22 | 81.8% (68.2% to 95.5%) | 4 | 0 | 17 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 95.7% (87.0% to 100.0%) | 1 | 0 | 22 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 2 of 6, too few to print | 0 | 4 | 1 | 0 |
| subtotal | 45 | 91.1% (82.2% to 97.8%) | 3 | 1 | 0 | 0 |
| discount | 7 | 6 of 7, too few to print | 1 | 0 | 0 | 0 |
| tax | 27 | 74.1% (59.3% to 88.9%) | 6 | 1 | 3 | 0 |
| serviceCharge | 6 | 2 of 6, too few to print | 4 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 55 | 83.6% (72.7% to 92.7%) | 8 | 1 | 0 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 83 | 90.4% (80.3% to 97.4%) | 2 | 6 | 0 | 0 |
| lineItems.unitPrice | 19 | 15 of 19, too few to print | 0 | 4 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 80.6% (61.6% to 95.1%) | 5 | 15 | 0 | 0 |
| all values | 473 | 83.5% (76.1% to 89.5%) | | | 102 | 0 |

- Invented: 212 of 537 fields the paper does not print.
- Whole documents right: 9.0% (3.0% to 16.4%).
- Documents accepted: 0 of 67; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.8%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.8%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.8%, Wilson). Printed and left out without a word: 20 of 473. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 77 right of 103 on the paper and 118 given (precision 0.6525, recall 0.7476, F1 0.6968); 30 invented; cells 84.4% (72.4% to 93.8%).
- Calibration: 0 values with a confidence, 439 without; ECE none over 0 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 89.3% (75.0% to 100.0%) | 2 | 1 | 0 | 0 |
| discount | 5 | 4 of 5, too few to print | 1 | 0 | 0 | 0 |
| tax | 16 | 9 of 16, too few to print | 6 | 1 | 0 | 0 |
| serviceCharge | 6 | 2 of 6, too few to print | 4 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 39 | 76.9% (64.1% to 89.7%) | 8 | 1 | 0 | 0 |
| lineItems.quantity | 83 | 90.4% (80.6% to 97.5%) | 2 | 6 | 0 | 0 |
| lineItems.unitPrice | 19 | 15 of 19, too few to print | 0 | 4 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 80.6% (63.2% to 94.8%) | 5 | 15 | 0 | 0 |
| all values | 300 | 81.3% (70.7% to 90.8%) | | | 0 | 0 |

- Invented: 161 of 363 fields the paper does not print.
- Whole documents right: 9.5% (2.4% to 19.1%).
- Documents accepted: 0 of 42; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.3%, Wilson). Printed and left out without a word: 15 of 300. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 77 right of 103 on the paper and 118 given (precision 0.6525, recall 0.7476, F1 0.6968); 30 invented; cells 84.4% (71.6% to 93.7%).
- Calibration: 0 values with a confidence, 272 without; ECE none over 0 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 17 of 18, too few to print | 1 | 0 | 17 | 0 |
| supplierTaxId | 11 | 6 of 11, too few to print | 4 | 1 | 5 | 0 |
| supplierAddress | 15 | 9 of 15, too few to print | 5 | 1 | 8 | 0 |
| buyerName | 22 | 81.8% (63.6% to 95.5%) | 4 | 0 | 17 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 95.7% (87.0% to 100.0%) | 1 | 0 | 22 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 2 of 6, too few to print | 0 | 4 | 1 | 0 |
| subtotal | 17 | 16 of 17, too few to print | 1 | 0 | 0 | 0 |
| discount | 2 | 2 of 2, too few to print | 0 | 0 | 0 | 0 |
| tax | 11 | 11 of 11, too few to print | 0 | 0 | 3 | 0 |
| total | 16 | 16 of 16, too few to print | 0 | 0 | 0 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| all values | 173 | 87.3% (81.7% to 91.8%) | | | 102 | 0 |

- Invented: 51 of 174 fields the paper does not print.
- Whole documents right: 8.0% (0.0% to 20.0%).
- Documents accepted: 0 of 25; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 2.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 2.2%, Wilson). Printed and left out without a word: 5 of 173. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 167 without; ECE none over 0 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 89.6% (77.8% to 95.8%, approximate) | 7 | 1 | 69 | 6 |
| supplierTaxId | 71 | 97.2% (92.3% to 100.0%, approximate) | 2 | 0 | 68 | 8 |
| supplierAddress | 69 | 66.7% (31.9% to 86.5%, approximate) | 22 | 1 | 32 | 14 |
| buyerName | 69 | 73.9% (47.2% to 92.2%, approximate) | 18 | 0 | 51 | 6 |
| buyerTaxId | 42 | 92.9% (86.8% to 97.9%, approximate) | 3 | 0 | 39 | 4 |
| buyerAddress | 62 | 62.9% (40.0% to 78.5%, approximate) | 22 | 1 | 28 | 13 |
| series | 24 | 66.7% (45.8% to 83.3%) | 8 | 0 | 16 | 1 |
| number | 76 | 93.4% (86.8% to 98.7%) | 4 | 1 | 71 | 3 |
| issueDate | 73 | 98.6% (94.5% to 100.0%) | 0 | 1 | 49 | 10 |
| dueDate | 43 | 95.3% (88.4% to 100.0%) | 0 | 2 | 41 | 3 |
| poNumber | 39 | 97.4% (92.3% to 100.0%) | 1 | 0 | 38 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| currency | 64 | 98.4% (95.3% to 100.0%) | 0 | 1 | 63 | 1 |
| subtotal | 69 | 91.3% (84.1% to 97.1%) | 4 | 2 | 20 | 6 |
| discount | 14 | 13 of 14, too few to print | 1 | 0 | 0 | 1 |
| taxRate | 57 | 98.2% (94.7% to 100.0%) | 0 | 1 | 56 | 3 |
| tax | 75 | 94.7% (89.3% to 98.7%) | 3 | 1 | 23 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 92.5% (86.3% to 97.5%) | 4 | 2 | 23 | 3 |
| amountDue | 43 | 97.7% (93.0% to 100.0%) | 0 | 1 | 0 | 3 |
| bankAccount | 41 | 32 of 41, too few to print | 2 | 7 | 32 | 5 |
| lineItems.description | 681 | 89.7% (81.1% to 95.5%) | 64 | 6 | 611 | 100 |
| lineItems.quantity | 720 | 94.9% (87.0% to 99.7%) | 2 | 35 | 680 | 9 |
| lineItems.unitPrice | 685 | 98.2% (95.9% to 99.7%) | 4 | 8 | 316 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 99.6% (98.9% to 100.0%) | 0 | 1 | 262 | 38 |
| lineItems.amount | 734 | 96.7% (93.7% to 98.8%) | 10 | 14 | 352 | 47 |
| all values | 4193 | 93.6% (90.6% to 95.9%) | | | 2962 | 340 |

- Invented: 326 of 2044 fields the paper does not print.
- Whole documents right: 10.8% (4.8% to 18.1%).
- Documents accepted: 0 of 83; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 45 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 657 right of 773 on the paper and 764 given (precision 0.8599, recall 0.8499, F1 0.8549); 1 invented; cells 95.3% (92.5% to 97.7%).
- Calibration: 0 values with a confidence, 4107 without; ECE none over 0 non-empty bins.
