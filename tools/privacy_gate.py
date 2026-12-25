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
ocr_text_suffixes = frozenset({".txt", ".text", ".tsv", ".hocr", ".alto"})
ocr_keys = re.compile(rb'"(?:rec_texts|rec_polys|dt_polys|valid_line|ocr_text)"\s*:')
image_magic = (
    b"\x89PNG\r\n\x1a\n",
    b"\xff\xd8\xff",
    b"GIF87a",
    b"GIF89a",
    b"II*\x00",
    b"MM\x00*",
    b"\x00\x00\x00\x0cjP  ",
)
container_brand = re.compile(rb"^....ftyp(?:heic|heix|hevc|mif1|msf1|avif)")
signoff_row = re.compile(r"`(?P<path>[^`]+)`.*?\b(?P<sha256>[0-9a-f]{64})\b")


def kind_of(path: Path, data: bytes) -> str | None:
    suffix = path.suffix.lower()
    if data.startswith(b"%PDF-") or suffix == ".pdf":
        return "a PDF"
    if (
        suffix in image_suffixes
        or data.startswith(image_magic)
        or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")
        or container_brand.match(data[:16])
    ):
        return "an image"
    if suffix in ocr_text_suffixes or (suffix == ".json" and ocr_keys.search(data)):
        return "OCR text"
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


def repository_files(root: Path) -> list[Path]:
    listing = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=root,
        check=True,
        capture_output=True,
        text=True,
        timeout=60,
    ).stdout
    return [
        Path(name) for name in listing.split("\0") if name and (root / name).is_file()
    ]


def main(arguments: list[str]) -> int:
    root = Path.cwd()
    paths = [Path(argument) for argument in arguments] or repository_files(root)
    found = findings(paths, root)
    for line in found:
        print(line)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
