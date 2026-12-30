# What A and B give on calibration, held to the words of the paper

Every value a reader gives on our papers and on FATURA, by whether the scorer calls it right and whether each of its words is printed on that paper (docs/extractor-b.md, the rule for what is on the paper). The receipts of CORD are left out: their label holds a part of their words only.

## our papers: 150 papers

| Field | Given | right | right, printed otherwise | another value of the paper, where one is printed | another value of the paper, where none is printed | not on the paper, where one is printed | not on the paper, where none is printed | not judged, on the paper | not judged, not on the paper |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all, extractor A | 7559 | 6696 | 2 | 98 | 28 | 303 | 2 | 303 | 127 |
| all, extractor B | 8453 | 6756 | 7 | 177 | 499 | 166 | 322 | 429 | 97 |
| total, B | 149 | 138 | 0 | 3 | 0 | 1 | 0 | 5 | 2 |
| supplierName, B | 149 | 104 | 0 | 12 | 0 | 18 | 0 | 7 | 8 |
| supplierTaxId, B | 149 | 114 | 5 | 4 | 4 | 2 | 3 | 13 | 4 |
| supplierAddress, B | 149 | 81 | 0 | 11 | 0 | 31 | 0 | 8 | 18 |
| buyerName, B | 139 | 95 | 0 | 5 | 3 | 23 | 1 | 6 | 6 |
| buyerTaxId, B | 102 | 69 | 1 | 7 | 16 | 2 | 1 | 6 | 0 |
| buyerAddress, B | 137 | 80 | 0 | 1 | 2 | 32 | 0 | 6 | 16 |
| series, B | 95 | 37 | 0 | 3 | 47 | 0 | 2 | 2 | 4 |
| number, B | 149 | 116 | 0 | 19 | 7 | 3 | 0 | 3 | 1 |
| issueDate, B | 149 | 130 | 0 | 0 | 0 | 0 | 0 | 19 | 0 |
| dueDate, B | 100 | 73 | 0 | 5 | 17 | 0 | 1 | 4 | 0 |
| poNumber, B | 114 | 57 | 0 | 1 | 42 | 2 | 6 | 5 | 1 |
| periodStart, B | 26 | 17 | 0 | 0 | 8 | 0 | 0 | 1 | 0 |
| periodEnd, B | 26 | 16 | 0 | 1 | 8 | 0 | 0 | 1 | 0 |
| currency, B | 149 | 133 | 0 | 0 | 0 | 0 | 0 | 16 | 0 |
| subtotal, B | 149 | 120 | 0 | 4 | 14 | 1 | 0 | 9 | 1 |
| discount, B | 47 | 27 | 0 | 2 | 2 | 0 | 16 | 0 | 0 |
| taxRate, B | 149 | 116 | 0 | 0 | 31 | 0 | 0 | 2 | 0 |
| tax, B | 149 | 128 | 0 | 8 | 0 | 1 | 0 | 11 | 1 |
| serviceCharge, B | 24 | 0 | 0 | 0 | 7 | 0 | 17 | 0 | 0 |
| rounding, B | 24 | 0 | 0 | 0 | 6 | 0 | 18 | 0 | 0 |
| amountDue, B | 109 | 79 | 0 | 0 | 27 | 0 | 0 | 2 | 1 |
| bankAccount, B | 88 | 61 | 0 | 8 | 11 | 1 | 3 | 2 | 2 |
| lineItems.description, B | 1312 | 1084 | 1 | 30 | 2 | 41 | 0 | 129 | 25 |
| lineItems.quantity, B | 1262 | 1158 | 0 | 23 | 42 | 1 | 30 | 8 | 0 |
| lineItems.unitPrice, B | 1312 | 1164 | 0 | 14 | 72 | 1 | 0 | 58 | 3 |
| lineItems.taxRate, B | 734 | 338 | 0 | 1 | 129 | 0 | 224 | 41 | 1 |
| lineItems.amount, B | 1312 | 1221 | 0 | 15 | 2 | 6 | 0 | 65 | 3 |

## our Vietnamese papers: 46 papers

