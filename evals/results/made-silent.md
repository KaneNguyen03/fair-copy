# a reader that says nothing

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 0.0% (0.0% to 17.6%, Wilson) | 0 | 185 | 0 | 15 |
| supplierTaxId | 132 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 132 | 0 | 18 |
| supplierAddress | 166 | 0.0% (0.0% to 18.4%, Wilson) | 0 | 166 | 0 | 27 |
| buyerName | 161 | 0.0% (0.0% to 7.7%, Wilson) | 0 | 161 | 0 | 13 |
| buyerTaxId | 79 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 79 | 0 | 6 |
| buyerAddress | 114 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 114 | 0 | 22 |
| series | 40 | 0.0% (0.0% to 8.8%, Wilson) | 0 | 40 | 0 | 6 |
| number | 182 | 0.0% (0.0% to 2.1%, Wilson) | 0 | 182 | 0 | 5 |
| issueDate | 181 | 0.0% (0.0% to 2.1%, Wilson) | 0 | 181 | 0 | 19 |
| dueDate | 123 | 0.0% (0.0% to 3.0%, Wilson) | 0 | 123 | 0 | 4 |
| poNumber | 67 | 0.0% (0.0% to 5.4%, Wilson) | 0 | 67 | 0 | 6 |
| periodStart | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| periodEnd | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| currency | 134 | 0.0% (0.0% to 2.8%, Wilson) | 0 | 134 | 0 | 2 |
| subtotal | 213 | 0.0% (0.0% to 1.8%, Wilson) | 0 | 213 | 0 | 10 |
| discount | 40 | 0.0% (0.0% to 8.8%, Wilson) | 0 | 40 | 0 | 0 |
| taxRate | 117 | 0.0% (0.0% to 3.2%, Wilson) | 0 | 117 | 0 | 2 |
| tax | 198 | 0.0% (0.0% to 1.9%, Wilson) | 0 | 198 | 0 | 12 |
| serviceCharge | 13 | 0 of 13, too few to print | 0 | 13 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 279 | 0 | 7 |
| amountDue | 80 | 0.0% (0.0% to 4.6%, Wilson) | 0 | 80 | 0 | 3 |
| bankAccount | 78 | 0 of 78, too few to print | 0 | 78 | 0 | 5 |
| lineItems.description | 1163 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1163 | 0 | 161 |
| lineItems.quantity | 1456 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1456 | 0 | 8 |
| lineItems.unitPrice | 1243 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1243 | 0 | 61 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.taxRate | 339 | 0.0% (0.0% to 1.1%, Wilson) | 0 | 339 | 0 | 42 |
| lineItems.amount | 1476 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1476 | 0 | 68 |
| all values | 8296 | 0.0% (0.0% to 0.1%, Wilson) | | | 0 | 524 |

