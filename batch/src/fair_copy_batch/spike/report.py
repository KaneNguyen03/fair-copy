import json
import sys
from collections.abc import Callable
from pathlib import Path
from statistics import mean
from typing import Any

from fair_copy_batch.spike.cord import FIELDS
from fair_copy_batch.spike.scoring import wilson

RESULTS = Path("docs/qa/spike-1/results")
PAGES_PER_PASS = 660
SHARDS_PER_PASS = 20
BUDGET_HOURS = 40
Record = dict[str, Any]
WORDS = {
    "reader": "the true amount is nowhere in A's OCR",
    "rule": "A's OCR read the true amount, the rules chose another or none",
    "unread-value": "the value read is nowhere in A's OCR",
    "label-missing": "the label lacks the field, A and B agree on a keyword row",
    "label-sum": "the label's own amounts do not add up",
}


def rupiah(minor: int | None) -> str:
    return "none" if minor is None else f"{minor // 100:,}"


def truth_text(truth: list[int] | None) -> str:
    return "none" if truth is None else " or ".join(rupiah(value) for value in truth)


def described(test: str) -> str:
    if test.startswith("wrong-row:"):
        return f"equals the label's `{test.removeprefix('wrong-row:')}`"
    return WORDS[test]


def table(header: list[str], rows: list[list[str]]) -> str:
    lines = ["| " + " | ".join(header) + " |", "|" + " --- |" * len(header)]
    lines += ["| " + " | ".join(row) + " |" for row in rows]
    return "\n".join(lines)


def quality(receipts: list[Record]) -> str:
    rows = []
    for field in FIELDS:
        row = [field]
        for extractor in ("a", "b"):
            right = sum(r["fields"][field][f"{extractor}_right"] for r in receipts)
            low, high = wilson(right, len(receipts))
            row += [f"{right} of {len(receipts)}", f"{low:.0%} to {high:.0%}"]
        labelled = [
            r
            for r in receipts
            if r["fields"][field]["truth"] is not None
            or "truth" in r["fields"][field].get("withheld", [])
        ]
        for extractor in ("a", "b"):
            right = sum(r["fields"][field][f"{extractor}_right"] for r in labelled)
            row.append(f"{right} of {len(labelled)}")
        rows.append(row)
    header = [
        "Field",
        "A right",
        "A, Wilson 95%",
        "B right",
        "B, Wilson 95%",
        "A where labelled",
        "B where labelled",
    ]
    return table(header, rows)


def misses(receipts: list[Record]) -> str:
    rows = []
    for receipt in sorted(receipts, key=lambda r: r["id"]):
        for field in FIELDS:
            entry = receipt["fields"][field]
            for extractor in ("a", "b"):
                if entry[f"{extractor}_right"]:
                    continue
                tests = entry[f"{extractor}_tests"]
                withheld = entry.get("withheld", [])
                rows.append(
                    [
                        f"`{receipt['id']}`",
                        field,
                        extractor.upper(),
                        "withheld"
                        if "truth" in withheld
                        else truth_text(entry["truth"]),
                        "withheld"
                        if extractor in withheld
                        else rupiah(entry[extractor]),
                        "; ".join(described(test) for test in tests)
                        or "none of the tests",
                    ]
                )
    return table(["Receipt", "Field", "By", "Label", "Read", "Tests that hold"], rows)


def receipt_speed(receipts: list[Record]) -> str:
    rows = []
    for name, key in (("A, OCR", "a_seconds"), ("B, whole receipt", "b_seconds")):
        values = [r[key] for r in receipts]
        rows.append(
            [
                name,
                f"{mean(values) / 60:.2f}",
                f"{min(values) / 60:.2f} to {max(values) / 60:.2f}",
            ]
        )
    return table(["Step", "Mean min a receipt", "Range"], rows)


def receipts_of(root: Path, prefix: str) -> list[Record]:
    shards = [
        json.loads(path.read_text())
        for path in sorted(root.glob(f"{prefix}-*/cord-*-[0-9].json"))
    ]
    return [receipt for shard in shards for receipt in shard["receipts"]]


def fatura_runs(root: Path) -> list[Record]:
    runs = []
    for folder in sorted(root.glob("*fatura-run-*")):
        run = json.loads((folder / "fatura.json").read_text())
        run["label"] = folder.name
        for name in ("runner", "install", "models-fetch", "fatura-fetch"):
            run[name] = json.loads((folder / f"{name}.json").read_text())
        runs.append(run)
    return runs


STEPS = (
    ("A, OCR: PP-OCRv5 mobile detection and recognition", "a_ocr_seconds"),
    ("A: PP-StructureV3 tables, OCR inside", "a_table_seconds"),
    ("B: whole page", "b_whole"),
    ("B: crops, summed per page", "b_crops_seconds"),
)


def page_minutes(page: Record, key: str) -> float:
    value = page[key]["seconds"] if key == "b_whole" else page[key]
    return float(value) / 60


def step_minutes(run: Record, key: str) -> float:
    return mean(page_minutes(page, key) for page in run["pages"])


def speed(runs: list[Record]) -> str:
    rows = []
    for name, key in STEPS:
        row = [name]
        for run in runs:
            pages = [page_minutes(page, key) for page in run["pages"]]
            row.append(f"{mean(pages):.2f} ({min(pages):.2f} to {max(pages):.2f})")
        row.append(f"{max(step_minutes(run, key) for run in runs):.2f}")
        rows.append(row)
    header = ["Step", *(f"`{run['label']}`: mean (pages)" for run in runs)]
    return table([*header, "Slowest"], rows)


