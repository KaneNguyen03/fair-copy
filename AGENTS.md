# AGENTS.md

Fair Copy reads messy invoices and receipts into validated data, checks them against suppliers and purchase orders, and sends doubtful fields to a person.
Every quality figure is scored field by field and per source on a frozen test set.
Models run as batch jobs on GitHub's free runners and write predictions as JSON; everything after them is deterministic TypeScript that runs in CI and in the visitor's browser.
It is built one plan entry at a time: [docs/plan.md](docs/plan.md), section 7, lists the entries.
All documents are indexed in [docs/README.md](docs/README.md).

## Layout

The TypeScript side is a set of npm workspaces; the Python side is a uv workspace. Each part is a placeholder until its plan entry builds it.

- `core/`: `@fair-copy/core`, the deterministic pipeline after the model boundary (plan section 2): the schema types, normalisers, validators, merge, calibration and reconciliation. It runs in CI and in the browser, so it imports no DOM API and no Node API. Its `tsconfig.json` gives it only the ES2023 library and no ambient types, so `tsc -b` fails on `document`, `process` or a `node:` import there.
- `evals/`: `@fair-copy/evals`, the metrics, intervals, baselines and `compare`, which recompute every figure from committed predictions with no model running (plan section 4).
- `site/`: the static site, built with Vite and React to `site/dist/`. Today it is one placeholder page; `site/build.test.ts` builds it.
- `batch/`: `fair-copy-batch`, the Python project for the batch jobs: the guard, pages, extractors A and B, the generator and the degradation pipeline. Source in `batch/src/fair_copy_batch/`, tests in `batch/tests/`. uv does not install it as a package; pytest puts `batch/src` on the path. Entry 2 decides whether the model jobs join this lock or keep their own.
- `eslint-rules/`: the ESLint rule `local/no-comments` and its tests.
- `tools/`: `no_comments.py`, the same check for Python, HTML and CSS, and its tests.
- `docs/`: every document. `docs/qa/` holds the test logs.
- The root holds the npm workspace list, scripts and pinned development dependencies (`package.json`, `package-lock.json`), the shared strict compiler options (`tsconfig.base.json`), the project references (`tsconfig.json`, and `tsconfig.tools.json` for the Node-side configuration and tests), the two ESLint configurations, `vitest.config.ts`, the uv workspace with the Ruff and pytest settings (`pyproject.toml`, `uv.lock`, `.python-version`) and CI (`.github/workflows/ci.yml`).

Each npm workspace has a `package.json` named `@fair-copy/<workspace>` and a `tsconfig.json` that extends `tsconfig.base.json` and is listed in the root `tsconfig.json`. A library workspace exports `src/index.ts`.

## Commands

Use Node 26 with npm, and uv 0.13 (CI uses 0.13.13; `pyproject.toml` refuses any other minor version). uv runs Python 3.12.16 from `.python-version` and downloads it if it is missing. From the repository root:

- Install: `npm ci` and `uv sync --locked`.
- Lint: `npm run lint`. It runs ESLint, then ESLint again with only `local/no-comments` and inline configuration ignored, then `prettier --check`, `ruff check`, `ruff format --check` and `tools/no_comments.py`. Fix formatting with `npm run format`.
- Type-check: `npm run typecheck`. It runs `tsc -b`, then `ruff check --select ANN`. This entry installs no Python type checker, so the Python half checks only that every function, argument and return value is annotated.
- Test: `npm test`. It runs Vitest, then pytest. The site test builds the placeholder page.
- Build the site: `npm run build`.

Each CI job runs `npm ci`, `uv sync` with `UV_LOCKED=1`, and one script: `lint` runs `npm run lint`, `types` runs `npm run typecheck`, and `test` runs `npm test`. Each covers both languages.

Pin every dependency to an exact version, and commit `package-lock.json` and `uv.lock` with it. `npm ci` and `UV_LOCKED=1` fail on a stale lock.

## Rules for every pull request

