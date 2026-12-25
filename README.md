# Fair Copy

Fair Copy will read messy invoices and receipts into validated data, check them against suppliers and purchase orders, and send doubtful fields to a person to review. Every quality figure will be scored field by field on a frozen test set and reported separately for each source, so real documents are never mixed with synthetic ones. Models will run as batch jobs on GitHub's free runners; everything after them is deterministic TypeScript that runs in CI and in the browser.

## Status

Nothing is built or measured yet. This repository holds the scaffold only: npm workspaces for the core, the evaluation and the site (one placeholder page), a Python project for the batch jobs, strict TypeScript, linting with a no-comments rule in both languages, formatting, tests and CI. There is no schema, data, model, OCR or deployment, and no accuracy figure. The build plan is [docs/plan.md](docs/plan.md); its section 7 lists the entries in order.

## Run the checks

Needs Node 26 with npm, and uv 0.13.13 or a later 0.13 release. From the repository root:

```sh
npm ci
uv sync --locked
npm run lint
npm run typecheck
npm test
```

[AGENTS.md](AGENTS.md) describes the layout, the commands and the rules every change follows. [docs/README.md](docs/README.md) indexes the documents.

## Licence

MIT; see [LICENSE](LICENSE).
