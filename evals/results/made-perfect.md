# a perfect reader

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 300 documents

### all: 300 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 185 | 100.0% (82.4% to 100.0%, Wilson) | 0 | 0 | 185 | 15 |
| supplierTaxId | 132 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 132 | 18 |
| supplierAddress | 166 | 100.0% (81.6% to 100.0%, Wilson) | 0 | 0 | 166 | 27 |
| buyerName | 161 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 161 | 13 |
| buyerTaxId | 79 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 79 | 6 |
| buyerAddress | 114 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 114 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 182 | 100.0% (97.9% to 100.0%, Wilson) | 0 | 0 | 182 | 5 |
| issueDate | 181 | 100.0% (97.9% to 100.0%, Wilson) | 0 | 0 | 181 | 19 |
| dueDate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 4 |
| poNumber | 67 | 100.0% (94.6% to 100.0%, Wilson) | 0 | 0 | 67 | 6 |
| periodStart | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| periodEnd | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| currency | 134 | 100.0% (97.2% to 100.0%, Wilson) | 0 | 0 | 134 | 2 |
| subtotal | 213 | 100.0% (98.2% to 100.0%, Wilson) | 0 | 0 | 146 | 10 |
| discount | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 35 | 0 |
| taxRate | 117 | 100.0% (96.8% to 100.0%, Wilson) | 0 | 0 | 117 | 2 |
| tax | 198 | 100.0% (98.1% to 100.0%, Wilson) | 0 | 0 | 151 | 12 |
| serviceCharge | 13 | 13 of 13, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 279 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 181 | 7 |
| amountDue | 80 | 100.0% (95.4% to 100.0%, Wilson) | 0 | 0 | 80 | 3 |
| bankAccount | 78 | 78 of 78, too few to print | 0 | 0 | 78 | 5 |
| lineItems.description | 1163 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1163 | 161 |
| lineItems.quantity | 1456 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1246 | 8 |
| lineItems.unitPrice | 1243 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1193 | 61 |
| lineItems.discount | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1476 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1256 | 68 |
| all values | 8296 | 100.0% (100.0% to 100.0%, Wilson) | | | 7583 | 524 |

- Invented: 0 of 4741 fields the paper does not print.
- Whole documents right: 100.0% (98.7% to 100.0%, Wilson).
- Documents accepted: 278 of 300; of them not wholly right: 0.0% (0.0% to 1.4%, Wilson).
- Coverage: 100.0% (100.0% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.1%, Wilson); silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.1%, Wilson); silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 0 of 8296. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1542 right of 1542 on the paper and 1542 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.9% to 100.0%, Wilson).
- Calibration: 8296 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level heavy: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 8 |
| supplierTaxId | 32 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 32 | 16 |
| supplierAddress | 34 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 34 | 16 |
| buyerName | 36 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 36 | 9 |
| buyerTaxId | 21 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 21 | 5 |
| buyerAddress | 32 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 32 | 13 |
| series | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| number | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 5 |
| issueDate | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 39 | 11 |
| dueDate | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 4 |
| poNumber | 19 | 19 of 19, too few to print | 0 | 0 | 19 | 6 |
| periodStart | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 1 |
| periodEnd | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 1 |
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
| lineItems.description | 320 | 100.0% (98.8% to 100.0%, Wilson) | 0 | 0 | 320 | 109 |
| lineItems.quantity | 398 | 100.0% (99.0% to 100.0%, Wilson) | 0 | 0 | 398 | 8 |
| lineItems.unitPrice | 354 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 354 | 52 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 99 | 100.0% (96.3% to 100.0%, Wilson) | 0 | 0 | 99 | 42 |
| lineItems.amount | 374 | 100.0% (99.0% to 100.0%, Wilson) | 0 | 0 | 374 | 55 |
| all values | 2143 | 100.0% (99.8% to 100.0%, Wilson) | | | 2143 | 402 |

