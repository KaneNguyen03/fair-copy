# oracle words, the nearest number, calibration

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 0.0% (0.0% to 17.6%, Wilson) | 0 | 185 | 0 | 15 |
| supplierTaxId | 132 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 132 | 0 | 0 | 18 |
| supplierAddress | 166 | 0.0% (0.0% to 18.4%, Wilson) | 0 | 166 | 0 | 27 |
| buyerName | 161 | 0.0% (0.0% to 7.7%, Wilson) | 0 | 161 | 0 | 13 |
| buyerTaxId | 79 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 79 | 0 | 6 |
| buyerAddress | 114 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 114 | 0 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 182 | 9.3% (5.5% to 13.7%) | 165 | 0 | 17 | 5 |
| issueDate | 181 | 23.2% (16.6% to 29.3%) | 7 | 132 | 42 | 19 |
| dueDate | 123 | 14.6% (8.1% to 21.1%) | 23 | 82 | 18 | 4 |
| poNumber | 67 | 14.9% (7.5% to 23.9%) | 57 | 0 | 10 | 6 |
| periodStart | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| periodEnd | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| currency | 134 | 4.5% (1.5% to 8.2%) | 0 | 128 | 0 | 2 |
| subtotal | 213 | 8.5% (4.7% to 12.2%) | 91 | 104 | 1 | 10 |
| discount | 40 | 0.0% (0.0% to 8.8%, Wilson) | 4 | 36 | 0 | 0 |
| taxRate | 117 | 35.0% (26.5% to 43.6%) | 0 | 76 | 41 | 2 |
| tax | 198 | 0.0% (0.0% to 1.9%, Wilson) | 75 | 123 | 0 | 12 |
| serviceCharge | 13 | 0 of 13, too few to print | 6 | 7 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 14.7% (10.4% to 19.0%) | 105 | 133 | 0 | 7 |
| amountDue | 80 | 0.0% (0.0% to 4.6%, Wilson) | 4 | 76 | 0 | 3 |
| bankAccount | 78 | 0 of 78, too few to print | 0 | 78 | 0 | 5 |
| lineItems.description | 1163 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1163 | 0 | 161 |
| lineItems.quantity | 1456 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1456 | 0 | 8 |
| lineItems.unitPrice | 1243 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1243 | 0 | 61 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.taxRate | 339 | 0.0% (0.0% to 1.1%, Wilson) | 0 | 339 | 0 | 42 |
| lineItems.amount | 1476 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1476 | 0 | 68 |
| all values | 8296 | 2.8% (2.2% to 3.6%) | | | 169 | 524 |

- Invented: 45 of 4741 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 1.3%, Wilson).
- Documents accepted: 0 of 300; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 6517 of 8296. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 1542 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 902 without; ECE none over 0 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 42 | 0 | 8 |
| supplierTaxId | 32 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 32 | 0 | 0 | 16 |
| supplierAddress | 34 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 34 | 0 | 16 |
| buyerName | 36 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 36 | 0 | 9 |
| buyerTaxId | 21 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 21 | 0 | 5 |
| buyerAddress | 32 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 32 | 0 | 13 |
| series | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| number | 43 | 0.0% (0.0% to 8.2%, Wilson) | 43 | 0 | 0 | 5 |
| issueDate | 39 | 2.6% (0.0% to 10.3%) | 0 | 38 | 1 | 11 |
| dueDate | 24 | 0.0% (0.0% to 13.8%, Wilson) | 0 | 24 | 0 | 4 |
| poNumber | 19 | 2 of 19, too few to print | 17 | 0 | 2 | 6 |
| periodStart | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 1 |
| periodEnd | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 1 |
| currency | 43 | 4.7% (0.0% to 11.6%) | 0 | 41 | 0 | 2 |
| subtotal | 37 | 0.0% (0.0% to 9.4%, Wilson) | 15 | 22 | 0 | 8 |
| discount | 8 | 0 of 8, too few to print | 0 | 8 | 0 | 0 |
| taxRate | 36 | 33.3% (19.4% to 47.2%) | 0 | 24 | 12 | 2 |
| tax | 41 | 0.0% (0.0% to 8.6%, Wilson) | 12 | 29 | 0 | 9 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 43 | 0.0% (0.0% to 8.2%, Wilson) | 13 | 30 | 0 | 7 |
| amountDue | 25 | 0.0% (0.0% to 13.3%, Wilson) | 1 | 24 | 0 | 3 |
| bankAccount | 23 | 0 of 23, too few to print | 0 | 23 | 0 | 5 |
| lineItems.description | 320 | 0.0% (0.0% to 1.2%, Wilson) | 0 | 320 | 0 | 109 |
| lineItems.quantity | 398 | 0.0% (0.0% to 1.0%, Wilson) | 0 | 398 | 0 | 8 |
| lineItems.unitPrice | 354 | 0.0% (0.0% to 1.1%, Wilson) | 0 | 354 | 0 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 0.0% (0.0% to 3.7%, Wilson) | 0 | 99 | 0 | 42 |
| lineItems.amount | 374 | 0.0% (0.0% to 1.0%, Wilson) | 0 | 374 | 0 | 55 |
| all values | 2143 | 1.3% (0.7% to 2.1%) | | | 25 | 402 |

