import base64
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

SIGNOFF = Path("docs/qa/privacy-signoff.md")
ALLOWED = Path("tools/allowed_media.json")
LICENCES = {"FATURA": "CC-BY-4.0", "generated": "MIT"}

image_suffixes = frozenset(
    {
        ".png",
        ".jpg",
        ".jpeg",
        ".jfif",
        ".gif",
        ".bmp",
        ".tif",
        ".tiff",
        ".webp",
        ".heic",
        ".heif",
        ".avif",
        ".jp2",
        ".ico",
        ".svg",
    }
)
spreadsheet_suffixes = frozenset({".xlsx", ".ods"})
archive_suffixes = frozenset(
    {
        ".zip",
        ".tar",
        ".gz",
        ".tgz",
        ".bz2",
        ".xz",
        ".7z",
        ".rar",
        ".zst",
        ".parquet",
        ".arrow",
        ".feather",
        ".npy",
        ".npz",
        ".pkl",
        ".pickle",
    }
)
ocr_text_suffixes = frozenset({".txt", ".text", ".tsv", ".hocr", ".alto"})
ocr_key_suffixes = frozenset({".json", ".jsonl"})
ocr_markup_suffixes = frozenset({".xml", ".html"})
ocr_keys = re.compile(
    rb'\\?"(?:rec_texts|rec_polys|dt_polys|valid_line|ocr_text)\\?"\s*:'
)
ocr_markup = re.compile(rb"<alto\b|ocrx_word")
image_magic = (
    b"\x89PNG\r\n\x1a\n",
    b"\xff\xd8\xff",
    b"GIF87a",
    b"GIF89a",
    b"II*\x00",
    b"MM\x00*",
    b"\x00\x00\x00\x0cjP  ",
    b"8BPS",
)
archive_magic = (
    b"PK\x03\x04",
    b"\x1f\x8b",
    b"PAR1",
    b"\x93NUMPY",
    b"7z\xbc\xaf\x27\x1c",
    b"\xfd7zXZ\x00",
)
bitmap_header_sizes = frozenset({12, 40, 52, 56, 64, 108, 124})
container_brand = re.compile(rb"^....ftyp(?:heic|heix|hevc|mif1|msf1|avif)")
portable_anymap = re.compile(rb"^P[1-7]\s+(?:#[^\n]*\s+)*\d+\s+\d+")
pdf_header = re.compile(rb"(?:^|[\r\n])%PDF-")
data_uri = re.compile(rb"data:image/[\w.+-]+;base64,[A-Za-z0-9+/]{16}")
base64_run = re.compile(rb"[A-Za-z0-9+/]{40,}")
signoff_row = re.compile(r"`(?P<path>[^`]+)`.*?\b(?P<sha256>[0-9a-f]{64})\b")


def is_image(data: bytes) -> bool:
    bitmap_header = int.from_bytes(data[14:18], "little")
    return bool(
        data.startswith(image_magic)
        or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")
        or container_brand.match(data[:16])
        or (data[:2] == b"BM" and bitmap_header in bitmap_header_sizes)
        or portable_anymap.match(data[:64])
    )


def holds_embedded_image(data: bytes) -> bool:
    return bool(data_uri.search(data)) or any(
        is_image(base64.b64decode(run[:32])) for run in base64_run.findall(data)
    )


def kind_of(path: Path, data: bytes) -> str | None:
    suffix = path.suffix.lower()
    if pdf_header.search(data[:1024]) or suffix == ".pdf":
        return "a PDF"
    if suffix in image_suffixes or is_image(data):
        return "an image"
    if suffix in spreadsheet_suffixes:
        return "a spreadsheet"
    if (
        suffix in archive_suffixes
        or data.startswith(archive_magic)
        or data[257:262] == b"ustar"
    ):
        return "an archive or data file"
    if (
        suffix in ocr_text_suffixes
        or (suffix in ocr_key_suffixes and ocr_keys.search(data))
        or (suffix in ocr_markup_suffixes and ocr_markup.search(data))
    ):
        return "OCR text"
    if holds_embedded_image(data):
        return "an embedded image"
    return None


def signed_off(root: Path) -> dict[str, str]:
    source = root / SIGNOFF
    if not source.is_file():
        return {}
    return {
        match["path"]: match["sha256"]
        for line in source.read_text(encoding="utf-8").splitlines()
        if line.lstrip().startswith("|") and (match := signoff_row.search(line))
    }


def allowed_by_licence(root: Path) -> dict[str, str]:
    source = root / ALLOWED
    if not source.is_file():
        return {}
    return {
        entry["path"]: entry["sha256"]
        for entry in json.loads(source.read_text(encoding="utf-8"))
        if LICENCES.get(entry.get("source")) == entry.get("licence")
    }


def findings(paths: list[Path], root: Path) -> list[str]:
    allowed = signed_off(root) | allowed_by_licence(root)
    found = []
    for path in paths:
        full = path if path.is_absolute() else root / path
        if not full.is_file():
            continue
        name = full.relative_to(root).as_posix()
        data = full.read_bytes()
        kind = kind_of(path, data)
        if kind is None:
            continue
        if allowed.get(name) == hashlib.sha256(data).hexdigest():
            continue
        found.append(
            f"{name}: {kind} that is neither signed off in {SIGNOFF} "
            f"nor listed with its hash and licence in {ALLOWED}"
        )
    return found


def git_listing(root: Path, *options: str) -> list[str]:
    listing = subprocess.run(
        ["git", "ls-files", *options, "-z"],
        cwd=root,
        check=True,
        capture_output=True,
        text=True,
        timeout=60,
    ).stdout
    return [entry for entry in listing.split("\0") if entry]


def repository_files(root: Path) -> list[Path]:
    names = git_listing(root, "--cached", "--others", "--exclude-standard")
    return [Path(name) for name in names if (root / name).is_file()]


def submodules(root: Path) -> list[str]:
    return [
        f"{entry.split(chr(9), 1)[1]}: a submodule, whose files this gate cannot read"
        for entry in git_listing(root, "--stage")
        if entry.startswith("160000 ")
    ]


def main(arguments: list[str]) -> int:
    root = Path.cwd()
    if arguments:
        found = findings([Path(argument) for argument in arguments], root)
    else:
        found = submodules(root) + findings(repository_files(root), root)
    for line in found:
        print(line)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
