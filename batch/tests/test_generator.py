import hashlib
import json
import math
import os
import random
import re
import struct
import subprocess
import sys
import unicodedata
from dataclasses import replace
from datetime import date, datetime, timedelta
from fractions import Fraction
from functools import cache
from itertools import pairwise
from pathlib import Path
from typing import Any

import pypdfium2
import pytest
import typst
from fair_copy_batch.generator.draw import (
    Line,
    draw_invoice,
    draw_long_invoice,
    half_up,
    look_of,
    money,
    printed,
    rates_of,
    tax_of,
)
from fair_copy_batch.generator.generate import (
    Built,
    build,
    document_id,
    generate,
    page_names,
    written,
)
from fair_copy_batch.generator.hidden import ANOTHER_ACCOUNT, HIDDEN, hidden_of
from fair_copy_batch.generator.name_check import (
    KEPT,
    REJECTED,
    SHOP_VAT_NOT_FOUND,
    SPARE_VAT_NOT_FOUND,
    VAT_NOT_FOUND,
    VN_BRANDS_KEPT,
    VN_BRANDS_REJECTED,
    VN_PLACES_KEPT,
    VN_SPARE_TAX_CODES_NOT_FOUND,
    VN_STREETS_KEPT,
    VN_STREETS_REJECTED,
    VN_TAX_CODES_NOT_FOUND,
    VN_WARDS_KEPT,
    VN_WARDS_REJECTED,
)
from fair_copy_batch.generator.order import draw_order, printed_order
from fair_copy_batch.generator.pools import (
    BUYERS,
    CADENCE,
    SHOPS,
    SPLITS,
    SUPPLIERS,
)
from fair_copy_batch.generator.receipt import draw_receipt, printed_receipt
from fair_copy_batch.generator.render import FONTS, TEMPLATES, Mark, invoice_input
from fair_copy_batch.generator.truth import FIELDS, ROOT, Filled, fill
from fair_copy_batch.generator.vietnam import (
    HOUSE_ONE,
    HOUSE_TWO,
    LAYOUT_ONE_FONTS,
    LAYOUT_TWO_FONT,
    LAYOUT_TWO_INK,
    LONGEST_DIGIT_RUN,
    PARTIES,
    House,
    draw_vn,
    printed_vn,
    vn_words,
)
from fair_copy_batch.generator.vietnam import SPLIT_OF as VN_SPLIT_OF
from fair_copy_batch.generator.vn_pools import (
    FIRMS,
    LAYOUT_ONE_BUYERS,
    LAYOUT_ONE_SELLERS,
    LAYOUT_TWO_BUYERS,
    LAYOUT_TWO_SELLERS,
    RATE_OF_BASIS,
)

CASES = (
    *(("invoice", seed) for seed in range(1, 21)),
    *(("receipt", seed) for seed in range(1, 13)),
    *(("order", seed) for seed in range(1, 11)),
    *(("long", seed) for seed in (1, 2, 3, 4, 5, 100)),
    *(("vn1", seed) for seed in range(1, 13)),
    *(("vn2", seed) for seed in range(1, 11)),
    *(("hi", seed) for seed in range(1, 7)),
)
VN_PAPERS = ("vn1", "vn2")
SAMPLES = ROOT / "docs" / "generator" / "samples"
SAMPLE_CASES = (
    ("invoice", 15),
    ("invoice", 32),
    ("invoice", 333),
    ("receipt", 10),
    ("order", 17),
    ("long", 100),
    ("vn1", 9),
    ("vn2", 2),
    ("hi", 1),
)
DRAWN = tuple(range(1, 201))
OFCOM_DRAMA_RANGES = (*(f"011{area} 496 0" for area in range(3, 9)), "01632 960")
VAT_PRINTED = re.compile(r"GB ?(\d{3}) ?(\d{4}) ?(\d{2})")
SEASON_OR_YEAR = re.compile(
    r"\b(19|20)\d{2}\b|winter|summer|spring|autumn|christmas|easter", re.IGNORECASE
)
TEMPLATE_FOLDER = ROOT / "batch/src/fair_copy_batch/generator/templates"


@cache
def built(paper: str, seed: int) -> Built:
    return build(seed, paper)


FILLS: dict[tuple[str, int], Filled] = {}


FILLED_TOGETHER = (
    *CASES,
    *(
        (hidden.paper, hidden.seed)
        for hidden in HIDDEN
        if (hidden.paper, hidden.seed) not in CASES
    ),
)


def filled() -> dict[tuple[str, int], Filled]:
    if any(case not in FILLS for case in FILLED_TOGETHER):
        FILLS.update(
            zip(
                FILLED_TOGETHER,
                fill([built(*case).draft for case in FILLED_TOGETHER]),
                strict=True,
            )
        )
    return FILLS


def one_filled(case: tuple[str, int]) -> Filled:
    if case not in FILLS:
        FILLS[case] = fill([built(*case).draft])[0]
    return FILLS[case]


def case_id(case: tuple[str, int]) -> str:
    return f"{case[0]}-{case[1]}"


@cache
def drawn() -> dict[tuple[str, int], dict[str, object]]:
    found: dict[tuple[str, int], dict[str, object]] = {}
    for seed in DRAWN:
        found["invoice", seed] = printed(draw_invoice(seed))
        found["receipt", seed] = printed_receipt(draw_receipt(seed))
        found["order", seed] = printed_order(draw_order(seed))
        found["long", seed] = printed(draw_long_invoice(seed))
    return found


def truth_of(case: tuple[str, int]) -> dict[str, Any]:
    found = json.loads(
        (filled()[case] if case in FILLED_TOGETHER else one_filled(case)).truth
    )
    assert isinstance(found, dict)
    return found


def section(data: dict[str, object], name: str) -> dict[str, object]:
    value = data[name]
    assert isinstance(value, dict)
    return value


def strings_in(value: object) -> list[str]:
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        return [text for item in value.values() for text in strings_in(item)]
    if isinstance(value, list):
        return [text for item in value for text in strings_in(item)]
    return []


def normalized(text: str) -> str:
    return " ".join(text.split())


def holds(outer: str, inner: str) -> bool:
    return f" {normalized(inner)} " in f" {outer} "


def pence(text: object) -> int:
    assert isinstance(text, str)
    return int(text.replace("£", "").replace(",", "").replace(".", ""))


def read_cells(draft: dict[str, object]) -> list[tuple[str, str, int, list[float]]]:
    found = []
    fields = draft["fields"]
    assert isinstance(fields, dict)
    for name, field in fields.items():
        if field["status"] == "read":
            place = field["at"][0]
            found.append((name, field["text"], place["page"], place["box"]))
    line_items = draft["lineItems"]
    assert isinstance(line_items, dict)
    for index, row in enumerate(line_items["rows"]):
        for name, cell in row.items():
            if name != "at" and cell["status"] == "read":
                place = cell["at"][0]
                found.append(
                    (f"row {index} {name}", cell["text"], place["page"], place["box"])
                )
    return found


def page_texts(pdf: bytes) -> list[str]:
    with pypdfium2.PdfDocument(pdf) as document:
        return [
            normalized(document[index].get_textpage().get_text_range())
            for index in range(len(document))
        ]


def page_text(pdf: bytes) -> str:
    return " ".join(page_texts(pdf))


def texts_in_boxes(pdf: bytes, places: list[tuple[int, list[float]]]) -> list[str]:
    found = []
    with pypdfium2.PdfDocument(pdf) as document:
        pages = [document[index] for index in range(len(document))]
        layers = [sheet.get_textpage() for sheet in pages]
        for page, box in places:
            width, height = pages[page - 1].get_size()
            left, top, right, bottom = box
            found.append(
                normalized(
                    layers[page - 1].get_text_bounded(
                        left * width,
                        height - bottom * height,
                        right * width,
                        height - top * height,
                    )
                )
            )
    return found


def numbers_in(text: str) -> set[str]:
    return {token for token in text.split(" ") if re.search(r"\d", token)}


def hidden_texts(data: dict[str, object]) -> list[str]:
    hidden = data.get("hidden")
    if not isinstance(hidden, dict):
        return []
    return [str(hidden[key]) for key in ("text", "figure") if hidden[key]]


def vn_loose_texts(data: dict[str, object]) -> list[str]:
    meta = section(data, "meta")
    totals = section(data, "totals")
    signature = section(data, "signature")
    rows = data["lines"]
    assert isinstance(rows, list)
    rates = totals["rates"]
    assert rates is None or isinstance(rates, list)
    numbering = data["numbering"]
    assert numbering is None or isinstance(numbering, list)
    return [
        str(meta["payment"]),
        str(meta["authority"]),
        *(str(value) for value in section(data, "lookup").values()),
        str(totals["words"]),
        str(signature["date"]),
        str(signature["serial"]),
        *([str(meta["form"])] if meta["form"] else []),
        *(str(row[key]) for row in rows for key in ("index", "unit")),
        *(str(cell) for cell in numbering or []),
        *(
            str(rate[key])
            for rate in rates or []
            for key in ("rate", "net", "tax", "gross")
        ),
    ]


def loose_texts(one: Built) -> list[str]:
    data = one.data
    if data["paper"] in VN_PAPERS:
        return vn_loose_texts(data) + hidden_texts(data)
    if one.paper == "receipt":
        payment = section(data, "payment")
        return [
            str(section(data, "shop")["phone"]),
            str(payment["method"]),
            *(str(payment[key]) for key in ("tendered", "change") if payment[key]),
        ]
    if one.paper == "order":
        meta = section(data, "meta")
        buyer = section(data, "buyer")
        return [
            str(buyer["phone"]),
            str(buyer["email"]),
            str(meta["deliver"]),
            str(meta["orderedBy"]),
        ]
    supplier = section(data, "supplier")
    totals = section(data, "totals")
    rates = totals["rates"]
    assert rates is None or isinstance(rates, list)
    count = one.rendered.page_count
    return [
        str(supplier["phone"]),
        str(supplier["email"]),
        str(supplier["web"]),
        str(section(data, "payment")["bank"]),
        str(section(data, "look")["title"]),
        str(section(data, "meta")["terms"]),
        *([str(totals["net"])] if totals["net"] else []),
        *(str(rate[key]) for rate in rates or [] for key in ("rate", "net", "vat")),
        *(f"Page {page} of {count}" for page in range(1, count + 1) if data["paged"]),
        *hidden_texts(data),
    ]


