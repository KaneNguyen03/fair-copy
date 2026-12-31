# A and B merged, test

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 57.9% (27.5% to 86.7%) | 40 | 0 | 55 | 6 |
| supplierTaxId | 82 | 89.0% (74.2% to 97.4%) | 8 | 1 | 72 | 8 |
| supplierAddress | 84 | 35.7% (16.8% to 65.6%) | 54 | 0 | 30 | 14 |
| buyerName | 91 | 75.8% (53.2% to 94.7%) | 22 | 0 | 69 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 62.9% (35.4% to 82.1%, approximate) | 22 | 1 | 39 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 99 | 85.9% (78.8% to 91.9%) | 13 | 1 | 85 | 3 |
| issueDate | 98 | 100.0% (96.2% to 100.0%, Wilson) | 0 | 0 | 98 | 10 |
| dueDate | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| poNumber | 45 | 100.0% (92.1% to 100.0%, Wilson) | 0 | 0 | 45 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| currency | 64 | 100.0% (94.3% to 100.0%, Wilson) | 0 | 0 | 63 | 1 |
| subtotal | 114 | 95.6% (91.2% to 99.1%) | 4 | 1 | 80 | 6 |
| discount | 21 | 95.2% (85.7% to 100.0%) | 1 | 0 | 15 | 1 |
| taxRate | 57 | 100.0% (93.7% to 100.0%, Wilson) | 0 | 0 | 57 | 3 |
| tax | 102 | 95.1% (90.2% to 99.0%) | 5 | 0 | 83 | 8 |
| serviceCharge | 6 | 4 of 6, too few to print | 2 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 135 | 94.1% (90.4% to 97.8%) | 8 | 0 | 88 | 3 |
| amountDue | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 46 | 3 |
| bankAccount | 41 | 40 of 41, too few to print | 0 | 1 | 40 | 5 |
| lineItems.description | 681 | 83.0% (73.4% to 90.6%) | 116 | 0 | 565 | 100 |
| lineItems.quantity | 803 | 99.4% (98.6% to 99.9%) | 2 | 3 | 720 | 9 |
| lineItems.unitPrice | 704 | 99.7% (99.2% to 100.0%) | 0 | 2 | 671 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 38 |
| lineItems.amount | 837 | 97.4% (94.0% to 99.3%) | 7 | 15 | 725 | 47 |
| all values | 4666 | 92.9% (90.6% to 94.8%) | | | 4044 | 340 |

- Invented: 540 of 2581 fields the paper does not print.
- Whole documents right: 7.3% (3.3% to 11.3%).
- Documents accepted: 2 of 150; of them not wholly right: 0 of 2, too few to print.
- Coverage: 86.2% (82.8% to 88.9%); error among accepted values: 0.1% (0.0% to 0.3%); silent error over all values: 0.1% (0.0% to 0.3%).
- With what is made up counted in: faults among accepted values 0.7% (0.3% to 1.2%); silent error over all values 0.6% (0.3% to 1.1%). Printed and left out without a word: 18 of 4666. Accepted where the key says nothing: 262. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 733 right of 876 on the paper and 926 given (precision 0.7916, recall 0.8368, F1 0.8135); 62 invented; cells 95.6% (93.4% to 97.2%).
- Calibration: 4641 values with a confidence, 0 without; ECE 0.0329 over 2 non-empty bins.

