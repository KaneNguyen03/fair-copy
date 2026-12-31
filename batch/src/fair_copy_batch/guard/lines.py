from dataclasses import dataclass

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


def moved_in(merged: Prediction, *readers: Prediction) -> list[Moved]:
    raise NotImplementedError


def counted(moved: list[Moved]) -> Counts:
    raise NotImplementedError


def predicted(name: str) -> Prediction:
    raise NotImplementedError
