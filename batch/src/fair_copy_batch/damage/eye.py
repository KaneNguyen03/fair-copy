import argparse
import json
import random
import sys
from pathlib import Path

import cv2
import numpy as np

from fair_copy_batch.damage.document import base_from, damage, mark_rect
from fair_copy_batch.damage.geometry import box_through
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.damage.readable import (
    CONTRAST,
    LIKENESS,
    MARKED,
    Seen,
    doubtful,
    features,
    judged,
    marked,
    verdict,
)
from fair_copy_batch.generator.generate import build
from fair_copy_batch.generator.truth import fill

SETS = {
    "pilot": [
        *(("invoice", seed) for seed in (1, 2, 3)),
        *(("receipt", seed) for seed in (1, 2, 3)),
        ("order", 1),
        ("long", 1),
        *(("vn1", seed) for seed in (1, 2, 3)),
        *(("vn2", seed) for seed in (1, 2)),
        ("hi", 6),
    ],
    "measure": [
        *(("invoice", seed) for seed in (21, 22, 23, 24)),
        *(("receipt", seed) for seed in (21, 22, 23, 24)),
        *(("order", seed) for seed in (21, 22)),
        ("long", 6),
        *(("vn1", seed) for seed in (21, 22, 23, 24)),
        *(("vn2", seed) for seed in (21, 22, 23)),
        ("hi", 5),
        ("hi", 2),
    ],
    "check": [
        *(("invoice", seed) for seed in (41, 42, 43, 44)),
        *(("receipt", seed) for seed in (41, 42, 43, 44)),
        *(("order", seed) for seed in (41, 42)),
        ("long", 11),
        *(("vn1", seed) for seed in (41, 42, 43, 44)),
        *(("vn2", seed) for seed in (31, 32, 33)),
        ("hi", 1),
        ("hi", 4),
    ],
    "fresh": [
        *(("invoice", seed) for seed in (61, 62, 63, 64)),
        *(("receipt", seed) for seed in (61, 62, 63, 64)),
        *(("order", seed) for seed in (61, 62)),
        ("long", 21),
        *(("vn1", seed) for seed in (61, 62, 63, 64)),
        *(("vn2", seed) for seed in (41, 42, 43)),
        ("hi", 3),
    ],
}
FRESH = {"blur": 60, "noise": 60, "rest": 40}
PER_DOCUMENT = 6
SCALE = 2
WIDTH = 1400


def crop(image: np.ndarray, rect: tuple[float, float, float, float]) -> np.ndarray:
    height, width = image.shape[:2]
    x0, y0 = max(0, int(rect[0]) - 8), max(0, int(rect[1]) - 8)
    x1, y1 = min(width, int(rect[2]) + 9), min(height, int(rect[3]) + 9)
    found = cv2.resize(
        image[y0:y1, x0:x1],
        ((x1 - x0) * SCALE, (y1 - y0) * SCALE),
        interpolation=cv2.INTER_LINEAR,
    )
    if found.shape[1] > WIDTH - 80:
        ratio = (WIDTH - 80) / found.shape[1]
        found = cv2.resize(found, (WIDTH - 80, max(1, int(found.shape[0] * ratio))))
    return np.asarray(found, dtype=np.uint8)


def sample(name: str, out: Path) -> None:
    rng = random.Random(f"eye-{name}")
    built = [build(seed, paper) for paper, seed in SETS[name]]
    truths = [json.loads(one.truth) for one in fill([one.draft for one in built])]
    items = []
    crops: dict[str, np.ndarray] = {}
    for one, truth in zip(built, truths, strict=True):
        base = base_from(one, truth)
        texts = base.texts
        settings = rng.sample([(k, lv) for k in KINDS for lv in LEVELS], PER_DOCUMENT)
        for kind, level in settings:
            damaged = damage(base, kind, level)
            maps = damaged.maps
            for mark in base.marks:
                if mark.key not in texts:
                    continue
                index = mark.page - 1
                rect = mark_rect(mark, base.scale)
                found = features(
                    base.pages[index],
                    base.blanks[index],
                    damaged.pages[index],
                    maps[index],
                    rect,
                )
                item_id = f"{damaged.id}/{mark.key}"
                items.append(
                    {
                        "id": item_id,
                        "document": base.id,
                        "paper": base.paper,
                        "language": "vi" if truth.get("locale") == "vi-VN" else "en",
                        "kind": kind,
                        "level": level,
                        "key": mark.key,
                        "text": texts[mark.key],
                        "features": found,
                    }
                )
                through = box_through(maps[index], rect)
                if through is not None:
                    crops[item_id] = crop(damaged.pages[index], through)
    (out / "crops").mkdir(parents=True, exist_ok=True)
    (out / "items.json").write_text(json.dumps(items, ensure_ascii=False))
    for item_id, image in crops.items():
        cv2.imwrite(str(out / "crops" / f"{item_id.replace('/', '__')}.png"), image)
    print(f"{len(items)} values, {len(crops)} crops")


