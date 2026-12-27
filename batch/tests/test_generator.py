import hashlib
import json
import os
import re
import subprocess
import sys
from dataclasses import replace
from datetime import date, datetime, timedelta
from fractions import Fraction
from functools import cache
from itertools import pairwise
from pathlib import Path
from typing import Any

import pypdfium2
import pytest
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
from fair_copy_batch.generator.name_check import (
    KEPT,
    REJECTED,
    SHOP_VAT_NOT_FOUND,
    SPARE_VAT_NOT_FOUND,
    VAT_NOT_FOUND,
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
from fair_copy_batch.generator.render import Mark
from fair_copy_batch.generator.truth import ROOT, Filled, fill

CASES = (
    *(("invoice", seed) for seed in range(1, 21)),
    *(("receipt", seed) for seed in range(1, 13)),
    *(("order", seed) for seed in range(1, 11)),
    *(("long", seed) for seed in (1, 2, 3, 4, 5, 100)),
)
SAMPLES = ROOT / "docs" / "generator" / "samples"
SAMPLE_CASES = (
    ("invoice", 15),
    ("invoice", 32),
    ("invoice", 333),
    ("receipt", 10),
    ("order", 17),
    ("long", 100),
)
DRAWN = tuple(range(1, 201))
OFCOM_DRAMA_RANGES = (*(f"011{area} 496 0" for area in range(3, 9)), "01632 960")
VAT_PRINTED = re.compile(r"GB ?(\d{3}) ?(\d{4}) ?(\d{2})")
SEASON_OR_YEAR = re.compile(
    r"\b(19|20)\d{2}\b|winter|summer|spring|autumn|christmas|easter", re.IGNORECASE
)
TEMPLATES = ROOT / "batch/src/fair_copy_batch/generator/templates"


@cache
def built(paper: str, seed: int) -> Built:
    return build(seed, paper)


FILLS: dict[tuple[str, int], Filled] = {}


def filled() -> dict[tuple[str, int], Filled]:
    if len(FILLS) < len(CASES):
        FILLS.update(
            zip(CASES, fill([built(*case).draft for case in CASES]), strict=True)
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
    found = json.loads(one_filled(case).truth)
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


def loose_texts(one: Built) -> list[str]:
    data = one.data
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
        (tmp_path / name).write_text((TEMPLATES / name).read_text())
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
    for paper, seed in (("invoice", 3), ("receipt", 3), ("order", 3)):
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
    for paper, seed, count in (("invoice", "11", "3"), ("long", "2", "1")):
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
    assert len(first) == 9 + 2 + build(2, "long").rendered.page_count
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
    parties = [party.name for party in (*SUPPLIERS, *BUYERS, *SHOPS)]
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
    if case[0] in ("invoice", "long"):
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
    for template in TEMPLATES.glob("*.typ"):
        text = template.read_text()
        assert "//" not in text
        assert "/*" not in text


KINDS = {
    "invoice": "invoice",
    "long": "invoice",
    "receipt": "receipt",
    "order": "order",
}
NOT_PRINTED = {"paper", "font", "accent", "layout", "dashes"}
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
