import hashlib
import json
from collections import defaultdict
from pathlib import Path

from fair_copy_batch.public.drafts import (
    Box,
    Counts,
    Read,
    Unusable,
    box,
    checked_text,
    draft,
)

FIELD_OF = {
    "sub_total.subtotal_price": "subtotal",
    "sub_total.discount_price": "discount",
    "sub_total.service_price": "serviceCharge",
    "sub_total.tax_price": "tax",
    "total.total_price": "total",
}
CELL_OF = {
    "menu.nm": "description",
    "menu.cnt": "quantity",
    "menu.unitprice": "unitPrice",
    "menu.discountprice": "discount",
    "menu.price": "amount",
}
MERGED = "sub_total.tax_and_service"
SPLIT_OF = {
    "test": "test",
    "valid": "calibration",
    "dev": "calibration",
    "train": "dev",
}
LANGUAGE = ("id-ID", "ID", "IDR")


def words_box(words: list[dict[str, object]], width: float, height: float) -> Box:
    xs: list[float] = []
    ys: list[float] = []
    for word in words:
        quad = word["quad"]
        assert isinstance(quad, dict)
        xs += [float(quad[f"x{n}"]) for n in range(1, 5)]
        ys += [float(quad[f"y{n}"]) for n in range(1, 5)]
    return box(min(xs) / width, min(ys) / height, max(xs) / width, max(ys) / height)


def line_value(
    line: dict[str, object], width: float, height: float
) -> tuple[str, Box] | None:
    words = line["words"]
    assert isinstance(words, list)
    values = [word for word in words if not word["is_key"]]
    if not values:
        return None
    text = checked_text(" ".join(str(word["text"]) for word in values))
    if not text:
        return None
    return text, words_box(values, width, height)


def one_text(name: str, found: list[tuple[str, Box]], kind: str) -> Read:
    texts = {text for text, _ in found}
    if len(texts) > 1:
        raise Unusable(kind.format(name=name))
    return found[0][0], [place for _, place in found]


def cord_draft(row: dict[str, object], counts: Counts) -> tuple[str, dict[str, object]]:
    meta = row["meta"]
    assert isinstance(meta, dict)
    size = meta.get("image_size") or {}
    width, height = float(size.get("width", 0)), float(size.get("height", 0))
    if width <= 0 or height <= 0:
        message = "a receipt without its image size"
        raise Unusable(message)
    lines = row["valid_line"]
    assert isinstance(lines, list)
    fields: dict[str, list[tuple[str, Box]]] = defaultdict(list)
    groups: dict[object, dict[str, list[tuple[str, Box]]]] = defaultdict(
        lambda: defaultdict(list)
    )
    merged = False
    for line in lines:
        category = str(line["category"])
        found = line_value(line, width, height)
        if found is None:
            counts.noted["a label with only its caption"] += 1
            continue
        if category in FIELD_OF:
            fields[FIELD_OF[category]].append(found)
        elif category in CELL_OF:
            groups[line["group_id"]][CELL_OF[category]].append(found)
        elif category == MERGED:
            merged = True
            counts.noted["tax and service as one amount"] += 1
        else:
            counts.noted[f"no field for {category}"] += 1
    found_fields = {
        name: one_text(name, places, "{name} labelled twice with different texts")
        for name, places in fields.items()
    }
    rows = []
    for cells in groups.values():
        row_cells: dict[str, Read] = {}
        for name, places in cells.items():
            if name == "description":
                row_cells[name] = (
                    checked_text(" ".join(text for text, _ in places)),
                    [place for _, place in places],
                )
            else:
                row_cells[name] = one_text(
                    name, places, "a line with two different {name} labels"
                )
        if "amount" not in row_cells:
            counts.noted["a line without a price"] += 1
        rows.append(row_cells)
    if not rows:
        counts.noted["a receipt without a menu line"] += 1
    split = str(meta["split"])
    document_id = f"cord-{split}-{int(meta['image_id']):04d}"
    return SPLIT_OF[split], draft(
        source="cord",
        document_id=document_id,
        kind="receipt",
        language=LANGUAGE,
        found=found_fields,
        rows=rows,
        merged=merged,
    )


def cord_drafts(folder: Path, counts: Counts) -> list[tuple[str, dict[str, object]]]:
    drafts = []
    seen: dict[str, str] = {}
    for path in sorted(folder.glob("*.json")):
        for row in json.loads(path.read_text(encoding="utf-8")):
            labels = json.dumps(
                {key: row[key] for key in ("gt_parse", "valid_line")}, sort_keys=True
            ).encode("utf-8", "surrogatepass")
            digest = hashlib.sha256(labels).hexdigest()
            name = f"{row['meta']['split']} {row['meta']['image_id']}"
            if digest in seen:
                counts.refused["the same labels as another receipt"] += 1
                continue
            seen[digest] = name
            try:
                drafts.append(cord_draft(row, counts))
            except Unusable as reason:
                counts.refused[str(reason)] += 1
    return drafts