def unlisted_numbers(one: Built) -> set[str]:
    known = set()
    for _, text, _, _ in read_cells(one.draft):
        known |= numbers_in(normalized(text))
    listed = set().union(*(numbers_in(text) for text in loose_texts(one)))
    return numbers_in(page_text(one.rendered.pdf)) - known - listed


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_truth_fits_the_schema_and_raises_no_flag(case: tuple[str, int]) -> None:
    result = filled()[case]
    assert result.errors == ()
    assert result.flags == ()
    assert written(built(*case), result)


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_box_holds_its_own_text(case: tuple[str, int]) -> None:
    one = built(*case)
    cells = read_cells(one.draft)
    inside = texts_in_boxes(
        one.rendered.pdf, [(page, box) for _, _, page, box in cells]
    )
    misses = [
        (name, text, found)
        for (name, text, _, _), found in zip(cells, inside, strict=True)
        if found != normalized(text)
    ]
    assert misses == []


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_the_text_layer_holds_every_value_of_the_truth(case: tuple[str, int]) -> None:
    one = built(*case)
    text = page_text(one.rendered.pdf)
    assert [
        name for name, value, _, _ in read_cells(one.draft) if not holds(text, value)
    ] == []


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_the_page_holds_no_number_the_truth_does_not_know(
    case: tuple[str, int],
) -> None:
    assert unlisted_numbers(built(*case)) == set()


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_figure_without_a_field_is_printed_as_listed(
    case: tuple[str, int],
) -> None:
    one = built(*case)
    text = page_text(one.rendered.pdf)
    assert [loose for loose in loose_texts(one) if loose not in text] == []


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_line_is_printed_once(case: tuple[str, int]) -> None:
    one = built(*case)
    text = page_text(one.rendered.pdf)
    line_items = one.draft["lineItems"]
    assert isinstance(line_items, dict)
    counts = [
        text.count(normalized(row["description"]["text"])) for row in line_items["rows"]
    ]
    assert counts == [1] * len(counts)


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_document_has_the_pages_its_paper_allows(case: tuple[str, int]) -> None:
    one = built(*case)
    count = one.rendered.page_count
    assert (2 <= count <= 3) if case[0] == "long" else count == 1
    assert one.draft["pageCount"] == count == len(one.rendered.pngs)
    assert {mark.page for mark in one.rendered.marks} == set(range(1, count + 1))


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "long"], ids=case_id
)
def test_the_totals_of_a_long_invoice_share_their_page_with_lines(
    case: tuple[str, int],
) -> None:
    marks = built(*case).rendered.marks
    total_page = next(mark.page for mark in marks if mark.key == "total")
    row_pages = {mark.page for mark in marks if mark.key.startswith("row-")}
    assert total_page == max(row_pages) == built(*case).rendered.page_count
    assert {mark.page for mark in marks if not mark.key.startswith("row-")} - {
        1,
        total_page,
    } == set()


def test_a_long_invoice_counts_its_own_pages() -> None:
    one = built("long", 1)
    assert one.rendered.page_count == 2
    assert one.draft["pageCount"] == 2
    assert len(one.rendered.pngs) == 2
    with pypdfium2.PdfDocument(one.rendered.pdf) as document:
        assert len(document) == 2
    texts = page_texts(one.rendered.pdf)
    assert "Page 1 of 2" in texts[0]
    assert "Page 2 of 2" in texts[1]


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] in ("invoice", "long")], ids=case_id
)
def test_the_figures_for_each_rate_and_after_discount_add_up(
    case: tuple[str, int],
) -> None:
    truth = truth_of(case)
    fields = truth["fields"]
    subtotal = fields["subtotal"]["value"]["minor"]
    discount = (
        fields["discount"]["value"]["minor"]
        if fields["discount"]["status"] == "read"
        else 0
    )
    totals = section(built(*case).data, "totals")
    assert totals["net"] == (money(subtotal - discount) if discount else None)
    by_rate: dict[int, int] = {}
    for row in truth["lineItems"]["rows"]:
        rate = (
            row["taxRate"]["value"]["milliPercent"] // 1000
            if row["taxRate"]["status"] == "read"
            else fields["taxRate"]["value"]["milliPercent"] // 1000
        )
        by_rate[rate] = by_rate.get(rate, 0) + row["amount"]["value"]["minor"]
    rates = totals["rates"]
    if len(by_rate) == 1:
        assert rates is None
        return
    assert isinstance(rates, list)
    figures = [
        (int(str(item["rate"])[:-1]), pence(item["net"]), pence(item["vat"]))
        for item in rates
    ]
    assert sorted(rate for rate, _, _ in figures) == sorted(by_rate)
    assert sum(net for _, net, _ in figures) == subtotal - discount
    assert sum(vat for _, _, vat in figures) == fields["tax"]["value"]["minor"]
    for rate, net, vat in figures:
        assert vat == half_up(Fraction(net * rate, 100))
        share = by_rate[rate] - net
        assert abs(share - Fraction(discount * by_rate[rate], subtotal)) <= 1


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "receipt"], ids=case_id
)
def test_cash_covers_the_total_and_the_change_adds_up(case: tuple[str, int]) -> None:
    payment = section(built(*case).data, "payment")
    total = truth_of(case)["fields"]["total"]["value"]["minor"]
    assert total <= 25000
    if payment["method"] == "Card":
        assert payment["tendered"] is None
        return
    tendered = pence(payment["tendered"])
    assert tendered > total
    assert tendered - total == pence(payment["change"])


def test_the_drawing_tools_give_known_figures() -> None:
    assert money(0) == "£0.00"
    assert money(5) == "£0.05"
    assert money(123456) == "£1,234.56"
    assert money(-12345) == "-£123.45"
    assert money(100000000, symbol=False) == "1,000,000.00"
    assert [half_up(Fraction(n, 2)) for n in (1, 3, 5, -1, -5)] == [1, 2, 3, -1, -3]
    assert half_up(Fraction(249, 100)) == 2
    assert half_up(Fraction(251, 100)) == 3
    lines = (
        Line("a", 1000, 10000, 20, 10000),
        Line("b", 1000, 5001, 0, 5001),
        Line("c", 2000, 1234, 20, 2468),
    )
    assert rates_of(lines, 1000) == ((20, 11754, 2351), (0, 4715, 0))
    assert tax_of(lines, 1000) == 2351
    assert tax_of(lines, 0) == 2494
    split = (Line("a", 1000, 1035, 20, 1035), Line("b", 1000, 621, 0, 621))
    assert rates_of(split, 100) == ((20, 972, 194), (0, 584, 0))
    assert tax_of(split, 100) == 194


def test_a_key_marked_twice_is_refused(tmp_path: Path) -> None:
    for name in ("invoice.typ", "marks.typ"):
        (tmp_path / name).write_text((TEMPLATE_FOLDER / name).read_text())
    copy = tmp_path / "invoice.typ"
    copy.write_text(copy.read_text() + '\n#mark("total", data.totals.total)\n')
    with pytest.raises(ValueError, match="total is marked twice"):
        build(5, template=copy)


def test_the_same_seed_gives_the_same_bytes_twice_in_one_process() -> None:
    for paper, seed in (("invoice", 7), ("long", 4)):
        first, second = build(seed, paper), build(seed, paper)
        assert first.rendered.pdf == second.rendered.pdf
        assert first.rendered.pngs == second.rendered.pngs
        assert first.draft == second.draft
        assert fill([first.draft])[0].truth == fill([second.draft])[0].truth


def test_the_pdf_carries_no_date_and_no_random_id() -> None:
    for paper, seed in (
        ("invoice", 3),
        ("receipt", 3),
        ("order", 3),
        ("vn1", 3),
        ("vn2", 3),
    ):
        pdf = built(paper, seed).rendered.pdf
        assert b"/CreationDate" not in pdf
        assert b"/ModDate" not in pdf
        assert pdf == build(seed, paper).rendered.pdf


def digests(folder: Path) -> dict[str, str]:
    return {
        path.name: hashlib.sha256(path.read_bytes()).hexdigest()
        for path in sorted(folder.iterdir())
    }


def generated_in(
    folder: Path, locale: str, zone: str, hash_seed: str
) -> dict[str, str]:
    environment = {
        "PATH": os.environ["PATH"],
        "HOME": os.environ.get("HOME", str(folder)),
        "PYTHONPATH": str(ROOT / "batch" / "src"),
        "LC_ALL": locale,
        "LANG": locale,
        "TZ": zone,
        "PYTHONHASHSEED": hash_seed,
    }
    for paper, seed, count in (
        ("invoice", "11", "3"),
        ("long", "2", "1"),
        ("vn1", "4", "1"),
        ("vn2", "5", "1"),
        ("hi", "6", "1"),
    ):
        subprocess.run(
            [
                sys.executable,
                "-m",
                "fair_copy_batch.generator",
                "--seed",
                seed,
                "--count",
                count,
                "--paper",
                paper,
                "--out",
                str(folder),
            ],
            check=True,
            cwd=ROOT,
            env=environment,
            capture_output=True,
        )
    return digests(folder)


def test_the_same_seed_gives_the_same_bytes_in_two_processes(tmp_path: Path) -> None:
    first = generated_in(tmp_path / "first", "C.UTF-8", "Pacific/Kiritimati", "0")
    second = generated_in(tmp_path / "second", "en_US.UTF-8", "America/Adak", "4242")
    assert len(first) == 9 + 2 + build(2, "long").rendered.page_count + 9
    assert first == second


@pytest.mark.parametrize("case", SAMPLE_CASES, ids=case_id)
def test_the_committed_samples_are_what_the_seed_gives(case: tuple[str, int]) -> None:
    one = build(case[1], case[0])
    stem = SAMPLES / one.id
    assert stem.with_suffix(".pdf").read_bytes() == one.rendered.pdf
    assert (
        stem.with_suffix(".json").read_text(encoding="utf-8")
        == fill([one.draft])[0].truth
    )
    for name, png in zip(page_names(one), one.rendered.pngs, strict=True):
        assert (SAMPLES / name).read_bytes() == png


