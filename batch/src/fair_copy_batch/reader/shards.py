import json
from pathlib import Path

from fair_copy_batch.reader.losses import split_in_three
from fair_copy_batch.reader.outlet import leaks
from fair_copy_batch.reader.stored import (
    Page,
    as_json,
    from_json,
    withheld,
    words_hash,
)

Item = dict[str, object]
Paper = dict[str, object]
NO_PICTURE = [{"sha256": "no picture was laid out", "bytes": 0}]


class LeakError(Exception):
    pass


def stored_pages(folder: Path) -> dict[str, Page]:
    pages = [
        from_json(json.loads(path.read_text()))
        for path in sorted(folder.glob("*.json"))
    ]
    return {page.picture: page for page in pages}


def papers_read(source: str, items: list[Item], private: Path) -> list[Paper]:
    index = {
        str(entry["id"]): entry
        for entry in json.loads((private / "index.json").read_text())
    }
    pages = stored_pages(private / "words")
    papers: list[Paper] = []
    for item in items:
        identifier = str(item["id"])
        entry = index.get(identifier)
        seen = [page["sha256"] for page in entry["pages"]] if entry else []
        if entry is None or any(picture not in pages for picture in seen):
            papers.append(
                {
                    "id": identifier,
                    "source": source,
                    "missing": "the reader gave no result",
                    "pictures": entry["pages"] if entry else NO_PICTURE,
                }
            )
            continue
        read = [pages[picture] for picture in seen]
        papers.append(
            {
                "id": identifier,
                "source": source,
                "pictures": entry["pages"],
                "words": words_hash(read),
                "pages": [as_json(page) for page in read],
            }
        )
    return papers


def without_text(paper: Paper) -> Paper:
    pages = paper.get("pages", [])
    assert isinstance(pages, list)
    return {**paper, "pages": [as_json(withheld(from_json(page))) for page in pages]}


def packed(
    split: str, source: str, papers: list[Paper], private: Path
) -> dict[str, object]:
    shard: dict[str, object] = {
        "split": split,
        "source": source,
        "reader": json.loads((private / "ocr.json").read_text()),
        "papers": papers,
    }
    if source == "cord":
        judged = json.loads((private / "judged.json").read_text())
        places = json.loads((private / "truths.json").read_text())["places"]
        shard["papers"] = [without_text(paper) for paper in papers]
        shard["judged"] = split_in_three(judged, places, papers)
        found = list(leaks(shard))
        if found:
            raise LeakError(
                f"{len(found)} texts would leave the runner, first at {found[0]}"
            )
    return shard
