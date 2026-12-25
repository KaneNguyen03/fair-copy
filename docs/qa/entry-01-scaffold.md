# Entry 1: scaffold and CI

Plan entry 1 (`docs/plan.md`, section 7): npm workspaces for the core, the evaluation and the site, a Python project for the batch jobs, strict TypeScript with `tsc -b`, ESLint with typescript-eslint, the no-comments rule from countersign-desk in its own pass, its Python twin, Prettier, Ruff, Vitest, pytest, the CI jobs `lint`, `types` and `test`, the docs index and the plan. Run on 25 December 2026 (UTC) with Node 26.13.1, npm 11.20.0, uv 0.13.13 and CPython 3.12.16 on Linux, each command under `nice -n 10` and `timeout`. The CI run is linked in the pull request's "logs" comment.

## Dependencies

All exact versions. From npm, as development dependencies of the root, except React, which the site depends on:

| Package              | Version | Licence    |
| -------------------- | ------- | ---------- |
| typescript           | 6.0.3   | Apache-2.0 |
| eslint               | 10.17.0 | MIT        |
| typescript-eslint    | 8.77.0  | MIT        |
| prettier             | 3.10.3  | MIT        |
| vitest               | 5.1.2   | MIT        |
| vite                 | 8.4.6   | MIT        |
| @vitejs/plugin-react | 6.4.0   | MIT        |
| react                | 19.3.1  | MIT        |
| react-dom            | 19.3.1  | MIT        |
| @types/react         | 19.3.4  | MIT        |
| @types/react-dom     | 19.3.0  | MIT        |

TypeScript is 6.0.3, not the npm `latest` 7.1.2: typescript-eslint 8.77.0 declares `typescript >=4.8.4 <6.1.0`, and 6.0.3 is the newest release in that range. `package-lock.json` holds 161 packages besides the three workspaces, 29 of them optional platform binaries. Their licences: MIT 119, Apache-2.0 15, MPL-2.0 12 (lightningcss and its platform binaries, through Vite), ISC 6, BSD-2-Clause 5, BlueOak-1.0.0 2, BSD-3-Clause 2. `npm install` reported 0 vulnerabilities. No `@types/node` is installed.

From PyPI, in the uv dependency group `dev`, locked in `uv.lock`:

| Package   | Version | Licence                                     |
| --------- | ------- | ------------------------------------------- |
| ruff      | 0.17.8  | MIT                                         |
| pytest    | 9.2.0   | MIT                                         |
| iniconfig | 2.3.1   | MIT (through pytest)                        |
| packaging | 26.4    | Apache-2.0 OR BSD-2-Clause (through pytest) |
| pluggy    | 1.7.0   | MIT (through pytest)                        |
| pygments  | 2.21.1  | BSD-2-Clause (through pytest)               |

`uv.lock` also lists `colorama` 0.4.6 (BSD-3-Clause), which pytest needs only on Windows; it is not installed here.

## The gates, green

