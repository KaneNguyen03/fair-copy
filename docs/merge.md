# One value out of two readings, and how sure

Plan entry 15. Two readers have read every paper. This page says which value is taken, how sure the project says it is, and which papers go to a clerk. No model runs and no picture is opened: everything comes from the predictions, the raw figures and the keys that entries 11 to 14 committed.

**In short, on calibration; the test split has not been scored with it yet.** Two of the 300 papers would pass without a clerk. The other 298 hold a value that only one reader gives or on which the two differ; on 265 of them extractor B made one up, but on only 16 is that all there is to ask. Value by value it looks different: 87.0% of the printed values are accepted (84.2 to 89.0), and of the 7,236 accepted values the key can judge 25 are at fault, 0.3% (0.2 to 0.5), where the plan allows 2%; 722 more are accepted and judged by nobody. Nine tenths of the judged ones stand on papers we drew ourselves, with 4 faults. FATURA has 1.9%, and **CORD, the only real papers, has 3.0% and misses the 2%.** 21 papers of the 300 hold an accepted fault, 11 of the 100 receipts among them. The scorer of entry 14 would have shown 3 of the 25, since it left out what was made up, so the silent error is counted anew. The simplest of six rules won: take A's value, and B's where A gives none, and accept what both readers give alike. No single one of twelve groups of papers changes the choice, but it was allowed by a hair: 6 of FATURA's 311, 1.93% where 2% was the line.

A stranger may take nothing from this for a paper of their own yet: the one source the calibrator never saw is the one that misses.

The rule was written down and pushed **before any candidate was tried on a reading** (`a434cb8`, 15:33 UTC on 30 December 2026; the first run began after it). Its sections stand here as pushed; what was mended since stands under "Mended".

## What had been seen

Nobody comes to this clean. Before this page was written its author, its reviewers and its coordinator had seen, for both splits:

- the tables of extractors A and B by field, source, language and damage, and every wrong total one by one;
- how often the two give the same value and how often that is right: 7,214 of 7,223 on calibration (FATURA 305 of 311), 4,015 of 4,029 on test (FATURA 144 of 151, CORD 174 of 179);
- what B gives where A gives nothing, by field, and what the probabilities of B tell about a wrong and about a made-up value;
- forty papers of the test split with A's result beside the picture and forty others with B's.

**The chosen rule accepts just what both give alike, so these are in substance its own faults: known on calibration before the rule was written, and on test nearly so. The look at test can confirm them and is no blind trial of printed values; what is new there are the made-up ones and the papers.**

So the rule is not picked by hand. The candidates, their order and the measure stand here first, the choice is made by a program (`evals/src/choice.ts`) on calibration alone, and the test split is scored once, after everything is frozen and pushed.

## Two ways to merge

The lines of the two tables are paired first, by the assignment the scorer uses, on how many cells are equal. A table that slid by one line in one reader is then paired by its figures. Then each place is one of four: both give the same value, they differ, only A gives one, only B gives one. Two texts are the same when they differ in nothing but spaces, commas and the shape of quotation marks and dashes. (As it runs: two blanks for one are the same, a blank for none is not; commas are folded in addresses alone; of the quotation marks only the single ones.)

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

M1 with C1, by step 2 of the rule. All of it stands in [merge-choice.md](../evals/results/merge-choice.md).

| Candidate, each paper judged without its group | Accepted and right, of 7,583 printed | At fault among the accepted | Upper end over papers | On FATURA | Verdict                     |
| ---------------------------------------------- | ------------------------------------ | --------------------------- | --------------------- | --------- | --------------------------- |
| M1, agreement                                  | 88.7%                                | 10, 0.15%                   | 0.25%                 | 1.93%     | **chosen**                  |
| M1, three lines                                | 86.8%                                | 8, 0.12%                    | 0.23%                 | 2.10%     | not allowed                 |
| M1, fit                                        | 80.3%                                | 18, 0.29%                   | 0.49%                 | 1.94%     | allowed, accepts 8.4 fewer  |
| M2, agreement                                  | 88.7%                                | 10, 0.15%                   | 0.26%                 | 1.93%     | allowed, the very same ones |
| M2, three lines                                | 88.3%                                | 10, 0.15%                   | 0.26%                 | 1.93%     | allowed, accepts 0.4 fewer  |
| M2, fit                                        | 83.7%                                | 20, 0.31%                   | 0.53%                 | 1.93%     | allowed, accepts 5.0 fewer  |

