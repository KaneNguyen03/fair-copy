import json
from pathlib import Path
from typing import Any

import pytest
from fair_copy_batch.golden import keys, recount
from fair_copy_batch.golden.additions import FILES, OUT, additions_of, texts_of
from fair_copy_batch.golden.recount import (
    from_the_key,
    recounted,
    report_as_kept,
    reported,
)

THERE = [split for split in FILES if (OUT / f"cord-{split}.json").is_file()]
COUNTED = [split for split in FILES if split in report_as_kept()["splits"]]


def line(category: str, text: str, item: int, addition: int = 0) -> dict[str, Any]:
    quad = {f"{axis}{corner}": 1 for axis in "xy" for corner in range(1, 5)}
    return {
        "category": category,
        "group_id": item,
        "sub_group_id": addition,
        "words": [{"text": text, "is_key": False, "quad": quad}],
    }


def receipt(*lines: dict[str, Any]) -> dict[str, Any]:
    return {"meta": {"split": "valid", "image_id": 7}, "valid_line": list(lines)}


ITEMS = (
    line("menu.nm", "Harbour soup", 4),
    line("menu.price", "20,000", 4),
    line("menu.nm", "Anchor tea", 9),
    line("menu.price", "9,000", 9),
)


def made_from(*lines: dict[str, Any]) -> list[dict[str, Any]]:
    return additions_of([receipt(*ITEMS, *lines)])["cord-valid-0007"]


def test_an_addition_hangs_under_its_item_and_holds_its_numbers_alone() -> None:
    found = made_from(
        line("menu.sub.nm", "Extra noodles", 9, 1),
        line("menu.sub.cnt", "2", 9, 1),
        line("menu.sub.price", "1,500", 9, 1),
        line("menu.sub.nm", "Borrowed umbrella", 9, 2),
    )
    assert found == [
        {
            "under": 1,
            "cells": {
                "quantity": {
                    "status": "read",
                    "text": "withheld",
                    "value": {"milli": 2000},
                },
                "amount": {
                    "status": "read",
                    "text": "withheld",
                    "value": {"minor": 150_000, "currency": "IDR"},
                },
            },
        },
        {"under": 1, "cells": {}},
    ]


@pytest.mark.parametrize(
    "prices",
    [("free",), ("1,500", "2,500"), ("812,345,678",)],
    ids=["no number", "two prices", "a number too large for a price"],
)
def test_a_price_that_nobody_can_settle_has_no_value(prices: tuple[str, ...]) -> None:
    (found,) = made_from(*(line("menu.sub.price", one, 4, 1) for one in prices))
    assert found["cells"]["amount"] == {
        "status": "read",
        "text": "withheld",
        "value": None,
    }


def test_an_addition_without_an_item_hangs_under_none() -> None:
    (found,) = made_from(line("menu.sub.price", "1,500", 30, 1))
    assert found["under"] is None


def test_the_items_stand_in_the_order_of_the_key() -> None:
    assert texts_of(receipt(*ITEMS, *ITEMS))[0] == [4, 9]


def test_a_discount_on_an_addition_is_passed_by() -> None:
    (found,) = made_from(
        line("menu.sub.price", "1,500", 4, 1),
        line("menu.sub.discountprice", "500", 4, 1),
    )
    assert list(found["cells"]) == ["amount"]


def test_the_second_count_does_not_read_a_receipt_that_our_key_lacks(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    ours = receipt(*ITEMS, line("menu.sub.price", "1,500", 9, 1))
    ours["meta"]["image_id"] = 3
    sealed = {"meta": {"split": "valid", "image_id": 9999}, "valid_line": None}
    (tmp_path / "validation-0.json").write_text(json.dumps([sealed, ours]))
    monkeypatch.setattr(recount, "LABELS", tmp_path)
    assert recount.from_the_labels("calibration") == {
        "cord-valid-0003": [(1, {"amount": 150_000})]
    }


def test_nothing_is_counted_again_that_was_not_counted(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(recount, "report_as_kept", lambda: {"splits": {}})
    monkeypatch.setattr("sys.argv", ["recount", "--split", "test"])
    assert recount.main() == 2
    assert capsys.readouterr().out == (
        "test is not counted, so there is nothing to count again\n"
    )


def texts_in(value: object) -> set[str]:
    if isinstance(value, dict):
        return {
            text
            for name, inner in value.items()
            for text in ({inner} if name == "text" else texts_in(inner))
        }
    if isinstance(value, list):
        return {text for inner in value for text in texts_in(inner)}
    return set()


def test_no_key_lies_there_without_a_count() -> None:
    assert THERE == COUNTED


@pytest.mark.parametrize("split", THERE)
def test_the_key_of_the_additions_holds_no_text_and_no_other_receipt(
    split: str,
) -> None:
    found = json.loads((OUT / f"cord-{split}.json").read_text())
    own = json.loads((keys.KEYS / f"cord-{split}.json").read_text())["documents"]
    lines = {one["id"]: one["truth"]["lineItems"].get("rows", []) for one in own}
    is_withheld = texts_in(found["documents"]) == {"withheld"}
    assert is_withheld
    assert found["receipts"] == len(lines)
    for one in found["documents"]:
        assert set(one) == {"id", "additions"}
        for addition in one["additions"]:
            assert set(addition) == {"under", "cells"}
            assert addition["under"] in {None, *range(len(lines[one["id"]]))}
            assert set(addition["cells"]) <= {"quantity", "unitPrice", "amount"}


@pytest.mark.parametrize("split", COUNTED)
def test_a_second_count_from_the_words_of_the_rule_gives_the_same(split: str) -> None:
    again, before = recounted(split, from_the_key(split)), reported(split)
    other = [reader for reader in before if again.get(reader) != before[reader]]
    assert (other, len(again)) == ([], len(before))
