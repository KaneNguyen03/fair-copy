# A paper against the shop's records

Plan entry 16. An invoice that has been read is held against the shop's own records, and one of three things comes out: it matches, somebody has to look, or it is on hold. **No real document has records here.** No receipt and no FATURA paper stands in them, so every figure of this page is about invoices we drew ourselves, with records we dealt ourselves. On Vietnamese papers the engine decides nothing without a question (none of 25 on test, 1 of 184 on calibration). On test no paper goes through without a person: that takes one on which entry 15 leaves no question and a match, and of the 71 invoices of test only two have no question and neither is a match. What the engine adds is which paper is dangerous, why, and against which record. **On test no gate is missed.** The 71 papers were decided once, on 31 December 2026, after everything was frozen. The engine's own rule holds at once all ten changed accounts, which are one supplier's with one digit changed, and ten of the twelve second copies; none of the 22 cases goes through or goes unsaid, and no paper ends in a match that is none. It also puts 13 of the 47 papers on hold that need none, 28% (15 to 40), where the frozen target allows 30% and calibration had 22%. On 23 of the 71, all English, it asks nothing, and it decides all 23 rightly: four match, and the other 19 still go to a person. **It is not the better judge for being careful:** it decides 45 of the 71 rightly at once, extractor A alone 46 and extractor B alone 60, with every value taken as true. But B lets one second copy through, and A puts 25 papers on hold that need none. Such a lead also says less of a reader than it seems: taken at its word it holds a seller who is on no record whatever name it reads, and on calibration 69 of B's 74 papers of lead are such sellers. Holding everything decides 24 rightly, holding nothing 12, and holding every paper with a question 22, with two cases let through. On the Vietnamese layout that stands in test alone the engine decides one of ten rightly before a clerk answers, and all ten after right answers.

_This page was written and pushed before the engine existed. The sections down to "What has been seen" stand as pushed in `3369e81`, but for the row on line items, which was mended before the first run on a reading, and for the sentences that were added or changed after the second reading of the frozen engine; "What the second reading found" names each of those. What came of the rules follows below._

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

- **Only an accepted value clears a rule.** A question never does. But for the supplier, the account and the duplicates both its readings are looked up, and a hit in the records raises a hold that says "in doubt"; an order number in question is not looked up. A misreading that happens to be the number of an earlier invoice is far less likely than the invoice itself.
- **An account in question holds, even when one of its readings is the record's.** A paper that prints two accounts, the record's and another, can give each reader one of them; `generated-hi-000001` is such a paper. The reason then says that one reading is the record's account, so that a clerk is done in one look.
- **An account keeps its bank.** An IBAN names its bank itself and is compared alone, blanks and case aside. Any other account is compared as its bank and its number together: the bank's code, else the bank's name, else the mark "(no bank)", then a blank, then the number. The shop's record is taken as it is written, with case and double blanks aside. So the same number at another bank is another account. A record that holds the number alone is a record without a bank, and the paper is on hold, also when the paper names no bank either.
- **A value that a reader calls unreadable is in question,** not absent, and it stays in question when the other reader gives nothing. An account that cannot be read holds, whether the record has one or not. An order number that cannot be read is a look, and the reason names it.
- **A long dash is a dash.** Invoice numbers and order numbers are compared without their separators, and the long dashes and the minus sign that entry 15's merge takes for a hyphen (U+2010 to U+2015 and U+2212) are separators too, on the paper and on the record.
- **A supplier found by a reading in question** is no more than a guess, and the paper stays a look at least. The other rules run against that record all the same. If the two readings find two suppliers, the rules run against both, and the worst counts.
- **A supplier who cannot be told** leaves the other rules nothing to run against. They are named as not run, the bank account and the duplicates first of all. **An account in question needs no record and holds all the same;** the bank account is then not among the rules that are named as not run.
- **The supplier who is the buyer** stands on no record, and ends on hold by the first rule.
- The marks of `core` are not read here. They stop a paper from being released, as before. Nor does the engine know which places are damaged; the papers that hang on one are counted apart.

## The reasons

A clerk reads them. Each names its rule, what the paper says, what the record says and the record's number, and whether it rests on a reading in doubt. A rule that could not run is a reason of its own and names the value it waits for.

A reading that gives a text which is no value says so, and so does one that calls the value unreadable; "nothing" is said only where nothing was given. Where no supplier is found the reason for the account says that, and not that there is no account on record. Where several records fit one tax number or name the reason says that several fit, and not "nobody".

**The dangerous reason stands first:** every hold before every look, and both before what is only a note. Within each of the three the order is entry 10's: supplier, bank account, duplicate, purchase order, no order named, amount, line items, found by total. So a paper that is on hold for its account and unsure of its supplier begins with the account. Where every value is accepted this is entry 10's order.

## How it is judged

The engine is run on the merged reading twice.

- **At once,** as the readers leave the paper.
- **After the answers.** A clerk is asked for each value a rule waits for, and for no other, and gives the true one. For the supplier that is the tax number and the name, whichever of them is in question, also where one reading of the tax number already finds a record. What is still wrong then comes from a value that was accepted and is wrong, from a supplier's name or tax number that both readers miss and no rule asks for, or from the engine.

That clerk is a kind assumption. Beside him stands **the one who can only choose** between the two readings he is shown, where nothing is a reading too. Where neither is right he follows one reader; both ways are tried, and the worse one counts.

- **Caught** means that the case's own rule holds the paper. A paper with an earlier copy that is on hold for its account alone is held by another rule, and is counted apart: an engine that holds everything does nothing else.
- **A false hold** is a paper on hold whose case is not. How many of them are an account in question with one reading that is the record's is counted beside.
- **Decided without a question** is a paper on which no rule waits for a value.
- A right decision for wrong reasons has its own column.