| Command             | Exit | Result                                                                                                                                                   |
| ------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`      | 0    | Both ESLint passes clean; `All matched files use Prettier code style!`; Ruff `All checks passed!`; `10 files already formatted`; the twin prints nothing |
| `npm run typecheck` | 0    | `tsc -b` clean; `ruff check --select ANN`: `All checks passed!`                                                                                          |
| `npm test`          | 0    | Vitest `Test Files 4 passed (4)`, `Tests 107 passed (107)`; pytest `134 passed` (`157 passed` after the review round)                                    |
| `npm run build`     | 0    | `dist/index.html 0.31 kB`, `dist/assets/index-….js 218.62 kB`                                                                                            |

`core/` rejects the browser and Node: a planted `document.title`, `process.argv` and `import { readFileSync } from "node:fs"` in `core/src/` fail `tsc -b` with `TS2584 Cannot find name 'document'` and `TS2591 Cannot find name 'process'` and `'node:fs'`.

## Each gate failing once

One fault at a time, written by a script outside the repository and reverted after each run; `git status --porcelain` was empty at the end.

| Language   | Planted fault                                       | Command             | Exit | Decisive output                                                                                              |
| ---------- | --------------------------------------------------- | ------------------- | ---- | ------------------------------------------------------------------------------------------------------------ |
| TypeScript | `status: any` in `core/src/index.ts`                | `npm run lint`      | 1    | `1:22 error Unexpected any. Specify a different type @typescript-eslint/no-explicit-any`                     |
| TypeScript | `status: number = "not built yet"`                  | `npm run typecheck` | 1    | `core/src/index.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'.`                   |
| TypeScript | core test expects `"built"`                         | `npm test`          | 1    | `AssertionError: expected 'not built yet' to be 'built'`; `Tests 1 failed \| 106 passed (107)`               |
| TypeScript | `status="not built yet"` with no spaces and no `;`  | `npm run lint`      | 1    | `[warn] core/src/index.ts` `Code style issues found in the above file.`                                      |
| TypeScript | `// the status of this workspace` after the export  | `npm run lint`      | 1    | `1:40 error Remove this comment and let names, types and structure say it. … local/no-comments`              |
| Python     | unused `import os` in `batch/src/fair_copy_batch/`  | `npm run lint`      | 1    | `F401 'os' imported but unused`                                                                              |
| Python     | `def total(n): return n`                            | `npm run typecheck` | 1    | `ANN201 Missing return type annotation for public function 'total'`; `ANN001 … parameter 'n'`                |
| Python     | batch test expects `"built"`                        | `npm test`          | 1    | `AssertionError: assert 'not built yet' == 'built'`; `1 failed, 133 passed`                                  |
| Python     | `status="not built yet"`                            | `npm run lint`      | 1    | `unformatted: File would be reformatted`; `1 file would be reformatted, 8 files already formatted`           |
| Python     | `# the status of this project` after the assignment | `npm run lint`      | 1    | `batch/src/fair_copy_batch/__init__.py:1:27: Remove this comment and let names, types and structure say it.` |

Python has no type error row: this entry installs no Python type checker, so the Python half of `types` is Ruff's annotation rules.

## The TypeScript rule against its bypass forms

Each form was written to a new probe file, in `core/src/` unless the row names another file, and run through the no-comments pass alone (`eslint --quiet --config eslint.no-comments.config.js <file>`), then `npm run lint`. For the forms above a type error, `npm run typecheck` shows what the directive hides from `tsc`: `lint` refuses every one of them.

