import argparse
import hashlib
import json
import re
import sys
import zipfile
from collections.abc import Iterator
from pathlib import Path

word = re.compile(r"[A-Z0-9]+")


def receipt_words(texts: list[str]) -> set[str]:
    found = set()
    for text in texts:
        for token in word.findall(text.upper()):
            has_letter = any(character.isalpha() for character in token)
            if (has_letter and len(token) >= 5) or (
                token.isdigit() and len(token) >= 8
            ):
                found.add(token)
    return found


def label_texts(ground_truth: str) -> list[str]:
    label = json.loads(ground_truth)
    texts = []
    for line in label.get("valid_line") or []:
        texts.extend(str(entry.get("text", "")) for entry in line.get("words") or [])
    stack: list[object] = [label.get("gt_parse")]
    while stack:
        node = stack.pop()
        if isinstance(node, dict):
            stack.extend(node.values())
        elif isinstance(node, list):
            stack.extend(node)
        elif isinstance(node, str):
            texts.append(node)
    return texts


def documents(root: Path) -> Iterator[tuple[str, bytes]]:
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if path.suffix == ".zip":
            with zipfile.ZipFile(path) as archive:
                for name in archive.namelist():
                    yield f"{path.relative_to(root)}!{name}", archive.read(name)
        else:
            yield str(path.relative_to(root)), path.read_bytes()


def fingerprint(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()[:16]


def main(arguments: list[str]) -> int:
    import pyarrow.parquet as pq

    from fair_copy_batch.spike.selection import RECEIPTS, first_by_hash

    parser = argparse.ArgumentParser()
    parser.add_argument("--parquet", type=Path, required=True)
    parser.add_argument("--haystack", type=Path, action="append", required=True)
    parser.add_argument("--report", type=Path, required=True)
    options = parser.parse_args(arguments)
    table = pq.read_table(options.parquet, columns=["image", "ground_truth"])
    images = [cell["bytes"] for cell in table.column("image").to_pylist()]
    labels = table.column("ground_truth").to_pylist()
    hashes = [hashlib.sha256(image).hexdigest() for image in images]
    needles = set()
    for index in first_by_hash(hashes, RECEIPTS):
        needles |= receipt_words(label_texts(labels[index]))
    report: dict[str, object] = {
        "receipt_words": len(needles),
        "files": 0,
        "bytes": 0,
        "hits": [],
    }
    hits = []
    for root in options.haystack:
        for name, data in documents(root):
            report["files"] = int(report["files"]) + 1
            report["bytes"] = int(report["bytes"]) + len(data)
            found = needles & set(word.findall(data.decode("latin-1").upper()))
            if found:
                hits.append(
                    {
                        "file": name,
                        "words": sorted(fingerprint(token) for token in found),
                    }
                )
    report["hits"] = hits
    options.report.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({key: value for key, value in report.items() if key != "hits"}))
    for hit in hits:
        count = len(hit["words"])
        print(f"{hit['file']}: {count} receipt words, fingerprints {hit['words']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
