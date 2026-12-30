# What A and B give on test, held to the words of the paper

Every value a reader gives on our papers and on FATURA, by whether the scorer calls it right and whether each of its words is printed on that paper (docs/extractor-b.md, the rule for what is on the paper). The receipts of CORD are left out: their label holds a part of their words only.

## our papers: 83 papers

| Field | Given | right | right, printed otherwise | another value of the paper, where one is printed | another value of the paper, where none is printed | not on the paper, where one is printed | not on the paper, where none is printed | not judged, on the paper | not judged, not on the paper |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all, extractor A | 4424 | 3852 | 1 | 80 | 3 | 195 | 0 | 226 | 67 |
| all, extractor B | 4935 | 3925 | 1 | 79 | 255 | 110 | 215 | 290 | 60 |
| total, B | 82 | 74 | 0 | 2 | 0 | 3 | 0 | 3 | 0 |
| supplierName, B | 82 | 69 | 0 | 2 | 0 | 5 | 0 | 4 | 2 |
| supplierTaxId, B | 81 | 68 | 1 | 2 | 1 | 0 | 2 | 4 | 3 |
| supplierAddress, B | 82 | 46 | 0 | 2 | 0 | 20 | 0 | 3 | 11 |
| buyerName, B | 75 | 51 | 0 | 2 | 0 | 16 | 1 | 3 | 2 |
| buyerTaxId, B | 56 | 39 | 0 | 3 | 9 | 0 | 1 | 2 | 2 |
| buyerAddress, B | 74 | 39 | 0 | 2 | 0 | 20 | 0 | 5 | 8 |
| series, B | 50 | 16 | 0 | 7 | 24 | 1 | 1 | 1 | 0 |
| number, B | 82 | 71 | 0 | 3 | 4 | 1 | 0 | 2 | 1 |
| issueDate, B | 82 | 72 | 0 | 0 | 0 | 0 | 0 | 10 | 0 |
| dueDate, B | 53 | 41 | 0 | 1 | 8 | 0 | 0 | 3 | 0 |
| poNumber, B | 62 | 38 | 0 | 0 | 18 | 1 | 2 | 3 | 0 |
| periodStart, B | 19 | 11 | 0 | 0 | 8 | 0 | 0 | 0 | 0 |
| periodEnd, B | 19 | 11 | 0 | 0 | 8 | 0 | 0 | 0 | 0 |
| currency, B | 82 | 63 | 0 | 0 | 0 | 0 | 0 | 9 | 10 |
| subtotal, B | 82 | 63 | 0 | 4 | 8 | 1 | 0 | 6 | 0 |
| discount, B | 28 | 13 | 0 | 0 | 0 | 1 | 13 | 1 | 0 |
| taxRate, B | 82 | 56 | 0 | 0 | 23 | 0 | 0 | 3 | 0 |
| tax, B | 82 | 71 | 0 | 3 | 0 | 0 | 0 | 8 | 0 |
| serviceCharge, B | 17 | 0 | 0 | 0 | 4 | 0 | 13 | 0 | 0 |
| rounding, B | 16 | 0 | 0 | 0 | 3 | 0 | 13 | 0 | 0 |
| amountDue, B | 61 | 42 | 0 | 0 | 14 | 0 | 2 | 3 | 0 |
| bankAccount, B | 45 | 32 | 0 | 2 | 3 | 1 | 3 | 3 | 1 |
| lineItems.description, B | 772 | 611 | 0 | 34 | 1 | 30 | 0 | 82 | 14 |
| lineItems.quantity, B | 745 | 683 | 0 | 2 | 18 | 0 | 33 | 9 | 0 |
| lineItems.unitPrice, B | 772 | 673 | 0 | 2 | 50 | 2 | 1 | 43 | 1 |
| lineItems.taxRate, B | 480 | 262 | 0 | 0 | 50 | 0 | 130 | 38 | 0 |
| lineItems.amount, B | 772 | 710 | 0 | 6 | 1 | 8 | 0 | 42 | 5 |

## our held-out layout: 10 papers

| Field | Given | right | right, printed otherwise | another value of the paper, where one is printed | another value of the paper, where none is printed | not on the paper, where one is printed | not on the paper, where none is printed | not judged, on the paper | not judged, not on the paper |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all, extractor A | 459 | 339 | 0 | 12 | 0 | 78 | 0 | 2 | 28 |
| all, extractor B | 487 | 383 | 0 | 7 | 16 | 40 | 1 | 15 | 25 |
| total, B | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierName, B | 10 | 6 | 0 | 0 | 0 | 3 | 0 | 0 | 1 |
| supplierTaxId, B | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| supplierAddress, B | 10 | 0 | 0 | 0 | 0 | 7 | 0 | 0 | 3 |
| buyerName, B | 10 | 1 | 0 | 0 | 0 | 6 | 0 | 1 | 2 |
| buyerTaxId, B | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| buyerAddress, B | 10 | 3 | 0 | 1 | 0 | 3 | 0 | 1 | 2 |
| series, B | 10 | 6 | 0 | 3 | 0 | 1 | 0 | 0 | 0 |
| number, B | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| issueDate, B | 10 | 8 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| poNumber, B | 7 | 0 | 0 | 0 | 6 | 0 | 1 | 0 | 0 |
| currency, B | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 |
| subtotal, B | 10 | 9 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| taxRate, B | 10 | 0 | 0 | 0 | 10 | 0 | 0 | 0 | 0 |
| tax, B | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.description, B | 68 | 28 | 0 | 2 | 0 | 20 | 0 | 11 | 7 |
| lineItems.quantity, B | 68 | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.unitPrice, B | 68 | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.taxRate, B | 68 | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| lineItems.amount, B | 68 | 68 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## our Vietnamese papers: 25 papers