def once(runs: list[Record]) -> str:
    items: tuple[tuple[str, Callable[[Record], object]], ...] = (
        (
            "Install A from the lock, no package cache",
            lambda r: r["install"]["install_seconds"],
        ),
        (
            "Fetch the model files (38 files, 3.0 GB)",
            lambda r: r["models-fetch"]["seconds"],
        ),
        ("Fetch FATURA from Zenodo (691 MB)", lambda r: r["fatura-fetch"]["seconds"]),
        ("Load A's OCR pipeline", lambda r: r["a_ocr_load_seconds"]),
        ("Load PP-StructureV3", lambda r: r["a_tables_load_seconds"]),
        (
            "Load B: start `llama-server` until `/health` answers",
            lambda r: r["b_load_seconds"],
        ),
        (
            "B's first token: a one-token text request",
            lambda r: r["b_first_token_seconds"],
        ),
    )
    rows = [
        [name, *(f"{float(str(read(run))):.1f}" for run in runs)]
        for name, read in items
    ]
    cached = ["Model files from the Actions cache"] + [
        "yes" if run["models-fetch"]["fetched"] == 0 else "no, downloaded"
        for run in runs
    ]
    header = ["Seconds", *(f"Run {n}" for n in range(1, len(runs) + 1))]
    return table(header, [*rows, cached])


def read_json(path: Path) -> Record:
    loaded: Record = json.loads(path.read_text())
    return loaded


def cold_fetch(root: Path) -> str:
    rows = [
        [
            f"`{folder.name}`",
            read_json(folder / "runner.json")["cpu"],
            f"{read_json(folder / 'models-fetch.json')['seconds']:.1f}",
            f"{read_json(folder / 'install.json')['install_seconds']:.1f}",
        ]
        for folder in sorted((root / "cold-fetch").glob("*"))
    ]
    header = ["Run, empty cache", "CPU", "Fetch 38 model files, s", "Install A, s"]
    return table(header, rows)


def first_token_per_page(runs: list[Record]) -> str:
    rows = []
    for number, run in enumerate(runs, 1):
        waits = [
            (page["b_whole"]["seconds"] - page["b_whole"]["predicted_ms"] / 1000) / 60
            for page in run["pages"]
        ]
        tokens = [page["b_whole"]["prompt_tokens"] for page in run["pages"]]
        crops = [len(page["b_crops"]) for page in run["pages"]]
        rows.append(
            [
                f"Run {number}",
                f"{mean(waits):.2f} ({min(waits):.2f} to {max(waits):.2f})",
                f"{min(tokens)} to {max(tokens)}",
                f"{min(crops)} to {max(crops)}",
                run["runner"]["cpu"],
            ]
        )
    header = [
        "",
        "B, min to first token a page",
        "Prompt tokens a page",
        "Crops a page",
        "CPU",
    ]
    return table(header, rows)


def budget_row(name: str, minutes: float, setup: float) -> list[str]:
    hours = PAGES_PER_PASS * minutes / 60 + SHARDS_PER_PASS * setup / 60
    verdict = "within" if hours <= BUDGET_HOURS else "over"
    return [name, f"{minutes:.2f}", f"{hours:.1f}", verdict]


def budget(runs: list[Record], setup: float, receipts: list[Record]) -> str:
    rows = [
        budget_row(
            f"{name}, FATURA pages", max(step_minutes(r, key) for r in runs), setup
        )
        for name, key in STEPS
    ]
    if receipts:
        for name, key in (("A, OCR", "a_seconds"), ("B: whole page", "b_seconds")):
            minutes = mean(r[key] for r in receipts) / 60
            rows.append(budget_row(f"{name}, CORD dev receipts", minutes, setup))
    header = ["Step, at the speed of", "Min a page", "Runner-hours a pass"]
    return table([*header, f"Against {BUDGET_HOURS}"], rows)


def setup_minutes(runs: list[Record]) -> float:
    return float(
        max(
            (
                run["install"]["install_seconds"]
                + run["models-fetch"]["seconds"]
                + run["a_ocr_load_seconds"]
                + (run["a_tables_load_seconds"] or 0)
                + run["b_load_seconds"]
            )
            / 60
            for run in runs
        )
    )


def sections(root: Path) -> dict[str, str]:
    runs = fatura_runs(root)
    found = {
        "speed": speed(runs),
        "once": once(runs),
        "speed-extra": speed(fatura_runs(root / "extra")),
        "cold-fetch": cold_fetch(root),
        "first-token": first_token_per_page(runs),
        "budget": budget(runs, setup_minutes(runs), receipts_of(root, "cord-dev")),
    }
    for prefix in ("cord-train-v1", "cord-train-v2"):
        found[f"{prefix}-quality"] = quality(receipts_of(root, prefix))
    dev = receipts_of(root, "cord-dev")
    found["cord-dev-quality"] = quality(dev)
    found["cord-dev-speed"] = receipt_speed(dev)
    found["cord-dev-misses"] = misses(dev)
    return found


def main(arguments: list[str]) -> int:
    root = Path(arguments[0]) if arguments else RESULTS
    for name, text in sections(root).items():
        print(f"<!-- {name} -->\n\n{text}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
