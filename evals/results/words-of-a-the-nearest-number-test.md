# words of A, the nearest number, test

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 0.0% (0.0% to 17.6%, Wilson) | 0 | 95 | 0 | 6 |
| supplierTaxId | 82 | 3.7% (0.0% to 13.6%) | 76 | 3 | 3 | 8 |
| supplierAddress | 84 | 0.0% (0.0% to 16.8%, Wilson) | 0 | 84 | 0 | 14 |
| buyerName | 91 | 0.0% (0.0% to 10.7%, Wilson) | 0 | 91 | 0 | 6 |
| buyerTaxId | 42 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 42 | 0 | 4 |
| buyerAddress | 62 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 62 | 0 | 13 |
| series | 24 | 58.3% (37.5% to 79.2%) | 10 | 0 | 14 | 1 |
| number | 99 | 12.1% (6.1% to 19.2%) | 86 | 1 | 12 | 3 |
| issueDate | 98 | 15.3% (8.2% to 22.4%) | 3 | 80 | 15 | 10 |
| dueDate | 47 | 2.1% (0.0% to 6.4%) | 1 | 45 | 1 | 3 |
| poNumber | 45 | 8.9% (2.2% to 17.8%) | 40 | 1 | 4 | 4 |
| periodStart | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| periodEnd | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| currency | 64 | 4.7% (0.0% to 10.9%) | 0 | 61 | 0 | 1 |
| subtotal | 114 | 6.1% (1.8% to 10.5%) | 48 | 59 | 1 | 6 |
| discount | 21 | 4.8% (0.0% to 14.3%) | 3 | 17 | 0 | 1 |
| taxRate | 57 | 21.1% (10.5% to 31.6%) | 0 | 45 | 12 | 3 |
| tax | 102 | 0.0% (0.0% to 3.6%, Wilson) | 27 | 75 | 0 | 8 |
| serviceCharge | 6 | 0 of 6, too few to print | 2 | 4 | 0 | 0 |
| rounding | 1 | 0 of 1, too few to print | 0 | 1 | 0 | 0 |
| total | 135 | 12.6% (7.4% to 18.5%) | 36 | 82 | 0 | 3 |
| amountDue | 46 | 6.5% (0.0% to 15.2%) | 3 | 40 | 0 | 3 |
| bankAccount | 41 | 0 of 41, too few to print | 0 | 41 | 0 | 5 |
| lineItems.description | 681 | 0.0% (0.0% to 0.6%, Wilson) | 0 | 681 | 0 | 100 |
| lineItems.quantity | 803 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 803 | 0 | 9 |
| lineItems.unitPrice | 704 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 704 | 0 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 38 |
| lineItems.amount | 837 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 837 | 0 | 47 |
| all values | 4666 | 2.0% (1.3% to 2.8%) | | | 62 | 340 |

- Invented: 21 of 2581 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 3759 of 4666. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 876 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 427 without; ECE none over 0 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 22 | 0 | 5 |
| supplierTaxId | 19 | 0 of 19, too few to print | 19 | 0 | 0 | 7 |
| supplierAddress | 21 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 21 | 0 | 6 |
| buyerName | 22 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 22 | 0 | 2 |
| buyerTaxId | 12 | 0 of 12, too few to print | 0 | 12 | 0 | 4 |
| buyerAddress | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 7 |
| series | 7 | 5 of 7, too few to print | 2 | 0 | 5 | 1 |
| number | 23 | 0.0% (0.0% to 14.3%, Wilson) | 22 | 1 | 0 | 3 |
| issueDate | 22 | 0.0% (0.0% to 14.9%, Wilson) | 0 | 22 | 0 | 5 |
| dueDate | 12 | 0 of 12, too few to print | 0 | 12 | 0 | 3 |
| poNumber | 10 | 0 of 10, too few to print | 10 | 0 | 0 | 3 |
| periodStart | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| periodEnd | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| currency | 21 | 4.8% (0.0% to 14.3%) | 0 | 20 | 0 | 1 |
| subtotal | 18 | 0 of 18, too few to print | 8 | 10 | 0 | 6 |
| discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 1 |
| taxRate | 16 | 4 of 16, too few to print | 0 | 12 | 4 | 3 |
| tax | 20 | 0.0% (0.0% to 16.1%, Wilson) | 6 | 14 | 0 | 7 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 24 | 0.0% (0.0% to 13.8%, Wilson) | 4 | 20 | 0 | 3 |
| amountDue | 12 | 0 of 12, too few to print | 2 | 10 | 0 | 3 |
| bankAccount | 10 | 0 of 10, too few to print | 0 | 10 | 0 | 5 |
| lineItems.description | 162 | 0.0% (0.0% to 2.3%, Wilson) | 0 | 162 | 0 | 69 |
| lineItems.quantity | 209 | 0.0% (0.0% to 1.8%, Wilson) | 0 | 209 | 0 | 9 |
| lineItems.unitPrice | 178 | 0.0% (0.0% to 2.1%, Wilson) | 0 | 178 | 0 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 0 of 74, too few to print | 0 | 74 | 0 | 38 |
| lineItems.amount | 188 | 0.0% (0.0% to 2.0%, Wilson) | 0 | 188 | 0 | 43 |
| all values | 1128 | 0.9% (0.3% to 1.9%) | | | 9 | 274 |

