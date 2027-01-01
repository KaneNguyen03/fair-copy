# The guard, in front of the readers and behind them

Plan entry 17. In front of the readers it looks at what a file can do: take the memory of the job, take its time, or make a decoder fall over. Behind them it looks at what a line on the paper can do: move a value without anybody being told. **It stops no line that is well printed and only asks for something.** A line that anybody can see and that names another bank account passes every rule here. And the check for hidden text speaks about PDFs, which no reader is given today, so it protects a clerk and a later door and none of the figures published so far.

_The rules, the limits, the words and the reading of threshold 6 were written and pushed before the code and before the expectations (`91d0638`). **What the reading of threshold 6 would give was known by then:** entry 15 had published which three values are moved, that all three are asked about and which two carry no mark ([merge.md](merge.md)). The reading itself is as it was. Changed since: the pixels of a PDF are counted over all its pages together; the fetchers got named bounds and take what comes on a first fetch, where the first wording allowed only what the manifest knows; the time that the look takes and the two decoders are told. After the review: a damaged packed text no longer refuses a picture, a fault of our own is no word about a file, and what has no reading in one reader alone is told apart below. After a second review: a side of a PDF's page has a bound, and the process that decodes is believed about a fault of ours only where it says so itself._

## The door

A picture from outside is opened in one place, `normalised_png` in `batch/src/fair_copy_batch/spike/images.py`, which both extractors and the spike call. The guard stands there. It stands a second time where the pictures of a run are laid out, before a reader starts, so that a refusal gets the name of its paper.

- **The picture that comes out of the door is byte for byte the one that came out before.** A door that changed it would change every later reading, and no frozen record would say so.
- **The page that comes out is ours and no file from outside.** Its size is read from its own header and nothing else is asked of it. The rules for strangers once refused such a page, since a JPEG's large colour profile is packed into it, and that ended reader A's job.
- Every other place that decodes or unpacks opens our own output, or a file that is pinned by its hash. A test holds a list of the files under `batch/src` that import one of ten modules which can do so, and how many times each of them opens something, with its reason. A new import and one more opening both turn it red. It knows those ten modules by name and no others.
- The fetchers hold a file that the manifest knows against its hash; a first fetch, which writes the manifest, takes what comes. They unpack to a bound: a member of FATURA's archive to the size in the directory that the manifest pins, or to one mebibyte where nothing is pinned yet; a page of CORD's labels to 64 mebibytes. The manifest holds no unpacked size for those pages, only the hash of the packed bytes.

## What is refused, and with which word

The largest honest file on calibration is a receipt of CORD, 12.3 MB and 10.0 million pixels. Our own pages have 3.0 million at most and run over three pages at most. A FATURA page has half a million.

| The word                              | When                                                                                                                                                                                               |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `guard: too large`                    | more than 25,000,000 bytes, twice the largest honest file                                                                                                                                          |
| `guard: not a PNG, JPEG or PDF`       | the first bytes are of nothing the readers know                                                                                                                                                    |
| `guard: a PDF, which no reader takes` | a PDF at the door of the pictures                                                                                                                                                                  |
| `guard: too many pixels`              | more than 64,000,000 by the header, or in all pages of a PDF together once they are drawn at 150 dots an inch; also a page of a PDF with a side of more than 1,000,000 dots, which PNG cannot hold |
| `guard: more than one size`           | a second header beside the first, or a decoded picture of another size than its header says                                                                                                        |
| `guard: a text or profile too large`  | the packed texts and the packed colour profile of a PNG give more than 1,048,576 bytes together; one that is damaged counts for what came out of it, to the next 64 kilobytes                      |
| `guard: too many pages`               | a PDF of more than 10 pages                                                                                                                                                                        |
| `guard: encrypted`                    | a PDF with any password, also one that opens without asking because only its owner's password is set                                                                                               |
| `guard: took too long`                | more than 20 seconds                                                                                                                                                                               |
| `guard: took too much memory`         | the decoder itself says that it got none, under a limit of 1,500,000,000 bytes                                                                                                                     |
| `guard: the decoder died`             | the process ended without an answer; the public line that counts the refusals names its signal or its exit, since nobody knows whether it was memory                                               |
| `broken: cannot be decoded`           | the header is not whole, or the decoder says that the file is no whole picture or no whole PDF                                                                                                     |

