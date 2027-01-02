# The scorecard

Plan entry 19, the page at `#/scorecard`. It says how good the readers are, on which papers, with how much certainty, and where they are bad. This page says which file each figure comes from, which words of the page are worked out and by what rule, what the command refuses, and what was left out. The pictures 13 to 17 in [screens/](screens) show it.

## What a visitor reads, in this order

1. **The headline and one picture:** of the values that pass without a person, the share that is not right, by source. That is the hardest true thing there is to say, so it comes first. Under the headline: that no paper goes through without a person, and what the two are on which nothing is left open.
2. **What was read.** The sentence of the plan's section 1 with the counts of the papers that were read. The author's receipts and the printed papers are named as not there.
3. **Four blocks** with the same five figures in the same order: real receipts, FATURA's invoices, our own papers, and of these the Vietnamese ones.
4. **Why two readers.** Of one reader alone no value may pass; with both, more than half do. That is our choice, and calibration bears it out ([merge.md](merge.md#one-reader-alone)): by its own scores and one threshold over all papers A alone lets less pass than both and misses the 2%, and B alone lets nothing pass. By source A keeps the 2% on FATURA, with 13 values. The fold says where A's faults on our papers stand. Then A alone, B alone and both beside each other, and where one alone does better the row says so, in the tables of the records too.
5. **The shop's records,** that no real document has any, and how many of the right decisions are right for another reason than their case's.
6. **In folds:** what one reader alone could let pass, what two readers cost, what is asked and held for nothing, the papers opened, each field, the levels of damage.
7. **What the figures do not say.**

There is no figure over all sources but one: the plan's gate is set over all papers, so its figure stands in the sentence that says how many of its values are our own.

## Where each figure comes from

| On the page                                              | File in `evals/results/`                                                               |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| the picture, the five figures of a block, the headline   | `confidence-test.json`                                                                 |
| what neither reader gives, what the key cannot judge     | `confidence-test.json`, and `confidence-calibration.json` in the fold on papers opened |
| "on calibration"                                         | `confidence-calibration.json`                                                          |
| the receipts' additions                                  | `additions.json`, when it is there                                                     |
| values read right by A alone and B alone                 | `together-test.json`                                                                   |
| written in, papers wholly right, B's papers unread       | `extractor-a-test.json`, `extractor-b-test.json`, `a-and-b-merged-test.json`           |
| each field, each level of damage, what damage leaves out | `a-and-b-merged-test.json`                                                             |
| what one reader alone could let pass                     | `alone-calibration.json`, beside `confidence-calibration.json`                         |
| the shop's records                                       | `reconcile-test.json`                                                                  |
| the papers opened                                        | `opened-calibration.json`, made here                                                   |
| the plan's 2% and the 200 papers of the choice           | `merge-choice.json`                                                                    |
| the thirty sealed papers                                 | `docs/golden/sets.json`, the papers of test that are there, less those that were read  |

`node tools/scorecard.ts page` takes them into `site/src/score/figures.json` (17.5 kB, 4 kB gzipped), and a test makes that file again. So a results file that moves turns CI red until the page moves too. A figure is either right, of how many, both ends of its interval and whether the interval is approximate, or it is two counts and the reason why no share stands there: too few, one supplier alone, a count, no label, printed on none. One component prints both, and the types give it nothing less.

- **A share is worked out from its two counts** and not from the rounded share of the file. Rounded twice, 1,346 of 1,445 became 93.2% where the table of the results says 93.1%.
- **Intervals of the records are by supplier,** seven on test. The one by paper is narrower and stays in the file.
- **Calibration stands beside one figure only,** the faults among what passes, since that is where test came out worse.

## Words that are worked out

| The page says                                                                                   | When                                                                                                                                          | Else                              |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| on our own papers it is nearly always right                                                     | at most 0.5% of what passes there is not right, and the interval ends at 1% or under                                                          | the command stops                 |
| on the papers of others it errs more often                                                      | the share of each other source lies above the upper end of ours, for the receipts also with their additions set aside                         | the command stops                 |
| no paper goes through; on two nothing is left open, and both are on hold for their bank account | as many changed accounts have no question as papers pass the merge, and each changed account on which the rules ask nothing is on hold as one | the command stops                 |
| on each of the 4 found to match the records a reading is still in question                      | no paper that matches the records is without a question                                                                                       | the command stops                 |
| no receipt can pass                                                                             | each of them is stopped by the texts that this project withholds                                                                              | the command stops                 |
| A alone lets less pass than both and misses the 2%, B alone lets nothing pass                   | with one threshold for all papers, by each of their scores                                                                                    | the command stops                 |
| _nothing is said of it:_ one reader alone could let nearly as much pass                         | on no source does one keep the 2% and let nine tenths pass of what both let pass                                                              | the command stops                 |
| its interval reaches across the line                                                            | the interval has the plan's 2% inside it                                                                                                      | over or under, for a reader aloud |
| its side of the line depends on the additions                                                   | the receipts' frozen and corrected figures stand on different sides                                                                           | the side they share               |
| B alone reads more, A alone writes fewer, A alone has more, B alone has fewer                   | the count is higher, or lower                                                                                                                 | nothing is said                   |
| nothing is released that must not be                                                            | the count is nought                                                                                                                           | the count                         |

**The receipts' additions.** What a receipt prints under an item, such as a choice of sauce, has no place in our key, so it counts as made up when both readers give it. Entry 26b counts these without moving the scorer. Its rule tells only additions that have a price in the label, so the page says "at least". On test, counted once on 1 January 2027, they are at least 13 of the 18. The frozen figure leads, and how many of its faults are such additions stands in the same sentence, in the picture and in the receipts' block; the corrected share stands nowhere. With it the receipts' interval reaches across the plan's line, without it it lies over it: so the page says that its side of the line depends on the additions. Should the count be missing, the page says so.

## The papers opened

The plan asks for the curve of documents opened. Across: papers opened, those with the most questions first, a tie by the identifier. Up: the share of all faults that have then been asked about. The clerk answers rightly. A fault that passed is never found, so no curve ends at 100%. A quarter of FATURA's 50 papers is 12.5, and 13 are taken. Over calibration's 300 papers:

| Opened         | Real receipts        | FATURA's invoices    | Our own papers       |
| -------------- | -------------------- | -------------------- | -------------------- |
| a quarter      | 49.4% (41.7 to 57.1) | 40.3% (33.9 to 46.9) | 48.7% (41.6 to 55.3) |
| half           | 73.5% (67.5 to 79.0) | 65.6% (59.7 to 71.1) | 78.3% (73.4 to 81.7) |
| three quarters | 91.0% (87.3 to 93.3) | 85.1% (80.7 to 87.6) | 93.7% (92.0 to 94.7) |
| all            | 97.6% (95.8 to 98.9) | 96.1% (92.5 to 98.7) | 99.6% (99.1 to 99.9) |

On receipts the faults include what is printed as an addition and has no place in our key. Intervals are drawn by paper. No table of the results says this: the faults are spread over nearly all papers, so there is no small pile whose opening would do. Test's curve would be a new look at test and comes with entry 27.

## What the page says against itself

These stood in the results files and were not on the page before its review, and each of them looks worse than what stood there.

| What                                                                                  | Count on test                                                                  | Where on the page                                      |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------ |
| printed values that neither reader gives and nobody is asked about                    | 18, of them 16 on receipts; 6 on calibration                                   | the block, the last section, the fold on papers opened |
| values that pass and that the key cannot judge                                        | 258 on FATURA, 192 on our own papers, 4 on receipts                            | the block                                              |
| values on our own papers that damage may have made unreadable, which no figure counts | 21 on the light papers, 45 on the medium, 274 on the heavy                     | under the table of damage                              |
| right decisions that are right for another reason than their case's                   | 21 of the 45 of both together, 8 of A's 46, 14 of B's 60                       | under the table of the records                         |
| papers found to match the records, of those that do                                   | 4 of 12 by both together, 8 by A alone, 10 by B alone                          | the fold on what is asked and held                     |
| papers that go through without a person                                               | none; on two nothing is left open, and both are on hold for their bank account | the second sentence                                    |

"May have made" is meant: the rule that marks a value as doubtful finds what is surely readable, and nothing that it calls unreadable has been shown to be ([damage.md](damage.md)). On one receipt nothing is open but its withheld texts, and the block says so, since "0 of 42" is no measurement.

## The notes of the plan

| Note under entry 19 or named for it                                         | What became of it                                                                                                                                                                            |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| sentence and blocks from sections 1 and 4, no FCC                           | taken up                                                                                                                                                                                     |
| n and interval with each figure, nothing too small                          | taken up                                                                                                                                                                                     |
| counts for what can never be printed, the word approximate                  | taken up, in the fold of the fields                                                                                                                                                          |
| the faults by source beside the figure over all                             | taken up                                                                                                                                                                                     |
| never a confidence as a chance                                              | taken up: none is printed, and the page says why                                                                                                                                             |
| our papers by language                                                      | in part: the Vietnamese ones have a block. The English ones alone stand in no results file with an interval, and the groups are part of a frozen record                                      |
| the straight-through rate                                                   | taken up: none, in the second sentence of the page, with the two on which nothing is left open ([reconcile.md](reconcile.md))                                                                |
| reconciliation with its suppliers, A and B beside it                        | taken up                                                                                                                                                                                     |
| sellers on and off the records                                              | entry 27: on test it is not known. Counted once on calibration, a seller on record is decided rightly 281 times of 368 by A, 261 by B and 256 by both; one off record 148, 147 and 78 of 148 |
| papers without a reading                                                    | taken up: B's two are named wherever B stands alone, and the command stops if A has any                                                                                                      |
| the trade-off of straight-through and silent errors                         | left out: two accepted papers draw no curve                                                                                                                                                  |
| calibration error, exact matches, kinds of damage, the flagged-fields curve | left out of the page; they are in the results files                                                                                                                                          |

## Limits

- **No figure of a real invoice** is on the page, because there is none.
- The colours say nothing: no gate has a badge and no figure is green or red.
- **"Errs more often" looks at the shares and not at the intervals** of the other sources: a share of 1 in 500 with an interval that reaches down to nought would still be called so. Today the lower ends of both lie above our own papers' upper end; for the receipts with their additions set aside the lower end is nought.
- Where the page says "more" it compares two counts and not two intervals: A alone has 46 right decisions for the 45 of both, and the row names it. Whether a difference is more than chance is for `npm run compare`.
- **The refusals about whole papers compare counts and not papers.** One case gets through: if a receipt passed and one of our own papers less, the counts would agree, and the page would still call both on hold for their bank account. And one true sentence would stop the command: if another changed account, on which the rules ask nothing, were only to be looked at, the two that the page means would still be on hold. Neither is so in today's files.
- On a phone the page is some 6,600 pixels long with its folds shut. The four blocks are a third of it. At 320 pixels, or with large text on a phone, the rows of its tables are stacked and it gets longer.
- Nobody has used it with a screen reader. In the order it is read, each figure is followed by its counts and its interval; the drawings are hidden from it.
- Printed, the folds are open in Chrome and Edge. Another browser may print them shut.
