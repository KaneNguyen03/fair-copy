import argparse
import json
from collections import Counter, defaultdict
from typing import Any

from fair_copy_batch.generator.truth import ROOT, fill
from fair_copy_batch.golden import keys
from fair_copy_batch.public.cord import CELL_OF, LANGUAGE, SPLIT_OF, line_value
from fair_copy_batch.public.drafts import draft

LABELS = ROOT / "data" / "fetched" / "cord"
OUT = ROOT / "evals" / "additions"
FILES = {"calibration": "validation-*.json", "test": "test-*.json"}
NUMBERS = {
    "menu.sub.cnt": "quantity",
    "menu.sub.unitprice": "unitPrice",
    "menu.sub.price": "amount",
}
DISCOUNT = "menu.sub.discountprice"
MOST_RUPIAH = 100_000_000
WITHHELD = {"status": "read", "text": "withheld", "value": None}
Label = dict[str, Any]
Cells = dict[str, dict[str, Any]]
Texts = dict[str, set[str]]


class OtherKeyError(Exception):
    pass


def identifier_of(row: Label) -> str:
    return f"cord-{row['meta']['split']}-{int(row['meta']['image_id']):04d}"


def texts_of(row: Label) -> tuple[list[int], dict[tuple[int, int], Texts]]:
    items: list[int] = []
    additions: dict[tuple[int, int], Texts] = defaultdict(lambda: defaultdict(set))
    for line in row["valid_line"]:
        category, item = str(line["category"]), line["group_id"]
        found = line_value(line, 1, 1)
        if found is None:
            continue
        if category in CELL_OF and item not in items:
            items.append(item)
        if category.startswith("menu.sub."):
            cells = additions[item, line["sub_group_id"]]
            if category in NUMBERS:
                cells[NUMBERS[category]].add(found[0])
    return items, additions


def plausible(value: dict[str, int]) -> bool:
    minor, micro = abs(value.get("minor", 0)), abs(value.get("micro", 0))
    return minor < MOST_RUPIAH * 100 and micro < MOST_RUPIAH * 1_000_000


def has_a_price(addition: Label) -> bool:
    cells: Cells = addition["cells"]
    return any(
        cells[name]["value"] is not None
        for name in ("amount", "unitPrice")
        if name in cells
    )


def cells_of(filled: Cells, texts: Texts) -> Cells:
    found: Cells = {}
    for name, one in texts.items():
        value = filled[name].get("value")
        readable = len(one) == 1 and value is not None and plausible(value)
        found[name] = {**WITHHELD, "value": value if readable else None}
    return found


def additions_of(rows: list[Label]) -> dict[str, list[Label]]:
    wanted = {identifier_of(row): texts_of(row) for row in rows}
    drafts = [
        draft(
            source="cord",
            document_id=identifier,
            kind="receipt",
            language=LANGUAGE,
            found={},
            rows=[
                {name: (min(one), []) for name, one in texts.items()}
                for texts in additions.values()
            ],
        )
        for identifier, (_, additions) in wanted.items()
        if additions
    ]
    found: dict[str, list[Label]] = {}
    for filled in fill(drafts):
        items, additions = wanted[filled.id]
        lines = json.loads(filled.truth)["lineItems"]["rows"]
        found[filled.id] = [
            {
                "under": items.index(item) if item in items else None,
                "cells": cells_of(line, texts),
            }
            for ((item, _), texts), line in zip(additions.items(), lines, strict=True)
        ]
    return found


def made(split: str) -> dict[str, int]:
    key = json.loads((keys.KEYS / f"cord-{split}.json").read_text())["documents"]
    lines = {one["id"]: one["truth"]["lineItems"].get("rows", []) for one in key}
    rows = [
        row
        for path in sorted(LABELS.glob(FILES[split]))
        for row in json.loads(path.read_text(encoding="utf-8"))
        if identifier_of(row) in lines
    ]
    assert all(SPLIT_OF[str(row["meta"]["split"])] == split for row in rows)
    other = [
        identifier_of(row)
        for row in rows
        if len(texts_of(row)[0]) != len(lines[identifier_of(row)])
    ]
    if other or len(rows) != len(lines):
        message = f"not the receipts of the key: {len(rows)} of {len(lines)}, {other}"
        raise OtherKeyError(message)
    found = additions_of(rows)
    OUT.mkdir(parents=True, exist_ok=True)
    head = {
        "source": "cord",
        "split": split,
        "attribution": keys.ATTRIBUTION["cord"],
        "receipts": len(lines),
    }
    members: list[dict[str, object]] = [
        {"id": one, "additions": found[one]} for one in sorted(found)
    ]
    (OUT / f"cord-{split}.json").write_text(
        keys.one_document_a_line(head, members), encoding="utf-8"
    )
    counts = Counter(
        "with a price" if has_a_price(one) else "without a price"
        for additions in found.values()
        for one in additions
    )
    discounts = sum(
        line["category"] == DISCOUNT for row in rows for line in row["valid_line"]
    )
    return {
        "receipts with additions": len(found),
        **counts,
        "discounts on an addition, passed by": discounts,
    }


def main() -> None:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.golden.additions")
    parser.add_argument("--split", choices=tuple(FILES), required=True)
    print(json.dumps(made(parser.parse_args().split)))


if __name__ == "__main__":
    main()