1. One plan entry per pull request. Build exactly that entry.
2. No code comments. Make the code say it through names, types and structure. `npm run lint` fails on any comment outside the keep list below.
   - The boundary of the check:
     - Checked: every `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts` and `.tsx` file, `.d.ts` included, by the ESLint rule `local/no-comments` (`eslint-rules/no-comments.ts`). It runs in its own pass (`eslint.no-comments.config.js`) that ignores inline configuration, so no comment can switch it off. The main ESLint pass reports an unused disable directive or an unused inline config as an error.
     - Checked: every `.py` and `.pyi` file, and the comments in `.html` (`<!-- -->`) and `.css` (`/* */`) files, by `tools/no_comments.py`. It reads every file git tracks or would add, and refuses any `.ipynb` file.
     - Excluded, and only these paths: ESLint skips `node_modules/`, the build output `site/dist/` and the Python environment `.venv/`; Ruff skips what git ignores and its default folders. Two coverage tests close the gap. `eslint-rules/no-comments.test.ts` fails when ESLint skips a source file that git tracks or would add, and `tools/test_no_comments.py` does the same for Ruff and Python files. Both fail when git tracks a source file under a path that `.gitignore` ignores, even when it was added with `git add -f`.
     - Not checked: Markdown, JSON and JSON with comments (`tsconfig*.json`), YAML, TOML, shell files, and `<script>` or `<style>` inside HTML. An entry that adds such files with code in them either extends the check to them or keeps them free of comments.
     - Left to the reviewer's eye: whether a plain comment kept by its link states a rule of a dependency, platform, vendor or protocol (narration, a JSX comment or commented-out code that carries an allowed link passes lint); the wording of a doc comment, a docstring and a suppression's reason; that a block `eslint-disable` is closed by its `eslint-enable`, and a `# ruff: disable[…]` by its `# ruff: enable[…]`; a string passed to a function, assigned to a name (`_ = """…"""`), cast with `as` or tagged (`String.raw`), or used as the test of a statement such as `if ("…") { … }`; JSX used as a statement; an environment docblock in the middle of a plain comment kept by its link, which Vitest reads anywhere in a file as `@vitest-environment` or `@jest-environment` (only the `node` environment is installed today); a project's own `.d.ts` files, which `tsc` does not type-check because `skipLibCheck` is on; and comments in the file types not checked.
     - `npm run typecheck` on its own still honours `@ts-ignore` and `@ts-nocheck`; only the `lint` job refuses them.
   - Both checks sort each comment into exactly one kind, in this order, and apply only that kind's rule. A link never keeps a directive, a licence comment or a doc comment.
     1. Tool directive.
        - TypeScript and JavaScript: a shebang, a `/*! … */` block, a `///` comment, a comment that mentions `@ts-` or `@jsx` anywhere and in any letter case, as TypeScript reads pragma names, or a comment with a line that starts with `eslint`, `global`, `globals`, `exported`, `jshint`, `jslint`, `istanbul`, `c8`, `v8`, `prettier-ignore`, `@vitest-environment`, `@vite-ignore`, `@flow`, `@license`, `@preserve`, `#__`, `@__` or `webpack`. Allowed only in these exact forms, each with a reason and never naming `local/no-comments`: `// eslint-disable-next-line <rules> -- <reason>`, `// eslint-disable-line <rules> -- <reason>`, `/* eslint-disable <rules> -- <reason> */` with its `/* eslint-enable <rules> */`, and `// @ts-expect-error <reason>`. Separate rule names with `, `. Every other directive is refused outright: a blanket `eslint-disable` or `eslint-enable`, any `/* eslint … */` inline config, `eslint-env`, `global`, `exported`, `@ts-ignore` (write `// @ts-expect-error <reason>`), `@ts-nocheck`, `@ts-check`, triple-slash directives (use `types` in `tsconfig.json`), `prettier-ignore`, `@vitest-environment` (use `test.projects` in `vitest.config.ts`), JSX pragmas, coverage hints, bundler annotations, shebangs and `/*!` blocks.
        - Python: a shebang on line 1, or a comment that mentions anywhere, in any letter case, `noqa`, `type:`, `pragma`, `nosec`, `coding:` or `coding=`, `-*-`, `pyre-`, or one of `fmt`, `yapf`, `isort`, `ruff`, `flake8`, `mypy`, `pyright`, `pylint` and `pytype` followed by `:`. Allowed only in these exact forms, with the keywords in lower case and the reason after two spaces and a second `#`: `# noqa: <codes>  # <reason>`, `# ruff: ignore[<codes>]  # <reason>`, `# ruff: disable[<codes>]  # <reason>` with its `# ruff: enable[<codes>]`, and `# type: ignore[<code>]  # <reason>`. Separate codes with `, `. Every other directive is refused outright: a blanket `# noqa`, `# ruff: noqa`, `# flake8: noqa`, `# ruff: file-ignore[…]`, a bare `# type: ignore`, type comments, `# mypy: …`, `# fmt: off`, `# fmt: on`, `# fmt: skip`, `# yapf: …`, `# isort: …`, `# pragma: no cover`, `# nosec`, `# pylint: …`, `# pyright: …`, coding cookies and shebangs (run a script with `uv run python <file>`).
        - HTML and CSS: a comment that starts with `!`, or has a line that starts with `prettier-ignore`, `@license` or `@preserve` in any letter case. All are refused.
     2. Licence comment: its first line starts with `SPDX-License-Identifier` or `Copyright`. Kept only in the leading comment block of a file, and only if every line is exactly `SPDX-License-Identifier: MIT`, `SPDX-License-Identifier: Apache-2.0`, or `Copyright`, an optional `(c)`, a year or a range of years, and `Kane Nguyen`, the holder in `LICENSE`, with nothing after it.
     3. Doc comment.
        - `/** … */`: kept only directly before `export` with a declaration, or before `export default`, and never in a test file (`*.test.*`, `*.spec.*`, `*.test-d.*`, or a file under `__tests__/`).
        - A Python docstring: kept only as the first statement of a public (no leading underscore) top-level function or class, never empty, and never in a test module (`test_*.py`, `*_test.py`, `conftest.py`, or a file under a `tests/` folder). Module docstrings and method docstrings are refused.
     4. Plain comment, which is every other comment: kept only if it holds a link as a whole whitespace-separated token `https://<host>/<path>`, where the host is exactly one of `documentationHosts` in `eslint-rules/no-comments.ts`: the documentation of the tools and platform in use, the RFC Editor and the IETF Datatracker. `tools/no_comments.py` holds the same list as `documentation_hosts`, and a test fails when the two differ. Add a host to both when a new dependency needs one. On GitHub, only an issue or pull request of this repository counts: `https://github.com/KaneNguyen03/fair-copy/issues/<number>` or `/pull/<number>`, with at most an `#issuecomment-<number>` or `#pullrequestreview-<number>` fragment.
   - A statement used as a comment counts as a comment.
     - TypeScript and JavaScript: an expression statement that holds a string or template literal and nothing else but literals, operators, `void`, `typeof`, `await` and member calls on them, such as `"…";`, `void "…";` or `` `…`.trim(); ``.
     - Python: an expression statement that holds a string, f-string or bytes literal and nothing else but literals, operators, `not`, `await`, containers, subscripts and method calls on them, such as `"…"`, `f"…"`, `("…", 0)` or `"…".strip()`. An f-string counts as a literal even when it names a variable.
