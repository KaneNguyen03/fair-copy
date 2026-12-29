import argparse
import hashlib
import json
import sys
import time
import urllib.request
from pathlib import Path

CHUNK = 1 << 20
HASHES = ("sha256", "md5", "git_blob_sha1")


def digest_of(path: Path, kind: str) -> str:
    blob = kind == "git_blob_sha1"
    hasher = hashlib.new("sha1" if blob else kind, usedforsecurity=False)
    if blob:
        hasher.update(f"blob {path.stat().st_size}\0".encode())
    with path.open("rb") as source:
        while chunk := source.read(CHUNK):
            hasher.update(chunk)
    return hasher.hexdigest()


def expected_hash(entry: dict[str, object]) -> tuple[str, str]:
    for kind in HASHES:
        value = entry.get(kind)
        if isinstance(value, str):
            return kind, value
    raise ValueError(f"no pinned hash for {entry['path']}")


def is_valid(path: Path, entry: dict[str, object]) -> bool:
    kind, value = expected_hash(entry)
    return (
        path.is_file()
        and path.stat().st_size == entry["size"]
        and digest_of(path, kind) == value
    )


def download(entry: dict[str, object], target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(target.name + ".part")
    request = urllib.request.Request(
        str(entry["url"]), headers={"User-Agent": "fair-copy-spike"}
    )
    with (
        urllib.request.urlopen(request, timeout=120) as response,
        partial.open("wb") as sink,
    ):
        while chunk := response.read(CHUNK):
            sink.write(chunk)
    partial.replace(target)
    if not is_valid(target, entry):
        target.unlink()
        raise RuntimeError(f"{entry['path']} does not match its pinned hash")


def fetch(
    entries: list[dict[str, object]], root: Path, verify_only: bool
) -> dict[str, float]:
    started = time.monotonic()
    fetched = 0
    for entry in entries:
        target = root / str(entry["path"])
        if is_valid(target, entry):
            continue
        if verify_only:
            raise RuntimeError(
                f"{entry['path']} is missing or does not match its pinned hash"
            )
        download(entry, target)
        fetched += 1
    return {
        "seconds": time.monotonic() - started,
        "fetched": fetched,
        "files": len(entries),
    }


def unexpected_files(entries: list[dict[str, object]], root: Path) -> list[str]:
    pinned = {str(entry["path"]) for entry in entries}
    return sorted(
        str(path.relative_to(root))
        for path in root.rglob("*")
        if path.is_file() and str(path.relative_to(root)) not in pinned
    )


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--group", action="append", required=True)
    parser.add_argument("--prefix", default="")
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--verify-only", action="store_true")
    parser.add_argument("--report", type=Path)
    options = parser.parse_args(arguments)
    entries = [
        entry
        for entry in json.loads(options.manifest.read_text())
        if entry["group"] in options.group
        and str(entry["path"]).startswith(options.prefix)
    ]
    summary = fetch(entries, options.root, options.verify_only)
    if options.verify_only:
        extra = unexpected_files(entries, options.root)
        summary["unexpected"] = len(extra)
        for name in extra:
            print(f"unexpected file in {options.root.name}: {name}")
    print(json.dumps({"groups": options.group, **summary}))
    if options.report:
        options.report.write_text(json.dumps({"groups": options.group, **summary}))
    return 1 if summary.get("unexpected") else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