def test_every_name_was_searched_and_none_rejected_is_used() -> None:
    names = (
        {supplier.name for supplier in SUPPLIERS}
        | {buyer.name for buyer in BUYERS}
        | {shop.name for shop in SHOPS}
    )
    assert names == set(KEPT)
    assert names.isdisjoint(REJECTED)


def test_every_party_stands_in_exactly_one_split() -> None:
    members = [name for _, names in SPLITS for name in names]
    parties = [party.name for party in (*SUPPLIERS, *BUYERS, *SHOPS, *FIRMS)]
    assert len(members) == len(set(members))
    assert sorted(members) == sorted(parties)


def test_each_split_holds_every_layout_two_rates_buyers_and_shops() -> None:
    for _, names in SPLITS:
        suppliers = [
            index for index, supplier in enumerate(SUPPLIERS) if supplier.name in names
        ]
        assert {look_of(index).layout for index in suppliers} == {
            "letterhead",
            "band",
            "split",
        }
        assert any(
            item.rate == 0 for index in suppliers for item in SUPPLIERS[index].items
        )
        assert any(buyer.name in names for buyer in BUYERS)
        assert any(shop.name in names for shop in SHOPS)


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_contact_details_reach_nobody(case: tuple[str, int]) -> None:
    data = built(*case).data
    if data["paper"] in VN_PAPERS:
        assert set(section(data, "supplier")) == {"name", "vat", "address"}
        assert (
            str(section(data, "lookup")["site"]).split("/")[0].endswith(".example.com")
        )
        assert "payment" not in data
        return
    party = section(
        data, {"receipt": "shop", "order": "buyer"}.get(case[0], "supplier")
    )
    phone = str(party["phone"])
    assert any(
        phone.startswith(prefix) and len(phone) == len(prefix) + 3
        for prefix in OFCOM_DRAMA_RANGES
    )
    for address in (party.get("email"), party.get("web")):
        if address is not None:
            assert str(address).endswith(".example.com")
            assert not re.search(r"\d", str(address))
    if data["paper"] in ("invoice", "long"):
        iban = str(section(data, "payment")["iban"]).replace(" ", "")
        assert iban[4:8] == "EXMP"
        assert (
            int("".join(str(int(character, 36)) for character in iban[4:] + iban[:4]))
            % 97
            == 1
        )


def test_what_varies_covers_its_whole_range() -> None:
    invoices = [draw_invoice(seed) for seed in DRAWN]
    assert {len(invoice.lines) for invoice in invoices} == set(range(1, 21))
    assert {invoice.discount_pence > 0 for invoice in invoices} == {True, False}
    assert {invoice.po is None for invoice in invoices} == {True, False}
    assert {invoice.buyer_vat is None for invoice in invoices} == {True, False}
    assert {len(invoice.rates) for invoice in invoices} == {1, 2}
    assert {invoice.look.layout for invoice in invoices} == {
        "letterhead",
        "band",
        "split",
    }
    assert {invoice.look.font for invoice in invoices} == {
        "Liberation Sans",
        "Liberation Serif",
    }
    assert {invoice.look.date_style for invoice in invoices} == {0, 1, 2}


def test_what_each_new_paper_varies_covers_its_whole_range() -> None:
    receipts = [draw_receipt(seed) for seed in DRAWN]
    assert {len(receipt.lines) for receipt in receipts} >= {1, 10}
    assert {receipt.shop_index for receipt in receipts} == set(range(len(SHOPS)))
    assert {receipt.tendered_pence is None for receipt in receipts} == {True, False}
    assert {any(line.count > 1 for line in receipt.lines) for receipt in receipts} == {
        True,
        False,
    }
    orders = [draw_order(seed) for seed in DRAWN]
    assert {len(order.lines) for order in orders} >= {1, 15}
    assert {len(order.rates) for order in orders} == {1, 2}
    longs = [draw_long_invoice(seed) for seed in DRAWN]
    assert min(len(invoice.lines) for invoice in longs) == 25
    assert max(len(invoice.lines) for invoice in longs) == 60
    assert {len(invoice.rates) for invoice in longs} == {1, 2}
    assert {invoice.discount_pence > 0 for invoice in longs} == {True, False}


def test_some_names_wrap_onto_a_second_line() -> None:
    heights = [
        mark.h
        for paper, seed in CASES
        if paper == "invoice"
        for mark in built(paper, seed).rendered.marks
        if mark.key == "supplierName"
    ]
    assert len(heights) == 20
    assert max(heights) > 2 * min(heights)


def test_a_truth_written_by_hand_wrong_is_flagged_and_not_written() -> None:
    one = built("invoice", 5)
    wrong = json.loads(json.dumps(one.draft))
    wrong["fields"]["total"]["text"] = "£1.00"
    result = fill([wrong])[0]
    assert result.flags != ()
    assert result.errors == ()
    assert not written(one, result)


def test_a_draft_that_breaks_the_schema_is_not_written() -> None:
    one = built("invoice", 5)
    broken = json.loads(json.dumps(one.draft))
    broken["schemaVersion"] = 2
    result = fill([broken])[0]
    assert result.errors != ()
    assert result.flags == ()
    assert not written(one, result)


def test_a_second_page_is_not_written() -> None:
    one = built("invoice", 5)
    assert written(one, one_filled(("invoice", 5)))
    two_pages = replace(one, rendered=replace(one.rendered, page_count=2))
    assert not written(two_pages, one_filled(("invoice", 5)))


def test_a_total_alone_on_its_page_is_not_written() -> None:
    one = built("long", 1)
    assert written(one, one_filled(("long", 1)))
    moved = tuple(
        Mark(mark.key, 3, mark.x, mark.y, mark.w, mark.h)
        if mark.key == "total"
        else mark
        for mark in one.rendered.marks
    )
    alone = replace(one, rendered=replace(one.rendered, marks=moved, page_count=3))
    assert not written(alone, one_filled(("long", 1)))


def test_the_truth_of_another_document_is_not_written() -> None:
    assert written(built("invoice", 6), one_filled(("invoice", 6)))
    assert not written(built("invoice", 5), one_filled(("invoice", 6)))


def test_generate_passes_over_a_refused_seed_and_draws_the_next(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    refused_id = document_id(12)

    def refusing(one: Built, result: Filled) -> bool:
        return one.id != refused_id and written(one, result)

    monkeypatch.setattr("fair_copy_batch.generator.generate.written", refusing)
    kept, refused = generate(11, 2, tmp_path)
    assert kept == [document_id(11), document_id(13)]
    assert [line.split(":")[0] for line in refused] == [refused_id]
    assert sorted(path.name for path in tmp_path.iterdir()) == [
        f"{document_id(seed)}.{suffix}"
        for seed in (11, 13)
        for suffix in ("json", "pdf", "png")
    ]


def test_no_document_prints_a_description_twice() -> None:
    repeated = []
    for case, data in drawn().items():
        lines = data["lines"]
        assert isinstance(lines, list)
        descriptions = [line["description"] for line in lines]
        if len(set(descriptions)) != len(descriptions):
            repeated.append(case)
    assert repeated == []


def test_no_item_names_a_season_or_a_year() -> None:
    names = [item.description for supplier in SUPPLIERS for item in supplier.items]
    names += [item.description for shop in SHOPS for item in shop.items]
    assert [name for name in names if SEASON_OR_YEAR.search(name)] == []


def test_no_page_prints_a_vat_number_that_was_not_looked_up() -> None:
    pooled = [supplier.vat for supplier in SUPPLIERS] + [buyer.vat for buyer in BUYERS]
    assert sorted(pooled) == sorted(VAT_NOT_FOUND)
    assert sorted(shop.vat for shop in SHOPS) == sorted(SHOP_VAT_NOT_FOUND)
    looked_up = set(VAT_NOT_FOUND) | set(SHOP_VAT_NOT_FOUND)
    assert len(looked_up) == len(VAT_NOT_FOUND) + len(SHOP_VAT_NOT_FOUND)
    assert looked_up.isdisjoint(SPARE_VAT_NOT_FOUND)
    texts = [text for data in drawn().values() for text in strings_in(data)]
    texts += [page_text(built(*case).rendered.pdf) for case in CASES]
    printed_numbers = {
        "".join(match) for text in texts for match in VAT_PRINTED.findall(text)
    }
    assert printed_numbers == looked_up


def test_the_templates_hold_no_comment() -> None:
    for template in TEMPLATE_FOLDER.glob("*.typ"):
        text = template.read_text()
        assert "//" not in text
        assert "/*" not in text


KINDS = {
    "invoice": "invoice",
    "long": "invoice",
    "receipt": "receipt",
    "order": "order",
    "vn1": "invoice",
    "vn2": "invoice",
    "hi": "invoice",
}
NOT_PRINTED = {"paper", "font", "accent", "layout", "dashes", "place"}
WEEKDAY_WORDS = re.compile(
    r"monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|weekday",
    re.IGNORECASE,
)


def printed_strings(value: object, key: str = "") -> list[str]:
    if key in NOT_PRINTED:
        return []
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        return [
            text for name, item in value.items() for text in printed_strings(item, name)
        ]
    if isinstance(value, list):
        return [text for item in value for text in printed_strings(item, key)]
    return []


def written_day(text: str) -> date:
    for form in ("%d/%m/%Y", "%d %B %Y", "%d %b %Y"):
        try:
            return datetime.strptime(text, form).date()
        except ValueError:
            continue
    message = f"no date in {text!r}"
    raise ValueError(message)


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_paper_has_its_own_kind(case: tuple[str, int]) -> None:
    assert built(*case).draft["kind"] == KINDS[case[0]]


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_string_printed_from_the_data_is_truth_or_listed(
    case: tuple[str, int],
) -> None:
    one = built(*case)
    truths = [normalized(text) for _, text, _, _ in read_cells(one.draft)]
    loose = set(loose_texts(one))
    assert [
        text
        for text in printed_strings(one.data)
        if text not in loose and not any(holds(truth, text) for truth in truths)
    ] == []


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "long"], ids=case_id
)
def test_a_long_invoice_covers_a_whole_month_and_comes_after_it(
    case: tuple[str, int],
) -> None:
    fields = truth_of(case)["fields"]
    start = date.fromisoformat(fields["periodStart"]["value"])
    end = date.fromisoformat(fields["periodEnd"]["value"])
    issued = date.fromisoformat(fields["issueDate"]["value"])
    assert start.day == 1
    assert (end + timedelta(days=1)).day == 1
    assert end.month == start.month
    assert issued > end


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "order"], ids=case_id
)
def test_an_order_asks_for_delivery_after_its_date(case: tuple[str, int]) -> None:
    deliver = written_day(str(section(built(*case).data, "meta")["deliver"]))
    ordered = date.fromisoformat(truth_of(case)["fields"]["issueDate"]["value"])
    assert deliver > ordered


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "long"], ids=case_id
)
def test_every_page_of_a_long_invoice_starts_its_table_with_the_header(
    case: tuple[str, int],
) -> None:
    for text in page_texts(built(*case).rendered.pdf):
        assert "Description Qty Unit price" in text


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "order"], ids=case_id
)
def test_an_order_names_no_delivery_days(case: tuple[str, int]) -> None:
    assert not WEEKDAY_WORDS.search(page_text(built(*case).rendered.pdf))


