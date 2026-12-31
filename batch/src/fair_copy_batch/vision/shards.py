import json
from pathlib import Path

from fair_copy_batch.mapper.oracle import draft_of
from fair_copy_batch.reader.outlet import leaks
from fair_copy_batch.reader.shards import NO_PICTURE, LeakError, why_missing
from fair_copy_batch.vision.fits import fits_of
from fair_copy_batch.vision.form import form_hash
from fair_copy_batch.vision.read import Answer, RefusedAnswerError, read_of

Item = dict[str, object]
Paper = dict[str, object]
PRIVATE_PARTS = ("content", "tokens", "overruled")


class SaidTwiceError(Exception):
    pass


def papers_read(source: str, items: list[Item], private: Path) -> list[Paper]:
    index = {
        str(entry["id"]): entry
        for entry in json.loads((private / "index.json").read_text())
    }
    answers = {
        str(answer["picture"]): answer
        for path in sorted((private / "answers").glob("*.json"))
        for answer in [json.loads(path.read_text())]
    }
    papers = []
    for item in items:
        identifier = str(item["id"])
        entry = index.get(identifier)
        pictures: list[Item] = entry["pages"] if entry else NO_PICTURE
        paper: Paper = {"id": identifier, "source": source, "pictures": pictures}
        seen = [str(picture["sha256"]) for picture in pictures]
        read = all(picture in answers for picture in seen)
        paper["answers"] = [answers[picture] for picture in seen] if read else []
        if not read:
            paper["missing"] = why_missing(entry, seen, private)
        papers.append(paper)
    return papers


def answers_of(paper: Paper) -> list[Answer]:
    answers = paper.get("answers", [])
    assert isinstance(answers, list)
    return answers


def said_twice(papers: list[Paper]) -> list[str]:
    first: dict[str, tuple[str, str]] = {}
    found = []
    for paper in papers:
        for answer in answers_of(paper):
            said, picture = str(answer["content"]), str(answer["picture"])
            before = first.setdefault(said, (picture, str(paper["id"])))
            if before[0] != picture:
                found.append(
                    f"{paper['id']} has word for word the answer of {before[1]}"
                )
    return found


def document_of(paper: Paper) -> Item:
    answers = answers_of(paper)
    document: Item = {
        "id": paper["id"],
        "source": paper["source"],
        "pages": paper["pictures"],
        "seconds": round(sum(float(str(one["seconds"])) for one in answers), 3),
    }
    if "missing" in paper:
        return {**document, "refused": paper["missing"]}
    try:
        reading = read_of(answers)
    except RefusedAnswerError as refusal:
        return {**document, "refused": str(refusal)}
    draft = draft_of(
        str(paper["id"]), str(paper["source"]), reading.mapped, len(answers)
    )
    return {**document, "draft": draft, "features": reading.features}


def drafts_of(papers: list[Paper]) -> Item:
    return {
        "mode": "form",
        "rules": form_hash(),
        "rulesVersion": 1,
        "breakRate": 0,
        "documents": [document_of(paper) for paper in papers],
    }


def without_text(paper: Paper) -> Paper:
    return {
        **paper,
        "answers": [
            {name: value for name, value in answer.items() if name not in PRIVATE_PARTS}
            for answer in answers_of(paper)
        ],
    }


def features_in(drafts: Item) -> Item:
    documents = drafts["documents"]
    assert isinstance(documents, list)
    return {one["id"]: one["features"] for one in documents if "features" in one}


def packed(split: str, name: str, papers: list[Paper], private: Path) -> Item:
    source = name.split("/")[0]
    drafts = json.loads((private / "drafts.json").read_text())
    shard: Item = {
        "split": split,
        "source": source,
        "shard": name,
        "reader": json.loads((private / "model.json").read_text()),
        "papers": papers,
        "features": features_in(drafts),
    }
    if source in ("fatura", "planted"):
        return shard
    places = json.loads((private / "truths.json").read_text())["places"]
    shard["fits"] = fits_of(places, drafts["documents"])
    if source == "generated":
        return shard
    if said_twice(papers):
        raise SaidTwiceError("; ".join(said_twice(papers)))
    found = json.loads((private / "judged.json").read_text())
    shard["papers"] = [without_text(paper) for paper in papers]
    shard["judged"] = found["judged"]
    shard["documents"] = found["documents"]
    leaking = list(leaks(shard))
    if leaking:
        message = f"{len(leaking)} texts would leave the runner, first at {leaking[0]}"
        raise LeakError(message)
    return shard