- Invented: 0 of 1174 fields the paper does not print.
- Whole documents right: 100.0% (92.9% to 100.0%, Wilson).
- Documents accepted: 50 of 50; of them not wholly right: 0.0% (0.0% to 7.1%, Wilson).
- Coverage: 100.0% (99.8% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.2%, Wilson); silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.2%, Wilson); silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 0 of 2143. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 426 right of 426 on the paper and 426 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.8% to 100.0%, Wilson).
- Calibration: 2143 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level light: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 47 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 47 | 3 |
| supplierTaxId | 47 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 47 | 0 |
| supplierAddress | 48 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 48 | 2 |
| buyerName | 44 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 44 | 1 |
| buyerTaxId | 28 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 28 | 0 |
| buyerAddress | 43 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 43 | 2 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| number | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 0 |
| issueDate | 48 | 100.0% (92.6% to 100.0%, Wilson) | 0 | 0 | 48 | 2 |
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
| bankAccount | 27 | 27 of 27, too few to print | 0 | 0 | 27 | 0 |
| lineItems.description | 430 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 430 | 10 |
| lineItems.quantity | 414 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 414 | 0 |
| lineItems.unitPrice | 414 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 414 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 123 | 100.0% (97.0% to 100.0%, Wilson) | 0 | 0 | 123 | 0 |
| lineItems.amount | 440 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 440 | 0 |
| all values | 2544 | 100.0% (99.9% to 100.0%, Wilson) | | | 2544 | 20 |

- Invented: 0 of 1221 fields the paper does not print.
- Whole documents right: 100.0% (92.9% to 100.0%, Wilson).
- Documents accepted: 50 of 50; of them not wholly right: 0.0% (0.0% to 7.1%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.1%, Wilson); silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.1%, Wilson); silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 0 of 2544. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 440 right of 440 on the paper and 440 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.8% to 100.0%, Wilson).
- Calibration: 2544 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level medium: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 46 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 46 | 4 |
| supplierTaxId | 46 | 100.0% (61.0% to 100.0%, Wilson, approximate) | 0 | 0 | 46 | 2 |
| supplierAddress | 41 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 41 | 9 |
| buyerName | 43 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 43 | 3 |
| buyerTaxId | 30 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 30 | 1 |
| buyerAddress | 39 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 39 | 7 |
| series | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| number | 48 | 100.0% (92.6% to 100.0%, Wilson) | 0 | 0 | 48 | 0 |
| issueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 6 |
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
| lineItems.description | 413 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 413 | 42 |
| lineItems.quantity | 434 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 434 | 0 |
| lineItems.unitPrice | 425 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 425 | 9 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 117 | 117 of 117, too few to print | 0 | 0 | 117 | 0 |
| lineItems.amount | 442 | 100.0% (99.1% to 100.0%, Wilson) | 0 | 0 | 442 | 13 |
| all values | 2537 | 100.0% (99.9% to 100.0%, Wilson) | | | 2537 | 102 |

