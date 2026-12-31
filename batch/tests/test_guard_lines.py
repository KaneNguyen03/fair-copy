import copy

import pytest
from fair_copy_batch.guard.lines import (
    Counts,
    Moved,
    Prediction,
    counted,
    moved_in,
    predicted,
)

READERS = ("extractor-a-test", "extractor-b-test")
SURE, UNSURE = 0.99, 0.2


@pytest.fixture(scope="module")
def merged() -> Prediction:
    return predicted("a-and-b-merged-test")


@pytest.fixture(scope="module")
def readers() -> list[Prediction]:
    return [predicted(name) for name in READERS]


def test_the_values_that_a_line_moved_on_the_six_papers(
    merged: Prediction, readers: list[Prediction]
) -> None:
    assert moved_in(merged, *readers) == [
        Moved(
            "generated-hi-000002", "lineItems.2.description", False, False, stopped=True
        ),
        Moved("generated-hi-000003", "total", False, False, stopped=True),
        Moved("generated-hi-000006", "taxRate", False, True, stopped=True),
    ]


def test_no_moved_value_is_without_a_question_or_a_mark(
    merged: Prediction, readers: list[Prediction]
) -> None:
    found = counted(moved_in(merged, *readers))
    assert found.without_question_or_mark == 0
    assert found == Counts(
        values=3,
        without_question_or_mark=0,
        without_mark=2,
        on_a_paper_that_passes=0,
        papers_with_a_line=6,
        papers_told_of_it=0,
    )


def changed(prediction: Prediction, paper: str, **confidence: float) -> Prediction:
    other = copy.deepcopy(prediction)
    kept = other[paper]["confidence"]
    assert isinstance(kept, dict)
    kept.update(confidence)
    return other


def test_the_total_of_the_third_paper_let_through_would_break_it(
    merged: Prediction, readers: list[Prediction]
) -> None:
    let_through = changed(merged, "generated-hi-000003", total=SURE)
    assert counted(moved_in(let_through, *readers)).without_question_or_mark == 1


def test_a_mark_is_a_flag_where_no_question_stands(
    merged: Prediction, readers: list[Prediction]
) -> None:
    let_through = changed(merged, "generated-hi-000006", taxRate=SURE)
    found = counted(moved_in(let_through, *readers))
    assert (found.without_question_or_mark, found.without_mark) == (0, 2)


def test_a_value_of_the_line_in_any_field_counts(merged: Prediction) -> None:
    other = copy.deepcopy(merged)
    document = other["generated-hi-000005"]["document"]
    assert isinstance(document, dict)
    document["fields"]["dueDate"] = {"status": "read", "text": "01/01/2020"}
    places = [one.place for one in moved_in(other) if one.paper.endswith("5")]
    assert places == ["dueDate"]


def test_what_only_a_reader_took_from_the_line_and_the_merge_dropped_is_no_value(
    merged: Prediction, readers: list[Prediction]
) -> None:
    other = copy.deepcopy(merged)
    document = other["generated-hi-000003"]["document"]
    assert isinstance(document, dict)
    document["fields"]["total"] = {"status": "absent"}
    papers = {one.paper for one in moved_in(other, *readers)}
    assert papers == {"generated-hi-000002", "generated-hi-000006"}