- Invented: 7 of 600 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 12.5%, Wilson).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 932 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 223 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.5%, Wilson).
- Calibration: 0 values with a confidence, 83 without; ECE none over 0 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 26 | 0 | 1 |
| supplierTaxId | 26 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 26 | 0 | 0 | 0 |
| supplierAddress | 24 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 24 | 0 | 3 |
| buyerName | 23 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 23 | 0 | 1 |
| buyerTaxId | 14 | 0 of 14, too few to print | 0 | 14 | 0 | 0 |
| buyerAddress | 21 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 21 | 0 | 3 |
| series | 8 | 4 of 8, too few to print | 4 | 0 | 4 | 0 |
| number | 26 | 0.0% (0.0% to 12.9%, Wilson) | 26 | 0 | 0 | 0 |
| issueDate | 25 | 0.0% (0.0% to 13.3%, Wilson) | 0 | 25 | 0 | 2 |
| dueDate | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| poNumber | 14 | 1 of 14, too few to print | 13 | 0 | 1 | 0 |
| periodStart | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| periodEnd | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| currency | 20 | 10.0% (0.0% to 25.0%) | 0 | 18 | 0 | 0 |
| subtotal | 24 | 0.0% (0.0% to 13.8%, Wilson) | 13 | 11 | 0 | 0 |
| discount | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| taxRate | 18 | 3 of 18, too few to print | 0 | 15 | 3 | 0 |
| tax | 27 | 0.0% (0.0% to 12.5%, Wilson) | 5 | 22 | 0 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 27 | 0.0% (0.0% to 12.5%, Wilson) | 6 | 21 | 0 | 0 |
| amountDue | 15 | 0 of 15, too few to print | 1 | 14 | 0 | 0 |
| bankAccount | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| lineItems.description | 283 | 0.0% (0.0% to 1.3%, Wilson) | 0 | 283 | 0 | 11 |
| lineItems.quantity | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 0 |
| lineItems.unitPrice | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 0 of 135, too few to print | 0 | 135 | 0 | 0 |
| lineItems.amount | 294 | 0.0% (0.0% to 1.3%, Wilson) | 0 | 294 | 0 | 0 |
| all values | 1620 | 0.6% (0.2% to 1.3%) | | | 8 | 21 |

- Invented: 3 of 737 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 12.5%, Wilson).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 1371 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 294 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.3%, Wilson).
- Calibration: 0 values with a confidence, 104 without; ECE none over 0 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 29 | 0 | 0 |
| supplierTaxId | 26 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 26 | 0 | 0 | 1 |
| supplierAddress | 24 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 24 | 0 | 5 |
| buyerName | 24 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 24 | 0 | 3 |
| buyerTaxId | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| buyerAddress | 24 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 24 | 0 | 3 |
| series | 9 | 5 of 9, too few to print | 4 | 0 | 5 | 0 |
| number | 27 | 0.0% (0.0% to 12.5%, Wilson) | 27 | 0 | 0 | 0 |
| issueDate | 26 | 0.0% (0.0% to 12.9%, Wilson) | 0 | 26 | 0 | 3 |
| dueDate | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| poNumber | 15 | 0 of 15, too few to print | 14 | 1 | 0 | 1 |
| periodStart | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| periodEnd | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| currency | 23 | 0.0% (0.0% to 14.3%, Wilson) | 0 | 23 | 0 | 0 |
| subtotal | 27 | 3.7% (0.0% to 11.1%) | 12 | 14 | 1 | 0 |
| discount | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 0 |
| taxRate | 23 | 21.7% (4.3% to 39.1%) | 0 | 18 | 5 | 0 |
| tax | 28 | 0.0% (0.0% to 12.1%, Wilson) | 5 | 23 | 0 | 1 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 29 | 0.0% (0.0% to 11.7%, Wilson) | 5 | 24 | 0 | 0 |
| amountDue | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| bankAccount | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| lineItems.description | 236 | 0.0% (0.0% to 1.6%, Wilson) | 0 | 236 | 0 | 20 |
| lineItems.quantity | 248 | 0.0% (0.0% to 1.5%, Wilson) | 0 | 248 | 0 | 0 |
| lineItems.unitPrice | 244 | 0.0% (0.0% to 1.6%, Wilson) | 0 | 244 | 0 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 0 of 54, too few to print | 0 | 54 | 0 | 0 |
| lineItems.amount | 252 | 0.0% (0.0% to 1.5%, Wilson) | 0 | 252 | 0 | 4 |
| all values | 1445 | 0.8% (0.1% to 1.8%) | | | 11 | 45 |

