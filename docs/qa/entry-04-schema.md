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
