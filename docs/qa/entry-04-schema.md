# Entry 4: the schema, the normalisers and the validators

Plan entry 4 (`docs/plan.md`, section 7). What was built and every decided rule are in [../schema.md](../schema.md); this log holds the commands, the tests and their failing runs. Run on 26 December 2026 (UTC), with Node 26.13.1, npm 11.20.0 and uv 0.13.13 on the build machine, each command under `nice -n 10`. No package was added, and no dataset was downloaded: CORD's and FATURA's labels were read in their public documentation only (the CORD README's class table, the FATURA paper's 24 classes).

## Sources read before use

- Plan sections 2 and 4, entries 4 to 12 and 15 to 17, and the four defects written into entries 11 and 12.
- The algorithms of the tax numbers and bank accounts, from python-stdnum's documented sources (`vn/mst`, `id/npwp`, `gb/vat`, `us/ein`, `us/rtn`, `iban`); no code was copied, and their doctest numbers are the test vectors.
- Vietnam's 8% rate under Resolution 204/2025/QH15 (to 31 December 2026) and Indonesia's PPN under PMK 131/2024.

## The gates, green

| Command                         | Exit | Result                                                                          |
| ------------------------------- | ---- | ------------------------------------------------------------------------------- |
| `npm ci` and `uv sync --locked` | 0    | locks unchanged                                                                 |
| `npm run lint`                  | 0    | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean |
| `npm run typecheck`             | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`                 |
| `npm test`                      | 0    | Vitest `Test Files 8 passed (8)`, `Tests 258 passed (258)`; pytest `255 passed` |
| `npm run build`                 | 0    | the placeholder site builds                                                     |
| `npm run schema:types`          | 0    | rewrites `core/src/document.generated.ts` with no change                        |

The new tests: `core/src/normalise.test.ts` (108: the plan's two, the ambiguity rule, 69 amounts and dates as they stand on Vietnamese, Indonesian, British and American papers, refusals, published check-digit numbers, and the two property tests), `core/src/rules.test.ts` (13, with the property over 300 random documents), `core/src/schema.test.ts` (12), `tools/schema-types.test.ts` (2) and `eslint-rules/core-purity.test.ts` (17).

## Each new test failing once

Each fault was planted by a script outside the repository, the test file was run, and the file was restored; `git status` showed only the intended changes afterwards.

| Planted fault                                                        | Test file              | Result                   | First failing test                                                                                                                                                                                      |
| -------------------------------------------------------------------- | ---------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VND scaled by 100, as the spike did (`minorDigits: 2`)               | `normalise.test.ts`    | `17 failed \| 91 passed` | reads "1.234.567 ₫" as more than a million dong                                                                                                                                                         |
| a number reader that takes the first reading when no locale decides  | `normalise.test.ts`    | `1 failed \| 107 passed` | leaves "1.234" and "1,000" ambiguous as quantities with no locale                                                                                                                                       |
| a date reader that takes day-first when no locale decides            | `normalise.test.ts`    | `1 failed \| 107 passed` | leaves a numeric date ambiguous with no locale                                                                                                                                                          |
| a name normaliser that throws on an empty text                       | `normalise.test.ts`    | `2 failed \| 106 passed` | the property: a normaliser never throws on any string                                                                                                                                                   |
| line arithmetic with its tolerance widened a hundred thousand times  | `rules.test.ts`        | `1 failed \| 12 passed`  | the property: one planted fault is flagged by exactly that rule                                                                                                                                         |
| the amount bound removed from the rules                              | `rules.test.ts`        | `3 failed \| 10 passed`  | each rule has a planted fault that only it flags                                                                                                                                                        |
| `unreadable` without its required location                           | `schema.test.ts`       | `1 failed \| 11 passed`  | keeps absent, unreadable and not looked for apart                                                                                                                                                       |
| a keyword the checker does not read (`format`)                       | `schema.test.ts`       | `1 failed \| 11 passed`  | uses only the keywords its checker reads                                                                                                                                                                |
| a type added to the generated file by hand                           | `schema-types.test.ts` | `1 failed \| 1 passed`   | are what the generator writes from the schema today                                                                                                                                                     |
| no purity lint for `core/` (the test run before the block was added) | `core-purity.test.ts`  | `12 failed \| 5 passed`  | every refusal: another workspace, React, React DOM, Vite, its plugin, a relative path out of `core/`, a literal, a computed and a template `import()`, a type through `import()`, Vitest outside a test |

The property tests found one real fault while they were written: `formatAmount` printed a stray decimal for a currency with no minor digits ("0,0 ₫"). It was fixed before the commit.

## Departures from the brief or the plan

- **No JSON Schema package.** The plan names none for this entry, so `core/src/schema-check.ts` checks the keywords the schema uses and `tools/schema-types.ts` generates the types from the same subset; a test refuses any other keyword.
- **A document-level `currency`**, beside `locale` and `country`: CORD's labels carry no currency, yet every amount needs one.
- **Fields beyond the plan's 14 scored types**: `buyerTaxId`, `buyerAddress`, `periodStart`, `periodEnd` (FCC's flight), `discount` (CORD, FATURA), `taxRate`, `amountDue` (FATURA). The 14 types are all present.
- **`total-arithmetic` subtracts a discount**, which plan section 2's rule does not name: CORD and FATURA print discounts.
- **`tax-rate` accepts four bases** (subtotal, or subtotal plus service, each with or without the discount), because Indonesian restaurants charge PB1 on subtotal plus service, and a tolerance of the currency's rounding unit (100 minor units for IDR, whose receipts print whole rupiah). The United States has no national rate list, so the rule does not run there.
- **Six rules beyond section 2's list**: `value-ambiguous`, `value-invalid`, `value-matches-text`, `currency-consistent`, `amount-bound` (asked for by the brief) and `bank-account-check`.
- **The bounds and the rounding units are this entry's choice**; plan section 2 gives none.
- **`core/src/index.test.ts` removed**, with the placeholder `status` export it tested.
- **The leftovers of the review of entry 2** (Notes 3 and 4) are a commit of their own at the start of this branch.

## Not verified

- Vietnam's tax authority does not publish the MST check-digit formula; the one python-stdnum uses matches published numbers. Indonesia's 16-digit NIK, an American EIN's prefix and a British account's modulus are not checked.
- The 69 rows of amounts and dates are the forms these papers print, written from knowledge of them; no real document was read here.
- CORD's and FATURA's mappings rest on their public documentation; entry 8 imports the labels and will show any field that does not fit.
- A regional Indonesian restaurant tax below 10% would be flagged by `tax-rate`.
- Python reading the schema: entry 5.

## Review round 1

Four reviews of `de91136` (engineering, the papers' texts, honest documents, the next entries' readers), and the coordinator's correction that moved some Notes to written limits. Run on 26 December 2026 (UTC) under the same tools, each command under `nice -n 10`, on a machine shared with other jobs.

| Command                | Exit | Result                                                                                        |
| ---------------------- | ---- | --------------------------------------------------------------------------------------------- |
| `npm run lint`         | 0    | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean               |
| `npm run typecheck`    | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`                               |
| `npm test`             | 0    | Vitest `Test Files 9 passed (9)`, `Tests 554 passed (554)`; pytest `279 passed`               |
| `npm run build`        | 0    | the placeholder site builds                                                                   |
| `npm run schema:types` | 0    | rewrites `core/src/document.generated.ts` with no change                                      |
| examples               | 0    | rebuilt with `readField` by a script outside the repository: no schema error and no flag each |

