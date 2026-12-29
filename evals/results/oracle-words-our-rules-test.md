# oracle words, our rules, test

Threshold 0.5. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## test: 150 documents

### all: 150 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 95 | 72.6% (43.2% to 97.2%) | 26 | 0 | 69 | 6 |
| supplierTaxId | 82 | 92.7% (76.9% to 100.0%) | 0 | 6 | 76 | 8 |
| supplierAddress | 84 | 82.1% (54.5% to 100.0%) | 13 | 2 | 69 | 14 |
| buyerName | 91 | 96.7% (89.1% to 100.0%) | 3 | 0 | 88 | 6 |
| buyerTaxId | 42 | 100.0% (67.6% to 100.0%, Wilson, approximate) | 0 | 0 | 42 | 4 |
| buyerAddress | 62 | 95.2% (83.3% to 100.0%, approximate) | 3 | 0 | 59 | 13 |
| series | 24 | 100.0% (86.2% to 100.0%, Wilson) | 0 | 0 | 24 | 1 |
| number | 99 | 89.9% (83.8% to 96.0%) | 10 | 0 | 89 | 3 |
| issueDate | 98 | 99.0% (96.9% to 100.0%) | 1 | 0 | 97 | 10 |
| dueDate | 47 | 100.0% (92.4% to 100.0%, Wilson) | 0 | 0 | 47 | 3 |
| poNumber | 45 | 100.0% (92.1% to 100.0%, Wilson) | 0 | 0 | 45 | 4 |
| periodStart | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| periodEnd | 11 | 10 of 11, too few to print | 0 | 1 | 10 | 0 |
| currency | 64 | 100.0% (94.3% to 100.0%, Wilson) | 0 | 0 | 64 | 1 |
| subtotal | 114 | 95.6% (91.2% to 99.1%) | 1 | 4 | 82 | 6 |
| discount | 21 | 95.2% (85.7% to 100.0%) | 1 | 0 | 14 | 1 |
| taxRate | 57 | 100.0% (93.7% to 100.0%, Wilson) | 0 | 0 | 57 | 3 |
| tax | 102 | 98.0% (95.1% to 100.0%) | 1 | 1 | 85 | 8 |
| serviceCharge | 6 | 4 of 6, too few to print | 0 | 2 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 135 | 94.8% (91.1% to 98.5%) | 2 | 5 | 90 | 3 |
| amountDue | 46 | 100.0% (92.3% to 100.0%, Wilson) | 0 | 0 | 46 | 3 |
| bankAccount | 41 | 41 of 41, too few to print | 0 | 0 | 41 | 5 |
| lineItems.description | 681 | 74.0% (61.8% to 86.3%) | 50 | 127 | 504 | 100 |
| lineItems.quantity | 803 | 83.6% (72.0% to 93.8%) | 0 | 132 | 593 | 9 |
| lineItems.unitPrice | 704 | 80.4% (67.1% to 91.0%) | 0 | 138 | 558 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 90.1% (80.6% to 99.5%) | 0 | 26 | 237 | 38 |
| lineItems.amount | 837 | 82.0% (70.6% to 91.5%) | 2 | 149 | 599 | 47 |
| all values | 4666 | 84.9% (76.5% to 91.6%) | | | 3695 | 340 |

- Invented: 36 of 2581 fields the paper does not print.
- Whole documents right: 48.0% (40.7% to 56.7%).
- Documents accepted: 0 of 150; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- Rows: 663 right of 876 on the paper and 748 given (precision 0.8864, recall 0.7568, F1 0.8165); 22 invented; cells 81.0% (69.5% to 90.4%).
- Calibration: 0 values with a confidence, 4072 without; ECE none over 0 non-empty bins.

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
| lineItems.description | 162 | 71.0% (48.9% to 85.2%) | 15 | 32 | 115 | 69 |
| lineItems.quantity | 209 | 84.7% (72.6% to 95.9%) | 0 | 32 | 177 | 9 |
| lineItems.unitPrice | 178 | 82.0% (69.3% to 94.8%) | 0 | 32 | 146 | 40 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 74 | 62 of 74, too few to print | 0 | 12 | 62 | 38 |
| lineItems.amount | 188 | 78.7% (63.4% to 92.5%) | 0 | 40 | 148 | 43 |
| all values | 1128 | 84.5% (75.8% to 91.5%) | | | 953 | 274 |

