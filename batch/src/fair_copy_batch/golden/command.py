import argparse
import json
from pathlib import Path

from fair_copy_batch.golden import cases, readable, sealed, sets, trivial


def label_fields(items: list[dict[str, object]]) -> dict[str, dict[str, int]]:
    counts: dict[str, dict[str, int]] = {}
    for item in items:
        if item["source"] not in ("cord", "fatura") or item["split"] == "dev":
            continue
        folder = sets.IMPORTED / str(item["source"]) / str(item["split"])
        truth = json.loads((folder / f"{item['id']}.json").read_text())
        cell = counts.setdefault(f"{item['source']} | {item['split']}", {})
        for name, value in truth["fields"].items():
            if value.get("status") == "read":
                cell[name] = cell.get(name, 0) + 1
        for row in truth["lineItems"].get("rows", []):
            for name, value in row.items():
                if name != "at" and value.get("status") == "read":
                    key = f"lineItems.{name}"
                    cell[key] = cell.get(key, 0) + 1
    return {name: dict(sorted(cell.items())) for name, cell in sorted(counts.items())}


def made() -> None:
    items, truths = sets.all_sets()
    sets.written_json(sets.OUT / "sets.json", items)
    sealed.written(items)
    plan = cases.case_plan(items, truths)
    sets.written_json(sets.OUT / "cases.json", plan)
    seed = sets.ROOT / "db" / "seed.sql"
    seed.parent.mkdir(parents=True, exist_ok=True)
    seed.write_text(cases.seed_sql(items, truths, plan), encoding="utf-8")
    sets.written_json(sets.OUT / "fields.json", label_fields(items))
    sets.written_json(sets.OUT / "trivial.json", trivial.figures(items, truths))
    counts: dict[str, int] = {}
    for item in items:
        key = f"{item['source']} {item['split']}"
        counts[key] = counts.get(key, 0) + 1
    print(json.dumps(counts, indent=1))


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.golden")
    parser.add_argument(
        "step",
        nargs="?",
        default="make",
        choices=("make", "open-sealed", "readability", "merge"),
    )
    parser.add_argument("--reason", default="")
    parser.add_argument("--shard", type=int, default=0)
    parser.add_argument("--of", type=int, default=1)
    parser.add_argument("--out", type=Path, default=Path("shard-0.json"))
    parser.add_argument("--folder", type=Path, default=Path("."))
    options = parser.parse_args(arguments)
    if options.step == "open-sealed":
        return sealed.opened(options.reason)
    if options.step == "readability":
        found = readable.shard(options.shard, options.of)
        options.out.write_text(json.dumps(found, ensure_ascii=False) + "\n")
        print(f"{len(found)} damaged documents")
        return 0
    if options.step == "merge":
        sets.written_json(
            sets.OUT / "readability.json", readable.merged(options.folder)
        )
        return 0
    made()
    return 0
