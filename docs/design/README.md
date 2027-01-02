# Design

Plan entry 3: the design brief, the tokens, five static mock-ups on six invented documents, and their screenshots. Kane looks at the screenshots and approves or redirects before entries 18 to 20 build any screen. He approved the look on 26 December 2026, in his words “Duyệt, gộp khi review đạt” (approved; merge once the review passes).

| File                                                               | What it holds                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [../design.md](../design.md)                                       | The brief: the visitor, the clerk's desk and where it stops, type, colour, spacing and motion, the eye's path, how reasons are worded, the four states, directions.                                                                                                                        |
| [contrast.md](contrast.md)                                         | Every text and interactive colour pair the mock-ups use, measured in both schemes.                                                                                                                                                                                                         |
| [`site/src/styles/tokens.css`](../../site/src/styles/tokens.css)   | The tokens the site imports as they are: colour for light and carbon-paper dark, type scale, spacing, radius, stroke, shadow, motion, breakpoints and the font faces.                                                                                                                      |
| [`site/src/styles/fonts/`](../../site/src/styles/fonts)            | Source Serif 4 and JetBrains Mono as WOFF2, each folder with its SIL Open Font Licence as `LICENSE`.                                                                                                                                                                                       |
| [mockups/](mockups)                                                | `queue.html`, `review.html`, `cases.html`, `scorecard.html`, `test-set.html`: plain HTML and CSS whose colours, font sizes, padding, margins, gaps and radii come from tokens, as `check_mockups.py` checks; widths, heights, letter-spacing, border widths and grid tracks are still raw. |
| [mockups/document-tokens.css](mockups/document-tokens.css)         | The colours and sizes of the drawn paper only (inks, letterheads, seal, stain, desk). The site never imports it: its documents are images.                                                                                                                                                 |
| [`tools/check_mockups.py`](../../tools/check_mockups.py)           | Adds up every drawn invoice and table, checks the queue against the papers, and refuses a raw colour, a raw size, a real-looking e-mail domain or phone number. In `npm test`.                                                                                                             |
| [`tools/design_screenshots.py`](../../tools/design_screenshots.py) | Takes the screenshots with a Chromium you name, then lists each in `tools/allowed_media.json`.                                                                                                                                                                                             |

## The documents

