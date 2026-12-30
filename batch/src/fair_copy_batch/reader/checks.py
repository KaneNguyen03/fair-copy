from collections import Counter

from fair_copy_batch.reader.frozen import moved, read_otherwise
from fair_copy_batch.reader.mapping import pages_of
from fair_copy_batch.reader.pictures import golden_hashes, papers_of
from fair_copy_batch.reader.stored import WITHHELD

SOURCES = ("generated", "cord", "fatura")
LEAST_IN_PLACE = 0.6
Paper = dict[str, object]


def once_each(split: str, papers: list[Paper]) -> list[str]:
    wanted = {
        str(item["id"]) for source in SOURCES for item in papers_of(split, source)
    }
    seen = Counter(str(paper["id"]) for paper in papers)
    return [
        *(f"{one} was read {times} times" for one, times in seen.items() if times > 1),
        *(f"{one} has no result and no line" for one in sorted(wanted - set(seen))),
        *(f"{one} is not a paper of {split}" for one in sorted(set(seen) - wanted)),
    ]


def own_pictures(papers: list[Paper]) -> list[str]:
    golden = golden_hashes()
    found = []
    for paper in papers:
        if "missing" in paper:
            continue
        pictures = paper["pictures"]
        assert isinstance(pictures, list)
        given = [str(picture["sha256"]) for picture in pictures]
        read = [page.picture for page in pages_of(paper)]
        expected = golden.get(str(paper["id"]), given)
        if given != expected or read != given:
            found.append(f"{paper['id']} was not read from its own pages, in order")
    return found


def in_place(papers: list[Paper]) -> list[str]:
    found = []
    for source in SOURCES:
        there, of = 0, 0
        for paper in papers:
            placed = paper.get("placed")
            if paper["source"] == source and isinstance(placed, list):
                there += int(placed[0])
                of += int(placed[1])
        if of == 0 or there / of < LEAST_IN_PLACE:
            found.append(
                f"{source}: {there} of {of} printed values stand where the key says"
            )
    return found


def no_receipt_text(papers: list[Paper]) -> list[str]:
    return [
        f"{paper['id']} still holds a receipt's text"
        for paper in papers
        if paper["source"] == "cord"
        and any(
            line.text != WITHHELD for page in pages_of(paper) for line in page.lines
        )
    ]


def problems(split: str, papers: list[Paper]) -> list[str]:
    pages = [page for paper in papers for page in pages_of(paper)]
    return [
        *moved(),
        *once_each(split, papers),
        *own_pictures(papers),
        *read_otherwise(pages),
        *in_place(papers),
        *no_receipt_text(papers),
    ]
