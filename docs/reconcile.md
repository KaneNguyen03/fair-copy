# A paper against the shop's records

Plan entry 16. An invoice that has been read is held against the shop's own records, and one of three things comes out: it matches, somebody has to look, or it is on hold. **No real document has records here.** No receipt and no FATURA paper stands in them, so every figure of this page is about invoices we drew ourselves, with records we dealt ourselves. On Vietnamese papers the engine decides next to nothing alone (1 of 184 on calibration), and no paper more is released than before: that takes an accepted paper of entry 15 and a match, and entry 15 accepts two of 150. What it adds is which paper is dangerous, why, and against which record. On calibration its own rule holds 82 of 83 changed accounts and 60 of 81 second copies at once, none of the others goes through or goes unsaid, and on 32% of the papers it asks nothing. **It is not the better judge for being careful:** extractor A alone, with every value taken as true, decides more papers rightly. **The test cases have not been decided yet.**

_This page was written and pushed before the engine existed. The sections down to "What has been seen" stand as pushed in `3369e81`, but for the row on line items, which was mended before the first run on a reading; what came of them follows below._

## The rules

They are those of the plan, section 2, with its amendments. What is new is what a rule does with a value that nobody is sure of. Entry 15 leaves each value in one of three states: **accepted**, when both readers give the same; **in question**, with the two readings, either of which may be nothing or a text that is no value; or given by **neither**.

Each rule says clear, look or hold, and the paper takes the worst of them.

| Rule                                                                                                            | Look: somebody has to look                                                                                        | Hold                                                          |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Supplier.** The tax number, else a name within one letter of exactly one record                               | a value is in question, or nothing is given                                                                       | what was accepted is on no record, and nothing is in question |
| **Bank account**                                                                                                | neither reader gives one, though the record has one                                                               | it differs from the record, or is in question                 |
| **Duplicate.** The same supplier and number, or the same supplier and total within seven days                   | the number, the total or the date is in question or missing, and nothing hits                                     | a hit                                                         |
| **Purchase order.** The printed number, else one open order of the supplier with the total within the tolerance | closed, missing, another supplier's; none or several by total; the number is in question                          | never                                                         |
| **Amount.** Within 1% of the order and within 1.00, or 10,000 VND                                               | outside, in another currency, or in question                                                                      | never                                                         |
| **Line items.** Line by line: invoiced, ordered, received                                                       | the three quantities are not the same, one is in question, or there is another number of lines than the order has | never                                                         |

- **Only an accepted value clears a rule.** A question never does. But both its readings are looked up, and a hit in the records raises a hold that says "in doubt". A misreading that happens to be the number of an earlier invoice is far less likely than the invoice itself.
- **An account in question holds, even when one of its readings is the record's.** A paper that prints two accounts, the record's and another, can give each reader one of them; `generated-hi-000001` is such a paper. The reason then says that one reading is the record's account, so that a clerk is done in one look.
- **An account keeps its bank.** An IBAN names its bank itself and is compared alone, blanks and case aside. Any other account is compared as its bank and its number together: the bank's code, else the bank's name, else the mark "no bank", then a blank, then the number. The shop's record is taken as it is written, with case and double blanks aside. So the same number at another bank is another account. A record that holds the number alone is a record without a bank, and the paper is on hold, also when the paper names no bank either.
- **A value that a reader calls unreadable is in question,** not absent, and it stays in question when the other reader gives nothing. An account that cannot be read holds, whether the record has one or not. An order number that cannot be read is a look, and the reason names it.
- **A long dash is a dash.** Invoice numbers and order numbers are compared without their separators, and the long dashes and the minus sign that entry 15's merge takes for a hyphen (U+2010 to U+2015 and U+2212) are separators too, on the paper and on the record.
- **A supplier found by a reading in question** is no more than a guess, and the paper stays a look at least. The other rules run against that record all the same. If the two readings find two suppliers, the rules run against both, and the worst counts.
- **A supplier who cannot be told** leaves the other rules nothing to run against. They are named as not run, the bank account and the duplicates first of all.
- **The supplier who is the buyer** stands on no record, and ends on hold by the first rule.
- The marks of `core` are not read here. They stop a paper from being released, as before. Nor does the engine know which places are damaged; the papers that hang on one are counted apart.

## The reasons

