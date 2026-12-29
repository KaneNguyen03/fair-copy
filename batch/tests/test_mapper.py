import json
import random
from decimal import Decimal
from pathlib import Path
from typing import Any

import pytest
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.mapper.breaks import broken, misread
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.mapper.labels import labels_in
from fair_copy_batch.mapper.oracle import draft_of, generated_words
from fair_copy_batch.mapper.rules import (
    bare_amount,
    mapped_words,
    nearest_number,
)
from fair_copy_batch.mapper.words import Line, Word, lines_of, placed


def page(*lines: tuple[float, float, str]) -> list[Word]:
    words: list[Word] = []
    for left, top, text in lines:
        words += placed(
            text, (left, top, left + 0.0105 * max(1, len(text)), top + 0.014)
        )
    return words


def labels(text: str) -> list[tuple[str, str]]:
    return [
        (found.field, found.phrase.text)
        for found in labels_in(Line(page((0.05, 0.1, text))))
    ]


@pytest.mark.parametrize(
    "text",
    [
        "SPAGHETTI BOLOGNESE 45.000",
        "BOTTLE WATER 12.000",
        "TAXI FARE 20.000",
        "RESERVASI 5.000",
        "LOTUS 9.000",
        "Office Supplies Ltd",
    ],
)
def test_a_label_word_inside_another_word_is_no_label(text: str) -> None:
    assert labels(text) == []


@pytest.mark.parametrize(
    ("text", "field"),
    [
        ("TOTAL 45.000", "total"),
        ("T0TAL: 45.000", "total"),
        ("5UBTOTAL 45.000", "subtotal"),
        ("PB1 11% 4.500", "tax"),
        ("TATAL 45.000", "total"),
        ("Tổng tiền thanh toán: 45.000", "total"),
        ("Tong tien thanh toan: 45.000", "total"),
        ("INVOICE # INV-7", "number"),
    ],
)
def test_a_label_is_read_through_look_alikes_and_one_wrong_letter(
    text: str, field: str
) -> None:
    assert [name for name, _ in labels(text)] == [field]


@pytest.mark.parametrize(
    "text",
    ["15.04.2019", "15/04/2019", "12:30", "081234567890", "10%", "1234567890123", "A4"],
)
def test_a_date_a_phone_number_a_rate_and_a_long_run_are_no_amount(text: str) -> None:
    assert bare_amount(text) is None


@pytest.mark.parametrize(
    "text", ["45.000", "£1,234.50", "-£50.00", "Rp 45.000", "7.185 đ", "(-) 26.80"]
)
def test_a_printed_amount_is_an_amount(text: str) -> None:
    assert bare_amount(text.replace("(-)", "-")) is not None


def test_the_total_is_taken_by_its_label_and_not_by_its_size() -> None:
    mapped = mapped_words(
        page(
            (0.05, 0.10, "Harbour soup"),
            (0.60, 0.10, "35.250"),
            (0.05, 0.13, "Quince pie"),
            (0.60, 0.13, "51.181"),
            (0.05, 0.20, "TOTAL"),
            (0.60, 0.20, "86.431"),
            (0.05, 0.23, "TUNAI"),
            (0.60, 0.23, "100.000"),
        )
    )
    assert mapped.fields["total"][0] == "86.431"
    assert [row["amount"][0] for row in mapped.rows] == ["35.250", "51.181"]


def test_lines_are_read_by_the_columns_of_their_header() -> None:
    mapped = mapped_words(
        page(
            (0.10, 0.30, "Description"),
            (0.55, 0.30, "Qty"),
            (0.65, 0.30, "Unit price"),
            (0.85, 0.30, "Amount"),
            (0.10, 0.33, "Pens, pack of 12"),
            (0.56, 0.33, "3"),
            (0.66, 0.33, "£4.00"),
            (0.85, 0.33, "£12.00"),
            (0.60, 0.40, "Total"),
            (0.85, 0.40, "£12.00"),
        )
    )
    row = mapped.rows[0]
    assert {name: value[0] for name, value in row.items()} == {
        "description": "Pens, pack of 12",
        "quantity": "3",
        "unitPrice": "£4.00",
        "amount": "£12.00",
    }
    assert len(mapped.rows) == 1


