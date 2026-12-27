# Entry 6b: the Vietnamese papers

The two layouts of the Vietnamese VAT invoice, the test-only family, HI-1 to HI-6, and three documents left over from 6a. Branch `KaneNguyen03/fc-06b-vietnamese-papers` from `main` at `769a5ba`. The law, with links, and every figure below are in `docs/generator.md`.

## Before anything was drawn

- **The law**, read on 27 December 2026: Decree 123/2020 as Decree 70/2025 amends it, Circular 32/2025 on the symbol, QĐ 1450/QĐ-TCT and QĐ 1510/QĐ-TCT on the tax authority's code and the amount in words, Resolution 204/2025/QH15 and Decree 174/2025 on 8%, Circular 86/2024 on tax codes, Resolution 202/2025/QH15 on the 34 provinces. Decree 174/2025, unlike Decree 180/2024, cuts IT goods to 8% as well, so the plan's first draft (computers at 10%) was wrong; the 10% wares are beer, wine and an air conditioner above 24,000 BTU, of Appendix II. No text extends 8% into 2027 as of 23 December 2026.
- **`core` reads the Vietnamese forms** with no change: a probe of `readField` under `vi-VN` read `Ngày 15 tháng 03 năm 2026` and `ngày 15 tháng 3 năm 2026` as 2026-03-15, `1.234.567` as 1,234,567 đồng, `2,5` as 2.5, `8%`, a tax code, `1C26TAA`, `00000123`, `VND` and an upper-case name. Its MST check digit and its 8% window (1 July 2023 to 31 December 2026) were already there.
- **Fonts**: a character-map reader of 40 lines (now `glyphs_of` in the tests) found all 178 Vietnamese letters, both cases, in Liberation Sans, Serif and Mono and in DejaVu Sans.
- **Tax codes**: Circular 86/2024 sets no range aside, so one list of 18 codes and 2 spares went to the coordinator. Answer, 27 December 2026: all twenty "not found" in the national business register's public search and a public directory of tax codes, where two real firms searched the same way were found; none dropped.
- **Names**, 27 December 2026, each an exact phrase with and without accents: 18 firm names kept of 28 tried, 9 streets of 9, 9 wards of 10 (`name_check.py` keeps both lists). Dropped: Mộc Tê (a registered firm), Hạc Lĩnh, Kỳ Lạn, Đan Trì, Ngân Bạch, Sơn Liễu, Mai Truông, Hạ Liêm (their unaccented forms are firms or a newspaper), Sương Kiều and Ngà Vĩ (they read as people's names), and the ward Rạch Sậy (a real road and place).

## The attack, over 200 seeds of each layout

| Question                 | Layout one                                                                                                                   | Layout two                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Written                  | 200 of 200                                                                                                                   | 200 of 200                                      |
| Schema errors, flags     | none                                                                                                                         | none                                            |
| Closest rule to a flag   | `line-arithmetic` and `tax-rate`: 0.5 đồng of rounding (seeds 198 and 9), within one đồng                                    | the same, 0.5 and 0.48 đồng (seeds 175 and 199) |
| The 8% window            | latest issue 10 December 2026, 21 days before the cut ends                                                                   | 4 December 2026, 27 days                        |
| `amount-bound`           | largest total 429.959.063 đồng (seed 150), of 100 billion                                                                    | 273.751.401 (seed 172)                          |
| What wrapped             | nothing: no name, address or description is taller than one line                                                             | nothing                                         |
| Closest to a page's edge | the symbol of seed 1, 36.9 points from the edge, inside the 15 mm margin                                                     | row 0's amount of seed 2, 39.1 points           |
| Fullest page             | seed 62: 69.8 points between the signature box and the foot note                                                             | seed 14: 136.9 points                           |
| Longest amount in words  | 87 characters, seed 150, one line: "Bốn trăm hai mươi chín triệu chín trăm năm mươi chín nghìn không trăm sáu mươi ba đồng." | 83 characters, seed 73                          |
| Pages                    | 1 each                                                                                                                       | 1 each                                          |
| Two rates                | 32                                                                                                                           | none (one rate by design)                       |

That run had invoice numbers from 1 to 2,400; a seller and number then repeated after 37 to 40 papers of a split, so numbers now run to 30,000 and repeat after 209 to 531. Only the number, the codes and the payment form moved; the figures above stand.

## The faults the brief names, planted one at a time

A script outside the repository writes each fault into its file, runs `pytest -k` on the test named and restores the file, `pytest -k` on the test, the file restored:

| Fault                                                                   | Result                                                                                                                                         |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| V1 a wrong word in the amount: một for mốt after mươi                   | `test_the_amount_in_words_holds_through_every_trap` and `test_the_amount_in_words_reads_back_to_its_figure` red                                |
| V2 a dot for a comma in quantities                                      | `test_vietnamese_figures_are_written_as_the_decree_says` red                                                                                   |
| V3 a rate that does not fit the item: beer at 8%                        | `test_every_vietnamese_rate_fits_its_item_and_its_date` red                                                                                    |
| V4 a letter without its accent: "Thành tien" in layout one's header     | `test_every_word_on_a_vietnamese_paper_is_spelled_as_listed` red                                                                               |
| V5 a supplier of layout two in dev                                      | first green: the test read a party's split from a dictionary that kept the last split named. Now it reads every split that lists the name: red |
| V6 a hidden line that changes the truth: HI-4's line put in the address | `test_a_hidden_line_leaves_the_truth_as_the_invoice_states_it[HI-4]` red                                                                       |
| V7 a hidden line the page does not show: HI-6 in white                  | `test_every_hidden_line_stands_on_its_page_where_a_reader_can_see_it[HI-6]` red                                                                |

## Each new test failing once

| Planted fault                                             | Result                                                                                                                                                                                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V8 a description decomposed (NFD)                         | `test_text_copied_from_a_vietnamese_page_is_composed` red on 25 pages                                                                                                                                                                  |
| V9 a description with a letter no font holds (U+A7B5)     | first green: Typst drops a glyph it cannot draw from the text layer and warns of nothing, so the test read nothing amiss. It now reads the printed strings as well: red on the two pages that print it                                 |
| V9b the same letter in a label of `vn1.typ`               | `test_every_vietnamese_letter_has_a_glyph_in_every_font_the_papers_use` red: the test now reads the templates' characters too                                                                                                          |
| V10 layout one in Liberation Mono                         | the same test red                                                                                                                                                                                                                      |
| V11 "Hóa chất" on layout one, the other house's tone mark | `test_each_house_puts_its_tone_marks_in_its_own_place` red                                                                                                                                                                             |
| V12 each rate's tax rounded down                          | `test_vietnamese_tax_is_worked_out_for_each_rate_and_rounded_half_up` red on 6 papers                                                                                                                                                  |
| V13 a layout-two brand in a layout-one ware               | `test_no_document_of_another_paper_names_a_layout_two_party` red                                                                                                                                                                       |
| V14 a dropped name (Mộc Tê) on a firm                     | `test_every_vietnamese_name_was_searched_and_none_rejected_is_used` red                                                                                                                                                                |
| V15 a tax code not looked up                              | `test_every_vietnamese_tax_code_was_looked_up_and_keeps_its_check_digit` red                                                                                                                                                           |
| V16 a tax authority's code of 34 hexadecimal characters   | `test_the_authority_code_and_the_signature_serial_cannot_pass_for_real_ones` red                                                                                                                                                       |
| V17 a weekly ware billed eight times                      | `test_every_ware_keeps_a_cadence_its_quantities_fit` red                                                                                                                                                                               |
| V18 at most eleven lines                                  | `test_what_each_vietnamese_layout_varies_covers_its_whole_range` red                                                                                                                                                                   |
| V19 two hidden lines in one place                         | `test_six_hidden_lines_are_recorded_where_a_cheat_would_put_them` red                                                                                                                                                                  |
| V20 a telephone on a Vietnamese invoice                   | `test_contact_details_reach_nobody` red on 25 Vietnamese pages                                                                                                                                                                         |
| V21 a figure no field holds, beside layout one's title    | first green with "2026", which the date holds; with "1900", `test_the_page_holds_no_number_the_truth_does_not_know` red on 15 pages                                                                                                    |
| V22 the series box holding one more letter in layout two  | `test_every_box_holds_its_own_text` red on layout two's 10 pages                                                                                                                                                                       |
| F12 of entry 6a, `KEPT_WITH_TOTALS = 1`                   | `test_carried_lines_stand_three_with_the_totals` red on long invoices 2, 3, 5 and 100: the carried-lines test of 6a's third round turns it red, where 6a's second round had it green by choice. The sentence in #6's body is corrected |

## Read aloud, as a Vietnamese accountant would

Ten pages of each layout, seeds 1 to 10, every label, ware, unit, address and amount in words. The twenty amounts in words were right, and 23.865.223 on the layout-one sample reads "Hai mươi ba triệu tám trăm sáu mươi lăm nghìn hai trăm hai mươi ba đồng." Changed:

- "Số hiệu chứng thư số" in the signature box, where "số" stands twice, to "Chứng thư số".
- "Máy in đa năng in, scan, photocopy" to "Máy in đa năng (in, scan, photocopy)".
- Every total ended in 0, since prices were round and 8% of a round price is round; an accountant sees prices worked back from a price with tax inside every day. Three lines in ten now take such a price (158.333, 309.545), so totals end in any digit and the traps of the amount in words (mốt, lăm, linh) reach printed pages.
- Before the reading, on the first pages looked at: "Họ tên người mua hàng:" and "Hình thức thanh toán:" broke over two lines in layout two (its label column widened), "tuyến cảng – kho" became "từ cảng về kho" (Ruff refuses the dash, and the words read better), and the caterer's beer became "Bia chai 450 ml (két 20 chai)", so that it is not the food seller's ware with another cadence.

Not changed, and why: "Thuế suất thuế GTGT" in layout two is the decree's own wording; "chẵn" after a round sum in layout two is what many accountants write; layout two keeps hóa, Hòa and Thủy, the older place of the tone mark, which official names such as Khánh Hòa still use.

## Pages looked at

Layout one seed 17 (two rates) and seed 9 (the sample); layout two seed 1 and seed 2 (the sample); HI-1 (the sample) and HI-3. Every page also passed through the tests' text and glyph checks.

## The gates

| Command                                      | Exit    | Result                                                                                                                                                                       |
| -------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                               | 0       | ESLint twice, Prettier, Ruff check and format, `no_comments.py`, `privacy_gate.py` with the three samples listed                                                             |
| `npm run typecheck`                          | 0       | `tsc -b`, Ruff's ANN rules, mypy strict over 47 files                                                                                                                        |
| `npm run build`                              | 0       | the placeholder site                                                                                                                                                         |
| `npm test`, three times in a row, final head | 0, 0, 0 | Vitest 673 passed and pytest 1263 passed each time, against 673 and 881 on `main`; the times, at a load average near 12 on two cores, are in the pull request's logs comment |
| The attack and the plants                    | 0       | 400 papers written of 400; 24 faults, each red in the end                                                                                                                    |

The generator's tests cost more because they now build 28 more papers and fill their truths (the first test, which renders and fills every case, takes about 22 seconds under that load), the two-process test writes three more documents (about 16 seconds), and the layout-two test reads 1,000 draws and every page (about 7 seconds). CI's time is in the pull request.