- Invented: 0 of 4741 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 1.3%, Wilson).
- Documents accepted: 0 of 300; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 8296 of 8296. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 1542 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 42 | 0 | 8 |
| supplierTaxId | 32 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 32 | 0 | 16 |
| supplierAddress | 34 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 34 | 0 | 16 |
| buyerName | 36 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 36 | 0 | 9 |
| buyerTaxId | 21 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 21 | 0 | 5 |
| buyerAddress | 32 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 32 | 0 | 13 |
| series | 10 | 0 of 10, too few to print | 0 | 10 | 0 | 5 |
| number | 43 | 0.0% (0.0% to 8.2%, Wilson) | 0 | 43 | 0 | 5 |
| issueDate | 39 | 0.0% (0.0% to 9.0%, Wilson) | 0 | 39 | 0 | 11 |
| dueDate | 24 | 0.0% (0.0% to 13.8%, Wilson) | 0 | 24 | 0 | 4 |
| poNumber | 19 | 0 of 19, too few to print | 0 | 19 | 0 | 6 |
| periodStart | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 1 |
| periodEnd | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 1 |
| currency | 43 | 0.0% (0.0% to 8.2%, Wilson) | 0 | 43 | 0 | 2 |
| subtotal | 37 | 0.0% (0.0% to 9.4%, Wilson) | 0 | 37 | 0 | 8 |
| discount | 8 | 0 of 8, too few to print | 0 | 8 | 0 | 0 |
| taxRate | 36 | 0.0% (0.0% to 9.6%, Wilson) | 0 | 36 | 0 | 2 |
| tax | 41 | 0.0% (0.0% to 8.6%, Wilson) | 0 | 41 | 0 | 9 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 43 | 0.0% (0.0% to 8.2%, Wilson) | 0 | 43 | 0 | 7 |
| amountDue | 25 | 0.0% (0.0% to 13.3%, Wilson) | 0 | 25 | 0 | 3 |
| bankAccount | 23 | 0 of 23, too few to print | 0 | 23 | 0 | 5 |
| lineItems.description | 320 | 0.0% (0.0% to 1.2%, Wilson) | 0 | 320 | 0 | 109 |
| lineItems.quantity | 398 | 0.0% (0.0% to 1.0%, Wilson) | 0 | 398 | 0 | 8 |
| lineItems.unitPrice | 354 | 0.0% (0.0% to 1.1%, Wilson) | 0 | 354 | 0 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 0.0% (0.0% to 3.7%, Wilson) | 0 | 99 | 0 | 42 |
| lineItems.amount | 374 | 0.0% (0.0% to 1.0%, Wilson) | 0 | 374 | 0 | 55 |
| all values | 2143 | 0.0% (0.0% to 0.2%, Wilson) | | | 0 | 402 |

- Invented: 0 of 1174 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 2143 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 426 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.3%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 47 | 0 | 3 |
| supplierTaxId | 47 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 47 | 0 | 0 |
| supplierAddress | 48 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 48 | 0 | 2 |
| buyerName | 44 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 44 | 0 | 1 |
| buyerTaxId | 28 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 28 | 0 | 0 |
| buyerAddress | 43 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 43 | 0 | 2 |
| series | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| number | 47 | 0.0% (0.0% to 7.6%, Wilson) | 0 | 47 | 0 | 0 |
| issueDate | 48 | 0.0% (0.0% to 7.4%, Wilson) | 0 | 48 | 0 | 2 |
| dueDate | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| poNumber | 20 | 0.0% (0.0% to 16.1%, Wilson) | 0 | 20 | 0 | 0 |
| periodStart | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| periodEnd | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| currency | 45 | 0.0% (0.0% to 7.9%, Wilson) | 0 | 45 | 0 | 0 |
| subtotal | 45 | 0.0% (0.0% to 7.9%, Wilson) | 0 | 45 | 0 | 0 |
| discount | 14 | 0 of 14, too few to print | 0 | 14 | 0 | 0 |
| taxRate | 39 | 0.0% (0.0% to 9.0%, Wilson) | 0 | 39 | 0 | 0 |
| tax | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| amountDue | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| bankAccount | 27 | 0 of 27, too few to print | 0 | 27 | 0 | 0 |
| lineItems.description | 430 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 430 | 0 | 10 |
| lineItems.quantity | 414 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 414 | 0 | 0 |
| lineItems.unitPrice | 414 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 414 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 0.0% (0.0% to 3.0%, Wilson) | 0 | 123 | 0 | 0 |
| lineItems.amount | 440 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 440 | 0 | 0 |
| all values | 2544 | 0.0% (0.0% to 0.1%, Wilson) | | | 0 | 20 |