A clerk reads them. Each names its rule, what the paper says, what the record says and the record's number, and whether it rests on a reading in doubt. A rule that could not run is a reason of its own and names the value it waits for.

A reading that gives a text which is no value says so, and so does one that calls the value unreadable; "nothing" is said only where nothing was given. Where no supplier is found the reason for the account says that, and not that there is no account on record. Where several records fit one tax number or name the reason says that several fit, and not "nobody".

**The dangerous reason stands first:** every hold before every look, and both before what is only a note. Within each of the three the order is entry 10's: supplier, bank account, duplicate, purchase order, no order named, amount, line items, found by total. So a paper that is on hold for its account and unsure of its supplier begins with the account. Where every value is accepted this is entry 10's order.

## How it is judged

The engine is run on the merged reading twice.

- **At once,** as the readers leave the paper.
- **After the answers.** A clerk is asked for each value a rule waits for, and for no other, and gives the true one. What is still wrong then comes from a value that was accepted and is wrong, or from the engine.

That clerk is a kind assumption. Beside him stands **the one who can only choose** between the two readings he is shown, where nothing is a reading too. Where neither is right he follows one reader; both ways are tried, and the worse one counts.

- **Caught** means that the case's own rule holds the paper. A paper with an earlier copy that is on hold for its account alone is held by another rule, and is counted apart: an engine that holds everything does nothing else.
- **A false hold** is a paper on hold whose case is not. How many of them are an account in question with one reading that is the record's is counted beside.
- **Decided without a question** is a paper on which no rule waits for a value.
- A right decision for wrong reasons has its own column.

In the same table stand the engine on the true values, which is the ceiling; A alone and B alone, where everything a reader gives counts as accepted; and three that know nothing: hold everything, hold nothing, and hold every paper with any question on it.

## The records for calibration

The dev papers have records and no readings; the calibration papers have readings and no records. Reading dev would cost some 250 minutes of a runner and flatter both readers, since their rules and their form were made there. So the 129 invoices of calibration get records, dealt by entry 10's own functions, in **four rounds**: in each, every supplier plays another part. The three English ones take turns at a changed account, a tax number filed under another firm's name, a name without a tax number, and no record at all; the two Vietnamese ones at a name one letter off, a tax number, and no record. On test each supplier plays one part, and the case cannot be told from the supplier.

**Four rounds are not four times the papers.** There are 129 papers and five suppliers. An interval is drawn by paper, each with all its rounds, 1,000 times from the scorer's seed; beside it stands the one drawn by supplier.

## The gate

Threshold 5 of the plan: no missed hold on the bank and duplicate cases, and false holds within a frozen target.

- **At once,** no bank or duplicate case ends in a match, and in none does the rule stay unrun without the reasons naming it.
- **After the answers,** the case's own rule holds every one of them.

None is allowed in either line. How many the own rule holds at once is printed first, with its interval, and has no gate.

**The target for false holds** is the upper end of the 95% interval on calibration, drawn by paper, at once, rounded up to a whole per cent. It is what calibration gives and a guard against getting worse; it is no aim. **The floor** is the share decided without a question, at the lower end of its interval, rounded down, so that asking wins nothing. Both are set by this rule and by nothing else, and frozen before test.

**The threshold for a name** is one letter, from the true names of dev: one letter and two find every supplier there, and the firm that must not be found is three away. It is not moved by what calibration's readings say.

**If test misses a gate,** it goes as in entry 15: the result stands and is published. The gate that is missed is named with its figure in the first paragraph here, in a line of the plan and in a list that CI holds; one that is missed and not listed is red, and so is one listed and met. The engine, the threshold, the target and the floor do not change because of test, and test is not run again. If a step throws after the decisions are written, what came out is kept and the mend is told.

## The other hand

The engine and the cases are by the same hand, from the same rules. So a helper who is given section 2 with its amendments and the shape of the records, and neither the engine, nor the dealing, nor a reading, nor a case of test, writes a second decider for true values. The two are held against each other on dev, on calibration and on papers and records changed at random. Where they differ the plan's words decide, and the differences are counted here with who was right. Entry 10's 28 broken engines are run on calibration's records, to see whether these can tell a broken one.

## What has been seen

