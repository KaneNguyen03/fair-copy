import hashlib
import json
import os
import re
import subprocess
import sys
from dataclasses import replace
from functools import cache
from pathlib import Path

import pypdfium2
import pytest
from fair_copy_batch.generator.draw import draw_invoice, printed
from fair_copy_batch.generator.generate import (
    Built,
    build,
    document_id,
    generate,
    written,
)
from fair_copy_batch.generator.name_check import KEPT, REJECTED, VAT_NOT_FOUND
from fair_copy_batch.generator.pools import BUYERS, SUPPLIERS
from fair_copy_batch.generator.truth import ROOT, Filled, fill

SEEDS = tuple(range(1, 21))
SAMPLES = ROOT / "docs" / "generator" / "samples"
SAMPLE_SEEDS = (15, 32, 333)
DRAWN = tuple(range(1, 201))
OFCOM_DRAMA_RANGES = (*(f"011{area} 496 0" for area in range(3, 9)), "01632 960")
VAT_PRINTED = re.compile(r"GB ?(\d{3}) ?(\d{4}) ?(\d{2})")
SEASON_OR_YEAR = re.compile(
    r"\b(19|20)\d{2}\b|winter|summer|spring|autumn|christmas|easter", re.IGNORECASE
)


@cache
def built(seed: int) -> Built:
    return build(seed)


@cache
def filled() -> dict[int, Filled]:
    return dict(zip(SEEDS, fill([built(seed).draft for seed in SEEDS]), strict=True))


@cache
def drawn() -> dict[int, dict[str, object]]:
    return {seed: printed(draw_invoice(seed)) for seed in DRAWN}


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


def read_cells(draft: dict[str, object]) -> list[tuple[str, str, list[float]]]:
    found = []
    fields = draft["fields"]
    assert isinstance(fields, dict)
    for name, field in fields.items():
        if field["status"] == "read":
            found.append((name, field["text"], field["at"][0]["box"]))
    line_items = draft["lineItems"]
    assert isinstance(line_items, dict)
    for index, row in enumerate(line_items["rows"]):
        for name, cell in row.items():
            if name != "at" and cell["status"] == "read":
                found.append(
                    (f"row {index} {name}", cell["text"], cell["at"][0]["box"])
                )
    return found


def page_text(pdf: bytes) -> str:
    with pypdfium2.PdfDocument(pdf) as document:
        return normalized(document[0].get_textpage().get_text_range())


def text_in_box(pdf: bytes, box: list[float]) -> str:
    with pypdfium2.PdfDocument(pdf) as document:
        page = document[0]
        width, height = page.get_size()
        left, top, right, bottom = box
        return normalized(
            page.get_textpage().get_text_bounded(
                left * width,
                height - bottom * height,
                right * width,
                height - top * height,
            )
        )


def numbers_in(text: str) -> set[str]:
    return {token for token in text.split(" ") if re.search(r"\d", token)}


def unlisted_numbers(one: Built) -> set[str]:
    known = set()
    for _, text, _ in read_cells(one.draft):
        known |= numbers_in(normalized(text))
    supplier = one.data["supplier"]
    meta = one.data["meta"]
    assert isinstance(supplier, dict)
    assert isinstance(meta, dict)
    listed = numbers_in(str(supplier["phone"])) | numbers_in(str(meta["terms"]))
    return numbers_in(page_text(one.rendered.pdf)) - known - listed


@pytest.mark.parametrize("seed", SEEDS)
def test_truth_fits_the_schema_and_raises_no_flag(seed: int) -> None:
    result = filled()[seed]
    assert result.errors == ()
    assert result.flags == ()
    assert written(built(seed), result)


@pytest.mark.parametrize("seed", SEEDS)
def test_every_box_holds_its_own_text(seed: int) -> None:
    one = built(seed)
    misses = [
        (name, text, text_in_box(one.rendered.pdf, box))
        for name, text, box in read_cells(one.draft)
        if normalized(text) not in text_in_box(one.rendered.pdf, box)
    ]
    assert misses == []


@pytest.mark.parametrize("seed", SEEDS)
def test_the_text_layer_holds_every_value_of_the_truth(seed: int) -> None:
    one = built(seed)
    text = page_text(one.rendered.pdf)
    assert [
        name
        for name, value, _ in read_cells(one.draft)
        if normalized(value) not in text
    ] == []


@pytest.mark.parametrize("seed", SEEDS)
def test_the_page_holds_no_number_the_truth_does_not_know(seed: int) -> None:
    assert unlisted_numbers(built(seed)) == set()


@pytest.mark.parametrize("seed", SEEDS)
def test_every_document_is_one_page(seed: int) -> None:
    one = built(seed)
    assert one.rendered.page_count == 1
    assert {mark.page for mark in one.rendered.marks} == {1}


def test_the_same_seed_gives_the_same_bytes_twice_in_one_process() -> None:
    first, second = build(7), build(7)
    assert first.rendered.pdf == second.rendered.pdf
    assert first.rendered.png == second.rendered.png
    assert first.draft == second.draft
    assert fill([first.draft])[0].truth == fill([second.draft])[0].truth


