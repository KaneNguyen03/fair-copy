# oracle words, our rules, test

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 72.6% (43.2% to 97.2%) | 23 | 3 | 69 | 6 |
| supplierTaxId | 82 | 90.2% (72.6% to 100.0%) | 2 | 6 | 74 | 8 |
| supplierAddress | 84 | 81.0% (53.3% to 100.0%) | 11 | 5 | 68 | 14 |
| buyerName | 91 | 96.7% (89.1% to 100.0%) | 3 | 0 | 88 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 95.2% (83.3% to 100.0%, approximate) | 3 | 0 | 59 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 99 | 89.9% (83.8% to 96.0%) | 10 | 0 | 89 | 3 |
| issueDate | 98 | 99.0% (96.9% to 100.0%) | 1 | 0 | 97 | 10 |
| dueDate | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| poNumber | 45 | 88.9% (80.0% to 97.8%) | 0 | 5 | 40 | 4 |
| periodStart | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| periodEnd | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| currency | 64 | 100.0% (94.3% to 100.0%, Wilson) | 0 | 0 | 64 | 1 |
| subtotal | 114 | 95.6% (91.2% to 99.1%) | 1 | 4 | 82 | 6 |
| discount | 21 | 95.2% (85.7% to 100.0%) | 1 | 0 | 16 | 1 |
| taxRate | 57 | 100.0% (93.7% to 100.0%, Wilson) | 0 | 0 | 57 | 3 |
| tax | 102 | 98.0% (95.1% to 100.0%) | 1 | 1 | 85 | 8 |
| serviceCharge | 6 | 4 of 6, too few to print | 0 | 2 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 135 | 96.3% (93.3% to 99.3%) | 1 | 4 | 90 | 3 |
| amountDue | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 46 | 3 |
| bankAccount | 41 | 41 of 41, too few to print | 0 | 0 | 41 | 5 |
| lineItems.description | 681 | 92.7% (85.5% to 97.5%) | 50 | 0 | 631 | 100 |
| lineItems.quantity | 803 | 99.6% (99.1% to 100.0%) | 0 | 3 | 720 | 9 |
| lineItems.unitPrice | 704 | 99.1% (97.9% to 99.9%) | 0 | 6 | 685 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 38 |
| lineItems.amount | 837 | 98.3% (95.4% to 99.9%) | 2 | 12 | 734 | 47 |
| all values | 4666 | 96.5% (95.0% to 97.8%) | | | 4231 | 340 |

