import json

from fair_copy_batch.guard.rules import Word
from fair_copy_batch.reader.checks import once_each
from fair_copy_batch.reader.runs import words_file
from fair_copy_batch.vision.form import answer_key
from fair_copy_batch.vision.frozen import moved
from fair_copy_batch.vision.read import MOST_REPEATS, longest_repeat
from fair_copy_batch.vision.shards import (
    PRIVATE_PARTS,
    Item,
    Paper,
    answers_of,
    drafts_of,
    features_in,
    said_twice,
)

LEAST_FOUND = 0.25


def seen_by_a(split: str) -> dict[str, list[tuple[str, int, int]]]:
    path = words_file(split)
    papers = json.loads(path.read_text())["papers"] if path.is_file() else []
    return {
        paper["id"]: [
            (page["picture"], page["width"], page["height"]) for page in paper["pages"]
        ]
        for paper in papers
        if paper["pages"]
    }


def own_pictures(split: str, papers: list[Paper]) -> list[str]:
    seen = seen_by_a(split)
    found = []
    for paper in papers:
        pictures = paper["pictures"]
        assert isinstance(pictures, list)
        given = [str(picture["sha256"]) for picture in pictures]
        read = [
            (str(one["picture"]), int(str(one["width"])), int(str(one["height"])))
            for one in answers_of(paper)
        ]
        if read and [picture for picture, _, _ in read] != given:
            found.append(f"{paper['id']}: an answer to another picture")
        expected = seen.get(str(paper["id"]), read)
        if read and [one[0] for one in read] != [one[0] for one in expected]:
            found.append(f"{paper['id']}: not the pictures of this paper")
        elif read != expected and read:
            found.append(f"{paper['id']}: a picture turned or scaled")
    return found


def asked_otherwise(papers: list[Paper]) -> list[str]:
    return [
        f"{paper['id']}: not asked by the frozen form, model and settings"
        for paper in papers
        for answer in answers_of(paper)
        if answer["key"] != answer_key(str(answer["picture"]))
    ]


def from_the_cache(papers: list[Paper]) -> list[str]:
    return [
        f"{paper['id']}: {answer['cachedTokens']} tokens came from the page before"
        for paper in papers
        for answer in answers_of(paper)
        if answer["cachedTokens"] != 0
    ]


def fits_in(papers: list[Paper]) -> list[tuple[Paper, int, int, int]]:
    found = []
    for paper in papers:
        fits = paper["fits"]
        assert isinstance(fits, list)
        found.append((paper, int(fits[0]), int(fits[1]), int(fits[2])))
    return found


def of_another_paper(papers: list[Paper]) -> list[str]:
    return [
        f"{paper['id']}: holds {other} values of another paper and {own} of its own"
        for paper, own, _, other in fits_in(papers)
        if other > own
    ]


def turned_away(papers: list[Paper]) -> dict[str, str]:
    return {
        str(paper["id"]): str(paper["missing"])
        for paper in papers
        if paper.get("missing") in set(Word)
    }


def too_little_found(papers: list[Paper]) -> list[str]:
    away = turned_away(papers)
    shards: dict[str, list[tuple[str, int, int]]] = {}
    for paper, own, of, _ in fits_in(papers):
        shards.setdefault(str(paper["shard"]), []).append((str(paper["id"]), own, of))
    found = []
    for name, members in shards.items():
        counted = [one for one in members if one[0] not in away]
        own, of = sum(one[1] for one in counted), sum(one[2] for one in counted)
        if counted and own >= LEAST_FOUND * of:
            continue
        said = f"{own} of {of} printed values found" if counted else "no paper was read"
        beside = [f"{one}: {away[one]}" for one, _, _ in members if one in away]
        found.append("; ".join([f"shard {name}: {said}", *beside]))
    return found


def rows_of(document: Item) -> list[tuple[str, ...]]:
    given = document.get("draft") or document.get("document")
    if not isinstance(given, dict):
        return []
    return [
        tuple(json.dumps(cell) for name, cell in row.items() if name != "at")
        for row in given["lineItems"].get("rows", [])
    ]


def filled(document: Item) -> bool:
    given = document.get("draft") or document.get("document")
    return isinstance(given, dict) and (
        bool(rows_of(document))
        or any(one["status"] == "read" for one in given["fields"].values())
    )


def repeats(paper: Paper, document: Item) -> bool:
    withheld = paper["source"] == "cord" and "document" in document
    return not withheld and longest_repeat(rows_of(document)) > MOST_REPEATS


def taken_as_read(papers: list[Paper], documents: dict[str, Item]) -> list[str]:
    found = []
    for paper in papers:
        identifier = str(paper["id"])
        document = documents[identifier]
        if "refused" in document:
            continue
        if any(answer["finish"] != "stop" for answer in answers_of(paper)):
            found.append(f"{identifier}: an answer cut off, taken as read")
        if repeats(paper, document):
            found.append(f"{identifier}: one line over and over, taken as read")
        if not filled(document):
            found.append(f"{identifier}: an empty answer, taken as read")
    return found


def other_probabilities(papers: list[Paper], features: Item) -> list[str]:
    own = [paper for paper in papers if paper["source"] != "cord"]
    return [
        f"{identifier}: a probability that is not of its own value"
        for identifier, found in features_in(drafts_of(own)).items()
        if features.get(identifier) != found
    ]


def no_receipt_text(papers: list[Paper]) -> list[str]:
    return [
        f"{paper['id']} still holds a receipt's text"
        for paper in papers
        if paper["source"] == "cord"
        and any(
            part in answer for answer in answers_of(paper) for part in PRIVATE_PARTS
        )
    ]


def problems(
    split: str, papers: list[Paper], documents: dict[str, Item], features: Item
) -> list[str]:
    own = [paper for paper in papers if paper["source"] != "cord"]
    return [
        *(moved() if split != "dev" else []),
        *once_each(split, papers),
        *own_pictures(split, papers),
        *asked_otherwise(papers),
        *from_the_cache(papers),
        *said_twice(own),
        *of_another_paper(papers),
        *too_little_found(papers),
        *taken_as_read(papers, documents),
        *other_probabilities(papers, features),
        *no_receipt_text(papers),
    ]