### level heavy: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 22 | 54.5% (8.7% to 88.5%, approximate) | 10 | 0 | 12 | 5 |
| supplierTaxId | 19 | 18 of 19, too few to print | 1 | 0 | 17 | 7 |
| supplierAddress | 21 | 23.8% (0.0% to 52.9%, approximate) | 16 | 0 | 5 | 6 |
| buyerName | 22 | 68.2% (33.3% to 96.3%, approximate) | 7 | 0 | 15 | 2 |
| buyerTaxId | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 4 |
| buyerAddress | 17 | 9 of 17, too few to print | 7 | 1 | 9 | 7 |
| series | 7 | 7 of 7, too few to print | 0 | 0 | 7 | 1 |
| number | 23 | 82.6% (65.2% to 95.7%) | 3 | 1 | 19 | 3 |
| issueDate | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 5 |
| dueDate | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| poNumber | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 3 |
| periodStart | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| periodEnd | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| currency | 21 | 100.0% (84.5% to 100.0%, Wilson) | 0 | 0 | 20 | 1 |
| subtotal | 18 | 17 of 18, too few to print | 0 | 1 | 17 | 6 |
| discount | 3 | 3 of 3, too few to print | 0 | 0 | 2 | 1 |
| taxRate | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 3 |
| tax | 20 | 100.0% (83.9% to 100.0%, Wilson) | 0 | 0 | 19 | 7 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 24 | 91.7% (79.2% to 100.0%) | 2 | 0 | 22 | 3 |
| amountDue | 12 | 12 of 12, too few to print | 0 | 0 | 12 | 3 |
| bankAccount | 10 | 10 of 10, too few to print | 0 | 0 | 10 | 5 |
| lineItems.description | 162 | 73.5% (46.0% to 90.8%) | 43 | 0 | 119 | 69 |
| lineItems.quantity | 209 | 100.0% (98.2% to 100.0%, Wilson) | 0 | 0 | 209 | 9 |
| lineItems.unitPrice | 178 | 99.4% (97.7% to 100.0%) | 0 | 1 | 174 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 74 of 74, too few to print | 0 | 0 | 74 | 38 |
| lineItems.amount | 188 | 97.9% (92.5% to 100.0%) | 1 | 3 | 182 | 43 |
| all values | 1128 | 91.4% (86.1% to 95.2%) | | | 1022 | 274 |

- Invented: 90 of 600 fields the paper does not print.
- Whole documents right: 3.7% (0.0% to 11.1%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 81.2% (72.8% to 86.8%); error among accepted values: 0.0% (0.0% to 0.4%, Wilson); silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.4%, Wilson); silent error over all values 0.0% (0.0% to 0.3%, Wilson). Printed and left out without a word: 2 of 1128. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 175 right of 223 on the paper and 226 given (precision 0.7743, recall 0.7848, F1 0.7795); 3 invented; cells 94.1% (89.2% to 97.3%).
- Calibration: 1121 values with a confidence, 0 without; ECE 0.0538 over 2 non-empty bins.

### level light: 27 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 26 | 46.2% (10.0% to 79.2%, approximate) | 14 | 0 | 12 | 1 |
| supplierTaxId | 26 | 100.0% (64.6% to 100.0%, Wilson, approximate) | 0 | 0 | 26 | 0 |
| supplierAddress | 24 | 25.0% (2.6% to 61.1%, approximate) | 18 | 0 | 6 | 3 |
| buyerName | 23 | 69.6% (31.6% to 92.9%, approximate) | 7 | 0 | 16 | 1 |
| buyerTaxId | 14 | 14 of 14, too few to print | 0 | 0 | 14 | 0 |
| buyerAddress | 21 | 76.2% (40.0% to 96.0%, approximate) | 5 | 0 | 16 | 3 |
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
| lineItems.description | 283 | 88.3% (71.8% to 97.3%) | 33 | 0 | 250 | 11 |
| lineItems.quantity | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 0 |
| lineItems.unitPrice | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 135 of 135, too few to print | 0 | 0 | 135 | 0 |
| lineItems.amount | 294 | 100.0% (98.7% to 100.0%, Wilson) | 0 | 0 | 293 | 0 |
| all values | 1620 | 94.9% (90.5% to 97.5%) | | | 1536 | 21 |