- **The fit accepts 8.4 points less, and 86% of that is one fold.** Without the group of 90 papers it is made on 110, 46 of them Vietnamese, and distrusts every text. With papers folded at random it is 1.8 points behind, with 8 faults for 10: it needs more groups than we have. A clerk with time for a fifth of the values meets 89.6% of the faults by its order, 80.7% by agreement alone; at the frozen point 97.4% and 98.6%.
- **All agreeing values have one confidence,** so the threshold is held against their mean, and a group may be worse: FATURA's layout 48 has 6 faults in 49.
- **The marks of `core` cost more than they catch.** On the 200 papers of the choice, three lines gives up 140 right values to stop 2 of the 10 faults. Over all 300 a marked value both give is at fault 8 times in 409, an unmarked one 17 in 6,827; on FATURA the marks miss all six.
- **The reader's own score is a poor judge.** At the frozen point it finds 47.6% of the faults, a coin 24.4%; on CORD 54% where a coin finds 61%.
- **M2 accepts the same values.** Twelve of its 18 cells hold 20 cases or more, and six do as M1 does. It takes B's text where two differ (233 right of 451, A's 60), keeps A's figures and codes, and asks where only B gives a value: right on 3 of 203 sums, 13 of 160 codes, 8 of 125 rates. Weighing by kind hides fields: B's lone currency is right 8 times of 8 and a line's amount 13 of 16 (on CORD 25 of 72), any code but currency and number once in 140. Taking A's silence by field, as the plan asked, was not tried.
- **How near it was.** All six faults on FATURA are layout 48. It prints "BALANCE DUE", which both readers file as the amount due and FATURA's key as the total: the amount is read right and counts as made up. Without any one of the other seven layouts they weigh more than 2%, nothing is allowed, and step 3 gives the same choice.
- **Twelve groups are few.** Drawn by whole groups the upper end is 2.15%, and 1.64% for M2 with agreement, which accepts the very same values; many draws give 1.9%.
- **Shuffled verdicts win nothing.** Between papers a right value has the higher confidence 51 times in 100, within papers 43, and nothing is accepted.
- **Kind and language as read** are the key's on all 271 papers.

## Mended

The first run (`4b61c31`) folded commas in every text. Among its faults was an item that A reads as "afternoon,tea with scones" and B, rightly, as "afternoon tea with scones": the merge had called the same what the scorer calls different ([metrics.md](metrics.md)). Since then commas are folded in addresses alone, and the choice was made again. One value of 6,734 moved, 10 faults for 11, and no candidate changed its place or its verdict.

After a second reading by others, on calibration alone, the tables and the record were mended too. The merge, the choice and the calibrator kept their bytes.

## Frozen

`core/src/calibrator.json` is the calibrator: both alike 0.9984, all others 0.2743, accepted from 0.98. `evals/merge.frozen.json` holds its hash with those of all code that the merge, the scorer, the tables and `compare` run, and of every prediction, raw figure and key of both splits. `node tools/merge.ts predict <split>` writes nothing when one has moved and refuses a second prediction of test; the tables of test ask the same record.

Every committed prediction is scored at 0.98 now; no older figure moved.

## What calibration says

[confidence-calibration.md](../evals/results/confidence-calibration.md) has all tables. The frozen confidences accept what the folds did.