In the same table stand the engine on the true values, which is the ceiling; A alone and B alone, where everything a reader gives counts as accepted; and three that know nothing: hold everything, hold nothing, and hold every paper with any question on it.

## The records for calibration

The dev papers have records and no readings; the calibration papers have readings and no records. Reading dev would cost some 250 minutes of a runner and flatter both readers, since their rules and their form were made there. So the 129 invoices of calibration get records, dealt by entry 10's own functions, in **four rounds**. The three English suppliers play another part in each round; the two Vietnamese ones have three parts, so round 4 repeats round 1's, and for the one who stands on no record there it is the same 19 cases again. The three English ones take turns at a changed account, a tax number filed under another firm's name, a name without a tax number, and no record at all; the two Vietnamese ones at a name one letter off, a tax number, and no record. On test each supplier plays one part, so what belongs to the case and what belongs to the supplier cannot be told apart.

**Four rounds are not four times the papers.** There are 129 papers and five suppliers. An interval is drawn by paper, each with all its rounds, 1,000 times from the scorer's seed; beside it stands the one drawn by supplier.

## The gate

Threshold 5 of the plan: no missed hold on the bank and duplicate cases, and false holds within a frozen target.

- **At once,** no bank or duplicate case ends in a match, and in none does the rule stay unrun without the reasons naming it.
- **After the answers,** the case's own rule holds every one of them.
- **At once and after the answers,** no paper ends in a match that is none. _This line was added on 31 December 2026, after calibration and after the second reading._ The two lines above look at the bank and the duplicate cases alone, so an engine that lets a seller on no record through, or a wrong order, would stay green. Calibration has none, at once or after right answers, so the line can only make the look harder.

None is allowed in any of these lines. How many the own rule holds at once is printed first, with its interval, and has no gate.

**The target for false holds** is the upper end of the 95% interval on calibration, drawn by paper, at once, rounded up to a whole per cent. It is what calibration gives and a guard against getting worse; it is no aim. **The floor** is the share decided without a question, at the lower end of its interval, rounded down, so that asking wins nothing. Both are set by this rule and by nothing else, and frozen before test.

**The threshold for a name** is one letter, from the true names of dev: one letter and two find every supplier there, and the firm that must not be found is three away. It is not moved by what calibration's readings say.

**If test misses a gate,** it goes as in entry 15: the result stands and is published. The gate that is missed is named with its figure in the first paragraph here, in a line of the plan and in a list that CI holds; one that is missed and not listed is red, and so is one listed and met. CI holds all of it: the names and the figures in the list have to be those that the command prints, in its order, and each name has to stand with its figure in one line of the plan and in the first paragraph here. The engine, the threshold, the target and the floor do not change because of test, and test is not run again.

**If the look breaks off,** what to do is decided here before the look. The file of decisions, `evals/results/reconcile-test.json`, is written whole or not at all: under a name of its own first, and then renamed.

- **A step throws before a decision is written.** Nothing of test has been seen. The cause is mended, the record is made anew, both commits and the mend are told here, and test is decided then.
- **The file of decisions is there and whole.** `node tools/reconcile.ts table test` makes the table from it with the mended code. No paper is decided again. If a `reconcile-test.md.part` stands there from a table that was cut off, it is removed first.
- **The file of decisions still has its first name,** `reconcile-test.json.part`, and is whole JSON. It is renamed by hand, counts as the file of decisions, and the table is made from it.
- **That file is cut off.** Only then is test decided again. The command writes nothing over the file; it is kept beside the new one under another name, and told.

**What CI holds of the look.** It decides the cases again and compares them with the file of decisions, and it makes the table again from that file. It holds the hashes of the gate, the records, the cases, the keys and the readings, and not those of the code. So a table that was made with mended code is told here with the commit of the mend.

## The other hand

The engine and the cases are by the same hand, from the same rules. So a helper who is given section 2 with its amendments and the shape of the records, and neither the engine, nor the dealing, nor a reading, nor a case of test, writes a second decider for true values. The two are held against each other on dev, on calibration and on papers and records changed at random. Where they differ the plan's words decide, and the differences are counted here with who was right. Entry 10's 28 broken engines are run on calibration's records, to see whether these can tell a broken one.

## What has been seen

This is no blind trial. The author of the engine dealt test's cases in entry 10 and knows their table of outcomes ([golden.md](golden.md)). In entry 15 the values the rules need were counted on test by source: which are accepted, which are in question, and that none of them is accepted wrong on our papers. After the first run on calibration, from 10:31 UTC on 31 December 2026 and before the engine was first frozen, the author counted the labels of test's 71 cases by language, by outcome and by how the supplier stands on record, to write the expectations below ([test-looks.md](evals/test-looks.md)). When the engine was frozen it had not been run on a test case, with the truth or with a reading; it has been since, once, on the readings ("What test says"). Entry 10's own decider and its 28 broken ones have, on true values; [golden.md](golden.md) prints what they lose. Seven readers have read this engine against calibration, with nothing of test decided or counted. Two of them opened `docs/golden/readability.json`, which holds both splits: one saw its first lines, two summary blocks on how the damage of the test papers is spread, and one the names of its top keys and the lengths of three lists.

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

**After the second reading** a second helper brought this decider to the three mended rules from the page's sentences alone, without the engine or the change to it. It read one sentence otherwise: with no supplier found, an unreadable account was no hold. The page was unclear there, as a reader had found too, and says now that an account in question needs no record; the helper followed the mended sentence. Papers with a domestic account, a long dash or an unreadable value are among the random changes since then, blanks that a change leaves double are closed up, and 20,000 papers are drawn. On them the two are alike on 15,390, 4,292 print no account, 296 name a closed order and 22 do both; no other kind of difference turns up. On a paper without an account everything but the account is compared as well, so that no other difference hides behind that one. Two more are known and not drawn. A paper with neither a tax number nor a name is on hold for the second decider and a look for the engine, as the table above says. And a record that says "(no bank)" itself, before the number, matches a paper without a bank for the engine and is a hold for the second decider, which writes that mark otherwise. The first draw of these 20,000 had no bank of two letters in it, and so it did not show what the engine did with one (below); the second decider had it right all along.

