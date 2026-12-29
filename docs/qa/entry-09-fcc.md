# Entry 9: the FCC real-invoice slice

Plan entry 9 was to bring in 40 real US television-advertising invoices from the FCC's public files, with an exit of its own: if 40 could not be had, the slice and its clause leave the plan. The question was asked first, in a time box of one hour and at most 60 requests to the FCC's API. **The exit was taken**: none of 40 could be had through the FCC's API, the one door that allows it. None of the 40 was found; the one document found in another sample, Deepform's 2020 labels, answered its download with a redirect to a host whose `robots.txt` refuses all automated requests, and the API's own description names no other way to a file, so the search was stopped there. Branch `KaneNguyen03/fc-09-fcc` from `main` at `7dba762`. What was tried and what each door answered is kept in `docs/data/licences.md`.

## What was read first

- In the plan: entry 9, sections 3 and 4 with every line on the FCC, the visitor sentence, the risk table and section 10; `docs/schema.md` on the FCC; `AGENTS.md` rule 6.
- On 28 December 2026:
  - the FCC's [developer page](https://publicfiles.fcc.gov/developer) and the two API descriptions it loads (`json/opif-file-manager.json`, `json/opif-cdbs.json`);
  - the [API terms of service](https://www.fcc.gov/reports-research/developers/api-terms-service);
  - the site's [FAQ](https://publicfiles.fcc.gov/faq), for how long political files are kept;
  - the [Byrnes archive](https://github.com/alexbyrnes/FCC-Political-Ads): its README, `LICENSE` (CC0 1.0), `schema.tsv` and `invoice.tsv`;
  - [Project Deepform](https://github.com/project-deepform/deepform): its README, `LICENSE` (MIT), the list of `data/`, the 1,000 labelled documents of 2020 and the full 2020 manifest.

## The client

A script outside the repository, in Python's standard library, made every request:

- under the client name `generic-client/1.0`;
- at least 1.1 s apart;
- following no redirect;
- writing a line for each: time, address, status, `Location`, type, length and SHA-256.

Nothing of Kane's or of the machine was in a request. Reading the two repositories went unauthenticated.

| Host                        | Requests | What                                                                                                                                                                                                                           |
| --------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `publicfiles.fcc.gov`       | 60       | developer page (a redirect and the page), two API descriptions, FAQ, the TV station list (a wrong address and the list), 36 searches, 3 control searches, 3 folder calls that lacked a parameter, 10 file look-ups, 1 download |
| `www.fcc.gov`               | 3        | `robots.txt` (it allows `/developer/`), the terms (a redirect and the page)                                                                                                                                                    |
| `api.github.com`            | 4        | the two repositories, the Byrnes file list, Deepform's `data/`                                                                                                                                                                 |
| `raw.githubusercontent.com` | 8        | two READMEs, two licences, `schema.tsv`, `invoice.tsv`, two Deepform manifests                                                                                                                                                 |

- **Not asked:**
  - `files.fcc.gov` and DocumentCloud, as the brief forbids;
  - `stations.fcc.gov`: a DNS lookup only, which finds no address;
  - the Google Drive, Overview Docs and S3 copies that Deepform names.
- **The time box:** the 60 requests to the FCC's API ran from 15:39:24 to 15:45:25 UTC, about six minutes of the hour.

## The sample and the answers

- **The CC0 labels.** `invoice.tsv` of the Byrnes archive (11,821,739 bytes, SHA-256 `a5513df604e2cb13106ca65a15c85d0435b19fa600f7ed5985b0f7cc600fd34a`) holds 24,683 invoices.
  - 14,784 carry station, advertiser, order number and both flight dates. The seed `fcc-entry-9-2026-12-28` drew 40 of them.
  - They come from 36 stations; 38 fly in 2014 and 2 in 2012.
- **The stations.** The API's TV station list (2,314 stations) matched 36 of the 40 to a station under the label's call sign; 4 have none.
- **The documents.**
  - A search by order number within each of the 36 stations answered `"files":[],"folders":[]` every time.
  - A search for "Political" at three of the sampled stations found their political files (907, 723 and 1,739 files). Their years were 2017 to 2026; 2014 to 2026; and 2015 and 2017 to 2026.
  - So the search works, but an empty search does not prove a 2014 document gone: one station still keeps a 2014 folder.
- **The 2020 labels.** They are Deepform's, under the MIT licence of its repository, so they could be looked at.
  - The seed `fcc-entry-9-2020-2026-12-28` drew 10 of the 1,000 labelled documents.
  - The API's file look-up answered "Invalid File ID" for 9 and "File Found" for 1.
- **The download.** For the one file still there, the download address the manifest gives answered `302` with `Location: https://files.fcc.gov/download/…`, and the request stopped there.
  - `files.fcc.gov` says `User-Agent: *` and `Disallow: /` in its `robots.txt`, as read on 28 December 2026 when the entry was given out. It was not asked again.
  - The API's own description names no other way to a file, so the search was stopped there. The 36 searches by order number do not prove the documents gone.
- **How long a political file is kept,** at the source: the FAQ speaks of "the relatively short two-year retention period for political files". It lets stations delete documents "past their retention period", and says the old online file's documents were moved on 24 June 2016.

## What the terms say of what we would do

- **The developer page.** "Our APIs are free for use by anyone subject to your acceptance of the API usage terms and conditions", and "If you use our APIs, please indicate the source on your page."
- **The terms.**
  - "You may use any FCC API to develop a service or service to search, display, analyze, retrieve, view and otherwise 'get' information from FCC data."
  - The notice "This product uses the FCC Data API but is not endorsed or certified by the FCC".
  - The warranty that the use "will not infringe or misappropriate the intellectual property rights of any third party".
- **For what we would do,** fetch at build time, keep it uncommitted, score it and show only the figure: the terms allow it. What stops it is the robots of the host the one download led to.

## What moved

- **`docs/plan.md`:**
  - the FCC bullet of the changes since the first draft;
  - the visitor sentence: 270 documents become 230, and the FCC clause is gone;
  - the work size: 230 documents, about 265 test pages and 580 a pass, 10–39 runner-hours, 1.0–2.9 hours on the 4070;
  - the FCC row of the sources, marked dropped;
  - the FCC row of the intervals, removed with a note;
  - section 5;
  - entry 9 (the exit) and entries 10, 11, 12, 19 and 27;
  - the risk table and section 10.

  Each change carries its date.

- **`docs/data/licences.md`:** what was tried, when, and what each door answered, with two candidates, neither taken, as decided by the plan's coordinator on 29 December 2026: one is under a non-commercial licence, the other's PDFs carry no licence, and 9 of 10 drawn answer "Invalid File ID".
- **`docs/schema.md`:** the FCC note says that none is imported. The source `fcc` and the invented example stay.
- **`README.md`:** the line under "Not built yet".
- **Not changed:**
  - the mock-ups of entry 3, which still show an FCC block and the old sentence. Their screenshots are listed by hash, and the scorecard of entry 19 takes the sentence from the plan; a note at entry 19 says so.
  - the row of `AGENTS.md` rule 6 that names the FCC invoices as real documents.

## Privacy

- No document of the FCC was fetched. The one download answered with a redirect of 93 bytes, kept outside the repository.
- No label of a document, no order number, advertiser or file id is committed or quoted here. The seeds, the label files' sizes and hashes, and the counts make the samples again.
- The labels and the API's answers stay outside the repository.

## Gates

No new gate: nothing of a document is brought in, so the privacy gate learns nothing new. The runs of `npm run lint`, `npm run typecheck` and `npm test`, three times in a row on the final head, are in the pull request's logs comment.

## Not verified

- The `robots.txt` of `files.fcc.gov` and DocumentCloud's refusal were read when the entry was given out, not asked again here.
- Whether the 36 sampled 2014 documents still stand under other names in their stations' files: one station keeps a 2014 folder, and only a listing of each folder would tell. It would not change the exit, which rests on the one redirect and on the API's description naming no other way to a file.
- The `url` column of Byrnes's `polfile` table, which is in the database dumps and was not read; it points at `stations.fcc.gov`, which no longer resolves.
- Byrnes's contracts and orders, which were not sampled.