| Planted in a probe file                                                              | No-comments pass: exit; refused at line:column | `npm run lint` | `npm run typecheck` |
| ------------------------------------------------------------------------------------ | ---------------------------------------------- | -------------- | ------------------- |
| `/* eslint-disable */` above narration                                               | 1; refused at 1:1, 2:1                         | 1              | not run             |
| `// eslint-disable-next-line` above narration                                        | 1; refused at 1:1, 2:1                         | 1              | not run             |
| `/* eslint-disable local/no-comments */` above narration                             | 1; refused at 1:1, 2:1                         | 1              | not run             |
| `/* eslint-disable local/no-comments -- the reason */` above narration               | 1; refused at 1:1, 2:1                         | 1              | not run             |
| `// eslint-disable-next-line local/no-comments -- the reason` above narration        | 1; refused at 1:1, 2:1                         | 1              | not run             |
| `/* eslint local/no-comments: "off" */` above narration                              | 1; refused at 1:1, 2:1                         | 1              | not run             |
| `/* eslint local/no-comments: 0 */` above narration                                  | 1; refused at 1:1, 2:1                         | 1              | not run             |
| `/* eslint-disable -- <link> */` above `any`                                         | 1; refused at 1:1                              | 1              | not run             |
| `// eslint-disable-next-line -- <link>` above `any`                                  | 1; refused at 1:1                              | 1              | not run             |
| inline config `no-explicit-any: "off" -- <link>` above `any` in `evals/src/probe.ts` | 1; refused at 1:1                              | 1              | not run             |
| `// @ts-ignore <link>` above a type error                                            | 1; refused at 1:1                              | 1              | 0                   |
| `// @ts-nocheck <link>` above a type error                                           | 1; refused at 1:1                              | 1              | 0                   |
| `@ts-ignore <link>` inside a doc comment                                             | 1; refused at 1:1                              | 1              | not run             |
| `/* @ts-expect-error <link> */` as a block comment                                   | 1; refused at 1:1                              | 1              | not run             |
| `// @TS-NOCHECK <link>`                                                              | 1; refused at 1:1                              | 1              | 0                   |
| `// @Ts-Ignore <link>`                                                               | 1; refused at 1:1                              | 1              | 1                   |
| `// @TS-EXPECT-ERROR <link>`                                                         | 1; refused at 1:1                              | 1              | 1                   |
| `/* global foo -- <link> */` in `core/src/probe.js`                                  | 1; refused at 1:1                              | 1              | not run             |
| `/*! … <link> */` preserved block                                                    | 1; refused at 1:1                              | 1              | not run             |
| shebang with a link                                                                  | 1; refused at 1:1                              | 1              | not run             |
| `@vitest-environment` docblock with a link in `core/src/probe.test.ts`               | 1; refused at 1:1                              | 1              | not run             |
| `// prettier-ignore <link>`                                                          | 1; refused at 1:1                              | 1              | not run             |
| `/* istanbul ignore next <link> */`                                                  | 1; refused at 1:1                              | 1              | not run             |
| `/** @jsx h <link> */` JSX pragma in `site/src/probe.tsx`                            | 1; refused at 1:1                              | 1              | not run             |
| `/// <reference types="node" /> <link>`                                              | 1; refused at 1:1                              | 1              | not run             |
| string statement `"narration";`                                                      | 1; refused at 1:1                              | 1              | not run             |
| template statement                                                                   | 1; refused at 1:1                              | 1              | not run             |
| `void "…";`                                                                          | 1; refused at 1:1                              | 1              | not run             |
| `` `…`.trim(); ``                                                                    | 1; refused at 1:1                              | 1              | not run             |
| `("…", 0);`                                                                          | 1; refused at 1:1                              | 1              | not run             |
| `["…"];`                                                                             | 1; refused at 1:1                              | 1              | not run             |
| `"…" + "…";`                                                                         | 1; refused at 1:1                              | 1              | not run             |

`@Ts-Ignore` and `@TS-EXPECT-ERROR` do not hide the type error from `tsc` 6.0.3 (`typecheck` 1); `@TS-NOCHECK` does (`typecheck` 0). `lint` refuses all three.

## The Python twin against its bypass forms

Each form was written to `batch/src/fair_copy_batch/probe.py` and run through `uv run python tools/no_comments.py <file>`, then `npm run lint`. A link in a row is a page on an allowed host (`docs.astral.sh`, `docs.python.org`, `docs.pytest.org` or `peps.python.org`).