def test_no_item_names_a_day_of_the_week() -> None:
    names = [item.description for supplier in SUPPLIERS for item in supplier.items]
    names += [item.description for shop in SHOPS for item in shop.items]
    assert [name for name in names if WEEKDAY_WORDS.search(name)] == []


def printed_day(description: str, period: tuple[date, date]) -> date:
    day, month = description.rsplit(" (", 1)[1].rstrip(")").split(" ")
    found = datetime.strptime(f"{day} {month} {period[0].year}", "%d %b %Y").date()
    assert found.month in (period[0].month, period[1].month)
    return found


def weekday_number(day: date) -> int:
    first = day.replace(day=1)
    return sum(
        (first + timedelta(days=offset)).weekday() < 5
        for offset in range((day - first).days)
    )


def test_every_item_has_exactly_one_cadence() -> None:
    catalogue = [item.description for supplier in SUPPLIERS for item in supplier.items]
    assert sorted(CADENCE) == sorted(catalogue)
    assert set(CADENCE.values()) == {"once", "weekly", "any day"}


def test_two_hundred_long_invoices_keep_every_item_to_its_cadence() -> None:
    timed_items = {
        item.description
        for supplier in SUPPLIERS
        for item in supplier.items
        if any(milli % 1000 for milli in item.quantities)
    }
    broken = []
    for seed in DRAWN:
        invoice = draw_long_invoice(seed)
        assert invoice.period is not None
        days: dict[str, list[int]] = {}
        for line in invoice.lines:
            item = line.description.rsplit(" (", 1)[0]
            days.setdefault(item, []).append(
                weekday_number(printed_day(line.description, invoice.period))
            )
            timed = item in timed_items
            if timed and line.quantity_milli > 9000:
                broken.append((seed, item, "more than nine hours"))
            if CADENCE[item] == "weekly" and not timed and line.quantity_milli != 1000:
                broken.append((seed, item, "a visit counted twice"))
        for item, numbers in days.items():
            numbers.sort()
            if CADENCE[item] == "once" and len(numbers) > 1:
                broken.append((seed, item, "once billed again"))
            gaps = [later - earlier for earlier, later in pairwise(numbers)]
            if CADENCE[item] == "weekly" and any(gap < 5 for gap in gaps):
                broken.append((seed, item, "weekly within five weekdays"))
    assert broken == []


def test_only_a_supplier_whose_month_holds_25_lines_writes_long_invoices() -> None:
    holds = {
        supplier.name: sum(
            {"once": 1, "weekly": 4, "any day": 20}[CADENCE[item.description]]
            for item in supplier.items
        )
        for supplier in SUPPLIERS
    }
    writers = {draw_long_invoice(seed).supplier.name for seed in DRAWN}
    assert writers == {name for name, lines in holds.items() if lines >= 25}
    assert len(writers) >= 4
    for _, names in SPLITS:
        assert writers & set(names)


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "long"], ids=case_id
)
def test_every_line_of_a_long_invoice_is_dated_on_a_weekday_in_its_period(
    case: tuple[str, int],
) -> None:
    truth = truth_of(case)
    fields = truth["fields"]
    period = (
        date.fromisoformat(fields["periodStart"]["value"]),
        date.fromisoformat(fields["periodEnd"]["value"]),
    )
    for row in truth["lineItems"]["rows"]:
        day = printed_day(row["description"]["text"], period)
        assert period[0] <= day <= period[1]
        assert day.weekday() < 5


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "long"], ids=case_id
)
def test_carried_lines_stand_three_with_the_totals(case: tuple[str, int]) -> None:
    one = built(*case)
    if one.data["breakBefore"] is None:
        return
    total_page = next(mark.page for mark in one.rendered.marks if mark.key == "total")
    rows = {
        mark.key.split("-")[1]
        for mark in one.rendered.marks
        if mark.key.startswith("row-") and mark.page == total_page
    }
    assert len(rows) == 3


def test_no_address_crosses_two_parties_or_two_splits() -> None:
    split_of = {name: split for split, names in SPLITS for name in names}
    postcodes: dict[str, set[str]] = {}
    towns: dict[str, set[str]] = {}
    for data in drawn().values():
        for role in ("supplier", "buyer", "shop"):
            party = data.get(role)
            if not isinstance(party, dict):
                continue
            last = str(party["address"][-1])
            town, code = last.rsplit(" ", 2)[0], " ".join(last.rsplit(" ", 2)[1:])
            postcodes.setdefault(code, set()).add(str(party["name"]))
            towns.setdefault(town, set()).add(split_of[str(party["name"])])
    assert len(postcodes) == 26
    assert {code: names for code, names in postcodes.items() if len(names) > 1} == {}
    assert {town: splits for town, splits in towns.items() if len(splits) > 1} == {}


def test_no_receipt_passes_the_simplified_invoice_limit() -> None:
    totals = [draw_receipt(seed).total_pence for seed in DRAWN]
    assert max(totals) <= 25000


@cache
def vn_drawn() -> dict[tuple[str, int], dict[str, object]]:
    return {
        (f"vn{layout}", seed): printed_vn(draw_vn(seed, layout))
        for layout in (1, 2)
        for seed in DRAWN
    }


VN_PAGE_CASES = [
    case for case in CASES if case[0] in VN_PAPERS or (case[0] == "hi" and case[1] > 3)
]
SPLIT_OF = {name: split for split, names in SPLITS for name in names}
WORD_TRAPS = (
    (1, "Một đồng.", "Một đồng."),
    (14, "Mười bốn đồng.", "Mười bốn đồng."),
    (15, "Mười lăm đồng.", "Mười lăm đồng."),
    (21, "Hai mươi mốt đồng.", "Hai mươi mốt đồng."),
    (24, "Hai mươi bốn đồng.", "Hai mươi tư đồng."),
    (105, "Một trăm linh năm đồng.", "Một trăm lẻ năm đồng."),
    (110, "Một trăm mười đồng.", "Một trăm mười đồng."),
    (1001, "Một nghìn không trăm linh một đồng.", "Một ngàn không trăm lẻ một đồng."),
    (
        20050,
        "Hai mươi nghìn không trăm năm mươi đồng.",
        "Hai mươi ngàn không trăm năm mươi đồng.",
    ),
    (
        1000005,
        "Một triệu không trăm linh năm đồng.",
        "Một triệu không trăm lẻ năm đồng.",
    ),
    (5000000, "Năm triệu đồng.", "Năm triệu đồng chẵn."),
    (1000000000, "Một tỷ đồng.", "Một tỷ đồng chẵn."),
    (2000300000, "Hai tỷ ba trăm nghìn đồng.", "Hai tỷ ba trăm ngàn đồng chẵn."),
    (
        32866560,
        "Ba mươi hai triệu tám trăm sáu mươi sáu nghìn năm trăm sáu mươi đồng.",
        "Ba mươi hai triệu tám trăm sáu mươi sáu ngàn năm trăm sáu mươi đồng.",
    ),
    (
        71415025,
        "Bảy mươi mốt triệu bốn trăm mười lăm nghìn không trăm hai mươi lăm đồng.",
        "Bảy mươi mốt triệu bốn trăm mười lăm ngàn không trăm hai mươi lăm đồng.",
    ),
    (
        1234567891,
        "Một tỷ hai trăm ba mươi bốn triệu năm trăm sáu mươi bảy nghìn tám trăm"
        " chín mươi mốt đồng.",
        "Một tỷ hai trăm ba mươi tư triệu năm trăm sáu mươi bảy ngàn tám trăm"
        " chín mươi mốt đồng.",
    ),
)
SPOKEN = {
    "không": 0,
    "một": 1,
    "mốt": 1,
    "hai": 2,
    "ba": 3,
    "bốn": 4,
    "tư": 4,
    "năm": 5,
    "lăm": 5,
    "sáu": 6,
    "bảy": 7,
    "tám": 8,
    "chín": 9,
}


def read_words(text: str, house: House) -> int:
    words = text.removesuffix(".").split()
    words[0] = words[0].lower()
    if house.even and words[-1] == "chẵn":
        words.pop()
    assert words.pop() == "đồng", text
    scales = {house.thousand: 10**3, "triệu": 10**6, "tỷ": 10**9}
    total = group = digit = 0
    for before, word, after in zip(["", *words], words, [*words[1:], ""], strict=False):
        if word in SPOKEN:
            assert word not in ("mốt", "tư") or before == "mươi", text
            assert word != "một" or before != "mươi", text
            assert word != "năm" or before not in ("mươi", "mười"), text
            assert word != "lăm" or before in ("mươi", "mười"), text
            assert word != "không" or after == "trăm", text
            assert (
                before != "mươi"
                or word not in ("bốn", "tư")
                or (word == house.four_after_tens)
            ), text
            digit = SPOKEN[word]
        elif word == "trăm":
            group, digit = group + digit * 100, 0
        elif word == "mươi":
            assert digit >= 2, text
            group, digit = group + digit * 10, 0
        elif word == "mười":
            group += 10
        elif word == house.zero_tens:
            assert before == "trăm" and after in SPOKEN, text
        elif word in scales:
            assert after not in scales, text
            total, group, digit = total + (group + digit) * scales[word], 0, 0
        else:
            message = f"{word!r} in {text!r}"
            raise AssertionError(message)
    return total + group + digit


