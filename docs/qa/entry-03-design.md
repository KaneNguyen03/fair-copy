# Entry 3: design brief and mock-ups

Plan entry 3 (`docs/plan.md`, section 7). The brief is [`docs/design.md`](../design.md); the mock-ups, screenshots and contrast table are indexed in [`docs/design/README.md`](../design/README.md). Run on 26 December 2026 (UTC) on the shared ARM build machine, with Node 26.13.1, npm 11.20.0, uv 0.13.13 and CPython 3.12.16, each command under `nice -n 10`. No package, browser or model was installed or downloaded; the only files fetched are the two font families below, from GitHub.

## What was built

| Part                                                                                                                  | Where                                                                                 |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| The brief, two pages                                                                                                  | `docs/design.md`                                                                      |
| The tokens the site will import as they are: colour for light and dark, type, spacing, radius, stroke, shadow, motion | `site/src/styles/tokens.css`                                                          |
| Two OFL font families with their licences                                                                             | `site/src/styles/fonts/source-serif-4/`, `site/src/styles/fonts/jetbrains-mono/`      |
| Five mock-ups on shared stylesheets, and the colours of the drawn paper in a token file of their own                  | `docs/design/mockups/`                                                                |
| Twelve screenshots, listed in the privacy gate's file by a script                                                     | `docs/design/screenshots/`, `tools/allowed_media.json`, `tools/design_screenshots.py` |
| The arithmetic, token and content check of the mock-ups, in `npm test`                                                | `tools/check_mockups.py`, `tools/test_check_mockups.py`                               |
| The contrast measure of every pair the mock-ups use, in `npm test`                                                    | `tools/contrast.py`, `tools/test_contrast.py`, `docs/design/contrast.md`              |
| The screenshot list's tests                                                                                           | `tools/test_design_screenshots.py`                                                    |

The HTML of the mock-ups was assembled by a throwaway script outside the repository, so that the same invented invoice reads the same on every page, and then formatted by Prettier. The committed HTML is the source; a later change edits it directly.

## Fonts and their source

Fetched once from GitHub over HTTPS, at pinned commits, as WOFF2:

| Family                                 | Source                                                                          | File                          | SHA-256                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------ |
| Source Serif 4, release 4.005, OFL 1.1 | `adobe-fonts/source-serif`, branch `release`, commit `80d3f88`, `WOFF2/OTF/`    | `SourceSerif4-Regular.woff2`  | `42aa010dbb82d90764a28f6cc7d809a9395999b7390eb3b212028c6975e97402` |
|                                        |                                                                                 | `SourceSerif4-Semibold.woff2` | `7eff2d2fde32c42992e723eb24dcc6dc5b640ef0da97ce373cd38e0604202e30` |
|                                        |                                                                                 | `SourceSerif4-It.woff2`       | `e65464583be3cb56b9fee2bff0f2f7d11706aba31435144f87f393e62ed316c8` |
| JetBrains Mono 2.304, OFL 1.1          | `JetBrains/JetBrainsMono`, branch `master`, commit `1937130`, `fonts/webfonts/` | `JetBrainsMono-Regular.woff2` | `f1a7a03672cdd494ce0d5543fac6e4360fe22403c6de297fdc2e55a815f7baff` |
|                                        |                                                                                 | `JetBrainsMono-Bold.woff2`    | `08863c7964612257a90bd821e3127dc5ccb0b5046f881673a1ade5809eb21d0f` |

Each folder holds the family's licence text as `LICENSE` (the gate refuses a `.txt` file as possible OCR text). Both draw Vietnamese and `₫`: the screenshots of the receipt, the VAT invoices and the hard cases show the stacked marks and the đồng sign in both faces, with no fallback face.

## Commands and results

