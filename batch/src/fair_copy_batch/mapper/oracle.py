import hashlib
import json
from pathlib import Path

from fair_copy_batch.generator.generate import build
from fair_copy_batch.generator.truth import FIELDS, ROOT, ROW_CELLS
from fair_copy_batch.mapper.rules import Mapped
from fair_copy_batch.mapper.words import Word, pdf_words, placed
from fair_copy_batch.public.drafts import clamp
from fair_copy_batch.public.fatura import HEIGHT, WIDTH, region_box

FETCHED = ROOT / "data" / "fetched"
Page = dict[str, object]
Source = tuple[list[Word], list[Page]]


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def generated_words(item: dict[str, object]) -> tuple[Source, dict[str, object]]:
    built = build(int(str(item["seed"])), str(item["paper"]))
    pdf = built.rendered.pdf
    return (pdf_words(pdf), [{"sha256": sha256(pdf), "bytes": len(pdf)}]), built.draft


def cord_rows() -> dict[str, dict[str, object]]:
    found: dict[str, dict[str, object]] = {}
    for path in sorted((FETCHED / "cord").glob("*.json")):
        for row in json.loads(path.read_text()):
            meta = row["meta"]
            found[f"cord-{meta['split']}-{int(meta['image_id']):04d}"] = row
    return found


def cord_words(row: dict[str, object]) -> list[Word]:
    meta = row["meta"]
    assert isinstance(meta, dict)
    width = float(meta["image_size"]["width"])
    height = float(meta["image_size"]["height"])
    lines = row["valid_line"]
    assert isinstance(lines, list)
    words: list[Word] = []
    for line in lines:
        for word in line["words"]:
            quad = word["quad"]
            xs = [float(quad[f"x{n}"]) for n in range(1, 5)]
            ys = [float(quad[f"y{n}"]) for n in range(1, 5)]
            text = str(word["text"]).strip()
            if text:
                words.append(
                    Word(
                        text,
                        (
                            clamp(min(xs) / width),
                            clamp(min(ys) / height),
                            clamp(max(xs) / width),
                            clamp(max(ys) / height),
                        ),
                    )
                )
    return words


def fatura_words(path: Path) -> list[Word]:
    regions = json.loads(path.read_text())
    words: list[Word] = []
    for value in regions.values():
        for region in value if isinstance(value, list) else [value]:
            for one in region if isinstance(region, list) else [region]:
                if (
                    isinstance(one, dict)
                    and isinstance(one.get("text"), str)
                    and "bbox" in one
                ):
                    words += placed(one["text"], region_box(one))
    assert WIDTH > 0 and HEIGHT > 0
    return words


def located(words: list[Word]) -> list[dict[str, object]]:
    pages = sorted({word.page for word in words})
    return [
        {
            "page": page,
            "box": [
                clamp(min(word.left for word in words if word.page == page)),
                clamp(min(word.top for word in words if word.page == page)),
                clamp(max(word.right for word in words if word.page == page)),
                clamp(max(word.bottom for word in words if word.page == page)),
            ],
        }
        for page in pages
    ]


def cell(found: tuple[str, list[Word]] | None) -> dict[str, object]:
    if found is None or not found[0].strip():
        return {"status": "absent"}
    text, words = found
    return {"status": "read", "text": " ".join(text.split()), "at": located(words)}


def draft_of(
    document_id: str, source: str, mapped: Mapped, pages: int
) -> dict[str, object]:
    rows = [
        {
            **{name: cell(row.get(name)) for name in ROW_CELLS},
            "at": located([word for _, words in row.values() for word in words]),
        }
        for row in mapped.rows
    ]
    return {
        "schemaVersion": 1,
        "id": document_id,
        "source": source,
        "kind": mapped.kind,
        "locale": mapped.locale,
        "country": mapped.country,
        "currency": mapped.currency,
        "pageCount": pages,
        "fields": {name: cell(mapped.fields.get(name)) for name in FIELDS},
        "lineItems": (
            {
                "status": "read",
                "rows": rows,
                "at": located(
                    [
                        word
                        for row in mapped.rows
                        for _, words in row.values()
                        for word in words
                    ]
                ),
            }
            if rows
            else {"status": "absent"}
        ),
    }