- Invented: 20 of 2581 fields the paper does not print.
- Whole documents right: 55.3% (48.0% to 63.3%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 50 of 4666. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 807 right of 876 on the paper and 887 given (precision 0.9098, recall 0.9212, F1 0.9155); 23 invented; cells 97.8% (96.3% to 99.0%).
- Calibration: 0 values with a confidence, 4613 without; ECE none over 0 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 77.3% (33.3% to 100.0%, approximate) | 5 | 0 | 17 | 5 |
| supplierTaxId | 19 | 19 of 19, too few to print | 0 | 0 | 19 | 7 |
| supplierAddress | 21 | 90.5% (62.5% to 100.0%, approximate) | 2 | 0 | 19 | 6 |
| buyerName | 22 | 95.5% (87.0% to 100.0%, approximate) | 1 | 0 | 21 | 2 |
| buyerTaxId | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 4 |
| buyerAddress | 17 | 16 of 17, too few to print | 1 | 0 | 16 | 7 |
| series | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 1 |
| number | 23 | 91.3% (78.3% to 100.0%) | 2 | 0 | 21 | 3 |
| issueDate | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 5 |
| dueDate | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| poNumber | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 3 |
| periodStart | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| periodEnd | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| currency | 21 | 100.0% (84.5% to 100.0%, Wilson) | 0 | 0 | 21 | 1 |
| subtotal | 18 | 18 of 18, too few to print | 0 | 0 | 18 | 6 |
| discount | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 1 |
| taxRate | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 3 |
| tax | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 20 | 7 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 24 | 95.8% (87.5% to 100.0%) | 1 | 0 | 23 | 3 |
| amountDue | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| bankAccount | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| lineItems.description | 162 | 90.7% (71.3% to 100.0%) | 15 | 0 | 147 | 69 |
| lineItems.quantity | 209 | 100.0% (98.2% to 100.0%, Wilson) | 0 | 0 | 209 | 9 |
| lineItems.unitPrice | 178 | 100.0% (97.9% to 100.0%, Wilson) | 0 | 0 | 178 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 74 of 74, too few to print | 0 | 0 | 74 | 38 |
| lineItems.amount | 188 | 100.0% (98.0% to 100.0%, Wilson) | 0 | 0 | 188 | 43 |
| all values | 1128 | 97.6% (94.6% to 99.6%) | | | 1101 | 274 |

- Invented: 1 of 600 fields the paper does not print.
- Whole documents right: 74.1% (55.6% to 88.9%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 0 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 208 right of 223 on the paper and 223 given (precision 0.9327, recall 0.9327, F1 0.9327); 0 invented; cells 98.2% (94.3% to 100.0%).
- Calibration: 0 values with a confidence, 1128 without; ECE none over 0 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 69.2% (31.3% to 100.0%, approximate) | 8 | 0 | 18 | 1 |
| supplierTaxId | 26 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 0 |
| supplierAddress | 24 | 79.2% (40.0% to 100.0%, approximate) | 5 | 0 | 19 | 3 |
| buyerName | 23 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 23 | 1 |
| buyerTaxId | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| buyerAddress | 21 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 21 | 3 |
| series | 8 | 8 of 8, too few to print | 0 | 0 | 8 | 0 |
| number | 26 | 84.6% (69.2% to 96.2%) | 4 | 0 | 22 | 0 |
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
| lineItems.description | 283 | 91.5% (76.4% to 100.0%) | 24 | 0 | 259 | 11 |
| lineItems.quantity | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 0 |
| lineItems.unitPrice | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 135 of 135, too few to print | 0 | 0 | 135 | 0 |
| lineItems.amount | 294 | 100.0% (98.7% to 100.0%, Wilson) | 0 | 0 | 294 | 0 |
| all values | 1620 | 97.5% (94.5% to 99.3%) | | | 1579 | 21 |

- Invented: 0 of 737 fields the paper does not print.
- Whole documents right: 66.7% (48.1% to 81.5%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 0 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 270 right of 294 on the paper and 294 given (precision 0.9184, recall 0.9184, F1 0.9184); 0 invented; cells 98.1% (94.8% to 100.0%).
- Calibration: 0 values with a confidence, 1620 without; ECE none over 0 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 65.5% (27.3% to 97.1%, approximate) | 10 | 0 | 19 | 0 |
| supplierTaxId | 26 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 1 |
| supplierAddress | 24 | 83.3% (50.0% to 100.0%, approximate) | 4 | 0 | 20 | 5 |
| buyerName | 24 | 91.7% (70.0% to 100.0%, approximate) | 2 | 0 | 22 | 3 |
| buyerTaxId | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| buyerAddress | 24 | 91.7% (71.4% to 100.0%, approximate) | 2 | 0 | 22 | 3 |
| series | 9 | 9 of 9, too few to print | 0 | 0 | 9 | 0 |
| number | 27 | 85.2% (70.4% to 96.3%) | 4 | 0 | 23 | 0 |
| issueDate | 26 | 96.2% (88.5% to 100.0%) | 1 | 0 | 25 | 3 |
| dueDate | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| poNumber | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| periodStart | 4 | 3 of 4, too few to print | 0 | 1 | 3 | 0 |
| periodEnd | 4 | 3 of 4, too few to print | 0 | 1 | 3 | 0 |
| currency | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| subtotal | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 0 |
| taxRate | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| tax | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 28 | 1 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 29 | 100.0% (88.3% to 100.0%, Wilson) | 0 | 0 | 29 | 0 |
| amountDue | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| bankAccount | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| lineItems.description | 236 | 95.3% (85.4% to 100.0%) | 11 | 0 | 225 | 20 |
| lineItems.quantity | 248 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 248 | 0 |
| lineItems.unitPrice | 244 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 244 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 54 of 54, too few to print | 0 | 0 | 54 | 0 |
| lineItems.amount | 252 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 252 | 4 |
| all values | 1445 | 97.5% (95.7% to 99.0%) | | | 1409 | 45 |

- Invented: 0 of 707 fields the paper does not print.
- Whole documents right: 55.2% (34.5% to 72.4%).
- Documents accepted: 0 of 29; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 2 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 245 right of 256 on the paper and 256 given (precision 0.957, recall 0.957, F1 0.957); 0 invented; cells 98.9% (96.6% to 100.0%).
- Calibration: 0 values with a confidence, 1443 without; ECE none over 0 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 0 | 3 | 15 | 0 |
| supplierTaxId | 11 | 3 of 11, too few to print | 2 | 6 | 3 | 0 |
| supplierAddress | 15 | 10 of 15, too few to print | 0 | 5 | 10 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 1 of 6, too few to print | 0 | 5 | 1 | 0 |
| subtotal | 45 | 88.9% (77.8% to 97.8%) | 1 | 4 | 13 | 0 |
| discount | 7 | 6 of 7, too few to print | 1 | 0 | 2 | 0 |
| tax | 27 | 92.6% (81.5% to 100.0%) | 1 | 1 | 10 | 0 |
| serviceCharge | 6 | 4 of 6, too few to print | 0 | 2 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 55 | 92.7% (85.5% to 98.2%) | 0 | 4 | 11 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| lineItems.quantity | 83 | 96.4% (90.5% to 100.0%) | 0 | 3 | 0 | 0 |
| lineItems.unitPrice | 19 | 13 of 19, too few to print | 0 | 6 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 86.4% (67.0% to 98.9%) | 2 | 12 | 0 | 0 |
| all values | 473 | 87.7% (80.9% to 93.0%) | | | 142 | 0 |

- Invented: 19 of 537 fields the paper does not print.
- Whole documents right: 43.3% (31.3% to 55.2%).
- Documents accepted: 0 of 67; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.8%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.8%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.8%, Wilson). Printed and left out without a word: 48 of 473. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 84 right of 103 on the paper and 114 given (precision 0.7368, recall 0.8155, F1 0.7742); 23 invented; cells 88.8% (76.3% to 96.8%).
- Calibration: 0 values with a confidence, 422 without; ECE none over 0 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 82.1% (67.9% to 96.4%) | 1 | 4 | 0 | 0 |
| discount | 5 | 4 of 5, too few to print | 1 | 0 | 0 | 0 |
| tax | 16 | 14 of 16, too few to print | 1 | 1 | 0 | 0 |
| serviceCharge | 6 | 4 of 6, too few to print | 0 | 2 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 39 | 89.7% (79.5% to 97.4%) | 0 | 4 | 0 | 0 |
| lineItems.quantity | 83 | 96.4% (91.1% to 100.0%) | 0 | 3 | 0 | 0 |
| lineItems.unitPrice | 19 | 13 of 19, too few to print | 0 | 6 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 86.4% (69.0% to 98.2%) | 2 | 12 | 0 | 0 |
| all values | 300 | 87.7% (77.4% to 95.6%) | | | 0 | 0 |

- Invented: 5 of 363 fields the paper does not print.
- Whole documents right: 54.8% (40.5% to 71.4%).
- Documents accepted: 0 of 42; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.3%, Wilson). Printed and left out without a word: 29 of 300. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 84 right of 103 on the paper and 114 given (precision 0.7368, recall 0.8155, F1 0.7742); 23 invented; cells 88.8% (77.3% to 96.8%).
- Calibration: 0 values with a confidence, 268 without; ECE none over 0 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 0 | 3 | 15 | 0 |
| supplierTaxId | 11 | 3 of 11, too few to print | 2 | 6 | 3 | 0 |
| supplierAddress | 15 | 10 of 15, too few to print | 0 | 5 | 10 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 1 of 6, too few to print | 0 | 5 | 1 | 0 |
| subtotal | 17 | 17 of 17, too few to print | 0 | 0 | 13 | 0 |
| discount | 2 | 2 of 2, too few to print | 0 | 0 | 2 | 0 |
| tax | 11 | 11 of 11, too few to print | 0 | 0 | 10 | 0 |
| total | 16 | 16 of 16, too few to print | 0 | 0 | 11 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| all values | 173 | 87.9% (82.5% to 93.0%) | | | 142 | 0 |

- Invented: 14 of 174 fields the paper does not print.
- Whole documents right: 24.0% (8.0% to 44.0%).
- Documents accepted: 0 of 25; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 2.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 2.2%, Wilson). Printed and left out without a word: 19 of 173. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 154 without; ECE none over 0 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 70.1% (35.3% to 100.0%, approximate) | 23 | 0 | 54 | 6 |
| supplierTaxId | 71 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 71 | 8 |
| supplierAddress | 69 | 84.1% (51.5% to 100.0%, approximate) | 11 | 0 | 58 | 14 |
| buyerName | 69 | 95.7% (85.0% to 100.0%, approximate) | 3 | 0 | 66 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 95.2% (82.6% to 100.0%, approximate) | 3 | 0 | 59 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 76 | 86.8% (79.0% to 93.4%) | 10 | 0 | 66 | 3 |
| issueDate | 73 | 98.6% (95.9% to 100.0%) | 1 | 0 | 72 | 10 |
| dueDate | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| poNumber | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 39 | 4 |
| periodStart | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| periodEnd | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| currency | 64 | 100.0% (94.3% to 100.0%, Wilson) | 0 | 0 | 64 | 1 |
| subtotal | 69 | 100.0% (94.7% to 100.0%, Wilson) | 0 | 0 | 69 | 6 |
| discount | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 1 |
| taxRate | 57 | 100.0% (93.7% to 100.0%, Wilson) | 0 | 0 | 57 | 3 |
| tax | 75 | 100.0% (95.1% to 100.0%, Wilson) | 0 | 0 | 75 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 98.8% (96.3% to 100.0%) | 1 | 0 | 79 | 3 |
| amountDue | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| bankAccount | 41 | 41 of 41, too few to print | 0 | 0 | 41 | 5 |
| lineItems.description | 681 | 92.7% (85.9% to 97.8%) | 50 | 0 | 631 | 100 |
| lineItems.quantity | 720 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 720 | 9 |
| lineItems.unitPrice | 685 | 100.0% (99.4% to 100.0%, Wilson) | 0 | 0 | 685 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 38 |
| lineItems.amount | 734 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 734 | 47 |
| all values | 4193 | 97.5% (96.1% to 98.6%) | | | 4089 | 340 |

- Invented: 1 of 2044 fields the paper does not print.
- Whole documents right: 65.1% (55.4% to 75.9%).
- Documents accepted: 0 of 83; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 2 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 723 right of 773 on the paper and 773 given (precision 0.9353, recall 0.9353, F1 0.9353); 0 invented; cells 98.4% (96.9% to 99.6%).
- Calibration: 0 values with a confidence, 4191 without; ECE none over 0 non-empty bins.
