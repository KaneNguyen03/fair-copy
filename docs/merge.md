# One value out of two readings, and how sure

Plan entry 15. Two readers have read every paper. This page says which value is taken, how sure the project says it is, and which papers go to a clerk. No model runs and no picture is opened: everything comes from the predictions, the raw figures and the keys that entries 11 to 14 committed.

**In short, on calibration; the test split has not been scored with it yet.** Two of the 300 papers would pass without a clerk. The other 298 hold at least one value that only one reader gives or on which the two differ, mostly something extractor B filled into a place the paper leaves empty. Value by value it looks different: 87.0% of the printed values are accepted (84.2 to 89.0), and of all accepted values 25 are at fault, 0.3% (0.2 to 0.5), where the plan allows 2%. The silent error as this project counted it until now would have shown 4 of those 25, because it left out every value that was made up; so it is counted anew here, with the old figure beside it. The rule that won is the simplest of six: take A's value, and B's where A gives none, and accept a value when both readers give the same. A logistic fit over seventeen signs does worse. The choice stays the same with any one of twelve groups of papers left out, but it was allowed by a hair: 6 of FATURA's 311 accepted values are at fault, 1.93% where 2% was the line.

A stranger may take nothing from this for a paper of their own yet: the calibrator was made on papers we drew ourselves and on one set of synthetic invoices, and on the one source it never saw, real receipts that both readers may have met in training, 3.0% of what it accepts is at fault.

The rule was written down and pushed **before any candidate was tried on a reading** (`a434cb8`, 15:33 UTC on 30 December 2026; the first run began after it). Its sections stand here as they were pushed; one thing was mended after the first run and before the freeze, told under "Mended once".

## What had been seen

Nobody comes to this clean. Before this page was written its author, its reviewers and its coordinator had seen, for both splits:

- the tables of extractors A and B by field, source, language and damage, and every wrong total one by one;
- how often the two give the same value and how often that is right: 4,015 of 4,029 on test, but 144 of 151 on FATURA and 174 of 179 on CORD;
- what B gives where A gives nothing, by field, and what the probabilities of B tell about a wrong and about a made-up value;
- forty papers of the test split with A's result beside the picture and forty others with B's.

So the rule is not picked by hand. The candidates, their order and the measure stand here first, the choice is made by a program (`evals/src/choice.ts`) on calibration alone, and the test split is scored once, after everything is frozen and pushed.

## Two ways to merge

The lines of the two tables are paired first, by the assignment the scorer uses, on how many cells are equal. A table that slid by one line in one reader is then paired by its figures. Then each place is one of four: both give the same value, they differ, only A gives one, only B gives one. Two texts are the same when they differ in nothing but spaces, commas and the shape of quotation marks and dashes.

- **M1.** A's value, and B's where A gives none.
- **M2.** By the kind of the value (sum, figure of a line, text, code, date, rate) and the situation (they differ, only A, only B), the reader that was right more often in the papers it is made from. Where neither was right half the time nothing is taken, and the place becomes a **question to the clerk with both readings**. It never reads as "the paper has none". Where fewer than 20 cases stand behind a cell, it does as M1.

A value that both give and that no key can check is passed on like any other. It enters no fit and no error, and it is counted by itself.

## Three ways to be sure

- **C1, agreement.** Values that both give alike get the share that was right among them; all others get the share that was right among those. One right and one faulty value are added to each, so that nothing is ever certain.
- **C2, three lines.** The same, but a value also needs that no check of `core` marks it together with a part the readers dispute.
- **C3, one logistic fit** with a ridge of 1 over the signs below, with the same two values added. A sign needs 20 right and 20 faulty values behind it to get a weight.

The signs are what is known of a paper nobody has seen: whether the two agree; A's lowest score and B's lowest probability inside the value, for a misreading; B's probability of opening a value at all, for a made-up one; the other reader's own figure where they differ; a mark of `core` with a part in dispute, and a mark whose parts both read alike; the kind of the value; the kind of the paper and whether it is Vietnamese, **as read and not as the key says**. The source is not among them. The total has no sign of its own: it shares that of the sums, and its errors are printed apart.

**Where a mark counts and where it stops.** Until this entry a mark of `core` stopped a value whatever its confidence. For a value it is evidence now. For a paper it still stops it: a paper whose own sums contradict each other goes to a clerk even if it was read right. That is also what is behind the wish to weigh a mark by source. FATURA's papers contradict themselves, and there both readers read the same parts; a mark whose parts both read alike says something about the paper, and one with a part in dispute says something about the reading.