Every document is invented and drawn in HTML and CSS for these mock-ups: no image from CORD, FCC, FATURA or the web. Every line is quantity times price, lines add up to the subtotal, and tax and total agree, except the one disagreement a flag names (Harrow & Pike's subtotal). Suppliers, purchase orders, totals and bank accounts agree across all five pages.

| Document                                                    | Where it appears           | What it shows                                                                                  |
| ----------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------- |
| Harrow & Pike Printworks, invoice HP-24117, 2 pages, USD    | queue desk, review, case 2 | a table over two pages, a coffee ring on the due date, a fold, a new bank account, a signature |
| Công ty TNHH Bao Bì Sen Mây, VAT invoice 00000318, VND      | queue desk                 | a Vietnamese e-invoice with its digital-signature box and a buyer's received stamp             |
| Cửa hàng tiện lợi Mây Chiều, till receipt HD-2612-0047, VND | queue desk, case 4         | a faded thermal receipt: `1.234.567 ₫`, weighed items with decimal commas                      |
| Kestrelmoor Freight, invoice KF-90233, USD                  | case 1                     | a phone photograph: tilt, pitch, fold and glare over the account number                        |
| Công ty TNHH In Ấn Mực Tím, VAT invoice 0000412, VND        | case 3, twice              | a photographed copy of an invoice already recorded and paid                                    |
| Brindlewick Stationers, invoice INV-5521, USD               | test set, 28 times         | the development-split invoice, clean and at three levels of nine kinds of damage               |

Names, tax numbers, accounts and addresses are invented. E-mail addresses use the reserved `.example` domain, and US phone numbers the fictional 555-01xx range; the Vietnamese documents print no phone number. Tax numbers start with `00`, which we believe no tax office issues; they were not checked against a register.

## Screenshots

Phone screenshots are 390 CSS pixels wide at twice the pixel density; desktop ones 1,280 pixels at one, and the review also at 1,024, a tablet held sideways. Every page is also measured at 320 and 768 (`docs/design.md`, "Widths every page is looked at"). Each shows the whole page. `uv run python tools/design_screenshots.py --browser <chromium>` takes them again and lists them; without `--browser` it only lists them.

**Made before plan entry 9.** The queue screenshots (1 and 2) still show the visitor sentence of 270 documents, the scorecard screenshots (9 and 10) that sentence and an FCC block, and the test-set screenshots (11 and 12) an FCC row. Entry 9 dropped the FCC slice on 28 December 2026; the plan's sentence now counts 230 documents (`docs/data/licences.md`).

**What "generated" means here.** `tools/allowed_media.json` lists each screenshot by path and SHA-256 with the source `generated` and the licence MIT: it is a picture of this repository's own HTML and CSS, drawn by a headless browser, of invented documents only. Nothing in it comes from CORD, FCC, FATURA or the web.

### 1. Queue, phone

![Queue at 390 pixels, light](screenshots/01-queue-390-light.png)

Look at the desk of three papers above the fold, the four status shapes in the tally, and each row's thumbnail, total and stamp.

### 2. Queue, desktop

![Queue at 1,280 pixels, light](screenshots/02-queue-1280-light.png)

Look at the ledger table with its double margin rule, totals whose units digits line up across USD, VND and IDR, and CORD rows held until sign-off.

### 3. Review, phone

![Review at 390 pixels, light](screenshots/03-review-390-light.png)

Look at one field in doubt per card, each with its own crop of the page, its reason and three full-width actions.

### 4. Review, tablet

![Review at 1,024 pixels, light](screenshots/04-review-1024-light.png)

Look at both pages scaled to the width of their viewer, with every box and its number in view beside the cards.

### 5. Review, desktop

![Review at 1,280 pixels, light](screenshots/05-review-1280-light.png)

Look at the numbered boxes on both pages matching the numbered cards, the adding-machine tape under the subtotal, and "bank account differs from supplier record: hold".

### 6. Review, desktop, dark

![Review at 1,280 pixels, dark](screenshots/06-review-1280-dark.png)

Look at carbon paper: the same roles on blue-black, the stamp turned a lighter red, and the pages staying paper.

### 7. Hard cases, phone

![Hard cases at 390 pixels, light](screenshots/07-cases-390-light.png)

Look at the four cases stacked as document then card, and the states every screen needs at the end.

### 8. Hard cases, desktop

![Hard cases at 1,280 pixels, light](screenshots/08-cases-1280-light.png)

Look at the unreadable account under glare, the corrected purchase order with its history, the duplicate beside its paid record, and `1.234.567 ₫` read as 1,234,567 VND.

### 9. Scorecard, phone

![Scorecard at 390 pixels, light](screenshots/09-scorecard-390-light.png)

Look at the visitor sentence first, the spike's measured figures reflowed into two lines a row, and an Illustrative tag on every block.

### 10. Scorecard, desktop

![Scorecard at 1,280 pixels, light](screenshots/10-scorecard-1280-light.png)

Look at the spike's real figures marked Measured, six source blocks on one 0 to 100% scale, the two curves watermarked Illustrative, and A, B and the merge told apart by shape.

### 11. Test set, phone

![Test set at 390 pixels, light](screenshots/11-test-set-390-light.png)

Look at the clean invoice and its truth before the damage, then three levels a row.

### 12. Test set, desktop

![Test set at 1,280 pixels, light](screenshots/12-test-set-1280-light.png)

Look at nine kinds of damage at three levels beside the truth, and the sources, licences and credits at the end.

## Opening the mock-ups

The mock-ups load `../../../site/src/styles/tokens.css`, which loads the fonts from `site/src/styles/fonts/`. Chromium loads them straight from the file system, as the screenshots show, which were taken with its headless shell; other browsers were not tried and may refuse fonts from another folder. To be sure in any browser, serve the repository root with `python3 -m http.server --bind 127.0.0.1` and open `docs/design/mockups/queue.html` through it.
