import json
import sys
from pathlib import Path

from fair_copy_batch.mapper.command import rules_hash
from fair_copy_batch.reader.stored import ROOT, sha256
from fair_copy_batch.vision.form import SETTINGS, form_hash, model_hashes

RECORD = ROOT / "evals" / "extractor-b.frozen.json"
HERE = Path(__file__).parent


class NotFrozenError(Exception):
    pass


def as_it_stands() -> dict[str, object]:
    return {
        "prompt and form": form_hash(),
        "models": model_hashes(),
        "settings": SETTINGS,
        "reading of an answer": sha256((HERE / "read.py").read_bytes()),
        "rule for what is on the paper": sha256((HERE / "printed.py").read_bytes()),
        "mapper rules": rules_hash(),
    }


def moved() -> list[str]:
    kept = json.loads(RECORD.read_text()) if RECORD.is_file() else {}
    return [
        f"not the frozen one: the {name}"
        for name, value in as_it_stands().items()
        if kept.get(name) != value
    ]


def refuse_what_moved(split: str) -> None:
    found = moved() if split != "dev" else []
    if found:
        raise NotFrozenError("; ".join(found))


if __name__ == "__main__":
    RECORD.write_text(json.dumps(as_it_stands(), indent=2) + "\n")
    print(f"frozen: form {form_hash()}")
    sys.exit(0)
