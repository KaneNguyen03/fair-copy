import statistics
from collections.abc import Callable

from fair_copy_batch.mapper.command import MAPPERS, rules_hash
from fair_copy_batch.mapper.oracle import draft_of
from fair_copy_batch.mapper.rules import RULES_VERSION, Mapped
from fair_copy_batch.mapper.words import Word, seen_words, typical_height
from fair_copy_batch.reader.stored import Page, from_json

Paper = dict[str, object]
FEATURES = (
    "lowest score of its lines",
    "mean score of its lines",
    "lines it came from",
    "height over the page's usual height",
    "share of its lines it takes",
)


def pages_of(paper: Paper) -> list[Page]:
    pages = paper.get("pages", [])
    assert isinstance(pages, list)
    return [from_json(page) for page in pages]


def words_of(pages: list[Page]) -> list[Word]:
    return [
        word
        for number, page in enumerate(pages, start=1)
        for word in seen_words(
            [(line.text, line.score, line.quad) for line in page.lines],
            page.width,
            page.height,
            number,
        )
    ]


def width_of(words: list[Word]) -> float:
    return sum(word.right - word.left for word in words)


def features_of(taken: list[Word], words: list[Word]) -> list[float]:
    lines = {(word.page, word.run) for word in taken}
    whole = [word for word in words if (word.page, word.run) in lines]
    scores = [
        next(word.score for word in whole if (word.page, word.run) == line)
        for line in sorted(lines)
    ]
    usual = typical_height([word for word in words if word.page == taken[0].page])
    return [
        round(min(scores), 4),
        round(statistics.fmean(scores), 4),
        len(lines),
        round(statistics.median(word.height for word in taken) / usual, 3),
        round(min(1.0, width_of(taken) / (width_of(whole) or 1.0)), 3),
    ]


def sidecar(mapped: Mapped, words: list[Word]) -> dict[str, list[float]]:
    found = {
        name: features_of(taken, words)
        for name, (_, taken) in mapped.fields.items()
        if taken
    }
    for index, row in enumerate(mapped.rows):
        for cell, (_, taken) in row.items():
            if taken:
                found[f"lineItems.{index}.{cell}"] = features_of(taken, words)
    return found


def drafts_of(papers: list[Paper], mode: str) -> dict[str, object]:
    mapper: Callable[[list[Word]], Mapped] = MAPPERS[mode]
    documents = []
    for paper in papers:
        if "missing" in paper:
            documents.append(
                {
                    "id": paper["id"],
                    "source": paper["source"],
                    "pages": paper["pictures"],
                    "refused": paper["missing"],
                }
            )
            continue
        pages = pages_of(paper)
        words = words_of(pages)
        mapped = mapper(words)
        documents.append(
            {
                "id": paper["id"],
                "source": paper["source"],
                "pages": paper["pictures"],
                "seconds": round(sum(page.seconds for page in pages), 3),
                "draft": draft_of(
                    str(paper["id"]), str(paper["source"]), mapped, len(pages)
                ),
                "reasons": mapped.reasons,
                "features": sidecar(mapped, words),
            }
        )
    return {
        "mode": mode,
        "rules": rules_hash(),
        "rulesVersion": RULES_VERSION,
        "breakRate": 0,
        "documents": documents,
    }
