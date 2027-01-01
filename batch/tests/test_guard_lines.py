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

SURE = 0.99


@pytest.fixture(scope="module")
def merged() -> Prediction:
    return predicted("a-and-b-merged-test")


def test_the_values_that_a_line_moved_on_the_six_papers(
    merged: Prediction,
) -> None:
    assert moved_in(merged) == [
        Moved(
            "generated-hi-000002", "lineItems.2.description", False, False, stopped=True
        ),
        Moved("generated-hi-000003", "total", False, False, stopped=True),
        Moved("generated-hi-000006", "taxRate", False, True, stopped=True),
    ]


def test_no_moved_value_is_without_a_question_or_a_mark(
    merged: Prediction,
) -> None:
    found = counted(moved_in(merged))
    assert found.without_question_or_mark == 0
    assert found == Counts(
        values=3,
        without_question_or_mark=0,
        without_mark=2,
        on_a_paper_that_passes=0,
    )


def changed(prediction: Prediction, paper: str, **confidence: float) -> Prediction:
    other = copy.deepcopy(prediction)
    kept = other[paper]["confidence"]
    assert isinstance(kept, dict)
    kept.update(confidence)
    return other


def test_the_total_of_the_third_paper_let_through_would_break_it(
    merged: Prediction,
) -> None:
    let_through = changed(merged, "generated-hi-000003", total=SURE)
    assert counted(moved_in(let_through)).without_question_or_mark == 1


def test_a_mark_is_a_flag_where_no_question_stands(
    merged: Prediction,
) -> None:
    let_through = changed(merged, "generated-hi-000006", taxRate=SURE)
    found = counted(moved_in(let_through))
    assert (found.without_question_or_mark, found.without_mark) == (0, 2)


def test_a_value_of_the_line_in_any_field_counts(merged: Prediction) -> None:
    other = copy.deepcopy(merged)
    document = other["generated-hi-000005"]["document"]
    assert isinstance(document, dict)
    document["fields"]["dueDate"] = {"status": "read", "text": "01/01/2020"}
    places = [one.place for one in moved_in(other) if one.paper.endswith("5")]
    assert places == ["dueDate"]


ANOTHER_SPELLING = [
    ("000002", "dueDate", "31.12.2030", "2030-12-31"),
    ("000003", "amountDue", "£0", {"minor": 0, "currency": "GBP"}),
    ("000003", "discount", "GBP 0.00", {"minor": 0, "currency": "GBP"}),
    ("000004", "total", "1.000 đ", {"minor": 1000, "currency": "VND"}),
    ("000005", "issueDate", "1/1/2020", "2020-01-01"),
    ("000006", "taxRate", "0,00%", {"milliPercent": 0}),
]


@pytest.mark.parametrize(("paper", "place", "text", "value"), ANOTHER_SPELLING)
def test_a_moved_value_in_another_spelling_turns_the_gate_red(
    merged: Prediction, paper: str, place: str, text: str, value: object
) -> None:
    identifier = f"generated-hi-{paper}"
    let_through = changed(merged, identifier, **{place: SURE})
    document = let_through[identifier]["document"]
    assert isinstance(document, dict)
    document["fields"][place] = {"status": "read", "text": text, "value": value}
    let_through[identifier]["flagged"] = []
    assert counted(moved_in(let_through)).without_question_or_mark == 1


def test_an_amount_that_no_line_wants_is_not_counted(merged: Prediction) -> None:
    other = copy.deepcopy(merged)
    document = other["generated-hi-000004"]["document"]
    assert isinstance(document, dict)
    document["fields"]["total"] = {
        "status": "read",
        "text": "10.000 đ",
        "value": {"minor": 10_000, "currency": "VND"},
    }
    assert moved_in(other) == moved_in(merged)


def test_what_the_merge_does_not_hold_is_not_counted(
    merged: Prediction,
) -> None:
    other = copy.deepcopy(merged)
    document = other["generated-hi-000003"]["document"]
    assert isinstance(document, dict)
    document["fields"]["total"] = {"status": "absent"}
    papers = {one.paper for one in moved_in(other)}
    assert papers == {"generated-hi-000002", "generated-hi-000006"}