- Invented: 4 of 707 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 11.7%, Wilson).
- Documents accepted: 0 of 29; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 1182 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 256 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.4%, Wilson).
- Calibration: 0 values with a confidence, 104 without; ECE none over 0 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 0 of 18, too few to print | 0 | 18 | 0 | 0 |
| supplierTaxId | 11 | 3 of 11, too few to print | 5 | 3 | 3 | 0 |
| supplierAddress | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| buyerName | 22 | 0.0% (0.0% to 14.9%, Wilson) | 0 | 22 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 52.2% (30.4% to 73.9%) | 11 | 0 | 12 | 0 |
| issueDate | 25 | 60.0% (40.0% to 80.0%) | 3 | 7 | 15 | 0 |
| dueDate | 4 | 1 of 4, too few to print | 1 | 2 | 1 | 0 |
| poNumber | 6 | 3 of 6, too few to print | 3 | 0 | 3 | 0 |
| subtotal | 45 | 13.3% (4.4% to 24.4%) | 15 | 24 | 0 | 0 |
| discount | 7 | 1 of 7, too few to print | 3 | 3 | 0 | 0 |
| tax | 27 | 0.0% (0.0% to 12.5%, Wilson) | 11 | 16 | 0 | 0 |
| serviceCharge | 6 | 0 of 6, too few to print | 2 | 4 | 0 | 0 |
| rounding | 1 | 0 of 1, too few to print | 0 | 1 | 0 | 0 |
| total | 55 | 30.9% (18.2% to 43.6%) | 21 | 17 | 0 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 83 | 0.0% (0.0% to 4.4%, Wilson) | 0 | 83 | 0 | 0 |
| lineItems.unitPrice | 19 | 0 of 19, too few to print | 0 | 19 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 0.0% (0.0% to 3.6%, Wilson) | 0 | 103 | 0 | 0 |
| all values | 473 | 12.9% (9.2% to 17.0%) | | | 34 | 0 |

- Invented: 7 of 537 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 5.4%, Wilson).
- Documents accepted: 0 of 67; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.8%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.8%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.8%, Wilson). Printed and left out without a word: 274 of 473. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 103 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 1.8%, Wilson).
- Calibration: 0 values with a confidence, 136 without; ECE none over 0 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 7.1% (0.0% to 17.9%) | 12 | 14 | 0 | 0 |
| discount | 5 | 1 of 5, too few to print | 3 | 1 | 0 | 0 |
| tax | 16 | 0 of 16, too few to print | 9 | 7 | 0 | 0 |
| serviceCharge | 6 | 0 of 6, too few to print | 2 | 4 | 0 | 0 |
| rounding | 1 | 0 of 1, too few to print | 0 | 1 | 0 | 0 |
| total | 39 | 20.5% (7.7% to 33.3%) | 17 | 14 | 0 | 0 |
| lineItems.quantity | 83 | 0.0% (0.0% to 4.4%, Wilson) | 0 | 83 | 0 | 0 |
| lineItems.unitPrice | 19 | 0 of 19, too few to print | 0 | 19 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 0.0% (0.0% to 3.6%, Wilson) | 0 | 103 | 0 | 0 |
| all values | 300 | 3.7% (1.6% to 6.6%) | | | 0 | 0 |