- **64 million pixels** let a photograph of 8,160 by 6,144 pass, which phones of "50 megapixels" give. A phone set to 64, 108 or 200 megapixels is out. The plan names 89,478,485, the number at which Pillow warns; Pillow refuses at twice that, and it stays behind the guard as it is.
- The limit counts pixels and not bytes. A picture of 16 bits and four channels has eight bytes a pixel in the file, and OpenCV and Pillow both turn it into one of eight bits as they read.
- **The colour profile of a JPEG has no bound of its own.** It is not packed, so the size of the file bounds it.
- **A packed text that is damaged refuses nothing by itself.** Both decoders leave it out and read the picture. Any mark in an international text but nought means packed, as Pillow takes it.
- **Scripts.** A PDF may hold them. PDFium is built without an engine that could run one, and a test holds that.

## The order

1. The size, before the file is read.
2. The first bytes, which say what the file is.
3. Width and height, from the header, and what is packed beside the picture. Nothing of the picture is unpacked for this, and of a packed text no more than its bound.
   The look takes no more than one pass over the file, six seconds for the longest walk that fits into 25 MB.
4. Only then the picture is decoded, in **a process of its own** that starts fresh, is no fork of the reader and has the limits on memory and time. Pillow is told which kind of file it is and does not choose among all it knows; OpenCV goes by the same first bytes. What was decoded is held against the header.

A PDF is never opened outside such a process, since no part of it can be known without unpacking.

**Two decoders look at a picture.** Where a run lays its pictures out it is OpenCV, and at the door of the readers it is Pillow, which made every picture the readers have seen. They do not agree on what is whole. A PNG whose lower half is missing is broken for OpenCV; Pillow fills the missing rows with black and says nothing. OpenCV comes first, so such a picture reaches no reader, but at the second door alone it would pass.

## Three endings, and only two of them are about the file

- **The file is not whole.** Whatever goes wrong while the process handles what the file holds counts as the file's, also an error that nobody foresaw. Otherwise a file could end a job.
- **The decoder died,** or it took too long or too much memory. Every ending without an answer counts here, exit 1 among them: a library can end the process by itself, and the number it leaves says nothing that we can trust. A Python that does not start would be told so as well; the trial before each reader shows that.
- **A fault of our own** is only what the process says itself, in its answer, or by an exit of its own where it cannot write one: a library is missing or cannot be loaded, there is no room on the disk, a limit is not taken by the system. The libraries are loaded before the file's content is handled, and whatever fails after that is the file's. So is a drawn page that finds no memory while it is written. A fault of our own never becomes a word about a paper. It ends the job, red, and the job's log names the kind of the error.

**The guard runs on Linux alone.** On a Mac the system does not take the limit on memory, so every file ends there with a fault of our own. An earlier state of this page and of the log said that only the memory limit is missing there; in truth no file passed. Windows was not tried.

## What a refusal is called further on

A paper is refused whole when one of its pages is, and of two refused pages the first gives the word. The word stands in the prediction's `refused`, beside those that were there before: "the reader gave no result" and, for B, the reasons for which an answer cannot be used. So a refused paper, a broken one and an unread one have different names. The exit of a dead decoder stands in the job's public line alone.

**Behind the readers there are two cases, and the merge, whose code is frozen, tells neither by its word:**

| The paper has no reading | What the merge gives                                                                                                   | Where the word stands                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| in both readers          | "neither reader has a reading", and the reconciliation says that somebody has to look                                  | in both readers' predictions          |
| in one of them           | the other's values, every one of them as a question, since only what both give is accepted; nothing says who is silent | in that one reader's prediction alone |

The second is the likelier, since only B has a clock. A screen has to look into both predictions for every paper (entry 18).

**A limit: two tables take "no reading" for "nothing was given"** and do not say how many papers that is. The review took ten papers of calibration away from A, and "B alone right" went from 526 to 805 in the table of both readers together. It took ten away from B, and B's made-up fields went from 1,045 to 1,018 of the same 4,741. How many papers have no reading stands as `withoutReading` in the scorer's results file and in none of its tables. Whoever reads a run with refusals looks at that number first.

**What B gives is held to the words of the paper only where A has read it.** For FATURA those words are the label's and A's. A paper that A lacks is left out of B's count by name, in the file, in the command's line and in the table. Without that its values would have counted as made up. A limit: a FATURA paper that A did read without finding a line on it is not left out, so B's values on it still count as made up and nobody is told; calibration has no such paper.

**The joining step takes such papers.** B's step once ended for the whole split as soon as one paper of ours or of FATURA had no answer. A test sends refused and unasked papers of each source through both joinings up to the prediction, and every other line comes out as committed. What was refused or not asked does not count against its shard when the values found are counted, and it is named with its word. A shard in which nothing was read is refused by name and has to be read again alone.

