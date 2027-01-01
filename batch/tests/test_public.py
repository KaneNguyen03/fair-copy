import hashlib
import io
import json
import struct
import threading
import zipfile
from collections.abc import Callable, Iterator
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, NoReturn

import pytest
from fair_copy_batch.generator.truth import ROOT
from fair_copy_batch.public import fetch
from fair_copy_batch.public.cord import cord_drafts
from fair_copy_batch.public.drafts import REFERENCE, Counts, filled_into
from fair_copy_batch.public.fatura import (
    SEED,
    SPLIT_FILE,
    fatura_drafts,
    template_split,
)
from fair_copy_batch.public.parquet import (
    Chunk,
    column_chunks,
    footer_length,
    hybrid,
    snappy,
    strings,
    unpack,
)
from fair_copy_batch.public.web import Client, Refused

Answer = tuple[int, dict[str, str], bytes]


class Server:
    def __init__(self) -> None:
        self.answers: dict[str, list[Answer]] = {}
        self.asked: list[tuple[str, str]] = []
        self.files: dict[str, bytes] = {}
        server = self

        class Handler(BaseHTTPRequestHandler):
            def do_GET(self) -> None:
                server.asked.append((self.path, self.headers.get("Range", "")))
                if self.path in server.files:
                    self.serve_range(server.files[self.path])
                    return
                queue = server.answers.get(self.path) or [(404, {}, b"")]
                status, headers, body = queue.pop(0) if len(queue) > 1 else queue[0]
                self.send_response(status)
                for name, value in headers.items():
                    self.send_header(name, value)
                if "Content-Length" not in headers:
                    self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def serve_range(self, data: bytes) -> None:
                first, last = map(int, self.headers["Range"][6:].split("-"))
                part = data[first : last + 1]
                self.send_response(206)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Range", f"bytes {first}-{last}/{len(data)}")
                self.send_header("Content-Length", str(len(part)))
                self.end_headers()
                self.wfile.write(part)

            def log_message(self, *arguments: object) -> None:
                return

        self.http = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=self.http.serve_forever, daemon=True).start()
        self.base = f"http://127.0.0.1:{self.http.server_address[1]}"

    def url(self, path: str) -> str:
        return self.base + path


@pytest.fixture
def server() -> Iterator[Server]:
    one = Server()
    yield one
    one.http.shutdown()


def client() -> Client:
    return Client(pace=0.0, sleep=lambda seconds: None)


def test_a_host_that_answers_with_a_page_of_html_is_refused(server: Server) -> None:
    server.answers["/a"] = [(200, {"Content-Type": "text/html"}, b"<html>busy</html>")]
    with pytest.raises(Refused, match="text/html where application/json"):
        client().get(server.url("/a"), "application/json")


def test_half_a_file_is_refused(server: Server) -> None:
    server.answers["/a"] = [
        (200, {"Content-Type": "application/json", "Content-Length": "100"}, b"{}")
    ]
    with pytest.raises(Refused, match="broke off"):
        client().get(server.url("/a"), "application/json")


def test_a_part_of_another_file_is_refused(server: Server) -> None:
    server.files["/zip"] = b"0123456789"
    with pytest.raises(Refused, match="another file or another revision"):
        client().get(server.url("/zip"), "application/octet-stream", (2, 5, 99))


def test_a_redirect_to_another_host_is_refused(server: Server) -> None:
    elsewhere = server.url("/b").replace("127.0.0.1", "localhost")
    server.answers["/a"] = [(302, {"Location": elsewhere}, b"")]
    with pytest.raises(Refused, match="redirected to another host, localhost"):
        client().get(server.url("/a"), "application/json")


def test_too_many_requests_waits_as_told_then_takes_the_answer(server: Server) -> None:
    waits: list[float] = []
    server.answers["/a"] = [
        (429, {"Retry-After": "7"}, b""),
        (200, {"Content-Type": "application/json"}, b"{}"),
    ]
    one = Client(pace=0.0, sleep=waits.append)
    assert one.get(server.url("/a"), "application/json") == b"{}"
    assert 7.0 in waits


def test_too_many_requests_without_end_is_refused(server: Server) -> None:
    server.answers["/a"] = [(429, {"Retry-After": "1"}, b"")]
    with pytest.raises(Refused, match="answered 429"):
        client().get(server.url("/a"), "application/json")


def test_another_revision_of_cord_is_refused() -> None:
    with pytest.raises(Refused, match="now at abc"):
        fetch.cord_files({"sha": "abc", "siblings": []})


def fatura_zip(names: dict[str, bytes]) -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, body in names.items():
            archive.writestr(name, body)
    return buffer.getvalue()