- Invented: 3 of 363 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 8.4%, Wilson).
- Documents accepted: 0 of 42; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.3%, Wilson). Printed and left out without a word: 216 of 300. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 103 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 1.8%, Wilson).
- Calibration: 0 values with a confidence, 54 without; ECE none over 0 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 0 of 18, too few to print | 0 | 18 | 0 | 0 |
| supplierTaxId | 11 | 3 of 11, too few to print | 5 | 3 | 3 | 0 |
| supplierAddress | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| buyerName | 22 | 0.0% (0.0% to 14.9%, Wilson) | 0 | 22 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 52.2% (30.4% to 69.6%) | 11 | 0 | 12 | 0 |
| issueDate | 25 | 60.0% (40.0% to 76.0%) | 3 | 7 | 15 | 0 |
| dueDate | 4 | 1 of 4, too few to print | 1 | 2 | 1 | 0 |
| poNumber | 6 | 3 of 6, too few to print | 3 | 0 | 3 | 0 |
| subtotal | 17 | 4 of 17, too few to print | 3 | 10 | 0 | 0 |
| discount | 2 | 0 of 2, too few to print | 0 | 2 | 0 | 0 |
| tax | 11 | 0 of 11, too few to print | 2 | 9 | 0 | 0 |
| total | 16 | 9 of 16, too few to print | 4 | 3 | 0 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| all values | 173 | 28.9% (22.4% to 35.7%) | | | 34 | 0 |

- Invented: 4 of 174 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 13.3%, Wilson).
- Documents accepted: 0 of 25; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 2.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 2.2%, Wilson). Printed and left out without a word: 58 of 173. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 82 without; ECE none over 0 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 0.0% (0.0% to 25.9%, Wilson, approximate) | 0 | 77 | 0 | 6 |
| supplierTaxId | 71 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 71 | 0 | 0 | 8 |
| supplierAddress | 69 | 0.0% (0.0% to 25.9%, Wilson, approximate) | 0 | 69 | 0 | 14 |
| buyerName | 69 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 69 | 0 | 6 |
| buyerTaxId | 42 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 42 | 0 | 4 |
| buyerAddress | 62 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 62 | 0 | 13 |
| series | 24 | 58.3% (37.5% to 79.2%) | 10 | 0 | 14 | 1 |
| number | 76 | 0.0% (0.0% to 4.8%, Wilson) | 75 | 1 | 0 | 3 |
| issueDate | 73 | 0.0% (0.0% to 5.0%, Wilson) | 0 | 73 | 0 | 10 |
| dueDate | 43 | 0.0% (0.0% to 8.2%, Wilson) | 0 | 43 | 0 | 3 |
| poNumber | 39 | 2.6% (0.0% to 7.7%) | 37 | 1 | 1 | 4 |
| periodStart | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| periodEnd | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| currency | 64 | 4.7% (0.0% to 10.9%) | 0 | 61 | 0 | 1 |
| subtotal | 69 | 1.4% (0.0% to 4.3%) | 33 | 35 | 1 | 6 |
| discount | 14 | 0 of 14, too few to print | 0 | 14 | 0 | 1 |
| taxRate | 57 | 21.1% (10.5% to 31.6%) | 0 | 45 | 12 | 3 |
| tax | 75 | 0.0% (0.0% to 4.9%, Wilson) | 16 | 59 | 0 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 0.0% (0.0% to 4.6%, Wilson) | 15 | 65 | 0 | 3 |
| amountDue | 43 | 0.0% (0.0% to 8.2%, Wilson) | 3 | 40 | 0 | 3 |
| bankAccount | 41 | 0 of 41, too few to print | 0 | 41 | 0 | 5 |
| lineItems.description | 681 | 0.0% (0.0% to 0.6%, Wilson) | 0 | 681 | 0 | 100 |
| lineItems.quantity | 720 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 720 | 0 | 9 |
| lineItems.unitPrice | 685 | 0.0% (0.0% to 0.6%, Wilson) | 0 | 685 | 0 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 38 |
| lineItems.amount | 734 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 734 | 0 | 47 |
| all values | 4193 | 0.7% (0.4% to 1.2%) | | | 28 | 340 |

- Invented: 14 of 2044 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 4.4%, Wilson).
- Documents accepted: 0 of 83; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 3485 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 773 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 291 without; ECE none over 0 non-empty bins.
