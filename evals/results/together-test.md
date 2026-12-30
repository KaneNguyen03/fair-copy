# Extractors A and B on test, value by value

Counted, not merged. A value is the same when the scorer's rule for its field says so. A perfect choice takes the right one of the two wherever one of them is right; no rule for choosing exists yet.

## Values the paper prints

| Outcome | all papers | our papers | our held-out layout | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- | --- |
| both right | 4015 | 3697 | 334 | 600 | 174 | 144 |
| A alone right | 193 | 156 | 5 | 25 | 22 | 15 |
| B alone right | 306 | 229 | 49 | 105 | 70 | 7 |
| both wrong, the same value | 5 | 2 | 0 | 0 | 3 | 0 |
| both wrong, two values | 97 | 94 | 42 | 82 | 3 | 0 |
| one wrong, the other silent | 27 | 9 | 0 | 4 | 12 | 6 |
| both silent | 23 | 6 | 0 | 1 | 16 | 1 |
| all | 4666 | 4193 | 430 | 817 | 300 | 173 |
| A right | 90.2% (87.4% to 92.6%) | 91.9% (89.4% to 94.3%) | 78.8% (74.5% to 84.6%) | 76.5% (73.0% to 79.8%) | 65.3% (54.3% to 75.3%) | 91.9% (87.6% to 95.7%) |
| B right | 92.6% (90.0% to 94.8%) | 93.6% (90.6% to 95.9%) | 89.1% (85.7% to 92.9%) | 86.3% (82.0% to 89.4%) | 81.3% (70.7% to 90.8%) | 87.3% (81.7% to 91.8%) |
| a perfect choice | 96.7% (95.3% to 97.8%) | 97.4% (96.1% to 98.4%) | 90.2% (86.7% to 94.0%) | 89.4% (86.8% to 91.6%) | 88.7% (77.2% to 96.8%) | 96.0% (92.7% to 98.4%) |

## Places the paper leaves empty

| Outcome | all papers | our papers | our held-out layout | our Vietnamese papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- | --- |
| both leave it empty | 2041 | 1718 | 151 | 327 | 202 | 121 |
| A alone fills it | 2 | 0 | 0 | 0 | 0 | 2 |
| B alone fills it | 520 | 325 | 17 | 59 | 156 | 39 |
| both fill it, the same value | 9 | 0 | 0 | 0 | 2 | 7 |
| both fill it, two values | 9 | 1 | 0 | 1 | 3 | 5 |
| all | 2581 | 2044 | 168 | 387 | 363 | 174 |

## By field

### all papers: 150 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 52 | 1 | 34 | 0 | 6 | 2 | 0 | 0 | 3 | 2 | 2 |
| supplierTaxId | 72 | 0 | 3 | 0 | 0 | 6 | 1 | 0 | 6 | 0 | 0 |
| supplierAddress | 19 | 8 | 36 | 0 | 18 | 3 | 0 | 0 | 6 | 2 | 2 |
| buyerName | 59 | 7 | 10 | 0 | 15 | 0 | 0 | 0 | 3 | 0 | 0 |
| buyerTaxId | 39 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | 0 | 0 |
| buyerAddress | 34 | 4 | 5 | 0 | 17 | 1 | 1 | 0 | 0 | 0 | 0 |
| series | 16 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 25 | 0 | 0 |
| number | 81 | 4 | 12 | 0 | 1 | 0 | 1 | 0 | 4 | 0 | 0 |
| issueDate | 97 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate | 45 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| poNumber | 39 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 20 | 0 | 0 |
| periodStart | 10 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| periodEnd | 10 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| currency | 59 | 1 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal | 98 | 6 | 6 | 1 | 0 | 2 | 1 | 0 | 17 | 1 | 0 |
| discount | 19 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 31 | 0 | 0 |
| taxRate | 55 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 22 | 0 | 1 |
| tax | 89 | 7 | 2 | 1 | 1 | 2 | 0 | 0 | 19 | 0 | 0 |
| serviceCharge | 1 | 2 | 1 | 0 | 0 | 2 | 0 | 0 | 35 | 0 | 1 |
| rounding | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 37 | 0 | 0 |
| total | 114 | 9 | 6 | 0 | 0 | 6 | 0 | 0 | 3 | 2 | 3 |
| amountDue | 45 | 1 | 0 | 0 | 0 | 0 | 0 | 2 | 27 | 1 | 0 |
| bankAccount | 31 | 8 | 1 | 0 | 0 | 0 | 1 | 0 | 3 | 0 | 0 |
| lineItems.description | 533 | 31 | 78 | 2 | 37 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.quantity | 696 | 41 | 62 | 0 | 0 | 1 | 3 | 0 | 58 | 0 | 0 |
| lineItems.unitPrice | 671 | 14 | 17 | 0 | 0 | 0 | 2 | 0 | 119 | 1 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 259 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 43 | 0 | 0 |
| lineItems.amount | 771 | 27 | 22 | 1 | 1 | 2 | 13 | 0 | 0 | 0 | 0 |