| Planted in `batch/src/fair_copy_batch/probe.py`          | `tools/no_comments.py`: exit; refused at line:column | `npm run lint` |
| -------------------------------------------------------- | ---------------------------------------------------- | -------------- |
| `# ruff: noqa` above narration                           | 1; refused at 1:1, 2:1                               | 1              |
| `# flake8: noqa` above narration                         | 1; refused at 1:1, 2:1                               | 1              |
| `# noqa` above narration                                 | 1; refused at 1:1, 2:1                               | 1              |
| `# ruff: file-ignore[F401]` above narration              | 1; refused at 1:1, 2:1                               | 1              |
| `# ruff: disable[F401]` without a reason above narration | 1; refused at 1:1, 2:1                               | 1              |
| `# mypy: ignore-errors` above narration                  | 1; refused at 1:1, 2:1                               | 1              |
| `# type: ignore` above narration                         | 1; refused at 1:1, 2:1                               | 1              |
| blanket `# noqa <link>` on an unused import              | 1; refused at 1:12                                   | 1              |
| `# ruff: noqa <link>` above an unused import             | 1; refused at 1:1                                    | 1              |
| `# noqa: F401` without a reason                          | 1; refused at 1:12                                   | 1              |
| `# type: ignore <link>`                                  | 1; refused at 1:21                                   | 1              |
| `# mypy: ignore-errors <link>`                           | 1; refused at 1:1                                    | 1              |
| `# fmt: off <link>` above unformatted code               | 1; refused at 1:1                                    | 1              |
| `# fmt: skip <link>` on unformatted code                 | 1; refused at 1:14                                   | 1              |
| `# pragma: no cover <link>`                              | 1; refused at 1:12                                   | 1              |
| `# isort: skip <link>`                                   | 1; refused at 1:12                                   | 1              |
| `# nosec`                                                | 1; refused at 1:12                                   | 1              |
| shebang with a link                                      | 1; refused at 1:1                                    | 1              |
| coding cookie with a link                                | 1; refused at 1:1                                    | 1              |
| `# NOQA <link>`                                          | 1; refused at 1:12                                   | 1              |
| `# NoQa: F401  # reason`                                 | 1; refused at 1:12                                   | 1              |
| `# TYPE: IGNORE <link>`                                  | 1; refused at 1:21                                   | 1              |
| `# Type: Ignore[assignment]  # reason`                   | 1; refused at 1:21                                   | 1              |
| `# PRAGMA: NO COVER <link>`                              | 1; refused at 1:12                                   | 1              |
| `# Pragma: No Cover <link>`                              | 1; refused at 1:12                                   | 1              |
| `# FMT: OFF <link>`                                      | 1; refused at 1:1                                    | 1              |
| `# Fmt: Skip <link>`                                     | 1; refused at 1:12                                   | 1              |
| `# RUFF: NOQA <link>`                                    | 1; refused at 1:1                                    | 1              |
| `# Ruff: Ignore[F401]  # why`                            | 1; refused at 1:12                                   | 1              |
| `# ISORT: SKIP <link>`                                   | 1; refused at 1:12                                   | 1              |
| string statement `"narration"`                           | 1; refused at 1:1                                    | 1              |
| f-string statement naming a variable                     | 1; refused at 2:1                                    | 1              |
| bytes statement                                          | 1; refused at 1:1                                    | 1              |
| `not "…"`                                                | 1; refused at 1:1                                    | 1              |
| `"…".strip()`                                            | 1; refused at 1:1                                    | 1              |
| `("…", 0)`                                               | 1; refused at 1:1                                    | 1              |
| `["…"]`                                                  | 1; refused at 1:1                                    | 1              |
| `"…" + "…"`                                              | 1; refused at 1:1                                    | 1              |
| module docstring                                         | 1; refused at 1:1                                    | 1              |
| docstring on a private function                          | 1; refused at 2:5                                    | 1              |

Where Ruff also sees the form, it fails `lint` on its own as well: `PGH004` for a blanket `# noqa`, `RUF100` for an unused one. The twin refuses the form whether or not Ruff does.

`tools/test_no_comments.py` holds the same cases as `eslint-rules/no-comments.test.ts`, moved to Python, plus the Python forms above. Run against the bantam-sql twin it starts from (with only `documentation_hosts` added so that it imports), it gives `43 failed, 90 passed`: the directive and letter-case forms that carry a link, the shebang, the six licence forms, the empty docstring, a docstring under `tests/`, nine string-statement forms, the four new HTML and CSS forms, and three rows that name this repository. With the twin in this pull request all pass.

## A source file that git tracks under an ignored path

Planted with `git add -f`, then removed from the index and the disk after the runs.

