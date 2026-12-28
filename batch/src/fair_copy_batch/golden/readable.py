import json
from pathlib import Path

import cv2

from fair_copy_batch.damage.document import base_from, damage
from fair_copy_batch.generator.generate import build
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.golden import sealed, trivial
from fair_copy_batch.golden.sets import OUT, sha256

LEVELS = ("light", "medium", "heavy")
ENOUGH = 100
RULE_INPUTS = (
    "supplierName",
    "supplierTaxId",
    "bankAccount",
    "number",
    "issueDate",
    "total",
    "poNumber",
    "lineItems.quantity",
)


def field_of(key: str) -> str:
    return "lineItems." + key.split("-", 2)[2] if key.startswith("row-") else key


def damaged_items() -> list[dict[str, object]]:
    items = json.loads((OUT / "sets.json").read_text())
    return [
        item
        for item in items
        if item["source"] == "generated" and item["split"] in ("test", "calibration")
    ]


def shard(index: int, of: int) -> list[dict[str, object]]:
    mine = damaged_items()[index::of]
    built = [build(int(str(item["seed"])), str(item["paper"])) for item in mine]
    filled = fill([one.draft for one in built])
    found: list[dict[str, object]] = []
    for item, one, result in zip(mine, built, filled, strict=True):
        plan = item["damage"]
        assert isinstance(plan, dict)
        base = base_from(one, json.loads(result.truth))
        made = damage(base, str(plan["kind"]), str(plan["level"]), int(plan["seed"]))
        values = made.record["values"]
        assert isinstance(values, dict)
        pages = []
        for image in made.pages:
            ok, png = cv2.imencode(".png", image)
            assert ok
            height, width = image.shape[:2]
            pages.append(
                {
                    "sha256": sha256(png.tobytes()),
                    "bytes": int(png.size),
                    "width": int(width),
                    "height": int(height),
                }
            )
        found.append(
            {
                "id": item["id"],
                "split": item["split"],
                "paper": item["paper"],
                "language": item["language"],
                "kind": plan["kind"],
                "level": plan["level"],
                "pages": pages,
                "values": {
                    key: [bool(entry["readable"]), bool(entry["doubtful"])]
                    for key, entry in sorted(values.items())
                },
            }
        )
    return found


def table(found: list[dict[str, object]]) -> dict[str, object]:
    cells: dict[str, dict[str, list[int]]] = {}
    half: list[str] = []
    for document in found:
        values = document["values"]
        assert isinstance(values, dict)
        doubtful = sum(1 for _, doubt in values.values() if doubt)
        if values and doubtful * 2 > len(values) and document["split"] == "test":
            half.append(str(document["id"]))
        for key, (readable, doubt) in values.items():
            for name in (
                f"{document['split']} | all levels",
                f"{document['split']} | {document['level']}",
            ):
                count = cells.setdefault(name, {}).setdefault(field_of(key), [0, 0])
                if doubt:
                    count[1] += 1
                elif readable:
                    count[0] += 1
    thin = sorted(
        f"{name} | {field}"
        for name, fields in cells.items()
        if name.startswith("test |")
        for field, (plain, _) in fields.items()
        if plain < ENOUGH
    )
    return {
        "plainly readable, doubtful": {
            name: dict(sorted(fields.items())) for name, fields in sorted(cells.items())
        },
        "test documents with more than half their values doubtful": sorted(half),
        f"test figures on fewer than {ENOUGH} plainly readable values": thin,
    }


def image_reader(found: list[dict[str, object]]) -> dict[str, object]:
    test = [document for document in found if document["split"] == "test"]
    rows: list[dict[str, object]] = []
    for document in test:
        pages = document["pages"]
        assert isinstance(pages, list)
        rows.append(
            {
                "file bytes": sum(int(page["bytes"]) for page in pages),
                "image width": max(int(page["width"]) for page in pages),
                "image height": max(int(page["height"]) for page in pages),
            }
        )
    names = ("file bytes", "image width", "image height")
    return {
        name: trivial.told(rows, [str(d[name]) for d in test], names, f"image {name}")
        for name in ("level", "kind")
    }


def merged(folder: Path) -> dict[str, object]:
    found: list[dict[str, object]] = []
    for path in sorted(folder.glob("shard-*.json")):
        found += json.loads(path.read_text())
    found.sort(key=lambda document: str(document["id"]))
    kept = {
        str(item["id"])
        for item in sealed.unsealed(json.loads((OUT / "sets.json").read_text()))
    }
    unsealed = [document for document in found if str(document["id"]) in kept]
    return {
        "damaged images alone, test": image_reader(found),
        **table(found),
        "without the sealed": table(unsealed),
        "doubtful rule inputs of the test cases": doubtful_inputs(found),
        "documents": found,
    }


def doubtful_inputs(found: list[dict[str, object]]) -> dict[str, list[str]]:
    by_id = {str(document["id"]): document for document in found}
    inputs: dict[str, list[str]] = {}
    for case in json.loads((OUT / "cases.json").read_text()):
        values = by_id[str(case["id"])]["values"]
        assert isinstance(values, dict)
        doubtful = [
            key
            for key, (_, doubt) in values.items()
            if doubt and field_of(key) in RULE_INPUTS
        ]
        if doubtful:
            inputs[str(case["id"])] = doubtful
    return inputs
