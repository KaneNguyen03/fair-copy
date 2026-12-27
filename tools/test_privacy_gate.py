import base64
import gzip
import hashlib
import io
import json
import pickle
import subprocess
import sys
import tarfile
import zipfile
from pathlib import Path

import pytest
from privacy_gate import findings, kind_of

repository = Path(__file__).resolve().parents[1]
png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
jpeg = b"\xff\xd8\xff\xe0" + b"\x00" * 32
pdf = b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n"


def plant(root: Path, name: str, data: bytes) -> Path:
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return Path(name)


def sign_off(root: Path, name: str, data: bytes) -> None:
    digest = hashlib.sha256(data).hexdigest()
    plant(
        root,
        "docs/qa/privacy-signoff.md",
        f"| File | SHA-256 |\n| --- | --- |\n| `{name}` | {digest} |\n".encode(),
    )


planted = {
    "a PNG image": ("data/receipt.png", png),
    "a PNG image renamed to .txt": ("docs/receipt.txt", png),
    "a JPEG image under another suffix": ("docs/notes.md", jpeg),
    "a PDF": ("data/invoice.pdf", pdf),
    "a PDF without its suffix": ("data/invoice", pdf),
    "a text file of OCR output": ("batch/runs-copy/receipt.txt", b"TOTAL 45.500\n"),
    "a hOCR file": ("data/page.hocr", b"<html></html>"),
    "PaddleOCR output as JSON": ("docs/qa/out.json", b'{"rec_texts": ["TOTAL"]}'),
    "a CORD label with its words": ("docs/qa/label.json", b'{"valid_line": []}'),
    "an SVG": ("site/public/receipt.svg", b"<svg></svg>"),
    "a WebP image": ("data/receipt.webp", b"RIFF\x00\x00\x00\x00WEBPVP8 "),
}


@pytest.mark.parametrize(("name", "data"), planted.values(), ids=planted.keys())
def test_refuses_a_file_outside_the_signed_off_list(
    tmp_path: Path, name: str, data: bytes
) -> None:
    assert len(findings([plant(tmp_path, name, data)], tmp_path)) == 1


def zipped(name: str, data: bytes) -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr(name, data)
    return buffer.getvalue()


def tarred(name: str, data: bytes) -> bytes:
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w:gz") as archive:
        member = tarfile.TarInfo(name)
        member.size = len(data)
        archive.addfile(member, io.BytesIO(data))
    return buffer.getvalue()


cord_row = json.dumps({"ground_truth": json.dumps({"valid_line": [], "gt_parse": {}})})
embedded = "data:image/png;base64," + base64.b64encode(png).decode()
bare_base64 = base64.b64encode(png + bytes(40)).decode()
bmp = b"BM" + bytes(12) + (40).to_bytes(4, "little") + bytes(20)
accidents = {
    "a CORD label as Hugging Face stores it, in JSON": ("data/cord.json", cord_row),
    "a CORD label as Hugging Face stores it, in JSON lines": (
        "data/cord.jsonl",
        cord_row,
    ),
    "a parquet file": ("data/cord.parquet", b"PAR1" + bytes(16) + b"PAR1"),
    "a parquet file under another suffix": ("data/cord.bin", b"PAR1" + bytes(16)),
    "a zip archive": ("data/receipts.zip", zipped("receipt.png", png)),
    "a gzipped tar archive": ("data/receipts.tar.gz", tarred("receipt.png", png)),
    "a gzip file": ("data/ocr.gz", gzip.compress(b"TOTAL 45.500\n")),
    "a NumPy array": ("data/page.npy", b"\x93NUMPY\x01\x00" + bytes(16)),
    "a pickle": ("data/page.pkl", pickle.dumps({"text": "TOTAL 45.500"})),
    "an embedded image in Markdown": ("docs/notes.md", f"![r]({embedded})"),
    "an embedded image in JSON": ("docs/qa/out.json", json.dumps({"image": embedded})),
    "an embedded image in HTML": ("site/page.html", f'<img src="{embedded}">'),
    "an SVG with an embedded image under XML": (
        "data/page.xml",
        f'<svg><image href="{embedded}"/></svg>',
    ),
    "a bare base64 image": ("docs/qa/out.json", json.dumps({"bytes": bare_base64})),
    "an Excel workbook": (
        "data/tables.xlsx",
        zipped("xl/workbook.xml", b"<workbook/>"),
    ),
    "an OpenDocument sheet": ("data/tables.ods", zipped("content.xml", b"<sheet/>")),
    "Tesseract's ALTO output": (
        "data/page.xml",
        '<?xml version="1.0"?><alto xmlns="">',
    ),
    "hOCR under HTML": ("data/page.html", "<span class='ocrx_word'>TOTAL</span>"),
    "a BMP image under another suffix": ("data/page.dat", bmp),
    "a Photoshop file under another suffix": (
        "data/page.dat",
        b"8BPS\x00\x01" + bytes(20),
    ),
    "a PNM image under another suffix": (
        "data/page.dat",
        b"P6\n640 480\n255\n" + bytes(8),
    ),
    "a PDF whose header follows a few bytes": ("data/invoice", b"\x00\x00junk\n" + pdf),
}