### our papers: 83 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 37 | 1 | 32 | 0 | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId | 69 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 3 | 0 | 0 |
| supplierAddress | 12 | 3 | 34 | 0 | 18 | 2 | 0 | 0 | 0 | 0 | 0 |
| buyerName | 41 | 3 | 10 | 0 | 15 | 0 | 0 | 0 | 1 | 0 | 0 |
| buyerTaxId | 39 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 0 | 0 |
| buyerAddress | 34 | 4 | 5 | 0 | 17 | 1 | 1 | 0 | 0 | 0 | 0 |
| series | 16 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 25 | 0 | 0 |
| number | 59 | 3 | 12 | 0 | 1 | 0 | 1 | 0 | 4 | 0 | 0 |
| issueDate | 72 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate | 41 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| poNumber | 37 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 20 | 0 | 0 |
| periodStart | 10 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| periodEnd | 10 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| currency | 59 | 1 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal | 62 | 5 | 1 | 0 | 0 | 0 | 1 | 0 | 8 | 0 | 0 |
| discount | 13 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 13 | 0 | 0 |
| taxRate | 55 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 22 | 0 | 1 |
| tax | 70 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| serviceCharge | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 17 | 0 | 0 |
| rounding | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 16 | 0 | 0 |
| total | 72 | 4 | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| amountDue | 42 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 16 | 0 | 0 |
| bankAccount | 31 | 8 | 1 | 0 | 0 | 0 | 1 | 0 | 3 | 0 | 0 |
| lineItems.description | 533 | 31 | 78 | 2 | 37 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.quantity | 657 | 37 | 26 | 0 | 0 | 0 | 0 | 0 | 50 | 0 | 0 |
| lineItems.unitPrice | 663 | 11 | 10 | 0 | 0 | 0 | 1 | 0 | 50 | 0 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 259 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 43 | 0 | 0 |
| lineItems.amount | 704 | 22 | 6 | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 0 |

### our held-out layout: 10 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 0 | 0 | 6 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierAddress | 0 | 0 | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| buyerName | 0 | 0 | 1 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| buyerTaxId | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| buyerAddress | 0 | 0 | 3 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| series | 6 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| number | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| issueDate | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| poNumber | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 0 |
| periodStart | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| periodEnd | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal | 9 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| taxRate | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 0 | 0 |
| tax | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| serviceCharge | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| rounding | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| total | 9 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| amountDue | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| bankAccount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.description | 0 | 0 | 28 | 0 | 22 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.quantity | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.unitPrice | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.amount | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### our Vietnamese papers: 25 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 0 | 0 | 17 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId | 22 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| supplierAddress | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 0 | 0 | 0 | 0 |
| buyerName | 0 | 0 | 5 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 |
| buyerTaxId | 22 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| buyerAddress | 0 | 0 | 3 | 0 | 13 | 1 | 0 | 0 | 0 | 0 | 0 |
| series | 16 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| number | 10 | 3 | 11 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| issueDate | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 0 | 0 |
| poNumber | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 20 | 0 | 0 |
| periodStart | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| periodEnd | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| currency | 14 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal | 20 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| taxRate | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 12 | 0 | 1 |
| tax | 21 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| serviceCharge | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| rounding | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| total | 20 | 1 | 2 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| amountDue | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 0 | 0 |
| bankAccount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| lineItems.description | 4 | 0 | 57 | 0 | 30 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.quantity | 111 | 2 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.unitPrice | 113 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.taxRate | 84 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 7 | 0 | 0 |
| lineItems.amount | 111 | 4 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |

### CORD, possibly seen in training: 42 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| subtotal | 20 | 0 | 5 | 1 | 0 | 2 | 0 | 0 | 7 | 1 | 0 |
| discount | 4 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 18 | 0 | 0 |
| tax | 8 | 3 | 1 | 1 | 1 | 2 | 0 | 0 | 14 | 0 | 0 |
| serviceCharge | 1 | 2 | 1 | 0 | 0 | 2 | 0 | 0 | 18 | 0 | 1 |
| rounding | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 21 | 0 | 0 |
| total | 26 | 5 | 4 | 0 | 0 | 4 | 0 | 0 | 1 | 0 | 2 |
| lineItems.quantity | 39 | 4 | 36 | 0 | 0 | 1 | 3 | 0 | 8 | 0 | 0 |
| lineItems.unitPrice | 8 | 3 | 7 | 0 | 0 | 0 | 1 | 0 | 69 | 1 | 0 |
| lineItems.discount | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.amount | 67 | 5 | 16 | 1 | 1 | 1 | 12 | 0 | 0 | 0 | 0 |

### FATURA: 25 papers

| Field | both right | A alone right | B alone right | both wrong, the same value | both wrong, two values | one wrong, the other silent | both silent | A alone fills it | B alone fills it | both fill it, the same value | both fill it, two values |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| supplierName | 15 | 0 | 2 | 0 | 0 | 1 | 0 | 0 | 3 | 2 | 2 |
| supplierTaxId | 3 | 0 | 3 | 0 | 0 | 4 | 1 | 0 | 3 | 0 | 0 |
| supplierAddress | 7 | 5 | 2 | 0 | 0 | 1 | 0 | 0 | 6 | 2 | 2 |
| buyerName | 18 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| buyerTaxId | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 0 | 0 |
| number | 22 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| issueDate | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| poNumber | 2 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal | 16 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| discount | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| tax | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 0 | 0 |
| total | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 1 |
| amountDue | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 11 | 1 | 0 |