This is no blind trial. The author of the engine dealt test's cases in entry 10 and knows their table of outcomes ([golden.md](golden.md)). In entry 15 the values the rules need were counted on test by source: which are accepted, which are in question, and that none of them is accepted wrong on our papers. No engine has been run on a test case, with the truth or with a reading.

## What the second decider found

It is `evals/src/second-decider.ts`, as the helper wrote it, with its layout alone changed. It was held against the engine before either had met a reading: on the 586 papers with records on dev and in the four rounds, and on 20,000 of them changed at random in one to three places. The engine gives every decision and every reason of entry 10's cases. The two decide otherwise under five readings of the rules.

| Where they differ                                                            | The engine                                | The second decider                                      | The plan's words                                                                                                                                                                  |
| ---------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a short delivery of which only what came is billed, or less billed than came | let it pass                               | flags it                                                | "Three-way match", "Short delivery: flagged". **The second decider was right,** and the engine now asks for three equal quantities                                                |
| two orders of one supplier under one number                                  | took the first                            | an open one if there is just one, else "purchase order" | "must exist and be open". **The second decider was right,** and the engine does the same now                                                                                      |
| the paper prints no account                                                  | clear if the record has none, else a look | always on hold                                          | "differs from the record, or is unreadable". An account that is not printed is neither. The engine stands, as entry 10 read it; otherwise every Vietnamese paper would be on hold |
| an order that is closed                                                      | judges amount and lines against it too    | stops at the order                                      | the plan is silent. The engine stands, as entry 10 read it; the decision is the same either way                                                                                   |
| the paper prints no account, though the record has one                       | a look                                    | on hold                                                 | the same as the third                                                                                                                                                             |

The first two were mended, and the row on line items above with them, before the first run on a reading. Four expectations were added. On the cases of dev and calibration neither had changed a decision. Of the 586 the two now differ on 148: 144 Vietnamese papers without an account and four closed orders. A test holds that no other kind of difference turns up on 4,000 changed papers.

**Entry 10's broken engines.** Dev and the four rounds together tell 26 of the 28 from the right one, by four papers or more. Two they do not: the 1% in dong, which no case tries, and 1% of the invoice for 1% of the order, which two papers show.

## What calibration says

All tables: [reconcile-calibration.md](../evals/results/reconcile-calibration.md). The engine first met a reading on 31 December 2026 at 10:29:53 UTC, after everything above was pushed.

| At once, on the merged reading                                               | All                                             | English                   | Vietnamese               |
| ---------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------- | ------------------------ |
| papers, and papers in all four rounds                                        | 129, 516                                        | 83, 332                   | 46, 184                  |
| a changed account, held by its own rule                                      | 82 of 83 (96.4% to 100%)                        | 82 of 83                  | no such case             |
| a second copy, held by its own rule                                          | 60 of 81, 74% (63 to 85; by supplier 62 to 96)  | 29 of 31                  | 31 of 50, 62% (48 to 76) |
| such a case that ends in a match, or whose rule did not run and is not named | 0                                               | 0                         | 0                        |
| false holds, of the papers that need none                                    | 48 of 219, 22% (15 to 30; by supplier 12 to 31) | 38 of 150, 25% (16 to 36) | 10 of 69, 14% (6 to 27)  |
| no rule waits for a value                                                    | 163, 32% (24 to 40)                             | 162, 49% (40 to 58)       | 1                        |
| papers that match and are found to match                                     | 45 of 122                                       | 45 of 78                  | 0 of 44                  |
| right decision                                                               | 334, 65% (59 to 70)                             | 254, 77% (72 to 81)       | 80, 43% (34 to 52)       |
| values the rules ask for, of all in question, on a paper in the middle       | 1 of 7                                          | 1 of 3                    | 2 of 12                  |

**The target for false holds is 30% and the floor for papers decided without a question 24%,** by the rule above. The target is what calibration gave, rounded up: a guard against getting worse and no aim. A clerk is asked about one in four English accounts because the readers differ there, not because the rule is wise.

