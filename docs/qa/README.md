# QA logs

Test logs, one per plan entry. Each entry adds `entry-NN-<name>.md` with the commands it ran, their results, every new gate shown failing once on a planted fault, and anything not verified. Logs name no machine, private address or absolute local path.

- [entry-01-scaffold.md](entry-01-scaffold.md): plan entry 1, the scaffold and CI.
- [entry-02-spike.md](entry-02-spike.md): plan entry 2, the commands, gates and privacy checks of the spike.
- [entry-03-design.md](entry-03-design.md): plan entry 3, the design brief and mock-ups: the checks, the planted faults and every screenshot looked at.
- [entry-04-schema.md](entry-04-schema.md): plan entry 4, the schema, the normalisers and the validators.
- [entry-05-generator.md](entry-05-generator.md): plan entry 5, the generator: packages, mypy over the spike, the attack over 200 seeds and the planted faults, and the second round after the two reviews.
- [entry-06a-english-papers.md](entry-06a-english-papers.md): plan entry 6a, the other English papers: the look-ups, the attack over 200 seeds of each paper and the planted faults.
- [entry-06b-vietnamese-papers.md](entry-06b-vietnamese-papers.md): plan entry 6b, the Vietnamese papers and HI-1 to HI-6: the law and look-ups, the attack over 200 seeds of each layout, the planted faults and the pages read aloud.
- [entry-07-damage.md](entry-07-damage.md): plan entry 7, the damage: the packages, the second copies, the settings by looking, the rule against the eye, the faults the attacks found, the hashes on six processor types, the shares and cost on the runner, the planted faults and the contact sheet.
- [entry-08-public-data.md](entry-08-public-data.md): plan entry 8, the public data: how CORD and FATURA were fetched, the mapping, the counts, what the labels get wrong, the gate and the attacks.
- [entry-09-fcc.md](entry-09-fcc.md): plan entry 9, the FCC slice: the question asked through the FCC's API in 60 requests, what each door answered, the exit and what moved in the plan.
- [entry-10-golden.md](entry-10-golden.md): plan entry 10, the golden set: the commands, what the draws found, the twelve planted faults, the departures and the gates.
- [entry-11-metrics.md](entry-11-metrics.md): plan entry 11, the metrics: the commands, the thirty expectations and the broken scorers, the made readers, the spike and NotaBench scored again, the planted faults, the departures and the runs.
- [entry-12-compare.md](entry-12-compare.md): plan entry 12, `compare`, the empty and oracle baselines and the rule mapper: the closing review's conditions, the commands, the broken comparisons, the planted faults and the looks.
- [entry-13-extractor-a.md](entry-13-extractor-a.md): plan entry 13, extractor A's run: the order of the work with its times, the commands, the runs on GitHub, the planted faults, the forty by eye and the looks.
- [entry-14-extractor-b.md](entry-14-extractor-b.md): plan entry 14, extractor B's run: the order of the work with its times and runner-hours, the void run, what changed after the freeze, the commands, the planted faults, the forty by eye and the looks.
- [entry-15-merge.md](entry-15-merge.md): plan entry 15, merge, confidence and calibration: the order of the work with its commits, the commands, the one look at test as it came out, the sub-items by receipt, and each new gate failing once on a planted fault.
- [entry-16-reconcile.md](entry-16-reconcile.md): plan entry 16, the reconciliation engine: the order of the work with its commits, the commands, entry 10's broken engines on calibration's records, two readings from outside and what moved after each, each new gate failing once on a planted fault, the look at test rehearsed, the way of a missed gate walked, and the look itself.
- [entry-17-guard.md](entry-17-guard.md): plan entry 17, the guard: the order of the work with its commits, the trial with the jobs' own decoder on a runner, what was wrong on the way, each rule failing once on a planted fault, the ten files of another hand, and the count of threshold 6.
- [entry-18-screens.md](entry-18-screens.md): plan entry 18, the queue and the review, in its two halves: the order of the work with its commits, the commands, what the tests hold, what was wrong on the way, each new gate failing once on a planted fault, and what is not verified.
- [entry-19-scorecard.md](entry-19-scorecard.md): plan entry 19, the scorecard: the six notes of the last review of the two screens, the commands, what the tests hold of the page, what was wrong on the way, each gate failing once on a planted fault, and what is not verified.
- [entry-20-gallery.md](entry-20-gallery.md): plan entry 20: what one reader alone could let pass, with the order of the work and the second count by other code; the paper of "how it works" and its two frozen readings; the papers and "how it works", with the commands, what was wrong on the way, each gate failing once on a planted fault, and what is not verified.
- [entry-26b-additions.md](entry-26b-additions.md): plan entry 26b, a receipt's additions: the order of the work with its commits, the two forms of the rule that fell, calibration's count, the second count from the labels, each rule failing once on a planted fault, and the one look at test as it came out.
- [spike-1.md](spike-1.md): plan entry 2, the spike's pass lines, rules, results and verdict; its tables come from `spike-1/results/`.

`privacy-signoff.md` does not exist yet. Kane creates it at Gate P, listing each real-document image he signs off (`AGENTS.md` rule 6). `tools/privacy_gate.py` reads it: each signed-off file is one table row holding the file's path in backticks and its SHA-256 in lower-case hex, so a file whose bytes change after the sign-off is refused again.