def test_a_generated_paper_maps_to_its_printed_fields() -> None:
    (words, pages), truth = generated_words({"seed": 2, "paper": "invoice"})
    mapped = mapped_words(words)
    fields = truth["fields"]
    assert isinstance(fields, dict)
    for name in ("number", "total", "supplierTaxId", "issueDate"):
        assert mapped.fields[name][0].replace(" ", "") == str(
            fields[name]["text"]
        ).replace(" ", "")
    assert len(pages) == 1


def test_breaks_are_drawn_from_the_seed_and_change_nothing_at_rate_nought() -> None:
    words = page((0.05, 0.10, "TOTAL"), (0.60, 0.10, "86.431"))
    assert {word.text for word in broken(words, 0.0, "seed")} == {"TOTAL", "86.431"}
    once = broken(words * 20, 0.4, "seed")
    assert once == broken(words * 20, 0.4, "seed")
    assert once != broken(words * 20, 0.4, "another seed")


def test_broken_words_lose_digits_and_accents() -> None:
    words = page((0.05, 0.10, "7777777777 8888888888"), (0.05, 0.20, "Tổng Đồng"))
    texts = [word.text for word in broken(words * 20, 0.4, "seed")]
    whole = "".join(word.text for word in words) * 20
    assert sum(text.count("7") for text in texts) < whole.count("7")
    assert any("Tong" in text for text in texts)
    assert any("Dong" in text for text in texts)
    assert any("Tổng" in text for text in texts)
    assert all(texts)


def test_digits_and_accents_are_lost_at_the_rate_the_page_names() -> None:
    chance = random.Random("rates")
    read = [
        misread(Word("7777777777 Tổng", (0, 0, 1, 1)), 0.4, chance) for _ in range(1000)
    ]
    sevens = sum(word.text.count("7") for word in read)
    assert 8_800 < sevens < 9_200
    assert 330 < sum("Tong" in word.text for word in read) < 470


def test_an_amount_holds_twelve_digits_and_no_more() -> None:
    assert bare_amount("123.456.789.012") is not None
    assert bare_amount("1.234.567.890.123") is None


def test_the_amount_due_is_the_total_only_where_no_total_stands() -> None:
    due = [(0.05, 0.23, "Amount due"), (0.60, 0.23, "£40.00")]
    alone = mapped_words(page(*due))
    assert alone.fields["total"][0] == "£40.00"
    beside = mapped_words(page((0.05, 0.20, "Total"), (0.60, 0.20, "£48.00"), *due))
    assert beside.fields["total"][0] == "£48.00"
    assert beside.fields["amountDue"][0] == "£40.00"


def test_the_plain_total_beside_a_grand_total_is_the_subtotal() -> None:
    grand = [(0.05, 0.23, "GRAND TOTAL"), (0.60, 0.23, "95.074")]
    mapped = mapped_words(page((0.05, 0.20, "TOTAL"), (0.60, 0.20, "86.431"), *grand))
    assert mapped.fields["total"][0] == "95.074"
    assert mapped.fields["subtotal"][0] == "86.431"
    assert "subtotal" not in mapped_words(page(*grand)).fields


def test_the_nearest_number_mapper_takes_whatever_number_is_nearest() -> None:
    mapped = nearest_number(
        page(
            (0.05, 0.20, "TOTAL"),
            (0.60, 0.20, "86.431"),
            (0.05, 0.22, "CASH 100.000"),
        )
    )
    assert mapped.fields["total"][0] == "100.000"


def test_the_mapper_never_takes_a_sealed_document() -> None:
    items = items_of("test", ("generated", "cord", "fatura"))
    assert len(items) == 150
    assert (
        items_of("calibration", ("cord",)) and len(items_of("dev", ("fatura",))) == 100
    )


def test_lines_follow_the_paper_not_the_order_of_the_words() -> None:
    words = page((0.60, 0.10, "86.431"), (0.05, 0.10, "TOTAL"), (0.05, 0.20, "x"))
    assert [line.text for line in lines_of(list(reversed(words)))] == [
        "TOTAL 86.431",
        "x",
    ]


ANOTHER_HAND = json.loads(
    (Path(__file__).parent / "fixtures" / "another-hand.json").read_text()
)["pages"]
READ_BY_THE_FROZEN_MAPPER = {
    "v01",
    "v05",
    "v07",
    "v08",
    "v11",
    "v14",
    "v15",
    "v16",
    "v17",
    "v19",
    "v21",
    "v22",
    "v23",
    "v24",
    "v26",
    "v28",
    "v30",
}
MINOR_DIGITS = {"GBP": 2, "VND": 0, "IDR": 2}