## The choice, written before the first run

**The papers.** The calibration papers marked `fit` in the keys, ours (150) and FATURA's (50). CORD takes no part, neither in the choice nor in the fit: it is the test of a source the calibrator never saw.

**The folds.** Every paper is judged by what was made without its group: the merge's table, the shares and the weights. A group holds all papers that share a supplier or a buyer, directly or through others, or a layout of FATURA. That gives four groups of ours, with 90, 46, 9 and 5 papers, and eight layouts with 6 or 7.

**The threshold** is 0.98. It is the aim of the plan, at most 2% silent errors, written as a confidence, and it is not searched. It is stricter than the aim: each accepted value is held to 2%, not their mean. Figures at other thresholds are printed for the reader and decide nothing.

**The measure** is the share of faults among the accepted values. A fault is a value that is wrong, one in a place the paper leaves empty, or one in a line the paper does not have. The silent error over all printed values stands beside it and does not decide, because it falls by itself when little is accepted.

**The order:** M1 with C1, C2, C3, then M2 with C1, C2, C3.

1. A candidate is **allowed** when the share of faults among its accepted values is at most 2% at the upper end of its 95% interval over all the papers, and at most 2% as it stands in each source. A source in which it accepts nothing has no such share, and the candidate is not allowed. A source that misses is named.
2. Of the allowed, the first in the order is taken, and a later one replaces it only if it accepts more right values and its lead, paired paper by paper, is larger than half the width of the lead's own interval.
3. If none is allowed: the first in the order whose share over all is at most 2% as it stands and which accepts at least half as many values as the first candidate does.
4. If there is none either: M1 with C2, and this page says that the aim is missed.

**The interval** is drawn over papers, 1,000 times, with the seed of the scorer, as every figure of all values in this project. Twelve groups are few, and papers of one group are alike, so beside it stands the upper end when whole groups are drawn, and the choice is made again twelve times with one group left out each time. If the choice turns on one group, the first paragraph of this page says so.

**The check that must win nothing.** The fit is made again on shuffled verdicts, once shuffled within each paper and once between papers. Shuffled between papers it must put a right value before a faulty one no more often than a coin does, and accept nothing it could not have accepted by chance.

`node tools/merge.ts choose` runs all of this and writes `evals/results/merge-choice.md`.

## What was chosen

M1 with C1, by step 2 of the rule. All of it stands in [merge-choice.md](../evals/results/merge-choice.md), which CI makes again.

| Candidate, each paper judged without its group | Accepted and right, of 7,583 printed | At fault among the accepted | Upper end over papers | On FATURA | Verdict                     |
| ---------------------------------------------- | ------------------------------------ | --------------------------- | --------------------- | --------- | --------------------------- |
| M1, agreement                                  | 88.7%                                | 10, 0.15%                   | 0.25%                 | 1.93%     | **chosen**                  |
| M1, three lines                                | 86.8%                                | 8, 0.12%                    | 0.23%                 | 2.10%     | not allowed                 |
| M1, fit                                        | 80.3%                                | 18, 0.29%                   | 0.49%                 | 1.94%     | allowed, accepts 8.4 fewer  |
| M2, agreement                                  | 88.7%                                | 10, 0.15%                   | 0.26%                 | 1.93%     | allowed, the very same ones |
| M2, three lines                                | 88.3%                                | 10, 0.15%                   | 0.26%                 | 1.93%     | allowed, accepts 0.4 fewer  |
| M2, fit                                        | 83.7%                                | 20, 0.31%                   | 0.53%                 | 1.93%     | allowed, accepts 5.0 fewer  |