- Invented: 13 of 1174 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 1747 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 426 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.3%, Wilson).
- Calibration: 0 values with a confidence, 160 without; ECE none over 0 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 47 | 0 | 3 |
| supplierTaxId | 47 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 47 | 0 | 0 | 0 |
| supplierAddress | 48 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 48 | 0 | 2 |
| buyerName | 44 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 44 | 0 | 1 |
| buyerTaxId | 28 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 28 | 0 | 0 |
| buyerAddress | 43 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 43 | 0 | 2 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| number | 47 | 0.0% (0.0% to 7.6%, Wilson) | 47 | 0 | 0 | 0 |
| issueDate | 48 | 6.3% (0.0% to 14.6%) | 0 | 45 | 3 | 2 |
| dueDate | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| poNumber | 20 | 5.0% (0.0% to 15.0%) | 19 | 0 | 1 | 0 |
| periodStart | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| periodEnd | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| currency | 45 | 4.4% (0.0% to 11.1%) | 0 | 43 | 0 | 0 |
| subtotal | 45 | 2.2% (0.0% to 6.7%) | 26 | 18 | 1 | 0 |
| discount | 14 | 0 of 14, too few to print | 1 | 13 | 0 | 0 |
| taxRate | 39 | 33.3% (20.5% to 48.7%) | 0 | 26 | 13 | 0 |
| tax | 50 | 0.0% (0.0% to 7.1%, Wilson) | 17 | 33 | 0 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 0.0% (0.0% to 7.1%, Wilson) | 18 | 32 | 0 | 0 |
| amountDue | 27 | 0.0% (0.0% to 12.5%, Wilson) | 2 | 25 | 0 | 0 |
| bankAccount | 27 | 0 of 27, too few to print | 0 | 27 | 0 | 0 |
| lineItems.description | 430 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 430 | 0 | 10 |
| lineItems.quantity | 414 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 414 | 0 | 0 |
| lineItems.unitPrice | 414 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 414 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 0.0% (0.0% to 3.0%, Wilson) | 0 | 123 | 0 | 0 |
| lineItems.amount | 440 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 440 | 0 | 0 |
| all values | 2544 | 1.4% (0.8% to 2.3%) | | | 33 | 20 |

