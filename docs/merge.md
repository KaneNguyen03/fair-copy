# One value out of two readings, and how sure

Plan entry 15. Two readers have read every paper. This page says which value is taken, how sure the project says it is, and which papers go to a clerk. No model runs and no picture is opened: everything comes from the predictions, the raw figures and the keys that entries 11 to 14 committed.

The rule below was written down and pushed **before any candidate was tried on a reading**. What came of it stands further down once it is known.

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