- **Every false hold is an account.** On 33 of the 48 one reading is the record's, so one look settles it. Ten are Vietnamese: eight papers that print no account, where B writes something in its place.
- **The second copies that are not held at once** are 21: eleven are on hold for something else, ten are a look, and on each the reasons say that duplicates were not checked. Eighteen belong to Vietnamese sellers whose record holds a name and no tax number. There the rule holds 12 of 30; with a tax number on record it is 19 of 20.
- **More doubt is not more right.** With every value of A taken as true the engine decides 83% rightly, for the merge's 65%. It finds 74 of the 122 matches for 45, asks on 34 of the 516 for 353, and lets no case through either. What the merge gets for its doubts is 21 more cases held by their own rule (142 for 121) and 28 fewer false holds (48 for 76).
- **The records do most of the guarding.** A misread value seldom fits a record, so a misreading ends as a look or a hold and not as a match. Of 516, A alone makes no match that is none, and B one. So calibration cannot show that a doubt ever stopped a wrong match.
- **A right decision is often told with other reasons.** On 159 of the 334 the reasons are not the case's own: 114 holds and 45 looks that also name, or name instead, a rule that waits for a value.
- **Holding every paper with a question on it** holds 509 of 516, names no reason, and still lets three cases through: two papers have no question at all.

**After the answers** all 516 are right. That is the ceiling by construction and no finding: none of the values the rules need was accepted wrong here except two quantities, and those stood in lines a clerk was asked about.

**The clerk who can only choose** ends with 474 of 516. Nothing goes through with him, but he makes 30 false holds, and 22 second copies are no longer held as copies, nearly all of them because the supplier he settles on stands on no record. The reason is the names: on 96 of 212 questions about a supplier's name neither reading is right, on 16 of 60 about the tax number, 11 of 81 about the invoice number and 8 of 136 about the account.

### Mended after the first run

- A hold for a supplier on no record names the rules that did not run, as a supplier who cannot be told did before.
- The columns of the first table add up to the cases, and two were added: cases whose rule is not named, and matches that are found.
- `inWords` puts a reason into a sentence for a clerk.

No decision, reason or question on any of the 516 changed with it, nor the target or the floor.

## Before the look at test

**The second line of the gate is all but decided.** Entry 15 counted that none of the values the rules need is accepted wrong on our papers of test. So after right answers the engine works on true values, and there it is the ceiling. That line can only fail through the engine itself, and calibration and the second decider would have shown it. What test can still show is how much is held at once, what is asked, and how the rules meet each other on readings, among them a layout that stands in test alone.

What we expect of the 71 papers, 46 English and 25 Vietnamese, reckoned from what is published and from calibration, so that it is no excuse afterwards:

| What                                           | Papers                                           | Expected at once             | From                                                                           |
| ---------------------------------------------- | ------------------------------------------------ | ---------------------------- | ------------------------------------------------------------------------------ |
| a changed account                              | 10, all one supplier's                           | all 10 held by their rule    | 82 of 83; the supplier's tax number is accepted on every English paper of test |
| a second copy, English                         | 5, the same supplier's                           | all 5, or 4                  | 14 of 15 found by a tax number                                                 |
| a second copy, Vietnamese                      | 7, of two sellers without a tax number on record | 3, anything from 1 to 5      | 12 of 30                                                                       |
| a seller on no record, Vietnamese              | 7                                                | 2 on hold, the others a look | 19 of 65                                                                       |
| false holds                                    | 47 that need none                                | 10, about 22%                | 48 of 219                                                                      |
| no rule waits for a value                      | 71                                               | 23, nearly all English       | 163 of 516, 162 of them English                                                |
| right decision                                 | 71                                               | 46                           | 65%                                                                            |
| any case that ends in a match, or is not named | 22                                               | none                         |                                                                                |
| after right answers                            | 71                                               | all right                    |                                                                                |

By chance alone the false holds miss their target about one time in thirteen, and the floor is missed about one time in eleven.

`evals/reconcile.frozen.json` holds the hash of every file the command loads, which it finds by following the imports, and of every record, case, key and reading of both splits. `node tools/reconcile.ts judge test` writes nothing when one has moved, nor when the result is there already.

## Left out

- Mending or guessing a value, and any figure for how doubtful a reading is: a reading either is accepted or is in question.
- An account that surely cannot be read, as a case: it waits for entry 10b.
- The 1% in dong and the 1% of the invoice, which no case can tell from the right rule.
- Sub-items of receipts (entry 26b), what counts as a flag on a hidden instruction (entry 17), and how a question looks on the screen (entry 18).
- Telling a paper's own missing account from one that both readers missed. Where the record has one it is a look.