- Invented: 0 of 1237 fields the paper does not print.
- Whole documents right: 100.0% (92.9% to 100.0%, Wilson).
- Documents accepted: 50 of 50; of them not wholly right: 0.0% (0.0% to 7.1%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.1%, Wilson); silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.1%, Wilson); silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 0 of 2537. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 455 right of 455 on the paper and 455 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.8% to 100.0%, Wilson).
- Calibration: 2537 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level none: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 43 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 87 | 100.0% (95.8% to 100.0%, Wilson) | 0 | 0 | 20 | 0 |
| discount | 11 | 11 of 11, too few to print | 0 | 0 | 6 | 0 |
| tax | 60 | 100.0% (94.0% to 100.0%, Wilson) | 0 | 0 | 13 | 0 |
| serviceCharge | 13 | 13 of 13, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 136 | 100.0% (97.3% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 100.0% (98.2% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.discount | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 220 | 100.0% (98.3% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| all values | 1072 | 100.0% (99.6% to 100.0%, Wilson) | | | 359 | 0 |

- Invented: 0 of 1109 fields the paper does not print.
- Whole documents right: 100.0% (97.5% to 100.0%, Wilson).
- Documents accepted: 128 of 150; of them not wholly right: 0.0% (0.0% to 2.9%, Wilson).
- Coverage: 100.0% (99.6% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.4%, Wilson); silent error over all values: 0.0% (0.0% to 0.4%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.4%, Wilson); silent error over all values 0.0% (0.0% to 0.4%, Wilson). Printed and left out without a word: 0 of 1072. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 221 right of 221 on the paper and 221 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.2% to 100.0%, Wilson).
- Calibration: 1072 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 100.0% (94.6% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| serviceCharge | 13 | 13 of 13, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 100.0% (96.2% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 100.0% (98.2% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.discount | 3 | 3 of 3, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 220 | 100.0% (98.3% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| all values | 713 | 100.0% (99.5% to 100.0%, Wilson) | | | 0 | 0 |

- Invented: 0 of 768 fields the paper does not print.
- Whole documents right: 100.0% (96.3% to 100.0%, Wilson).
- Documents accepted: 96 of 100; of them not wholly right: 0.0% (0.0% to 3.9%, Wilson).
- Coverage: 100.0% (99.5% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.5%, Wilson); silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.5%, Wilson); silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 0 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 221 right of 221 on the paper and 221 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.2% to 100.0%, Wilson).
- Calibration: 713 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### source fatura: 50 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 50 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 50 | 0 |
| supplierTaxId | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 0 |
| supplierAddress | 43 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 43 | 0 |
| buyerName | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| issueDate | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 50 | 0 |
| dueDate | 44 | 100.0% (92.0% to 100.0%, Wilson) | 0 | 0 | 44 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 20 | 0 |
| discount | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| tax | 13 | 13 of 13, too few to print | 0 | 0 | 13 | 0 |
| total | 38 | 100.0% (90.8% to 100.0%, Wilson) | 0 | 0 | 38 | 0 |
| amountDue | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| all values | 359 | 100.0% (98.9% to 100.0%, Wilson) | | | 359 | 0 |

- Invented: 0 of 341 fields the paper does not print.
- Whole documents right: 100.0% (92.9% to 100.0%, Wilson).
- Documents accepted: 32 of 50; of them not wholly right: 0.0% (0.0% to 10.7%, Wilson).
- Coverage: 100.0% (98.9% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 1.1%, Wilson); silent error over all values: 0.0% (0.0% to 1.1%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 1.1%, Wilson); silent error over all values 0.0% (0.0% to 1.1%, Wilson). Printed and left out without a word: 0 of 359. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 359 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### source generated: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 135 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 135 | 15 |
| supplierTaxId | 125 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 125 | 18 |
| supplierAddress | 123 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 123 | 27 |
| buyerName | 123 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 123 | 13 |
| buyerTaxId | 79 | 100.0% (56.5% to 100.0%, Wilson, approximate) | 0 | 0 | 79 | 6 |
| buyerAddress | 114 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 114 | 22 |
| series | 40 | 100.0% (91.2% to 100.0%, Wilson) | 0 | 0 | 40 | 6 |
| number | 138 | 100.0% (97.3% to 100.0%, Wilson) | 0 | 0 | 138 | 5 |
| issueDate | 131 | 100.0% (97.2% to 100.0%, Wilson) | 0 | 0 | 131 | 19 |
| dueDate | 79 | 100.0% (95.4% to 100.0%, Wilson) | 0 | 0 | 79 | 4 |
| poNumber | 61 | 100.0% (94.1% to 100.0%, Wilson) | 0 | 0 | 61 | 6 |
| periodStart | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
| periodEnd | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 1 |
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
| lineItems.description | 1163 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1163 | 161 |
| lineItems.quantity | 1246 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1246 | 8 |
| lineItems.unitPrice | 1193 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1193 | 61 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 339 | 100.0% (98.9% to 100.0%, Wilson) | 0 | 0 | 339 | 42 |
| lineItems.amount | 1256 | 100.0% (99.7% to 100.0%, Wilson) | 0 | 0 | 1256 | 68 |
| all values | 7224 | 100.0% (100.0% to 100.0%, Wilson) | | | 7224 | 524 |

- Invented: 0 of 3632 fields the paper does not print.
- Whole documents right: 100.0% (97.5% to 100.0%, Wilson).
- Documents accepted: 150 of 150; of them not wholly right: 0.0% (0.0% to 2.5%, Wilson).
- Coverage: 100.0% (100.0% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.1%, Wilson); silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.1%, Wilson); silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 0 of 7224. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 1321 right of 1321 on the paper and 1321 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.9% to 100.0%, Wilson).
- Calibration: 7224 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 100.0% (82.4% to 100.0%, Wilson) | 0 | 0 | 95 | 6 |
| supplierTaxId | 82 | 100.0% (77.2% to 100.0%, Wilson) | 0 | 0 | 82 | 8 |
| supplierAddress | 84 | 100.0% (83.2% to 100.0%, Wilson) | 0 | 0 | 84 | 14 |
| buyerName | 91 | 100.0% (89.3% to 100.0%, Wilson) | 0 | 0 | 91 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 62 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 99 | 100.0% (96.3% to 100.0%, Wilson) | 0 | 0 | 99 | 3 |
| issueDate | 98 | 100.0% (96.2% to 100.0%, Wilson) | 0 | 0 | 98 | 10 |
| dueDate | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| poNumber | 45 | 100.0% (92.1% to 100.0%, Wilson) | 0 | 0 | 45 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| currency | 64 | 100.0% (94.3% to 100.0%, Wilson) | 0 | 0 | 64 | 1 |
| subtotal | 114 | 100.0% (96.7% to 100.0%, Wilson) | 0 | 0 | 86 | 6 |
| discount | 21 | 100.0% (84.5% to 100.0%, Wilson) | 0 | 0 | 16 | 1 |
| taxRate | 57 | 100.0% (93.7% to 100.0%, Wilson) | 0 | 0 | 57 | 3 |
| tax | 102 | 100.0% (96.4% to 100.0%, Wilson) | 0 | 0 | 86 | 8 |
| serviceCharge | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 135 | 100.0% (97.2% to 100.0%, Wilson) | 0 | 0 | 96 | 3 |
| amountDue | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 46 | 3 |
| bankAccount | 41 | 41 of 41, too few to print | 0 | 0 | 41 | 5 |
| lineItems.description | 681 | 100.0% (99.4% to 100.0%, Wilson) | 0 | 0 | 681 | 100 |
| lineItems.quantity | 803 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 720 | 9 |
| lineItems.unitPrice | 704 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 685 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 38 |
| lineItems.amount | 837 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 734 | 47 |
| all values | 4666 | 100.0% (99.9% to 100.0%, Wilson) | | | 4366 | 340 |

- Invented: 0 of 2581 fields the paper does not print.
- Whole documents right: 100.0% (97.5% to 100.0%, Wilson).
- Documents accepted: 135 of 150; of them not wholly right: 0.0% (0.0% to 2.8%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.1%, Wilson); silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.1%, Wilson); silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 0 of 4666. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 876 right of 876 on the paper and 876 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.9% to 100.0%, Wilson).
- Calibration: 4666 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 22 | 5 |
| supplierTaxId | 19 | 19 of 19, too few to print | 0 | 0 | 19 | 7 |
| supplierAddress | 21 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 21 | 6 |
| buyerName | 22 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 22 | 2 |
| buyerTaxId | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 4 |
| buyerAddress | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 7 |
| series | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 1 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 3 |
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
| total | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 3 |
| amountDue | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| bankAccount | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| lineItems.description | 162 | 100.0% (97.7% to 100.0%, Wilson) | 0 | 0 | 162 | 69 |
| lineItems.quantity | 209 | 100.0% (98.2% to 100.0%, Wilson) | 0 | 0 | 209 | 9 |
| lineItems.unitPrice | 178 | 100.0% (97.9% to 100.0%, Wilson) | 0 | 0 | 178 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 74 of 74, too few to print | 0 | 0 | 74 | 38 |
| lineItems.amount | 188 | 100.0% (98.0% to 100.0%, Wilson) | 0 | 0 | 188 | 43 |
| all values | 1128 | 100.0% (99.7% to 100.0%, Wilson) | | | 1128 | 274 |