**Entry 10's broken engines.** Dev and the four rounds together tell 26 of the 28 from the right one, by four papers or more. Two they do not: the 1% in dong, which no case tries, and 1% of the invoice for 1% of the order, which two papers show.

## What calibration says

All tables: [reconcile-calibration.md](../evals/results/reconcile-calibration.md). The engine first met a reading on 31 December 2026 at 10:29:53 UTC, after everything above was pushed.

| At once, on the merged reading                                               | All                                             | English                                   | Vietnamese                               |
| ---------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------- | ---------------------------------------- |
| papers, and papers in all four rounds                                        | 129, 516                                        | 83, 332                                   | 46, 184                                  |
| a changed account, held by its own rule                                      | 82 of 83 (96.4% to 100%)                        | 82 of 83                                  | no such case                             |
| a second copy, held by its own rule                                          | 60 of 81, 74% (63 to 85; by supplier 62 to 96)  | 29 of 31                                  | 31 of 50, 62% (48 to 76)                 |
| such a case that ends in a match, or whose rule did not run and is not named | 0                                               | 0                                         | 0                                        |
| false holds, of the papers that need none                                    | 48 of 219, 22% (15 to 30; by supplier 12 to 31) | 38 of 150, 25% (16 to 36)                 | 10 of 69, 14% (5 to 27)                  |
| a seller on no record, held by the supplier rule                             | 53 of 148                                       | 53 of 83                                  | 0 of 65                                  |
| no rule waits for a value                                                    | 163, 32% (24 to 40; by supplier 7 to 52)        | 162, 49% (40 to 58; by supplier 29 to 63) | 1                                        |
| papers that match and are found to match                                     | 45 of 122                                       | 45 of 78                                  | 0 of 44                                  |
| right decision                                                               | 334, 65% (59 to 70; by supplier 48 to 79)       | 254, 77% (72 to 81; by supplier 65 to 83) | 80, 43% (34 to 52; by supplier 37 to 53) |
| values the rules ask for, of all in question, on a paper in the middle       | 1 of 7                                          | 1 of 3                                    | 2 of 12                                  |

**The target for false holds is 30% and the floor for papers decided without a question 24%,** by the rule above. The target is what calibration gave, rounded up: a guard against getting worse and no aim. A clerk is asked about one in four English accounts because the readers differ there, not because the rule is wise.

- **Every false hold is an account.** On 33 of the 48 one reading is the record's, so one look settles the account; on 20 of the 33 nothing else is asked. Ten are Vietnamese: eight papers that print no account, where B writes something in its place.
- **The second copies that are not held at once** are 21: eleven are on hold for something else, ten are a look, and on each the reasons say that duplicates were not checked. Eighteen belong to Vietnamese sellers whose record holds a name and no tax number. There the rule holds 12 of 30; with a tax number on record it is 19 of 20. Twenty of those 30 are one seller's in rounds 1 and 4, where it plays the same part twice (3 of 10 and 5 of 10); the other seller's are 4 of 10.
- **Some right holds are luck and no rule.** Of the 216 papers that are rightly on hold, 35 (18 different ones) rest only on a doubtful account that is not their case. On 28 of these, all Vietnamese, the paper prints no account and B writes something in its place. So it is with all 19 of the 65 Vietnamese papers of a seller on no record that are on hold: the supplier rule holds none of them, and 53 of the 83 English ones.
- **More doubt is not more right.** With every value of A taken as true the engine decides 83% rightly, for the merge's 65%. It finds 74 of the 122 matches for 45, asks on 34 of the 516 for 353, and lets no case through either. What the merge gets for its doubts is 21 more cases held by their own rule (142 for 121) and 28 fewer false holds (48 for 76). By language these are two stories. On English papers the doubts bring five more cases (111 for 106), five more false holds (38 for 33) and 18 fewer matches (45 for 63). On Vietnamese ones they bring 16 more cases (31 for 15), 33 fewer false holds (10 for 43) and 11 fewer matches (none for 11).
- **The records do most of the guarding.** A misread value seldom fits a record, so a misreading ends as a look or a hold and not as a match. Of 516, A alone makes no match that is none, and B one: `generated-000407` in round 4, where B reads 1,554.28 for 1,554.23. The merge has that total in question and does not let the paper through. So beside A alone calibration shows no wrong match that a doubt stopped, and beside B alone it shows one.
- **A right decision is often told with other reasons.** On 159 of the 334 the reasons are not the case's own: 114 holds and 45 looks that also name, or name instead, a rule that waits for a value.
- **Holding every paper with a question on it** holds 508 of 516, names no reason, and still lets three cases through: two papers have no question at all, in any of their four rounds.

**After the answers** all 516 are right. That is the ceiling by construction and no finding: none of the values the rules need was accepted wrong here except two quantities, and those stood in lines a clerk was asked about.

**The clerk who can only choose** ends with 474 of 516. Nothing goes through with him. But his answers take two changed accounts off hold, which end as a look: 80 of 83 are held by their rule after him, for 82 at once. He makes 30 false holds, 27 of them Vietnamese. And 22 second copies are not held as copies, 21 of which were not at once either, nearly all of them because the supplier he settles on stands on no record. The reason is the names: neither reading is right on 96 of 212 questions about a supplier's name (88 of 146 Vietnamese, 8 of 66 English), on 16 of 60 about the tax number, 11 of 81 about the invoice number and 8 of 136 about the account.

### Mended after the first run

- A hold for a supplier on no record names the rules that did not run, as a supplier who cannot be told did before.
- The columns of the first table add up to the cases, and two were added: cases whose rule is not named, and matches that are found.
- `inWords` puts a reason into a sentence for a clerk.

