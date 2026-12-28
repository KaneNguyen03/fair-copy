import math
from dataclasses import dataclass

import cv2
import numpy as np
from numpy.typing import NDArray

Image = NDArray[np.uint8]
Matrix = tuple[
    tuple[float, float, float], tuple[float, float, float], tuple[float, float, float]
]
Rect = tuple[float, float, float, float]
SUBPIXEL = 32
IDENTITY: Matrix = ((1.0, 0.0, 0.0), (0.0, 1.0, 0.0), (0.0, 0.0, 1.0))


def kept(value: float) -> float:
    return float(format(value, ".12g")) + 0.0


def matrix(rows: list[list[float]]) -> Matrix:
    (a, b, c), (d, e, f), (g, h, i) = rows
    scale = i
    return (
        (kept(a / scale), kept(b / scale), kept(c / scale)),
        (kept(d / scale), kept(e / scale), kept(f / scale)),
        (kept(g / scale), kept(h / scale), 1.0),
    )


def product(left: Matrix, right: Matrix) -> Matrix:
    return matrix(
        [
            [sum(left[r][k] * right[k][c] for k in range(3)) for c in range(3)]
            for r in range(3)
        ]
    )


def inverse(m: Matrix) -> Matrix:
    (a, b, c), (d, e, f), (g, h, i) = m
    cofactors = [
        [e * i - f * h, c * h - b * i, b * f - c * e],
        [f * g - d * i, a * i - c * g, c * d - a * f],
        [d * h - e * g, b * g - a * h, a * e - b * d],
    ]
    return matrix(cofactors)


def shift(dx: float, dy: float) -> Matrix:
    return ((1.0, 0.0, kept(dx)), (0.0, 1.0, kept(dy)), (0.0, 0.0, 1.0))


def turn(centidegrees: int) -> Matrix:
    angle = math.radians(centidegrees / 100)
    cos, sin = kept(math.cos(angle)), kept(math.sin(angle))
    return ((cos, -sin, 0.0), (sin, cos, 0.0), (0.0, 0.0, 1.0))


def mapped(m: Matrix, x: float, y: float) -> tuple[float, float]:
    w = m[2][0] * x + m[2][1] * y + m[2][2]
    return (
        (m[0][0] * x + m[0][1] * y + m[0][2]) / w,
        (m[1][0] * x + m[1][1] * y + m[1][2]) / w,
    )


@dataclass(frozen=True)
class Part:
    rect: Rect
    matrix: Matrix


@dataclass(frozen=True)
class Map:
    width: int
    height: int
    parts: tuple[Part, ...]

    def record(self) -> dict[str, object]:
        return {
            "width": self.width,
            "height": self.height,
            "parts": [
                {"from": list(part.rect), "matrix": [list(row) for row in part.matrix]}
                for part in self.parts
            ],
        }


def part_at(page_map: Map, x: float, y: float) -> Part:
    return next(
        (
            part
            for part in page_map.parts
            if part.rect[0] <= x <= part.rect[2] and part.rect[1] <= y <= part.rect[3]
        ),
        page_map.parts[0],
    )


def point_through(page_map: Map, x: float, y: float) -> tuple[float, float]:
    return mapped(part_at(page_map, x, y).matrix, x, y)


def identity(width: int, height: int) -> Map:
    return Map(
        width, height, (Part((0.0, 0.0, float(width), float(height)), IDENTITY),)
    )


def corners(rect: Rect) -> list[tuple[float, float]]:
    x0, y0, x1, y1 = rect
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def rect_through(m: Matrix, rect: Rect) -> Rect:
    points = [mapped(m, x, y) for x, y in corners(rect)]
    xs = [x for x, _ in points]
    ys = [y for _, y in points]
    return (min(xs), min(ys), max(xs), max(ys))


def box_through(page_map: Map, rect: Rect) -> Rect | None:
    found: list[Rect] = []
    for part in page_map.parts:
        x0, y0 = max(rect[0], part.rect[0]), max(rect[1], part.rect[1])
        x1, y1 = min(rect[2], part.rect[2]), min(rect[3], part.rect[3])
        if x1 > x0 and y1 > y0:
            found.append(rect_through(part.matrix, (x0, y0, x1, y1)))
    if not found:
        return None
    return (
        min(r[0] for r in found),
        min(r[1] for r in found),
        max(r[2] for r in found),
        max(r[3] for r in found),
    )


def fixed(
    xs: NDArray[np.float64], ys: NDArray[np.float64]
) -> tuple[NDArray[np.int16], NDArray[np.uint16]]:
    limit = 32000 * SUBPIXEL
    fx = np.clip(np.rint((xs - 0.5) * SUBPIXEL), -limit, limit).astype(np.int32)
    fy = np.clip(np.rint((ys - 0.5) * SUBPIXEL), -limit, limit).astype(np.int32)
    whole = np.stack([fx >> 5, fy >> 5], axis=-1).astype(np.int16)
    part = ((fy & 31) * SUBPIXEL + (fx & 31)).astype(np.uint16)
    return whole, part


def sample(image: Image, xs: NDArray[np.float64], ys: NDArray[np.float64]) -> Image:
    whole, part = fixed(xs, ys)
    found = cv2.remap(
        image,
        whole,
        part,
        cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=(0, 0, 0, 0),
    )
    return np.asarray(found, dtype=np.uint8)


def through(
    m: Matrix, us: NDArray[np.float64], vs: NDArray[np.float64]
) -> tuple[NDArray[np.float64], NDArray[np.float64]]:
    w = m[2][0] * us + m[2][1] * vs + m[2][2]
    return (m[0][0] * us + m[0][1] * vs + m[0][2]) / w, (
        m[1][0] * us + m[1][1] * vs + m[1][2]
    ) / w


def grown(rect: Rect) -> Rect:
    return (rect[0] - 1.0, rect[1] - 1.0, rect[2] + 1.0, rect[3] + 1.0)


def warped(page: Image, page_map: Map) -> tuple[Image, Image]:
    height, width = page.shape[:2]
    us, vs = np.meshgrid(
        np.arange(page_map.width, dtype=np.float64) + 0.5,
        np.arange(page_map.height, dtype=np.float64) + 0.5,
    )
    xs = np.full(us.shape, -1000.0)
    ys = np.full(us.shape, -1000.0)
    for part in page_map.parts:
        outline = np.array(
            [mapped(part.matrix, x, y) for x, y in corners(grown(part.rect))],
            dtype=np.float64,
        )
        mask = np.zeros(us.shape, dtype=np.uint8)
        cv2.fillPoly(
            mask, [np.rint((outline - 0.5) * 16).astype(np.int32)], 255, cv2.LINE_8, 4
        )
        inside = mask > 0
        px, py = through(inverse(part.matrix), us[inside], vs[inside])
        xs[inside] = px
        ys[inside] = py
    paper = np.full((height, width), 255, dtype=np.uint8)
    return sample(page, xs, ys), sample(paper, xs, ys)


def laid(over: Image, cover: Image, under: Image) -> Image:
    alpha = cover.astype(np.int32)[..., None]
    mixed = over.astype(np.int32) * alpha + under.astype(np.int32) * (255 - alpha)
    return np.asarray((mixed + 127) // 255, dtype=np.uint8)
