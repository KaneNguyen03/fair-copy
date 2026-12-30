# The choice of merge and confidence, on calibration

Six candidates, in the order and by the rule of docs/merge.md, on our papers and FATURA's, each paper judged by what was made without its group. A value is accepted from a confidence of 0.98. The aim is 2.00% of the accepted values at fault, what is made up counted in.

**Chosen: M1, agreement** (allowed).

| Candidate | Accepted over all | At fault among them | Upper end, papers drawn | Upper end, groups drawn | Silent, over the values printed | Lead over the best before it | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M1, agreement | 6723 right and 11 faulty, 88.66% of 7583 | 0.16% | 0.28% | 2.15% | 0.14% |  | allowed |
| M1, three lines | 6583 right and 9 faulty, 86.81% of 7583 | 0.14% | 0.26% | 1.88% | 0.12% |  | above the aim on fatura |
| M1, fit | 6087 right and 18 faulty, 80.27% of 7583 | 0.29% | 0.49% | 2.18% | 0.24% | -8.39% (-9.36% to -7.50%) | allowed |
| M2, agreement | 6723 right and 11 faulty, 88.66% of 7583 | 0.16% | 0.29% | 1.64% | 0.14% | 0.00% (0.00% to 0.00%) | allowed |
| M2, three lines | 6693 right and 11 faulty, 88.26% of 7583 | 0.16% | 0.29% | 1.85% | 0.14% | -0.40% (-0.72% to -0.15%) | allowed |
| M2, fit | 6345 right and 21 faulty, 83.67% of 7583 | 0.33% | 0.55% | 2.33% | 0.28% | -4.98% (-6.33% to -3.83%) | allowed |

## In each source

| Candidate | Source | Papers | Accepted | At fault among them |
| --- | --- | --- | --- | --- |
| M1, agreement | generated | 150 | 6418 right and 5 faulty, 88.84% of 7224 | 0.08% |
| M1, agreement | fatura | 50 | 305 right and 6 faulty, 84.96% of 359 | 1.93% |
| M1, three lines | generated | 150 | 6304 right and 3 faulty, 87.26% of 7224 | 0.05% |
| M1, three lines | fatura | 50 | 279 right and 6 faulty, 77.72% of 359 | 2.10% |
| M1, fit | generated | 150 | 5784 right and 12 faulty, 80.07% of 7224 | 0.21% |
| M1, fit | fatura | 50 | 303 right and 6 faulty, 84.40% of 359 | 1.94% |
| M2, agreement | generated | 150 | 6418 right and 5 faulty, 88.84% of 7224 | 0.08% |
| M2, agreement | fatura | 50 | 305 right and 6 faulty, 84.96% of 359 | 1.93% |
| M2, three lines | generated | 150 | 6388 right and 5 faulty, 88.43% of 7224 | 0.08% |
| M2, three lines | fatura | 50 | 305 right and 6 faulty, 84.96% of 359 | 1.93% |
| M2, fit | generated | 150 | 6040 right and 15 faulty, 83.61% of 7224 | 0.25% |
| M2, fit | fatura | 50 | 305 right and 6 faulty, 84.96% of 359 | 1.93% |

## The choice with one group left out

| Left out | Chosen | How |
| --- | --- | --- |
| ours 1, 90 papers | M1, agreement | allowed |
| ours 4, 5 papers | M1, agreement | allowed |
| ours 3, 9 papers | M1, agreement | allowed |
| ours 2, 46 papers | M1, agreement | allowed |
| FATURA layout 07 | M1, agreement | the first at the aim |
| FATURA layout 08 | M1, agreement | the first at the aim |
| FATURA layout 13 | M1, agreement | the first at the aim |
| FATURA layout 14 | M1, agreement | the first at the aim |
| FATURA layout 26 | M1, agreement | the first at the aim |
| FATURA layout 42 | M1, agreement | the first at the aim |
| FATURA layout 45 | M1, agreement | the first at the aim |
| FATURA layout 48 | M1, agreement | allowed |

## What M2 takes

Cells with fewer than 20 cases do as M1 does. The last column counts the 12 folds whose table says the same as the table of all.

| Kind and situation | Cases | A right | B right | Takes | Folds |
| --- | --- | --- | --- | --- | --- |
| sum, differ | 26 | 19 | 6 | A | 10 |
| sum, only A | 7 | 7 | 0 | as M1 | 12 |
| sum, only B | 203 | 0 | 3 | ask | 12 |
| line figure, differ | 54 | 48 | 5 | A | 12 |
| line figure, only A | 113 | 96 | 0 | A | 11 |
| line figure, only B | 231 | 0 | 78 | ask | 11 |
| text, differ | 450 | 60 | 232 | B | 11 |
| text, only A | 18 | 8 | 0 | as M1 | 12 |
| text, only B | 29 | 0 | 4 | ask | 12 |
| code, differ | 54 | 45 | 7 | A | 12 |
| code, only A | 22 | 18 | 0 | A | 9 |
| code, only B | 160 | 0 | 13 | ask | 12 |
| date, differ | 3 | 2 | 1 | as M1 | 12 |
| date, only A | 2 | 2 | 0 | as M1 | 12 |
| date, only B | 44 | 0 | 10 | ask | 11 |
| rate, differ | 1 | 1 | 0 | as M1 | 12 |
| rate, only A | 1 | 1 | 0 | as M1 | 12 |
| rate, only B | 125 | 0 | 8 | ask | 12 |