- Invented: 10 of 1221 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 2076 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 440 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.2%, Wilson).
- Calibration: 0 values with a confidence, 212 without; ECE none over 0 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 46 | 0 | 4 |
| supplierTaxId | 46 | 0.0% (0.0% to 39.0%, Wilson, approximate) | 46 | 0 | 0 | 2 |
| supplierAddress | 41 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 41 | 0 | 9 |
| buyerName | 43 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 43 | 0 | 3 |
| buyerTaxId | 30 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 30 | 0 | 1 |
| buyerAddress | 39 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 39 | 0 | 7 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| number | 48 | 0.0% (0.0% to 7.4%, Wilson) | 48 | 0 | 0 | 0 |
| issueDate | 44 | 2.3% (0.0% to 6.8%) | 0 | 43 | 1 | 6 |
| dueDate | 28 | 0.0% (0.0% to 12.1%, Wilson) | 0 | 28 | 0 | 0 |
| poNumber | 22 | 4.5% (0.0% to 13.6%) | 21 | 0 | 1 | 0 |
| periodStart | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| periodEnd | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| currency | 46 | 4.3% (0.0% to 10.9%) | 0 | 44 | 0 | 0 |
| subtotal | 44 | 0.0% (0.0% to 8.0%, Wilson) | 19 | 25 | 0 | 2 |
| discount | 7 | 0 of 7, too few to print | 0 | 7 | 0 | 0 |
| taxRate | 42 | 38.1% (23.8% to 52.4%) | 0 | 26 | 16 | 0 |
| tax | 47 | 0.0% (0.0% to 7.6%, Wilson) | 14 | 33 | 0 | 3 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 0.0% (0.0% to 7.1%, Wilson) | 17 | 33 | 0 | 0 |
| amountDue | 28 | 0.0% (0.0% to 12.1%, Wilson) | 1 | 27 | 0 | 0 |
| bankAccount | 28 | 0 of 28, too few to print | 0 | 28 | 0 | 0 |
| lineItems.description | 413 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 413 | 0 | 42 |
| lineItems.quantity | 434 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 434 | 0 | 0 |
| lineItems.unitPrice | 425 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 425 | 0 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 0 of 117, too few to print | 0 | 117 | 0 | 0 |
| lineItems.amount | 442 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 442 | 0 | 13 |
| all values | 2537 | 1.4% (0.8% to 2.2%) | | | 33 | 102 |

- Invented: 11 of 1237 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 2072 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 455 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.2%, Wilson).
- Calibration: 0 values with a confidence, 201 without; ECE none over 0 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 50 | 0 | 0 |
| supplierTaxId | 7 | 0 of 7, too few to print | 7 | 0 | 0 | 0 |
| supplierAddress | 43 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 43 | 0 | 0 |
| buyerName | 38 | 0.0% (0.0% to 9.2%, Wilson) | 0 | 38 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 38.6% (25.0% to 54.5%) | 27 | 0 | 17 | 0 |
| issueDate | 50 | 74.0% (60.0% to 86.0%) | 7 | 6 | 37 | 0 |
| dueDate | 44 | 40.9% (27.3% to 54.5%) | 23 | 3 | 18 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 87 | 19.5% (11.5% to 27.6%) | 31 | 39 | 0 | 0 |
| discount | 11 | 0 of 11, too few to print | 3 | 8 | 0 | 0 |
| tax | 60 | 0.0% (0.0% to 6.0%, Wilson) | 32 | 28 | 0 | 0 |
| serviceCharge | 13 | 0 of 13, too few to print | 6 | 7 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 30.1% (22.8% to 38.2%) | 57 | 38 | 0 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 0.0% (0.0% to 1.8%, Wilson) | 0 | 210 | 0 | 0 |
| lineItems.unitPrice | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 0.0% (0.0% to 1.7%, Wilson) | 0 | 220 | 0 | 0 |
| all values | 1072 | 12.7% (10.1% to 15.8%) | | | 78 | 0 |

- Invented: 11 of 1109 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.4%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.4%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.4%, Wilson). Printed and left out without a word: 622 of 1072. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 221 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.8%, Wilson).
- Calibration: 0 values with a confidence, 329 without; ECE none over 0 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 4.5% (0.0% to 10.4%) | 29 | 35 | 0 | 0 |
| discount | 5 | 0 of 5, too few to print | 3 | 2 | 0 | 0 |
| tax | 47 | 0.0% (0.0% to 7.6%, Wilson) | 32 | 15 | 0 | 0 |
| serviceCharge | 13 | 0 of 13, too few to print | 6 | 7 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 15.3% (9.2% to 22.4%) | 51 | 32 | 0 | 0 |
| lineItems.quantity | 210 | 0.0% (0.0% to 1.8%, Wilson) | 0 | 210 | 0 | 0 |
| lineItems.unitPrice | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 0.0% (0.0% to 1.7%, Wilson) | 0 | 220 | 0 | 0 |
| all values | 713 | 2.5% (1.3% to 4.0%) | | | 0 | 0 |

