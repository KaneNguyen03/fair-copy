import hashlib
import json
import re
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
from fair_copy_batch.spike.amounts import parse_amount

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
OTHER = "sub_total.etc"
ROUNDING_KEY = re.compile(r"round|rnd|bulat", re.IGNORECASE)
ROUNDING_BELOW = 100000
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


def key_of(line: dict[str, object]) -> str:
    words = line["words"]
    assert isinstance(words, list)
    return " ".join(str(word["text"]) for word in words if word["is_key"])


def gap(fields: dict[str, list[tuple[str, Box]]]) -> int | None:
    def amount(name: str) -> int | None:
        places = fields.get(name)
        return parse_amount(places[0][0]) if places else 0

    parts = [amount(name) for name in ("subtotal", "tax", "serviceCharge", "total")]
    discount = amount("discount")
    if None in parts or discount is None or not fields.get("total"):
        return None
    subtotal, tax, service, total = (part or 0 for part in parts)
    return total - (subtotal + tax + service - discount)


def closes(text: str, fields: dict[str, list[tuple[str, Box]]]) -> bool:
    amount = parse_amount(text)
    missing = gap(fields)
    return (
        amount is not None
        and missing is not None
        and 0 < amount < ROUNDING_BELOW
        and abs(missing) == amount
    )


def signed(
    found: tuple[str, Box], fields: dict[str, list[tuple[str, Box]]]
) -> tuple[str, Box]:
    text, place = found
    amount = parse_amount(text)
    if "-" in text or "(" in text or amount is None or gap(fields) != -amount:
        return found
    return f"-{text}", place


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
    others: list[tuple[str, tuple[str, Box]]] = []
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
        elif category == OTHER:
            others.append((key_of(line), found))
        else:
            counts.noted[f"no field for {category}"] += 1
    roundings = [found for key, found in others if ROUNDING_KEY.search(key)]
    fields["rounding"] += [signed(found, fields) for found in roundings]
    untold = not roundings and any(
        not key or closes(found[0], fields) for key, found in others
    )
    counts.noted["a line of rounding"] += len(roundings)
    counts.noted["no field for sub_total.etc"] += len(others) - len(roundings)
    counts.noted["rounding that cannot be told"] += untold
    found_fields = {
        name: one_text(name, places, "{name} labelled twice with different texts")
        for name, places in fields.items()
        if places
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
        also_unlabelled=frozenset({"rounding"}) if untold else frozenset(),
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
