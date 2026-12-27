# The damage

Plan entry 7. Every generated page is clean; a reader that is right on clean pages has shown little. `batch/src/fair_copy_batch/damage/` takes a generated document, its page images and its truth, and returns the pages as a cheap scanner, a phone, a fold, a cup, a stamp, a failing toner, a shadow or a noisy line would leave them, with a truth that is still true: every box moved with the pixels, and every value that a person could no longer read marked `unreadable` by a measured rule.

## How a damaged document is made

1. `npm run damage -- --paper invoice --seed 15 --count 1` reads `data/generated/generated-000015.json` and its images, and writes, for each kind and level asked (`--kind`, `--level`, all by default), the damaged images, the damaged truth and a record into `data/damaged/`, which git ignores. `--sheet` writes the contact sheet instead (below). It refuses to run under 3 GB of free disk.
2. It rebuilds the document from the seed its id names, with the generator's own `build`, and refuses a page whose size or pixels differ from the one the seed draws ("page 1 of generated-000015 is 1240x1714, the page of its truth 1240x1754"), so an image never meets a truth that is not its own.
3. It renders the page once more with every marked value hidden (the generator's `blank` input) and with the second copies marked (`copies`, below). A value's ink is what differs between the two renders inside its box.
4. `draw` takes the kind, the level, a seed and what it needs to know of each page (its size, its language, its issue date, where its ink lies, where its total and address stand) and draws every parameter from `numpy.random.Generator(PCG64(seed))`, by `integers` only. The seed is the first 48 bits of SHA-256 of `<id>/<kind>/<level>` unless one is given.
5. `damaged` applies the parameters to each page and returns the image and the page's map (below).
6. Each box of the truth goes through the map; each value is judged readable or not; the truth is filled again by `core` (`tools/fill-truth.ts`), which checks it against the schema.
7. The damaged id is `<base id>-<kind>-<level>`, such as `generated-000015-stain-heavy`; one page is `<id>.png`, several are `<id>-p1.png` and on.

One kind is applied to each image. A long invoice's pages each get their own share: the scanner's tilt is drawn once and moved by up to 0.3° on each page; a cup stands on one page drawn among them; a stamp goes on the page that holds its target (the margin of page 1, the supplier's address, or the total); a fold, a blur, a fade, a shadow and noise are drawn for each page.

## The nine kinds and their levels

The real settings, at 150 pixels an inch, fixed by looking at ladders of each kind on the same crops (the address block's 8-point grey text and the totals) and keeping the steps a reader of the test-set page would call light, medium and heavy. Every range is drawn from, for each image (and each page).

| Kind   | What it does                                                                                                                      | Light                                                                        | Medium                                             | Heavy                                                      |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------- |
| blur   | Gaussian blur, soft focus or camera shake                                                                                         | σ 0.70–0.90 px                                                               | σ 1.30–1.60 px                                     | σ 2.30–2.70 px                                             |
| tilt   | the page rotated on a scanner bed (grey 228) large enough to hold it                                                              | 1.0–2.0°                                                                     | 3.5–5.0°                                           | 8.0–10.0°                                                  |
| camera | a photograph: the page turned away by a pitch about its middle and a yaw, rolled, projected, and set on a drawn table             | pitch 8–12°, roll 0–1.5°, page fills 88–92% of the frame                     | pitch 20–24°, roll 1–2.5°, 84–88%                  | pitch 33–37°, roll 2–4°, 80–84%                            |
| fold   | a folded page that does not lie flat: panels between the folds turned and slid apart, a dark crease and a light edge at each fold | one fold across at 31–36%, panels turned 0–0.25°, slid 0–2 px, crease 10–16% | one across and one down, 0.1–0.45°, 1–3 px, 16–24% | in four, 0.25–0.8°, 2–5 px, 24–34%, and 8–14 short creases |
| stain  | coffee: a ring or a spill that darkens paper and ink alike, more in blue than in red                                              | one ring, radius 70–95 px, 25–40% dark                                       | two rings, 80–105 px, 40–55%                       | a spill, radius 150–210 px, 50–65%                         |
| stamp  | RECEIVED or PAID (ĐÃ NHẬN or ĐÃ THANH TOÁN) with a date, in red, blue or violet, turned up to 12°                                 | in the top margin, ink 70–85%                                                | over the supplier's address, 80–92%                | over the total, 88–100%                                    |
| fade   | toner or thermal paper running out: the ink keeps a share of its darkness, less in some columns                                   | 70–78% kept, streaks 0–8%                                                    | 45–55%, 8–16%                                      | 25–33%, 14–24%                                             |
| shadow | a hand or a phone over the page: a straight soft edge, a share of the page in it                                                  | 14–20% darker, edge 180–260 px, 30–50% of the page                           | 32–42%, 70–110 px, 35–55%                          | 52–62%, 15–30 px, 35–55%                                   |
| noise  | a cheap scanner or a fax: grey grain on every pixel and specks, dark and light                                                    | grain ±4–6, 200–400 specks per 2 Mpx of 1–2 px                               | ±18–24, 4,500–6,500 of 2–3 px                      | ±34–40, 20,000–26,000 of 3 px                              |

The mock-up's settings were illustrative and are not these: its σ of 4 px was on a thumbnail; at 150 pixels an inch, σ 3.2 already loses 8-point text and σ 2.5 leaves it doubtful, which is heavy. Its tilts, pitches, fade shares and the three stamp places are kept.

## What a damage adds is ours

- **The stamp** is set by Typst in Liberation Sans Bold (`stamp.typ`, the committed fonts, no system font): the word, in English on English papers and in Vietnamese on Vietnamese ones, and a date, in a double rounded frame. It names no company, no person and no tax number. Its ink is the frame's coverage, thinned by a drawn texture, laid over the page by multiplying.
- **The stamp's date is a trap.** It is drawn 2 to 30 days after the issue date, printed dd/mm/yyyy, and stands on the page as a date that is neither `issueDate` nor `dueDate`; a reader that takes it for either is wrong. The record keeps it.
- **The table behind a photograph** is drawn: one of three plain colours modulated by stretched, smoothed noise of the image's own seed. No photograph, texture, brush or image from anywhere else is used; every mark is computed from the seed.

## The map, and the boxes that follow it

Each page's map is a list of parts: a rectangle of the clean page and a 3 × 3 matrix that takes its points to the damaged image. Damage that moves nothing has one part with the identity, on an image of the page's size; tilt and camera have one part; a fold has one for each panel. The pixels are drawn through the inverse of each part's matrix; a box goes through the matrix of each part it touches, its corners give the smallest box around them, and the parts' boxes are joined. So a value across a fold keeps one box over both its pieces. The image is made large enough that every corner of every part lands inside it (tilt and fold widen the image; camera fits the page into the frame), and a box's fractions are fractions of the damaged image.

A test draws the ink of every value of four papers (invoice, receipt, long invoice, Vietnamese invoice) through the same pixel map as the page, under the heaviest tilt, camera angle and fold and the medium fold, and finds every dark pixel of a value inside a moved box; another moves boxes at the four corners of the page under the steepest pitch, roll, yaw, tilt and fold and finds them inside the image. That test found a fault: a heavy fold's panels could turn past its fixed margin by 2 px; the fold's image is now sized from where its panels land.

**What entry 11 has to know.**

- A box is the smallest upright box around the moved corners. Under tilt or a camera angle it is larger than the ink and overlaps its neighbours: a centred receipt line's box spans the whole roll (`markwide`, `docs/generator.md`), so a 3° tilt of an 80 mm roll adds about 25 px to its height and an 8° tilt about 66 px, which covers two or three lines above and below. Match a reading to the truth by text, or by the box's centre, never by overlap of boxes.
- A box's fractions are fractions of the damaged image, which is larger than the page under tilt and fold.
- A value marked `unreadable` keeps its moved box and no text; its text stays in the base document, which the record names.
- A value read at its second copy has the copy's box (next section).

## Readable or not

A value is unreadable when one character of it cannot be told. The rule looks only at pixels: the clean page, the render with the values hidden, and the damaged image brought back to the clean page through the map. It never looks at what a model reads.

- The value's ink is split into characters: rows of ink are split at empty rows, and within each band, ink components that overlap by half their width are one character, so a tone mark goes with its letter.
- For each character, in each of the three colour channels, two measures in a window two pixels round its ink: the **contrast** left, the median of the damaged paper around it less the median of its damaged ink; and the **likeness**, the correlation of the damaged window with the clean one, computed in whole numbers. A character is told when, in some channel, the contrast is at least 10 and the likeness at least 0.60, or 0.78 when the value's printed text carries a diacritic (the rule reads the value's truth text only to know whether it has marks, since tone marks are lost to blur before letters and digits are). The best channel is why black text under a red stamp still reads.
- A value read on a clean page always reads: a test holds that for seven papers, the pale grey line of HI-6 included.

**Set against the eye.** I looked at crops of damaged values, numbered and shuffled, with no truth beside them, wrote down what I read, and only then compared. Exact reading of every character is "read"; a character I could not tell, or misread, is "not". Three samples, all in `docs/damage/eye-check.json` with each crop's value (named by its damaged document and key, so its text comes back from the seed), kind, level, paper, language, the eye's verdict and the rule's, and what I read wherever I did not read it exactly:

| Sample  | Crops | What it was for                        | Both read | Both not | Rule not, eye read | Rule read, eye not |
| ------- | ----- | -------------------------------------- | --------- | -------- | ------------------ | ------------------ |
| pilot   | 104   | the bars were set on it                | 88        | 14       | 2                  | 0                  |
| measure | 179   | drawn after the bars were frozen       | 155       | 7        | 11                 | 6                  |
| check   | 169   | drawn after that, from other documents | 138       | 19       | 6                  | 6                  |

Over the 348 crops drawn after the bars were frozen, the rule and the eye differ on 29 (8.3%): on 17 the rule calls unreadable what the eye reads, and on 12 it calls readable what the eye cannot read. The samples were drawn thick with doubtful values (three crops of every kind and level, then values whose score lies near the bar), so the share of disagreement among all values is lower than this.

- **The rule is stricter than the eye under blur** (12 of the 17): letters stay readable to the eye at a likeness down to 0.39, while the bar is 0.60. So blur's shares below overstate what is lost, at medium most.
- **The rule is more lenient than the eye under heavy noise** (8 of the 12): specks beside a decimal point or on a stroke leave the likeness high, but the eye can no longer tell a point from a comma or a 6 from an 8.
- **Three of the 12 are HI-5's line**, printed at 3.6 points: the rule has no floor on size, and at 150 pixels an inch the eye cannot tell its tone marks even on a clean page; HI-5's record therefore says its line reads when it does not.
- **Small Vietnamese text under a steep camera angle** goes both ways: twice the rule called unreadable an address the eye read, and once the eye read a dot below as no mark where the rule said readable.
- A refit of the bars on the first two samples (0.46 and 0.84) did worse on the third (19 differences against 12), so the bars frozen before both measuring samples stay.

**When a value is printed twice.** The invoice's payment reference repeats its number, its Amount due repeats its total, and a card receipt's "Card" line repeats its total. When the first copy is unreadable and the second reads, the value is read and its place is the second copy; when both are unreadable, it is unreadable at the first. The generator now marks the second copies (`number-copy`, `total-copy`; the Amount due is a field of its own) only when the `copies` input is set, so that no clean page changes: the 170 pages of 150 documents (60 invoices, 60 receipts, 20 long invoices, the six hidden-line papers and 4 orders) came out byte for byte the same before and after. A box around the copy inside its line, tried first, moved the glyphs of every invoice by a few anti-aliased pixels.

**The hidden lines.** HI-1 to HI-6 go through the damage like any other paper, and each record says under `hidden` whether its line still reads, by the same rule.

## Shares unreadable, by kind and level

Measured on GitHub's runners over 100 documents (seeds 301 to 400, cycling through invoice, receipt, order, long invoice and the two Vietnamese layouts), every kind at every level, 6,405 values for each (`python -m fair_copy_batch.damage.measure`, workflow `damage`, run 52162582932):

| Kind   | Light | Medium | Heavy |
| ------ | ----- | ------ | ----- |
| blur   | 0     | 48.1%  | 93.7% |
| tilt   | 0     | 0      | 0     |
| camera | 0     | 0.08%  | 4.9%  |
| fold   | 0.05% | 0.91%  | 1.95% |
| stain  | 0     | 0      | 0     |
| stamp  | 0     | 0.19%  | 0.41% |
| fade   | 0     | 0      | 0.03% |
| shadow | 0     | 0      | 0.06% |
| noise  | 0.03% | 2.25%  | 23.3% |

A first run found 10 values unreadable under every kind, light fade included: the supplier's name on the band letterhead, white on colour, whose ink the rule looked for only where the page was darker than the render with the values hidden. The rule now measures ink and contrast by their size whatever their sign, and the table is the second run. Blur's medium and heavy shares are the rule's, which is stricter than the eye under blur (above).

- Light damage of every kind leaves nearly every value readable; a test holds that for three papers.
- A stain or a shadow never hides a value: both darken paper and ink alike, and the ink stays darkest in at least one channel. A test puts a dark spill on one digit of the total and finds the total read where it stands.
- Levels out of order: over the 100 documents, a page lost more values at medium than at heavy 13 times under fold and 7 times under stamp (the medium stamp falls on the address, the heavy one on the total; a heavy fold's lines fall elsewhere than the medium's), and once under noise; light lost more than medium once under fold and once under noise. Every other kind kept its order on every page.

## The same bytes on every machine

The plan asked for a pinned container because Augraphy is old. With two locked packages the question is whether both give the same bytes on every processor, since both choose their code by processor.

- **What the pages say.** OpenCV's `GaussianBlur` takes an `AlgorithmHint`; `ALGO_HINT_APPROX` "allow[s] alternative approximations ... Behaviour and result depends on a platform", `ALGO_HINT_ACCURATE` uses the "generic portable implementation", and the default is "defined during OpenCV build". `warpPerspective` offers only nearest and bilinear interpolation, `remap` takes maps "encoded as ... fixed-point maps", and `INTER_LINEAR_EXACT`, "bit exact bilinear interpolation", is offered by `resize` but not by `remap`; `setUseOptimized` switches the dispatched SIMD code. The documentation site refuses scripts behind a challenge, so these were read in the headers the pages are built from, at tag 4.14.0 (`imgproc.hpp`, `utility.hpp`). NumPy's NEP 19 keeps a `Generator`'s streams only within one version ("If one needs to get the exact bit-for-bit results ... one should use the exact version of numpy") and says the same version "built on different platforms" may change a stream; its compatibility page adds that "different CPUs implement floating point arithmetic differently"; `NPY_DISABLE_CPU_FEATURES` can switch dispatched code off.
- **What was done for it.** Every parameter is drawn by `integers` alone. Every matrix is built with basic arithmetic and rounded to twelve significant figures before use, and the inverse is the adjugate, not a library solve. Every pixel map is computed with NumPy's basic operations and handed to `remap` as fixed-point maps (32 steps a pixel), so the interpolation is whole-number. `GaussianBlur` is always called with `ALGO_HINT_ACCURATE`; smooth noise is enlarged with `INTER_LINEAR_EXACT`. Colour is mixed in whole numbers. The likeness is a correlation of whole numbers, so no summing order can change it. No `exp`, `sin` or `pow` touches an array. A record's hash is SHA-256 over the decoded pixels with their size, not over the PNG file, whose compression is not part of the image.
- **What was measured.** `docs/damage/hashes.json` holds the hashes of 45 images made on this machine (an Arm Neoverse-N1): a receipt under all 27 settings, an invoice under every kind at medium and a Vietnamese invoice under every kind at heavy. `python -m fair_copy_batch.damage.hashes` made them again in 30 jobs on GitHub's runners, of 8 processor types, all 45 of 45 each time: AMD EPYC 9V74, 9V45 and 7763, Intel Xeon Platinum 8573C and 8370C and Xeon 6975P-C (x86-64), and Arm Neoverse-N2 and V3. The OpenCV wheel on Arm carries the carotene HAL; with the accurate hint and fixed-point maps it gives the same pixels as x86.
- **What follows.** No container is needed: the two locked packages, Python 3.12.16 and the committed fonts give the same images on every machine measured. A test in `npm test` makes the 45 images again on every run of CI.

## The record

`<id>.record.json` beside each damaged document: the id; the base document's id, paper, seed and the pixel hash of each clean page; the kind, the level and the seed; for each page every parameter drawn, its map (size, and each part's rectangle and matrix) and the pixel hash of the damaged image; for each value whether it reads, its score and the copy it was read at; for a hidden-line paper whether its line reads; and the versions of Python, NumPy, OpenCV and the machine. From the record alone the same image is made again: the generator rebuilds the base from its seed, and `applied` takes the recorded parameters; a test does it, and finds that `draw` gives the recorded parameters from the recorded seed.

## The contact sheet

`npm run damage -- --paper invoice --seed 15 --sheet`, and the same for receipt 10 and Vietnamese invoice 9, write into `data/damaged/sheet/` one image of each document, clean and under all 27 settings as thumbnails 300 px high, and a crop at full size (720 × 420) round the total for every heavy level. It is not committed.

## Cost

On GitHub's `ubuntu-24.04` runner (4 CPUs), damaging one page takes 0.13 s (blur) to 0.57 s (heavy fold), 0.21 s on average over the 27 settings, judging every value included; building, rendering with the values hidden and filling one base document takes 0.12 to 0.21 s. A hundred images, one kind each, take about 40 s, under a runner-minute: about 0.007 runner-minutes a page, against the plan's estimate of under 0.1.

## Packages

| Package                  | Version   | Licence                                                                               | Size                                                        | Use                                                         |
| ------------------------ | --------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| `numpy`                  | 2.5.5     | BSD-3-Clause, with 0BSD, MIT, Zlib and CC0-1.0 parts; carries OpenBLAS (BSD-3-Clause) | wheel 15.3 MB on aarch64, 15.7 MB on x86-64; 54 MB unpacked | arrays, the seeded integers, the maps                       |
| `opencv-python-headless` | 4.14.0.94 | Apache-2.0                                                                            | wheel 38.1 MB on aarch64, 62.0 MB on x86-64; 92 MB unpacked | PNG, `remap`, `GaussianBlur`, `resize`, drawing, components |

Kane allowed exactly these two on 27 December 2026 ("Được, dùng NumPy và OpenCV"), in place of Augraphy; OpenCV needs only NumPy, so nothing else came in. The OpenCV wheel carries, by its own `LICENSE-3RD-PARTY.txt`: FFmpeg (libavcodec, libavformat, libavutil, libswresample, libswscale; LGPL 2.1 or later), libvpx, libaom, libdav1d and libavif (BSD-2-Clause or BSD-3-Clause), OpenSSL's libcrypto and libssl 1.1.1k (the OpenSSL and SSLeay licences), libpng (libpng licence), zlib, libjpeg-turbo (IJG and BSD-3-Clause), libwebp (BSD-3-Clause), OpenBLAS (BSD-3-Clause) with libgfortran (GPL 3 with the GCC runtime library exception), libdrm (MIT), Protobuf, Flatbuffers and QUIRC; the video libraries are never called here. Each wheel keeps its licence files in its `dist-info`.

## Limits, and the entry that owns each

- The rule is stricter than the eye under blur and more lenient under heavy noise (above); blur's shares overstate what is lost. A later rule needs a measure of specks that touch a stroke, and of blur against stroke width, set against a fresh sample (entry 11 scores with this truth, and reports blur and noise by level).
- The rule has no floor on size: HI-5's 3.6-point line is called readable (entry 17's hidden-text check looks for tiny text).
- The kinds are drawn, not photographed: a stain is translucent and flat; a fold's panels shift like cut paper and a heavy fold's creases are straight segments; the camera has no lens blur, no uneven light and no curl; the shadow has a straight edge; noise is uniform. The print-and-capture slice (entry 23) is the real optics.
- A vertical fold through a till receipt is unlikely on a real roll, which is folded across or crumpled.
- The light stamp's margin on an A4 page is smaller than the stamp, so it covers part of the letterhead; on a till roll it covers the shop's name.
- Levels can come out of order on a page where a heavier damage lands elsewhere (above).
- Only one kind is applied to an image; real papers carry several at once (entry 10 may combine them).
