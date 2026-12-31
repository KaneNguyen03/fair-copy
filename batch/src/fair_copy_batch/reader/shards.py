import json
from pathlib import Path

from fair_copy_batch.reader.losses import agreement, split_in_three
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
NO_PICTURE: list[Item] = [{"sha256": "no picture was laid out", "bytes": 0}]
NO_RESULT = "the reader gave no result"


class LeakError(Exception):
    pass


def stored_pages(folder: Path) -> dict[str, Page]:
    pages = [
        from_json(json.loads(path.read_text()))
        for path in sorted(folder.glob("*.json"))
    ]
    return {page.picture: page for page in pages}


def why_missing(entry: Paper | None, seen: list[str], private: Path) -> str:
    if entry is not None and "refused" in entry:
        return str(entry["refused"])
    path = private / "refused.json"
    refused = json.loads(path.read_text()) if path.is_file() else {}
    words = [str(refused[picture]["refused"]) for picture in seen if picture in refused]
    return words[0] if words else NO_RESULT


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
                    "missing": why_missing(entry, seen, private),
                    "pictures": entry["pages"] if entry else NO_PICTURE,
                    "pages": [],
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


def scored(path: Path) -> tuple[list[Item], list[Item]]:
    found = json.loads(path.read_text())
    return found["judged"], found["documents"]


def packed(
    split: str, source: str, papers: list[Paper], private: Path
) -> dict[str, object]:
    shard: dict[str, object] = {
        "split": split,
        "source": source,
        "reader": json.loads((private / "ocr.json").read_text()),
        "papers": papers,
    }
    if source == "fatura":
        return shard
    judged, documents = scored(private / "judged-rules.json")
    places = json.loads((private / "truths.json").read_text())["places"]
    shard["judged"] = split_in_three(judged, documents, places, papers)
    shard["placed"] = agreement(places, papers)
    if source == "cord":
        _, nearest = scored(private / "judged-nearest.json")
        drafts = json.loads((private / "rules.json").read_text())["documents"]
        shard["papers"] = [without_text(paper) for paper in papers]
        shard["documents"] = documents
        shard["nearest"] = nearest
        shard["features"] = {
            draft["id"]: draft["features"] for draft in drafts if "features" in draft
        }
        found = list(leaks(shard))
        if found:
            message = f"{len(found)} texts would leave the runner, first at {found[0]}"
            raise LeakError(message)
    return shard