- Invented: 0 of 1221 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 2544 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 440 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.2%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 46 | 0 | 4 |
| supplierTaxId | 46 | 0.0% (0.0% to 39.0%, Wilson, approximate) | 0 | 46 | 0 | 2 |
| supplierAddress | 41 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 41 | 0 | 9 |
| buyerName | 43 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 43 | 0 | 3 |
| buyerTaxId | 30 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 30 | 0 | 1 |
| buyerAddress | 39 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 39 | 0 | 7 |
| series | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 1 |
| number | 48 | 0.0% (0.0% to 7.4%, Wilson) | 0 | 48 | 0 | 0 |
| issueDate | 44 | 0.0% (0.0% to 8.0%, Wilson) | 0 | 44 | 0 | 6 |
| dueDate | 28 | 0.0% (0.0% to 12.1%, Wilson) | 0 | 28 | 0 | 0 |
| poNumber | 22 | 0.0% (0.0% to 14.9%, Wilson) | 0 | 22 | 0 | 0 |
| periodStart | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| periodEnd | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| currency | 46 | 0.0% (0.0% to 7.7%, Wilson) | 0 | 46 | 0 | 0 |
| subtotal | 44 | 0.0% (0.0% to 8.0%, Wilson) | 0 | 44 | 0 | 2 |
| discount | 7 | 0 of 7, too few to print | 0 | 7 | 0 | 0 |
| taxRate | 42 | 0.0% (0.0% to 8.4%, Wilson) | 0 | 42 | 0 | 0 |
| tax | 47 | 0.0% (0.0% to 7.6%, Wilson) | 0 | 47 | 0 | 3 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| amountDue | 28 | 0.0% (0.0% to 12.1%, Wilson) | 0 | 28 | 0 | 0 |
| bankAccount | 28 | 0 of 28, too few to print | 0 | 28 | 0 | 0 |
| lineItems.description | 413 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 413 | 0 | 42 |
| lineItems.quantity | 434 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 434 | 0 | 0 |
| lineItems.unitPrice | 425 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 425 | 0 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 0 of 117, too few to print | 0 | 117 | 0 | 0 |
| lineItems.amount | 442 | 0.0% (0.0% to 0.9%, Wilson) | 0 | 442 | 0 | 13 |
| all values | 2537 | 0.0% (0.0% to 0.1%, Wilson) | | | 0 | 102 |

- Invented: 0 of 1237 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 2537 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 455 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.2%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 50 | 0 | 0 |
| supplierTaxId | 7 | 0 of 7, too few to print | 0 | 7 | 0 | 0 |
| supplierAddress | 43 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 43 | 0 | 0 |
| buyerName | 38 | 0.0% (0.0% to 9.2%, Wilson) | 0 | 38 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 0.0% (0.0% to 8.0%, Wilson) | 0 | 44 | 0 | 0 |
| issueDate | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| dueDate | 44 | 0.0% (0.0% to 8.0%, Wilson) | 0 | 44 | 0 | 0 |
| poNumber | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| subtotal | 87 | 0.0% (0.0% to 4.2%, Wilson) | 0 | 87 | 0 | 0 |
| discount | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| tax | 60 | 0.0% (0.0% to 6.0%, Wilson) | 0 | 60 | 0 | 0 |
| serviceCharge | 13 | 0 of 13, too few to print | 0 | 13 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 0.0% (0.0% to 2.8%, Wilson) | 0 | 136 | 0 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 0.0% (0.0% to 1.8%, Wilson) | 0 | 210 | 0 | 0 |
| lineItems.unitPrice | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 0.0% (0.0% to 1.7%, Wilson) | 0 | 220 | 0 | 0 |
| all values | 1072 | 0.0% (0.0% to 0.4%, Wilson) | | | 0 | 0 |

- Invented: 0 of 1109 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.4%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.4%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.4%, Wilson). Printed and left out without a word: 1072 of 1072. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 221 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.8%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 0.0% (0.0% to 5.4%, Wilson) | 0 | 67 | 0 | 0 |
| discount | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 0 |
| tax | 47 | 0.0% (0.0% to 7.6%, Wilson) | 0 | 47 | 0 | 0 |
| serviceCharge | 13 | 0 of 13, too few to print | 0 | 13 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 0.0% (0.0% to 3.8%, Wilson) | 0 | 98 | 0 | 0 |
| lineItems.quantity | 210 | 0.0% (0.0% to 1.8%, Wilson) | 0 | 210 | 0 | 0 |
| lineItems.unitPrice | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 0.0% (0.0% to 1.7%, Wilson) | 0 | 220 | 0 | 0 |
| all values | 713 | 0.0% (0.0% to 0.5%, Wilson) | | | 0 | 0 |