No decision, rule or question on any of the 516 changed with it, nor the target or the floor. The reasons of 53 holds did change: they name the rules that did not run, and the gate reads that list. Before the change it would have counted no case of the merge as unsaid either, but 39 of A alone and 30 of B alone.

## What the second reading found

On 31 December 2026, before anything of test was decided, three readers who had not seen the design read the frozen engine (`5d573d3`) against this page and calibration, and a fourth tried to refute what they found. Two fresh ones and a third who tried to refute them then read the mend; what they found stands at the end of this section. By their own code they came to the same 516 decisions, the same tables, target and floor. They found one hole in the engine, two smaller ones, and reasons that were not true. The mends were made in this order, the expectations first: 28 of them, of which 24 were red against the engine as it was.

| What was wrong                                                                                                                                                                                                                     | Who found it                   | What holds now                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------------------------------- |
| **An account that is no IBAN was compared by its number alone.** The same number at another bank went through as a match, and no reason spoke of the account. [schema.md](schema.md) had promised that it is held                  | a reader of the engine         | an account keeps its bank        |
| A value that a reader calls unreadable was taken as not printed. An account nobody can read was a look, or a match where the record has none, though the plan holds it                                                             | the same                       | it is in question                |
| An invoice number printed with a long dash was not found on file. Six of calibration's 42 copies by number have a hyphen in it; printed with a long dash all six would lose the duplicate's reason, and three of these would match | the reader who tried to refute | a long dash is a dash            |
| 52 reasons said that A and B read nothing where one of them had read a text; 53 said that there is no account on record where no supplier was found; one said "nobody" where two records fit                                       | a reader of the engine         | the reasons tell the three apart |

**Calibration could not have shown the first three, and test cannot show them either.** Every English invoice of calibration prints an IBAN, and no Vietnamese one prints an account. Neither reader called any value there unreadable, and none of the numbers accepted there has a long dash. On test the English papers come from the same templates, and by [golden.md](golden.md) no Vietnamese one prints an account. So a good figure on test says nothing about these three rules. What speaks for them are the expectations and the second decider.

**What moved with the first mend.** Calibration was judged once more by the same command. No decision moved on any of the 516, and no rule, level, state or question: not for the merge, not for A or B alone, and not after any clerk's answers. The target and the floor came out the same by the same rule. The words of 118 reasons changed, on 111 of the 516.

**In the judge:** the pattern for a doubtful quantity could match none, because the list calls a line's cell `row-2-quantity`; no figure of calibration hung on it, since the four papers that have one have another doubtful value too. The tables by layout and the intervals by supplier beside every figure are new, and so are the third line of the gate, the ways out of a look that breaks off, and what the command prints. The keys of CORD and FATURA and `core/package.json` went into the frozen record.

**The sentences above "What calibration says" that were changed or added** since `5d573d3`, all on 31 December 2026 from 13:30 UTC on, follow. What came between `3369e81` and `5d573d3` is this: at 10:29 UTC, with the engine (`f902c7c`) and before its first run on a reading, the row on line items and the section on the second decider; at 10:42 (`db8e5e3`), after that run, the first figures of calibration in the first paragraph and what the line in italics says of the row.

- The first paragraph: the false holds, whose accounts were changed and how, and how many papers still go to a person where nothing is asked.
- The rules: an order number in question is not looked up; the bullets on the bank, on unreadable values and on long dashes; an account in question needs no record.
- The reasons: the paragraph on a text that is no value, on no supplier and on several that fit.
- How it is judged: the clerk is asked for the name beside a tax number in question; and a supplier's value that both readers miss and no rule asks for.
- The records for calibration: the two Vietnamese suppliers have three parts, not four; and the last sentence on test, which could be read as its opposite.
- The gate: the line on a match that is none, what CI holds of a missed gate and of the look, and the ways out of a look that breaks off, for one sentence on it before.
- What has been seen: the count of test's labels, entry 10's decider and the seven readers.
- What the second decider found: the paragraph on the second reading.

Below that heading "509" was wrong and is 508, one bound was rounded twice (6 for 5), and what is said of the first run's mend, of the clerk who can only choose, of the doubts by language and the match that one of them stopped, of luck, of chance and of the frozen record was wrong or too short.

**What the first mend opened.** The two fresh readers found one hole that had not been there before it, and the third confirmed it. To compare an IBAN the engine took the blanks out of every account that begins with two letters and two digits once its blanks are gone. An account at a bank of two letters does that: "MB 0801000123456". So the border between bank and number was lost, and the number 01000123456 at "MB 08" matched that record without a word, where the engine before the mend had held it. A record with its number in pieces matched too, against this page. Now an account that is no IBAN is never folded: the record is compared once without its blanks, for an IBAN, and once as it is written, for any other, and the two cannot meet, since one has no blank and capital letters and the other a blank and small ones. The reason shows the record as it is written, so that a clerk can compare the two by eye. Thirteen expectations were written first: seven were red against the engine as it was, and six guard what has to stay. A bank of two letters is among the random changes now.

**Neither calibration nor test shows this one either,** for the same reason: no paper there prints an account at a bank of two letters. With this mend nothing of calibration moved at all, no decision and no word of a reason of the merge, and both files of the result are byte for byte as they were.

The same readers found that three sentences on this page said how a red line is to be read, or what a match shows, and were wrong. They stand mended under "Before the look at test".

## Before the look at test

**Most of the gate is all but decided.** Entry 15 counted that none of the values the rules need is accepted wrong on our papers of test. So after right answers the engine works on true values, with the one exception that follows, and there it is the ceiling. The third line after right answers can only fail through the engine itself, and calibration and the second decider would have shown it. What test can still show is how much is held at once, what is asked, and how the rules meet each other on readings, among them a layout that stands in test alone.