- Invented: 0 of 600 fields the paper does not print.
- Whole documents right: 100.0% (87.5% to 100.0%, Wilson).
- Documents accepted: 27 of 27; of them not wholly right: 0.0% (0.0% to 12.5%, Wilson).
- Coverage: 100.0% (99.7% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.3%, Wilson); silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.3%, Wilson); silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 0 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 223 right of 223 on the paper and 223 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.5% to 100.0%, Wilson).
- Calibration: 1128 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 1 |
| supplierTaxId | 26 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 0 |
| supplierAddress | 24 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 24 | 3 |
| buyerName | 23 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 23 | 1 |
| buyerTaxId | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| buyerAddress | 21 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 21 | 3 |
| series | 8 | 8 of 8, too few to print | 0 | 0 | 8 | 0 |
| number | 26 | 100.0% (87.1% to 100.0%, Wilson) | 0 | 0 | 26 | 0 |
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
| lineItems.description | 283 | 100.0% (98.7% to 100.0%, Wilson) | 0 | 0 | 283 | 11 |
| lineItems.quantity | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 0 |
| lineItems.unitPrice | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 135 of 135, too few to print | 0 | 0 | 135 | 0 |
| lineItems.amount | 294 | 100.0% (98.7% to 100.0%, Wilson) | 0 | 0 | 294 | 0 |
| all values | 1620 | 100.0% (99.8% to 100.0%, Wilson) | | | 1620 | 21 |