These ran after `main` (`4dc2d0d`, the design) was merged in. A clean run of `core/src/normalise.test.ts` alone took 67 s on the loaded machine, 12 s of it on the processor.

The new tests: `core/src/papers.test.ts` (273 texts as papers print them, each with its locale, currency, the reading a clerk expects and the source of its form, mostly the reviewers' own texts, and 15 refused forms that `docs/schema.md` names as limits); in `core/src/rules.test.ts` 17 honest documents, each passing and each beside one planted fault that is flagged, a key-sorted copy of every example, the `location` rule and a flag that names only read fields; in `core/src/normalise.test.ts` the document's separators, the discount and unit-price readers, prototype keys, 100,000-character texts within a second for each parser, and properties that every reading of 10,000 strings of up to 300 pieces fits its schema definition and that an amount reads the same in every locale and with any separators; in `core/src/schema.test.ts` the forms the checker does not read, prototype keys, an inherited required key, a hole in a list, the per-source not-looked-for lists and captions in the examples' texts; `batch/tests/test_reference.py` reads the shared table from Python.

### Each new test failing without its fix

Each fault was planted by a script outside the repository, the named test files were run, and the file was restored; `git status` showed only the intended changes afterwards.

| Point      | Planted fault                                                    | Result                                                                                   |
| ---------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| papers-1   | a discount keeps its printed sign                                | papers.test.ts: 16 failed, 275 passed (291) · rules.test.ts: 2 failed, 32 passed (34)    |
| papers-2   | three zeros after a second separator read as decimals            | papers.test.ts: 8 failed, 283 passed (291)                                               |
| papers-3   | a first group starting with 0 read as a thousands group          | papers.test.ts: 13 failed, 278 passed (291)                                              |
| papers-4   | a unit price groups three digits in every currency               | papers.test.ts: 7 failed, 284 passed (291) · normalise.test.ts: 3 failed, 68 passed (71) |
| papers-5   | a text saying IBAN with none fitting falls through to digit runs | papers.test.ts: 2 failed, 289 passed (291)                                               |
| papers-6   | no clock time removed from a date                                | papers.test.ts: 8 failed, 283 passed (291)                                               |
| papers-7   | a tax number taken after the last colon only                     | papers.test.ts: 3 failed, 288 passed (291)                                               |
| papers-8   | the document's separators ignored                                | normalise.test.ts: 3 failed, 68 passed (71) · rules.test.ts: 1 failed, 33 passed (34)    |
| papers-9   | a currency sign between two numbers joins them                   | papers.test.ts: 4 failed, 285 passed (289)                                               |
| papers-10  | no leading `@`, `=` or `*` removed                               | papers.test.ts: 6 failed, 283 passed (289)                                               |
| papers-12  | a rate with at most two decimals                                 | papers.test.ts: 7 failed, 282 passed (289)                                               |
| papers-14  | a sort code looked for in every country                          | papers.test.ts: 3 failed, 286 passed (289)                                               |
| papers-15  | Ð not read as Đ                                                  | papers.test.ts: 4 failed, 285 passed (289)                                               |
| honest-6   | KCT and exempt not read                                          | papers.test.ts: 2 failed, 287 passed (289) · rules.test.ts: 1 failed, 33 passed (34)     |
| honest-13  | a Vietnamese number with a misplaced hyphen accepted             | papers.test.ts: 4 failed, 285 passed (289) · rules.test.ts: 1 failed, 33 passed (34)     |
| readers-3  | values compared as JSON text                                     | rules.test.ts: 1 failed, 33 passed (34)                                                  |
| readers-15 | the `location` rule finds nothing                                | rules.test.ts: 2 failed, 32 passed (34)                                                  |
| honest-4   | no tax-included identity in `total-arithmetic`                   | rules.test.ts: 2 failed, 32 passed (34)                                                  |
| honest-5   | line rates ignored                                               | rules.test.ts: 2 failed, 32 passed (34)                                                  |
| honest-8   | `rounding` left out of the total                                 | rules.test.ts: 1 failed, 33 passed (34)                                                  |
| honest-9   | a line's discount ignored                                        | rules.test.ts: 2 failed, 32 passed (34)                                                  |
| honest-7   | `lines-sum` silent without a subtotal                            | rules.test.ts: 1 failed, 33 passed (34)                                                  |
| honest-10  | no allowance for a quantity's printed decimals                   | rules.test.ts: 1 failed, 33 passed (34)                                                  |
| honest-15  | Vietnam's 8% allowed on any date                                 | rules.test.ts: 1 failed, 33 passed (34)                                                  |
| honest-17  | absent fields named in a flag                                    | rules.test.ts: 1 failed, 33 passed (34)                                                  |
| E-S1       | `key in record` in the checker                                   | schema.test.ts: 7 failed, 28 passed (35)                                                 |
| E-S2       | `record[key]` in `ownValue`                                      | normalise.test.ts: 6 failed, 65 passed (71)                                              |
| E-S3       | no length limit                                                  | normalise.test.ts: 12 failed, 59 passed (71)                                             |
| E-N1       | `schemaFormProblems` finds nothing                               | schema.test.ts: 8 failed, 27 passed (35)                                                 |
| E-N1       | holes in a list skipped                                          | schema.test.ts: 1 failed, 34 passed (35)                                                 |
| E-N3       | a quantity of half a thousandth                                  | normalise.test.ts: 8 failed, 63 passed (71)                                              |
| E-N3       | amounts allowed one decimal more than their currency             | normalise.test.ts: 5 failed, 66 passed (71)                                              |
| E-N3       | the first reading taken when nothing decides                     | normalise.test.ts: 2 failed, 69 passed (71)                                              |
| E-N3       | no Vietnamese check digit ever found                             | rules.test.ts: 8 failed, 26 passed (34)                                                  |
| readers-1  | CORD's table marked not-looked-for again                         | schema.test.ts: 2 failed, 33 passed (35)                                                 |
| readers-8  | "MST: " put back in front of a tax number                        | schema.test.ts: 1 failed, 34 passed (35)                                                 |
| E-N5       | the start of Vietnam's second window moved                       | pytest: 1 failed, 2 passed in 0.04s · rules.test.ts: 1 failed, 33 passed (34)            |

The first seven ran before the correction moved rows out of the papers table, hence 291 tests there. The bounded loop now fails in seconds instead of running until CI's job timeout.

### Taken out again after the coordinator's correction

Built first, then removed, and written down in `docs/schema.md` as limits with their entries: the whole-number zero in dong (papers-11), whole-token currency markers, an ISO code winning over đ and the currency words (papers-13), units ending in a digit (papers-16), the minus before the currency sign (papers-18), Indonesia's 11/12 base (honest-12), the clerk wording of flag details, the formatted values and the expected tax per rate (honest-17 beyond read fields), the wider purity lint (E-N2), and, by the same rule, the en dash in identifiers (papers-17) and the tax check against a printed rate where the country has no list (honest-16). No kept test depended on them; the papers' rows that did became refused rows or were dropped.

### Departures

- **Tolerances** follow the printed digits on a line, and the tax tolerance grows by half a rounding unit a line; plan section 2 says one minor unit.
- **Tax inside the prices**: `total-arithmetic` and `tax-rate` also accept a total that holds its tax, only when both identities hold; plan section 2 states only the tax on top.
- **`readField`** is exported now, because the examples and the honest documents are built with it.
- **papers-10** takes the reader's list (a leading `@`, `=` or `*`, a trailing `*`, `-` or full stop, `US $`, `IDR.`), a little wider than the checker's smallest change.
- **`lines-sum`** also checks the total when a paper prints no subtotal, and **`location`** is a fourteenth rule.

### Not verified in this round

- The reviewers' web sources (decrees, tax-office examples, CORD and FATURA mirrors) were not reopened; their texts are used as forms only.
- A Vietnamese unit price below one dong with three decimals is refused, because three digits group in VND; no paper was found to print one.

## Review round 2

The closing re-review of the content at `3f40077` left eight points to fix, and the engineering re-review passed with four limits to write down. Run on 26 December 2026 (UTC), each command under `nice -n 10`, on the same shared machine.

### Each finding reproduced on `3f40077` first

A script outside the repository read the reviewers' texts and documents with the head's code:

| Point      | On `3f40077`                                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| papers-c1  | unit prices "2 480.000", "3,480.000", "3 275.000", "12 650.000", "3 275,000", "Rp 3,480.000" and "10 125.000" read as 2,480 to 12,650, ok                                          |
| papers-c2  | the example's IBAN with one character removed: 22 of 22 read as domestic accounts; "DE89 …", "CH93 …", "AT61 …" and "6B32 …" too                                                   |
| papers-c3  | the comma-grouping basket (total "387,500") gives two `line-arithmetic` flags; `documentSeparators(["40,000", "50,000"])` is `null`                                                |
| papers-c4  | "1.105.000.000", "1.250.000.000" and "Rp 1.250.000.000" are invalid unit prices; the car invoice gives `value-invalid`                                                             |
| papers-c5  | five two-date texts read as one of the dates; "0107654326 ĐT: 0909123456" reads as the telephone number                                                                            |
| readers-c1 | `bankName` holds "reference: inv-0087", "sort code:", "a.n. pt contoh jaya", "(vnd) tại ngân hàng abc"; both candidates of two banks carry "techcombank"                           |
| honest-c1  | four honest invoices with one rate on every line and a foot discount, service or line discount, and one with mixed rates, give `tax-rate`; lines at 20% with "5%" at the foot pass |
| honest-c2  | four misread totals equal to the bare sum of the lines pass                                                                                                                        |
| honest-c3  | three honest tax-included receipts without a subtotal, and two with tax and service not looked for or unreadable, give `lines-sum`                                                 |

### Each new row failing on `3f40077`

The three changed sources (`normalise.ts`, `rules.ts`, `document.schema.json`) were replaced by their `3f40077` versions, the new `papers`, `rules` and `normalise` tests were run, and the sources were restored: `76 failed | 397 passed (473)`. The 76 are every new row: 14 papers' readings, 20 refused texts, 18 honest documents with their faults, the comma receipt with its total now "50,000", the 22 one-character removals of the example's IBAN and the separators test. Four guards pass on both trees, as they should: "3.275,000" and "MB 0123456789" still read, "9.007.199.255" is still refused, and the example still carries the IBAN.

### Written down, no code

papers-c6, c7 and c8, honest-c4 to c9 and readers-c3 to c6 are lines in `docs/schema.md` with their entries, and the four sentences readers-c5 found false are corrected. The engineering limits (JSON input only, 18; what `schemaFormProblems` lets through, 5; the display symbols and `homeLocale` in code, 5; telephone- and account-shaped numbers in the tests, 6) are lines there too.

### The gates

| Command                | Exit | Result                                                                          |
| ---------------------- | ---- | ------------------------------------------------------------------------------- |
| `npm run lint`         | 0    | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean |
| `npm run typecheck`    | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`                 |
| `npm test`             | 0    | Vitest `Test Files 9 passed (9)`, `Tests 633 passed (633)`; pytest `279 passed` |
| `npm run build`        | 0    | the placeholder site builds                                                     |
| `npm run schema:types` | 0    | rewrites `core/src/document.generated.ts` with no change                        |

## Review round 3

The last look at `b1c9f43` found three places where that commit made something worse. Run on 26 December 2026 (UTC), each command under `nice -n 10`.

### Reproduced on `b1c9f43` first

| Point        | On `b1c9f43`                                                                                                                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| texts-d1     | ten bank and branch names with "An" are cut: "ngân hàng tmcp", "vietcombank cn long", "bidv", "agribank chi nhánh hội", "mb bank pgd"                                                               |
| texts-d2     | four British reference or VAT blocks and "0123456789 tại Vietcombank, nội dung HD00123" are refused as "begins like an IBAN and is not one"                                                         |
| documents-f1 | vi-VN and id-ID: one misread "800.000" or "852.000" or "300.000" makes the separators `null`, and 1.250 and 1.375 read as 1,250 and 1,375 (silent without a unit price, `line-arithmetic` with one) |

### Fixed, and each new row failing on `b1c9f43`

`otherCaption` asks for a dot or a slash in "a.n." and "a/n", or "an" before PT or CV, and takes "nội dung"; the second IBAN pattern needs ten more letters or digits, or a group of four; one mark before three digits counts only when no amount carries two marks or more. With `normalise.ts` put back to `b1c9f43`, the `papers` and `rules` tests give `21 failed | 404 passed (425)`: the ten names, the five blocks and the six receipts. Three guards pass on both trees, as they should: "di Bank Mandiri an PT Contoh Jaya" keeps only the bank, "BCA 1234567890 an PT Contoh Jaya" gives no bank, and "PO12345 Routing …" stays refused. The 22 one-character removals of the example's IBAN stay refused.

The engineering re-review of `b1c9f43` added one Should-fix: `bankNamed` backtracked, so `parseBankAccount` on "1234567 " followed by 1,992 commas took tens of seconds. The leading marks, the bracket and `vnd` or `idr` now come off in steps of their own, and the bank words are a separate test; the same reproduction script gives the same results as before the change. The length test has two such rows; with `b1c9f43`'s `normalise.ts` the parser's row at the limit took `54835` ms against its bound of 500 and failed.

texts-d3 to d7, documents-f2 and f3, the two forms flagged in both trees, and the fields `lines-sum` reads beyond its row are lines in `docs/schema.md`.

### The gates

| Command                | Exit | Result                                                                          |
| ---------------------- | ---- | ------------------------------------------------------------------------------- |
| `npm run lint`         | 0    | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean |
| `npm run typecheck`    | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`                 |
| `npm test`             | 0    | Vitest `Test Files 9 passed (9)`, `Tests 657 passed (657)`; pytest `279 passed` |
| `npm run build`        | 0    | the placeholder site builds                                                     |
| `npm run schema:types` | 0    | rewrites `core/src/document.generated.ts` with no change                        |

The first `npm test` of this round ran at a load average of 27 and two property tests of `normalise.test.ts` passed Vitest's 60 s timeout (99 s and 90 s). Run alone, those tests take the same processor time on this tree and on `b1c9f43` (10.9 s and 10.8 s), so the change is not slower; the rerun passed.

## Review round 4

A reader compared `24625a2` with the two heads before it and found two losses; the engineering re-review added one Note. Run on 26 December 2026 (UTC), each command under `nice -n 10`.

On `24625a2`: "0071001234567 (Vietcombank - CN Tân Bình)", "1234567890 (Bank Mandiri)" and "Account 87654321 (Lloyds Bank)" gave `bankName: null`, where `b1c9f43` gave the bracketed bank; "Barclays GB29NWBK 601613 3192681", "Commerzbank DE89 37040044 053201300" and "UBS CH93 00762 011623852957" read as domestic accounts. The coordinator's two-edit patch is applied unchanged: `bankNameAfter` keeps the bracket when the rest names no bank, and the IBAN-shaped test also takes two letters and two digits before a space and four digits, or before four letters, a space and four digits. With `normalise.ts` put back to `24625a2`, `papers.test.ts` gives `6 failed | 346 passed (352)`: the six texts. "(VND) tại Vietcombank", "(VND)" and the reference, VAT and "nội dung" blocks are green on both trees. The two normaliser property tests have a limit of 180 s of their own; their number of cases is unchanged. The four limits the coordinator named are lines in `docs/schema.md`.

| Command                | Exit | Result                                                                          |
| ---------------------- | ---- | ------------------------------------------------------------------------------- |
| `npm run lint`         | 0    | both ESLint passes, Prettier, Ruff, the comment twin and the privacy gate clean |
| `npm run typecheck`    | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`                 |
| `npm test`             | 0    | Vitest `Test Files 9 passed (9)`, `Tests 665 passed (665)`; pytest `279 passed` |
| `npm run build`        | 0    | the placeholder site builds                                                     |
| `npm run schema:types` | 0    | rewrites `core/src/document.generated.ts` with no change                        |
