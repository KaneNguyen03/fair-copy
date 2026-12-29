import json
import random
from datetime import UTC, datetime

from fair_copy_batch.golden import sets
from fair_copy_batch.golden.sets import OUT, ROOT, SEED, item_hash, sha256

SEALED = OUT / "sealed.json"
LOOKS = ROOT / "docs" / "evals" / "test-looks.md"
COUNTS = {"cord": 8, "fatura": 5, "generated": 17}


def sealed_list(items: list[dict[str, object]]) -> dict[str, object]:
    rng = random.Random(f"{SEED}/sealed")
    chosen: list[dict[str, object]] = []
    for source, count in COUNTS.items():
        pool = sorted(
            (
                item
                for item in items
                if item["split"] == "test" and item["source"] == source
            ),
            key=lambda item: str(item["id"]),
        )
        chosen += rng.sample(pool, count)
    hashes = sorted(item_hash(item) for item in chosen)
    return {
        "seed": f"{SEED}/sealed",
        "count": len(hashes),
        "bySource": COUNTS,
        "hashes": hashes,
        "sha256": sha256("\n".join(hashes).encode()),
    }


def written(items: list[dict[str, object]]) -> None:
    sets.written_json(SEALED, sealed_list(items))


def hashes() -> set[str]:
    return set(json.loads(SEALED.read_text())["hashes"])


def unsealed(items: list[dict[str, object]]) -> list[dict[str, object]]:
    closed = hashes()
    return [item for item in items if item_hash(item) not in closed]


def opened(reason: str) -> int:
    if not reason.strip():
        print("say why the sealed thirty are opened: --reason <text>")
        return 1
    items = json.loads((OUT / "sets.json").read_text())
    closed = hashes()
    members = sorted(str(item["id"]) for item in items if item_hash(item) in closed)
    if len(members) != len(closed):
        print(
            f"{len(members)} of the {len(closed)} sealed documents stand in sets.json"
        )
        return 1
    day = datetime.now(UTC).date().isoformat()
    seal = json.loads(SEALED.read_text())["sha256"]
    line = f"| {day} | the sealed thirty, opened | {reason.strip()} | `{seal[:16]}` |\n"
    with LOOKS.open("a", encoding="utf-8") as looks:
        looks.write(line)
    print("\n".join(members))
    return 0