- **The fit loses to one question.** Whether the two readers agree says nearly all there is to say. Every other sign, weighed on eleven groups and tried on the twelfth, mostly makes the fit doubt values both readers have right. It does order the doubtful ones better: asked about a fifth of the values, a clerk who follows the fit meets 89.6% of the faults and one who follows agreement alone 80.7%. At the frozen point it is the other way round, 97.4% and 98.6%.
- **The marks of `core` add nothing to agreement.** Of the values both readers give alike, 409 carry a mark, and 401 of those are right.
- **The reader's own score is a poor judge.** At the frozen point it finds 47.6% of the faults, where a coin finds 24.4%.
- **M2 is not M1 with extra steps, but it accepts the same.** Twelve of its 18 cells hold 20 cases or more, and six do as M1 does. It takes B's text where two texts differ (233 right of 451, A's 60), keeps A's figures and codes, and asks wherever only B gives a value: B alone is right on 3 of 203 sums, 13 of 160 codes, 8 of 125 rates. None of this reaches a value that is accepted, because nothing the readers differ on is accepted.
- **How near it was.** All six faults on FATURA are one habit of one layout. Its papers print "BALANCE DUE", both readers put that amount into the amount due, and FATURA's key calls it the total. The amount is read right; to the key it is a made-up amount due, and it counts as one. With any of the other seven layouts left out these six weigh more than 2%, no candidate is allowed, and step 3 of the rule gives the same choice. They also keep M1 with three lines from being allowed, which accepts less in any case.
- **Twelve groups are few.** When whole groups are drawn instead of papers, the upper end for the chosen rule is 2.15%, above the line, and for M2 with agreement, which accepts the very same values, 1.64%: two draws of one figure. An interval over twelve unequal groups is worth no more than that.
- **Shuffled verdicts win nothing.** Shuffled between papers, a right value has the higher confidence 51 times in 100, and nothing is accepted. Shuffled within each paper it is 43 in 100: a fit that only knows which papers are bad is misled on a group it has not seen.
- **The kind and the language as read** are those of the key on all 271 papers.

## Mended once

The first run (15:33 to 15:36 UTC, committed in `4b61c31`) folded commas in every text, as the section above says. Among the accepted faults was then an item that A reads as "afternoon,tea with scones" and B as "afternoon tea with scones", which is right: the merge had called two readings the same that this project's own rule for a text calls different ([metrics.md](metrics.md) folds commas in addresses alone), and hid from the clerk what the readers disagreed on. Since then commas are folded in addresses alone, and the whole choice was made again. One value of 6,734 moved: the chosen rule has 10 faults for 11, no candidate changed its place or its verdict, and the choice with each group left out is the same. It was seen on a calibration paper, by reading the faults one by one.

## Frozen

`core/src/calibrator.json` is the calibrator: both alike 0.9984, all others 0.2743, accepted from 0.98. `evals/merge.frozen.json` holds its hash with those of the code that merges, weighs, scores and prints, and of every prediction, raw figure and key of both splits. `node tools/merge.ts predict <split> <commit>` refuses to write anything when one of them has moved. `core` can still do all six candidates, since the calibrator is data: when a later entry brings another reader, the same program chooses again.

Every committed prediction is scored at 0.98 from now on. No figure but the merge's moved with it, since no other reader hands over a confidence.

## What calibration says

[confidence-calibration.md](../evals/results/confidence-calibration.md) has all tables; the confidences here are the frozen ones, and they accept the same values as the folds did.

| Calibration                                              | All                 | Ours               | CORD, possibly seen in training | FATURA             |
| -------------------------------------------------------- | ------------------- | ------------------ | ------------------------------- | ------------------ |
| papers                                                   | 300                 | 150                | 100                             | 50                 |
| printed values given right, accepted or not              | 94.3%               | 94.3%              | 95.1%                           | 93.3%              |
| accepted, of those printed                               | 87.0%               | 88.9%              | 68.6%                           | 85.0%              |
| faults among the accepted                                | 25, 0.3% (0.2, 0.5) | 4, 0.1% (0.0, 0.1) | 15, 3.0% (1.2, 5.2)             | 6, 1.9% (0.7, 3.5) |
| silent error over the printed values, made-up ones in it | 0.3%                | 0.1%               | 2.1%                            | 1.7%               |
| the same as it was counted until entry 14                | 4 values            | 3                  | 1                               | 0                  |
| printed, and neither reader gives it                     | 6                   | 3                  | 3                               | 0                  |
| accepted where the key says nothing                      | 460                 | 0                  | 7                               | 453                |
| papers accepted                                          | 2                   | 2                  | 0                               | 0                  |