| Calibration                                                                        | All                 | Ours               | CORD, possibly seen in training | FATURA             |
| ---------------------------------------------------------------------------------- | ------------------- | ------------------ | ------------------------------- | ------------------ |
| papers                                                                             | 300                 | 150                | 100                             | 50                 |
| printed values given right, accepted or not                                        | 94.3%               | 94.3%              | 95.1%                           | 93.3%              |
| accepted, of those printed                                                         | 87.0%               | 88.9%              | 68.6%                           | 85.0%              |
| faults among the accepted                                                          | 25, 0.3% (0.2, 0.5) | 4, 0.1% (0.0, 0.1) | 15, 3.0% (1.2, 5.2)             | 6, 1.9% (0.7, 3.5) |
| silent error over the printed values, made-up ones in it                           | 0.3%                | 0.1%               | 2.1%                            | 1.7%               |
| the same, misread values alone                                                     | 4 values            | 3                  | 1                               | 0                  |
| printed, and left out without a word                                               | 6                   | 3                  | 3                               | 0                  |
| accepted where the key says nothing                                                | 460                 | 0                  | 7                               | 453                |
| accepted on a place too damaged to judge, and of them another value than the key's | 262 and 0           | 262 and 0          | 0 and 0                         | 0 and 0            |
| papers accepted                                                                    | 2                   | 2                  | 0                               | 0                  |

- **All 25 stand one by one** in the tables. Four are misread; until entry 14 a mark would have stopped one of them. Of the 21 made up, six are FATURA's balance due and twelve stand in lines that CORD's key does not have, nine of these a nought or a quantity of 1. No wrong total passes.
- **The pairing makes some of them,** not two readers wrong alike. One equal cell is enough for a pair of lines: where a pair shares one, 10 of 109 accepted values are at fault, with two 6 of 361, with three or more 2 of 4,625. In `generated-vn1-000102` a scrap line of A stands beside B's first line, and its quantity of 1 is accepted. To ask for more than a shared 1, nought or rate would leave 16 of the 25. That is not taken: it was found by looking at these faults, and would bring CORD, which nobody was to fit on, under the line. It is for the entry that next changes the merge.
- **What nobody is told.** Neither reader gives a value for 12 printed ones. On six a text without a value stands there, and the clerk is asked. Six are left out without a word: three on `generated-000675`, where B has no answer, and all three line discounts, which B's form never asks for. A missing field is asked for only where the kind of paper needs it: supplier, number and total on an invoice, the total on a receipt, its own number on an order.
- **What the merge does not show.** 272 printed values are right in a reader and not in the merge. On 265 the right one is B's and stands in the question beside A's; the review screen must show both (entry 18). On seven, in lines paired otherwise, it does not.
- **It is not the better reading.** A alone has 29.7% of the papers wholly right, the merge 4.7%, because B's made-up values come with it. Beside B alone it has +1.0 points of all values (−0.5 to +2.9), no difference shown: it keeps A's names and item texts, and on ten papers A's wrong total for B's right one.
- **Is it the easy values?** Without 732 right ones that are a currency, a quantity of 1 or a rate of 0%: 87.3% accepted, 0.38% at fault. With every paper weighing the same: 78.9% and 1.27%.

## What a clerk is asked

Nine questions on a paper in the middle, 4 to 13 on half of them, 80 at most: 1,725 about a faulty value, 613 about a right one, 826 the key cannot judge.

| What stops a paper                                    | Papers of 300 | By this alone |
| ----------------------------------------------------- | ------------- | ------------- |
| a value that only B gives                             | 283           | 10            |
| a value the readers differ on                         | 203           | 11            |
| a mark of the checks                                  | 187           | 0             |
| a text that was not read as a value                   | 105           | 0             |
| a receipt's text, which this project withholds itself | 100           | 0             |
| a value that only A gives                             | 83            | 1             |
| a field its kind needs is not given                   | 10            | 0             |

No receipt can pass, here or on test, whatever the readers give: this project withholds its texts. On 60 of them B also wrote something into a date or a rate that is neither. No single repair opens the gate. With B's lone values let through, ten more papers would pass, every one with a value B made up in it; with them left out of the reading, 14 would pass, 13 of them wholly right.

