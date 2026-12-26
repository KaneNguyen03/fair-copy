# Contrast of the design tokens

Measured with the WCAG 2.2 relative-luminance formula on the hex values in [`site/src/styles/tokens.css`](../../site/src/styles/tokens.css), and for document paper in [`mockups/document-tokens.css`](mockups/document-tokens.css), by `uv run python tools/contrast.py`, which printed the two tables below. The pairs are every text and interactive colour pair the mock-ups use. Text needs 4.5:1; borders, marks and focus indicators need 3:1. `tools/test_contrast.py` fails if a pair drops below its line, or if the two copies of the dark scheme (under `prefers-color-scheme` and under `data-scheme`) differ.

## Text, 4.5:1

| Foreground on background            | Used for                                 | Light   | Dark    |
| ----------------------------------- | ---------------------------------------- | ------- | ------- |
| ink on paper                        | body text, headings                      | 12.97:1 | 13.96:1 |
| ink on paper-raised                 | text in cards                            | 13.79:1 | 12.55:1 |
| ink on paper-sunken                 | text in the page viewer and states       | 11.89:1 | 15.01:1 |
| ink-muted on paper                  | secondary text, labels                   | 5.88:1  | 7.90:1  |
| ink-muted on paper-raised           | readings, notes in cards                 | 6.25:1  | 7.10:1  |
| ink-muted on paper-sunken           | notes in the viewer                      | 5.39:1  | 8.49:1  |
| stamp on paper                      | stamps, flag counts, page tabs           | 5.95:1  | 7.74:1  |
| stamp on paper-raised               | stamps and Hold buttons in cards         | 6.32:1  | 6.96:1  |
| tick on paper                       | Measured tag, tick words                 | 5.82:1  | 9.17:1  |
| tick on paper-raised                | Measured tag in cards                    | 6.19:1  | 8.25:1  |
| on-ink on ink                       | primary buttons, pressed filters         | 13.79:1 | 13.96:1 |
| on-sheet-flag on doc-paper          | box numbers on a document                | 6.43:1  | 6.43:1  |
| on-sheet-focus on doc-paper         | corrected box number, text on a document | 14.02:1 | 14.02:1 |
| on-sheet-label on on-sheet-focus    | current box number                       | 13.79:1 | 13.79:1 |
| on-sheet-focus on doc-paper-thermal | Auto-accepted mark on a receipt          | 12.74:1 | 12.74:1 |

## Borders, marks and focus, 3.0:1

| Foreground on background    | Used for                                  | Light   | Dark    |
| --------------------------- | ----------------------------------------- | ------- | ------- |
| line on paper               | button, chip and key borders              | 3.66:1  | 4.13:1  |
| line on paper-raised        | borders inside cards                      | 3.89:1  | 3.71:1  |
| line on paper-sunken        | zoom buttons in the viewer                | 3.36:1  | 4.43:1  |
| focus on paper              | focus outline                             | 12.97:1 | 13.96:1 |
| focus on paper-raised       | focus outline in cards, current card      | 13.79:1 | 12.55:1 |
| stamp on paper-raised       | stamp borders, flagged card edge          | 6.32:1  | 6.96:1  |
| tick on paper-raised        | tick marks                                | 6.19:1  | 8.25:1  |
| on-sheet-flag on doc-paper  | box around a field in doubt               | 6.43:1  | 6.43:1  |
| on-sheet-tick on doc-paper  | box around a field read without doubt     | 6.29:1  | 6.29:1  |
| on-sheet-focus on doc-paper | box around the current or corrected field | 14.02:1 | 14.02:1 |

## Not measured as text

- **Ledger ruling, the margin rule, the hover wash and the loading skeleton** are decoration: no meaning rests on them alone. A row is also told apart by its content, and loading is announced in words.
- **The drawn documents** are pictures of paper, with their own printed inks; they are not interface text. In the dark scheme they are dimmed to 90% brightness together with the boxes drawn on them, which lowers each on-sheet ratio slightly; the lowest on-sheet pair, the tick box, stays above 5:1.
- **Disabled buttons** are exempt in WCAG 2.2; they are also dashed, so they read as disabled without colour.