- Invented: 1 of 768 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 3.7%, Wilson).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 491 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 221 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.8%, Wilson).
- Calibration: 0 values with a confidence, 139 without; ECE none over 0 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 50 | 0 | 0 |
| supplierTaxId | 7 | 0 of 7, too few to print | 7 | 0 | 0 | 0 |
| supplierAddress | 43 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 43 | 0 | 0 |
| buyerName | 38 | 0.0% (0.0% to 9.2%, Wilson) | 0 | 38 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 38.6% (25.0% to 52.3%) | 27 | 0 | 17 | 0 |
| issueDate | 50 | 74.0% (62.0% to 86.0%) | 7 | 6 | 37 | 0 |
| dueDate | 44 | 40.9% (27.3% to 54.5%) | 23 | 3 | 18 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 20 | 70.0% (50.0% to 90.0%) | 2 | 4 | 0 | 0 |
| discount | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| tax | 13 | 0 of 13, too few to print | 0 | 13 | 0 | 0 |
| total | 38 | 68.4% (52.6% to 84.2%) | 6 | 6 | 0 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 32.9% (28.5% to 36.6%) | | | 78 | 0 |

- Invented: 10 of 341 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.1%, Wilson). Printed and left out without a word: 131 of 359. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 190 without; ECE none over 0 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 135 | 0 | 15 |
| supplierTaxId | 125 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 125 | 0 | 0 | 18 |
| supplierAddress | 123 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 123 | 0 | 27 |
| buyerName | 123 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 123 | 0 | 13 |
| buyerTaxId | 79 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 79 | 0 | 6 |
| buyerAddress | 114 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 114 | 0 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 138 | 0.0% (0.0% to 2.7%, Wilson) | 138 | 0 | 0 | 5 |
| issueDate | 131 | 3.8% (0.8% to 6.9%) | 0 | 126 | 5 | 19 |
| dueDate | 79 | 0.0% (0.0% to 4.6%, Wilson) | 0 | 79 | 0 | 4 |
| poNumber | 61 | 6.6% (1.6% to 13.1%) | 57 | 0 | 4 | 6 |
| periodStart | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| periodEnd | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| currency | 134 | 4.5% (1.5% to 8.2%) | 0 | 128 | 0 | 2 |
| subtotal | 126 | 0.8% (0.0% to 2.4%) | 60 | 65 | 1 | 10 |
| discount | 29 | 0.0% (0.0% to 11.7%, Wilson) | 1 | 28 | 0 | 0 |
| taxRate | 117 | 35.0% (25.6% to 43.6%) | 0 | 76 | 41 | 2 |
| tax | 138 | 0.0% (0.0% to 2.7%, Wilson) | 43 | 95 | 0 | 12 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 143 | 0.0% (0.0% to 2.6%, Wilson) | 48 | 95 | 0 | 7 |
| amountDue | 80 | 0.0% (0.0% to 4.6%, Wilson) | 4 | 76 | 0 | 3 |
| bankAccount | 78 | 0 of 78, too few to print | 0 | 78 | 0 | 5 |
| lineItems.description | 1163 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1163 | 0 | 161 |
| lineItems.quantity | 1246 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1246 | 0 | 8 |
| lineItems.unitPrice | 1193 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1193 | 0 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 0.0% (0.0% to 1.1%, Wilson) | 0 | 339 | 0 | 42 |
| lineItems.amount | 1256 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1256 | 0 | 68 |
| all values | 7224 | 1.3% (1.0% to 1.8%) | | | 91 | 524 |

- Invented: 34 of 3632 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 5895 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 1321 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 573 without; ECE none over 0 non-empty bins.