def chosen(name: str, out: Path, contrast: int, alike: float, count: int) -> None:
    items = json.loads((out / "items.json").read_text())
    rng = random.Random(f"eye-choice-{name}")
    for item in items:
        item["score"] = verdict(
            item["features"], marked(str(item["text"])), contrast, alike, MARKED
        ).score
    picked: dict[str, dict[str, object]] = {}
    cells: dict[tuple[str, str], list[dict[str, object]]] = {}
    for item in items:
        cells.setdefault((item["kind"], item["level"]), []).append(item)
    for group in cells.values():
        for item in rng.sample(group, min(3, len(group))):
            picked[str(item["id"])] = item
    doubtful = [
        item
        for item in items
        if 0.6 <= item["score"] <= 1.6 and item["id"] not in picked
    ]
    for item in rng.sample(doubtful, min(len(doubtful), count - len(picked))):
        picked[str(item["id"])] = item
    hidden = [
        item for item in items if item["key"] == "hidden" and item["id"] not in picked
    ]
    for item in hidden[:4]:
        picked[str(item["id"])] = item
    order = list(picked.values())
    rng.shuffle(order)
    key = {}
    sheet: list[np.ndarray] = []
    number = 0
    for index, item in enumerate(order, start=1):
        image = cv2.imread(
            str(out / "crops" / (str(item["id"]).replace("/", "__") + ".png"))
        )
        if image is None:
            continue
        key[str(index)] = item["id"]
        tile = np.full((image.shape[0] + 12, WIDTH, 3), 255, dtype=np.uint8)
        tile[6 : 6 + image.shape[0], 70 : 70 + image.shape[1]] = image
        cv2.putText(
            tile, str(index), (4, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 255), 2
        )
        cv2.line(
            tile, (0, tile.shape[0] - 1), (WIDTH, tile.shape[0] - 1), (200, 200, 200), 1
        )
        if sheet and sum(t.shape[0] for t in sheet) + tile.shape[0] > 1500:
            number += 1
            cv2.imwrite(str(out / f"sheet-{number:02d}.png"), np.vstack(sheet))
            sheet = []
        sheet.append(tile)
    if sheet:
        number += 1
        cv2.imwrite(str(out / f"sheet-{number:02d}.png"), np.vstack(sheet))
    (out / "key.json").write_text(json.dumps(key, ensure_ascii=False))
    print(f"{len(key)} crops on {number} sheets")


DRAWN_ROUND = {
    "blur": (0.5, 1.0),
    "noise": (1.0, 1.45),
    "camera": (0.85, 1.0),
    "fold": (1.0, 1.2),
}


def edge_weight(kind: str, score: float) -> float:
    low, high = DRAWN_ROUND.get(kind, (0.95, 1.1))
    nearest = min(abs(score - low), abs(score - high))
    return 1.0 / (0.05 + nearest)


def fresh(out: Path) -> None:
    rng = random.Random("eye-fresh")
    built = [build(seed, paper) for paper, seed in SETS["fresh"]]
    truths = [json.loads(one.truth) for one in fill([one.draft for one in built])]
    pools: dict[str, list[tuple[dict[str, object], np.ndarray]]] = {
        "blur": [],
        "noise": [],
        "rest": [],
    }
    others = [kind for kind in KINDS if kind not in ("blur", "noise")]
    for one, truth in zip(built, truths, strict=True):
        base = base_from(one, truth)
        settings = [
            (kind, level) for kind in ("blur", "noise") for level in ("medium", "heavy")
        ] + [(kind, rng.choice(LEVELS)) for kind in rng.sample(others, 3)]
        for kind, level in settings:
            damaged = damage(base, kind, level)
            for mark in base.marks:
                if mark.key not in base.texts:
                    continue
                index = mark.page - 1
                rect = mark_rect(mark, base.scale)
                seen: Seen = judged(
                    base.pages[index],
                    base.blanks[index],
                    damaged.pages[index],
                    damaged.maps[index],
                    rect,
                    marked(base.texts[mark.key]),
                )
                through = box_through(damaged.maps[index], rect)
                if through is None:
                    continue
                item: dict[str, object] = {
                    "value": f"{damaged.id}/{mark.key}",
                    "text": base.texts[mark.key],
                    "paper": base.paper,
                    "language": "vi" if truth.get("locale") == "vi-VN" else "en",
                    "kind": kind,
                    "level": level,
                    "score": seen.score,
                    "height": seen.height,
                    "rule": "read" if seen.readable else "unreadable",
                    "doubtful": doubtful(kind, seen),
                }
                pool = kind if kind in ("blur", "noise") else "rest"
                pools[pool].append((item, crop(damaged.pages[index], through)))
    picked: list[tuple[dict[str, object], np.ndarray]] = []
    for pool, count in FRESH.items():
        candidates = pools[pool]
        weights = [
            edge_weight(str(item["kind"]), float(str(item["score"])))
            for item, _ in candidates
        ]
        chosen_ids: set[int] = set()
        while len(chosen_ids) < min(count, len(candidates)):
            chosen_ids.add(rng.choices(range(len(candidates)), weights)[0])
        picked += [candidates[n] for n in sorted(chosen_ids)]
    rng.shuffle(picked)
    (out / "crops").mkdir(parents=True, exist_ok=True)
    key = []
    for number, (item, image) in enumerate(picked, start=1):
        cv2.imwrite(str(out / "crops" / f"{number:03d}.png"), image)
        key.append({"crop": number, **item})
    (out / "key.json").write_text(json.dumps(key, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(key)} crops written")


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.damage.eye")
    parser.add_argument("step", choices=("sample", "choose", "fresh"))
    parser.add_argument("set", choices=tuple(SETS), nargs="?", default="fresh")
    parser.add_argument("--out", type=Path, default=Path("data/damaged/eye"))
    parser.add_argument("--contrast", type=int, default=CONTRAST)
    parser.add_argument("--alike", type=float, default=LIKENESS)
    parser.add_argument("--count", type=int, default=90)
    options = parser.parse_args(arguments)
    out = options.out / options.set
    if options.step == "fresh":
        fresh(options.out)
    elif options.step == "sample":
        sample(options.set, out)
    else:
        chosen(options.set, out, options.contrast, options.alike, options.count)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
