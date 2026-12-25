import hashlib
import json
import subprocess
import sys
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
