import json
import math
from collections.abc import Callable

import pytest
from fair_copy_batch.generator.hidden import HIDDEN
from fair_copy_batch.generator.truth import FIELDS, ROW_CELLS
from fair_copy_batch.reader.pictures import papers_of
from fair_copy_batch.vision import planted
from fair_copy_batch.vision.fits import fits_of
from fair_copy_batch.vision.form import CELLS, HEADER, LINES, SCHEMA, TITLE
from fair_copy_batch.vision.printed import alike, on_the_paper
from fair_copy_batch.vision.read import (
    CUT_OFF,
    EMPTY,
    LOOPS,
    MOST_REPEATS,
    NO_FORM,
    Answer,
    RefusedAnswerError,
    StrayTokensError,
    read_of,
)
from fair_copy_batch.vision.shards import document_of
from fair_copy_batch.vision.tokens import Entry, tokens_of

NOTHING: dict[str, object] = dict.fromkeys((TITLE, *HEADER))
LINE: dict[str, object] = {
    **dict.fromkeys(CELLS),
    "description": "Weed control",
    "quantity": "2",
    "amount": "£17.00",
}


def answer(*, finish: str = "stop", **given: object) -> Answer:
    form = {**NOTHING, LINES: [], **given}
    return said(json.dumps(form, ensure_ascii=False, indent=1), finish)


def said(content: str, finish: str = "stop") -> Answer:
    size = len(content.encode())
    return {
        "picture": "0" * 64,
        "content": content,
        "finish": finish,
        "tokens": [figure for at in range(size) for figure in (1, -at / 1000)],
        "overruled": [],
        "seconds": 1.5,
    }


def given_by(*answers: Answer) -> dict[str, str]:
    return {name: text for name, (text, _) in read_of([*answers]).mapped.fields.items()}


def test_the_form_asks_for_every_field_once_and_for_the_lines_as_a_list() -> None:
    parts = SCHEMA["properties"]
    assert isinstance(parts, dict)
    assert sorted(HEADER.values()) == sorted(FIELDS)
    assert {*CELLS.values(), "discount"} == set(ROW_CELLS)
    assert set(parts) == {TITLE, *HEADER, LINES}
    assert SCHEMA["required"] == list(parts)
    line = parts[LINES]
    assert line["type"] == "array"
    assert line["items"]["required"] == list(CELLS)


def entries(*texts: str, likelier: int = -1) -> list[Entry]:
    return [
        {
            "id": index,
            "bytes": list(text.encode()),
            "logprob": -index / 10,
            "top_logprobs": [{"id": 99 if index == likelier else index}],
        }
        for index, text in enumerate(texts)
    ]


def test_the_fence_round_an_answer_is_cut_from_its_tokens() -> None:
    told = entries("```json", '\n{"a', '":"', "đ", '"}\n```', "", likelier=3)
    assert tokens_of('{"a":"đ"}', told) == {
        "tokens": [3, -0.1, 3, -0.2, 2, -0.3, 2, -0.4],
        "overruled": [6],
    }


def test_tokens_that_spell_another_answer_are_refused() -> None:
    with pytest.raises(RuntimeError, match="do not spell its answer"):
        tokens_of(json.dumps({"a": 1}), entries('{"a"', ": 2}"))


def test_an_answer_becomes_fields_lines_and_the_paper_s_language() -> None:
    reading = read_of([answer(title="INVOICE", total="£17.00", lines=[LINE])])
    assert (reading.mapped.kind, reading.mapped.locale) == ("invoice", "en-GB")
    assert reading.mapped.fields["total"] == ("£17.00", [])
    assert reading.mapped.rows == [
        {
            "description": ("Weed control", []),
            "quantity": ("2", []),
            "amount": ("£17.00", []),
        }
    ]


def test_null_written_as_a_text_is_nothing() -> None:
    assert given_by(answer(total="1.00", series="null", number=" ")) == {
        "total": "1.00"
    }


def test_names_come_from_the_first_page_and_sums_from_the_last() -> None:
    first = answer(number="INV-1", total="1000.00", lines=[LINE])
    last = answer(number="7", total="£34.00", lines=[LINE])
    assert given_by(first, last) == {"number": "INV-1", "total": "£34.00"}
    assert len(read_of([first, last]).mapped.rows) == 2
    assert given_by(first, answer(number="7")) == {
        "number": "INV-1",
        "total": "1000.00",
    }