3. Title: `type(scope): subject`. Body: at most 40 lines, with these `##` headings in this order, empty ones dropped: `Why`, `What changed`, `Scope`, `Tradeoffs`, `Blast Radius`, `Verification`. Put long logs in one pull request comment named "logs" and link it.
4. Nothing internal in public: no private server address or port, private link, machine name, absolute path of a local machine or credential in code, a commit message, a pull request, a comment or a saved log. Every pushed commit is public for good.
5. Keep the evidence in `docs/qa/`: each entry adds `docs/qa/entry-NN-<name>.md` with the commands it ran and their results, and shows every new gate failing once on a planted fault.
6. No image, scan or OCR text of a real document is committed before Kane has signed it off in `docs/qa/privacy-signoff.md`, which lists each file he signed off (plan section 5). A public repository's history cannot be taken back.
   - Real documents are the CORD receipts, the FCC invoices, Kane's own receipts, and the photographs and scans of printed invoices (plan section 4).
   - Fetch real-document files by hash into `data/fetched/`. Keep Kane's photographs and scans that wait for redaction or sign-off in `data/unreviewed/`. Keep raw batch output, OCR text included, in `batch/runs/`. `.gitignore` ignores all three folders; never add a file from them with `git add -f`.
   - Predictions committed for real documents hold field values and confidence features only, never raw OCR text.
7. CI runs the jobs `lint`, `types` and `test`. All three must pass. The plan's default is that `main` also requires a `qa-review` status, which the coordinator sets after an independent review, and that the coordinator bot merges; until a protection rule on `main` enforces it, this rule does.