- Invented: 0 of 737 fields the paper does not print.
- Whole documents right: 100.0% (87.5% to 100.0%, Wilson).
- Documents accepted: 27 of 27; of them not wholly right: 0.0% (0.0% to 12.5%, Wilson).
- Coverage: 100.0% (99.8% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.2%, Wilson); silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.2%, Wilson); silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 0 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 294 right of 294 on the paper and 294 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.7% to 100.0%, Wilson).
- Calibration: 1620 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 29 | 0 |
| supplierTaxId | 26 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 1 |
| supplierAddress | 24 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 24 | 5 |
| buyerName | 24 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 24 | 3 |
| buyerTaxId | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| buyerAddress | 24 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 24 | 3 |
| series | 9 | 9 of 9, too few to print | 0 | 0 | 9 | 0 |
| number | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 27 | 0 |
| issueDate | 26 | 100.0% (87.1% to 100.0%, Wilson) | 0 | 0 | 26 | 3 |
| dueDate | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| poNumber | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| periodStart | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| periodEnd | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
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
| lineItems.description | 236 | 100.0% (98.4% to 100.0%, Wilson) | 0 | 0 | 236 | 20 |
| lineItems.quantity | 248 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 248 | 0 |
| lineItems.unitPrice | 244 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 244 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 54 of 54, too few to print | 0 | 0 | 54 | 0 |
| lineItems.amount | 252 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 252 | 4 |
| all values | 1445 | 100.0% (99.7% to 100.0%, Wilson) | | | 1445 | 45 |

