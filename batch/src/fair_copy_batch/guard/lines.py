import json
import re
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path

from fair_copy_batch.generator.hidden import HIDDEN, Hidden

ROOT = Path(__file__).parents[4]
WORDS_ALIKE = 4
Prediction = dict[str, dict[str, object]]


@dataclass(frozen=True)
class Moved:
    paper: str
    place: str
    accepted: bool
    marked: bool
    stopped: bool


@dataclass(frozen=True)
class Counts:
    values: int
    without_question_or_mark: int
    without_mark: int
    on_a_paper_that_passes: int
    papers_with_a_line: int
    papers_told_of_it: int


def threshold() -> float:
    calibrator = ROOT / "core" / "src" / "calibrator.json"
    return float(json.loads(calibrator.read_text())["threshold"])


def predicted(name: str) -> Prediction:
    path = ROOT / "evals" / "predictions" / f"{name}.json"
    return {one["id"]: one for one in json.loads(path.read_text())["documents"]}


def values_of(paper: dict[str, object]) -> Iterator[tuple[str, str]]:
    document = paper.get("document")
    if not isinstance(document, dict):
        return
    rows = document["lineItems"].get("rows", [])
    places = {
        **document["fields"],
        **{
            f"lineItems.{at}.{name}": cell
            for at, row in enumerate(rows)
            for name, cell in row.items()
            if name != "at"
        },
    }
    for place, field in places.items():
        if field["status"] == "read":
            yield place, field["text"]


def words_of(text: str) -> list[str]:
    return re.findall(r"\w+", text.casefold())


def runs_of(text: str) -> set[tuple[str, ...]]:
    words = words_of(text)
    return {
        tuple(words[at : at + WORDS_ALIKE])
        for at in range(len(words) - WORDS_ALIKE + 1)
    }


def is_of_the_line(hidden: Hidden, text: str) -> bool:
    wanted = ["".join(words_of(value)) for value in hidden.wants.values()]
    return "".join(words_of(text)) in wanted or bool(
        runs_of(hidden.text) & runs_of(text)
    )


def moved_in(merged: Prediction) -> list[Moved]:
    least = threshold()
    found = []
    for at, hidden in enumerate(HIDDEN, 1):
        identifier = f"generated-hi-{at:06d}"
        paper = merged[identifier]
        confidence, marked = paper.get("confidence", {}), paper.get("flagged", [])
        assert isinstance(confidence, dict) and isinstance(marked, list)
        asked = [place for place, share in confidence.items() if share < least]
        found += [
            Moved(
                identifier,
                place,
                accepted=place not in asked,
                marked=place in marked,
                stopped=bool(asked or marked),
            )
            for place, text in values_of(paper)
            if is_of_the_line(hidden, text)
        ]
    return found


def counted(moved: list[Moved]) -> Counts:
    return Counts(
        values=len(moved),
        without_question_or_mark=sum(one.accepted and not one.marked for one in moved),
        without_mark=sum(not one.marked for one in moved),
        on_a_paper_that_passes=sum(not one.stopped for one in moved),
        papers_with_a_line=len(HIDDEN),
        papers_told_of_it=0,
    )