def words_on(one: dict[str, Any]) -> list[Word]:
    words: list[Word] = []
    for line in one["lines"]:
        left, top = float(line["x"]), float(line["y"])
        width = min(0.98 - left, 0.0105 * len(line["text"]))
        words += placed(line["text"], (left, top, left + width, top + 0.014))
    return words


def as_written(one: dict[str, Any], value: object) -> bool:
    wanted = str(one["normalised"])
    if one["field"] in ("total", "subtotal", "tax"):
        minor = int(Decimal(wanted) * 10 ** MINOR_DIGITS[one["currency"]])
        return isinstance(value, dict) and value.get("minor") == minor
    if one["field"] == "supplierTaxId":
        digits = "".join(char for char in wanted if char.isdigit())
        return isinstance(value, dict) and digits in str(value.get("id"))
    if one["field"] == "number":
        plain = "".join(char for char in wanted.upper() if char.isalnum())
        return isinstance(value, str) and plain == "".join(
            char for char in value if char.isalnum()
        )
    return value == (wanted if one["field"].endswith("Date") else wanted.lower())


def test_the_labels_of_another_hand_read_as_the_frozen_mapper_read_them() -> None:
    drafts = [
        draft_of(one["id"], "generated", mapped_words(words_on(one)), 1)
        for one in ANOTHER_HAND
    ]
    right = {
        one["id"]
        for one, filled in zip(ANOTHER_HAND, fill(drafts), strict=True)
        if as_written(
            one, json.loads(filled.truth)["fields"][one["field"]].get("value")
        )
    }
    assert len(ANOTHER_HAND) == 30
    assert right == READ_BY_THE_FROZEN_MAPPER


ITEMS = (
    ("Remote support service, per hour", "3", "£40.00", "£120.00"),
    ("Total cable tidy, black", "2", "£6.50", "£13.00"),
    ("Discount card printing, box", "1", "£18.00", "£18.00"),
    ("Tax software, one seat", "4", "£25.00", "£100.00"),
)


def item_paper(*totals: tuple[str, str]) -> list[Word]:
    lines = [
        (0.10, 0.05, "Kestrel Lane IT Services Ltd"),
        (0.10, 0.30, "Description"),
        (0.55, 0.30, "Qty"),
        (0.65, 0.30, "Unit price"),
        (0.85, 0.30, "Amount"),
    ]
    for at, (name, quantity, unit, amount) in enumerate(ITEMS):
        top = 0.33 + 0.03 * at
        lines += [
            (0.10, top, name),
            (0.56, top, quantity),
            (0.66, top, unit),
            (0.85, top, amount),
        ]
    footer = ("Payment details", "Bank: Westmarch Bank", "Account: 12345678")
    for at, (label, amount) in enumerate(totals):
        top = 0.47 + 0.03 * at
        lines += [
            (0.10, top, footer[at]),
            (0.60, top, label),
            (0.85, top, amount),
        ]
    lines += [(0.10, 0.60, "Reference 4471 due 30"), (0.85, 0.60, "12.00")]
    return page(*lines)


def test_an_item_with_a_label_word_is_an_item_and_the_footer_is_none() -> None:
    mapped = mapped_words(
        item_paper(("Subtotal", "£251.00"), ("VAT 20%", "£50.20"), ("Total", "£301.20"))
    )
    assert [row["description"][0] for row in mapped.rows] == [one[0] for one in ITEMS]
    assert mapped.fields["total"][0] == "£301.20"
    assert mapped.fields["subtotal"][0] == "£251.00"
    assert "serviceCharge" not in mapped.fields
    assert "discount" not in mapped.fields


def test_a_table_ends_where_its_rows_end_when_no_total_is_read() -> None:
    mapped = mapped_words(item_paper(("Sbt", "£251.00")))
    assert [row["description"][0] for row in mapped.rows] == [one[0] for one in ITEMS]


def test_an_item_of_a_receipt_with_a_label_word_does_not_end_the_items() -> None:
    mapped = mapped_words(
        page(
            (0.05, 0.10, "Bike service, standard"),
            (0.60, 0.10, "45.00"),
            (0.05, 0.13, "Inner tube"),
            (0.60, 0.13, "6.50"),
            (0.05, 0.20, "TOTAL"),
            (0.60, 0.20, "51.50"),
        )
    )
    assert [row["amount"][0] for row in mapped.rows] == ["45.00", "6.50"]
    assert "serviceCharge" not in mapped.fields
