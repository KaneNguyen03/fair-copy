import json
import sys
from pathlib import Path

from fair_copy_batch.mapper.command import rules_hash
from fair_copy_batch.reader.stored import (
    ROOT,
    SETTINGS,
    Page,
    model_hashes,
    page_key,
    sha256,
)

RECORD = ROOT / "evals" / "extractor-a.frozen.json"
RECOGNITION = "latin"
LOSSES = Path(__file__).with_name("losses.py")


class NotFrozenError(Exception):
    pass


def as_it_stands() -> dict[str, object]:
    return {
        "rules": rules_hash(),
        "losses": sha256(LOSSES.read_bytes()),
        "recognition": RECOGNITION,
        "models": model_hashes(RECOGNITION),
        "settings": SETTINGS,
    }


def moved() -> list[str]:
    kept = json.loads(RECORD.read_text())
    return [
        f"the {name} are not the frozen ones"
        for name, value in as_it_stands().items()
        if kept.get(name) != value
    ]


def read_otherwise(pages: list[Page]) -> list[str]:
    kept = json.loads(RECORD.read_text())
    return [
        f"picture {page.picture[:12]} was not read by the frozen models and settings"
        for page in pages
        if page.key != page_key(page.picture, kept["recognition"], kept["settings"])
        or page.recognition != kept["recognition"]
    ]


def refuse_what_moved(split: str) -> None:
    found = moved() if split != "dev" else []
    if found:
        raise NotFrozenError("; ".join(found))


if __name__ == "__main__":
    RECORD.write_text(json.dumps(as_it_stands(), indent=2) + "\n")
    print(f"frozen: rules {rules_hash()}")
    sys.exit(0)