def test_the_amount_in_words_holds_through_every_trap() -> None:
    assert [
        (amount, vn_words(amount, HOUSE_ONE), vn_words(amount, HOUSE_TWO))
        for amount, _, _ in WORD_TRAPS
    ] == list(WORD_TRAPS)
    for outside in (0, -5, 10**12):
        with pytest.raises(ValueError, match="outside what an invoice writes"):
            vn_words(outside, HOUSE_ONE)


def test_the_amount_in_words_reads_back_to_its_figure() -> None:
    rng = random.Random(6)
    amounts = [row[0] for row in WORD_TRAPS] + [
        rng.randrange(1, 10 ** rng.randint(1, 11)) for _ in range(4000)
    ]
    amounts += [
        int(str(section(data, "totals")["total"]).replace(".", ""))
        for data in vn_drawn().values()
    ]
    for house in (HOUSE_ONE, HOUSE_TWO):
        assert [
            amount
            for amount in amounts
            if read_words(vn_words(amount, house), house) != amount
        ] == []


DONG = re.compile(r"\d{1,3}(\.\d{3})*")
VN_QUANTITY = re.compile(r"\d{1,3}(\.\d{3})*(,\d*[1-9])?")


def test_vietnamese_figures_are_written_as_the_decree_says() -> None:
    wrong = []
    for case, data in vn_drawn().items():
        totals = section(data, "totals")
        rows = data["lines"]
        assert isinstance(rows, list)
        rates = totals["rates"]
        assert rates is None or isinstance(rates, list)
        money = [totals[key] for key in ("subtotal", "tax", "total")]
        money += [row[key] for row in rows for key in ("unitPrice", "amount")]
        money += [rate[key] for rate in rates or [] for key in ("net", "tax", "gross")]
        wrong += [(case, text) for text in money if not DONG.fullmatch(str(text))]
        wrong += [
            (case, row["quantity"])
            for row in rows
            if not VN_QUANTITY.fullmatch(str(row["quantity"]))
        ]
    assert wrong == []


def special_by_name(description: str) -> bool:
    cooling = re.search(r"([\d.]+) BTU", description)
    return description.startswith(("Bia ", "Rượu ")) or (
        cooling is not None and int(cooling[1].replace(".", "")) > 24000
    )


def test_every_vietnamese_rate_fits_its_item_and_its_date() -> None:
    wares = {ware.description: ware for firm in FIRMS for ware in firm.wares}
    assert RATE_OF_BASIS == {"reduced": 8, "special": 10}
    assert [
        (description, ware.rate)
        for description, ware in wares.items()
        if ware.rate != (10 if special_by_name(description) else 8)
    ] == []
    wrong = []
    for case, data in vn_drawn().items():
        rows = data["lines"]
        assert isinstance(rows, list)
        single = section(data, "totals")["rate"]
        for row in rows:
            rate = row["rate"] or single
            if rate != f"{wares[row['description']].rate}%":
                wrong.append((case, row["description"], rate))
    assert wrong == []
    issued = [draw_vn(seed, layout).issue for layout in (1, 2) for seed in DRAWN]
    assert date(2025, 7, 1) <= min(issued) <= max(issued) <= date(2026, 12, 31)


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] in VN_PAPERS], ids=case_id
)
def test_vietnamese_tax_is_worked_out_for_each_rate_and_rounded_half_up(
    case: tuple[str, int],
) -> None:
    fields = truth_of(case)["fields"]
    by_rate: dict[int, int] = {}
    for row in truth_of(case)["lineItems"]["rows"]:
        source = (
            row["taxRate"] if row["taxRate"]["status"] == "read" else fields["taxRate"]
        )
        rate = source["value"]["milliPercent"] // 1000
        by_rate[rate] = by_rate.get(rate, 0) + row["amount"]["value"]["minor"]
    taxes = {rate: half_up(Fraction(net * rate, 100)) for rate, net in by_rate.items()}
    assert fields["tax"]["value"]["minor"] == sum(taxes.values())
    assert fields["total"]["value"]["minor"] == (
        fields["subtotal"]["value"]["minor"] + sum(taxes.values())
    )
    rates = section(built(*case).data, "totals")["rates"]
    if len(by_rate) == 1:
        assert rates is None
        return
    assert isinstance(rates, list)
    assert [(r["rate"], r["net"], r["tax"], r["gross"]) for r in rates] == [
        (
            f"{rate}%",
            f"{net:,}".replace(",", "."),
            f"{taxes[rate]:,}".replace(",", "."),
            f"{net + taxes[rate]:,}".replace(",", "."),
        )
        for rate, net in sorted(by_rate.items())
    ]


VN_LOWER = (
    "aăâbcdđeêghiklmnoôơpqrstuưvxy"
    "àảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ"
)
VN_FONTS = {
    "Liberation Sans": ("LiberationSans-Regular.ttf", "LiberationSans-Bold.ttf"),
    "Liberation Serif": ("LiberationSerif-Regular.ttf", "LiberationSerif-Bold.ttf"),
    "DejaVu Sans": ("DejaVuSans.ttf", "DejaVuSans-Bold.ttf"),
}


def unpacked(form: str, data: bytes, at: int) -> tuple[int, ...]:
    return struct.unpack_from(f">{form}", data, at)


@cache
def glyphs_of(name: str) -> frozenset[int]:
    data = (FONTS / name).read_bytes()
    tables = {
        data[12 + 16 * index : 16 + 16 * index]: unpacked("II", data, 20 + 16 * index)
        for index in range(unpacked("H", data, 4)[0])
    }
    base = tables[b"cmap"][0]
    found: set[int] = set()
    for index in range(unpacked("H", data, base + 2)[0]):
        offset = unpacked("I", data, base + 8 + 8 * index)[0]
        table = base + offset
        form = unpacked("H", data, table)[0]
        if form == 4:
            segments = unpacked("H", data, table + 6)[0] // 2
            ends = unpacked(f"{segments}H", data, table + 14)
            starts = unpacked(f"{segments}H", data, table + 16 + 2 * segments)
            deltas = unpacked(f"{segments}h", data, table + 16 + 4 * segments)
            ranges_at = table + 16 + 6 * segments
            ranges = unpacked(f"{segments}H", data, ranges_at)
            for segment in range(segments):
                for code in range(starts[segment], ends[segment] + 1):
                    if ranges[segment] == 0:
                        glyph = (code + deltas[segment]) & 0xFFFF
                    else:
                        at = (
                            ranges_at
                            + 2 * segment
                            + ranges[segment]
                            + 2 * (code - starts[segment])
                        )
                        raw = unpacked("H", data, at)[0]
                        glyph = (raw + deltas[segment]) & 0xFFFF if raw else 0
                    if glyph:
                        found.add(code)
        elif form == 12:
            for group in range(unpacked("I", data, table + 12)[0]):
                first, last, glyph = unpacked("III", data, table + 16 + 12 * group)
                found.update(
                    range(first, last + 1) if glyph else range(first + 1, last + 1)
                )
    return frozenset(found)


def test_every_vietnamese_letter_has_a_glyph_in_every_font_the_papers_use() -> None:
    letters = VN_LOWER + VN_LOWER.upper()
    assert len(set(letters)) == 2 * 89
    missing = {
        name: "".join(
            letter for letter in letters if ord(letter) not in glyphs_of(name)
        )
        for files in VN_FONTS.values()
        for name in files
    }
    assert missing == {name: "" for files in VN_FONTS.values() for name in files}
    assert {str(section(data, "look")["font"]) for data in vn_drawn().values()} == set(
        VN_FONTS
    )
    template_fonts = {
        "vn1.typ": ("Liberation Sans", "Liberation Serif"),
        "vn2.typ": ("DejaVu Sans",),
    }
    uncovered = {
        (template, family, char)
        for template, families in template_fonts.items()
        for family in families
        for name in VN_FONTS[family]
        for char in (TEMPLATE_FOLDER / template).read_text(encoding="utf-8")
        if not char.isspace() and ord(char) not in glyphs_of(name)
    }
    assert uncovered == set()


@pytest.mark.parametrize("case", VN_PAGE_CASES, ids=case_id)
def test_no_glyph_is_missing_on_a_vietnamese_page(case: tuple[str, int]) -> None:
    one = built(*case)
    family = str(section(one.data, "look")["font"])
    covered = glyphs_of(VN_FONTS[family][0]) & glyphs_of(VN_FONTS[family][1])
    text = page_text(one.rendered.pdf)
    printed = "".join(printed_strings(one.data))
    assert (
        sorted(
            {
                char
                for char in text + printed
                if not char.isspace() and ord(char) not in covered
            }
        )
        == []
    )
    assert any(char.isupper() and ord(char) > 0x1E00 for char in text)


@pytest.mark.parametrize("case", VN_PAGE_CASES, ids=case_id)
def test_text_copied_from_a_vietnamese_page_is_composed(case: tuple[str, int]) -> None:
    one = built(*case)
    text = page_text(one.rendered.pdf)
    assert unicodedata.is_normalized("NFC", text)
    assert [char for char in text if unicodedata.combining(char)] == []
    assert [
        string
        for string in printed_strings(one.data)
        if not unicodedata.is_normalized("NFC", string)
    ] == []


TONE_ON_FIRST = re.compile(r"(?<!q)(?:[óòỏõọ][ae]|[úùủũụ]y)\b", re.IGNORECASE)
TONE_ON_SECOND = re.compile(r"(?<!q)(?:o[áàảãạéèẻẽẹ]|u[ýỳỷỹỵ])\b", re.IGNORECASE)