@pytest.mark.parametrize(("name", "data"), accidents.values(), ids=accidents.keys())
def test_refuses_the_forms_a_builder_makes_by_accident(
    tmp_path: Path, name: str, data: bytes | str
) -> None:
    content = data.encode() if isinstance(data, str) else data
    assert len(findings([plant(tmp_path, name, content)], tmp_path)) == 1


ordinary = {
    "a lockfile with base64 hashes": (
        "package-lock.json",
        json.dumps(
            {"integrity": "sha512-" + base64.b64encode(bytes(range(64))).decode()}
        ),
    ),
    "a document that names a PDF header inside a line": (
        "docs/notes.md",
        "A PDF starts with `%PDF-1.7` and an embed with `data:image/png;base64,`.\n",
    ),
    "a document whose first line starts with P and a digit": (
        "docs/plan.md",
        "P1 is the first priority.\n",
    ),
    "a JSON file that names a key in prose": (
        "docs/qa/notes.json",
        json.dumps({"note": "the gate refuses valid_line"}),
    ),
}


@pytest.mark.parametrize(("name", "data"), ordinary.values(), ids=ordinary.keys())
def test_passes_ordinary_files_that_look_close(
    tmp_path: Path, name: str, data: str
) -> None:
    assert findings([plant(tmp_path, name, data.encode())], tmp_path) == []


def test_refuses_a_submodule_it_cannot_read(tmp_path: Path) -> None:
    def git(*command: str) -> None:
        subprocess.run(["git", *command], cwd=tmp_path, check=True, capture_output=True)

    git("init", "-q")
    git("update-index", "--add", "--cacheinfo", f"160000,{'1' * 40},vendor/receipts")
    gated = subprocess.run(
        [sys.executable, str(repository / "tools/privacy_gate.py")],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert gated.returncode == 1
    assert gated.stdout.startswith("vendor/receipts: a submodule")


def test_keeps_a_signed_off_file_with_its_hash(tmp_path: Path) -> None:
    sign_off(tmp_path, "data/receipt.png", png)
    assert findings([plant(tmp_path, "data/receipt.png", png)], tmp_path) == []


def test_refuses_a_signed_off_file_whose_bytes_changed(tmp_path: Path) -> None:
    sign_off(tmp_path, "data/receipt.png", png)
    assert (
        len(findings([plant(tmp_path, "data/receipt.png", png + b"x")], tmp_path)) == 1
    )


def test_refuses_a_signed_off_name_at_another_path(tmp_path: Path) -> None:
    sign_off(tmp_path, "data/receipt.png", png)
    assert len(findings([plant(tmp_path, "data/other.png", png)], tmp_path)) == 1


@pytest.mark.parametrize(
    ("source", "licence", "kept"),
    [
        ("FATURA", "CC-BY-4.0", True),
        ("generated", "MIT", True),
        ("FATURA", "MIT", False),
        ("CORD", "CC-BY-4.0", False),
    ],
)
def test_allows_fatura_and_generated_files_by_name_and_licence(
    tmp_path: Path, source: str, licence: str, kept: bool
) -> None:
    entry = {
        "path": "data/fatura/page.jpg",
        "sha256": hashlib.sha256(jpeg).hexdigest(),
        "source": source,
        "licence": licence,
    }
    plant(tmp_path, "tools/allowed_media.json", json.dumps([entry]).encode())
    found = findings([plant(tmp_path, "data/fatura/page.jpg", jpeg)], tmp_path)
    assert (found == []) is kept


@pytest.mark.parametrize(
    ("name", "data"),
    [
        ("batch/src/fair_copy_batch/spike/rules.py", b"total = 1\n"),
        ("docs/qa/spike-1/results/cord-dev-0.json", b'{"receipts": []}'),
        ("README.md", b"# Fair Copy\n"),
    ],
)
def test_passes_code_docs_and_result_files(
    tmp_path: Path, name: str, data: bytes
) -> None:
    assert kind_of(Path(name), data) is None


def test_passes_the_repository_and_fails_on_a_plant(tmp_path: Path) -> None:
    clean = subprocess.run(
        [sys.executable, "tools/privacy_gate.py"],
        cwd=repository,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert (clean.returncode, clean.stdout) == (0, "")
    plant(tmp_path, "receipt.png", png)
    planted_run = subprocess.run(
        [sys.executable, str(repository / "tools/privacy_gate.py"), "receipt.png"],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        timeout=120,
    )
    assert planted_run.returncode == 1
    assert planted_run.stdout.startswith("receipt.png: an image")