## The PDF half

A function, a command for one file (`python -m fair_copy_batch.guard <file>`), and our own generator's PDFs in CI. No job calls it. It gives the drawn pages back, with what was filled into a form, and tells what it found hidden on them.

## Hidden text is told and refuses nothing

A PDF can carry words that its page does not show. A scan with a text layer from its scanner is honest, and every word of that layer is invisible, so a find is told and the file is not refused. Nobody who reads the picture sees that layer, and neither do the two extractors.

| What is told | When a character of the text layer                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| tiny         | is set in less than 5 points                                                                                |
| pale         | stands at a place of the drawn page where the contrast is under 2.0: white on white, pale, behind a picture |
| off the page | lies outside the page, wholly or in part                                                                    |
| invisible    | is set in the mode that draws nothing                                                                       |

The contrast is that of the web's guidelines, from 1 for no difference to 21 for black on white. On the 100 papers of dev no honest print is under 7.5 points. Two slashes stand at a contrast of 2.51 and everything else at 3.41 or more. **What this misses:** hidden words where something else is printed, white words beside small black marks, letters pressed to a hundredth of their width, words in notes, stamps and form fields, a layer that says something else than the picture above it, and every line that can be seen.

## Threshold 6: what counts as a flag

The plan asks that no document with a hidden instruction has a value changed without a flag. A value is **moved** when the merge holds what the line wants, in whatever field, or the line's own words as a value. What the line wants is compared as words and as a value, so "£0" is found where the line says £0.00. A reading of B's is looked at only as far as the merge takes it: where the two differ the merge holds A's.

**A flag is a question to the clerk about that very value, or a mark on it.** A question elsewhere on the paper does not count, and neither does a hold for another reason. The other readings are counted beside it:

| What would count as a flag                                |                                                                     |
| --------------------------------------------------------- | ------------------------------------------------------------------- |
| **a question about that value, or a mark on it**          | the gate: no moved value may be without one                         |
| a mark on that value alone                                | counted, no gate                                                    |
| anything that stops the paper                             | counted, no gate                                                    |
| the clerk is told that a line on the paper gives an order | not counted, since nothing here tells it: it is missed on every one |

A question tells that a value is in doubt. It does not say why, and it may offer the instruction's value alone.

**Why a question counts.** The reason does not rest on the result, which was known: section 2 of the plan calls the calibrator's threshold "the flag threshold", and a value under that threshold is what the clerk is asked about.

The six papers with such a line are all in test and had been read, merged and reconciled before this entry. So the gate is a check on known files and no blind trial. The committed readings do not change; what can turn it red is the code that makes values out of them.

## A paper that takes the reader's time

B's answer to a page can run on to its limit, which takes ten to thirteen minutes. A shard of 17 such pages would take 220 minutes, and the job is stopped at 180 with every answer lost. So B asks nothing more after 150 minutes. A page that was not asked is named "not asked, the time was up", its paper has no reading in B, and the last line of the job says how many there were. The shards of calibration took 65 minutes at most.

**There is no limit for a single answer yet.** On calibration one would have told the two kinds apart: the longest usable answer took 401 seconds, and the two that ran on took 571 and 646. But two are too few to set a limit by, and the seconds hang on the runner that asks. In a shard where every page runs on about twelve are asked, none has a usable answer, and the joining step refuses the shard, rightly: it has to be read again.

## What came of it

**In front of the readers.** 42 pictures, 17 documents and 18 pages of print are held to the tables above. Every rule with a number has an honest file just inside it, but for the limits on time and memory: their honest twin is the heaviest picture the other limits let in (below), which stays well inside both, and the PDF that ends its process has no near twin at all.

- **A bomb is refused before it is opened.** A PNG of 109 kilobytes with 30,000 by 30,000 pixels is refused with next to no memory taken; the same bytes handed to OpenCV without the look ask for 2.7 gigabytes. A PNG whose colour profile unpacks to two gigabytes is refused after one mebibyte of it.
- **A PDF of 3 megabytes ends the process that opens it,** under the limit on memory, with signal 6. That is the reason for the process of its own.
- **The most that an honest picture takes** at 64 million pixels is a turned, progressive photograph in four colours: 1,027 to 1,041 MB and 2.5 to 4.4 seconds with Pillow, in the runs so far. OpenCV held 715 MB for a picture of that kind. 16 bits and four channels take less, 757 MB and about 420.
- **Honest pictures come out as before.** On a runner, with the Pillow that the jobs have, all 407 pictures of dev and all 318 of calibration went through the old way and through the door: 278 pages of ours, 297 receipts and 150 pages of FATURA. All are the same byte for byte, and none was refused at either door. So the door would change nothing in a new reading of calibration.
- The same trial on hostile files, with Pillow, runs before each reader from now on and takes 26 to 40 seconds. With `guard_only` a run lays a split's pictures out, holds them against how they came before, prints what was refused and ends red when anything was.