| Field | Given | right | right, printed otherwise | another value of the paper, where one is printed | another value of the paper, where none is printed | not on the paper, where one is printed | not on the paper, where none is printed | not judged, on the paper | not judged, not on the paper |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all, extractor A | 1470 | 1012 | 1 | 5 | 24 | 261 | 2 | 69 | 96 |
| all, extractor B | 1691 | 1109 | 1 | 73 | 127 | 139 | 34 | 135 | 73 |
| total, B | 46 | 41 | 0 | 2 | 0 | 0 | 0 | 3 | 0 |
| supplierName, B | 46 | 14 | 0 | 2 | 0 | 18 | 0 | 5 | 7 |
| supplierTaxId, B | 46 | 37 | 0 | 3 | 0 | 0 | 0 | 5 | 1 |
| supplierAddress, B | 46 | 2 | 0 | 2 | 0 | 26 | 0 | 0 | 16 |
| buyerName, B | 46 | 10 | 0 | 4 | 0 | 23 | 0 | 3 | 6 |
| buyerTaxId, B | 46 | 37 | 0 | 4 | 0 | 1 | 0 | 4 | 0 |
| buyerAddress, B | 46 | 1 | 0 | 0 | 0 | 30 | 0 | 0 | 15 |
| series, B | 46 | 37 | 0 | 3 | 0 | 0 | 0 | 2 | 4 |
| number, B | 46 | 24 | 0 | 19 | 0 | 2 | 0 | 0 | 1 |
| issueDate, B | 46 | 31 | 0 | 0 | 0 | 0 | 0 | 15 | 0 |
| dueDate, B | 11 | 0 | 0 | 0 | 10 | 0 | 1 | 0 | 0 |
| poNumber, B | 43 | 0 | 0 | 0 | 39 | 0 | 4 | 0 | 0 |
| periodStart, B | 2 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| periodEnd, B | 2 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| currency, B | 46 | 46 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| subtotal, B | 46 | 39 | 0 | 3 | 0 | 0 | 0 | 4 | 0 |
| discount, B | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| taxRate, B | 46 | 41 | 0 | 0 | 4 | 0 | 0 | 1 | 0 |
| tax, B | 46 | 38 | 0 | 3 | 0 | 0 | 0 | 5 | 0 |
| serviceCharge, B | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| rounding, B | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| amountDue, B | 6 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| bankAccount, B | 12 | 0 | 0 | 0 | 11 | 0 | 1 | 0 | 0 |
| lineItems.description, B | 215 | 98 | 1 | 12 | 0 | 39 | 0 | 43 | 22 |
| lineItems.quantity, B | 215 | 201 | 0 | 12 | 0 | 0 | 0 | 2 | 0 |
| lineItems.unitPrice, B | 215 | 197 | 0 | 1 | 0 | 0 | 0 | 16 | 1 |
| lineItems.taxRate, B | 105 | 21 | 0 | 0 | 53 | 0 | 22 | 9 | 0 |
| lineItems.amount, B | 215 | 194 | 0 | 3 | 0 | 0 | 0 | 18 | 0 |

## FATURA: 50 papers

| Field | Given | right | right, printed otherwise | another value of the paper, where one is printed | another value of the paper, where none is printed | not on the paper, where one is printed | not on the paper, where none is printed | not judged, on the paper | not judged, not on the paper |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all, extractor A | 987 | 334 | 0 | 25 | 10 | 0 | 0 | 618 | 0 |
| all, extractor B | 1357 | 326 | 2 | 8 | 91 | 17 | 41 | 739 | 133 |
| total, B | 44 | 35 | 0 | 1 | 1 | 2 | 5 | 0 | 0 |
| supplierName, B | 50 | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierTaxId, B | 16 | 5 | 0 | 0 | 9 | 2 | 0 | 0 | 0 |
| supplierAddress, B | 50 | 25 | 0 | 5 | 7 | 13 | 0 | 0 | 0 |
| buyerName, B | 44 | 37 | 0 | 1 | 6 | 0 | 0 | 0 | 0 |
| buyerTaxId, B | 9 | 0 | 0 | 0 | 8 | 0 | 1 | 0 | 0 |
| buyerAddress, B | 44 | 0 | 0 | 0 | 0 | 0 | 0 | 38 | 6 |
| series, B | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| number, B | 44 | 42 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| issueDate, B | 50 | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate, B | 44 | 44 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| periodStart, B | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| periodEnd, B | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| currency, B | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 27 | 23 |
| subtotal, B | 44 | 20 | 0 | 0 | 20 | 0 | 4 | 0 | 0 |
| discount, B | 15 | 5 | 0 | 1 | 0 | 0 | 9 | 0 | 0 |
| taxRate, B | 35 | 0 | 0 | 0 | 0 | 0 | 0 | 31 | 4 |
| tax, B | 35 | 13 | 0 | 0 | 6 | 0 | 16 | 0 | 0 |
| serviceCharge, B | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 |
| rounding, B | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 |
| amountDue, B | 40 | 0 | 0 | 0 | 34 | 0 | 6 | 0 | 0 |
| bankAccount, B | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 25 | 0 |
| lineItems.description, B | 161 | 0 | 0 | 0 | 0 | 0 | 0 | 160 | 1 |
| lineItems.quantity, B | 161 | 0 | 0 | 0 | 0 | 0 | 0 | 161 | 0 |
| lineItems.unitPrice, B | 161 | 0 | 0 | 0 | 0 | 0 | 0 | 160 | 1 |
| lineItems.taxRate, B | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 20 | 30 |
| lineItems.amount, B | 161 | 0 | 0 | 0 | 0 | 0 | 0 | 113 | 48 |