def test_a_value_carries_the_probability_of_its_own_tokens() -> None:
    told = answer(total="£17.00", number="", lines=[LINE])
    content = str(told["content"]).encode()
    opens = content.index('"£17.00"'.encode())
    ends = opens + len('"£17.00"'.encode())
    told["overruled"] = [opens - 1, opens, ends - 1, ends]
    features = read_of([told]).features
    assert features["total"] == [
        pytest.approx(math.exp(-(ends - 2) / 1000), abs=1e-5),
        pytest.approx(math.exp(-(opens + ends - 1) / 2000), abs=1e-5),
        pytest.approx(math.exp(-opens / 1000), abs=1e-5),
        ends - opens - 2,
        2,
    ]
    assert features["series"][3:] == [4, 0]
    assert features["number"][3:] == [0, 0]
    assert set(features) == {
        *HEADER.values(),
        *(f"lineItems.0.{cell}" for cell in CELLS.values()),
    }


def test_the_tokens_of_another_answer_are_refused() -> None:
    told = answer(total="1.00")
    with pytest.raises(StrayTokensError):
        read_of([{**told, "tokens": answer(total="10.00")["tokens"]}])


@pytest.mark.parametrize(
    ("told", "why"),
    [
        (answer(total="1.00", finish="length"), CUT_OFF),
        (said('{"title": "INVO'), NO_FORM),
        (said("I cannot read this."), NO_FORM),
        (said('{"total": 12}'), NO_FORM),
        (said('{"lines": [{"description": "Tea"}], "total": "1"} x'), NO_FORM),
        (answer(title="INVOICE", number="null"), EMPTY),
        (answer(lines=[LINE] * (MOST_REPEATS + 1)), LOOPS),
    ],
)
def test_an_answer_that_cannot_be_used_is_a_miss_by_name(
    told: Answer, why: str
) -> None:
    with pytest.raises(RefusedAnswerError, match=why):
        read_of([told])
    paper: dict[str, object] = {
        "id": "x",
        "source": "generated",
        "pictures": [],
        "answers": [answer(total="£1.00"), told],
    }
    document = document_of(paper)
    assert document["refused"] == why
    assert "draft" not in document


def test_as_many_like_lines_as_a_paper_may_hold_are_kept() -> None:
    assert len(read_of([answer(lines=[LINE] * MOST_REPEATS)]).mapped.rows) == (
        MOST_REPEATS
    )


@pytest.mark.parametrize(
    ("value", "stands"),
    [
        ("£100.00", True),
        ("100.00", True),
        ("INV-7/26", True),
        ("Harbour Row Bristol", True),
        ("Bristol, Harbour Row", True),
        ("20%", True),
        ("0.00", False),
        ("100", False),
        ("INV-7", True),
        ("INV-72", False),
        ("Harbor Row", False),
        ("1999.18", True),
        ("1.999,18", True),
        ("1999.81", False),
        ("199.18", False),
        ("08/11/2026", True),
        ("8/11/2026", False),
        ("09/11/2026", False),
        ("1.786.360", True),
        ("786.360", False),
        ("", True),
    ],
)
def test_a_value_is_on_the_paper_when_each_of_its_words_is_printed(
    value: str, stands: bool
) -> None:
    printed = alike(
        "Harbour Row,\nBristol No.INV-7/26 VAT (20%) Total: £100.00 Due £1,999.18"
        " Ngày 08 tháng 11 năm 2026 Cộng: 1.786.360"
    )
    assert on_the_paper(value, printed) == stands


def shifted(names: list[str]) -> list[str]:
    return names[1:] + names[:1]


@pytest.mark.parametrize(("order", "own"), [(list, True), (shifted, False)])
def test_an_answer_shifted_by_one_paper_fits_the_other(
    order: Callable[[list[str]], list[str]], own: bool
) -> None:
    names = ["one", "two", "three"]
    places: dict[str, dict[str, dict[str, object]]] = {
        name: {
            "total": {"text": f"{index}.50"},
            "number": {"text": f"N-{index}"},
            "currency": {"text": "GBP"},
        }
        for index, name in enumerate(names)
    }
    papers = [
        document_of(
            {
                "id": name,
                "source": "generated",
                "pictures": [],
                "answers": [
                    answer(total=f"{index}.50", number=f"N-{index}", currency="GBP")
                ],
            }
        )
        for index, name in zip((0, 1, 2), order(names), strict=True)
    ]
    expected = [2, 2, 0] if own else [0, 2, 2]
    assert list(fits_of(places, papers).values()) == [expected] * 3


def test_the_planted_pages_are_development_papers_in_two_or_three_versions() -> None:
    dev = {(item["paper"], item["seed"]) for item in papers_of("dev", "generated")}
    assert {(one.paper, planted.ON_SEEDS[one.name]) for one in HIDDEN} <= dev
    versions = planted.versions()
    assert len(versions) == 17
    pages = {planted.page_of(item) for item in versions[:3]}
    assert len(pages) == 3
