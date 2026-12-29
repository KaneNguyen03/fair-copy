# Extractor A on test: what it loses, and what it makes up

Every value a person can read on the paper that A has wrong or leaves out, by the first cause of the rule in docs/extractor-a.md. Made again from the committed readings by `node tools/losses.ts`.

## What the losses are made of

| | all papers | our papers | our held-out layout | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- |
| papers | 150 | 83 | 10 | 42 | 25 |
| papers wholly right | 35 | 11 | 0 | 14 | 10 |
| values on them | 4666 | 4193 | 430 | 300 | 173 |
| values right | 4208 | 3853 | 339 | 196 | 159 |
| the word was not found | 23 | 3 | 0 | 20 | 0 |
| the word was read wrong | 89 | 62 | 1 | 27 | 0 |
| the word was read wrong: it holds a letter the model cannot write | 162 | 162 | 78 | 0 | 0 |
| the words were right and the mapper failed | 166 | 113 | 12 | 39 | 14 |
| the words were right and the paper's language was taken wrongly | 18 | 0 | 0 | 18 | 0 |
| the reader gave no result | 0 | 0 | 0 | 0 | 0 |
| the label gives no place | 0 | 0 | 0 | 0 | 0 |
| of the mapper's: lost on perfect words too | 66 | 40 | 12 | 12 | 14 |
| of the mapper's: right on perfect words | 100 | 73 | 0 | 27 | 0 |

## What A gives that is not so

| | all papers | our papers | our held-out layout | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- | --- |
| total: a wrong value | 4 | 1 | 0 | 3 | 0 |
| line description: a wrong value | 116 | 116 | 50 | 0 | 0 |
| supplierAddress: a wrong value | 52 | 52 | 7 | 0 | 0 |
| supplierName: a wrong value | 39 | 39 | 9 | 0 | 0 |
| buyerName: a wrong value | 22 | 22 | 7 | 0 | 0 |
| buyerAddress: a wrong value | 21 | 21 | 7 | 0 | 0 |
| number: a wrong value | 13 | 13 | 10 | 0 | 0 |
| line amount: a wrong value | 5 | 1 | 0 | 4 | 0 |
| tax: a wrong value | 4 | 0 | 0 | 4 | 0 |
| subtotal: a wrong value | 3 | 1 | 0 | 2 | 0 |
| supplierTaxId: a wrong value | 2 | 0 | 0 | 0 | 2 |
| discount: a wrong value | 1 | 0 | 0 | 1 | 0 |
| line quantity: a wrong value | 1 | 0 | 0 | 1 | 0 |
| total: given where the paper has none | 5 | 0 | 0 | 2 | 3 |
| supplierAddress: given where the paper has none | 4 | 0 | 0 | 0 | 4 |
| supplierName: given where the paper has none | 4 | 0 | 0 | 0 | 4 |
| amountDue: given where the paper has none | 3 | 0 | 0 | 0 | 3 |
| line unitPrice: given where the paper has none | 1 | 0 | 0 | 1 | 0 |
| serviceCharge: given where the paper has none | 1 | 0 | 0 | 1 | 0 |
| subtotal: given where the paper has none | 1 | 0 | 0 | 1 | 0 |
| taxRate: given where the paper has none | 1 | 1 | 0 | 0 | 0 |
| lines made up | 35 | 1 | 0 | 34 | 0 |

## Our papers, and beside them the layout no rule has seen

| Figure | Our papers (83) | The held-out layout alone (10) |
| --- | --- | --- |
| all values | 91.9% (89.4% to 94.3%) | 78.8% (74.5% to 84.6%) |
| papers wholly right | 13.3% (6.0% to 20.5%) | 0 of 10, too few to print |
| supplierName | 49.4% (12.0% to 83.6%, approximate) | 0 of 9, too few to print |
| supplierTaxId | 97.2% (92.7% to 100.0%, approximate) | 10 of 10, too few to print |
| supplierAddress | 21.7% (3.3% to 52.0%, approximate) | 0 of 7, too few to print |
| buyerName | 63.8% (31.0% to 86.4%, approximate) | 0 of 7, too few to print |
| buyerTaxId | 100.0% (67.6% to 100.0%, Wilson, approximate) | 10 of 10, too few to print |
| buyerAddress | 61.3% (36.2% to 82.3%, approximate) | 0 of 7, too few to print |
| series | 100.0% (86.2% to 100.0%, Wilson) | 10 of 10, too few to print |
| number | 81.6% (72.4% to 89.5%) | 0 of 10, too few to print |
| issueDate | 100.0% (95.0% to 100.0%, Wilson) | 8 of 8, too few to print |
| dueDate | 100.0% (91.8% to 100.0%, Wilson) | 0 of 0, too few to print |
| poNumber | 97.4% (92.3% to 100.0%) | 0 of 0, too few to print |
| periodStart | 10 of 11, too few to print | 0 of 0, too few to print |
| periodEnd | 10 of 11, too few to print | 0 of 0, too few to print |
| currency | 93.8% (87.5% to 98.4%) | not on it |
| subtotal | 97.1% (92.8% to 100.0%) | 10 of 10, too few to print |
| discount | 14 of 14, too few to print | 0 of 0, too few to print |
| taxRate | 98.3% (94.7% to 100.0%) | 0 of 0, too few to print |
| tax | 98.7% (96.0% to 100.0%) | 10 of 10, too few to print |
| serviceCharge | 0 of 0, too few to print | 0 of 0, too few to print |
| rounding | 0 of 0, too few to print | 0 of 0, too few to print |
| total | 95.0% (90.0% to 98.8%) | 9 of 10, too few to print |
| amountDue | 100.0% (91.8% to 100.0%, Wilson) | 0 of 0, too few to print |
| bankAccount | 39 of 41, too few to print | 0 of 0, too few to print |
| lineItems.description | 82.8% (72.7% to 90.3%) | 0 of 50, too few to print |
| lineItems.quantity | 96.4% (92.7% to 99.1%) | 100.0% (94.7% to 100.0%, Wilson) |
| lineItems.unitPrice | 98.4% (96.8% to 99.6%) | 100.0% (94.7% to 100.0%, Wilson) |
| lineItems.discount | 0 of 0, too few to print | 0 of 0, too few to print |
| lineItems.taxRate | 98.9% (95.8% to 100.0%) | 100.0% (94.7% to 100.0%, Wilson) |
| lineItems.amount | 98.9% (97.7% to 99.7%) | 100.0% (94.7% to 100.0%, Wilson) |
