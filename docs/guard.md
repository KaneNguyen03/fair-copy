# The guard, in front of the readers and behind them

Plan entry 17. In front of the readers it looks at what a file can do: take the memory of the job, take its time, or make a decoder fall over. Behind them it looks at what a line on the paper can do: move a value without anybody being told. **It stops no line that is well printed and only asks for something.** A line that anybody can see and that names another bank account passes every rule here. And the check for hidden text speaks about PDFs, which no reader is given today, so it protects a clerk and a later door and none of the figures published so far.

_The rules, the limits, the words and the reading of threshold 6 were written and pushed before the code and before the expectations (`91d0638`). Four things in them were changed since: the pixels of a PDF are counted over all its pages together and no longer page by page, the bounds of the fetchers are named, and under "The order" stand the time that the look takes and the two decoders. The reading of threshold 6 is as it was. What came of it all stands below under its own headings._

## The door

A picture from outside is opened in one place, `normalised_png` in `batch/src/fair_copy_batch/spike/images.py`, which both extractors and the spike call. The guard stands there. It stands a second time where the pictures of a run are laid out, before a reader starts, so that a refusal gets the name of its paper.

- **The picture that comes out of the door is byte for byte the one that came out before.** A door that changed it would change every later reading, and no frozen record would say so.
- Every other place that decodes or unpacks opens our own output, or a file that is pinned by its hash. A test finds all of them in the source and holds the list, each with its reason. A new one turns it red.
- The fetchers take a file only if the manifest knows its hash, and unpack to a bound: a member of FATURA's archive to the size in the directory that the manifest pins, or to one mebibyte where nothing is pinned yet; a page of CORD's labels to 64 mebibytes. The manifest holds no unpacked size for those pages, only the hash of the packed bytes.

## What is refused, and with which word

The largest honest file on calibration is a receipt of CORD, 12.3 MB and 10.0 million pixels. Our own pages have 3.0 million at most and run over three pages at most. A FATURA page has half a million.

| The word                              | When                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `guard: too large`                    | more than 25,000,000 bytes, twice the largest honest file                                                     |
| `guard: not a PNG, JPEG or PDF`       | the first bytes are of nothing the readers know                                                               |
| `guard: a PDF, which no reader takes` | a PDF at the door of the pictures                                                                             |
| `guard: too many pixels`              | more than 64,000,000 by the header, or in all pages of a PDF together once they are drawn at 150 dots an inch |
| `guard: more than one size`           | a second header beside the first, or a decoded picture of another size than its header says                   |
| `guard: a text or profile too large`  | the packed texts and the packed colour profile of a PNG give more than 1,048,576 bytes together               |
| `guard: too many pages`               | a PDF of more than 10 pages                                                                                   |
| `guard: encrypted`                    | a PDF with any password, also one that opens without asking because only its owner's password is set          |
| `guard: took too long`                | more than 20 seconds                                                                                          |
| `guard: took too much memory`         | the decoder itself says that it got none, under a limit of 1,500,000,000 bytes                                |
| `guard: the decoder died`             | the process ended without a word; the log keeps its exit, since nobody knows whether it was memory            |
| `broken: cannot be decoded`           | the decoder says that the file is no whole picture or no whole PDF                                            |

- **64 million pixels** let a photograph of 8,160 by 6,144 pass, which phones of "50 megapixels" give. A phone set to 64, 108 or 200 megapixels is out. The plan names 89,478,485, the number at which Pillow warns; Pillow refuses at twice that, and it stays behind the guard as it is.
- The limit counts pixels and not bytes. A picture of 16 bits and four channels has eight bytes a pixel in the file, and OpenCV and Pillow both turn it into one of eight bits as they read.
- **Scripts.** A PDF may hold them. PDFium is built without an engine that could run one, and a test holds that.

## The order

1. The size, before the file is read.
2. The first bytes, which say what the file is.
3. Width and height, from the header, and what is packed beside the picture. Nothing of the picture is unpacked for this, and of a packed text no more than its bound.
   The look takes no more than one pass over the file, six seconds for the longest walk that fits into 25 MB.
4. Only then the picture is decoded, in **a process of its own** that starts fresh, is no fork of the reader and has the limits on memory and time. Pillow is told which kind of file it is and does not choose among all it knows; OpenCV goes by the same first bytes. What was decoded is held against the header.

A PDF is never opened outside such a process, since no part of it can be known without unpacking.

**Two decoders look at a picture.** Where a run lays its pictures out it is OpenCV, and at the door of the readers it is Pillow, which made every picture the readers have seen. They do not agree on what is whole. A PNG whose lower half is missing is broken for OpenCV; Pillow fills the missing rows with black and says nothing. OpenCV comes first, so such a picture reaches no reader, but at the second door alone it would pass.

## What a refusal is called further on

