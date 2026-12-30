# Extractors A and B on calibration, value by value

Counted, not merged. A value is the same when the scorer's rule for its field says so. A perfect choice takes the right one of the two wherever one of them is right; no rule for choosing exists yet.

## Values the paper prints

| Outcome | all papers | our papers | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- |
| both right | 7214 | 6420 | 963 | 489 | 305 |
| A alone right | 356 | 278 | 50 | 49 | 29 |
| B alone right | 526 | 343 | 147 | 160 | 23 |
| both wrong, the same value | 2 | 2 | 1 | 0 | 0 |
| both wrong, two values | 163 | 159 | 148 | 2 | 2 |
| one wrong, the other silent | 23 | 16 | 13 | 7 | 0 |
| both silent | 12 | 6 | 0 | 6 | 0 |
| all | 8296 | 7224 | 1322 | 713 | 359 |
| A right | 91.2% (89.3% to 92.8%) | 92.7% (90.8% to 94.3%) | 76.6% (74.2% to 78.9%) | 75.5% (69.8% to 80.3%) | 93.0% (91.4% to 94.8%) |
| B right | 93.3% (91.3% to 94.9%) | 93.6% (91.4% to 95.4%) | 84.0% (80.9% to 86.7%) | 91.0% (87.9% to 93.7%) | 91.4% (88.5% to 93.8%) |
| a perfect choice | 97.6% (96.8% to 98.3%) | 97.5% (96.6% to 98.2%) | 87.7% (85.6% to 89.7%) | 97.9% (96.6% to 99.0%) | 99.4% (98.6% to 100.0%) |

## Places the paper leaves empty

| Outcome | all papers | our papers | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- |
| both leave it empty | 3692 | 3099 | 710 | 382 | 211 |
| A alone fills it | 4 | 0 | 0 | 0 | 4 |
| B alone fills it | 1036 | 532 | 108 | 384 | 120 |
| both fill it, the same value | 7 | 0 | 0 | 1 | 6 |
| both fill it, two values | 2 | 1 | 0 | 1 | 0 |
| all | 4741 | 3632 | 818 | 768 | 341 |

## By field

### all papers: 300 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 102 | 9 | 52 | 0 | 21 | 1 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId | 123 | 8 | 1 | 0 | 0 | 0 | 0 | 0 | 16 | 0 | 0 |
| supplierAddress | 47 | 24 | 59 | 0 | 35 | 1 | 0 | 0 | 7 | 0 | 0 |
| buyerName | 120 | 2 | 12 | 0 | 26 | 1 | 0 | 0 | 10 | 0 | 0 |
| buyerTaxId | 70 | 7 | 0 | 0 | 0 | 2 | 0 | 0 | 23 | 0 | 0 |
| buyerAddress | 75 | 4 | 5 | 0 | 28 | 2 | 0 | 0 | 2 | 0 | 0 |
| series | 37 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 49 | 0 | 0 |
| number | 152 | 19 | 8 | 0 | 2 | 1 | 0 | 4 | 7 | 0 | 0 |
| issueDate | 177 | 0 | 3 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| dueDate | 115 | 3 | 2 | 0 | 0 | 0 | 3 | 0 | 18 | 0 | 0 |
| poNumber | 55 | 10 | 2 | 0 | 0 | 0 | 0 | 0 | 48 | 0 | 0 |
| periodStart | 14 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| periodEnd | 13 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| currency | 125 | 0 | 8 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| subtotal | 192 | 11 | 9 | 0 | 0 | 1 | 0 | 0 | 61 | 0 | 0 |
| discount | 36 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 76 | 1 | 1 |
| taxRate | 115 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 31 | 0 | 0 |
| tax | 174 | 17 | 5 | 0 | 1 | 1 | 0 | 0 | 59 | 0 | 0 |
| serviceCharge | 5 | 4 | 1 | 0 | 1 | 2 | 0 | 0 | 68 | 0 | 0 |
| rounding | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 76 | 0 | 0 |
| total | 251 | 15 | 11 | 0 | 0 | 1 | 1 | 0 | 8 | 0 | 0 |
| amountDue | 76 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 60 | 6 | 0 |
| bankAccount | 60 | 16 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | 0 | 0 |
| lineItems.description | 975 | 29 | 110 | 2 | 47 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.quantity | 1216 | 91 | 140 | 0 | 1 | 8 | 0 | 0 | 78 | 0 | 1 |
| lineItems.unitPrice | 1171 | 28 | 42 | 0 | 0 | 1 | 1 | 0 | 235 | 0 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 331 | 1 | 7 | 0 | 0 | 0 | 0 | 0 | 86 | 0 | 0 |
| lineItems.amount | 1387 | 48 | 38 | 0 | 1 | 1 | 1 | 0 | 1 | 0 | 0 |