## What it says of a paper from elsewhere

It promises nothing. The chosen rule made on ours accepts 85.0% of FATURA's values with 1.93% at fault. Made on FATURA alone it accepts nothing of ours, since the share right there, 97.8%, is under the threshold. Made on both it accepts 68.6% on CORD with 3.0% at fault, and CORD in the fit changes nothing. Both readers may have met CORD in training, so another receipt may do worse.

## Where this could look good and be worthless

| How                                      | What is checked                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| the threshold is drawn on its judges     | it is not drawn; candidates are judged on papers their makers left out; shuffled verdicts win nothing   |
| nothing is given, so nothing is wrong    | no error stands without the share accepted beside it; threshold 3 fails when less than half is accepted |
| the merge hides what it drops            | right values not given, and values left out without a word, are counted                                 |
| easy fields or one long invoice carry it | the figures without the easy values, by field, and with every paper alike                               |
| both readers are wrong alike             | every such value is listed; agreement cannot see them                                                   |
| the key is wrong or silent               | accepted values without a label and on damaged places are counted by themselves                         |
| made-up values are left out              | they are in it, and the figure for misread values alone stands beside it                                |

## What CI holds

`tools/merge.test.ts` makes the choice, the calibrator, the merged predictions and the tables again.

- **Threshold 3 of the plan,** over all papers together: the silent error, made-up values in it, is at most 2% of the printed values, at least half of them are accepted, and no accepted paper is faulty. CORD alone would not keep it (2.1%).
- **Threshold 4 of the plan:** `npm run compare` fails when the second reader is worse beyond the half-width on one of five figures on our own papers: all values, the total, the cells of the lines, the coverage and the silent error ([compare.md](compare.md)). The five were named with the freeze, after the merge had been seen on calibration and before test. Papers wholly right are not among them, and there the merge is 18.7 points below A. CI holds the merge against A and against B alone. Neither has a confidence, so three of the five are compared, and the coverage and the silent error hang on threshold 3.

## If test misses a gate

Written before the look.

- **The result stands and is published whatever it is.** A miss is named with its figure in the first paragraph here and in [evals/results.md](evals/results.md). Candidate, calibrator, threshold, the figures of the gates and the aim do not change in this entry because of test, and nobody scores test again to see whether it comes out better.
- **CI keeps the hard gates on calibration.** Test's are held against a list of misses by name, `evals/misses.json`, empty now. A gate missed and not listed is red, and so is one listed and met. Each name needs a line in the plan with the figure.
- **What we expect,** so that it is no excuse afterwards. Threshold 4 against B misses by chance about one time in ten, more often since the second Vietnamese layout stands in test alone and the merge is weaker than B on Vietnamese papers (79.1% of the values for 84.0%). FATURA will stand near 4.6%, CORD near or above 3%; a source above 2% is called missed by its name beside the figure over all. If no paper is accepted, nothing is known of accepted papers, and "none was faulty" is not said.
- **The six papers with a hidden instruction** stand in test alone, and nobody has tried the merge on them. After the look each is listed: what both readers gave alike there, and whether it is the instruction's.
- **If a step throws after the prediction is written,** the figures that came out are kept, the mend is told here, and the log has both.

## Left out

- **The evidence check of the plan**, whether a value stands among A's words near its place. CORD's words are withheld, so the sign would tell the source and no more. It is the strongest sign against a made-up value and the first thing to bring back when there are papers whose words may be kept.
- **The blur score**: no picture is opened in this entry.
- **The curve of documents opened** goes to entry 19 by name, with the scorecard.
- One calibrator for each field, mending a value, and drawings: the curves are tables in the results files.
- Two limits of the merge: a table one reader calls unreadable reads as none where the other finds none (no reader says so today), and where they see another kind of paper A's is taken without a word (3 papers, A right on all).
- From the reviews of entry 14: marks a reader keeps back, B's answers on another processor, and the runner's own verdicts held against ours once more.