| Command                                | Result                                                                                                                                  |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `df -h /`                              | 8.5 GB free at the start, 12 GB at the end                                                                                              |
| `npm ci`, `uv sync --locked`           | installed from the locks, nothing new                                                                                                   |
| `npm run lint`                         | exit 0: ESLint twice, Prettier, Ruff, `no_comments.py` and `privacy_gate.py` all pass, with the eleven screenshots listed               |
| `npm run typecheck`                    | exit 0: `tsc -b`, and `ruff check --select ANN` on the new tools                                                                        |
| `npm test`                             | exit 0: Vitest 107 passed; pytest 276 passed                                                                                            |
| `uv run python tools/check_mockups.py` | `36 drawn documents, 275 lines, 24 queue totals checked`, no problem                                                                    |
| `uv run python tools/contrast.py`      | exit 0; every text pair at least 5.39:1, every border, mark and focus pair at least 3.36:1, in both schemes (`docs/design/contrast.md`) |

## The checks, and each failing once on a planted fault

`tools/check_mockups.py` parses every mock-up and stylesheet. For every element with `data-doc` it checks that each line is quantity times price within one minor unit (VND has none, USD two), that the lines add up to the subtotal (or to the total on a receipt), that subtotal, tax and service add up to the total, that a printed tax rate gives the tax, and that cash given less the total is the change; it parses each document in its own locale, so `1.234.567` is over a million and `1,35` is one and a third. The disagreements it finds must equal the flags the document names: the only one is Harrow & Pike's subtotal (lines 4,180.00, subtotal 4,130.00). It checks every queue total against the drawn paper of the same number, every status, source and language count against the rows, every adding-machine tape, and that the visitor sentence's parts add up to 270. It refuses a raw colour (hex, colour function or named colour), a font size or font shorthand without a token, and padding, margin, gap or radius without a token, outside `document-tokens.css`; an e-mail domain other than the reserved example domains; a US phone number outside 555-01xx; and any digit string shaped like a Vietnamese phone number.

Each fault below was planted in a copy of the mock-ups, and the check reported it (`uv run pytest tools/test_check_mockups.py tools/test_contrast.py tools/test_design_screenshots.py -v`, all passed):

- a line that is not quantity times price; a flag the sums no longer need; a queue total that differs from its paper; a status count that differs from the rows; a Vietnamese quantity read the English way;
- a raw colour; a named colour; a pixel font size; a raw gap; a raw radius;
- an e-mail domain that could be real; a phone number that could ring; the same number wrapped across two lines by Prettier; a visitor sentence that does not add up to 270;
- muted text too pale for 4.5:1; a dark scheme whose two copies drift apart;
- a screenshot whose bytes change after it was listed: the privacy gate refuses it until the script lists it again.

## Searches

No raw colour or pixel font size in the mock-ups outside the token files:

```
$ grep -rnP '(?<![&\w])#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\(' docs/design/mockups --include=*.css --include=*.html | grep -v document-tokens.css | wc -l
0
$ grep -rnE 'font-size:\s*[0-9.]+(px|rem|em|pt|%)' docs/design/mockups site/src/styles | wc -l
0
```

The `(?<![&\w])` keeps out `&#8199;`, the figure space that lines VND amounts up. Every e-mail address, phone number and tax number the mock-ups print:

```
$ grep -rhoE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]+' docs/design/mockups | sort | uniq -c
      1 ar@kestrelmoor.example
      3 billing@harrow-pike.example
      2 hoadon@muctim.example
      1 ketoan@senmay.example
     28 orders@brindlewick.example
$ cat docs/design/mockups/*.html | tr -s " \n" " " | grep -oE "\([0-9]{3}\) [0-9]{3}-[0-9]{4}" | sort -u
(503) 555-0142
(562) 555-0177
(802) 555-0119
```

Tax numbers: `0010562470` (the buyer), `0012457834`, `0012893100`, `0013772042`, all invented with the prefix `00`. No person is named anywhere: signatures are scribbles, and the clerk is "you".

## Screenshots, each looked at, and what changed after the first version