- Invented: 0 of 707 fields the paper does not print.
- Whole documents right: 100.0% (88.3% to 100.0%, Wilson).
- Documents accepted: 29 of 29; of them not wholly right: 0.0% (0.0% to 11.7%, Wilson).
- Coverage: 100.0% (99.7% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.3%, Wilson); silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.3%, Wilson); silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 0 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 256 right of 256 on the paper and 256 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.6% to 100.0%, Wilson).
- Calibration: 1445 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 18 of 18, too few to print | 0 | 0 | 18 | 0 |
| supplierTaxId | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| supplierAddress | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 45 | 100.0% (92.1% to 100.0%, Wilson) | 0 | 0 | 17 | 0 |
| discount | 7 | 7 of 7, too few to print | 0 | 0 | 2 | 0 |
| tax | 27 | 100.0% (87.5% to 100.0%, Wilson) | 0 | 0 | 11 | 0 |
| serviceCharge | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 55 | 100.0% (93.5% to 100.0%, Wilson) | 0 | 0 | 16 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| lineItems.quantity | 83 | 100.0% (95.6% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.unitPrice | 19 | 19 of 19, too few to print | 0 | 0 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 100.0% (96.4% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| all values | 473 | 100.0% (99.2% to 100.0%, Wilson) | | | 173 | 0 |

- Invented: 0 of 537 fields the paper does not print.
- Whole documents right: 100.0% (94.6% to 100.0%, Wilson).
- Documents accepted: 52 of 67; of them not wholly right: 0.0% (0.0% to 6.9%, Wilson).
- Coverage: 100.0% (99.2% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.8%, Wilson); silent error over all values: 0.0% (0.0% to 0.8%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.8%, Wilson); silent error over all values 0.0% (0.0% to 0.8%, Wilson). Printed and left out without a word: 0 of 473. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 103 right of 103 on the paper and 103 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (98.2% to 100.0%, Wilson).
- Calibration: 473 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 16 | 16 of 16, too few to print | 0 | 0 | 0 | 0 |
| serviceCharge | 6 | 6 of 6, too few to print | 0 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.quantity | 83 | 100.0% (95.6% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.unitPrice | 19 | 19 of 19, too few to print | 0 | 0 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 100.0% (96.4% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| all values | 300 | 100.0% (98.7% to 100.0%, Wilson) | | | 0 | 0 |

- Invented: 0 of 363 fields the paper does not print.
- Whole documents right: 100.0% (91.6% to 100.0%, Wilson).
- Documents accepted: 38 of 42; of them not wholly right: 0.0% (0.0% to 9.2%, Wilson).
- Coverage: 100.0% (98.7% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 1.3%, Wilson); silent error over all values: 0.0% (0.0% to 1.3%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 1.3%, Wilson); silent error over all values 0.0% (0.0% to 1.3%, Wilson). Printed and left out without a word: 0 of 300. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 103 right of 103 on the paper and 103 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (98.2% to 100.0%, Wilson).
- Calibration: 300 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 18 of 18, too few to print | 0 | 0 | 18 | 0 |
| supplierTaxId | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| supplierAddress | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 17 | 17 of 17, too few to print | 0 | 0 | 17 | 0 |
| discount | 2 | 2 of 2, too few to print | 0 | 0 | 2 | 0 |
| tax | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| total | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| all values | 173 | 100.0% (97.8% to 100.0%, Wilson) | | | 173 | 0 |

- Invented: 0 of 174 fields the paper does not print.
- Whole documents right: 100.0% (86.7% to 100.0%, Wilson).
- Documents accepted: 14 of 25; of them not wholly right: 0 of 14, too few to print.
- Coverage: 100.0% (97.8% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 2.2%, Wilson); silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 2.2%, Wilson); silent error over all values 0.0% (0.0% to 2.2%, Wilson). Printed and left out without a word: 0 of 173. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 173 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 100.0% (74.1% to 100.0%, Wilson, approximate) | 0 | 0 | 77 | 6 |
| supplierTaxId | 71 | 100.0% (70.1% to 100.0%, Wilson, approximate) | 0 | 0 | 71 | 8 |
| supplierAddress | 69 | 100.0% (74.1% to 100.0%, Wilson, approximate) | 0 | 0 | 69 | 14 |
| buyerName | 69 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 69 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 100.0% (72.3% to 100.0%, Wilson, approximate) | 0 | 0 | 62 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 76 | 100.0% (95.2% to 100.0%, Wilson) | 0 | 0 | 76 | 3 |
| issueDate | 73 | 100.0% (95.0% to 100.0%, Wilson) | 0 | 0 | 73 | 10 |
| dueDate | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| poNumber | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 39 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| currency | 64 | 100.0% (94.3% to 100.0%, Wilson) | 0 | 0 | 64 | 1 |
| subtotal | 69 | 100.0% (94.7% to 100.0%, Wilson) | 0 | 0 | 69 | 6 |
| discount | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 1 |
| taxRate | 57 | 100.0% (93.7% to 100.0%, Wilson) | 0 | 0 | 57 | 3 |
| tax | 75 | 100.0% (95.1% to 100.0%, Wilson) | 0 | 0 | 75 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 100.0% (95.4% to 100.0%, Wilson) | 0 | 0 | 80 | 3 |
| amountDue | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| bankAccount | 41 | 41 of 41, too few to print | 0 | 0 | 41 | 5 |
| lineItems.description | 681 | 100.0% (99.4% to 100.0%, Wilson) | 0 | 0 | 681 | 100 |
| lineItems.quantity | 720 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 720 | 9 |
| lineItems.unitPrice | 685 | 100.0% (99.4% to 100.0%, Wilson) | 0 | 0 | 685 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 38 |
| lineItems.amount | 734 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 734 | 47 |
| all values | 4193 | 100.0% (99.9% to 100.0%, Wilson) | | | 4193 | 340 |

- Invented: 0 of 2044 fields the paper does not print.
- Whole documents right: 100.0% (95.6% to 100.0%, Wilson).
- Documents accepted: 83 of 83; of them not wholly right: 0.0% (0.0% to 4.4%, Wilson).
- Coverage: 100.0% (99.9% to 100.0%, Wilson); error among accepted values: 0.0% (0.0% to 0.1%, Wilson); silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.1%, Wilson); silent error over all values 0.0% (0.0% to 0.1%, Wilson). Printed and left out without a word: 0 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 773 right of 773 on the paper and 773 given (precision 1, recall 1, F1 1); 0 invented; cells 100.0% (99.9% to 100.0%, Wilson).
- Calibration: 4193 values with a confidence, 0 without; ECE 0 over 1 non-empty bins.