## Shuffled verdicts

The logistic fit of M1 in the same folds, on the verdicts as they are and on verdicts dealt out anew. Ahead: how often a right value has the higher confidence of two, one right and one at fault; 0.5 is a coin.

| Verdicts | Ahead | Accepted | At fault among them | At fault among all | Chosen among M1's three |
| --- | --- | --- | --- | --- | --- |
| as they are | 0.983 | 6105 | 0.29% | 13.66% | M1, agreement (allowed) |
| within a paper | 0.43 | 0 | none | 13.66% | M1, three lines (the aim is missed) |
| between papers | 0.511 | 0 | none | 13.66% | M1, three lines (the aim is missed) |

## The weights of the fit over M1

| Sign | Weight |
| --- | --- |
| base | 0.389 |
| the readers differ | -0.894 |
| only A gives it | -0.546 |
| only B gives it | -5.132 |
| A's lowest score | 1.601 |
| B's lowest probability inside the value | 0.742 |
| B's probability of opening a value | 1.634 |
| the other reader's own figure, where they differ | 0.150 |
| a mark with a part in dispute | -0.191 |
| a sum | -1.885 |
| a text | -2.702 |
| a code | -0.305 |
| a date | -0.218 |
| a rate | -1.738 |
| a receipt | -2.035 |
| an order | -1.583 |
| a Vietnamese paper | -1.271 |

Without a weight, for want of 20 right and 20 faulty values: a mark whose parts both read alike.

## Read as another kind or language

| Source | Papers | Kind read is not the key's | Vietnamese read is not the key's |
| --- | --- | --- | --- |
| ours | 150 | 0 | 0 |
| FATURA | 50 | 0 | 0 |
| CORD | 71 | 0 | 0 |

## From one source to another

CORD may have been seen in training by both readers. It takes no part in the choice.

| Made on | Tried on | Candidate | Accepted | At fault among them |
| --- | --- | --- | --- | --- |
| ours | FATURA | M1, agreement | 305 right and 6 faulty, 84.96% of 359 | 1.93% |
| ours | FATURA | M1, three lines | 279 right and 6 faulty, 77.72% of 359 | 2.10% |
| ours | FATURA | M1, fit | 304 right and 6 faulty, 84.68% of 359 | 1.93% |
| ours | FATURA | M2, agreement | 305 right and 6 faulty, 84.96% of 359 | 1.93% |
| ours | FATURA | M2, three lines | 305 right and 6 faulty, 84.96% of 359 | 1.93% |
| ours | FATURA | M2, fit | 305 right and 6 faulty, 84.96% of 359 | 1.93% |
| FATURA | ours | M1, agreement | 0 right and 0 faulty, 0.00% of 7224 | none |
| FATURA | ours | M1, three lines | 0 right and 0 faulty, 0.00% of 7224 | none |
| FATURA | ours | M1, fit | 4835 right and 2 faulty, 66.93% of 7224 | 0.04% |
| FATURA | ours | M2, agreement | 0 right and 0 faulty, 0.00% of 7224 | none |
| FATURA | ours | M2, three lines | 0 right and 0 faulty, 0.00% of 7224 | none |
| FATURA | ours | M2, fit | 0 right and 0 faulty, 0.00% of 7224 | none |
| ours and FATURA | CORD | M1, agreement | 360 right and 10 faulty, 68.05% of 529 | 2.70% |
| ours and FATURA | CORD | M1, three lines | 239 right and 7 faulty, 45.18% of 529 | 2.85% |
| ours and FATURA | CORD | M1, fit | 290 right and 8 faulty, 54.82% of 529 | 2.69% |
| ours and FATURA | CORD | M2, agreement | 362 right and 8 faulty, 68.43% of 529 | 2.16% |
| ours and FATURA | CORD | M2, three lines | 339 right and 8 faulty, 64.08% of 529 | 2.31% |
| ours and FATURA | CORD | M2, fit | 323 right and 4 faulty, 61.06% of 529 | 1.22% |
| ours, FATURA and CORD, in folds | CORD | M1, agreement | 360 right and 10 faulty, 68.05% of 529 | 2.70% |
| ours, FATURA and CORD, in folds | CORD | M1, three lines | 239 right and 7 faulty, 45.18% of 529 | 2.85% |
| ours, FATURA and CORD, in folds | CORD | M1, fit | 308 right and 9 faulty, 58.22% of 529 | 2.84% |
| ours, FATURA and CORD, in folds | CORD | M2, agreement | 362 right and 8 faulty, 68.43% of 529 | 2.16% |
| ours, FATURA and CORD, in folds | CORD | M2, three lines | 339 right and 8 faulty, 64.08% of 529 | 2.31% |
| ours, FATURA and CORD, in folds | CORD | M2, fit | 275 right and 3 faulty, 51.98% of 529 | 1.08% |
