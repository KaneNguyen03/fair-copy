import pytest
from fair_copy_batch.mapper.breaks import broken
from fair_copy_batch.mapper.command import items_of
from fair_copy_batch.mapper.labels import labels_in
from fair_copy_batch.mapper.oracle import generated_words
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
        ("PB1 10% 4.500", "tax"),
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
            (0.05, 0.10, "Nasi goreng"),
            (0.60, 0.10, "35.000"),
            (0.05, 0.13, "Ayam bakar"),
            (0.60, 0.13, "50.000"),
            (0.05, 0.20, "TOTAL"),
            (0.60, 0.20, "85.000"),
            (0.05, 0.23, "TUNAI"),
            (0.60, 0.23, "100.000"),
        )
    )
    assert mapped.fields["total"][0] == "85.000"
    assert [row["amount"][0] for row in mapped.rows] == ["35.000", "50.000"]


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
    words = page((0.05, 0.10, "TOTAL"), (0.60, 0.10, "85.000"))
    assert {word.text for word in broken(words, 0.0, "seed")} == {"TOTAL", "85.000"}
    once = broken(words * 20, 0.4, "seed")
    assert once == broken(words * 20, 0.4, "seed")
    assert once != broken(words * 20, 0.4, "another seed")


def test_the_nearest_number_mapper_takes_whatever_number_is_nearest() -> None:
    mapped = nearest_number(
        page(
            (0.05, 0.20, "TOTAL"),
            (0.60, 0.20, "85.000"),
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
    words = page((0.60, 0.10, "85.000"), (0.05, 0.10, "TOTAL"), (0.05, 0.20, "x"))
    assert [line.text for line in lines_of(list(reversed(words)))] == [
        "TOTAL 85.000",
        "x",
    ]