| Planted                                                                                                                                      | `npm run lint` | `npm run typecheck`                                                                                        | `npm test`                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `core/src/node_modules/hidden.ts` with `// @ts-nocheck` above `hidden: number = "not a number"`, re-exported from `core/src/hidden-entry.ts` | 0              | 0                                                                                                          | 1: `AssertionError: expected [ 'core/src/node_modules/hidden.ts' ] to deeply equal []`; `Tests 2 failed \| 105 passed (107)` |
| `site/dist/hidden.ts`, the same, re-exported from `site/src/hidden-entry.ts`                                                                 | 0              | 2: `TS6307: File 'site/dist/hidden.ts' is not listed within the file list of project 'site/tsconfig.json'` | 1: `expected [ 'site/dist/hidden.ts' ] to deeply equal []`; `Tests 2 failed \| 105 passed (107)`                             |
| Control: `site/dist/hidden.ts` without `// @ts-nocheck`                                                                                      | not run        | 1: `site/dist/hidden.ts(1,14): error TS2322`                                                               | not run                                                                                                                      |
| `batch/src/dist/hidden.py` with an unused `import os`                                                                                        | 0              | not run                                                                                                    | 1: `AssertionError: assert ['batch/src/dist/hidden.py'] == []`; `2 failed, 132 passed`                                       |

The first row is the route the brief names: a file under a path ESLint ignores hides a type error from `lint` and `types`, and only the coverage test catches it. In this layout `tsc -b` already refuses a file outside a composite project's `include` (second row), so the route runs through `node_modules/`, which `tsc` reads like a library. Both coverage tests fail in each TypeScript row: the file is skipped by ESLint, and it sits under a path `.gitignore` ignores. In the Python row, `uv run ruff check batch/src/dist/hidden.py` named alone reports `F401`, but `ruff check` over the repository skips it, so `lint` passes and the Ruff coverage test fails.

## Differences from the sources

**`eslint-rules/no-comments.ts`** is countersign-desk `main` (`ceb8254`) with two changes: `documentationHosts` drops `modelcontextprotocol.io` and adds `react.dev`, `docs.python.org`, `peps.python.org`, `docs.astral.sh` and `docs.pytest.org`; the repository link names `fair-copy`. `eslint.no-comments.config.js` is identical. `eslint.config.js` differs only in its ignores: `site/dist/` and `.venv/`.

**`eslint-rules/no-comments.test.ts`**: paths move from `mcp-server/src` and `web/src` to `evals/src` and `site/src`; the repository name and the `<h1>` text change; the case for a hand-written `worker-configuration.d.ts` becomes a source file under a `dist` folder outside the site (`core/dist/probe.d.ts`), since this repository has no Worker. The coverage test no longer scans the disk with `ts.sys.readDirectory` and a list of excluded folders. It asks git for every source file that git tracks or would add, and fails when ESLint skips one. A second test fails when git tracks a source file under a path `.gitignore` ignores. No `@types/node` is installed, so the test loads `execFileSync` through a dynamic import of a non-literal specifier and types it with a local `ChildProcess` type.

**`tools/no_comments.py`** starts from bantam-sql `main` (`efbdd7d`). It keeps the HTML, CSS and notebook checks, the git file listing and the messages, and now sorts each comment into the TypeScript rule's four kinds:

- A link no longer keeps a directive. Directives are found in any letter case, anywhere in the comment, and only the four suppression forms with a reason are kept, in exact lower case.
- A shebang on line 1 is refused, as in the TypeScript rule; bantam-sql kept it.
- A licence line must be exactly `SPDX-License-Identifier: MIT` or `Apache-2.0`, or a copyright line naming Kane Nguyen; bantam-sql kept any identifier and any holder.
- The allowed links are the same host set as `documentationHosts` and the same repository link, checked by a test, instead of bantam-sql's `kept-comments.json` prefixes. On the RFC Editor and the IETF Datatracker any path now counts; bantam-sql required `/rfc/` and `/doc/html/`.
- Empty docstrings and docstrings in a `tests/` folder are refused.
- A string statement is refused when it holds only literals, operators, `not`, `await`, containers, subscripts and method calls, as in the TypeScript rule; bantam-sql refused only a bare string, bytes or f-string.
- In HTML and CSS, `/*! … */`, `prettier-ignore`, `@license` and `@preserve` comments are refused even with a link.

