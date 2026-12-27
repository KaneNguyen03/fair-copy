import math
import unicodedata
from dataclasses import dataclass

import cv2
import numpy as np
from numpy.typing import NDArray

from fair_copy_batch.damage.geometry import Image, Map, Rect, sample, through

INK = 16
PAD = 2
CONTRAST = 10
LIKENESS = 0.6
MARKED = 0.78
STRAY = 1.0
STEP = 0.01


@dataclass(frozen=True)
class Seen:
    readable: bool
    characters: int
    lost: int
    contrast: int
    likeness: float
    score: float


def grey(image: Image) -> NDArray[np.int32]:
    b, g, r = (image[..., n].astype(np.int32) for n in range(3))
    return (b * 29 + g * 150 + r * 77 + 128) >> 8


def bounds(rect: Rect, width: int, height: int) -> tuple[int, int, int, int]:
    return (
        max(0, int(rect[0])),
        max(0, int(rect[1])),
        min(width, int(np.ceil(rect[2]))),
        min(height, int(np.ceil(rect[3]))),
    )


def brought_back(
    damaged: Image, page_map: Map, area: tuple[int, int, int, int]
) -> Image:
    x0, y0, x1, y1 = area
    us, vs = np.meshgrid(
        np.arange(x0, x1, dtype=np.float64) + 0.5,
        np.arange(y0, y1, dtype=np.float64) + 0.5,
    )
    xs = np.full(us.shape, -1000.0)
    ys = np.full(us.shape, -1000.0)
    open_ = np.ones(us.shape, dtype=bool)
    for part in page_map.parts:
        left, top, right, bottom = part.rect
        inside = open_ & (us >= left) & (us < right) & (vs >= top) & (vs < bottom)
        px, py = through(part.matrix, us[inside], vs[inside])
        xs[inside] = px
        ys[inside] = py
        open_ &= ~inside
    return sample(damaged, xs, ys)


def bands(ink: NDArray[np.bool_]) -> list[tuple[int, int]]:
    rows = np.concatenate([[False], ink.any(axis=1), [False]])
    edges = np.flatnonzero(rows[1:] != rows[:-1])
    return [
        (int(top), int(bottom))
        for top, bottom in zip(edges[::2], edges[1::2], strict=True)
    ]


def characters(ink: NDArray[np.bool_]) -> list[tuple[NDArray[np.bool_], int]]:
    found = []
    for top, bottom in bands(ink):
        band = np.zeros_like(ink)
        band[top:bottom] = ink[top:bottom]
        count, labels, stats, _ = cv2.connectedComponentsWithStats(
            band.astype(np.uint8), connectivity=8
        )
        spans = sorted(
            (
                int(stats[n, cv2.CC_STAT_LEFT]),
                int(stats[n, cv2.CC_STAT_LEFT] + stats[n, cv2.CC_STAT_WIDTH]),
                n,
            )
            for n in range(1, count)
        )
        groups: list[tuple[int, int, list[int]]] = []
        for left, right, label in spans:
            if groups:
                g_left, g_right, members = groups[-1]
                overlap = min(right, g_right) - max(left, g_left)
                if overlap * 2 >= min(right - left, g_right - g_left):
                    groups[-1] = (
                        min(left, g_left),
                        max(right, g_right),
                        [*members, label],
                    )
                    continue
            groups.append((left, right, [label]))
        found += [(np.isin(labels, members), len(members)) for _, _, members in groups]
    return found


def likeness(was: NDArray[np.int32], now: NDArray[np.int32]) -> float:
    count = was.size
    a = was.astype(np.int64) * count - int(was.sum())
    b = now.astype(np.int64) * count - int(now.sum())
    spread = float(int((a * a).sum())) * float(int((b * b).sum()))
    return int((a * b).sum()) / math.sqrt(spread) if spread else 0.0


Features = list[tuple[int, list[tuple[int, float, float]]]]


def features(
    clean: Image, blank: Image, damaged: Image, page_map: Map, rect: Rect
) -> Features:
    height, width = clean.shape[:2]
    area = bounds(rect, width, height)
    x0, y0, x1, y1 = area
    if x1 <= x0 or y1 <= y0:
        return []
    before = clean[y0:y1, x0:x1]
    ink = grey(blank[y0:y1, x0:x1]) - grey(before) >= INK
    after = brought_back(damaged, page_map, area)
    near = cv2.dilate(ink.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    around = cv2.dilate(ink.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    found: Features = []
    for glyph, parts in characters(ink):
        rows = np.flatnonzero(glyph.any(axis=1))
        columns = np.flatnonzero(glyph.any(axis=0))
        top, bottom = max(0, rows[0] - PAD), min(glyph.shape[0], rows[-1] + PAD + 1)
        left = max(0, columns[0] - PAD)
        right = min(glyph.shape[1], columns[-1] + PAD + 1)
        window = (slice(top, bottom), slice(left, right))
        paper = ~near[window]
        if not paper.any():
            paper = ~ink[window]
        core = glyph[window]
        channels = []
        for channel in range(3):
            was = before[window][..., channel].astype(np.int32)
            now = after[window][..., channel].astype(np.int32)
            paper_now, ink_now = int(np.median(now[paper])), int(np.median(now[core]))
            stray = (now <= (paper_now + ink_now) // 2) & ~around[window]
            channels.append(
                (
                    paper_now - ink_now,
                    round(likeness(was, now), 4),
                    round(int(stray.sum()) / max(1, int(core.sum())), 4),
                )
            )
        found.append((parts, channels))
    return found


def verdict(
    found: Features,
    marked: bool,
    contrast: int = CONTRAST,
    alike: float = LIKENESS,
    alike_marked: float = MARKED,
    stray: float = STRAY,
) -> Seen:
    if not found:
        return Seen(False, 0, 0, 0, 0.0, 0.0)
    bar = alike_marked if marked else alike
    scores = [
        max(
            (min(c / contrast, a / bar, (stray + STEP) / (s + STEP)), c, a)
            for c, a, s in channels
        )
        for _, channels in found
    ]
    worst = min(scores)
    lost = sum(score < 1 for score, _, _ in scores)
    return Seen(lost == 0, len(scores), lost, worst[1], worst[2], round(worst[0], 3))


def judged(
    clean: Image,
    blank: Image,
    damaged: Image,
    page_map: Map,
    rect: Rect,
    marked: bool,
) -> Seen:
    return verdict(features(clean, blank, damaged, page_map, rect), marked)


def marked(text: str) -> bool:
    return any(unicodedata.combining(c) for c in unicodedata.normalize("NFD", text))