### our papers: 150 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 63 | 9 | 41 | 0 | 21 | 1 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId | 118 | 6 | 1 | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 0 |
| supplierAddress | 33 | 8 | 48 | 0 | 33 | 1 | 0 | 0 | 0 | 0 | 0 |
| buyerName | 83 | 1 | 12 | 0 | 26 | 1 | 0 | 0 | 4 | 0 | 0 |
| buyerTaxId | 70 | 7 | 0 | 0 | 0 | 2 | 0 | 0 | 17 | 0 | 0 |
| buyerAddress | 75 | 4 | 5 | 0 | 28 | 2 | 0 | 0 | 2 | 0 | 0 |
| series | 37 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 49 | 0 | 0 |
| number | 108 | 19 | 8 | 0 | 2 | 1 | 0 | 0 | 7 | 0 | 0 |
| issueDate | 127 | 0 | 3 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| dueDate | 72 | 3 | 1 | 0 | 0 | 0 | 3 | 0 | 18 | 0 | 0 |
| poNumber | 55 | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 48 | 0 | 0 |
| periodStart | 14 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| periodEnd | 13 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| currency | 125 | 0 | 8 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| subtotal | 120 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 14 | 0 | 0 |
| discount | 27 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 18 | 0 | 0 |
| taxRate | 115 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 31 | 0 | 0 |
| tax | 127 | 9 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| serviceCharge | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 24 | 0 | 0 |
| rounding | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 24 | 0 | 0 |
| total | 133 | 4 | 5 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| amountDue | 76 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 27 | 0 | 0 |
| bankAccount | 60 | 16 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | 0 | 0 |
| lineItems.description | 975 | 29 | 110 | 2 | 47 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.quantity | 1103 | 81 | 55 | 0 | 1 | 6 | 0 | 0 | 69 | 0 | 1 |
| lineItems.unitPrice | 1151 | 28 | 13 | 0 | 0 | 1 | 0 | 0 | 70 | 0 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 331 | 1 | 7 | 0 | 0 | 0 | 0 | 0 | 86 | 0 | 0 |
| lineItems.amount | 1209 | 35 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### our Vietnamese papers: 46 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 0 | 0 | 14 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId | 36 | 3 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierAddress | 0 | 0 | 2 | 0 | 27 | 1 | 0 | 0 | 0 | 0 | 0 |
| buyerName | 0 | 0 | 10 | 0 | 26 | 1 | 0 | 0 | 0 | 0 | 0 |
| buyerTaxId | 37 | 4 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| buyerAddress | 0 | 0 | 1 | 0 | 28 | 2 | 0 | 0 | 0 | 0 | 0 |
| series | 37 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| number | 23 | 19 | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| issueDate | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 11 | 0 | 0 |
| poNumber | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 43 | 0 | 0 |
| periodStart | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| periodEnd | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| currency | 42 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal | 39 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| taxRate | 40 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 4 | 0 | 0 |
| tax | 37 | 2 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| serviceCharge | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| rounding | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| total | 40 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| amountDue | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 0 |
| bankAccount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| lineItems.description | 15 | 5 | 84 | 1 | 45 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.quantity | 182 | 6 | 19 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 |
| lineItems.unitPrice | 194 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 33 | 0 | 0 |
| lineItems.amount | 189 | 3 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### CORD, possibly seen in training: 100 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| subtotal | 52 | 5 | 9 | 0 | 0 | 1 | 0 | 0 | 24 | 0 | 0 |
| discount | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 49 | 1 | 1 |
| tax | 34 | 8 | 4 | 0 | 0 | 1 | 0 | 0 | 38 | 0 | 0 |
| serviceCharge | 5 | 4 | 1 | 0 | 1 | 2 | 0 | 0 | 44 | 0 | 0 |
| rounding | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 52 | 0 | 0 |
| total | 83 | 8 | 6 | 0 | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| lineItems.quantity | 113 | 10 | 85 | 0 | 0 | 2 | 0 | 0 | 9 | 0 | 0 |
| lineItems.unitPrice | 20 | 0 | 29 | 0 | 0 | 0 | 1 | 0 | 165 | 0 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| lineItems.amount | 178 | 13 | 26 | 0 | 1 | 1 | 1 | 0 | 1 | 0 | 0 |

### FATURA: 50 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 39 | 0 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 9 | 0 | 0 |
| supplierAddress | 14 | 16 | 11 | 0 | 2 | 0 | 0 | 0 | 7 | 0 | 0 |
| buyerName | 37 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 0 |
| buyerTaxId | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 0 |
| number | 44 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 0 |
| issueDate | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate | 43 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| poNumber | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 23 | 0 | 0 |
| discount | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 9 | 0 | 0 |
| tax | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 21 | 0 | 0 |
| total | 35 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 | 0 |
| amountDue | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 33 | 6 | 0 |