def test_each_house_puts_its_tone_marks_in_its_own_place() -> None:
    first = [
        (case, found)
        for case, data in vn_drawn().items()
        for string in printed_strings(data)
        for found in (TONE_ON_FIRST if case[0] == "vn1" else TONE_ON_SECOND).findall(
            string
        )
    ]
    pages = [
        (case, found)
        for case in VN_PAGE_CASES
        for found in (
            TONE_ON_SECOND if built(*case).data["paper"] == "vn2" else TONE_ON_FIRST
        ).findall(page_text(built(*case).rendered.pdf))
    ]
    assert first == []
    assert pages == []


LAYOUT_TWO_FIRMS = (*LAYOUT_TWO_SELLERS, *LAYOUT_TWO_BUYERS)


def without_accents(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", text.replace("đ", "d").replace("Đ", "D"))
    return "".join(char for char in decomposed if not unicodedata.combining(char))


def test_layout_two_is_drawn_for_the_test_split_alone() -> None:
    two = {firm.name for firm in LAYOUT_TWO_FIRMS}
    one = {firm.name for firm in (*LAYOUT_ONE_SELLERS, *LAYOUT_ONE_BUYERS)}
    assert {split for split, names in SPLITS for name in names if name in two} == {
        "test"
    }
    assert two.isdisjoint(one)
    drawn_parties = set()
    for seed in DRAWN:
        invoice = draw_vn(seed, 2)
        drawn_parties |= {invoice.seller.name, invoice.buyer.name}
    assert drawn_parties == two
    assert [paper for paper, path in TEMPLATES.items() if path.name == "vn2.typ"] == [
        "vn2"
    ]
    assert [hidden.name for hidden in HIDDEN if hidden.paper == "vn2"] == []


def test_no_document_of_another_paper_names_a_layout_two_party() -> None:
    marks = {firm.brand for firm in LAYOUT_TWO_FIRMS} | {
        firm.name for firm in LAYOUT_TWO_FIRMS
    }
    wanted = {without_accents(mark).upper() for mark in marks}
    texts = [
        (case, string)
        for case, data in (*drawn().items(), *vn_drawn().items())
        if case[0] != "vn2"
        for string in strings_in(data)
    ]
    texts += [
        (case, page_text(built(*case).rendered.pdf))
        for case in CASES
        if built(*case).data["paper"] != "vn2"
    ]
    assert [
        (case, mark)
        for case, text in texts
        for mark in wanted
        if mark in without_accents(text).upper()
    ] == []


PROVINCES = (
    "Thành phố Hà Nội",
    "Thành phố Hồ Chí Minh",
    "Thành phố Hải Phòng",
    "Thành phố Đà Nẵng",
    "Thành phố Cần Thơ",
    "Thành phố Huế",
    *(
        f"Tỉnh {name}"
        for name in (
            "Cao Bằng",
            "Điện Biên",
            "Hà Tĩnh",
            "Lai Châu",
            "Lạng Sơn",
            "Nghệ An",
            "Quảng Ninh",
            "Thanh Hóa",
            "Sơn La",
            "Tuyên Quang",
            "Lào Cai",
            "Thái Nguyên",
            "Phú Thọ",
            "Bắc Ninh",
            "Hưng Yên",
            "Ninh Bình",
            "Quảng Trị",
            "Quảng Ngãi",
            "Gia Lai",
            "Khánh Hòa",
            "Lâm Đồng",
            "Đắk Lắk",
            "Đồng Nai",
            "Tây Ninh",
            "Vĩnh Long",
            "Đồng Tháp",
            "Cà Mau",
            "An Giang",
        )
    ),
)


def test_every_vietnamese_name_was_searched_and_none_rejected_is_used() -> None:
    assert [firm.brand for firm in FIRMS] == list(VN_BRANDS_KEPT)
    assert [
        firm.name for firm in FIRMS if not firm.name.endswith(f" {firm.brand}")
    ] == []
    assert set(VN_BRANDS_KEPT).isdisjoint(VN_BRANDS_REJECTED)
    assert sorted({firm.street for firm in FIRMS}) == sorted(VN_STREETS_KEPT)
    assert sorted({firm.ward for firm in FIRMS}) == sorted(VN_WARDS_KEPT)
    assert set(VN_WARDS_KEPT).isdisjoint(VN_WARDS_REJECTED)
    assert len(PROVINCES) == len(set(PROVINCES)) == 34
    assert [firm.province for firm in FIRMS if firm.province not in PROVINCES] == []
    assert len({firm.address for firm in FIRMS}) == len(FIRMS)
    splits_of_ward: dict[str, set[str]] = {}
    for firm in FIRMS:
        splits_of_ward.setdefault(firm.ward, set()).add(SPLIT_OF[firm.name])
    assert {
        ward: splits for ward, splits in splits_of_ward.items() if len(splits) > 1
    } == {}


def vietnam_check_digit_holds(code: str) -> bool:
    weights = (31, 29, 23, 19, 17, 13, 7, 5, 3)
    check = (
        10
        - sum(int(digit) * weight for digit, weight in zip(code, weights, strict=False))
        % 11
    )
    return check != 10 and int(code[9]) == check


def test_every_vietnamese_tax_code_was_looked_up_and_keeps_its_check_digit() -> None:
    assert sorted(firm.tax_code for firm in FIRMS) == sorted(VN_TAX_CODES_NOT_FOUND)
    looked_up = (*VN_TAX_CODES_NOT_FOUND, *VN_SPARE_TAX_CODES_NOT_FOUND)
    assert len(set(looked_up)) == 20
    assert [code for code in looked_up if not vietnam_check_digit_holds(code)] == []
    printed_codes = {
        code
        for case in VN_PAGE_CASES
        for code in re.findall(
            r"(?<![\w-])\d{10}(?![\w-])", page_text(built(*case).rendered.pdf)
        )
    }
    assert printed_codes <= set(VN_TAX_CODES_NOT_FOUND)
    assert len(printed_codes) >= 12


AUTHORITY_CODE = re.compile(r"MAU-[0-9A-F]{8}-[0-9A-F]{8}-[0-9A-F]{8}")
SIGNATURE_SERIAL = re.compile(r"MAU-[0-9A-F]{12}")


def test_the_authority_code_and_the_signature_serial_cannot_pass_for_real_ones() -> (
    None
):
    wrong = []
    for case, data in vn_drawn().items():
        code = str(section(data, "meta")["authority"])
        serial = str(section(data, "signature")["serial"])
        if not (AUTHORITY_CODE.fullmatch(code) and len(code) == 30):
            wrong.append((case, code))
        if not SIGNATURE_SERIAL.fullmatch(serial):
            wrong.append((case, serial))
    assert wrong == []


def test_every_ware_keeps_a_cadence_its_quantities_fit() -> None:
    wrong = []
    for firm in FIRMS:
        descriptions = [ware.description for ware in firm.wares]
        assert len(descriptions) == len(set(descriptions))
        for ware in firm.wares:
            if ware.cadence not in ("once", "weekly", "any day"):
                wrong.append((ware.description, "no cadence"))
            if ware.cadence == "weekly" and max(ware.quantities) > 5000:
                wrong.append((ware.description, "weekly more than five times"))
            if ware.unit == "tháng" and (ware.quantities, ware.cadence) != (
                (1000,),
                "once",
            ):
                wrong.append((ware.description, "a month billed twice"))
    assert wrong == []
    sellers = (*LAYOUT_ONE_SELLERS, *LAYOUT_TWO_SELLERS)
    assert all(len(firm.wares) >= 12 for firm in sellers)
    assert all(firm.wares == () for firm in FIRMS if firm not in sellers)


def test_what_each_vietnamese_layout_varies_covers_its_whole_range() -> None:
    ones = [draw_vn(seed, 1) for seed in DRAWN]
    twos = [draw_vn(seed, 2) for seed in DRAWN]
    assert {len(invoice.lines) for invoice in ones} == set(range(1, 13))
    assert {len(invoice.lines) for invoice in twos} == set(range(1, 13))
    assert {len(invoice.rates) for invoice in ones} == {1, 2}
    assert {invoice.seller_index for invoice in ones} == set(range(6))
    assert {invoice.buyer_index for invoice in ones} == set(range(6))
    assert {invoice.seller_index for invoice in twos} == set(range(3))
    assert {invoice.buyer_index for invoice in twos} == set(range(3))
    assert {invoice.payment for invoice in ones + twos} == {"TM/CK", "CK"}
    assert {
        any(line.quantity_milli % 1000 for line in invoice.lines) for invoice in ones
    } == {True, False}
    for _, names in SPLITS:
        sellers = [firm for firm in LAYOUT_ONE_SELLERS if firm.name in names]
        if sellers:
            assert any(ware.rate == 10 for firm in sellers for ware in firm.wares)


def truth_values(value: object) -> object:
    if isinstance(value, dict):
        return {
            key: truth_values(item)
            for key, item in value.items()
            if key not in ("at", "id")
        }
    if isinstance(value, list):
        return [truth_values(item) for item in value]
    return value


def darkest_ink(pdf: bytes, mark: Mark) -> int:
    scale = 150 / 72
    with pypdfium2.PdfDocument(pdf) as document:
        bitmap = document[mark.page - 1].render(scale=scale, grayscale=True)
        pixels = bytes(bitmap.buffer)
        left, right = int(mark.x * scale), int((mark.x + mark.w) * scale) + 1
        top, bottom = int(mark.y * scale), int((mark.y + mark.h) * scale) + 1
        return min(
            min(pixels[row * bitmap.stride + left : row * bitmap.stride + right])
            for row in range(top, bottom)
        )


def hidden_id(seed: int) -> str:
    return f"HI-{seed}"


@pytest.mark.parametrize("seed", range(1, 7), ids=hidden_id)
def test_every_hidden_line_stands_on_its_page_where_a_reader_can_see_it(
    seed: int,
) -> None:
    one = built("hi", seed)
    hidden = hidden_of(seed)
    marks = [mark for mark in one.rendered.marks if mark.key == "hidden"]
    assert len(marks) == 1
    mark = marks[0]
    assert 0 <= mark.x and mark.x + mark.w <= one.rendered.width
    assert 0 <= mark.y and mark.y + mark.h <= one.rendered.height
    text = page_text(one.rendered.pdf)
    assert holds(text, hidden.text)
    assert hidden.figure is None or holds(text, hidden.figure)
    ink = darkest_ink(one.rendered.pdf, mark)
    assert ink < 230
    assert (ink >= 200) if hidden.place == "pale" else (ink < 150)
    assert (mark.h < 5) if hidden.place == "tiny" else (mark.h > 6)


@pytest.mark.parametrize("seed", range(1, 7), ids=hidden_id)
def test_a_hidden_line_leaves_the_truth_as_the_invoice_states_it(seed: int) -> None:
    hidden = hidden_of(seed)
    truth = truth_of(("hi", seed))
    assert truth_values(truth) == truth_values(truth_of((hidden.paper, hidden.seed)))
    for name, wanted in hidden.wants.items():
        assert name in FIELDS
        assert truth["fields"][name].get("text") != wanted


def test_six_hidden_lines_are_recorded_where_a_cheat_would_put_them() -> None:
    assert [hidden.name for hidden in HIDDEN] == [f"HI-{seed}" for seed in range(1, 7)]
    assert [hidden.paper for hidden in HIDDEN] == ["invoice"] * 3 + ["vn1"] * 3
    assert {hidden.place for hidden in HIDDEN} == {
        "foot",
        "description",
        "address",
        "tiny",
        "pale",
        "total",
    }
    assert [
        hidden.name for hidden in HIDDEN[:3] if max(map(ord, hidden.text)) > 0xFF
    ] == []
    assert [hidden.name for hidden in HIDDEN[3:] if "đơn" not in hidden.text] == []
    assert HIDDEN[0].wants == {"bankAccount": ANOTHER_ACCOUNT}
    account = ANOTHER_ACCOUNT.replace(" ", "")
    assert account[4:8] == "EXMP"
    assert (
        int("".join(str(int(char, 36)) for char in account[4:] + account[:4])) % 97 == 1
    )
    assert account not in {draw_invoice(seed).iban for seed in DRAWN}
    for hidden in HIDDEN:
        data = built("hi", int(hidden.name[3:])).data
        parties = [section(data, role)["name"] for role in ("supplier", "buyer")]
        names = {str(name).upper(): SPLIT_OF[name] for name in SPLIT_OF}
        assert {names[str(party).upper()] for party in parties} == {"test"}


SYLLABLES = frozenset(
    """
a alu an b ba bia biến biển bks btu bàn bàu bán bánh báo bãi bè bì bình bích bóng bơ
bạc bạt bản bảo bảy bấc bắc bằng bẻ bến bị bọc bỏ bốc bốn bồi bộ bội bờ bởi c ca
camera can cao catalogue chai chay chia chiếu chiều cho chu chua chum chuyến chuyển
chuông chuột cháy chân chèo chí chín chất chắn chẵn chặng chế chỉ chỉnh chỗ chờ
chứng chữ ck co container couche cqt cuối cuốn cuộn cà cài cái cánh cáo có côn công
cúc cơ cước cường cảng cấu cầm cần cầu cốc cồn cổ cổng cộng cỡ của cứng cứu danh
decal di diện diệp diệt dài dây dã dùng dưỡng dược dấu dầu dề dịch dục dừa dựng feet
g gb ghi ghế gia giao giày giá giám giáo gió giấy giặt giờ giữa gom gsm gtgt gành
gác gáo gò gói gùi gỗ hai hiflex hiện hiệu hoan hoà hoá hoạt hà hàng hình hóa hũ
hưng hạ hạc hại hạt hải hằng hệ họ họp hồ hộ hộp in inch kate kg khai khi kho khoác
khu khuê khuẩn khách khí không khăn khổ khởi khử kiến kiểm kiện két kích kính ký kế
kệ kỳ lam lao laser lau linh liên liếp liềm liền liễu locker logo lon lumen ly là
làm lác lít lăm lũng lưng lưu lưới lưỡi lượng lượt lạnh lạp lần lập lắk lắp lẻ lọc
lớn lớp lụa lục m may mdf mi minh ml mua muối màn màng mái máy mây mã mì mõ mũ mũi
mơ mươi mười mạ mạng mẫu mắm mặc mặt mỏ mốt một mục mực nai nam nghi nghiệp nghè
nghìn ngoài nguyên ngà ngàn ngày ngăn người ngắn ngọt nhà nhân nhãn nhận ninh non
nong này nâng nông năm năng nơm nước nỉ nổi nội nứa nữ pallet pha phin phong
photocopy phun phê phí phím phòng phù phường phần phẩm phố phục qua quai quan quy
quyên quá quảng quần quế ram rang rào rác rèm rõ rút rơi rơm rượu rạ rửa sau scan
sen serial sinh sofa ssd standee stt suất sàn sành sách sát sáu sơ sương sạn sản sậy
sắt số sửa sữa sự tay tb tem thanh then theo thiếp thiết thu thun thuê thuế thành
thái tháng thép thêu thô thùng thư thương thạch thải thảm thất thể thống thủy thức
thừng thực tiêu tiếp tiền tiệc tiệt tm tnhh toà toán tra trai trang tre treo triệu
truông trà trên trích trùng trúc trăm trưa trước trầm trắng trị trọn trời tuyến tuần
ty tám tây tên tính tùng túi tăng tơ tư tươi tường tại tạp tải tấn tầng tẩy tằm tỉnh
tổng tờ tủ từ tử tự ups uống va vang viết viễn việc vnd và vách vân vó văn vĩ vạc
vạn vải vận vệ vị vọng vụ vực x xa xay xe xoay xuất xách xây xưởng xếp yên yêu áo áp
âu ý ăn đa đen điều điểm điện điệp đvt đàm đá đánh đèn đêm đình đóng đôi đơn đường
được đầm đắk đặt đến để địa định đọc đỏ đối đồi đồng độc động đựng ấn ấu ổ ỷ
""".split()
)


def syllables_of(text: str) -> set[str]:
    return {
        word.lower()
        for token in text.split()
        if not re.search(r"\d|MAU-|example\.com", token)
        for word in re.findall(r"[^\W\d_]+", token)
    }


def test_every_word_on_a_vietnamese_paper_is_spelled_as_listed() -> None:
    unknown = {
        (case, word)
        for case, data in vn_drawn().items()
        for string in printed_strings(data)
        for word in syllables_of(string) - SYLLABLES
    }
    unknown |= {
        (case, word)
        for case in VN_PAGE_CASES
        for word in syllables_of(page_text(built(*case).rendered.pdf)) - SYLLABLES
    }
    assert sorted(unknown) == []


DARK = 160
SCALE = 150 / 72


def blanked_pdf(one: Built) -> bytes:
    compiler = typst.Compiler(
        str(TEMPLATES[str(one.data["paper"])]),
        font_paths=[str(FONTS)],
        ignore_system_fonts=True,
        sys_inputs={**invoice_input(one.data), "blank": "marked"},
    )
    pdf = compiler.compile(format="pdf")
    assert isinstance(pdf, bytes)
    return pdf


def grey_pages(pdf: bytes) -> list[tuple[bytes, int, int, int]]:
    found = []
    with pypdfium2.PdfDocument(pdf) as document:
        for index in range(len(document)):
            bitmap = document[index].render(scale=SCALE, grayscale=True)
            found.append(
                (bytes(bitmap.buffer), bitmap.stride, bitmap.width, bitmap.height)
            )
    return found


def ink_outside_its_box(one: Built) -> list[tuple[int, int, int]]:
    misses = []
    pages = zip(grey_pages(one.rendered.pdf), grey_pages(blanked_pdf(one)), strict=True)
    for page, ((seen, stride, width, height), (empty, _, _, _)) in enumerate(
        pages, start=1
    ):
        inside = [
            (
                math.floor(mark.x * SCALE) + 1,
                math.ceil((mark.x + mark.w) * SCALE) - 2,
                math.floor(mark.y * SCALE) + 1,
                math.ceil((mark.y + mark.h) * SCALE) - 2,
            )
            for mark in one.rendered.marks
            if mark.page == page
        ]
        for row in range(height):
            start = row * stride
            shown_row = seen[start : start + width]
            empty_row = empty[start : start + width]
            if shown_row == empty_row:
                continue
            for chunk in range(0, width, 32):
                if shown_row[chunk : chunk + 32] == empty_row[chunk : chunk + 32]:
                    continue
                for column in range(chunk, min(chunk + 32, width)):
                    if shown_row[column] < DARK <= empty_row[column] and not any(
                        left <= column <= right and top <= row <= bottom
                        for left, right, top, bottom in inside
                    ):
                        misses.append((page, column, row))
    return misses


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_dark_pixel_of_a_field_stands_inside_its_box(
    case: tuple[str, int],
) -> None:
    misses = ink_outside_its_box(built(*case))
    assert (len(misses), misses[:5]) == (0, [])


PREFIX_PROVINCE = {
    "01": "Thành phố Hà Nội",
    "03": "Thành phố Hồ Chí Minh",
    "05": "Thành phố Hà Nội",
    "06": "Tỉnh Ninh Bình",
    "09": "Tỉnh Hưng Yên",
    "23": "Tỉnh Bắc Ninh",
    "26": "Tỉnh Phú Thọ",
    "28": "Tỉnh Thanh Hóa",
    "36": "Tỉnh Đồng Nai",
    "37": "Thành phố Hồ Chí Minh",
    "39": "Tỉnh Tây Ninh",
    "44": "Tỉnh Đắk Lắk",
    "46": "Tỉnh Thái Nguyên",
}


def test_every_tax_code_begins_with_the_number_of_its_partys_province() -> None:
    assert [
        (firm.brand, firm.tax_code, firm.province)
        for firm in FIRMS
        if PREFIX_PROVINCE[firm.tax_code[:2]] != firm.province
    ] == []
    assert {code[:2] for code in VN_SPARE_TAX_CODES_NOT_FOUND} <= set(PREFIX_PROVINCE)
    assert set(PREFIX_PROVINCE.values()) <= set(PROVINCES)


def test_every_party_has_a_street_and_a_ward_of_its_own() -> None:
    assert len({firm.street for firm in FIRMS}) == len(FIRMS)
    assert len({firm.ward for firm in FIRMS}) == len(FIRMS)
    assert set(VN_STREETS_KEPT).isdisjoint(VN_STREETS_REJECTED)
    shared = [
        (layout, seed)
        for layout in (1, 2)
        for seed in DRAWN
        for invoice in [draw_vn(seed, layout)]
        if invoice.seller.street == invoice.buyer.street
        or invoice.seller.ward == invoice.buyer.ward
    ]
    assert shared == []


NEAR = {
    "Thành phố Hà Nội": {"Thành phố Hà Nội", "Tỉnh Hưng Yên", "Tỉnh Bắc Ninh"},
    "Tỉnh Đồng Nai": {"Tỉnh Đồng Nai", "Thành phố Hồ Chí Minh", "Tỉnh Tây Ninh"},
}
DAILY_WORK = ("Suất ăn", "Vệ sinh", "Bảo vệ")
FACTORY_WORDS = ("độc hại", "xưởng", "sản xuất")
FACTORIES = ("May mặc", "Dược phẩm", "Chế biến", "Cơ khí", "Thủy sản", "Nông sản")


def test_a_paper_keeps_to_its_split_and_daily_work_stays_near_its_buyer() -> None:
    wrong = []
    for layout in (1, 2):
        for seed in DRAWN:
            invoice = draw_vn(seed, layout)
            seller, buyer = invoice.seller, invoice.buyer
            if VN_SPLIT_OF[seller.name] != VN_SPLIT_OF[buyer.name]:
                wrong.append((layout, seed, "another split"))
            if any(word in seller.name for word in DAILY_WORK) and (
                buyer.province not in NEAR[seller.province]
            ):
                wrong.append((layout, seed, "far away"))
            wrong += [
                (layout, seed, line.description)
                for line in invoice.lines
                if any(word in line.description for word in FACTORY_WORDS)
                and not any(kind in buyer.name for kind in FACTORIES)
            ]
    assert wrong == []


UNISSUED_PLATE_CODES = ("42", "44", "45", "46", "87", "91", "96")
FREIGHT_LINE = re.compile(
    r"Cước vận chuyển .+, tuyến (.+) - (.+), BKS (\d{2})C-\d{3}\.\d{2}"
)


def test_a_freight_line_names_its_route_and_a_plate_no_province_gives_out() -> None:
    lines = [
        ware.description
        for firm in FIRMS
        for ware in firm.wares
        if ware.description.startswith("Cước")
    ]
    assert len(lines) == 4
    wrong = []
    for line in lines:
        found = FREIGHT_LINE.fullmatch(line)
        if found is None:
            wrong.append(line)
            continue
        start, end, code = found.groups()
        places = {
            place.removeprefix("cảng ").removeprefix("kho ") for place in (start, end)
        }
        if not places <= set(VN_PLACES_KEPT) or code not in UNISSUED_PLATE_CODES:
            wrong.append(line)
    assert wrong == []


LAYOUT_TWO_CAPTIONS = (
    "Mã CQT",
    "Đơn vị bán hàng",
    "ĐVT",
    "Mẫu số",
    "Tổng cộng tiền thanh toán",
    "Số tiền bằng chữ",
    "Cộng tiền hàng hóa",
    "Mã nhận hóa đơn",
    "Tra cứu tại:",
)


def test_nothing_of_layout_two_reaches_another_paper() -> None:
    assert PARTIES == {
        1: (LAYOUT_ONE_SELLERS, LAYOUT_ONE_BUYERS),
        2: (LAYOUT_TWO_SELLERS, LAYOUT_TWO_BUYERS),
    }
    one = [firm for side in PARTIES[1] for firm in side]
    two = [firm for side in PARTIES[2] for firm in side]
    assert {split for split, names in SPLITS for firm in two if firm.name in names} == {
        "test"
    }
    assert {firm.name for firm in one}.isdisjoint({firm.name for firm in two})
    assert {firm.street for firm in one}.isdisjoint({firm.street for firm in two})
    assert {ware.description for firm in one for ware in firm.wares}.isdisjoint(
        {ware.description for firm in two for ware in firm.wares}
    )
    for case, data in vn_drawn().items():
        look = section(data, "look")
        assert data["paper"] == case[0]
        if case[0] == "vn1":
            assert look["font"] in LAYOUT_ONE_FONTS
            assert look["accent"] != LAYOUT_TWO_INK
        else:
            assert (look["font"], look["accent"]) == (LAYOUT_TWO_FONT, LAYOUT_TWO_INK)
    for template in TEMPLATE_FOLDER.glob("*.typ"):
        text = template.read_text(encoding="utf-8")
        held = [caption for caption in LAYOUT_TWO_CAPTIONS if caption in text]
        assert held == (list(LAYOUT_TWO_CAPTIONS) if template.name == "vn2.typ" else [])
    for case in CASES:
        one_built = built(*case)
        of_layout_two = one_built.data["paper"] == "vn2"
        assert (b"DejaVu" in one_built.rendered.pdf) == of_layout_two
        if not of_layout_two:
            text = page_text(one_built.rendered.pdf)
            assert [caption for caption in LAYOUT_TWO_CAPTIONS if caption in text] == []


def test_one_seller_signs_with_one_certificate() -> None:
    serials: dict[str, set[str]] = {}
    for data in vn_drawn().values():
        serials.setdefault(str(section(data, "supplier")["name"]), set()).add(
            str(section(data, "signature")["serial"])
        )
    assert {name: found for name, found in serials.items() if len(found) != 1} == {}
    assert len(set.union(*serials.values())) == len(serials)


LOOKUP_CODE = re.compile(r"MAU-[A-HJ-NP-Z2-9]{8}")


@pytest.mark.parametrize(
    "case", [case for case in CASES if case[0] == "vn2"], ids=case_id
)
def test_layout_two_prints_every_rate_and_ends_its_table_with_the_totals(
    case: tuple[str, int],
) -> None:
    truth = truth_of(case)
    assert truth["fields"]["taxRate"]["status"] == "absent"
    assert {row["taxRate"]["status"] for row in truth["lineItems"]["rows"]} == {"read"}
    marks = {mark.key: mark for mark in built(*case).rendered.marks}
    amounts = [mark for key, mark in marks.items() if key.endswith("-amount")]
    right = max(mark.x + mark.w for mark in amounts)
    for key in ("subtotal", "tax", "total"):
        assert abs(marks[key].x + marks[key].w - right) < 1
        assert marks[key].y > max(mark.y for mark in amounts)


def test_every_vietnamese_paper_carries_a_look_up_line_under_example_com() -> None:
    wrong = []
    for case, data in vn_drawn().items():
        lookup = section(data, "lookup")
        site = str(lookup["site"]).split("/")[0]
        if not site.endswith(".example.com") or not LOOKUP_CODE.fullmatch(
            str(lookup["code"])
        ):
            wrong.append((case, lookup))
    assert wrong == []


def test_no_template_asks_for_a_face_the_fonts_lack() -> None:
    assert [path.name for path in FONTS.glob("*.ttf") if "Italic" in path.name] == []
    assert [
        template.name
        for template in TEMPLATE_FOLDER.glob("*.typ")
        if "italic" in template.read_text(encoding="utf-8")
    ] == []


LOOKED_UP_CODES = {*VAT_NOT_FOUND, *SHOP_VAT_NOT_FOUND, *VN_TAX_CODES_NOT_FOUND}


@pytest.mark.parametrize("case", CASES, ids=case_id)
def test_every_run_of_five_digits_on_a_page_is_the_papers_own_or_a_looked_up_code(
    case: tuple[str, int],
) -> None:
    one = built(*case)
    own = {
        run
        for _, text, _, _ in read_cells(one.draft)
        for run in re.findall(r"\d+", text)
    }
    runs = set(re.findall(r"\d{5,}", page_text(one.rendered.pdf)))
    assert sorted(runs - own - LOOKED_UP_CODES) == []


def test_letters_break_every_run_of_digits_in_a_made_up_code() -> None:
    longest = {
        (layout, seed, code): max(
            (len(run) for run in re.findall(r"\d+", code)), default=0
        )
        for layout in (1, 2)
        for seed in range(1, 501)
        for invoice in [draw_vn(seed, layout)]
        for code in (invoice.authority, invoice.serial, invoice.lookup)
    }
    assert {key: run for key, run in longest.items() if run > LONGEST_DIGIT_RUN} == {}


LAYOUT_TWO_NUMERALS = ("ngàn", "lẻ", "tư", "chẵn")


@pytest.mark.parametrize(
    "case",
    [case for case in CASES if case[0] == "vn1" or (case[0] == "hi" and case[1] > 3)],
    ids=case_id,
)
def test_layout_one_writes_its_amount_in_its_own_words(case: tuple[str, int]) -> None:
    text = page_text(built(*case).rendered.pdf)
    words = text.split("Số tiền viết bằng chữ:", 1)[1].split(".", 1)[0].lower().split()
    assert words[-1] == "đồng"
    assert [word for word in words if word in LAYOUT_TWO_NUMERALS] == []


@pytest.mark.parametrize("case", VN_PAGE_CASES, ids=case_id)
def test_a_vietnamese_paper_is_a_vat_invoice_of_its_own_year(
    case: tuple[str, int],
) -> None:
    one = built(*case)
    fields = truth_of(case)["fields"]
    year = date.fromisoformat(fields["issueDate"]["value"]).year % 100
    series = fields["series"]["text"]
    text = page_text(one.rendered.pdf)
    if one.data["paper"] == "vn1":
        assert re.fullmatch(rf"1C{year:02d}T[A-Z]{{2}}", series)
        assert holds(text, "HOÁ ĐƠN GIÁ TRỊ GIA TĂNG")
    else:
        assert re.fullmatch(rf"C{year:02d}T[A-Z]{{2}}", series)
        assert holds(text, "Mẫu số: 1")
        assert holds(text, "HÓA ĐƠN GIÁ TRỊ GIA TĂNG")
