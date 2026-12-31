# NotaBench deepseek-v4.1-flash:free

Threshold 0.98. Over all documents, by source and by level of damage; by language and by kind of damage in the results file. Shares with their 95% interval: bootstrap by document (by party for supplier and buyer fields), or Wilson where marked (over the parties for a party field right or wrong on every paper); a party field's interval on eleven parties or fewer is marked approximate: it holds the true share less often than 95 times in 100, 87 to 96 times in a simulation on the test keys' suppliers (docs/metrics.md). A figure on fewer than 10 documents or 20 values, or with one document holding more than a third of its values, prints its counts only.

## calibration: 100 documents

### all: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 0.0% (0.0% to 5.4%, Wilson) | 0 | 67 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 47 | 95.7% (89.4% to 100.0%) | 1 | 1 | 0 | 0 |
| serviceCharge | 13 | 13 of 13, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 99.0% (96.9% to 100.0%) | 1 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 99.0% (97.2% to 100.0%) | 2 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 100.0% (98.3% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| all values | 713 | 89.5% (87.7% to 91.0%) | | | 0 | 0 |

- Invented: 187 of 768 fields the paper does not print.
- Whole documents right: 11.0% (5.0% to 17.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 71 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 216 right of 221 on the paper and 264 given (precision 0.8182, recall 0.9774, F1 0.8907); 43 invented; cells 99.0% (97.9% to 99.8%).
- Calibration: 0 values with a confidence, 642 without; ECE none over 0 non-empty bins.

### level none: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 0.0% (0.0% to 5.4%, Wilson) | 0 | 67 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 47 | 95.7% (89.4% to 100.0%) | 1 | 1 | 0 | 0 |
| serviceCharge | 13 | 13 of 13, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 99.0% (95.9% to 100.0%) | 1 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 99.0% (97.1% to 100.0%) | 2 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 100.0% (98.3% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| all values | 713 | 89.5% (87.8% to 91.0%) | | | 0 | 0 |

- Invented: 187 of 768 fields the paper does not print.
- Whole documents right: 11.0% (5.0% to 17.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 71 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 216 right of 221 on the paper and 264 given (precision 0.8182, recall 0.9774, F1 0.8907); 43 invented; cells 99.0% (97.9% to 99.8%).
- Calibration: 0 values with a confidence, 642 without; ECE none over 0 non-empty bins.

### source cord: 100 documents

| Field | Values | Right | Wrong | Missing | Exact | Doubtful left out |
| --- | --- | --- | --- | --- | --- | --- |
| subtotal | 67 | 0.0% (0.0% to 5.4%, Wilson) | 0 | 67 | 0 | 0 |
| discount | 5 | 5 of 5, too few to print | 0 | 0 | 0 | 0 |
| tax | 47 | 95.7% (89.4% to 100.0%) | 1 | 1 | 0 | 0 |
| serviceCharge | 13 | 13 of 13, too few to print | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 of 0, too few to print | 0 | 0 | 0 | 0 |
| total | 98 | 99.0% (96.9% to 100.0%) | 1 | 0 | 0 | 0 |
| lineItems.quantity | 210 | 99.0% (97.2% to 100.0%) | 2 | 0 | 0 | 0 |
| lineItems.unitPrice | 50 | 100.0% (92.9% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| lineItems.discount | 3 | 0 of 3, too few to print | 0 | 3 | 0 | 0 |
| lineItems.amount | 220 | 100.0% (98.3% to 100.0%, Wilson) | 0 | 0 | 0 | 0 |
| all values | 713 | 89.5% (87.9% to 91.0%) | | | 0 | 0 |

- Invented: 187 of 768 fields the paper does not print.
- Whole documents right: 11.0% (5.0% to 17.0%).
- Documents accepted: 0 of 100; of them not wholly right: 0 of 0, too few to print.
- Coverage: 0.0% (0.0% to 0.5%, Wilson); error among accepted values: 0 of 0, too few to print; silent error over all values: 0.0% (0.0% to 0.5%, Wilson).
- With what is made up counted in: faults among accepted values 0 of 0, too few to print; silent error over all values 0.0% (0.0% to 0.5%, Wilson). Printed and left out without a word: 71 of 713. Accepted where the key says nothing: 0. Papers accepted with another value than the truth on a doubtful place: 0.
- Rows: 216 right of 221 on the paper and 264 given (precision 0.8182, recall 0.9774, F1 0.8907); 43 invented; cells 99.0% (97.9% to 99.8%).
- Calibration: 0 values with a confidence, 642 without; ECE none over 0 non-empty bins.
