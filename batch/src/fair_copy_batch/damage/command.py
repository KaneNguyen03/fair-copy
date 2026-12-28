import argparse
import json
import shutil
import sys
from pathlib import Path

import cv2
import numpy as np

from fair_copy_batch.damage.document import (
    Base,
    Damaged,
    Refused,
    base_of,
    damage,
    decoded,
    filled_truths,
    written,
)
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.generator.generate import document_id

ROOM = 3 * 1024**3
THUMB = 300


def images_of(folder: Path, base_id: str, pages: int) -> list[np.ndarray]:
    names = (
        [f"{base_id}.png"]
        if pages == 1
        else [f"{base_id}-p{n}.png" for n in range(1, pages + 1)]
    )
    return [decoded((folder / name).read_bytes()) for name in names]


def loaded(folder: Path, base_id: str) -> Base:
    truth = json.loads((folder / f"{base_id}.json").read_text(encoding="utf-8"))
    return base_of(truth, images_of(folder, base_id, int(truth["pageCount"])))


def thumbnail(image: np.ndarray, label: str) -> np.ndarray:
    height, width = image.shape[:2]
    scale = THUMB / height
    small = cv2.resize(
        image, (max(1, int(width * scale)), THUMB), interpolation=cv2.INTER_AREA
    )
    framed = np.full((THUMB + 26, max(small.shape[1], 160), 3), 255, dtype=np.uint8)
    framed[26:, : small.shape[1]] = small
    cv2.putText(
        framed, label, (2, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1, cv2.LINE_AA
    )
    return framed


def row_of(tiles: list[np.ndarray]) -> np.ndarray:
    height = max(tile.shape[0] for tile in tiles)
    padded = [
        np.pad(tile, ((0, height - tile.shape[0]), (0, 8), (0, 0)), constant_values=255)
        for tile in tiles
    ]
    return np.hstack(padded)


def column_of(rows: list[np.ndarray]) -> np.ndarray:
    width = max(row.shape[1] for row in rows)
    return np.vstack(
        [
            np.pad(
                row, ((0, 8), (0, width - row.shape[1]), (0, 0)), constant_values=255
            )
            for row in rows
        ]
    )


def sheet(base: Base, out: Path) -> list[Damaged]:
    made = []
    rows = [
        row_of(
            [
                thumbnail(page, f"clean p{n}")
                for n, page in enumerate(base.pages, start=1)
            ]
        )
    ]
    for kind in KINDS:
        tiles = []
        for level in LEVELS:
            one = damage(base, kind, level)
            made.append(one)
            tiles.append(thumbnail(one.pages[0], f"{kind} {level}"))
            if level == "heavy":
                crop_of(one, base, out)
        rows.append(row_of(tiles))
    ok, png = cv2.imencode(".png", column_of(rows))
    assert ok
    (out / f"{base.id}-sheet.png").write_bytes(png.tobytes())
    return made


def crop_of(one: Damaged, base: Base, out: Path) -> None:
    fields = one.truth["fields"]
    assert isinstance(fields, dict)
    at = fields["total"].get("at") or [{"page": 1, "box": [0.3, 0.4, 0.7, 0.6]}]
    page = int(at[0]["page"])
    image = one.pages[page - 1]
    height, width = image.shape[:2]
    x0, y0, x1, y1 = at[0]["box"]
    cx, cy = int((x0 + x1) / 2 * width), int((y0 + y1) / 2 * height)
    left, top = max(0, min(width - 720, cx - 520)), max(0, min(height - 420, cy - 210))
    ok, png = cv2.imencode(".png", image[top : top + 420, left : left + 720])
    assert ok
    (out / f"{one.id}-crop.png").write_bytes(png.tobytes())


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="fair_copy_batch.damage")
    parser.add_argument("--seed", type=int, required=True)
    parser.add_argument("--count", type=int, default=1)
    parser.add_argument("--paper", default="invoice")
    parser.add_argument("--kind", choices=(*KINDS, "all"), default="all")
    parser.add_argument("--level", choices=(*LEVELS, "all"), default="all")
    parser.add_argument("--sheet", action="store_true")
    parser.add_argument(
        "--in", dest="source", type=Path, default=Path("data/generated")
    )
    parser.add_argument("--out", type=Path, default=Path("data/damaged"))
    options = parser.parse_args(arguments)
    if shutil.disk_usage(Path.cwd()).free < ROOM:
        print("refused: less than 3 GB of free disk", file=sys.stderr)
        return 1
    kinds = KINDS if options.kind == "all" else (options.kind,)
    levels = LEVELS if options.level == "all" else (options.level,)
    made: list[Damaged] = []
    for seed in range(options.seed, options.seed + options.count):
        try:
            base = loaded(options.source, document_id(seed, options.paper))
        except (Refused, FileNotFoundError) as reason:
            print(
                f"refused, {document_id(seed, options.paper)}: {reason}",
                file=sys.stderr,
            )
            return 1
        if options.sheet:
            out = options.out / "sheet"
            out.mkdir(parents=True, exist_ok=True)
            made += sheet(base, out)
            continue
        made += [damage(base, kind, level) for kind in kinds for level in levels]
    for one, truth in zip(made, filled_truths(made), strict=True):
        written(one, truth, options.out)
    print(f"wrote {len(made)} damaged documents to {options.out}")
    return 0