**How a red second line is to be read.** A value that both readers miss is not accepted wrong, and it is no true value either. Where both miss the supplier's tax number and the name is accepted, or both miss the name and the tax number is accepted, no rule asks for the one that is missing. If the other one fits no record, or several, the paper is held for its supplier and the case's own rule does not run, also after right answers. Tried on the true values of calibration, that costs 72 of the 164 cases when the tax number is missed and 39 when the name is. Where the other one is in question or missing too, the clerk is asked for both and no case is lost. On calibration neither is missed by both readers on any of the 129 papers. On test the seven Vietnamese second copies are open to it, since their sellers stand on record without a tax number; the five English ones are not, since their supplier's tax number is accepted on every paper. So a red second line has two possible causes, the engine or a name that neither reader gives, and the file of decisions tells which: there the paper ends "on hold: supplier". The first and the third line are not open to it. A name missed on one of the 15 English papers whose supplier is found by its name alone would be a false hold like any other, and would spoil "all right" in the last row below.

**What a match shows.** At once a paper matches only when no rule waits for a value. That is not a paper without a question: on 12 of calibration's 45 matches the supplier's name is in question, beside an accepted tax number that finds the record, and 44 of the 45 have some question open. Of the 163 papers on which nothing is asked, 39 have a value of the rules in question. So a match that is none needs a value that both readers miss or misread alike.

What we expect of the 71 papers, 46 English and 25 Vietnamese, reckoned from the labels, from what is published and from calibration, so that it is no excuse afterwards:

| What                                           | Papers                                           | Expected at once             | What came                                                         | From                                                                           |
| ---------------------------------------------- | ------------------------------------------------ | ---------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| a changed account                              | 10, all one supplier's                           | all 10 held by their rule    | **all 10**                                                        | 82 of 83; the supplier's tax number is accepted on every English paper of test |
| a second copy, English                         | 5, the same supplier's                           | all 5, or 4                  | **all 5**                                                         | 14 of 15 found by a tax number                                                 |
| a second copy, Vietnamese                      | 7, of two sellers without a tax number on record | 3, anything from 1 to 5      | **5,** within what was allowed for and two more than expected     | 12 of 30                                                                       |
| a seller on no record, Vietnamese              | 7                                                | 2 on hold, the others a look | **none on hold, all seven a look. Expected wrongly**              | 19 of 65                                                                       |
| false holds                                    | 47 that need none                                | 10, about 22%                | **13, 28%.** Three more than expected; the target allows 14 of 47 | 48 of 219                                                                      |
| no rule waits for a value                      | 71                                               | 23, nearly all English       | **23,** all English                                               | 163 of 516, 162 of them English                                                |
| right decision                                 | 71                                               | 46                           | **45, 63%**                                                       | 65%                                                                            |
| any case that ends in a match, or is not named | 22 cases on 17 papers                            | none                         | **none**                                                          |                                                                                |
| a match that is none                           | 71                                               | none                         | **none**                                                          | none of 516                                                                    |
| after right answers                            | 71                                               | all right                    | **all 71,** one of them for another reason                        |                                                                                |

_The column "What came" was added after the look; everything else in this section stands as it was pushed before it._ One reason in the last column was wrong: the supplier's tax number is not accepted on every English paper of test. On four of the 46 the engine asks for it. On the ten papers with a changed account it does not, so the row stands.

**How often a gate is missed by chance** depends on what is drawn. If papers were alike, the false holds would miss their target one time in 14, and the floor would be missed one time in 10. They are not alike: the three English suppliers have false holds on 5 of 46, 15 of 55 and 18 of 49 papers, and one of them has its name in question on every paper. With one supplier to a part, as on test, each of the two is missed about one time in six, and at least one of them about one time in three.

**What "none" can show.** The five English copies are five of the ten papers with a changed account. They are on hold for the account anyway, so only the column of the own rule says anything about them. The ten changed accounts are one supplier's, with one digit changed. And no miss on 17 papers still allows a rate of about 18% (Wilson, 95%).

**The two Vietnamese holds** that are expected among the seven sellers on no record would be the luck told above: something that B writes where the paper prints no account.

`evals/reconcile.frozen.json` holds the hash of every file the command loads, which it finds by following the imports, of `core/package.json`, which decides where the engine's door leads, and of every record, case, key and reading of both splits, the keys of CORD and FATURA included. `node tools/reconcile.ts judge test` writes nothing when one has moved, nor when the result is there already. When it has decided it prints how many cases there were, how many with a reading and how many sealed and left out, and each gate that is missed with its figure, or that none is.

**Which broken engines the 71 can tell.** [golden.md](golden.md) promises this column here. It is copied from there: entry 10 ran its broken engines on true values on 29 December 2026, and nothing was run again. Without the sealed fifteen 22 of the 28 lose at least five of the 71 papers. **One the cases cannot tell from the right engine at all: "1% lost, VND".** Five more they tell by fewer than five papers: "1% of the invoice, not of the order" by one, "1% lost, GBP" and "a closed order found by total" by two each, "the duplicate window counted from the goods receipt" by three, and "an unnamed order looked up over every supplier" by four. An engine that looks for an unnamed order among unnumbered orders alone, which is not on the list, loses none either.