| Field | Given | right | right, printed otherwise | another value of the paper, where one is printed | another value of the paper, where none is printed | not on the paper, where one is printed | not on the paper, where none is printed | not judged, on the paper | not judged, not on the paper |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all, extractor A | 864 | 625 | 0 | 14 | 1 | 162 | 0 | 13 | 49 |
| all, extractor B | 975 | 705 | 0 | 29 | 64 | 83 | 9 | 39 | 46 |
| total, B | 25 | 22 | 0 | 1 | 0 | 1 | 0 | 1 | 0 |
| supplierName, B | 25 | 17 | 0 | 1 | 0 | 5 | 0 | 0 | 2 |
| supplierTaxId, B | 25 | 22 | 0 | 2 | 0 | 0 | 0 | 1 | 0 |
| supplierAddress, B | 25 | 0 | 0 | 0 | 0 | 17 | 0 | 0 | 8 |
| buyerName, B | 25 | 5 | 0 | 2 | 0 | 13 | 0 | 3 | 2 |
| buyerTaxId, B | 25 | 22 | 0 | 2 | 0 | 0 | 0 | 0 | 1 |
| buyerAddress, B | 25 | 3 | 0 | 1 | 0 | 13 | 0 | 1 | 7 |
| series, B | 25 | 16 | 0 | 7 | 0 | 1 | 0 | 1 | 0 |
| number, B | 25 | 21 | 0 | 3 | 0 | 1 | 0 | 0 | 0 |
| issueDate, B | 25 | 20 | 0 | 0 | 0 | 0 | 0 | 5 | 0 |
| dueDate, B | 4 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| poNumber, B | 20 | 0 | 0 | 0 | 18 | 0 | 2 | 0 | 0 |
| periodStart, B | 2 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| periodEnd, B | 2 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| currency, B | 25 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 10 |
| subtotal, B | 25 | 20 | 0 | 3 | 0 | 1 | 0 | 1 | 0 |
| discount, B | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| taxRate, B | 25 | 12 | 0 | 0 | 13 | 0 | 0 | 0 | 0 |
| tax, B | 25 | 22 | 0 | 1 | 0 | 0 | 0 | 2 | 0 |
| serviceCharge, B | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| rounding, B | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| amountDue, B | 4 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| bankAccount, B | 4 | 0 | 0 | 0 | 3 | 0 | 1 | 0 | 0 |
| lineItems.description, B | 120 | 61 | 0 | 3 | 1 | 27 | 0 | 15 | 13 |
| lineItems.quantity, B | 120 | 116 | 0 | 2 | 1 | 0 | 0 | 1 | 0 |
| lineItems.unitPrice, B | 120 | 113 | 0 | 0 | 1 | 0 | 0 | 6 | 0 |
| lineItems.taxRate, B | 103 | 87 | 0 | 0 | 14 | 0 | 0 | 2 | 0 |
| lineItems.amount, B | 120 | 111 | 0 | 1 | 1 | 4 | 0 | 0 | 3 |

## FATURA: 25 papers

| Field | Given | right | right, printed otherwise | another value of the paper, where one is printed | another value of the paper, where none is printed | not on the paper, where one is printed | not on the paper, where none is printed | not judged, on the paper | not judged, not on the paper |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all, extractor A | 537 | 159 | 0 | 2 | 17 | 0 | 0 | 359 | 0 |
| all, extractor B | 648 | 150 | 1 | 14 | 50 | 3 | 8 | 397 | 25 |
| total, B | 21 | 16 | 0 | 0 | 4 | 0 | 1 | 0 | 0 |
| supplierName, B | 25 | 17 | 0 | 1 | 6 | 0 | 1 | 0 | 0 |
| supplierTaxId, B | 17 | 5 | 1 | 2 | 2 | 3 | 1 | 0 | 3 |
| supplierAddress, B | 24 | 9 | 0 | 5 | 10 | 0 | 0 | 0 | 0 |
| buyerName, B | 24 | 18 | 0 | 4 | 2 | 0 | 0 | 0 | 0 |
| buyerTaxId, B | 7 | 0 | 0 | 0 | 6 | 0 | 1 | 0 | 0 |
| buyerAddress, B | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 23 | 1 |
| series, B | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| number, B | 23 | 22 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| issueDate, B | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| dueDate, B | 7 | 4 | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| poNumber, B | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| currency, B | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 18 | 7 |
| subtotal, B | 19 | 16 | 0 | 1 | 2 | 0 | 0 | 0 | 0 |
| discount, B | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| taxRate, B | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 15 | 0 |
| tax, B | 16 | 11 | 0 | 0 | 3 | 0 | 2 | 0 | 0 |
| amountDue, B | 17 | 3 | 0 | 0 | 12 | 0 | 2 | 0 | 0 |
| bankAccount, B | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| lineItems.description, B | 86 | 0 | 0 | 0 | 0 | 0 | 0 | 86 | 0 |
| lineItems.quantity, B | 86 | 0 | 0 | 0 | 0 | 0 | 0 | 86 | 0 |
| lineItems.unitPrice, B | 86 | 0 | 0 | 0 | 0 | 0 | 0 | 86 | 0 |
| lineItems.taxRate, B | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | 0 |
| lineItems.amount, B | 86 | 0 | 0 | 0 | 0 | 0 | 0 | 73 | 13 |