Names as they were in the first round; review round 2 renumbered them from `04` on when it added the review at 1,024 px.

Taken with `uv run python tools/design_screenshots.py --browser <path>`: Playwright's `chromium_headless_shell-1255` for linux-arm64, already in the home directory's Playwright cache from another project, run read-only by its exact path, headless over `--remote-debugging-pipe`, one page at a time, with a fresh profile in a temporary directory that is deleted afterwards. It needs `--no-sandbox` on this host, which has no usable sandbox for unprivileged users; it only ever opens this repository's own local HTML. Each screenshot was read as an image after every change.

| Screenshot                | What changed after the first version                                                                                                                                                   |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-queue-390-light`      | Thumbnails were invisible (inline spans cannot take a width) and the desk's caption sat over the Queue heading; the thumbnails became blocks and the caption moved into the flow.      |
| `02-queue-1280-light`     | The hold stamp's pause bars read as "II ON HOLD", so the double rule alone now marks a hold; "none" in the flags column became a dash.                                                 |
| `03-review-390-light`     | The field cards ran 22 px past the screen; the grid tracks are now bounded and the list of clean fields wraps.                                                                         |
| `04-review-1280-light`    | Box numbers covered the row above, so they sit beside their boxes; the H&P monogram stacked; reconciliation moved under the document to balance the columns; page 1's tab count fixed. |
| `05-review-1280-dark`     | The fold read as a white bar through a table row; it is now a thin crease with a soft shadow below, on every page.                                                                     |
| `06-cases-390-light`      | The receipt's box number was cut by the torn edge; it moved to the left of its box.                                                                                                    |
| `07-cases-1280-light`     | The "unreadable" account number could be read; it is now washed out under the glare, with the fold over it.                                                                            |
| `08-scorecard-390-light`  | The spike table ran 80 px past the screen; each row now folds into two lines.                                                                                                          |
| `09-scorecard-1280-light` | Chart labels collided with the curves and moved into a legend; source blocks moved to the spike's 0 to 100% scale, as a 48% lower bound fell off a 50 to 100% scale.                   |
| `10-test-set-390-light`   | The truth was cut off on the right; it wraps, and its line keys are shorter.                                                                                                           |
| `11-test-set-1280-light`  | Medium and heavy noise were solid static and were thinned; the invoice gained four lines so it reads as a real order; the "over the total" stamp moved onto the total.                 |

Size added: fonts 495,338 bytes, mock-ups 443,337 bytes, screenshots 10,985,069 bytes (phone shots at twice the density, full page).

## Review round 1: Kane's approval and two faults in case 4

Kane approved the look on 26 December 2026, in his words "Duyệt, gộp khi review đạt" (approved; merge once the review passes); `docs/design/README.md` records it. The coordinator then named two faults in the Vietnamese receipt of `cases.html`, case 4, both seen in the screenshots before fixing:

1. **The total was accepted, yet boxed as a field in doubt.** The card said Auto-accepted in green; the box on the receipt was the solid red box of the current field in doubt, with an ink label. It is now the thin green box of a field read without doubt, with a green label, as the card and the queue row say.
2. **The label "2" covered the unit price** of the first line, so "1,35 x 245.000" could not be read. The quantity box keeps its thin green outline and loses its label: no card on the page carries a number 2 for it, and boxes read without doubt carry no number elsewhere either.

Every box, card and stamp of one field was then compared on every page. One more contradiction: case 3's card is field 1, but no box on its document carried a 1. The invoice number of the photographed copy is now boxed as the current field in doubt, labelled 1.

A throwaway geometry probe, run in the same headless Chromium on `review.html` and `cases.html` at 390 and 1,280 px, measured every box's outline and label against every printed word of the drawn documents (with photo tilt and pitch switched off while measuring). Before the fix it found, besides the label over the unit price: the labels of the freight invoice's account number and of the duplicate's number covering the line above, and box outlines touching "Account no.:", "Số:" and the receipt lines next to their boxes. The fix is in `paper.css` and `document-tokens.css`: a label is sized to its document's text (`--doc-size-label`, 0.85 em, line height 1.1) instead of a fixed interface size; outlines sit 1 px off the text instead of 2; the current field's outline is 2 px instead of 3; a box keeps 4 px from the word before it; the receipt keeps 2 px between an item's name and its figures and 4 px around the total. After the fix the probe finds nothing on either page at either width: 11 boxes on the review, 6 on the hard cases.

Renewed by their scripts: `check_mockups.py` (36 drawn documents, 275 lines, 24 queue totals, no problem); `contrast.py` (the 25 pairs unchanged, so `docs/design/contrast.md` stands); all eleven screenshots and `tools/allowed_media.json` by `design_screenshots.py`. The scorecard and test-set screenshots came out byte for byte the same; the seven others changed and were each looked at again, with close-ups of the receipt at both widths and of the duplicate's number.

## Review round 2: the independent review of `b5269bd`

The review ([#4, review 6512149231](https://github.com/KaneNguyen03/fair-copy/pull/4#pullrequestreview-6512149231)) passed with conditions: three Should-fix and ten Notes. Each render fault was reproduced first with a script in the same headless Chromium that loads each page at a width, then measures the page's own width and every drawn paper against the frame that holds it.

| Page        | 320 px                                                             | 390 px                           | 768 px | 1,024 px                                                         | 1,280 px                           |
| ----------- | ------------------------------------------------------------------ | -------------------------------- | ------ | ---------------------------------------------------------------- | ---------------------------------- |
| `queue`     | fits                                                               | fits                             | fits   | fits                                                             | fits                               |
| `review`    | was: sheet 337 in a 288 viewer; now fits                           | fits                             | fits   | was: sheet 645 in a 424 viewer, every box in doubt cut; now fits | fits                               |
| `cases`     | was: page 324 wide, three figures cut (photo 320 in 288); now fits | fits                             | fits   | was: freight photo 608 in 440, duplicate photo cut; now fits     | was: duplicate photo cut; now fits |
| `scorecard` | fits                                                               | fits                             | fits   | fits                                                             | fits                               |
| `test-set`  | was: page 374 wide; now 320; damage thumbnails cut (entry 20)      | damage thumbnails cut (entry 20) | fits   | damage thumbnails cut (entry 20)                                 | damage thumbnails cut (entry 20)   |

"Fits" means the page is exactly the window's width and no paper sticks out of its frame by more than a pixel. The review was also measured in dark at 390, 1,024 and 1,280 px: it fits. The box-and-label probe of round 1 was run again on the review and the hard cases at all five widths: no box and no label touches a printed word.

| Finding                                              | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1, the review hides the invoice at 1,024 and 320 px | Fixed. Each document frame (`.fit`: the review's viewer, each case figure, each half of the duplicate pair, the test set's clean invoice) is a size container, and its document's zoom is the frame's width over the paper's width, capped: `tan(atan2(100cqi, width))`, in `paper.css`. The fixed zoom steps per breakpoint are gone. `design_screenshots.py` takes the review at 1,024 px as `04-review-1024-light.png`; the list is renumbered from there. |
| S2, two pages scroll sideways at 320 px              | Fixed. The same frames; the duplicate pair stretches to its frame and splits 4 : 3 from 48 rem; the case and test-set grids have a single bounded column on phones; the figures in case 4's locale table may wrap.                                                                                                                                                                                                                                            |
| S3, two scorecard sentences                          | Fixed in the review's words: the band says the figures are "drawn to show the layout: some come from the plan's planning table, the rest are invented"; the last limit says only the spike's figures are recomputed in CI today, and every figure will be from entry 11. The band became one paragraph, so its tag leads the sentence.                                                                                                                        |
| N1, two ids ending in a space                        | Fixed: `src-fcc` and `src-own`.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| N3, the README's "tokens" sentence                   | Fixed: it names what `check_mockups.py` checks (colour, font size, padding, margin, gap, radius) and what is still raw. The raw sizes are written into plan entry 18.                                                                                                                                                                                                                                                                                         |
| N5, the duplicate rule and the 50.00                 | Fixed: the duplicate check reads "No other invoice from this supplier numbered HP-24117, and none from this supplier for 4,130.00 dated within 7 days", the plan's rule. A new reconciliation row, Prices, says line 7 is priced 0.42 here and 0.37 on the order: 50.00 more, which the order's total and the printed subtotal both leave out; it points to field 2.                                                                                          |
| N8, "Mẫu số" with "Ký hiệu", and seal with signature | Fixed: "Mẫu số: 1" with "Ký hiệu: C26TSM" and "C26TMT". The red seal is removed from both e-invoices, which keep their digital-signature box; the seal's styles and the seal ring on VAT thumbnails went with it.                                                                                                                                                                                                                                             |
| N9, the README's `1.234.567 ₫`                       | Fixed by the receipt rather than the README: the till now prints `1.234.567 ₫`, as the plan's hard case names it and as the card already said under "Printed".                                                                                                                                                                                                                                                                                                |
| N2, N4, N6                                           | Written into plan entries 18 and 20, each dated.                                                                                                                                                                                                                                                                                                                                                                                                              |
| N7, N10                                              | Not ours, as the coordinator decided: the names and the size stay.                                                                                                                                                                                                                                                                                                                                                                                            |

One more fault found while fixing: `check_mockups.py` read `tan(`, the trigonometric function, as the colour `tan`. It now skips function names; the committed mock-ups exercise it, and the planted `navy` still fails.

Renewed by their scripts: `check_mockups.py` (36 drawn documents, 275 lines, 24 queue totals, no problem); `contrast.py` (the 25 pairs unchanged); the twelve screenshots and `tools/allowed_media.json`. `12-test-set-1280-light.png` came out byte for byte the same as its predecessor; the other eleven were each looked at, with close-ups of the review's viewer at 320 px, the duplicate pair at 390 px and the scorecard's band at 1,280 px.

## Departures from the brief and the plan

- **Twelve screenshots, not the plan's eight.** The brief asks for each mock-up at 390 and 1,280 px plus the review in dark; the hard cases got a fifth mock-up "beside" the review, so 5 × 2 + 1; review round 2 added the review at 1,024 px.
- **The brief is `docs/design.md`**, as this entry's brief names it; the plan says `docs/design/`, which holds everything else.
- **The tokens live at `site/src/styles/tokens.css`**, the path proposed for entry 18 to import as it is. Media queries cannot read custom properties, so the breakpoints are recorded as tokens and repeated in the stylesheets.
- **A second token file for drawn paper** (`docs/design/mockups/document-tokens.css`): the letterhead inks, seal, stain and desk colours are mock-up only; the site's documents are images.
- **A third, system typeface on the drawn documents only.** The invoices use the system's Arial-metric sans, as office printers do; the interface uses only the two OFL families.
- **FATURA and CORD rows in the queue** have drawn stand-in thumbnails (a CORD image is held until sign-off), and their totals, like every status and flag in the queue, are marked illustrative.
- **The browser runs with `--no-sandbox`** and a profile from Python's `tempfile` rather than `mktemp -d`; it is still a fresh directory, removed afterwards.

## Not verified

- Other browsers: only this Chromium build rendered the mock-ups. Windows and macOS font rendering was not seen.
- That no invented company, tax number or bank account matches a real one: no company or tax register was reachable from this run. Tax numbers start with `00`, which we believe is not issued; banks are fictional names.
- Keyboard and screen-reader behaviour: the mock-ups are static; an axe run belongs to entry 18.
- The `prefers-reduced-motion` tokens: the mock-ups have no motion to stop.
