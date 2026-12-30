import json

import pytest
from fair_copy_batch.generator.truth import FIELDS, ROW_CELLS
from fair_copy_batch.vision.form import CELLS, HEADER, LINES, SCHEMA, TITLE
from fair_copy_batch.vision.tokens import lengths_and_logprobs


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


def entries(*texts: str) -> list[dict[str, object]]:
    return [
        {"bytes": list(text.encode()), "logprob": -index / 10}
        for index, text in enumerate(texts)
    ]


def test_the_fence_round_an_answer_is_cut_from_its_tokens() -> None:
    content = '{"a":"đ"}'
    told = entries("```json", '\n{"a', '":"', "đ", '"}\n```', "")
    assert lengths_and_logprobs(content, told) == [3, -0.1, 3, -0.2, 2, -0.3, 2, -0.4]


def test_tokens_that_spell_another_answer_are_refused() -> None:
    with pytest.raises(RuntimeError, match="do not spell its answer"):
        lengths_and_logprobs(json.dumps({"a": 1}), entries('{"a"', ": 2}"))
