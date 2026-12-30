import json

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


def of_another_paper(fits: dict[str, list[int]]) -> list[str]:
    return [
        f"{identifier}: holds {other} values of another paper and {own} of its own"
        for identifier, (own, _, other) in fits.items()
        if other > own
    ]


def too_little_found(source: str, fits: dict[str, list[int]]) -> list[str]:
    own = sum(found for found, _, _ in fits.values())
    of = sum(printed for _, printed, _ in fits.values())
    return (
        [f"a shard of {source}: {own} of {of} printed values found"]
        if own < LEAST_FOUND * of
        else []
    )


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


def taken_as_read(papers: list[Paper], documents: dict[str, Item]) -> list[str]:
    found = []
    for paper in papers:
        identifier = str(paper["id"])
        document = documents[identifier]
        if "refused" in document:
            continue
        if any(answer["finish"] != "stop" for answer in answers_of(paper)):
            found.append(f"{identifier}: an answer cut off, taken as read")
        if longest_repeat(rows_of(document)) > MOST_REPEATS:
            found.append(f"{identifier}: one line over and over, taken as read")
        if not filled(document):
            found.append(f"{identifier}: an empty answer, taken as read")
    return found


def other_probabilities(features: Item, again: Item) -> list[str]:
    return [
        f"{identifier}: a probability that is not of its own value"
        for identifier, found in again.items()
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


def problems_of_a_shard(split: str, shard: Item, again: Item) -> list[str]:
    papers, fits, features = shard["papers"], shard["fits"], shard["features"]
    assert isinstance(papers, list)
    assert isinstance(fits, dict)
    assert isinstance(features, dict)
    return [
        *own_pictures(split, papers),
        *asked_otherwise(papers),
        *from_the_cache(papers),
        *(said_twice(papers) if shard["source"] != "cord" else []),
        *of_another_paper(fits),
        *too_little_found(str(shard["source"]), fits),
        *other_probabilities(features, again),
        *no_receipt_text(papers),
    ]


def problems_of_the_run(
    split: str, papers: list[Paper], documents: dict[str, Item]
) -> list[str]:
    return [
        *(moved() if split != "dev" else []),
        *once_each(split, papers),
        *taken_as_read(papers, documents),
    ]
