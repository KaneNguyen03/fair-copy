import json
from pathlib import Path

from fair_copy_batch.reader.stored import (
    Page,
    as_json,
    from_json,
    withheld,
    words_hash,
)

Item = dict[str, object]


def stored_pages(folder: Path) -> dict[str, Page]:
    pages = [
        from_json(json.loads(path.read_text()))
        for path in sorted(folder.glob("*.json"))
    ]
    return {page.picture: page for page in pages}


def packed(
    split: str, source: str, items: list[Item], private: Path
) -> dict[str, object]:
    index = {
        str(entry["id"]): entry
        for entry in json.loads((private / "index.json").read_text())
    }
    pages = stored_pages(private / "words")
    papers: list[dict[str, object]] = []
    for item in items:
        identifier = str(item["id"])
        entry = index.get(identifier)
        seen = [page["sha256"] for page in entry["pages"]] if entry else []
        if entry is None or any(picture not in pages for picture in seen):
            papers.append({"id": identifier, "missing": "the reader gave no result"})
            continue
        read = [pages[picture] for picture in seen]
        papers.append(
            {
                "id": identifier,
                "pictures": entry["pages"],
                "words": words_hash(read),
                "pages": [
                    as_json(withheld(page) if source == "cord" else page)
                    for page in read
                ],
            }
        )
    return {
        "split": split,
        "source": source,
        "reader": json.loads((private / "ocr.json").read_text()),
        "papers": papers,
    }