- **All 25 stand one by one** in the tables. Of the 21 that were made up, six are FATURA's balance due and twelve stand in lines of receipts that CORD's key does not have, nine of these a nought or a quantity of 1. No wrong total passes: on ten the readers differ, one more is B's alone, and so are the eight given where the paper has none.
- **What nobody is told.** Six printed values are given by neither reader: a date of issue, a due date, a currency and three discounts of a line. A clerk is asked to look for a missing field only where the kind of paper needs it: supplier, number and total on an invoice, the total on a receipt, its own number on an order. For any other field the paper simply has none, and nobody hears otherwise.
- **Values the merge does not show.** 272 printed values are right in one of the readers and not in the merge. On 266 of them B is right and the merge gives A's wrong value; all of these stand under a question, since the readers differ there, and the review screen must show both readings (entry 18). The other six are lines that the scorer pairs otherwise once B's cells stand among A's.
- **Whole papers.** A alone has 29.7% of the papers wholly right, the merge 4.7%, because B's made-up values come with it. The merge is a way to know where to look, not a better paper.
- **Is it the easy values?** Without the 732 right ones that are a currency, a quantity of 1 or a rate of 0%, 87.3% are accepted and 0.38% of the accepted are at fault. With every paper weighing the same, long invoices no more than receipts, 78.9% and 1.27%. No single paper moves either figure by more than 0.6 points.
- **A reader that says nothing** has no silent error either. That is why no silent error stands here without the share that is accepted.

## What a clerk is asked

Nine questions on a paper in the middle, 4 to 13 on half of the papers, 80 at most. Of those the key can judge, 1,725 were about a faulty value and 613 about a right one.

| What stops a paper                        | Papers of 300 | By this alone |
| ----------------------------------------- | ------------- | ------------- |
| a value that only B gives                 | 283           | 10            |
| a value the readers differ on             | 203           | 11            |
| a mark of the checks                      | 187           | 0             |
| something printed and not read as a value | 145           | 0             |
| a value that only A gives                 | 83            | 1             |
| a field its kind needs is not given       | 10            | 0             |

So no single repair opens the gate. If B's lone values stopped nothing, ten more papers would pass.

## What it says of a paper from elsewhere

It promises nothing. As seen: what is made on ours accepts 85.0% of FATURA's values with 1.93% at fault; what is made on FATURA alone accepts nothing of ours, because the share right there among equal readings, 97.8%, is under the threshold; what is made on both accepts 68.1% on the 71 receipts of CORD marked `fit`, with 2.70% at fault, and 68.6% with 3.0% on all 100. Putting CORD into the fit changes none of this for the chosen rule. Both readers may have met CORD's receipts in training, so an unknown receipt may well do worse.

## Where this could look good and be worthless

| How                                                | What is checked                                                                                                                                 |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| the threshold is drawn on the papers that judge it | it is not drawn at all; the candidates are judged on papers their makers left out; verdicts shuffled between papers win nothing                 |
| the error is low because nothing is given          | no error is printed without the share accepted beside it; CI's threshold 3 fails when less than half is accepted, and threshold 4 looks at both |
| the merge hides what it drops                      | values right in either reader and not given are counted, and so is what neither gives                                                           |
| it is the easy fields                              | the figures again without currency, quantities of 1 and rates of 0%, and by field                                                               |
| one long invoice carries it                        | every paper weighing the same, and the largest move when one is left out                                                                        |
| both readers are wrong alike                       | every such value is listed; agreement cannot see them, and with two readers that learned from similar data they are what is left                |
| the key calls right what is wrong, or says nothing | accepted values the key cannot judge are counted by themselves; the six of FATURA above are told and not mended                                 |
| made-up values are left out of the count           | they are in it, and the older figure stands beside it                                                                                           |

## What CI holds

`tools/merge.test.ts` makes the choice, the calibrator, the merged predictions and the tables again, byte for byte, with no model running.

- **Threshold 3 of the plan:** the silent error over the printed values, made-up ones among them, is at most 2% over all papers, at least half of the printed values are accepted, and no accepted paper is faulty. For papers it is a count and no rate, because there are two of them.
- **Threshold 4 of the plan:** `npm run compare` fails when the second reader is worse beyond the half-width on one of five figures, on our own papers: all values, the total, the cells of the lines, and the coverage and the silent error together, so that neither is bought with the other. A reader that drops its confidences where the first one has them fails too ([compare.md](compare.md)). In CI the merge must keep it against A alone and against B alone.

## Left out

- **The evidence check of the plan**, whether a value appears among A's words near its place. The words of CORD's receipts are withheld, so the sign would tell the source apart and nothing else could be learned from it there. It would be the strongest sign against a made-up value, and the first thing to bring back when there are papers whose words may be kept.
- **The blur score** of the plan: no picture is opened in this entry.
- **The curve of documents opened** goes to entry 19 by name, with the scorecard.
- One calibrator for each field, and mending a value: `core` never mends one silently.
- Drawings: the curves are tables, in the results files.
- Not taken up from the reviews of entry 14: marks a reader keeps back, whether B gives the same answer on another processor, and holding the runner's own verdicts against ours once more.
