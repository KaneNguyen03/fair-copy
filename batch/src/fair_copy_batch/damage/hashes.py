import json
import platform
import sys

import cv2
import numpy as np

from fair_copy_batch.damage.document import Base, base_from, damage
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.generator.generate import build
from fair_copy_batch.generator.truth import ROOT, fill

TABLE = ROOT / "docs" / "damage" / "hashes.json"
SET = (
    *(("receipt", 10, kind, level) for kind in KINDS for level in LEVELS),
    *(("invoice", 15, kind, "medium") for kind in KINDS),
    *(("vn1", 9, kind, "heavy") for kind in KINDS),
)


def bases() -> dict[tuple[str, int], Base]:
    wanted = sorted({(paper, seed) for paper, seed, _, _ in SET})
    built = [build(seed, paper) for paper, seed in wanted]
    truths = [json.loads(one.truth) for one in fill([one.draft for one in built])]
    return {
        key: base_from(one, truth)
        for key, one, truth in zip(wanted, built, truths, strict=True)
    }


def table() -> dict[str, list[str]]:
    found = bases()
    made: dict[str, list[str]] = {}
    for paper, seed, kind, level in SET:
        one = damage(found[paper, seed], kind, level)
        pages = one.record["pages"]
        assert isinstance(pages, list)
        made[one.id] = [str(page["sha256"]) for page in pages]
    return made


def main(arguments: list[str]) -> int:
    print(
        platform.machine(), platform.python_version(), np.__version__, cv2.__version__
    )
    print(cv2.getCPUFeaturesLine())
    made = table()
    if arguments == ["--write"]:
        TABLE.parent.mkdir(parents=True, exist_ok=True)
        TABLE.write_text(json.dumps(made, indent=2, sort_keys=True) + "\n")
        print(f"wrote {len(made)} hashes")
        return 0
    kept = json.loads(TABLE.read_text())
    differ = sorted(key for key in kept if kept[key] != made.get(key))
    for key in differ:
        print(f"differs: {key}")
    print(f"{len(kept) - len(differ)} of {len(kept)} images give the committed hashes")
    return 1 if differ else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
