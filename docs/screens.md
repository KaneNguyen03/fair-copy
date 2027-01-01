# The queue and the review

Plan entry 18. This page says which papers stand in the queue and by what rule, and, once they are built, what the two screens do and do not say.

## Which papers stand in the queue

_Written and pushed before the papers were drawn, and before anything about the drawn ones was counted._

The 24 papers of the queue are a small copy of the 300 papers of calibration, drawn by a rule and not by how they look.

1. **Only calibration.** No paper of test and none of the sealed thirty is in the draw. Both readers have read all 300.
2. **As many of each kind as 24 of 300 makes,** the rest given to the largest remainders:

   | Kind of paper          | Of 300 | Of 24 |
   | ---------------------- | ------ | ----- |
   | real receipt, CORD     | 100    | 8     |
   | FATURA invoice         | 50     | 4     |
   | our English invoice    | 65     | 5     |
   | our long invoice       | 18     | 1     |
   | our Vietnamese invoice | 46     | 4     |
   | our till receipt       | 14     | 1     |
   | our purchase order     | 7      | 1     |

3. **Within a kind, by a hash.** The papers are ordered by the SHA-256 of `fair-copy/queue/2027-01-01/` followed by the paper's identifier, in hex, and the first are taken.
4. **One shop.** Our invoices are held against the records of the first of calibration's four rounds, `db/seed-calibration-1.sql`. The other papers have no records.
5. **Drawn once.** What comes out stands, however many of them are on hold. If no paper is on hold, the plan's coordinator is asked; nothing is drawn again in silence.

Nothing of the 8 real receipts is shown before they are signed off. They are in the count all the same, since leaving them out would make the queue look easier than the 300 are.

**What had been seen when this was written:** the tables of `docs/merge.md` and `docs/reconcile.md` over all of calibration, and a handful of papers named there. Not: any figure by paper for the papers this rule draws, nor which they are.
