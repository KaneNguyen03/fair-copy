import argparse
import json
from pathlib import Path

from fair_copy_batch.golden import cases, keys, readable, sealed, sets, trivial


def label_fields(items: list[dict[str, object]]) -> dict[str, dict[str, int]]:
    counts: dict[str, dict[str, int]] = {}
    kept = {str(item["id"]) for item in sealed.unsealed(items)}
    for item in items:
        if item["source"] not in ("cord", "fatura") or item["split"] == "dev":
            continue
        folder = sets.IMPORTED / str(item["source"]) / str(item["split"])
        truth = json.loads((folder / f"{item['id']}.json").read_text())
        names = [f"{item['source']} | {item['split']}"]
        if item["split"] == "test" and str(item["id"]) in kept:
            names.append(f"{item['source']} | test without the sealed")
        for cell in (counts.setdefault(name, {}) for name in names):
            for name, value in truth["fields"].items():
                if value.get("status") == "read":
                    cell[name] = cell.get(name, 0) + 1
            for row in truth["lineItems"].get("rows", []):
                for name, value in row.items():
                    if name != "at" and value.get("status") == "read":
                        key = f"lineItems.{name}"
                        cell[key] = cell.get(key, 0) + 1
    return {name: dict(sorted(cell.items())) for name, cell in sorted(counts.items())}


def distinct_values(
    items: list[dict[str, object]], truths: dict[str, dict[str, object]]
) -> dict[str, dict[str, int]]:
    seen: dict[str, list[str]] = {}

    def add(name: str, value: dict[str, object]) -> None:
        if value.get("status") == "read":
            shown = value.get("value", value.get("text"))
            seen.setdefault(name, []).append(
                json.dumps(shown, ensure_ascii=False, sort_keys=True)
            )

    for item in items:
        if item["source"] != "generated" or item["split"] != "test":
            continue
        truth = truths[str(item["id"])]
        fields = truth["fields"]
        rows = truth["lineItems"]
        assert isinstance(fields, dict) and isinstance(rows, dict)
        for name, value in fields.items():
            add(name, value)
        for row in rows.get("rows", []):
            for name, value in row.items():
                if name != "at":
                    add(f"lineItems.{name}", value)
    return {
        name: {"values": len(values), "distinct": len(set(values))}
        for name, values in sorted(seen.items())
    }


def made() -> None:
    items, truths = sets.all_sets()
    sets.written_json(sets.OUT / "sets.json", items)
    sealed.written(items)
    keys.written(items, truths)
    for split, cases_file, seed_file in (
        ("test", "cases.json", "seed.sql"),
        ("dev", "cases-dev.json", "seed-dev.sql"),
    ):
        plan = cases.case_plan(items, truths, split)
        sets.written_json(sets.OUT / cases_file, plan)
        seed = sets.ROOT / "db" / seed_file
        seed.parent.mkdir(parents=True, exist_ok=True)
        seed.write_text(cases.seed_sql(items, truths, plan, split), encoding="utf-8")
    sets.written_json(sets.OUT / "fields.json", label_fields(items))
    sets.written_json(sets.OUT / "distinct.json", distinct_values(items, truths))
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