- Invented: 138 of 737 fields the paper does not print.
- Whole documents right: 7.4% (0.0% to 18.5%).
- Documents accepted: 2 of 27; of them not wholly right: 0 of 2, too few to print.
- Coverage: 93.2% (88.1% to 96.3%); error among accepted values: 0.0% (0.0% to 0.3%, Wilson); silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- With what is made up counted in: faults among accepted values 0.0% (0.0% to 0.3%, Wilson); silent error over all values 0.0% (0.0% to 0.2%, Wilson). Printed and left out without a word: 0 of 1620. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 261 right of 294 on the paper and 294 given (precision 0.8878, recall 0.8878, F1 0.8878); 0 invented; cells 97.3% (93.7% to 99.5%).
- Calibration: 1620 values with a confidence, 0 without; ECE 0.0035 over 2 non-empty bins.

### level medium: 29 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 29 | 48.3% (12.9% to 88.9%, approximate) | 15 | 0 | 14 | 0 |
| supplierTaxId | 26 | 96.2% (88.9% to 100.0%, approximate) | 1 | 0 | 25 | 1 |
| supplierAddress | 24 | 20.8% (0.0% to 52.0%, approximate) | 19 | 0 | 5 | 5 |
| buyerName | 24 | 66.7% (26.3% to 91.7%, approximate) | 8 | 0 | 16 | 3 |
| buyerTaxId | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| buyerAddress | 24 | 58.3% (28.6% to 80.8%, approximate) | 10 | 0 | 14 | 3 |
| series | 9 | 9 of 9, too few to print | 0 | 0 | 9 | 0 |
| number | 27 | 85.2% (70.4% to 96.3%) | 4 | 0 | 23 | 0 |
| issueDate | 26 | 100.0% (87.1% to 100.0%, Wilson) | 0 | 0 | 26 | 3 |
| dueDate | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| poNumber | 15 | 15 of 15, too few to print | 0 | 0 | 15 | 1 |
| periodStart | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| periodEnd | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| currency | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| subtotal | 27 | 96.3% (88.9% to 100.0%) | 1 | 0 | 26 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 5 | 0 |
| taxRate | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| tax | 28 | 100.0% (87.9% to 100.0%, Wilson) | 0 | 0 | 27 | 1 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 29 | 100.0% (88.3% to 100.0%, Wilson) | 0 | 0 | 28 | 0 |
| amountDue | 16 | 16 of 16, too few to print | 0 | 0 | 16 | 0 |
| bankAccount | 16 | 15 of 16, too few to print | 0 | 1 | 15 | 0 |
| lineItems.description | 236 | 83.1% (68.0% to 92.8%) | 40 | 0 | 196 | 20 |
| lineItems.quantity | 248 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 248 | 0 |
| lineItems.unitPrice | 244 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 234 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 54 of 54, too few to print | 0 | 0 | 54 | 0 |
| lineItems.amount | 252 | 100.0% (98.5% to 100.0%, Wilson) | 0 | 0 | 250 | 4 |
| all values | 1445 | 93.1% (89.6% to 95.7%) | | | 1332 | 45 |

- Invented: 98 of 707 fields the paper does not print.
- Whole documents right: 3.4% (0.0% to 10.3%).
- Documents accepted: 0 of 29; of them not wholly right: 0 of 0, too few to print.
- Coverage: 88.2% (83.5% to 92.0%); error among accepted values: 0.2% (0.0% to 0.5%); silent error over all values: 0.1% (0.0% to 0.4%).
- With what is made up counted in: faults among accepted values 0.2% (0.0% to 0.5%); silent error over all values 0.1% (0.0% to 0.4%). Printed and left out without a word: 0 of 1445. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 216 right of 256 on the paper and 257 given (precision 0.8405, recall 0.8438, F1 0.8421); 1 invented; cells 96.1% (92.9% to 98.3%).
- Calibration: 1444 values with a confidence, 0 without; ECE 0.019 over 2 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 17 of 18, too few to print | 1 | 0 | 17 | 0 |
| supplierTaxId | 11 | 4 of 11, too few to print | 6 | 1 | 4 | 0 |
| supplierAddress | 15 | 14 of 15, too few to print | 1 | 0 | 14 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 45 | 93.3% (84.4% to 100.0%) | 3 | 0 | 13 | 0 |
| discount | 7 | 6 of 7, too few to print | 1 | 0 | 2 | 0 |
| tax | 27 | 81.5% (66.7% to 96.3%) | 5 | 0 | 10 | 0 |
| serviceCharge | 6 | 4 of 6, too few to print | 2 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 55 | 89.1% (80.0% to 96.4%) | 6 | 0 | 11 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| lineItems.quantity | 83 | 94.0% (87.7% to 98.8%) | 2 | 3 | 0 | 0 |
| lineItems.unitPrice | 19 | 18 of 19, too few to print | 0 | 1 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 82.5% (62.8% to 96.9%) | 6 | 12 | 0 | 0 |
| all values | 473 | 89.4% (82.9% to 94.6%) | | | 154 | 0 |

