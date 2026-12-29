# Extractor A on calibration: what it loses, and what it makes up

Every value a person can read on the paper that A has wrong or leaves out, by the first cause of the rule in docs/extractor-a.md. Made again from the committed readings by `node tools/losses.ts`.

## What the losses are made of

| | all papers | our papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- |
| papers | 300 | 150 | 100 | 50 |
| papers wholly right | 89 | 32 | 36 | 21 |
| values on them | 8296 | 7224 | 713 | 359 |
| values right | 7570 | 6698 | 538 | 334 |
| the word was not found | 63 | 24 | 39 | 0 |
| the word was read wrong | 107 | 68 | 38 | 1 |
| the word was read wrong: it holds a letter the model cannot write | 255 | 255 | 0 | 0 |
| the words were right and the mapper failed | 295 | 179 | 92 | 24 |
| the words were right and the paper's language was taken wrongly | 6 | 0 | 6 | 0 |
| the reader gave no result | 0 | 0 | 0 | 0 |
| the label gives no place | 0 | 0 | 0 | 0 |
| of the mapper's: lost on perfect words too | 109 | 56 | 40 | 13 |
| of the mapper's: right on perfect words | 186 | 123 | 52 | 11 |

## What A gives that is not so

| | all papers | our papers | CORD, possibly seen in training | FATURA |
| --- | --- | --- | --- | --- |
| total: a wrong value | 10 | 4 | 6 | 0 |
| line description: a wrong value | 158 | 158 | 0 | 0 |
| supplierAddress: a wrong value | 93 | 80 | 0 | 13 |
| supplierName: a wrong value | 74 | 63 | 0 | 11 |
| buyerName: a wrong value | 37 | 37 | 0 | 0 |
| buyerAddress: a wrong value | 32 | 32 | 0 | 0 |
| number: a wrong value | 6 | 6 | 0 | 0 |
| tax: a wrong value | 6 | 2 | 4 | 0 |
| line amount: a wrong value | 4 | 0 | 4 | 0 |
| subtotal: a wrong value | 4 | 0 | 4 | 0 |
| line quantity: a wrong value | 3 | 1 | 2 | 0 |
| line unitPrice: a wrong value | 2 | 2 | 0 | 0 |
| poNumber: a wrong value | 2 | 2 | 0 | 0 |
| amountDue: a wrong value | 1 | 1 | 0 | 0 |
| bankAccount: a wrong value | 1 | 1 | 0 | 0 |
| issueDate: a wrong value | 1 | 1 | 0 | 0 |
| serviceCharge: a wrong value | 1 | 0 | 1 | 0 |
| amountDue: given where the paper has none | 6 | 0 | 0 | 6 |
| number: given where the paper has none | 4 | 0 | 0 | 4 |
| discount: given where the paper has none | 2 | 0 | 2 | 0 |
| line quantity: given where the paper has none | 1 | 1 | 0 | 0 |
| lines made up | 64 | 10 | 54 | 0 |
