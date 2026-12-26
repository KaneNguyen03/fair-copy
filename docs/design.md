# Design brief

Plan entry 3 (`docs/plan.md`, sections 1, 2 and 6). The tokens are [`site/src/styles/tokens.css`](../site/src/styles/tokens.css); the mock-ups, screenshots and contrast table are indexed in [design/README.md](design/README.md). Entries 18 to 20 build the screens from them.

## Who visits, and the first ten seconds

Mostly people who hire AI engineers, on a laptop between meetings or on a phone from a link. In ten seconds they must see three things: **papers come in messy, the machine reads them, and a person sees only what is in doubt, with the reason.** So the home page opens on a desk of real-looking papers with status stamps, the headline counts what needs a person ("Twenty-four papers came in. Nine need a person."), and the first button opens the invoice on hold. The scorecard is one click away and opens on the sentence every figure stands on.

## The one idea: a clerk's desk, and where it stops

An accounts clerk works on ledger paper with a pen, a rubber stamp and a stack of invoices. We take four things from that desk and nothing else:

- **Paper and ink.** Ledger off-white `#F7F4EC` and blue-black ink `#1F2A44`, as the plan set them. Lists sit on ruled lines with a double margin rule on the left, like a ledger page.
- **The stamp.** Stamp red `#B3261E` marks doubt and nothing else: stamps, flag counts, the box around a field in doubt, the Hold button. It is always a border or a word, never a fill, so a red area never appears. Buttons are ink.
- **The tick.** A pen tick in green marks a match; it is a mark beside a word, never a colour field.
- **Figures that line up.** Every amount is in a monospaced face with tabular figures, right-aligned. An amount without minor units (VND) is padded with figure spaces so its units digit sits under the units digit of a dollar amount.