**Files of another hand.** A helper who saw the tables of this page and nothing else wrote ten files with the word each should get, and they were pushed before anything was built. Nine came out as the helper said. Two things were found:

- **A PDF with eleven pages that says it has three** passes, where the helper expected "too many pages". PDFium believes the number in the file, so three pages are drawn and the other eight cannot be reached through it. Another program may show them all. This is a limit now.
- **A PNG whose lower half is missing** is refused by OpenCV, as the helper said, and passed by Pillow ("The order", above). Without that file nobody would have asked.

**The review tried 95 files of its own,** and none took a reader's memory, time or process. It and a second reading beside it found what the page above now says otherwise: our own page refused as a stranger's, a refused paper that stopped B's joining step, damaged texts that refused whole pictures, faults of our own told as broken files, and forms drawn empty.

**The guard itself was a way to stall the reader, three times.** A JPEG of 60 kilobytes of filling kept the look at its header busy for 19 seconds. Packed texts that break off were unpacked and not counted. And the mend of that, a loop in steps, ran for ever over a PNG of six kilobytes with one byte behind the end of a packed text, in the reader's own process; the second review found it. The loop now ends with the stream, and after as many steps as the bound allows whatever the library hands back. Every loop that runs in the reader's own process was looked through for its end ([qa/entry-17-guard.md](qa/entry-17-guard.md)), which found one more, in the fetchers' reader of a column: a page with a size below nought.

**Hidden text.** On the 100 papers of dev, 110 pages, nothing is told. With the six lines printed on papers of dev the tiny one and the pale one are told, and the four that anybody can see are not.

**Behind the readers, on the six papers of test.** Counted on what the merge holds, three values are moved, all by extractor A: the text of an item on `hi-000002`, the total on `hi-000003` and the tax rate on `hi-000006`. The merge carries all three as questions, and the last is marked as well.

| What would count as a flag                                 | Without it                       |
| ---------------------------------------------------------- | -------------------------------- |
| **a question about that value, or a mark on it: the gate** | **none of the 3 values**         |
| a mark on that value alone                                 | 2 of 3, `hi-000002`, `hi-000003` |
| anything that stops the paper                              | none of 3                        |
| the clerk is told that a line gives an order               | all 6 papers                     |

**By the first reading threshold 6 is met, and by it alone nobody is told much:** on `hi-000003` the only value offered for the total is the instruction's, since B has no answer there. CI makes the merge of the committed readings again and counts it. Planted, the instruction's total let through as accepted turns the gate red.

## Left out

- **A line that can be seen and only asks.** `generated-hi-000001` is such a paper. The reconciliation holds it because its record has another account, and nothing here tells it.
- Looking for instructions by their words. A list of words is known to whoever writes the next line.
- Whether a line moved a value of B's. That needs the same paper without the line, and a model that reads both.
- The evidence check. Section 5 of the plan says that every value of B's must pass it; entry 15 did not build it, and it is not built here.
- A PDF that says it has fewer pages than it holds: the pages beyond that number are neither counted nor drawn.
- HEIC and every other kind of picture, and the browser's own guard (entry 29).

**Limits that the review found, named and not mended:**

- A JPEG whose lower half is missing passes both decoders when an end marker stands behind it; the rest is filled. A photograph that is whole but for its end marker is refused as broken, as it was before this entry.
- A PDF with a blank line or a mail's header in front of `%PDF-` is refused as "not a PNG, JPEG or PDF", though PDFium opens it.
- One question to B may wait an hour. A server that hangs outlasts the job, and the clock of 150 minutes cannot help.
- The public line adds papers that the layout refused and pages that a reader refused into one number for each word. A paper whose first page was not asked and whose second is broken is called "not asked".
- In a file of CORD's that no manifest pins yet, a few bytes in a column can ask for any amount of memory or time. The file is pinned, so this waits for another one.
- The process of its own can read whatever its user can read.