- Invented: 0 of 768 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 3.7%, Wilson).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 713 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 221 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.8%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 50 | 0 | 0 |
| supplierTaxId | 7 | 0 of 7, too few to print | 0 | 7 | 0 | 0 |
| supplierAddress | 43 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 43 | 0 | 0 |
| buyerName | 38 | 0.0% (0.0% to 9.2%, Wilson) | 0 | 38 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 0.0% (0.0% to 8.0%, Wilson) | 0 | 44 | 0 | 0 |
| issueDate | 50 | 0.0% (0.0% to 7.1%, Wilson) | 0 | 50 | 0 | 0 |
| dueDate | 44 | 0.0% (0.0% to 8.0%, Wilson) | 0 | 44 | 0 | 0 |
| poNumber | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| subtotal | 20 | 0.0% (0.0% to 16.1%, Wilson) | 0 | 20 | 0 | 0 |
| discount | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| tax | 13 | 0 of 13, too few to print | 0 | 13 | 0 | 0 |
| total | 38 | 0.0% (0.0% to 9.2%, Wilson) | 0 | 38 | 0 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 0.0% (0.0% to 1.1%, Wilson) | | | 0 | 0 |

- Invented: 0 of 341 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 7.1%, Wilson).
- Documents accepted: 0 of 50; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.1%, Wilson). Printed and left out without a word: 359 of 359. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 135 | 0 | 15 |
| supplierTaxId | 125 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 125 | 0 | 18 |
| supplierAddress | 123 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 123 | 0 | 27 |
| buyerName | 123 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 123 | 0 | 13 |
| buyerTaxId | 79 | 0.0% (0.0% to 43.5%, Wilson, approximate) | 0 | 79 | 0 | 6 |
| buyerAddress | 114 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 114 | 0 | 22 |
| series | 40 | 0.0% (0.0% to 8.8%, Wilson) | 0 | 40 | 0 | 6 |
| number | 138 | 0.0% (0.0% to 2.7%, Wilson) | 0 | 138 | 0 | 5 |
| issueDate | 131 | 0.0% (0.0% to 2.9%, Wilson) | 0 | 131 | 0 | 19 |
| dueDate | 79 | 0.0% (0.0% to 4.6%, Wilson) | 0 | 79 | 0 | 4 |
| poNumber | 61 | 0.0% (0.0% to 5.9%, Wilson) | 0 | 61 | 0 | 6 |
| periodStart | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| periodEnd | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 1 |
| currency | 134 | 0.0% (0.0% to 2.8%, Wilson) | 0 | 134 | 0 | 2 |
| subtotal | 126 | 0.0% (0.0% to 3.0%, Wilson) | 0 | 126 | 0 | 10 |
| discount | 29 | 0.0% (0.0% to 11.7%, Wilson) | 0 | 29 | 0 | 0 |
| taxRate | 117 | 0.0% (0.0% to 3.2%, Wilson) | 0 | 117 | 0 | 2 |
| tax | 138 | 0.0% (0.0% to 2.7%, Wilson) | 0 | 138 | 0 | 12 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 143 | 0.0% (0.0% to 2.6%, Wilson) | 0 | 143 | 0 | 7 |
| amountDue | 80 | 0.0% (0.0% to 4.6%, Wilson) | 0 | 80 | 0 | 3 |
| bankAccount | 78 | 0 of 78, too few to print | 0 | 78 | 0 | 5 |
| lineItems.description | 1163 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1163 | 0 | 161 |
| lineItems.quantity | 1246 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1246 | 0 | 8 |
| lineItems.unitPrice | 1193 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1193 | 0 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 0.0% (0.0% to 1.1%, Wilson) | 0 | 339 | 0 | 42 |
| lineItems.amount | 1256 | 0.0% (0.0% to 0.3%, Wilson) | 0 | 1256 | 0 | 68 |
| all values | 7224 | 0.0% (0.0% to 0.1%, Wilson) | | | 0 | 524 |