- Invented: 7 of 600 fields the paper does not print.
- Whole documents right: 55.6% (37.0% to 74.1%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- Rows: 167 right of 223 on the paper and 182 given (precision 0.9176, recall 0.7489, F1 0.8247); 0 invented; cells 79.9% (67.8% to 90.7%).
- Calibration: 0 values with a confidence, 980 without; ECE none over 0 non-empty bins.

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
| lineItems.description | 283 | 68.9% (46.4% to 93.0%) | 24 | 64 | 195 | 11 |
| lineItems.quantity | 263 | 75.7% (51.5% to 100.0%) | 0 | 64 | 199 | 0 |
| lineItems.unitPrice | 263 | 75.7% (49.9% to 100.0%) | 0 | 64 | 199 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 135 | 122 of 135, too few to print | 0 | 13 | 122 | 0 |
| lineItems.amount | 294 | 78.2% (56.3% to 100.0%) | 0 | 64 | 230 | 0 |
| all values | 1620 | 80.9% (63.1% to 96.9%) | | | 1310 | 21 |

- Invented: 3 of 737 fields the paper does not print.
- Whole documents right: 55.6% (37.0% to 74.1%).
- Documents accepted: 0 of 27; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.2%, Wilson).
- Rows: 206 right of 294 on the paper and 230 given (precision 0.8957, recall 0.7007, F1 0.7863); 0 invented; cells 76.3% (54.7% to 97.6%).
- Calibration: 0 values with a confidence, 1351 without; ECE none over 0 non-empty bins.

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
| lineItems.description | 236 | 82.2% (66.3% to 97.7%) | 11 | 31 | 194 | 20 |
| lineItems.quantity | 248 | 87.5% (72.5% to 99.5%) | 0 | 31 | 217 | 0 |
| lineItems.unitPrice | 244 | 87.3% (73.5% to 99.5%) | 0 | 31 | 213 | 4 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 54 | 53 of 54, too few to print | 0 | 1 | 53 | 0 |
| lineItems.amount | 252 | 87.7% (73.1% to 99.5%) | 0 | 31 | 221 | 4 |
| all values | 1445 | 88.9% (78.7% to 97.1%) | | | 1284 | 45 |

- Invented: 4 of 707 fields the paper does not print.
- Whole documents right: 41.4% (24.1% to 58.6%).
- Documents accepted: 0 of 29; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.3%, Wilson).
- Rows: 214 right of 256 on the paper and 225 given (precision 0.9511, recall 0.8359, F1 0.8898); 0 invented; cells 86.9% (73.5% to 98.5%).
- Calibration: 0 values with a confidence, 1318 without; ECE none over 0 non-empty bins.

### level none: 67 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 3 | 0 | 15 | 0 |
| supplierTaxId | 11 | 5 of 11, too few to print | 0 | 6 | 5 | 0 |
| supplierAddress | 15 | 11 of 15, too few to print | 2 | 2 | 11 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 45 | 88.9% (77.8% to 97.8%) | 1 | 4 | 13 | 0 |
| discount | 7 | 6 of 7, too few to print | 1 | 0 | 0 | 0 |
| tax | 27 | 92.6% (81.5% to 100.0%) | 1 | 1 | 10 | 0 |
| serviceCharge | 6 | 4 of 6, too few to print | 0 | 2 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 55 | 89.1% (80.0% to 96.4%) | 1 | 5 | 11 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| lineItems.quantity | 83 | 94.0% (83.9% to 100.0%) | 0 | 5 | 0 | 0 |
| lineItems.unitPrice | 19 | 8 of 19, too few to print | 0 | 11 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 84.5% (64.6% to 97.6%) | 2 | 14 | 0 | 0 |
| all values | 473 | 87.1% (79.8% to 92.4%) | | | 148 | 0 |

- Invented: 22 of 537 fields the paper does not print.
- Whole documents right: 44.8% (32.8% to 58.2%).
- Documents accepted: 0 of 67; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.8%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.8%, Wilson).
- Rows: 76 right of 103 on the paper and 111 given (precision 0.6847, recall 0.7379, F1 0.7103); 22 invented; cells 84.4% (72.2% to 93.5%).
- Calibration: 0 values with a confidence, 423 without; ECE none over 0 non-empty bins.

