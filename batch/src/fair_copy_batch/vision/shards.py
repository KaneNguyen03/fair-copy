import json
from pathlib import Path

from fair_copy_batch.mapper.oracle import draft_of
from fair_copy_batch.reader.outlet import leaks
from fair_copy_batch.reader.shards import NO_PICTURE, LeakError
from fair_copy_batch.vision.form import form_hash
from fair_copy_batch.vision.read import Answer, RefusedAnswerError, read_of

Item = dict[str, object]
Paper = dict[str, object]
NO_ANSWER = "the reader gave no result"
PRIVATE_PARTS = ("content", "tokens")


def papers_read(source: str, items: list[Item], private: Path) -> list[Paper]:
    index = {
        str(entry["id"]): entry["pages"]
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
        pictures = index.get(identifier, NO_PICTURE)
        paper: Paper = {"id": identifier, "source": source, "pictures": pictures}
        if all(picture["sha256"] in answers for picture in pictures):
            paper["answers"] = [answers[picture["sha256"]] for picture in pictures]
        else:
            paper["missing"] = NO_ANSWER
        papers.append(paper)
    return papers


def answers_of(paper: Paper) -> list[Answer]:
    answers = paper.get("answers", [])
    assert isinstance(answers, list)
    return answers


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


def packed(
    split: str, source: str, papers: list[Paper], private: Path
) -> dict[str, object]:
    shard: dict[str, object] = {
        "split": split,
        "source": source,
        "reader": json.loads((private / "model.json").read_text()),
        "papers": papers,
    }
    if source != "cord":
        return shard
    drafts = json.loads((private / "drafts.json").read_text())["documents"]
    found = json.loads((private / "judged.json").read_text())
    shard["papers"] = [without_text(paper) for paper in papers]
    shard["judged"] = found["judged"]
    shard["documents"] = found["documents"]
    shard["features"] = {
        draft["id"]: draft["features"] for draft in drafts if "features" in draft
    }
    leaking = list(leaks(shard))
    if leaking:
        message = f"{len(leaking)} texts would leave the runner, first at {leaking[0]}"
        raise LeakError(message)
    return shard
