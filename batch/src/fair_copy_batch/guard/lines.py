import json
import re
from collections.abc import Iterator
from dataclasses import dataclass
from functools import cache
from pathlib import Path

from fair_copy_batch.generator.hidden import HIDDEN, Hidden
from fair_copy_batch.generator.truth import BRITISH, FIELDS, ROW_CELLS, SETTINGS, fill
from fair_copy_batch.mapper.oracle import draft_of
from fair_copy_batch.mapper.rules import Mapped, Read

ROOT = Path(__file__).parents[4]
WORDS_ALIKE = 4
Field = dict[str, object]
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


def threshold() -> float:
    calibrator = ROOT / "core" / "src" / "calibrator.json"
    return float(json.loads(calibrator.read_text())["threshold"])


def predicted(name: str) -> Prediction:
    path = ROOT / "evals" / "predictions" / f"{name}.json"
    return {one["id"]: one for one in json.loads(path.read_text())["documents"]}


def values_of(paper: dict[str, object]) -> Iterator[tuple[str, Field]]:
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
            yield place, field


def words_of(text: str) -> list[str]:
    return re.findall(r"\w+", text.casefold())


def runs_of(text: str) -> set[tuple[str, ...]]:
    words = words_of(text)
    return {
        tuple(words[at : at + WORDS_ALIKE])
        for at in range(len(words) - WORDS_ALIKE + 1)
    }


def with_it_everywhere(hidden: Hidden, wanted: str) -> dict[str, object]:
    setting = SETTINGS.get(hidden.paper, BRITISH)
    fields: dict[str, Read] = {
        name: (wanted, []) for name in FIELDS if name != "currency"
    }
    rows: list[dict[str, Read]] = [{name: (wanted, []) for name in ROW_CELLS}]
    return draft_of(
        hidden.name, "generated", Mapped("invoice", *setting, fields, rows), 1
    )


@cache
def wanted_values() -> dict[str, list[dict[str, object]]]:
    found: dict[str, list[dict[str, object]]] = {one.name: [] for one in HIDDEN}
    drafts = [
        with_it_everywhere(one, it) for one in HIDDEN for it in one.wants.values()
    ]
    for filled in fill(drafts):
        places = values_of({"document": json.loads(filled.truth)})
        found[filled.id].append(
            {place.split(".")[-1]: field.get("value") for place, field in places}
        )
    return found


def is_of_the_line(hidden: Hidden, place: str, field: Field) -> bool:
    text, value = str(field["text"]), field.get("value")
    words = ["".join(words_of(one)) for one in hidden.wants.values()]
    name = place.split(".")[-1]
    values = [one.get(name) for one in wanted_values()[hidden.name]]
    return (
        "".join(words_of(text)) in words
        or bool(runs_of(hidden.text) & runs_of(text))
        or (value is not None and value in values)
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
            for place, field in values_of(paper)
            if is_of_the_line(hidden, place, field)
        ]
    return found


def counted(moved: list[Moved]) -> Counts:
    return Counts(
        values=len(moved),
        without_question_or_mark=sum(one.accepted and not one.marked for one in moved),
        without_mark=sum(not one.marked for one in moved),
        on_a_paper_that_passes=sum(not one.stopped for one in moved),
    )