- Invented: 0 of 3632 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 7224 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 1321 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 0.0% (0.0% to 17.6%, Wilson) | 0 | 95 | 0 | 6 |
| supplierTaxId | 82 | 0.0% (0.0% to 22.8%, Wilson) | 0 | 82 | 0 | 8 |
| supplierAddress | 84 | 0.0% (0.0% to 16.8%, Wilson) | 0 | 84 | 0 | 14 |
| buyerName | 91 | 0.0% (0.0% to 10.7%, Wilson) | 0 | 91 | 0 | 6 |
| buyerTaxId | 42 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 42 | 0 | 4 |
| buyerAddress | 62 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 62 | 0 | 13 |
| series | 24 | 0.0% (0.0% to 13.8%, Wilson) | 0 | 24 | 0 | 1 |
| number | 99 | 0.0% (0.0% to 3.7%, Wilson) | 0 | 99 | 0 | 3 |
| issueDate | 98 | 0.0% (0.0% to 3.8%, Wilson) | 0 | 98 | 0 | 10 |
| dueDate | 47 | 0.0% (0.0% to 7.6%, Wilson) | 0 | 47 | 0 | 3 |
| poNumber | 45 | 0.0% (0.0% to 7.9%, Wilson) | 0 | 45 | 0 | 4 |
| periodStart | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| periodEnd | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| currency | 64 | 0.0% (0.0% to 5.7%, Wilson) | 0 | 64 | 0 | 1 |
| subtotal | 114 | 0.0% (0.0% to 3.3%, Wilson) | 0 | 114 | 0 | 6 |
| discount | 21 | 0.0% (0.0% to 15.5%, Wilson) | 0 | 21 | 0 | 1 |
| taxRate | 57 | 0.0% (0.0% to 6.3%, Wilson) | 0 | 57 | 0 | 3 |
| tax | 102 | 0.0% (0.0% to 3.6%, Wilson) | 0 | 102 | 0 | 8 |
| serviceCharge | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| rounding | 1 | 0 of 1, too few to print | 0 | 1 | 0 | 0 |
| total | 135 | 0.0% (0.0% to 2.8%, Wilson) | 0 | 135 | 0 | 3 |
| amountDue | 46 | 0.0% (0.0% to 7.7%, Wilson) | 0 | 46 | 0 | 3 |
| bankAccount | 41 | 0 of 41, too few to print | 0 | 41 | 0 | 5 |
| lineItems.description | 681 | 0.0% (0.0% to 0.6%, Wilson) | 0 | 681 | 0 | 100 |
| lineItems.quantity | 803 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 803 | 0 | 9 |
| lineItems.unitPrice | 704 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 704 | 0 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 38 |
| lineItems.amount | 837 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 837 | 0 | 47 |
| all values | 4666 | 0.0% (0.0% to 0.1%, Wilson) | | | 0 | 340 |

- Invented: 0 of 2581 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 2.5%, Wilson).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 4666 of 4666. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 876 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 22 | 0 | 5 |
| supplierTaxId | 19 | 0 of 19, too few to print | 0 | 19 | 0 | 7 |
| supplierAddress | 21 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 21 | 0 | 6 |
| buyerName | 22 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 22 | 0 | 2 |
| buyerTaxId | 12 | 0 of 12, too few to print | 0 | 12 | 0 | 4 |
| buyerAddress | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 7 |
| series | 7 | 0 of 7, too few to print | 0 | 7 | 0 | 1 |
| number | 23 | 0.0% (0.0% to 14.3%, Wilson) | 0 | 23 | 0 | 3 |
| issueDate | 22 | 0.0% (0.0% to 14.9%, Wilson) | 0 | 22 | 0 | 5 |
| dueDate | 12 | 0 of 12, too few to print | 0 | 12 | 0 | 3 |
| poNumber | 10 | 0 of 10, too few to print | 0 | 10 | 0 | 3 |
| periodStart | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| periodEnd | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| currency | 21 | 0.0% (0.0% to 15.5%, Wilson) | 0 | 21 | 0 | 1 |
| subtotal | 18 | 0 of 18, too few to print | 0 | 18 | 0 | 6 |
| discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 1 |
| taxRate | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 3 |
| tax | 20 | 0.0% (0.0% to 16.1%, Wilson) | 0 | 20 | 0 | 7 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 24 | 0.0% (0.0% to 13.8%, Wilson) | 0 | 24 | 0 | 3 |
| amountDue | 12 | 0 of 12, too few to print | 0 | 12 | 0 | 3 |
| bankAccount | 10 | 0 of 10, too few to print | 0 | 10 | 0 | 5 |
| lineItems.description | 162 | 0.0% (0.0% to 2.3%, Wilson) | 0 | 162 | 0 | 69 |
| lineItems.quantity | 209 | 0.0% (0.0% to 1.8%, Wilson) | 0 | 209 | 0 | 9 |
| lineItems.unitPrice | 178 | 0.0% (0.0% to 2.1%, Wilson) | 0 | 178 | 0 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 0 of 74, too few to print | 0 | 74 | 0 | 38 |
| lineItems.amount | 188 | 0.0% (0.0% to 2.0%, Wilson) | 0 | 188 | 0 | 43 |
| all values | 1128 | 0.0% (0.0% to 0.3%, Wilson) | | | 0 | 274 |

