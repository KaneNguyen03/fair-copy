import json
import math
from dataclasses import dataclass
from datetime import date, timedelta
from itertools import pairwise
from pathlib import Path

import cv2
import numpy as np
import typst
from numpy.typing import NDArray

from fair_copy_batch.damage.geometry import (
    Image,
    Map,
    Part,
    Rect,
    identity,
    kept,
    laid,
    mapped,
    matrix,
    product,
    rect_through,
    shift,
    turn,
    warped,
)
from fair_copy_batch.generator.render import FONTS

KINDS = (
    "blur",
    "tilt",
    "camera",
    "fold",
    "stain",
    "stamp",
    "fade",
    "shadow",
    "noise",
)
LEVELS = ("light", "medium", "heavy")
STAMP = Path(__file__).parent / "stamp.typ"
STAMP_WORDS = {"en": ("RECEIVED", "PAID"), "vi": ("ĐÃ NHẬN", "ĐÃ THANH TOÁN")}
STAMP_INKS = ((40, 30, 185), (150, 60, 40), (120, 40, 110))
TABLES = ((92, 120, 150), (70, 88, 104), (150, 160, 168))
BED = 228
Ranges = dict[str, tuple[int, int]]
SETTINGS: dict[str, dict[str, Ranges]] = {
    "blur": {
        "light": {"sigma": (70, 90)},
        "medium": {"sigma": (110, 130)},
        "heavy": {"sigma": (155, 175)},
    },
    "tilt": {
        "light": {"angle": (100, 200)},
        "medium": {"angle": (350, 500)},
        "heavy": {"angle": (800, 1000)},
    },
    "camera": {
        "light": {"pitch": (80, 120), "roll": (0, 150), "fill": (88, 92)},
        "medium": {"pitch": (200, 240), "roll": (100, 250), "fill": (84, 88)},
        "heavy": {"pitch": (330, 370), "roll": (200, 400), "fill": (80, 84)},
    },
    "fold": {
        "light": {"slope": (10, 25), "crease": (8, 14), "wear": (10, 20)},
        "medium": {"slope": (20, 45), "crease": (14, 22), "wear": (20, 35)},
        "heavy": {"slope": (40, 80), "crease": (22, 32), "wear": (35, 55)},
    },
    "stain": {
        "light": {"rings": (1, 1), "radius": (70, 95), "darkness": (25, 40)},
        "medium": {"rings": (2, 2), "radius": (80, 105), "darkness": (40, 55)},
        "heavy": {"rings": (0, 0), "radius": (150, 210), "darkness": (50, 65)},
    },
    "stamp": {
        "light": {"angle": (-1200, 1200), "ink": (70, 85)},
        "medium": {"angle": (-1200, 1200), "ink": (80, 92)},
        "heavy": {"angle": (-1200, 1200), "ink": (88, 100)},
    },
    "fade": {
        "light": {"kept": (70, 78), "streak": (0, 8)},
        "medium": {"kept": (45, 55), "streak": (8, 16)},
        "heavy": {"kept": (25, 33), "streak": (14, 24)},
    },
    "shadow": {
        "light": {"depth": (14, 20), "penumbra": (180, 260), "share": (30, 50)},
        "medium": {"depth": (32, 42), "penumbra": (70, 110), "share": (35, 55)},
        "heavy": {"depth": (52, 62), "penumbra": (15, 30), "share": (35, 55)},
    },
    "noise": {
        "light": {"grain": (4, 6), "specks": (200, 400), "size": (1, 2)},
        "medium": {"grain": (18, 24), "specks": (4500, 6500), "size": (2, 2)},
        "heavy": {"grain": (28, 32), "specks": (12000, 15000), "size": (3, 3)},
    },
}
Parameters = dict[str, object]


@dataclass(frozen=True)
class Facts:
    width: int
    height: int
    language: str
    issued: date | None
    content: Rect
    targets: dict[str, Rect]


def pick(rng: np.random.Generator, low: int, high: int) -> int:
    return int(rng.integers(low, high + 1))