| Broken engine                                       | Decisions lost, of 71 | Reasons wrong, of 71 |
| --------------------------------------------------- | --------------------- | -------------------- |
| 1% lost, VND                                        | 0                     | 0                    |
| 1% of the invoice, not of the order                 | 1                     | 1                    |
| 1% lost, GBP                                        | 2                     | 2                    |
| a closed order found by total                       | 2                     | 2                    |
| the duplicate window counted from the goods receipt | 2                     | 3                    |
| an unnamed order looked up over every supplier      | 0                     | 4                    |
| overcharges passed                                  | 3                     | 5                    |
| undercharges passed                                 | 4                     | 5                    |
| cap lost, GBP                                       | 4                     | 5                    |
| duplicate window of 8 days                          | 4                     | 5                    |
| a doubt about the order passed over                 | 5                     | 5                    |
| received quantity never read                        | 3                     | 6                    |
| duplicates by total only                            | 3                     | 6                    |
| closed orders accepted                              | 4                     | 6                    |
| another supplier's order accepted                   | 4                     | 6                    |
| duplicates by number only                           | 4                     | 6                    |
| duplicate window of 6 days                          | 4                     | 6                    |
| duplicates over all suppliers                       | 5                     | 6                    |
| name at any distance up to 15 letters               | 7                     | 7                    |
| the name tried before the tax number                | 0                     | 8                    |
| cap lost, VND                                       | 5                     | 8                    |
| ordered quantity never read                         | 5                     | 8                    |
| the amount's reason written as purchase order       | 0                     | 10                   |
| no bank rule                                        | 5                     | 10                   |
| the reason found by total left out                  | 0                     | 13                   |
| no order rule                                       | 20                    | 26                   |
| an invoice equal to its order sent to review        | 11                    | 29                   |
| an exact name refused                               | 23                    | 30                   |

## What test says

All tables: [reconcile-test.md](../evals/results/reconcile-test.md). `node tools/reconcile.ts judge test` ran once, on 31 December 2026 from 16:35:50 to 16:35:53 UTC, at `a080f7a` and with the frozen record `6f1a50f9a716`. No step threw. Both files were committed and pushed as they came (`95db0ab`) before a sentence was written about them. There are 86 cases: 71 with a reading, and 15 sealed and left out.

| The gate                                                     | Allowed      | Test           | Calibration                 |
| ------------------------------------------------------------ | ------------ | -------------- | --------------------------- |
| at once, a bank or duplicate case that ends in a match       | none         | 0 of 22        | 0 of 164                    |
| at once, such a case whose rule did not run and is not named | none         | 0 of 22        | 0 of 164                    |
| after right answers, such a case not held by its own rule    | none         | 0 of 22        | 0 of 164                    |
| at once and after right answers, a match that is none        | none         | 0 of 71, twice | 0 of 516, twice             |
| false holds                                                  | at most 30%  | 27.7%          | 21.9%, which set the target |
| decided without a question                                   | at least 24% | 32.4%          | 31.6%, which set the floor  |

**No gate is missed.** The false holds are near their target: one more would still have met it, two more would not. On the English papers alone they are 31%; the target is set for all papers together.

| At once, on the merged reading                                               | Test                                             | Calibration                                      | Test, English                                   | Test, Vietnamese                               |
| ---------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------ | ----------------------------------------------- | ---------------------------------------------- |
| papers                                                                       | 71                                               | 129 in four rounds, 516                          | 46                                              | 25                                             |
| a changed account, held by its own rule                                      | 10 of 10, 100% (72 to 100; one supplier alone)   | 82 of 83, 99% (96 to 100; by supplier 96 to 100) | 10 of 10, 100% (72 to 100; one supplier alone)  | no such case                                   |
| a second copy, held by its own rule                                          | 10 of 12, 83% (58 to 100; by supplier 60 to 100) | 60 of 81, 74% (63 to 85; by supplier 62 to 96)   | 5 of 5, 100% (57 to 100; one supplier alone)    | 5 of 7, 71% (29 to 100; by supplier 60 to 100) |
| such a case that ends in a match, or whose rule did not run and is not named | 0                                                | 0                                                | 0                                               | 0                                              |
| a match that is none                                                         | 0                                                | 0                                                | 0                                               | 0                                              |
| false holds, of the papers that need none                                    | 13 of 47, 28% (15 to 40; by supplier 12 to 31)   | 48 of 219, 22% (15 to 30; by supplier 12 to 31)  | 11 of 36, 31% (17 to 44; by supplier 29 to 33)  | 2 of 11, 18% (0 to 45; by supplier 0 to 25)    |
| no rule waits for a value                                                    | 23 of 71, 32% (23 to 44; by supplier 0 to 59)    | 163 of 516, 32% (24 to 40; by supplier 7 to 52)  | 23 of 46, 50% (35 to 65; by supplier 0 to 90)   | 0 of 25, 0% (0 to 13; by supplier 0 to 49)     |
| papers that match and are found to match                                     | 4 of 12                                          | 45 of 122                                        | 4 of 10                                         | 0 of 2                                         |
| right decision                                                               | 45 of 71, 63% (51 to 73; by supplier 41 to 82)   | 334 of 516, 65% (59 to 70; by supplier 48 to 79) | 32 of 46, 70% (57 to 83; by supplier 47 to 100) | 13 of 25, 52% (32 to 72; by supplier 10 to 80) |

**On test one supplier plays one part,** so a figure for a case there is a figure for a supplier, and the two cannot be told apart. The file of decisions names no supplier. But the bounds of an interval over two or three suppliers are the lowest and the highest share that one of them has, and with the numbers of papers in [golden.md](golden.md) the rest follows:

| The supplier's part                                            | Papers  | Right at once | False holds       | Nothing asked |
| -------------------------------------------------------------- | ------- | ------------- | ----------------- | ------------- |
| English, its account changed on record                         | 10      | 10            | none can be       | 9             |
| English, its tax number filed under another firm's name        | 21      | 15            | 6 of 21           | 14            |
| English, on record by its name alone                           | 15      | 7             | 5 of 15           | 0             |
| Vietnamese, layout one, two sellers with a name one letter off | 9 and 6 | 7 and 5       | 1 of 4 and 1 of 4 | 0             |
| Vietnamese, layout two, on record by its tax number            | 3       | 1             | 0 of 3            | 0             |
| Vietnamese, layout two, on no record                           | 7       | 0             | none can be       | 0             |

### Where the wrong decisions come from