- Invented: 0 of 600 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 12.5%, Wilson).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 1128 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 223 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.5%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 26 | 0 | 1 |
| supplierTaxId | 26 | 0.0% (0.0% to 35.4%, Wilson, approximate) | 0 | 26 | 0 | 0 |
| supplierAddress | 24 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 24 | 0 | 3 |
| buyerName | 23 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 23 | 0 | 1 |
| buyerTaxId | 14 | 0 of 14, too few to print | 0 | 14 | 0 | 0 |
| buyerAddress | 21 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 21 | 0 | 3 |
| series | 8 | 0 of 8, too few to print | 0 | 8 | 0 | 0 |
| number | 26 | 0.0% (0.0% to 12.9%, Wilson) | 0 | 26 | 0 | 0 |
| issueDate | 25 | 0.0% (0.0% to 13.3%, Wilson) | 0 | 25 | 0 | 2 |
| dueDate | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| poNumber | 14 | 0 of 14, too few to print | 0 | 14 | 0 | 0 |
| periodStart | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| periodEnd | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| currency | 20 | 0.0% (0.0% to 16.1%, Wilson) | 0 | 20 | 0 | 0 |
| subtotal | 24 | 0.0% (0.0% to 13.8%, Wilson) | 0 | 24 | 0 | 0 |
| discount | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| taxRate | 18 | 0 of 18, too few to print | 0 | 18 | 0 | 0 |
| tax | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| amountDue | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| bankAccount | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| lineItems.description | 283 | 0.0% (0.0% to 1.3%, Wilson) | 0 | 283 | 0 | 11 |
| lineItems.quantity | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 0 |
| lineItems.unitPrice | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 0 of 135, too few to print | 0 | 135 | 0 | 0 |
| lineItems.amount | 294 | 0.0% (0.0% to 1.3%, Wilson) | 0 | 294 | 0 | 0 |
| all values | 1620 | 0.0% (0.0% to 0.2%, Wilson) | | | 0 | 21 |

- Invented: 0 of 737 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 12.5%, Wilson).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 1620 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 294 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.3%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 29 | 0 | 0 |
| supplierTaxId | 26 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 26 | 0 | 1 |
| supplierAddress | 24 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 24 | 0 | 5 |
| buyerName | 24 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 24 | 0 | 3 |
| buyerTaxId | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| buyerAddress | 24 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 24 | 0 | 3 |
| series | 9 | 0 of 9, too few to print | 0 | 9 | 0 | 0 |
| number | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| issueDate | 26 | 0.0% (0.0% to 12.9%, Wilson) | 0 | 26 | 0 | 3 |
| dueDate | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| poNumber | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 1 |
| periodStart | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| periodEnd | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| currency | 23 | 0.0% (0.0% to 14.3%, Wilson) | 0 | 23 | 0 | 0 |
| subtotal | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| discount | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 0 |
| taxRate | 23 | 0.0% (0.0% to 14.3%, Wilson) | 0 | 23 | 0 | 0 |
| tax | 28 | 0.0% (0.0% to 12.1%, Wilson) | 0 | 28 | 0 | 1 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 29 | 0.0% (0.0% to 11.7%, Wilson) | 0 | 29 | 0 | 0 |
| amountDue | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| bankAccount | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| lineItems.description | 236 | 0.0% (0.0% to 1.6%, Wilson) | 0 | 236 | 0 | 20 |
| lineItems.quantity | 248 | 0.0% (0.0% to 1.5%, Wilson) | 0 | 248 | 0 | 0 |
| lineItems.unitPrice | 244 | 0.0% (0.0% to 1.6%, Wilson) | 0 | 244 | 0 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 0 of 54, too few to print | 0 | 54 | 0 | 0 |
| lineItems.amount | 252 | 0.0% (0.0% to 1.5%, Wilson) | 0 | 252 | 0 | 4 |
| all values | 1445 | 0.0% (0.0% to 0.3%, Wilson) | | | 0 | 45 |