def test_the_pdf_carries_no_date_and_no_random_id() -> None:
    pdf = built(3).rendered.pdf
    assert b"/CreationDate" not in pdf
    assert b"/ModDate" not in pdf
    assert pdf == build(3).rendered.pdf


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
    subprocess.run(
        [
            sys.executable,
            "-m",
            "fair_copy_batch.generator",
            "--seed",
            "11",
            "--count",
            "3",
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
    assert len(first) == 9
    assert first == second


@pytest.mark.parametrize("seed", SAMPLE_SEEDS)
def test_the_committed_samples_are_what_the_seed_gives(seed: int) -> None:
    one = build(seed)
    stem = SAMPLES / one.id
    assert stem.with_suffix(".pdf").read_bytes() == one.rendered.pdf
    assert (
        stem.with_suffix(".json").read_text(encoding="utf-8")
        == fill([one.draft])[0].truth
    )
    assert stem.with_suffix(".png").read_bytes() == one.rendered.png


def test_every_name_was_searched_and_none_rejected_is_used() -> None:
    names = {supplier.name for supplier in SUPPLIERS} | {buyer.name for buyer in BUYERS}
    assert names == set(KEPT)
    assert names.isdisjoint(REJECTED)


@pytest.mark.parametrize("seed", SEEDS)
def test_contact_details_reach_nobody(seed: int) -> None:
    one = built(seed)
    supplier = one.data["supplier"]
    payment = one.data["payment"]
    assert isinstance(supplier, dict)
    assert isinstance(payment, dict)
    assert str(supplier["email"]).endswith(".example.com")
    assert str(supplier["web"]).endswith(".example.com")
    phone = str(supplier["phone"])
    assert any(
        phone.startswith(prefix) and len(phone) == len(prefix) + 3
        for prefix in OFCOM_DRAMA_RANGES
    )
    iban = one.invoice.iban
    assert iban[4:8] == "EXMP"
    assert (
        int("".join(str(int(character, 36)) for character in iban[4:] + iban[:4])) % 97
        == 1
    )
    for address in (supplier["email"], supplier["web"]):
        assert not re.search(r"\d", str(address))


def test_what_varies_covers_its_whole_range() -> None:
    invoices = [draw_invoice(seed) for seed in range(1, 201)]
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


def test_some_names_wrap_onto_a_second_line() -> None:
    heights = [
        mark.h
        for seed in SEEDS
        for mark in built(seed).rendered.marks
        if mark.key == "supplierName"
    ]
    assert len(heights) == len(SEEDS)
    assert max(heights) > 2 * min(heights)


def test_a_truth_written_by_hand_wrong_is_flagged_and_not_written() -> None:
    one = built(5)
    wrong = json.loads(json.dumps(one.draft))
    wrong["fields"]["total"]["text"] = "£1.00"
    result = fill([wrong])[0]
    assert result.flags != ()
    assert result.errors == ()
    assert not written(one, result)


def test_a_draft_that_breaks_the_schema_is_not_written() -> None:
    one = built(5)
    broken = json.loads(json.dumps(one.draft))
    broken["schemaVersion"] = 2
    result = fill([broken])[0]
    assert result.errors != ()
    assert result.flags == ()
    assert not written(one, result)


def test_a_second_page_is_not_written() -> None:
    one = built(5)
    assert written(one, filled()[5])
    two_pages = replace(one, rendered=replace(one.rendered, page_count=2))
    assert not written(two_pages, filled()[5])


def test_the_truth_of_another_document_is_not_written() -> None:
    assert written(built(6), filled()[6])
    assert not written(built(5), filled()[6])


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


def test_no_invoice_prints_a_description_twice() -> None:
    repeated = []
    for seed, data in drawn().items():
        lines = data["lines"]
        assert isinstance(lines, list)
        descriptions = [line["description"] for line in lines]
        if len(set(descriptions)) != len(descriptions):
            repeated.append(seed)
    assert repeated == []


def test_no_item_names_a_season_or_a_year() -> None:
    names = [item.description for supplier in SUPPLIERS for item in supplier.items]
    assert [name for name in names if SEASON_OR_YEAR.search(name)] == []


def test_no_page_prints_a_vat_number_that_was_not_looked_up() -> None:
    pooled = [supplier.vat for supplier in SUPPLIERS] + [buyer.vat for buyer in BUYERS]
    assert sorted(pooled) == sorted(VAT_NOT_FOUND)
    assert len(set(VAT_NOT_FOUND)) == len(VAT_NOT_FOUND) == 20
    texts = [text for data in drawn().values() for text in strings_in(data)]
    texts += [page_text(built(seed).rendered.pdf) for seed in SEEDS]
    printed_numbers = {
        "".join(match) for text in texts for match in VAT_PRINTED.findall(text)
    }
    assert printed_numbers == set(VAT_NOT_FOUND)


def test_the_template_holds_no_comment() -> None:
    template = (
        ROOT / "batch/src/fair_copy_batch/generator/templates/invoice.typ"
    ).read_text()
    assert "//" not in template
    assert "/*" not in template