def sub_seed(rng: np.random.Generator) -> int:
    return int(rng.integers(0, 2**31))


def side(rng: np.random.Generator) -> int:
    return 1 if pick(rng, 0, 1) else -1


def draw(kind: str, level: str, seed: int, pages: list[Facts]) -> list[Parameters]:
    rng = np.random.Generator(np.random.PCG64(seed))
    ranges = SETTINGS[kind][level]
    drawn = {name: pick(rng, low, high) for name, (low, high) in ranges.items()}
    if kind == "tilt":
        angle = drawn["angle"] * side(rng)
        return [{"angle": angle + pick(rng, -30, 30)} for _ in pages]
    if kind == "fold":
        return fold_pages(rng, drawn, level, pages)
    if kind == "stain":
        page = pick(rng, 1, len(pages))
        return [
            stain(rng, drawn, ranges, facts) if number == page else {}
            for number, facts in enumerate(pages, start=1)
        ]
    if kind == "stamp":
        return stamp_pages(rng, drawn, level, pages)
    found: list[Parameters] = []
    for _ in pages:
        own: dict[str, int] = {
            name: pick(rng, low, high) for name, (low, high) in ranges.items()
        }
        if kind == "camera":
            own |= {
                "roll": own["roll"] * side(rng),
                "yaw": pick(rng, -60, 60),
                "table": pick(rng, 0, len(TABLES) - 1),
                "seed": sub_seed(rng),
            }
        if kind == "shadow":
            own |= {"direction": pick(rng, 0, 35999), "seed": sub_seed(rng)}
        if kind in ("fade", "noise"):
            own["seed"] = sub_seed(rng)
        found.append(dict(own))
    return found


ROLL = 800
DISTANCE = 3000.0
LIGHT = (-0.36, -0.6, 0.71)