**Between the two rules**, by language: the directive words; the suppression syntax (` -- <reason>` against `  # <reason>`); no clause about naming `local/no-comments` in Python, since no comment can reach the twin; docstrings on public top-level functions and classes against doc comments before `export`; an f-string counts as a literal even when it names a variable, while a template with `${…}` does not; the twin also checks HTML and CSS and refuses notebooks; and each coverage test asks its own linter which files it skips.

## Review round 1

The independent review of `14aa5e4` ([review](https://github.com/KaneNguyen03/fair-copy/pull/1#pullrequestreview-6510436153)) passed with conditions: two Should-fix items in the Python twin and twelve notes. This round fixes S1, S2 and notes 1, 2, 6, 7, 10 and 12, and writes notes 4, 5, 8 and 10 into `docs/plan.md`. Notes 3, 9 and 11 need no change. Every probe with an odd file ran under `ulimit -v 4000000` and `timeout`.

**S1: a directive in a suppression's reason.** Each row was the whole of a new `batch/src/fair_copy_batch/probe.py`, run through the twin and the full `npm run lint`, first on `14aa5e4`, then with the fix. A control replaces the reason with prose.

| Probe                                                                                    | `14aa5e4`: twin / `lint` | Fixed: twin / `lint` | What Ruff did on `14aa5e4`                          |
| ---------------------------------------------------------------------------------------- | ------------------------ | -------------------- | --------------------------------------------------- |
| `import sys  # noqa: F401  # isort: skip_file`, then `import os  # noqa: F401  # reason` | 0 / 0                    | 1 / 1                | obeyed `isort: skip_file`: no `I001`                |
| control: `# the reason`                                                                  | 0 / 1                    | 0 / 1                | `I001 Import block is un-sorted or un-formatted`    |
| `import os,sys  # noqa: E401, F401, I001  # fmt: skip`                                   | 0 / 0                    | 1 / 1                | obeyed `fmt: skip`: `ruff format --check` 0         |
| control: `# the reason`                                                                  | 0 / 1                    | 0 / 1                | `1 file would be reformatted`                       |
| `# noqa: E501  # ruff: noqa: F401`, then `import os`                                     | 0 / 1                    | 1 / 1                | obeyed `ruff: noqa: F401`: only `RUF100`, no `F401` |
| control: `# the reason`                                                                  | 0 / 1                    | 0 / 1                | `RUF100` and `F401 'os' imported but unused`        |
| `import os  # noqa: F401  # noqa`                                                        | 0 / 0                    | 1 / 1                | nothing to report                                   |
| `import os  # noqa: F401  # pragma: no cover`                                            | 0 / 0                    | 1 / 1                | nothing to report                                   |
| `import os  # noqa: F401  # nosec`                                                       | 0 / 0                    | 1 / 1                | nothing to report                                   |
| `total: int = 'one'  # type: ignore[assignment]  # noqa: E501`                           | 0 / 1                    | 1 / 1                | `RUF100`                                            |
| `total: int = 'one'  # noqa: E501  # type: ignore[assignment]`                           | 0 / 1                    | 1 / 1                | `RUF100`                                            |

The twin now refuses a justified suppression whose reason matches a directive word. Its tests add these lines and three more: a directive after prose in the reason, the reason in upper case, and `# ty: ignore[…]` as the reason of a `# ruff: ignore[…]`.

**S2: newer type-checker ignores.** The directive words now include `basedpyright`, `pyrefly` and `ty` followed by `:`, and any word followed by `: ignore`, in any letter case. Each line below, with its link, after `total = 1`:

| Comment                                                     | `14aa5e4`: twin | Fixed: twin / `lint` |
| ----------------------------------------------------------- | --------------- | -------------------- |
| `# ty: ignore[unused-ignore-comment] <docs.astral.sh link>` | 0               | 1 / 1                |
| `# pyrefly: ignore <docs.python.org link>`                  | 0               | 1 / 1                |
| `# basedpyright: ignore <docs.python.org link>`             | 0               | 1 / 1                |
| `# Ty: Ignore <docs.astral.sh link>`                        | 0               | 1 / 1                |
| `# zuban: ignore <docs.python.org link>`                    | 0               | 1 / 1                |

**Failing first.** The new `tools/test_no_comments.py` run against the twin of `14aa5e4`: `22 failed, 134 passed`. The 22 are the eleven reason lines, eight S2 forms (the five above, `PYREFLY: IGNORE`, `BasedPyright: Ignore` and a file-level `# ty: strict`) and three unreadable files. With the fix: `157 passed`.

**Note 1: Python that no check reads.** A new test fails when git tracks or would add a file with a `.pyw` suffix, another letter case of `.py` or `.pyi`, or no such suffix and a Python shebang on its first line. It reads at most 256 bytes of a regular file and skips symlinks. Each plant held `total = 1  # narration` and was not added to git:

| Plant                                                | Twin | `ruff check` | pytest                                                                         |
| ---------------------------------------------------- | ---- | ------------ | ------------------------------------------------------------------------------ |
| `batch/src/fair_copy_batch/gui.pyw`                  | 0    | 0            | `FAILED test_finds_no_python_file_that_no_check_reads`; `1 failed, 155 passed` |
| `batch/src/fair_copy_batch/LOUD.PY`                  | 0    | 0            | the same                                                                       |
| `batch/run-job`, first line `#!/usr/bin/env python3` | 0    | 0            | the same                                                                       |

`AGENTS.md` rule 2 now names these, and `.htm`, `.svg` and `.scss`, as not checked.

**Note 2: git's exit code.** The Python coverage tests assert that `git ls-files` exits 0. With `GIT_DIR` set to a missing folder, `test_finds_no_tracked_python_file_under_a_path_that_git_ignores` passed on `14aa5e4` (`1 passed`) and now fails: `AssertionError: fatal: not a git repository`, `returncode=128`.

**Note 7: files the twin cannot read.** A file with a byte order mark, a Latin-1 file and a syntax error each give `<file>:1:1: Cannot check this file: save it as UTF-8 without a byte order mark, with valid syntax.` and exit 1, instead of a traceback. Three tests cover them.

**Notes 6, 10 and 12, documents.** `AGENTS.md` names the Python string forms that pass both checks. `AGENTS.md` and `README.md` say what the uv pin does: 0.13.13 or a later 0.13 release. `docs/plan.md` explains that the first draft's decision numbers differ from section 8's. The pull request body describes the changes to the rule's tests. The count in this log's green table is corrected.

**Notes 4, 5, 8 and 10, plan.** One sentence each in `docs/plan.md`: entry 4 adds the lint that keeps `core/` from importing other workspaces, React, Vite or a computed `import()`; entries 2 and 8 add a gate that refuses an image, a PDF or OCR text outside the signed-off list; Kane chooses a Python type checker before entry 5; and entry 2's lock for the model jobs must not break `uv sync --locked` on the ARM build machine.

**Gates after the round.** `npm run lint` 0, `npm run typecheck` 0, `npm run build` 0. Vitest `Tests 107 passed (107)`, and pytest `157 passed` under `ulimit -v 4000000`. `npm test` as a whole cannot run under that limit: Rolldown panics while it loads `vitest.config.ts` (`The global thread pool has not been initialized`, `Resource temporarily unavailable`). So Vitest, which reads no odd file, ran without it.

## Not verified

- The CI runners: the jobs run on `ubuntu-latest` (x64) with the newest Node 26 that `setup-node` resolves, and uv downloads CPython 3.12.16 there. Their results are in the "logs" comment, not here.
- Any operating system but Linux on ARM; the Python twin's notebook and git listing were not run on Windows.
- `# type: ignore[<code>]  # <reason>` is an allowed form, but this entry runs no Python type checker, so nothing reads it yet.
- Ruff also formats Python code blocks in Markdown files. No Markdown file here holds one, so `ruff format --check` passes over them unchanged; a later document with a Python block is formatted by Ruff, and `docs/plan.md` is not excluded from that.