At once 26 of the 71 are decided otherwise than their case. In each of them a rule waits for a value; of the 23 papers on which nothing is asked none is wrong, and of calibration's 163 none was either. Told paper by paper from the file of decisions, by the rule that decided:

| What the paper waits for                                                                | Decided wrongly                                                                                                                                                               | The same, and decided rightly                                                                                                                                               |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **the account is in question,** and the paper is on hold                                | 13: `000063`, `000193`, `000253`, `000383`, `hi-000003`, `long-000025`, `long-000042`, `long-000074`, `long-000095`, `long-000118`, `long-000132`, `vn1-000016`, `vn1-000047` | 3: `long-000047`, whose account is changed; `vn1-000048`, a second copy that its own rule holds as well; `vn1-000038`, a second copy that nothing else holds, which is luck |
| **the seller is on no record and its name is in question,** so it is a look and no hold | 7, all of layout two: `vn2-000002`, `-000003`, `-000005`, `-000006`, `-000007`, `-000009`, `-000010`                                                                          | none: no seller on no record is held                                                                                                                                        |
| **the supplier's name is in question** on a paper that needs nobody                     | 3: `000268`, `000424`, which waits for its invoice number as well, and `006083`                                                                                               | 17 papers with the name in question and no account in question need a look or a hold for something else, and get it                                                         |
| **the invoice number is in question** on a paper that needs nobody                      | 2, both of layout two: `vn2-000008`, `vn2-000012`                                                                                                                             | 4 with the number in question: `000040`, `vn1-000017`, `vn1-000042`, `vn2-000011`                                                                                           |
| **the number and the total are in question** and no reading hits the earlier invoice    | 1 second copy, a look: `vn1-000007`                                                                                                                                           | 5 of the 7 Vietnamese copies are held by their own rule, each on a reading in doubt                                                                                         |

- **Every false hold is an account in question,** as on calibration. By supplier they are 6 of 21, 5 of 15, 1 of 4 and 1 of 4. On 8 of the 13, all English, one reading is the record's; on 5 of the 13 nothing else is asked. On four papers of layout one the account is in question though, by golden.md, no Vietnamese paper prints one: two of them are false holds, one is held by its own rule as well, and one is luck.
- **The row that was expected wrongly:** two of the seven sellers on no record were expected on hold, by luck, from what B wrote on calibration where no account is printed. On none of the ten papers of layout two is the account in question. The seven are a look, as 46 of the 65 were on calibration, and the supplier rule held none of the 65 there either.
- **After right answers all 71 are decided rightly,** and 70 of them for their case's own reasons. `hi-000003` ends as a look for "no order named", and its case is "amount": no order number was given for it by either reader, and no rule asks for one that is missing. It is the paper with a hidden instruction on which B has no answer ([merge.md](merge.md)).
- **A clerk is asked** for 1 of 7 questions on a paper in the middle, on an English one for none of 4 and on a Vietnamese one for 2 of 14; at most for 17.
- **The clerk who can only choose** ends with 65 or 66 of the 71, by the reader he follows. All ten changed accounts stay on hold after him, ten of the twelve copies are held as copies, one goes unsaid, and none matches. He makes 5 or 4 false holds, three of them Vietnamese.
- **Papers with a doubtful value** among those the rules need: 13, of which 6 are decided rightly, and 39 of the other 58.

### Beside those that know less

| Given                         | Right decision, test                           | The same, calibration                            | False holds, test | Cases held by their own rule | Cases that end in a match | True matches found | Decided without a question |
| ----------------------------- | ---------------------------------------------- | ------------------------------------------------ | ----------------- | ---------------------------- | ------------------------- | ------------------ | -------------------------- |
| the merge                     | 45 of 71, 63% (51 to 73; by supplier 41 to 82) | 334 of 516, 65% (59 to 70; by supplier 48 to 79) | 13 of 47          | 20 of 22                     | 0                         | 4 of 12            | 23                         |
| A alone                       | 46 of 71, 65% (55 to 75; by supplier 28 to 91) | 429 of 516, 83% (80 to 86; by supplier 74 to 92) | 25 of 47          | 15 of 22                     | 0                         | 8 of 12            | 68                         |
| B alone                       | 60 of 71, 85% (76 to 92; by supplier 74 to 94) | 408 of 516, 79% (75 to 84; by supplier 66 to 87) | 7 of 47           | 19 of 22                     | 1                         | 10 of 12           | 61                         |
| hold everything               | 24 of 71, 34% (24 to 45; by supplier 6 to 78)  | 297 of 516, 58% (55 to 60; by supplier 53 to 66) | 47 of 47          | 0 of 22                      | 0                         | 0 of 12            | 71                         |
| hold nothing                  | 12 of 71, 17% (8 to 27; by supplier 3 to 29)   | 122 of 516, 24% (20 to 27; by supplier 17 to 30) | 0 of 47           | 0 of 22                      | 22                        | 12 of 12           | 71                         |
| hold when any question stands | 22 of 71, 31% (21 to 42; by supplier 6 to 67)  | 294 of 516, 57% (54 to 60; by supplier 52 to 66) | 47 of 47          | 0 of 22                      | 2                         | 0 of 12            | 71                         |

- **B alone decides more papers rightly on test,** 60 for 45. It finds ten of the twelve papers that need nobody, where the merge finds four, and makes 7 false holds for 13. **But it lets one Vietnamese second copy through as a match,** which is what this engine is there to stop, and it holds 19 of the 22 cases by their own rule for 20. The merge lets none through. The file does not say which paper it is.
- **Most of such a lead is sellers who are on no record.** A reader taken at its word holds them whatever name it reads, since a misread name is on no record either: A holds all 148 on calibration and B 147. Where the two readers differ on the name the merge has it in question, and its supplier rule can say no more than a look. On calibration, where the readings may be read, 69 of B's 74 papers of lead and 70 of A's 95 are such sellers. B misreads the name on 37 of the 65 Vietnamese ones and A on all 65, and every one of them counts as right. It is the same matter as the second row of the list below.
- **On sellers who are on record B is ahead by 5 papers of 368** on calibration. It makes more false holds than the merge there, not fewer as on test, and holds fewer changed accounts and second copies by their own rule.
- **A alone decides the most papers rightly on calibration,** and pays for it with 76 false holds for the merge's 48 and with 39 second copies held by their own rule for 60. On test it is no better than the merge, 46 for 45. 24 of its 25 false holds are for a supplier that it finds on no record. It puts all 15 papers of the supplier who is on record by its name alone on hold, and 8 of the 11 Vietnamese ones that need none. It holds none of the seven Vietnamese copies by their own rule; all seven are on hold for something else.