def fold_pages(
    rng: np.random.Generator, drawn: dict[str, int], level: str, pages: list[Facts]
) -> list[Parameters]:
    first = pages[0]
    if first.width < ROLL:
        lines = (
            [["h", first.height * pick(rng, 40, 60) // 100]]
            if level == "light"
            else [
                ["h", first.height * pick(rng, 30, 36) // 100],
                ["h", first.height * pick(rng, 64, 70) // 100],
            ]
        )
    elif level == "light":
        lines = [["h", first.height * pick(rng, 31, 36) // 100]]
    elif level == "medium":
        lines = [
            ["h", first.height * pick(rng, 31, 36) // 100],
            ["v", first.width * pick(rng, 46, 54) // 100],
        ]
    else:
        lines = [
            ["h", first.height * pick(rng, 47, 53) // 100],
            ["v", first.width * pick(rng, 47, 53) // 100],
        ]
    ranges = SETTINGS["fold"][level]
    across = sum(axis == "v" for axis, _ in lines) + 1
    down = sum(axis == "h" for axis, _ in lines) + 1
    found: list[Parameters] = []
    for _ in pages:
        found.append(
            {
                "lines": lines,
                "across": slopes(rng, ranges["slope"], across),
                "down": slopes(rng, ranges["slope"], down),
                "crease": pick(rng, *ranges["crease"]),
                "wear": pick(rng, *ranges["wear"]),
            }
        )
    return found


def slopes(rng: np.random.Generator, size: tuple[int, int], count: int) -> list[int]:
    sign = side(rng)
    found = []
    for _ in range(count):
        found.append(sign * pick(rng, *size) if count > 1 else 0)
        sign = -sign
    return found


def stain(
    rng: np.random.Generator, drawn: dict[str, int], ranges: Ranges, facts: Facts
) -> Parameters:
    x0, y0, x1, y1 = facts.content
    cx, cy = pick(rng, int(x0), int(x1)), pick(rng, int(y0), int(y1))
    rings = [
        {
            "x": cx + (pick(rng, -60, 60) if index else 0),
            "y": cy + (pick(rng, -60, 60) if index else 0),
            "radius": pick(rng, *ranges["radius"]),
            "width": pick(rng, 5, 9),
        }
        for index in range(drawn["rings"])
    ]
    spill = (
        {"x": cx, "y": cy, "radius": drawn["radius"]} if drawn["rings"] == 0 else None
    )
    return {
        "rings": rings,
        "spill": spill,
        "darkness": drawn["darkness"],
        "seed": sub_seed(rng),
    }


def stamp_pages(
    rng: np.random.Generator, drawn: dict[str, int], level: str, pages: list[Facts]
) -> list[Parameters]:
    target = {"light": "margin", "medium": "address", "heavy": "total"}[level]
    page = next(
        (
            number
            for number, facts in enumerate(pages, start=1)
            if target == "margin" or target in facts.targets
        ),
        1,
    )
    facts = pages[page - 1]
    if target in facts.targets:
        x0, y0, x1, y1 = facts.targets[target]
        x, y = (x0 + x1) / 2, (y0 + y1) / 2
    else:
        x, y = facts.width / 2, facts.content[1] / 2
    words = STAMP_WORDS[facts.language]
    issued = facts.issued or date(2026, 6, 1)
    stamped = issued + timedelta(days=pick(rng, 2, 30))
    found: list[Parameters] = [{} for _ in pages]
    found[page - 1] = {
        "word": words[pick(rng, 0, 1)],
        "date": stamped.strftime("%d/%m/%Y"),
        "ink": drawn["ink"],
        "colour": list(STAMP_INKS[pick(rng, 0, len(STAMP_INKS) - 1)]),
        "angle": drawn["angle"],
        "x": int(x) + pick(rng, -12, 12),
        "y": int(y) + pick(rng, -8, 8),
        "seed": sub_seed(rng),
    }
    return found


def field(seed: int, height: int, width: int, cell: int) -> NDArray[np.int32]:
    rng = np.random.Generator(np.random.PCG64(seed))
    rows, columns = height // cell + 2, width // cell + 2
    coarse = rng.integers(0, 256, size=(rows, columns), dtype=np.uint8)
    fine = cv2.resize(
        coarse, (columns * cell, rows * cell), interpolation=cv2.INTER_LINEAR_EXACT
    )[:height, :width]
    smooth = cv2.GaussianBlur(
        np.ascontiguousarray(fine),
        (0, 0),
        cell / 3,
        borderType=cv2.BORDER_REPLICATE,
        hint=cv2.ALGO_HINT_ACCURATE,
    )
    low, high = int(smooth.min()), int(smooth.max())
    return (smooth.astype(np.int32) - low) * 255 // max(1, high - low)


def grid(width: int, height: int) -> tuple[NDArray[np.float64], NDArray[np.float64]]:
    us, vs = np.meshgrid(
        np.arange(width, dtype=np.float64) + 0.5,
        np.arange(height, dtype=np.float64) + 0.5,
    )
    return us, vs


def darkened(
    page: Image, keep: NDArray[np.int32], tint: tuple[int, int, int] = (256, 256, 256)
) -> Image:
    out = page.astype(np.int32)
    for channel, share in enumerate(tint):
        factor = 256 - ((256 - keep) * share >> 8)
        out[..., channel] = (out[..., channel] * factor + 128) >> 8
    return np.clip(out, 0, 255).astype(np.uint8)


def blurred(page: Image, p: Parameters) -> Image:
    sigma = int(str(p["sigma"])) / 100
    found = cv2.GaussianBlur(
        page,
        (0, 0),
        sigma,
        borderType=cv2.BORDER_REPLICATE,
        hint=cv2.ALGO_HINT_ACCURATE,
    )
    return np.asarray(found, dtype=np.uint8)


def number(p: Parameters, name: str) -> int:
    value = p[name]
    assert isinstance(value, int)
    return value


def faded(page: Image, p: Parameters) -> Image:
    _height, width = page.shape[:2]
    streaks = field(number(p, "seed"), 8, width, 24)[4]
    keep = number(p, "kept") * 256 // 100
    columns = keep - (keep * number(p, "streak") * streaks // (100 * 255))
    ink = 255 - page.astype(np.int32)
    out = 255 - ((ink * columns[None, :, None] + 128) >> 8)
    return np.asarray(np.clip(out, 0, 255), dtype=np.uint8)


def noisy(page: Image, p: Parameters) -> Image:
    height, width = page.shape[:2]
    rng = np.random.Generator(np.random.PCG64(number(p, "seed")))
    grain = number(p, "grain")
    total = np.zeros((height, width), dtype=np.int32)
    for _ in range(3):
        total += rng.integers(-grain, grain + 1, size=(height, width), dtype=np.int32)
    out = np.asarray(
        np.clip(page.astype(np.int32) + (total // 2)[..., None], 0, 255),
        dtype=np.uint8,
    )
    count = number(p, "specks") * height * width // 2_000_000
    xs = rng.integers(0, width, size=count)
    ys = rng.integers(0, height, size=count)
    sizes = rng.integers(1, number(p, "size") + 1, size=count)
    shades = rng.integers(0, 4, size=count)
    for x, y, size, shade in zip(xs, ys, sizes, shades, strict=True):
        value = 255 if shade == 0 else int(40 * shade)
        cv2.circle(
            out, (int(x), int(y)), int(size) - 1, (value, value, value), -1, cv2.LINE_8
        )
    return out


def smooth_step(t: NDArray[np.float64]) -> NDArray[np.float64]:
    clipped = np.clip(t, 0.0, 1.0)
    return clipped * clipped * (3.0 - 2.0 * clipped)


def shadowed(page: Image, p: Parameters) -> Image:
    height, width = page.shape[:2]
    angle = math.radians(number(p, "direction") / 100)
    nx, ny = kept(math.cos(angle)), kept(math.sin(angle))
    us, vs = grid(width, height)
    along = (us - width / 2) * nx + (vs - height / 2) * ny
    reach = abs(width / 2 * nx) + abs(height / 2 * ny)
    edge = reach - 2 * reach * number(p, "share") / 100
    penumbra = number(p, "penumbra")
    cover = smooth_step((along - edge + penumbra / 2) / penumbra)
    depth = number(p, "depth") / 100
    keep = np.rint(256 * (1.0 - depth * cover)).astype(np.int32)
    return darkened(page, keep, (256, 250, 240))


def stained(page: Image, p: Parameters) -> Image:
    if not p:
        return page
    height, width = page.shape[:2]
    us, vs = grid(width, height)
    wobble = field(number(p, "seed"), height, width, 48).astype(np.float64)
    strength = np.zeros((height, width), dtype=np.float64)
    rings = p["rings"]
    assert isinstance(rings, list)
    for ring in rings:
        radius = ring["radius"] + (wobble - 128) * ring["radius"] / 1600
        distance = np.sqrt((us - ring["x"]) ** 2 + (vs - ring["y"]) ** 2)
        t = (distance - radius) / ring["width"]
        rim = np.clip(1.0 - t * t, 0.0, 1.0) * (wobble / 255 * 0.6 + 0.4)
        inside = (distance < radius) * 0.18
        strength = np.maximum(strength, np.maximum(rim, inside))
    spill = p["spill"]
    if isinstance(spill, dict):
        grain = field(number(p, "seed") + 1, height, width, 12).astype(np.float64)
        distance = np.sqrt((us - spill["x"]) ** 2 + (vs - spill["y"]) ** 2)
        reach = spill["radius"] * (0.55 + wobble / 255 * 0.7)
        within = smooth_step((reach - distance) / 3.0)
        share = np.clip(distance / reach, 0.0, 1.0)
        body = within * (0.22 + 0.16 * share * share) * (0.8 + 0.4 * grain / 255)
        t = (distance - reach) / 2.5
        rim = np.clip(1.0 - t * t, 0.0, 1.0) * (0.5 + 0.5 * grain / 255)
        soak = smooth_step(1.0 - (distance - reach) / 22.0) * (1.0 - within) * 0.16
        strength = np.maximum(strength, np.maximum(np.maximum(body, rim), soak))
    darkness = number(p, "darkness") / 100
    keep = np.rint(256 * (1.0 - darkness * strength)).astype(np.int32)
    return darkened(page, keep, (256, 200, 130))


def stamp_ink(p: Parameters) -> Image:
    compiler = typst.Compiler(
        str(STAMP),
        font_paths=[str(FONTS)],
        ignore_system_fonts=True,
        sys_inputs={
            "stamp": json.dumps(
                {"word": p["word"], "date": p["date"]}, ensure_ascii=False
            )
        },
    )
    png = compiler.compile(format="png", ppi=150.0)
    assert isinstance(png, bytes)
    found = cv2.imdecode(np.frombuffer(png, dtype=np.uint8), cv2.IMREAD_UNCHANGED)
    assert found is not None
    return np.asarray(found[..., 3], dtype=np.uint8)


def stamped(page: Image, p: Parameters) -> Image:
    if not p:
        return page
    alpha = stamp_ink(p)
    h, w = alpha.shape
    side_length = math.ceil(math.hypot(w, h)) + 4
    around = product(
        shift(side_length / 2, side_length / 2),
        product(turn(number(p, "angle")), shift(-w / 2, -h / 2)),
    )
    turned_map = Map(
        side_length, side_length, (Part((0.0, 0.0, float(w), float(h)), around),)
    )
    rotated, _ = warped(np.dstack([alpha, alpha, alpha]), turned_map)
    texture = field(number(p, "seed"), side_length, side_length, 6)
    floor = number(p, "ink") * 255 // 100
    strength = (
        rotated[..., 0].astype(np.int32)
        * (floor + (255 - floor) * texture // 255)
        // 255
    )
    height, width = page.shape[:2]
    left = number(p, "x") - side_length // 2
    top = number(p, "y") - side_length // 2
    x0, y0 = max(0, left), max(0, top)
    x1, y1 = min(width, left + side_length), min(height, top + side_length)
    if x1 <= x0 or y1 <= y0:
        return page
    out = page.copy()
    region = out[y0:y1, x0:x1].astype(np.int32)
    a = strength[y0 - top : y1 - top, x0 - left : x1 - left][..., None]
    colour = np.array(p["colour"], dtype=np.int32)[None, None, :]
    region = region * (65025 - a * (255 - colour)) // 65025
    out[y0:y1, x0:x1] = region.astype(np.uint8)
    return out


def tilt_map(page: Image, p: Parameters) -> Map:
    height, width = page.shape[:2]
    rotation = product(turn(number(p, "angle")), shift(-width / 2, -height / 2))
    x0, y0, x1, y1 = rect_through(rotation, (0.0, 0.0, float(width), float(height)))
    margin = 12
    size_w = math.ceil(x1 - x0) + 2 * margin
    size_h = math.ceil(y1 - y0) + 2 * margin
    whole = product(shift(size_w / 2, size_h / 2), rotation)
    return Map(size_w, size_h, (Part((0.0, 0.0, float(width), float(height)), whole),))


def camera_map(page: Image, p: Parameters) -> Map:
    height, width = page.shape[:2]
    pitch = math.radians(-number(p, "pitch") / 10)
    yaw = math.radians(number(p, "yaw") / 10)
    cp, sp = math.cos(pitch), math.sin(pitch)
    cy_, sy_ = math.cos(yaw), math.sin(yaw)
    focal = 1.2 * max(width, height)
    distance = 1.6 * max(width, height)
    r1 = (cy_, 0.0, -sy_)
    r2 = (sy_ * sp, cp, cy_ * sp)
    project = matrix(
        [
            [focal * r1[0], focal * r2[0], 0.0],
            [focal * r1[1], focal * r2[1], 0.0],
            [r1[2], r2[2], distance],
        ]
    )
    centred = product(
        turn(number(p, "roll")), product(project, shift(-width / 2, -height / 2))
    )
    x0, y0, x1, y1 = rect_through(centred, (0.0, 0.0, float(width), float(height)))
    scale = number(p, "fill") / 100 * min(width / (x1 - x0), height / (y1 - y0))
    fitted = product(
        shift(width / 2, height / 2),
        product(
            ((kept(scale), 0.0, 0.0), (0.0, kept(scale), 0.0), (0.0, 0.0, 1.0)),
            product(shift(-(x0 + x1) / 2, -(y0 + y1) / 2), centred),
        ),
    )
    return Map(width, height, (Part((0.0, 0.0, float(width), float(height)), fitted),))


def segments(edges: list[float], slope: list[int]) -> list[tuple[float, float]]:
    found = []
    level = 0.0
    for (start, end), rise in zip(pairwise(edges), slope, strict=True):
        gradient = rise / 1000
        offset = level - gradient * start
        found.append((gradient, offset))
        level = gradient * end + offset
    return found


def fold_map(page: Image, p: Parameters) -> Map:
    height, width = page.shape[:2]
    lines = p["lines"]
    across = p["across"]
    down = p["down"]
    assert isinstance(lines, list) and isinstance(across, list)
    assert isinstance(down, list)
    xs = sorted([0.0, float(width), *(float(at) for axis, at in lines if axis == "v")])
    ys = sorted([0.0, float(height), *(float(at) for axis, at in lines if axis == "h")])
    columns = segments(xs, across)
    rows = segments(ys, down)
    cx, cy = width / 2, height / 2
    margin = 8
    parts = []
    for (top, bottom), (gy, by) in zip(pairwise(ys), rows, strict=True):
        for (left, right), (fx, bx) in zip(pairwise(xs), columns, strict=True):
            rest = DISTANCE - bx - by
            parts.append(
                Part(
                    (left, top, right, bottom),
                    matrix(
                        [
                            [DISTANCE - cx * fx, -cx * gy, -DISTANCE * cx + cx * rest],
                            [-cy * fx, DISTANCE - cy * gy, -DISTANCE * cy + cy * rest],
                            [-fx, -gy, rest],
                        ]
                    ),
                )
            )
    reach = [rect_through(part.matrix, part.rect) for part in parts]
    left = min(r[0] for r in reach) - margin
    top = min(r[1] for r in reach) - margin
    size_w = math.ceil(max(r[2] for r in reach) - left) + margin
    size_h = math.ceil(max(r[3] for r in reach) - top) + margin
    placed = tuple(
        Part(part.rect, product(shift(-left, -top), part.matrix)) for part in parts
    )
    return Map(size_w, size_h, placed)


def table(width: int, height: int, p: Parameters) -> Image:
    base = TABLES[number(p, "table")]
    grain = field(number(p, "seed"), height // 4 + 1, width // 40 + 1, 2)
    stretched = cv2.resize(
        grain.astype(np.uint8), (width, height), interpolation=cv2.INTER_LINEAR_EXACT
    ).astype(np.int32)
    out = np.empty((height, width, 3), dtype=np.int32)
    for channel, value in enumerate(base):
        out[..., channel] = value * (220 + stretched * 72 // 255) // 256
    return np.clip(out, 0, 255).astype(np.uint8)


def panel_slopes(page: Image, p: Parameters) -> list[tuple[float, float]]:
    height, width = page.shape[:2]
    lines = p["lines"]
    across = p["across"]
    down = p["down"]
    assert isinstance(lines, list) and isinstance(across, list)
    assert isinstance(down, list)
    xs = sorted([0.0, float(width), *(float(at) for axis, at in lines if axis == "v")])
    ys = sorted([0.0, float(height), *(float(at) for axis, at in lines if axis == "h")])
    return [(fx, gy) for gy, _ in segments(ys, down) for fx, _ in segments(xs, across)]


def creased(image: Image, page_map: Map, p: Parameters) -> Image:
    height, width = image.shape[:2]
    us, vs = grid(width, height)
    keep = np.full((height, width), 256.0)
    worn = np.ones((height, width))
    depth = number(p, "crease") / 100
    wear = number(p, "wear") / 100
    for part in page_map.parts:
        left, top, right, bottom = part.rect
        edges = []
        if top > 0:
            edges.append(((left, top), (right, top)))
        if left > 0:
            edges.append(((left, top), (left, bottom)))
        for start, end in edges:
            x0, y0 = mapped(part.matrix, *start)
            x1, y1 = mapped(part.matrix, *end)
            dx, dy = x1 - x0, y1 - y0
            length = math.hypot(dx, dy) or 1.0
            along = np.clip(
                ((us - x0) * dx + (vs - y0) * dy) / (length * length), 0.0, 1.0
            )
            across = np.sqrt((us - x0 - along * dx) ** 2 + (vs - y0 - along * dy) ** 2)
            across = np.where((us - x0) * dy - (vs - y0) * dx < 0, -across, across)
            t = across / 6.0
            dark = np.clip(1.0 - t * t, 0.0, 1.0)
            light = np.clip(1.0 - (t - 1.6) ** 2, 0.0, 1.0)
            keep = keep * (1.0 - depth * dark) * (1.0 + depth * 0.25 * light)
            worn = worn * (1.0 - wear * dark)
    ink = 255 - image.astype(np.int32)
    lighter = 255 - np.rint(ink * worn[..., None]).astype(np.int32)
    out = np.asarray(np.clip(lighter, 0, 255), dtype=np.uint8)
    return darkened(out, np.clip(np.rint(keep), 0, 300).astype(np.int32))


def panel_light(image: Image, page: Image, page_map: Map, p: Parameters) -> Image:
    out = image.copy()
    height, width = image.shape[:2]
    lx, ly, lz = LIGHT
    for part, (fx, gy) in zip(page_map.parts, panel_slopes(page, p), strict=True):
        facing = (-fx * lx - gy * ly + lz) / math.sqrt(fx * fx + gy * gy + 1) / lz
        outline = [
            mapped(part.matrix, x, y)
            for x, y in [
                (part.rect[0], part.rect[1]),
                (part.rect[2], part.rect[1]),
                (part.rect[2], part.rect[3]),
                (part.rect[0], part.rect[3]),
            ]
        ]
        mask = np.zeros((height, width), dtype=np.uint8)
        cv2.fillPoly(
            mask,
            [np.rint((np.array(outline) - 0.5) * 16).astype(np.int32)],
            255,
            cv2.LINE_8,
            4,
        )
        shade = round(256 * (1.0 + 1.2 * (kept(facing) - 1.0)))
        out = darkened(out, np.where(mask > 0, shade, 256).astype(np.int32))
    return out


def damaged(kind: str, page: Image, p: Parameters) -> tuple[Image, Map]:
    height, width = page.shape[:2]
    if kind == "blur":
        return blurred(page, p), identity(width, height)
    if kind == "fade":
        return faded(page, p), identity(width, height)
    if kind == "noise":
        return noisy(page, p), identity(width, height)
    if kind == "shadow":
        return shadowed(page, p), identity(width, height)
    if kind == "stain":
        return stained(page, p), identity(width, height)
    if kind == "stamp":
        return stamped(page, p), identity(width, height)
    if kind == "tilt":
        page_map = tilt_map(page, p)
        image, cover = warped(page, page_map)
        bed = np.full_like(image, BED)
        return laid(image, cover, bed), page_map
    if kind == "camera":
        page_map = camera_map(page, p)
        image, cover = warped(page, page_map)
        return laid(image, cover, table(page_map.width, page_map.height, p)), page_map
    page_map = fold_map(page, p)
    image, cover = warped(page, page_map)
    bed = np.full_like(image, BED)
    out = laid(image, cover, bed)
    return creased(panel_light(out, page, page_map, p), page_map, p), page_map