- Invented: 214 of 537 fields the paper does not print.
- Whole documents right: 10.4% (3.0% to 17.9%).
- Documents accepted: 0 of 67; of them not wholly right: 0 of 0, too few to print.
- Coverage: 67.9% (59.8% to 75.8%); error among accepted values: 0.9% (0.0% to 2.5%); silent error over all values: 0.6% (0.0% to 1.7%).
- With what is made up counted in: faults among accepted values 7.3% (3.3% to 11.7%); silent error over all values 5.3% (2.3% to 9.0%). Printed and left out without a word: 16 of 473. Accepted where the key says nothing: 262. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 81 right of 103 on the paper and 149 given (precision 0.5436, recall 0.7864, F1 0.6429); 58 invented; cells 88.3% (77.7% to 96.2%).
- Calibration: 456 values with a confidence, 0 without; ECE 0.1545 over 2 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 89.3% (75.0% to 100.0%) | 3 | 0 | 0 | 0 |
| discount | 5 | 4 of 5, too few to print | 1 | 0 | 0 | 0 |
| tax | 16 | 11 of 16, too few to print | 5 | 0 | 0 | 0 |
| serviceCharge | 6 | 4 of 6, too few to print | 2 | 0 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 39 | 84.6% (71.8% to 94.9%) | 6 | 0 | 0 | 0 |
| lineItems.quantity | 83 | 94.0% (87.3% to 98.8%) | 2 | 3 | 0 | 0 |
| lineItems.unitPrice | 19 | 18 of 19, too few to print | 0 | 1 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 82.5% (65.3% to 96.1%) | 6 | 12 | 0 | 0 |
| all values | 300 | 86.3% (76.6% to 94.0%) | | | 0 | 0 |

- Invented: 161 of 363 fields the paper does not print.
- Whole documents right: 14.3% (4.8% to 26.2%).
- Documents accepted: 0 of 42; of them not wholly right: 0 of 0, too few to print.
- Coverage: 59.0% (48.5% to 68.6%); error among accepted values: 1.7% (0.0% to 4.5%); silent error over all values: 1.0% (0.0% to 2.7%).
- With what is made up counted in: faults among accepted values 9.4% (3.4% to 16.8%); silent error over all values 6.0% (1.6% to 11.8%). Printed and left out without a word: 16 of 300. Accepted where the key says nothing: 4. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 81 right of 103 on the paper and 149 given (precision 0.5436, recall 0.7864, F1 0.6429); 58 invented; cells 88.3% (76.8% to 96.2%).
- Calibration: 284 values with a confidence, 0 without; ECE 0.2055 over 2 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 17 of 18, too few to print | 1 | 0 | 17 | 0 |
| supplierTaxId | 11 | 4 of 11, too few to print | 6 | 1 | 4 | 0 |
| supplierAddress | 15 | 14 of 15, too few to print | 1 | 0 | 14 | 0 |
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
| all values | 173 | 94.8% (91.3% to 97.7%) | | | 154 | 0 |