- Invented: 0 of 707 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 11.7%, Wilson).
- Documents accepted: 0 of 29; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 1445 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 256 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.4%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 0 of 18, too few to print | 0 | 18 | 0 | 0 |
| supplierTaxId | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| supplierAddress | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| buyerName | 22 | 0.0% (0.0% to 14.9%, Wilson) | 0 | 22 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 0.0% (0.0% to 14.3%, Wilson) | 0 | 23 | 0 | 0 |
| issueDate | 25 | 0.0% (0.0% to 13.3%, Wilson) | 0 | 25 | 0 | 0 |
| dueDate | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| poNumber | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| subtotal | 45 | 0.0% (0.0% to 7.9%, Wilson) | 0 | 45 | 0 | 0 |
| discount | 7 | 0 of 7, too few to print | 0 | 7 | 0 | 0 |
| tax | 27 | 0.0% (0.0% to 12.5%, Wilson) | 0 | 27 | 0 | 0 |
| serviceCharge | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| rounding | 1 | 0 of 1, too few to print | 0 | 1 | 0 | 0 |
| total | 55 | 0.0% (0.0% to 6.5%, Wilson) | 0 | 55 | 0 | 0 |
| amountDue | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.quantity | 83 | 0.0% (0.0% to 4.4%, Wilson) | 0 | 83 | 0 | 0 |
| lineItems.unitPrice | 19 | 0 of 19, too few to print | 0 | 19 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 0.0% (0.0% to 3.6%, Wilson) | 0 | 103 | 0 | 0 |
| all values | 473 | 0.0% (0.0% to 0.8%, Wilson) | | | 0 | 0 |

- Invented: 0 of 537 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 5.4%, Wilson).
- Documents accepted: 0 of 67; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.8%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.8%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.8%, Wilson). Printed and left out without a word: 473 of 473. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 103 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 1.8%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 0.0% (0.0% to 12.1%, Wilson) | 0 | 28 | 0 | 0 |
| discount | 5 | 0 of 5, too few to print | 0 | 5 | 0 | 0 |
| tax | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| serviceCharge | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| rounding | 1 | 0 of 1, too few to print | 0 | 1 | 0 | 0 |
| total | 39 | 0.0% (0.0% to 9.0%, Wilson) | 0 | 39 | 0 | 0 |
| lineItems.quantity | 83 | 0.0% (0.0% to 4.4%, Wilson) | 0 | 83 | 0 | 0 |
| lineItems.unitPrice | 19 | 0 of 19, too few to print | 0 | 19 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 0.0% (0.0% to 3.6%, Wilson) | 0 | 103 | 0 | 0 |
| all values | 300 | 0.0% (0.0% to 1.3%, Wilson) | | | 0 | 0 |

- Invented: 0 of 363 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 8.4%, Wilson).
- Documents accepted: 0 of 42; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.3%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 1.3%, Wilson). Printed and left out without a word: 300 of 300. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 103 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 1.8%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 0 of 18, too few to print | 0 | 18 | 0 | 0 |
| supplierTaxId | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| supplierAddress | 15 | 0 of 15, too few to print | 0 | 15 | 0 | 0 |
| buyerName | 22 | 0.0% (0.0% to 14.9%, Wilson) | 0 | 22 | 0 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 0.0% (0.0% to 14.3%, Wilson) | 0 | 23 | 0 | 0 |
| issueDate | 25 | 0.0% (0.0% to 13.3%, Wilson) | 0 | 25 | 0 | 0 |
| dueDate | 4 | 0 of 4, too few to print | 0 | 4 | 0 | 0 |
| poNumber | 6 | 0 of 6, too few to print | 0 | 6 | 0 | 0 |
| subtotal | 17 | 0 of 17, too few to print | 0 | 17 | 0 | 0 |
| discount | 2 | 0 of 2, too few to print | 0 | 2 | 0 | 0 |
| tax | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| total | 16 | 0 of 16, too few to print | 0 | 16 | 0 | 0 |
| amountDue | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| all values | 173 | 0.0% (0.0% to 2.2%, Wilson) | | | 0 | 0 |