ORIGINAL = "invoices_dataset_final/Annotations/Original_Format/"


def serve_fatura(
    server: Server, monkeypatch: pytest.MonkeyPatch, names: dict[str, bytes]
) -> None:
    data = fatura_zip(names)
    server.files["/fatura.zip"] = data
    monkeypatch.setattr(fetch, "FATURA_URL", server.url("/fatura.zip"))
    monkeypatch.setattr(fetch, "FATURA_SIZE", len(data))
    monkeypatch.setattr(fetch, "FATURA_TAIL", min(len(data), 65536))


def test_fatura_comes_out_of_its_archive_by_ranges_and_resumes(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    names = {
        f"{ORIGINAL}Template1_Instance{n}.json": json.dumps({"n": n}).encode()
        for n in range(3)
    }
    names["invoices_dataset_final/images/Template1_Instance0.jpg"] = b"\xff\xd8" * 500
    serve_fatura(server, monkeypatch, names)
    manifest: dict[str, Any] = {}
    fetch.fetch_fatura(client(), tmp_path, manifest)
    written = sorted(path.name for path in (tmp_path / "fatura").iterdir())
    assert written == [f"Template1_Instance{n}.json" for n in range(3)]
    entry = manifest["fatura"]
    assert entry["files"]["count"] == 3
    asked = len(server.asked)
    fetch.fetch_fatura(client(), tmp_path, manifest)
    assert len(server.asked) == asked + 2


IMAGES = "invoices_dataset_final/images/"


def test_single_pictures_of_fatura_are_pinned_when_first_taken(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    names = {f"{IMAGES}Template1_Instance{n}.jpg": bytes([n]) * 500 for n in range(3)}
    serve_fatura(server, monkeypatch, names)
    wanted = ["Template1_Instance0.jpg", "Template1_Instance2.jpg"]
    manifest: dict[str, Any] = {"fatura": {}}
    fetch.fetch_fatura_pictures(client(), tmp_path, manifest, wanted)
    folder = tmp_path / "fatura-pictures"
    assert sorted(path.name for path in folder.iterdir()) == wanted
    assert (folder / wanted[1]).read_bytes() == bytes([2]) * 500
    pinned = manifest["fatura"]["pictures"]
    assert [one["path"] for one in pinned] == [IMAGES + name for name in wanted]
    asked = len(server.asked)
    fetch.fetch_fatura_pictures(client(), tmp_path, manifest, wanted)
    assert len(server.asked) == asked + 2
    pinned[1]["sha256"] = "0" * 64
    with pytest.raises(Refused, match="differs from the manifest"):
        fetch.fetch_fatura_pictures(client(), tmp_path, manifest, wanted)
    with pytest.raises(Refused, match="holds 0 of 1 pictures"):
        fetch.fetch_fatura_pictures(client(), tmp_path, manifest, ["Template9.jpg"])


def test_a_picture_that_lies_there_is_held_against_the_archive_before_it_is_pinned(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    name = "Template1_Instance0.jpg"
    serve_fatura(server, monkeypatch, {f"{IMAGES}{name}": b"from the archive" * 30})
    folder = tmp_path / "fatura-pictures"
    folder.mkdir()
    (folder / name).write_bytes(b"from somewhere else!" * 24)
    manifest: dict[str, Any] = {"fatura": {}}
    fetch.fetch_fatura_pictures(client(), tmp_path, manifest, [name])
    assert (folder / name).read_bytes() == b"from the archive" * 30
    pinned = hashlib.sha256(b"from the archive" * 30).hexdigest()
    assert manifest["fatura"]["pictures"][0]["sha256"] == pinned


def test_a_path_in_the_archive_that_points_outside_is_refused(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    serve_fatura(
        server,
        monkeypatch,
        {
            f"{ORIGINAL}Template1_Instance0.json": b"{}",
            "invoices_dataset_final/../../outside.json": b"{}",
        },
    )
    with pytest.raises(Refused, match="a path outside its folder"):
        fetch.fetch_fatura(client(), tmp_path, {})


def test_a_manifest_changed_by_one_digit_is_refused(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    serve_fatura(server, monkeypatch, {f"{ORIGINAL}Template1_Instance0.json": b"{}"})
    manifest: dict[str, Any] = {}
    fetch.fetch_fatura(client(), tmp_path, manifest)
    entry = manifest["fatura"]
    digits = entry["directory"]["sha256"]
    entry["directory"]["sha256"] = ("1" if digits[0] != "1" else "2") + digits[1:]
    with pytest.raises(Refused, match="differs from the manifest"):
        fetch.fetch_fatura(client(), tmp_path, manifest)


def varint(value: int) -> bytes:
    out = bytearray()
    while True:
        byte = value & 0x7F
        value >>= 7
        if value:
            out.append(byte | 0x80)
        else:
            out.append(byte)
            return bytes(out)


Field = tuple[int, int, object]


def thrift(fields: list[Field]) -> bytes:
    out = bytearray()
    last = 0
    for number, kind, value in fields:
        out.append(((number - last) << 4) | kind)
        last = number
        if kind in (5, 6):
            assert isinstance(value, int)
            out += varint((value << 1) ^ (value >> 63))
        elif kind == 9:
            assert isinstance(value, tuple)
            element, items = value
            out.append((len(items) << 4) | element)
            for item in items:
                out += varint(len(item)) + item if element == 8 else item
        elif kind == 12:
            assert isinstance(value, bytes)
            out += value
    out.append(0)
    return bytes(out)


def column_file(values: list[bytes | None]) -> bytes:
    present = sum(1 << index for index, value in enumerate(values) if value is not None)
    levels = bytes([(1 << 1) | 1, present])
    plain = b"".join(
        struct.pack("<I", len(value)) + value for value in values if value is not None
    )
    page = struct.pack("<I", len(levels)) + levels + plain
    header = thrift(
        [
            (1, 5, 0),
            (2, 5, len(page)),
            (3, 5, len(page)),
            (5, 12, thrift([(1, 5, len(values)), (2, 5, 0), (3, 5, 3), (4, 5, 3)])),
        ]
    )
    chunk = header + page
    meta = thrift(
        [
            (3, 9, (8, [b"ground_truth"])),
            (4, 5, 0),
            (7, 6, len(chunk)),
            (9, 6, 4),
        ]
    )
    group = thrift([(1, 9, (12, [thrift([(3, 12, meta)])])), (3, 6, len(values))])
    footer = thrift([(3, 6, len(values)), (4, 9, (12, [group]))])
    return b"PAR1" + chunk + footer + struct.pack("<I", len(footer)) + b"PAR1"


def test_the_parquet_reader_takes_one_column_by_its_bytes() -> None:
    values: list[bytes | None] = [b'{"a": 1}', None, b'{"b": 2}']
    data = column_file(values)
    length = footer_length(data[-8:])
    chunks = column_chunks(data[-8 - length : -8], "ground_truth")
    assert chunks == [Chunk(4, chunks[0].length, 0, 3)]
    one = chunks[0]
    assert strings(one, data[one.start : one.start + one.length]) == values


def test_snappy_and_the_hybrid_levels_unpack_as_their_formats_say() -> None:
    assert snappy(bytes([9, 0x08]) + b"abc" + bytes([0x09, 3])) == b"abcabcabc"
    assert hybrid(bytes([0x08, 1]), 1, 4) == [1, 1, 1, 1]
    assert hybrid(bytes([0x03, 0b10110101]), 1, 8) == [1, 0, 1, 0, 1, 1, 0, 1]
    with pytest.raises(Refused, match="points before its start"):
        snappy(bytes([4, 0x0E, 3]))
    with pytest.raises(Refused, match="does not end as a Parquet file"):
        footer_length(b"12345678")


def word(text: str, x: float, y: float, key: int = 0) -> dict[str, object]:
    quad = {"x1": x, "y1": y, "x2": x + 40, "y2": y, "x3": x + 40, "y3": y + 10}
    quad |= {"x4": x, "y4": y + 10}
    return {"text": text, "is_key": key, "row_id": int(y), "quad": quad}


def line(category: str, group: int, *words: dict[str, object]) -> dict[str, object]:
    return {"category": category, "group_id": group, "words": list(words)}


def receipt(split: str, number: int, *lines: dict[str, object]) -> dict[str, object]:
    size = {"width": 400, "height": 800}
    return {
        "row": number,
        "meta": {"split": split, "image_id": number, "image_size": size},
        "gt_parse": {"menu": [{"nm": f"invented {number}"}]},
        "valid_line": list(lines),
    }


MENU = (
    line("menu.nm", 1, word("Nasi", 10, 100), word("Contoh", 60, 100)),
    line("menu.cnt", 1, word("2x", 200, 100)),
    line("menu.unitprice", 1, word("12.500", 260, 100)),
    line("menu.price", 1, word("Rp 25.000", 320, 100)),
    line("menu.nm", 2, word("Teh Contoh", 10, 120)),
    line("menu.price", 2, word("5,000", 320, 120)),
    line("menu.sub.nm", 2, word("es contoh", 20, 130)),
    line(
        "sub_total.subtotal_price",
        9,
        word("SUBTOTAL", 10, 200, 1),
        word("30.000,00", 320, 200),
    ),
    line("sub_total.tax_price", 9, word("3000", 320, 210)),
    line(
        "total.total_price", 10, word("TOTAL", 10, 220, 1), word("Rp. 33.000", 320, 220)
    ),
    line("total.cashprice", 10, word("50.000", 320, 230)),
)


def imported(
    folder: Path, rows: list[dict[str, object]]
) -> tuple[Counts, dict[str, Any]]:
    (folder / "cord").mkdir(parents=True, exist_ok=True)
    (folder / "cord" / "train-0.json").write_text(json.dumps(rows), encoding="utf-8")
    counts = Counts()
    filled_into(cord_drafts(folder / "cord", counts), folder / "out", counts)
    found = {
        path.stem: json.loads(path.read_text())
        for path in sorted((folder / "out").rglob("*.json"))
    }
    return counts, found


def test_cord_labels_become_fields_through_cores_own_filling(tmp_path: Path) -> None:
    counts, found = imported(tmp_path, [receipt("train", 1, *MENU)])
    truth = found["cord-train-0001"]
    fields = truth["fields"]
    assert fields["subtotal"]["value"] == {"minor": 3000000, "currency": "IDR"}
    assert fields["tax"]["value"] == {"minor": 300000, "currency": "IDR"}
    assert fields["total"]["value"] == {"minor": 3300000, "currency": "IDR"}
    assert fields["total"]["text"] == "Rp. 33.000"
    assert fields["discount"]["status"] == "absent"
    assert fields["serviceCharge"]["status"] == "absent"
    rows = truth["lineItems"]["rows"]
    assert [row["description"]["text"] for row in rows] == ["Nasi Contoh", "Teh Contoh"]
    assert rows[0]["quantity"]["value"] == {"milli": 2000}
    assert rows[0]["amount"]["value"] == {"minor": 2500000, "currency": "IDR"}
    assert rows[1]["amount"]["value"] == {"minor": 500000, "currency": "IDR"}
    assert rows[0]["amount"]["at"] == [{"page": 1, "box": [0.8, 0.125, 0.9, 0.1375]}]
    assert counts.documents == {"dev": 1}
    assert counts.noted["no field for menu.sub.nm"] == 1
    assert counts.noted["no field for total.cashprice"] == 1


def test_what_cord_does_not_label_is_not_looked_for_and_never_absent(
    tmp_path: Path,
) -> None:
    _, found = imported(tmp_path, [receipt("test", 2, *MENU)])
    truth = found["cord-test-0002"]
    unlabelled = REFERENCE["notLookedFor"]["cord"]["fields"]
    statuses = {truth["fields"][name]["status"] for name in unlabelled}
    assert statuses == {"not-looked-for"}
    rows = truth["lineItems"]["rows"]
    assert {row["taxRate"]["status"] for row in rows} == {"not-looked-for"}


def test_cord_keeps_its_official_splits(tmp_path: Path) -> None:
    counts, _ = imported(
        tmp_path,
        [
            receipt("test", 1, *MENU),
            receipt("valid", 2, *MENU),
            receipt("train", 3, *MENU),
        ],
    )
    assert counts.documents == {"test": 1, "calibration": 1, "dev": 1}


def test_labels_that_contradict_each_other_are_refused_by_kind(tmp_path: Path) -> None:
    second_total = line("total.total_price", 11, word("34.000", 320, 240))
    second_price = line("menu.price", 1, word("26.000", 320, 101))
    counts, found = imported(
        tmp_path,
        [
            receipt("train", 1, *MENU, second_total),
            receipt("train", 2, *MENU[:4], second_price),
        ],
    )
    assert found == {}
    assert counts.refused == {
        "total labelled twice with different texts": 1,
        "a line with two different amount labels": 1,
    }


def test_markup_a_lone_surrogate_fifty_digits_and_a_negative_price(
    tmp_path: Path,
) -> None:
    total = line("total.total_price", 2, word("10.000", 320, 200))
    counts, found = imported(
        tmp_path,
        [
            receipt(
                "train",
                1,
                line("menu.nm", 1, word("<b>Kopi</b>", 10, 100)),
                line("menu.price", 1, word("10.000", 320, 100)),
                total,
            ),
            receipt("train", 2, line("menu.nm", 1, word("Kopi \ud800", 10, 100))),
            receipt("train", 3, line("total.total_price", 2, word("9" * 50, 320, 200))),
            receipt(
                "train",
                4,
                line("menu.nm", 1, word("Kopi", 10, 100)),
                line("menu.price", 1, word("-10.000", 320, 100)),
                total,
            ),
        ],
    )
    rows = found["cord-train-0001"]["lineItems"]["rows"]
    assert rows[0]["description"]["text"] == "<b>Kopi</b>"
    assert counts.refused["a label that is not valid Unicode"] == 1
    assert found["cord-train-0003"]["fields"]["total"]["issue"] == "invalid"
    assert counts.flags["value-invalid"] >= 1
    assert counts.flags["lines-sum"] >= 1


def test_an_empty_menu_and_a_line_without_a_price(tmp_path: Path) -> None:
    counts, found = imported(
        tmp_path,
        [
            receipt("train", 1, line("total.total_price", 2, word("10.000", 320, 200))),
            receipt(
                "train",
                2,
                line("menu.nm", 1, word("Kopi", 10, 100)),
                line("total.total_price", 2, word("0", 320, 200)),
            ),
        ],
    )
    assert found["cord-train-0001"]["lineItems"] == {"status": "absent"}
    rows = found["cord-train-0002"]["lineItems"]["rows"]
    assert rows[0]["amount"] == {"status": "absent"}
    assert counts.noted["a receipt without a menu line"] == 1
    assert counts.noted["a line without a price"] == 1


def test_two_receipts_with_one_hash_are_taken_once(tmp_path: Path) -> None:
    first = receipt("train", 1, *MENU)
    twin = receipt("train", 7, *MENU)
    twin["gt_parse"] = first["gt_parse"]
    counts, found = imported(tmp_path, [first, twin])
    assert list(found) == ["cord-train-0001"]
    assert counts.refused == {"the same labels as another receipt": 1}


def region(text: str, top: float) -> dict[str, object]:
    return {"text": text, "bbox": [[300.0, top], [500.0, top + 12.0]]}


def invoice(total: str) -> dict[str, object]:
    return {
        "TABLE": [[{"bbox": [[10.0, 300.0], [560.0, 200.0]]}]],
        "INVOICE_INFO": [],
        "SELLER_NAME": region("Example-Partners", 800.0),
        "SELLER_ADDRESS": region(
            "Address:100 Sample Avenue\nSampletown, AK 00000 US", 780.0
        ),
        "NUMBER": region("Invoice number INV-0042", 760.0),
        "DATE": region("Invoice Date: 20-Mar-2008", 740.0),
        "BUYER": region("Bill to:Ann Example\n1 Placeholder Road", 700.0),
        "SUB_TOTAL": region("SUB_TOTAL : 100.00  EUR", 160.0),
        "DISCOUNT": region("DISCOUNT(5%): (-)  5.00", 150.0),
        "TAX": region("TAX:VAT (10%):  9.50 EUR", 140.0),
        "TOTAL": region(f"TOTAL : {total} EUR", 130.0),
        "LOGO": {"bbox": [[0, 841], [90, 751]]},
    }


def fatura_imported(
    folder: Path, documents: dict[str, dict[str, object]]
) -> tuple[Counts, dict[str, Any]]:
    (folder / "fatura").mkdir(parents=True, exist_ok=True)
    for name, document in documents.items():
        (folder / "fatura" / name).write_text(json.dumps(document), encoding="utf-8")
    counts = Counts()
    filled_into(fatura_drafts(folder / "fatura", counts), folder / "out", counts)
    found = {
        path.stem: json.loads(path.read_text())
        for path in sorted((folder / "out").rglob("*.json"))
    }
    return counts, found


def test_fatura_regions_become_fields_with_their_captions_stripped(
    tmp_path: Path,
) -> None:
    counts, found = fatura_imported(
        tmp_path,
        {
            "Template1_Instance0.json": invoice("104.50"),
            "Template1_Instance1.json": invoice("104.50"),
        },
    )
    truth = found["fatura-01-000"]
    fields = truth["fields"]
    assert truth["currency"] == "EUR"
    assert fields["supplierName"]["text"] == "Example-Partners"
    address = "100 Sample Avenue Sampletown, AK 00000 US"
    assert fields["supplierAddress"]["text"] == address
    assert fields["number"]["text"] == "INV-0042"
    assert fields["issueDate"]["value"] == "2008-03-20"
    assert fields["buyerName"]["text"] == "Ann Example"
    assert fields["discount"]["value"] == {"minor": 500, "currency": "EUR"}
    assert fields["total"]["value"] == {"minor": 10450, "currency": "EUR"}
    assert fields["buyerTaxId"]["status"] == "absent"
    assert truth["lineItems"] == {"status": "not-looked-for"}
    assert counts.flags == {}
    box = [0.504202, 0.034483, 0.840336, 0.048751]
    assert fields["supplierName"]["at"] == [{"page": 1, "box": box}]


def test_a_fatura_sum_that_does_not_add_up_is_flagged(tmp_path: Path) -> None:
    counts, found = fatura_imported(
        tmp_path, {"Template1_Instance0.json": invoice("111.11")}
    )
    assert list(found) == ["fatura-01-000"]
    assert counts.flags == {"total-arithmetic": 1}


def test_two_regions_for_one_field_are_refused(tmp_path: Path) -> None:
    document = invoice("104.50")
    document["BILL_TO"] = region("BILL_TO:\nBen Example", 690.0)
    counts, found = fatura_imported(tmp_path, {"Template1_Instance0.json": document})
    assert found == {}
    assert counts.refused == {"two regions for buyerName with different texts": 1}


def test_no_test_template_of_fatura_stands_in_dev_or_calibration() -> None:
    frozen = json.loads(SPLIT_FILE.read_text())
    assert frozen == {"seed": SEED, **template_split()}
    test, calibration, dev = (
        set(frozen[split]) for split in ("test", "calibration", "dev")
    )
    assert not test & calibration and not test & dev and not calibration & dev
    assert test | calibration | dev == set(range(1, 51))
    assert (len(test), len(calibration), len(dev)) == (10, 10, 30)


ALLOWED_KEYS = {
    "dataset",
    "revision",
    "files",
    "path",
    "url",
    "size",
    "lfsSha256",
    "chunks",
    "start",
    "length",
    "rows",
    "bytes",
    "sha256",
    "fetched",
    "md5",
    "directory",
    "offset",
    "spans",
    "count",
    "cord",
    "fatura",
    "metadata",
    "pictures",
}


def keys_of(value: object) -> set[str]:
    if isinstance(value, dict):
        return set(value) | {key for item in value.values() for key in keys_of(item)}
    if isinstance(value, list):
        return {key for item in value for key in keys_of(item)}
    return set()


def test_the_manifest_holds_addresses_sizes_and_hashes_only() -> None:
    manifest = json.loads((ROOT / "docs" / "data" / "manifest.json").read_text())
    assert keys_of(manifest) <= ALLOWED_KEYS
    assert manifest["cord"]["revision"] == fetch.CORD_REVISION
    assert sum(file["rows"] for file in manifest["cord"]["files"]) == 1000
    assert manifest["fatura"]["files"]["count"] == 10000


def label(number: int) -> bytes:
    labels = {
        "gt_parse": {},
        "meta": {"split": "test", "image_id": number},
        "valid_line": [],
        "roi": {},
    }
    return json.dumps(labels).encode()


def test_cord_comes_out_of_one_parquet_column_resumes_and_checks_the_manifest(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    data = column_file([label(0), label(1), label(2)])
    name = "data/test-00000-of-00001-invented.parquet"
    server.files[f"/files/{name}"] = data
    info = {
        "sha": fetch.CORD_REVISION,
        "siblings": [
            {"rfilename": name, "size": len(data), "lfs": {"sha256": "0" * 64}}
        ],
    }
    server.answers["/info"] = [
        (200, {"Content-Type": "application/json"}, json.dumps(info).encode())
    ]
    monkeypatch.setattr(fetch, "CORD_INFO", server.url("/info"))
    monkeypatch.setattr(fetch, "CORD_FILE", server.url("/files/"))
    monkeypatch.setattr(fetch, "CORD_SPLITS", {"test": 3})
    root = tmp_path / "data" / "fetched"
    manifest: dict[str, Any] = {}
    fetch.fetch_cord(client(), root, manifest)
    rows = json.loads((root / "cord" / "test-0.json").read_text())
    assert [row["meta"]["image_id"] for row in rows] == [0, 1, 2]
    assert all("roi" not in row for row in rows)
    kept = json.dumps(manifest, sort_keys=True)
    asked = len(server.asked)
    fetch.fetch_cord(client(), root, manifest)
    assert json.dumps(manifest, sort_keys=True) == kept
    assert len(server.asked) == asked + 1
    entry = manifest["cord"]["files"][0]
    entry["sha256"] = ("1" if entry["sha256"][0] != "1" else "2") + entry["sha256"][1:]
    with pytest.raises(Refused, match="differs from the manifest"):
        fetch.fetch_cord(client(), root, manifest)


def numbered(caption_and_number: str) -> dict[str, object]:
    document = invoice("104.50")
    document["NUMBER"] = region(caption_and_number, 760.0)
    return document


def test_each_instance_loses_its_own_caption_and_keeps_its_number_whole(
    tmp_path: Path,
) -> None:
    _, found = fatura_imported(
        tmp_path,
        {
            "Template3_Instance0.json": numbered("Invoice number INV/24-60/713"),
            "Template3_Instance1.json": numbered("INVOICE ID 41AB7C-2"),
            "Template3_Instance2.json": numbered("INVOICE #: A7"),
            "Template3_Instance3.json": numbered("Bill No. 12-345"),
        },
    )
    numbers = [found[f"fatura-03-00{index}"]["fields"]["number"] for index in range(4)]
    assert [number["text"] for number in numbers] == [
        "INV/24-60/713",
        "41AB7C-2",
        "A7",
        "12-345",
    ]
    caption_words = {"invoice", "number", "id", "#", "#:", "bill", "no."}
    assert [
        n["text"] for n in numbers if n["text"].split()[0].casefold() in caption_words
    ] == []


ROUNDING_TOTAL = line(
    "total.total_price", 10, word("TOTAL", 10, 220, 1), word("32.950", 320, 220)
)


def rounding_line(text: str) -> dict[str, object]:
    return line(
        "sub_total.etc",
        9,
        word("Pembulatan", 10, 215, 1),
        word("Contoh", 60, 215, 1),
        word(text, 320, 215),
    )


def test_a_rounding_line_becomes_rounding_and_keeps_the_sign_it_prints(
    tmp_path: Path,
) -> None:
    exact = line("total.total_price", 10, word("33.000", 320, 220))
    counts, found = imported(
        tmp_path,
        [
            receipt("train", 1, *MENU[:9], exact, rounding_line("0")),
            receipt("train", 2, *MENU[:9], ROUNDING_TOTAL, rounding_line("-50")),
            receipt("train", 3, *MENU[:9], ROUNDING_TOTAL, rounding_line("50")),
        ],
    )
    roundings = [found[f"cord-train-000{n}"]["fields"]["rounding"] for n in (1, 2, 3)]
    assert [rounding["text"] for rounding in roundings] == ["0", "-50", "50"]
    assert [rounding["value"]["minor"] for rounding in roundings] == [0, -5000, 5000]
    assert counts.flags == {"total-arithmetic": 1}


def test_a_line_that_closes_the_sum_under_another_key_leaves_rounding_unlabelled(
    tmp_path: Path,
) -> None:
    closing = line("sub_total.etc", 9, word("LAIN", 10, 215, 1), word("50", 320, 215))
    other = line("sub_total.etc", 9, word("ITEM", 10, 215, 1), word("2", 320, 215))
    counts, found = imported(
        tmp_path,
        [
            receipt("train", 1, *MENU[:9], ROUNDING_TOTAL, closing),
            receipt("train", 2, *MENU, other),
            receipt(
                "train",
                3,
                *MENU[:9],
                ROUNDING_TOTAL,
                line("sub_total.etc", 9, word("50", 320, 215)),
            ),
        ],
    )
    statuses = [
        found[f"cord-train-000{n}"]["fields"]["rounding"]["status"] for n in (1, 2, 3)
    ]
    assert statuses == ["not-looked-for", "absent", "not-looked-for"]
    assert "total-arithmetic" not in counts.flags


def served_cord(server: Server, monkeypatch: pytest.MonkeyPatch, data: bytes) -> str:
    name = "data/test-00000-of-00001-invented.parquet"
    server.files[f"/files/{name}"] = data
    info = {
        "sha": fetch.CORD_REVISION,
        "siblings": [
            {"rfilename": name, "size": len(data), "lfs": {"sha256": "0" * 64}}
        ],
    }
    server.answers["/info"] = [
        (200, {"Content-Type": "application/json"}, json.dumps(info).encode())
    ] * 3
    monkeypatch.setattr(fetch, "CORD_INFO", server.url("/info"))
    monkeypatch.setattr(fetch, "CORD_FILE", server.url("/files/"))
    monkeypatch.setattr(fetch, "CORD_SPLITS", {"test": 3})
    return f"/files/{name}"


@pytest.mark.parametrize("where", ["chunk", "metadata"])
def test_a_changed_byte_is_refused_by_its_hash_before_anything_is_decoded(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path, where: str
) -> None:
    data = column_file([label(0), label(1), label(2)])
    path = served_cord(server, monkeypatch, data)
    root = tmp_path / "data" / "fetched"
    manifest: dict[str, Any] = {}
    fetch.fetch_cord(client(), root, manifest)
    (root / "cord" / "test-0.json").unlink()
    at = data.index(b"image_id") if where == "chunk" else data.rindex(b"ground_truth")
    server.files[path] = data[:at] + bytes([data[at] ^ 1]) + data[at + 1 :]
    decoded: list[str] = []

    def spy(name: str) -> Callable[..., NoReturn]:
        def called(*arguments: object) -> NoReturn:
            decoded.append(name)
            raise AssertionError(name)

        return called

    decoder = "strings" if where == "chunk" else "column_chunks"
    monkeypatch.setattr(fetch, decoder, spy(decoder))
    with pytest.raises(Refused, match="differs from the manifest"):
        fetch.fetch_cord(client(), root, manifest)
    assert decoded == []


def test_an_unknown_codec_and_a_short_chunk_are_refused() -> None:
    with pytest.raises(Refused, match="codec 7"):
        unpack(7, b"plain")
    data = column_file([b"{}", b"{}", b"{}"])
    length = footer_length(data[-8:])
    one = column_chunks(data[-8 - length : -8], "ground_truth")[0]
    longer = Chunk(one.start, one.length, one.codec, one.rows + 1)
    with pytest.raises(Refused, match="gave 3 rows, not 4"):
        strings(longer, data[one.start : one.start + one.length])


def test_a_total_before_rounding_is_no_rounding_and_two_roundings_are_refused(
    tmp_path: Path,
) -> None:
    before = line(
        "sub_total.etc",
        9,
        word("Total", 10, 212, 1),
        word("Sebelum", 60, 212, 1),
        word("Pembulatan", 110, 212, 1),
        word("33.000", 320, 212),
    )
    counts, found = imported(
        tmp_path,
        [
            receipt(
                "train", 1, *MENU[:9], ROUNDING_TOTAL, before, rounding_line("-50")
            ),
            receipt(
                "train",
                2,
                *MENU[:9],
                ROUNDING_TOTAL,
                rounding_line("-50"),
                rounding_line("-40"),
            ),
        ],
    )
    assert found["cord-train-0001"]["fields"]["rounding"]["text"] == "-50"
    assert "total-arithmetic" not in counts.flags
    assert counts.refused == {"rounding labelled twice with different texts": 1}


def test_a_line_without_a_caption_leaves_rounding_unlabelled_and_a_large_gap_does_not(
    tmp_path: Path,
) -> None:
    exact = line("total.total_price", 10, word("33.000", 320, 220))
    above = line("total.total_price", 10, word("35.000", 320, 220))
    large = line("sub_total.etc", 9, word("LAIN", 10, 215, 1), word("2.000", 320, 215))
    _, found = imported(
        tmp_path,
        [
            receipt(
                "train",
                1,
                *MENU[:9],
                exact,
                line("sub_total.etc", 9, word("7", 320, 215)),
            ),
            receipt("train", 2, *MENU[:9], above, large),
        ],
    )
    statuses = [
        found[f"cord-train-000{n}"]["fields"]["rounding"]["status"] for n in (1, 2)
    ]
    assert statuses == ["not-looked-for", "absent"]


def test_a_hash_after_a_caption_word_goes_and_a_caption_alone_keeps_its_last_word(
    tmp_path: Path,
) -> None:
    _, found = fatura_imported(
        tmp_path,
        {
            "Template3_Instance0.json": numbered("INVOICE # 77-12"),
            "Template3_Instance1.json": numbered("Invoice NO"),
        },
    )
    texts = [found[f"fatura-03-00{n}"]["fields"]["number"]["text"] for n in (0, 1)]
    assert texts == ["77-12", "NO"]


def test_a_file_the_manifest_does_not_know_is_refused_before_any_range(
    server: Server, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    data = column_file([label(0), label(1), label(2)])
    served_cord(server, monkeypatch, data)
    root = tmp_path / "data" / "fetched"
    manifest: dict[str, Any] = {}
    fetch.fetch_cord(client(), root, manifest)
    (root / "cord" / "test-0.json").unlink()
    extra = "data/test-00001-of-00001-invented.parquet"
    server.files[f"/files/{extra}"] = data
    info = {
        "sha": fetch.CORD_REVISION,
        "siblings": [
            {"rfilename": name, "size": len(data), "lfs": {"sha256": "0" * 64}}
            for name in ("data/test-00000-of-00001-invented.parquet", extra)
        ],
    }
    server.answers["/info"] = [
        (200, {"Content-Type": "application/json"}, json.dumps(info).encode())
    ]
    decoded: list[str] = []

    def spy(name: str) -> Callable[..., NoReturn]:
        def called(*arguments: object) -> NoReturn:
            decoded.append(name)
            raise AssertionError(name)

        return called

    monkeypatch.setattr(fetch, "strings", spy("strings"))
    monkeypatch.setattr(fetch, "column_chunks", spy("column_chunks"))
    asked = len(server.asked)
    with pytest.raises(Refused, match="list of files differs from the manifest"):
        fetch.fetch_cord(client(), root, manifest)
    assert decoded == []
    assert len(server.asked) == asked + 1