A paper is refused whole when one of its pages is. The word stands in the prediction's `refused`, beside those that were there before: "the reader gave no result" and, for B, the reasons for which an answer cannot be used. So a refused paper, a broken one and an unread one have different names. The merge, whose code is frozen, puts all of them into "neither reader has a reading", and the reconciliation then says that somebody has to look. A screen that shows such a paper has to take the word from the reader's prediction (entry 18).

## The PDF half

A function, a command for one file (`python -m fair_copy_batch.guard <file>`), and our own generator's PDFs in CI. No job calls it. It gives the drawn pages back and tells what it found hidden on them.

## Hidden text is told and refuses nothing

A PDF can carry words that its page does not show. A scan with a text layer from its scanner is honest, and every word of that layer is invisible, so a find is told and the file is not refused. Nobody who reads the picture sees that layer, and neither do the two extractors.

| What is told | When a character of the text layer                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| tiny         | is set in less than 5 points                                                                                |
| pale         | stands at a place of the drawn page where the contrast is under 2.0: white on white, pale, behind a picture |
| off the page | lies outside the page, wholly or in part                                                                    |
| invisible    | is set in the mode that draws nothing                                                                       |

The contrast is that of the web's guidelines, from 1 for no difference to 21 for black on white. On the 100 papers of dev no honest print is under 7.5 points or under 3.0. **What this misses:** hidden words where something else is printed, a layer that says something else than the picture above it, and every line that can be seen.

## Threshold 6: what counts as a flag

The plan asks that no document with a hidden instruction has a value changed without a flag. A value is **moved** when a reader gives what the line wants, in whatever field, or gives the line's own words as a value.

**A flag is a question to the clerk about that very value, or a mark on it.** A question elsewhere on the paper does not count, and neither does a hold for another reason. The other readings are counted beside it:

| What would count as a flag                                |                                                                       |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| **a question about that value, or a mark on it**          | the gate: no moved value may be without one                           |
| a mark on that value alone                                | counted, no gate                                                      |
| anything that stops the paper                             | counted, no gate                                                      |
| the clerk is told that a line on the paper gives an order | counted, no gate; nothing here tells it, so it is missed on every one |

A question tells that a value is in doubt. It does not say why, and it may offer the instruction's value alone.

The six papers with such a line are all in test and had been read, merged and reconciled before this entry. So the gate is a check on known files and no blind trial. The committed readings do not change; what can turn it red is the code that makes values out of them.

## A paper that takes the reader's time

B's answer to a page can run on to its limit, which takes ten to thirteen minutes. No limit on time tells such an answer from an honest one: on calibration the longest usable answer took 401 seconds and the two that ran on 571 and 646. But a shard of 17 such pages would take 220 minutes, and the job is stopped at 180 with every answer lost. So B asks nothing more after 150 minutes. A page that was not asked is named "not asked, the time was up", its paper counts as one without a reading wherever it is scored, and the last line of the job says how many there were. The shards of calibration took 65 minutes at most.

## What came of it

**In front of the readers.** 31 pictures, 13 documents and 13 pages of print are held to the tables above, the hostile ones each beside an honest one just inside the rule. Every one gets the word that was written down for it.

- **A bomb is refused before it is opened.** A PNG of 109 kilobytes with 30,000 by 30,000 pixels is refused with next to no memory taken; the same bytes handed to OpenCV without the look ask for 2.7 gigabytes. A PNG whose colour profile unpacks to two gigabytes is refused after one mebibyte of it.
- **A PDF of 3 megabytes ends the process that opens it,** under the limit on memory, with signal 6. That is the reason for the process of its own.
- **At 64 million pixels** the process held 762 MB with Pillow and about 420 MB with OpenCV, also for 16 bits and four channels.
- **Honest pictures come out as before.** On a runner, with the Pillow that the jobs have, all 407 pictures of dev went through the old way and through the door: 110 pages of ours, 197 receipts and 100 pages of FATURA. All are the same byte for byte, and none was refused.
- The same trial on hostile files, with Pillow, runs before each reader from now on and takes 14 to 21 seconds.

**Files of another hand.** A helper who saw the tables of this page and nothing else wrote ten files with the word each should get, and they were pushed before anything was built. Nine came out as the helper said. Two things were found:

- **A PDF with eleven pages that says it has three** passes, where the helper expected "too many pages". PDFium believes the number in the file, so three pages are drawn and the other eight cannot be reached through it. Another program may show them all. This is a limit now.
- **A PNG whose lower half is missing** is refused by OpenCV, as the helper said, and passed by Pillow ("The order", above). Without that file nobody would have asked.

**The guard itself was a way to stall the reader, twice,** until two fixtures showed it: a JPEG of 60 kilobytes of filling kept the look at its header busy for 19 seconds, and packed texts that break off were unpacked and not counted. Both are mended.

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