- Invented: 0 of 174 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 13.3%, Wilson).
- Documents accepted: 0 of 25; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 2.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 2.2%, Wilson). Printed and left out without a word: 173 of 173. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 0.0% (0.0% to 25.9%, Wilson, approximate) | 0 | 77 | 0 | 6 |
| supplierTaxId | 71 | 0.0% (0.0% to 29.9%, Wilson, approximate) | 0 | 71 | 0 | 8 |
| supplierAddress | 69 | 0.0% (0.0% to 25.9%, Wilson, approximate) | 0 | 69 | 0 | 14 |
| buyerName | 69 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 69 | 0 | 6 |
| buyerTaxId | 42 | 0.0% (0.0% to 32.4%, Wilson, approximate) | 0 | 42 | 0 | 4 |
| buyerAddress | 62 | 0.0% (0.0% to 27.8%, Wilson, approximate) | 0 | 62 | 0 | 13 |
| series | 24 | 0.0% (0.0% to 13.8%, Wilson) | 0 | 24 | 0 | 1 |
| number | 76 | 0.0% (0.0% to 4.8%, Wilson) | 0 | 76 | 0 | 3 |
| issueDate | 73 | 0.0% (0.0% to 5.0%, Wilson) | 0 | 73 | 0 | 10 |
| dueDate | 43 | 0.0% (0.0% to 8.2%, Wilson) | 0 | 43 | 0 | 3 |
| poNumber | 39 | 0.0% (0.0% to 9.0%, Wilson) | 0 | 39 | 0 | 4 |
| periodStart | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| periodEnd | 11 | 0 of 11, too few to print | 0 | 11 | 0 | 0 |
| currency | 64 | 0.0% (0.0% to 5.7%, Wilson) | 0 | 64 | 0 | 1 |
| subtotal | 69 | 0.0% (0.0% to 5.3%, Wilson) | 0 | 69 | 0 | 6 |
| discount | 14 | 0 of 14, too few to print | 0 | 14 | 0 | 1 |
| taxRate | 57 | 0.0% (0.0% to 6.3%, Wilson) | 0 | 57 | 0 | 3 |
| tax | 75 | 0.0% (0.0% to 4.9%, Wilson) | 0 | 75 | 0 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 0.0% (0.0% to 4.6%, Wilson) | 0 | 80 | 0 | 3 |
| amountDue | 43 | 0.0% (0.0% to 8.2%, Wilson) | 0 | 43 | 0 | 3 |
| bankAccount | 41 | 0 of 41, too few to print | 0 | 41 | 0 | 5 |
| lineItems.description | 681 | 0.0% (0.0% to 0.6%, Wilson) | 0 | 681 | 0 | 100 |
| lineItems.quantity | 720 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 720 | 0 | 9 |
| lineItems.unitPrice | 685 | 0.0% (0.0% to 0.6%, Wilson) | 0 | 685 | 0 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 0.0% (0.0% to 1.4%, Wilson) | 0 | 263 | 0 | 38 |
| lineItems.amount | 734 | 0.0% (0.0% to 0.5%, Wilson) | 0 | 734 | 0 | 47 |
| all values | 4193 | 0.0% (0.0% to 0.1%, Wilson) | | | 0 | 340 |

- Invented: 0 of 2044 fields the paper does not print.
- Whole documents right: 0.0% (0.0% to 4.4%, Wilson).
- Documents accepted: 0 of 83; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 4193 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 773 on the paper and 0 given (precision none, recall 0, F1 none); 0 invented; cells 0.0% (0.0% to 0.1%, Wilson).
- Calibration: 0 values with a confidence, 0 without; ECE none over 0 non-empty bins.
