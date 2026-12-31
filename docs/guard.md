# The guard, in front of the readers and behind them

Plan entry 17. In front of the readers it looks at what a file can do: take the memory of the job, take its time, or make a decoder fall over. Behind them it looks at what a line on the paper can do: move a value without anybody being told. **It stops no line that is well printed and only asks for something.** A line that anybody can see and that names another bank account passes every rule here. And the check for hidden text speaks about PDFs, which no reader is given today, so it protects a clerk and a later door and none of the figures published so far.

_The rules, the limits, the words and the reading of threshold 6 were written and pushed before the code and before the expectations. What came of them stands below under its own headings._

## The door

A picture from outside is opened in one place, `normalised_png` in `batch/src/fair_copy_batch/spike/images.py`, which both extractors and the spike call. The guard stands there. It stands a second time where the pictures of a run are laid out, before a reader starts, so that a refusal gets the name of its paper.

- **The picture that comes out of the door is byte for byte the one that came out before.** A door that changed it would change every later reading, and no frozen record would say so.
- Every other place that decodes or unpacks opens our own output, or a file that is pinned by its hash. A test finds all of them in the source and holds the list, each with its reason. A new one turns it red.
- The two fetchers unpack only what their manifest knows by its hash, and nothing past a fixed bound.

## What is refused, and with which word

The largest honest file on calibration is a receipt of CORD, 12.3 MB and 10.0 million pixels. Our own pages have 3.0 million at most and run over three pages at most. A FATURA page has half a million.

| The word                              | When                                                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `guard: too large`                    | more than 25,000,000 bytes, twice the largest honest file                                            |
| `guard: not a PNG, JPEG or PDF`       | the first bytes are of nothing the readers know                                                      |
| `guard: a PDF, which no reader takes` | a PDF at the door of the pictures                                                                    |
| `guard: too many pixels`              | more than 64,000,000 by the header, or for a page of a PDF once it is drawn at 150 dots an inch      |
| `guard: more than one size`           | a second header beside the first, or a decoded picture of another size than its header says          |
| `guard: a text or profile too large`  | the packed texts and the packed colour profile of a PNG give more than 1,048,576 bytes together      |
| `guard: too many pages`               | a PDF of more than 10 pages                                                                          |
| `guard: encrypted`                    | a PDF with any password, also one that opens without asking because only its owner's password is set |
| `guard: took too long`                | more than 20 seconds                                                                                 |
| `guard: took too much memory`         | the decoder itself says that it got none, under a limit of 1,500,000,000 bytes                       |
| `guard: the decoder died`             | the process ended without a word; the log keeps its exit, since nobody knows whether it was memory   |
| `broken: cannot be decoded`           | the decoder says that the file is no whole picture or no whole PDF                                   |

- **64 million pixels** let a photograph of 8,160 by 6,144 pass, which phones of "50 megapixels" give. A phone set to 64, 108 or 200 megapixels is out. The plan names 89,478,485, the number at which Pillow warns; Pillow refuses at twice that, and it stays behind the guard as it is.
- The limit counts pixels and not bytes. A picture of 16 bits and four channels has eight bytes a pixel in the file, and OpenCV and Pillow both turn it into one of eight bits as they read.
- **Scripts.** A PDF may hold them. PDFium is built without an engine that could run one, and a test holds that.

## The order

1. The size, before the file is read.
2. The first bytes, which say what the file is.
3. Width and height, from the header, and what is packed beside the picture. Nothing of the picture is unpacked for this, and of a packed text no more than its bound.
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

## Left out

- **A line that can be seen and only asks.** `generated-hi-000001` is such a paper. The reconciliation holds it because its record has another account, and nothing here tells it.
- Looking for instructions by their words. A list of words is known to whoever writes the next line.
- Whether a line moved a value of B's. That needs the same paper without the line, and a model that reads both.
- The evidence check. Section 5 of the plan says that every value of B's must pass it; entry 15 did not build it, and it is not built here.
- HEIC and every other kind of picture, and the browser's own guard (entry 29).
