import argparse
import hashlib
import json
from collections.abc import Callable
from pathlib import Path

from fair_copy_batch.golden import sealed, sets
from fair_copy_batch.mapper.breaks import broken
from fair_copy_batch.mapper.oracle import (
    FETCHED,
    cord_rows,
    cord_words,
    draft_of,
    fatura_words,
    generated_words,
)
from fair_copy_batch.mapper.rules import (
    RULES_VERSION,
    Mapped,
    mapped_words,
    nearest_number,
)
from fair_copy_batch.mapper.words import Word

HERE = Path(__file__).parent
OUT = sets.ROOT / "batch" / "runs" / "mapper"
MAPPERS: dict[str, Callable[[list[Word]], Mapped]] = {
    "rules": mapped_words,
    "nearest": nearest_number,
}
RULE_FILES = ("labels.py", "rules.py", "words.py")


def rules_hash() -> str:
    digest = hashlib.sha256()
    for name in RULE_FILES:
        digest.update((HERE / name).read_bytes())
    return digest.hexdigest()


def items_of(split: str, sources: tuple[str, ...]) -> list[dict[str, object]]:
    every: list[dict[str, object]] = json.loads(
        (sets.ROOT / "docs" / "golden" / "sets.json").read_text()
    )
    kept = {str(item["id"]) for item in sealed.unsealed(every)}
    return [
        item
        for item in every
        if item["split"] == split
        and item["source"] in sources
        and str(item["id"]) in kept
    ]


def words_of(
    item: dict[str, object], rows: dict[str, dict[str, object]]
) -> tuple[list[Word], list[dict[str, object]]]:
    if item["source"] == "generated":
        (words, pages), _ = generated_words(item)
        return words, pages
    label = item["label"]
    assert isinstance(label, dict)
    pages = [{"sha256": label["sha256"], "bytes": label["bytes"]}]
    if item["source"] == "cord":
        return cord_words(rows[str(item["id"])]), pages
    _, template, instance = str(item["id"]).split("-")
    name = f"Template{int(template)}_Instance{int(instance)}.json"
    return fatura_words(FETCHED / "fatura" / name), pages


def read(
    split: str, sources: tuple[str, ...], mode: str, rate: float, seed: str
) -> dict[str, object]:
    items = items_of(split, sources)
    rows = cord_rows() if "cord" in sources else {}
    documents = []
    for item in items:
        words, pages = words_of(item, rows)
        if rate > 0:
            words = broken(words, rate, f"{seed}/{item['id']}")
        mapped = MAPPERS[mode](words)
        count = max((word.page for word in words), default=1)
        documents.append(
            {
                "id": item["id"],
                "source": item["source"],
                "pages": pages,
                "draft": draft_of(str(item["id"]), str(item["source"]), mapped, count),
                "reasons": mapped.reasons,
            }
        )
    return {
        "mode": mode,
        "rules": rules_hash(),
        "rulesVersion": RULES_VERSION,
        "breakRate": rate,
        "documents": documents,
    }


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.mapper")
    parser.add_argument(
        "--split", choices=("dev", "calibration", "test"), required=True
    )
    parser.add_argument("--sources", default="generated,cord,fatura")
    parser.add_argument("--mode", choices=tuple(MAPPERS), default="rules")
    parser.add_argument("--break-rate", type=float, default=0.0)
    parser.add_argument("--break-seed", default="fair-copy/entry-12")
    parser.add_argument("--out", type=Path)
    options = parser.parse_args(arguments)
    sources = tuple(str(options.sources).split(","))
    found = read(
        options.split, sources, options.mode, options.break_rate, options.break_seed
    )
    target = options.out or OUT / f"{options.mode}-{options.split}.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(found, ensure_ascii=False), encoding="utf-8")
    documents = found["documents"]
    assert isinstance(documents, list)
    print(f"mapped {len(documents)} documents of {options.split} into {target.name}")
    return 0