- Invented: 53 of 174 fields the paper does not print.
- Whole documents right: 4.0% (0.0% to 12.0%).
- Documents accepted: 0 of 25; of them not wholly right: 0 of 0, too few to print.
- Coverage: 83.2% (77.4% to 88.7%); error among accepted values: 0.0% (0.0% to 2.6%, Wilson); silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- With what is made up counted in: faults among accepted values 4.6% (1.8% to 8.3%); silent error over all values 4.0% (1.6% to 7.1%). Printed and left out without a word: 0 of 173. Accepted where the key says nothing: 258. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 172 values with a confidence, 0 without; ECE 0.073 over 2 non-empty bins.

### source generated: 83 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 77 | 49.4% (13.5% to 81.4%, approximate) | 39 | 0 | 38 | 6 |
| supplierTaxId | 71 | 97.2% (92.7% to 100.0%, approximate) | 2 | 0 | 68 | 8 |
| supplierAddress | 69 | 23.2% (4.7% to 53.8%, approximate) | 53 | 0 | 16 | 14 |
| buyerName | 69 | 68.1% (36.2% to 90.5%, approximate) | 22 | 0 | 47 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 62.9% (34.8% to 83.3%, approximate) | 22 | 1 | 39 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 76 | 81.6% (72.4% to 89.5%) | 13 | 1 | 62 | 3 |
| issueDate | 73 | 100.0% (95.0% to 100.0%, Wilson) | 0 | 0 | 73 | 10 |
| dueDate | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| poNumber | 39 | 100.0% (91.0% to 100.0%, Wilson) | 0 | 0 | 39 | 4 |
| periodStart | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| periodEnd | 11 | 11 of 11, too few to print | 0 | 0 | 11 | 0 |
| currency | 64 | 100.0% (94.3% to 100.0%, Wilson) | 0 | 0 | 63 | 1 |
| subtotal | 69 | 97.1% (92.8% to 100.0%) | 1 | 1 | 67 | 6 |
| discount | 14 | 14 of 14, too few to print | 0 | 0 | 13 | 1 |
| taxRate | 57 | 100.0% (93.7% to 100.0%, Wilson) | 0 | 0 | 57 | 3 |
| tax | 75 | 100.0% (95.1% to 100.0%, Wilson) | 0 | 0 | 73 | 8 |
| serviceCharge | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 80 | 97.5% (93.8% to 100.0%) | 2 | 0 | 77 | 3 |
| amountDue | 43 | 100.0% (91.8% to 100.0%, Wilson) | 0 | 0 | 43 | 3 |
| bankAccount | 41 | 40 of 41, too few to print | 0 | 1 | 40 | 5 |
| lineItems.description | 681 | 83.0% (73.9% to 89.9%) | 116 | 0 | 565 | 100 |
| lineItems.quantity | 720 | 100.0% (99.5% to 100.0%, Wilson) | 0 | 0 | 720 | 9 |
| lineItems.unitPrice | 685 | 99.9% (99.5% to 100.0%) | 0 | 1 | 671 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 100.0% (98.6% to 100.0%, Wilson) | 0 | 0 | 263 | 38 |
| lineItems.amount | 734 | 99.5% (98.3% to 100.0%) | 1 | 3 | 725 | 47 |
| all values | 4193 | 93.3% (91.0% to 95.4%) | | | 3890 | 340 |

- Invented: 326 of 2044 fields the paper does not print.
- Whole documents right: 4.8% (1.2% to 9.6%).
- Documents accepted: 2 of 83; of them not wholly right: 0 of 2, too few to print.
- Coverage: 88.2% (84.9% to 91.2%); error among accepted values: 0.1% (0.0% to 0.2%); silent error over all values: 0.0% (0.0% to 0.2%).
- With what is made up counted in: faults among accepted values 0.1% (0.0% to 0.2%); silent error over all values 0.0% (0.0% to 0.2%). Printed and left out without a word: 2 of 4193. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 652 right of 773 on the paper and 777 given (precision 0.8391, recall 0.8435, F1 0.8413); 4 invented; cells 96.1% (94.0% to 97.6%).
- Calibration: 4185 values with a confidence, 0 without; ECE 0.0208 over 2 non-empty bins.