Where it stops: no wood texture, no handwriting font, no skeuomorphic leather. The only paper on screen is the documents themselves, drawn as invoices and receipts really look (letterheads, two-page tables, an e-invoice's digital-signature box, a signature scribble, folds, a coffee ring, glare, a received stamp). They are the imagery; there is no stock art.

**Dark is carbon paper**: a deep blue-black sheet, pale blue-grey ink, the stamp turned a lighter red (`#FF8F84`, because `#B3261E` reaches only 2.61:1 on carbon) and the tick a lighter green. Documents stay paper-coloured, dimmed to 90%, because they are pictures of paper.

## Type, colour, spacing and motion

- **Type**: two families under the SIL Open Font Licence, committed with their licences in `site/src/styles/fonts/` and served from our own origin. **Source Serif 4** (Adobe; Regular, Semibold, Italic) for all reading text: a serif reads as a printed form and a ledger, and it draws Vietnamese stacked marks and `₫` cleanly. **JetBrains Mono** (Regular, Bold) for amounts, numbers, labels and stamps: clear zero, distinct `1`, `l` and `I` (which matters when the product explains that `04l8` was read for `0418`), and a `₫`. Sizes run from 0.6875 to 2.625 rem; reading text is 1 rem at 1.55 line height. The drawn documents also use the system's Arial-metric sans, as office printers do; the product never does.
- **Colour**: paper, raised paper (cards), sunken paper (the page viewer), ink, muted ink, line, ruling, stamp and tick, each defined for both schemes; `data-scheme` on the root overrides `prefers-color-scheme`. Boxes drawn over a document image use fixed on-sheet colours, since the image is light in both schemes. Every text pair is at least 5.39:1 and every border or mark at least 3.36:1; the table is [design/contrast.md](design/contrast.md).
- **Spacing and radius**: a 4-pixel base in rem steps. Paper has square corners; stamps 3 px, controls 4 px, cards 6 px, so what is pressable looks softer than what is printed. Buttons are 44 px tall and filter chips 36 px, above the 24 px that WCAG 2.2 asks for.
- **Breakpoints**: phone first, then 48 rem (two columns of cards, the ledger table) and 64 rem (document beside its fields); the page stops growing at 80 rem. Media queries cannot read custom properties, so the tokens record the values and the stylesheets repeat them.
- **Motion** confirms and never decorates: 120 ms for hover, 200 ms for moving between fields, 280 ms for a stamp landing with a slight overshoot. All of it stops under `prefers-reduced-motion`.

## From a flag to the page and back

Each field in doubt has a number. The same number sits on its box on the document and on its card, in the same dashed red outline; the current field is solid and its number turns ink.

- **Mouse**: pointing at a card outlines its box; pointing at a box raises its card. "Show on page" scrolls the viewer to the box and back.
- **Keyboard**: `J` and `K` move between fields in doubt and the viewer follows; `A` accepts, `C` corrects, `H` holds, `O` jumps to the box and back. Focus is a 2 px ink ring.
- **Thumb**: one field per card, each card with its own crop of the page, so nobody has to pinch the whole sheet. Actions are full-width buttons; "Show on page" opens the page at that box, and Back returns to the same card.

## How a reason is worded

A reason names what was read, what it disagrees with, and what the clerk can do, in the clerk's words and with the figures as printed: "Line items add up to 4,180.00. The subtotal reads 4,130.00." No rule names, no probabilities in the sentence. Where a figure follows from the paper, it is offered, never applied: "The terms on the same page say Net 30 from 12 Dec 2026, which gives 11 Jan 2027" sits beside a button "Use 11 Jan 2027". A hold says why it is a hold and what makes it safe: "Confirm the change with the supplier on a number you already hold, not one printed on this invoice."

## Four states without colour

| State         | Shape                                                    | Word          |
| ------------- | -------------------------------------------------------- | ------------- |
| Auto-accepted | a tick and a plain word, no frame                        | Auto-accepted |
| Needs review  | a single-ruled stamp, tilted 2°                          | NEEDS REVIEW  |
| On hold       | a double-ruled, heavier stamp, tilted 3°                 | ON HOLD       |
| Released      | an ink pill with a tick, upright, after a person decided | RELEASED      |

Each is told apart by its outline and its word in greyscale; the colour only repeats it.

## States every screen needs

Loading (a skeleton sheet and a sentence), nothing matches (names the filters and offers the way back), did not load (says what still works), the visitor's own choices (kept in this browser only, with a way to clear them), and an image held until sign-off (a hatched sheet that keeps the row and its fields). They are drawn at the end of `cases.html`.

## Widths every page is looked at

Every page is looked at 320, 390, 768, 1,024 and 1,280 CSS pixels before it changes, and in dark at 390 and 1,280. No page may scroll sideways at 320, the width of WCAG 2.2's reflow criterion, and no document may be cut by its frame. Every drawn document sits in a frame that is a size container: its zoom is the frame's width over the paper's width (`tan(atan2(100cqi, width))`, capped), so the sheet, its boxes and their labels shrink together. The screenshots cover 390 and 1,280, the review also 1,024 and dark; the other widths are measured and logged in `docs/qa/`.

## Directions considered

- **Back-office dashboard**: cards of KPIs, a blue accent, charts first. Rejected: it looks like every admin template and hides the paper, which is the product.
- **Scanner terminal**: dark, monospaced, green on black. Rejected: it reads as a developer tool, not as something a clerk would trust.
- **The clerk's desk (chosen)**: paper, ink, stamp and tick, with the documents as the pictures. One familiar object explains the product, doubt has one colour, and dark mode has a reason to exist.

Also rejected: red fills and red buttons (red would stop meaning doubt), scores as the headline (a clerk acts on reasons, not on 0.73), a third typeface, fonts from a font host (it would see every visitor), and any image from CORD, FCC, FATURA or the web.

## What "generated" means for a screenshot

`tools/allowed_media.json` lists each screenshot with the source `generated` and the licence MIT: it is a picture of this repository's own HTML and CSS, drawn by a headless browser from invented documents. Nothing in it comes from CORD, FCC, FATURA or the web, so it is ours under the repository's licence.
