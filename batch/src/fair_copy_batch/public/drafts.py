import json
import re
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path

from fair_copy_batch.generator.truth import FIELDS, ROOT, ROW_CELLS, fill

REFERENCE = json.loads((ROOT / "core" / "src" / "reference.json").read_text())
Box = tuple[float, float, float, float]
Read = tuple[str, list[Box]]


class Unusable(Exception):
    pass


@dataclass
class Counts:
    documents: Counter[str] = field(default_factory=Counter)
    fields: Counter[str] = field(default_factory=Counter)
    refused: Counter[str] = field(default_factory=Counter)
    flags: Counter[str] = field(default_factory=Counter)
    noted: Counter[str] = field(default_factory=Counter)

    def as_dict(self) -> dict[str, dict[str, int]]:
        return {
            name: dict(sorted(getattr(self, name).items()))
            for name in ("documents", "fields", "refused", "flags", "noted")
        }


def clamp(value: float) -> float:
    return round(min(1.0, max(0.0, value)), 6)


def box(left: float, top: float, right: float, bottom: float) -> Box:
    return (
        clamp(min(left, right)),
        clamp(min(top, bottom)),
        clamp(max(left, right)),
        clamp(max(top, bottom)),
    )


def located(boxes: list[Box]) -> list[dict[str, object]]:
    return [{"page": 1, "box": list(one)} for one in boxes]


def union(boxes: list[Box]) -> list[Box]:
    if not boxes:
        return []
    return [
        (
            min(one[0] for one in boxes),
            min(one[1] for one in boxes),
            max(one[2] for one in boxes),
            max(one[3] for one in boxes),
        )
    ]


def cell(name: str, found: Read | None, unlabelled: set[str]) -> dict[str, object]:
    if name in unlabelled:
        return {"status": "not-looked-for"}
    if found is None:
        return {"status": "absent"}
    text, boxes = found
    return {"status": "read", "text": text, "at": located(boxes)}


def checked_text(text: str) -> str:
    try:
        text.encode("utf-8")
    except UnicodeEncodeError as error:
        message = "a label that is not valid Unicode"
        raise Unusable(message) from error
    return " ".join(text.split())


def draft(
    *,
    source: str,
    document_id: str,
    kind: str,
    language: tuple[str | None, str | None, str | None],
    found: dict[str, Read],
    rows: list[dict[str, Read]] | None,
    merged: bool = False,
    also_unlabelled: frozenset[str] = frozenset(),
) -> dict[str, object]:
    unlabelled = REFERENCE["notLookedFor"][source]
    fields_unlabelled = (
        set(unlabelled["fields"])
        | (set(unlabelled["merged"]) if merged else set())
        | also_unlabelled
    )
    line_unlabelled = set(unlabelled["line"])
    locale, country, currency = language
    if unlabelled["lineItems"]:
        line_items: dict[str, object] = {"status": "not-looked-for"}
    elif not rows:
        line_items = {"status": "absent"}
    else:
        drafted = []
        every: list[Box] = []
        for row in rows:
            boxes = [one for _, places in row.values() for one in places]
            every += boxes
            drafted.append(
                {
                    **{
                        name: cell(name, row.get(name), line_unlabelled)
                        for name in ROW_CELLS
                    },
                    "at": located(union(boxes)),
                }
            )
        line_items = {"status": "read", "rows": drafted, "at": located(union(every))}
    return {
        "schemaVersion": 1,
        "id": document_id,
        "source": source,
        "kind": kind,
        "locale": locale,
        "country": country,
        "currency": currency,
        "pageCount": 1,
        "fields": {
            name: cell(name, found.get(name), fields_unlabelled) for name in FIELDS
        },
        "lineItems": line_items,
    }


def filled_into(
    drafts: list[tuple[str, dict[str, object]]], out: Path, counts: Counts
) -> None:
    for start in range(0, len(drafts), 400):
        batch = drafts[start : start + 400]
        for (split, _), result in zip(
            batch, fill([one for _, one in batch]), strict=True
        ):
            if result.errors:
                where = re.sub(r"/\d+", "/*", result.errors[0].split(" ", 1)[0])
                counts.refused[f"the schema refuses {where}"] += 1
                continue
            counts.documents[split] += 1
            truth = json.loads(result.truth)
            for name, value in truth["fields"].items():
                counts.fields[f"{name} {value['status']}"] += 1
            line_items = truth["lineItems"]
            counts.fields[f"lineItems {line_items['status']}"] += 1
            counts.fields["rows"] += len(line_items.get("rows", []))
            for flag in result.flags:
                counts.flags[flag.split(":")[0]] += 1
            target = out / split / f"{result.id}.json"
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(result.truth, encoding="utf-8")
