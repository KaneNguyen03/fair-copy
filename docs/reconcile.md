# A paper against the shop's records

Plan entry 16. An invoice that has been read is held against the shop's own records, and one of three things comes out: it matches, somebody has to look, or it is on hold. **No real document has records here.** No receipt and no FATURA paper stands in them, so every figure of this page is about invoices we drew ourselves, with records we dealt ourselves. On Vietnamese papers the engine decides nothing alone, and no paper more is released than before: that takes an accepted paper of entry 15 and a match, and entry 15 accepts two of 150. What it adds is which paper is dangerous, why, and against which record, and how often it can say so without asking.

_This page was written and pushed before the engine existed. The sections down to "What has been seen" stand as pushed; what came of them follows below._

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
- **A supplier found by a reading in question** is no more than a guess, and the paper stays a look at least. The other rules run against that record all the same. If the two readings find two suppliers, the rules run against both, and the worst counts.
- **A supplier who cannot be told** leaves the other rules nothing to run against. They are named as not run, the bank account and the duplicates first of all.
- **The supplier who is the buyer** stands on no record, and ends on hold by the first rule.
- The marks of `core` are not read here. They stop a paper from being released, as before. Nor does the engine know which places are damaged; the papers that hang on one are counted apart.

## The reasons

A clerk reads them. Each names its rule, what the paper says, what the record says and the record's number, and whether it rests on a reading in doubt. A rule that could not run is a reason of its own and names the value it waits for.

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