| Calibration, at once                    | Papers | The merge | A alone | B alone |
| --------------------------------------- | ------ | --------- | ------- | ------- |
| decided rightly, sellers on no record   | 148    | 78        | 148     | 147     |
| decided rightly, sellers on record      | 368    | 256       | 281     | 261     |
| decided rightly, all                    | 516    | 334       | 429     | 408     |
| false holds, all of them on record      | 219    | 48        | 76      | 60      |
| changed accounts held by their own rule | 83     | 82        | 82      | 71      |
| second copies held by their own rule    | 81     | 60        | 39      | 52      |

- **On test** 8 of B's 15 papers of lead are English, where every seller is on record, and 7 are Vietnamese. How many of those 7 are the seven sellers on no record the file of decisions does not say, and no reading of test is opened for it.
- **The three that know nothing** decide 24, 12 and 22 rightly. Holding every paper with a question on it lets two cases through as matches, since two papers have no question at all and both are cases.

### What the 71 cannot show

- **The three rules of the second reading and the bank of two letters.** By golden.md no Vietnamese paper of test prints an account, and the English ones come from the templates of calibration, which print an IBAN. So nothing here is made to try an account that is no IBAN, a value called unreadable or a long dash, and the file of decisions would not show it if a reader gave one. What speaks for these rules are the expectations and the second decider.
- **That no case is missed elsewhere.** None on 17 papers still allows a rate of about 18%. The changed accounts are one supplier's, one digit each, and the five English copies are on hold for the account anyway.
- **Which part of a figure is the case's and which the supplier's,** since each supplier plays one part.
- The 1% in dong, the cap in dollars or euros, an account that surely cannot be read (entry 10b), and any real document.

### What is on the list, by name

Nothing of the engine, the name threshold, the target or the floor moves because of test. What it showed is written down here with the entry that could take it up.

| Name                                                         | What it is                                                                                                                                                                                                                  | Taken up, if at all, in                                                  |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| a missing order number that no rule asks for                 | `hi-000003` is told as "no order named" though its order was named; one paper of 71. The same can happen to a supplier's name or tax number, which did not occur                                                            | entry 18, which decides what is asked where neither reader gives a value |
| a seller on no record who is a look                          | 7 of 7 on test and 65 of 65 Vietnamese ones on calibration are not held by the supplier rule, since the readers differ on the name                                                                                          | entry 27, on new papers                                                  |
| an account in question on a paper that prints none           | 4 papers, 2 of them false holds                                                                                                                                                                                             | entry 26, which runs a larger model in B's place                         |
| an account in question with one reading that is the record's | 8 of the 13 false holds, all English; on calibration 33 of 48, all English, and never on a changed account (0 of 83). The rule stands; the clerk's screen can put the two readings beside the record                        | entry 18                                                                 |
| the supplier on record by its name alone                     | none of its 15 papers is decided without a question                                                                                                                                                                         | entry 18                                                                 |
| B alone ahead of the merge on sellers who are on record      | 261 for 256 of 368 papers on calibration, with more false holds; on test 40 for 32 of the 46 English papers, and one copy let through. The rest of its lead, 69 of 74 papers on calibration, is the second row of this list | entry 27, the final comparison                                           |

## Left out

- Mending or guessing a value, and any figure for how doubtful a reading is: a reading either is accepted or is in question.
- An account that surely cannot be read, as a case: it waits for entry 10b.
- The 1% in dong, which no case can tell from the right rule, and the 1% of the invoice, which one paper each of dev, calibration and test can.
- Sub-items of receipts (entry 26b), what counts as a flag on a hidden instruction (entry 17), and how a question looks on the screen (entry 18).
- Telling a paper's own missing account from one that both readers missed. Where the record has one it is a look.
- **A stranger with a tax number of his own** and a name one letter off a supplier's is taken for that supplier: the tax number is on no record, and the name finds one.
- **An open order billed a second time** under a new invoice number and more than seven days later matches. No rule of the plan asks whether an order was billed before.
- **A series that starts again each year** is held as a duplicate: the series is not compared, and neither the plan nor the records have it.
- **A tax number on record with a prefix or a hyphen** (`GB743345340`, `0312345678-001`) is not found, and the paper is on hold. Two ways of writing one Vietnamese vowel (Hoà, Hòa) are two letters apart.
- **A copy whose supplier is guessed wrongly** ends in a look or in another hold that does not name the duplicates. The gate counts that as a miss, although the rules ran, against the wrong record.
- **A domestic account matches only when the record writes the bank as the paper does,** its code for a code and its name for a name, with the code in bare digits and the number in one piece: `200000 55779911` is found, `20-00-00 55779911` and `200000 5577 9911` are on hold. A number in pieces is read as its last piece, at a bank that is called what stands before it.
- A paper with a line more or fewer than its order asks for the quantities and does not say that the number of lines differs.
- An account printed as sort code and number is not compared with the British IBAN that holds the same two. The paper is on hold.
- A table of lines that a reader calls unreadable is told as nothing, or as an empty text when both do. The decision is a look all the same, and no reader calls a table so today.
- A record that says "(no bank)" itself is taken for a record without a bank that a paper without one matches.
