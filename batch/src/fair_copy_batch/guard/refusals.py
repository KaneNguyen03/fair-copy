import json
import sys
from collections import Counter
from pathlib import Path

NOTHING = "nothing was refused"


def lines_of(private: Path) -> list[str]:
    papers = json.loads((private / "index.json").read_text())
    path = private / "refused.json"
    pages = json.loads(path.read_text()).values() if path.is_file() else []
    counts = Counter(
        ", ".join([one["refused"], *([one["ending"]] if "ending" in one else [])])
        for one in (*papers, *pages)
        if "refused" in one
    )
    return [f"{count} {said}" for said, count in sorted(counts.items())] or [NOTHING]


if __name__ == "__main__":
    print("\n".join(lines_of(Path(sys.argv[1]))))