### source cord: 42 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 28 | 82.1% (67.9% to 96.4%) | 1 | 4 | 0 | 0 |
| discount | 5 | 4 of 5, too few to print | 1 | 0 | 0 | 0 |
| tax | 16 | 14 of 16, too few to print | 1 | 1 | 0 | 0 |
| serviceCharge | 6 | 4 of 6, too few to print | 0 | 2 | 0 | 0 |
| rounding | 1 | 1 of 1, too few to print | 0 | 0 | 0 | 0 |
| total | 39 | 84.6% (71.8% to 94.9%) | 1 | 5 | 0 | 0 |
| lineItems.quantity | 83 | 94.0% (84.9% to 100.0%) | 0 | 5 | 0 | 0 |
| lineItems.unitPrice | 19 | 8 of 19, too few to print | 0 | 11 | 0 | 0 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.amount | 103 | 84.5% (67.0% to 97.4%) | 2 | 14 | 0 | 0 |
| all values | 300 | 84.0% (73.5% to 92.2%) | | | 0 | 0 |

- Invented: 5 of 363 fields the paper does not print.
- Whole documents right: 42.9% (28.6% to 59.5%).
- Documents accepted: 0 of 42; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 1.3%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 1.3%, Wilson).
- Rows: 76 right of 103 on the paper and 111 given (precision 0.6847, recall 0.7379, F1 0.7103); 22 invented; cells 84.4% (72.2% to 93.8%).
- Calibration: 0 values with a confidence, 258 without; ECE none over 0 non-empty bins.

### source fatura: 25 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| supplierName | 18 | 15 of 18, too few to print | 3 | 0 | 15 | 0 |
| supplierTaxId | 11 | 5 of 11, too few to print | 0 | 6 | 5 | 0 |
| supplierAddress | 15 | 11 of 15, too few to print | 2 | 2 | 11 | 0 |
| buyerName | 22 | 100.0% (85.1% to 100.0%, Wilson) | 0 | 0 | 22 | 0 |
| buyerTaxId | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| number | 23 | 100.0% (85.7% to 100.0%, Wilson) | 0 | 0 | 23 | 0 |
| issueDate | 25 | 100.0% (86.7% to 100.0%, Wilson) | 0 | 0 | 25 | 0 |
| dueDate | 4 | 4 of 4, too few to print | 0 | 0 | 4 | 0 |
| poNumber | 6 | 6 of 6, too few to print | 0 | 0 | 6 | 0 |
| subtotal | 17 | 17 of 17, too few to print | 0 | 0 | 13 | 0 |
| discount | 2 | 2 of 2, too few to print | 0 | 0 | 0 | 0 |
| tax | 11 | 11 of 11, too few to print | 0 | 0 | 10 | 0 |
| total | 16 | 16 of 16, too few to print | 0 | 0 | 11 | 0 |
| amountDue | 3 | 3 of 3, too few to print | 0 | 0 | 3 | 0 |
| all values | 173 | 92.5% (88.3% to 96.3%) | | | 148 | 0 |

- Invented: 17 of 174 fields the paper does not print.
- Whole documents right: 48.0% (28.0% to 68.0%).
- Documents accepted: 0 of 25; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 2.2%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 2.2%, Wilson).
- Rows: 0 right of 0 on the paper and 0 given (precision none, recall none, F1 none); 0 invented; cells 0 of 0, too few to print.
- Calibration: 0 values with a confidence, 165 without; ECE none over 0 non-empty bins.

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
| lineItems.description | 681 | 74.0% (60.3% to 86.0%) | 50 | 127 | 504 | 100 |
| lineItems.quantity | 720 | 82.4% (69.9% to 93.7%) | 0 | 127 | 593 | 9 |
| lineItems.unitPrice | 685 | 81.5% (69.7% to 93.5%) | 0 | 127 | 558 | 44 |
| lineItems.discount | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 263 | 90.1% (80.0% to 99.2%) | 0 | 26 | 237 | 38 |
| lineItems.amount | 734 | 81.6% (69.7% to 93.4%) | 0 | 135 | 599 | 47 |
| all values | 4193 | 84.6% (75.4% to 92.1%) | | | 3547 | 340 |

- Invented: 14 of 2044 fields the paper does not print.
- Whole documents right: 50.6% (39.8% to 61.5%).
- Documents accepted: 0 of 83; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.1%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.1%, Wilson).
- Rows: 587 right of 773 on the paper and 637 given (precision 0.9215, recall 0.7594, F1 0.8326); 0 invented; cells 80.8% (67.9% to 90.7%).
- Calibration: 0 values with a confidence, 3649 without; ECE none over 0 non-empty bins.
