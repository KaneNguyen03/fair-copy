import statistics
from collections import defaultdict
from collections.abc import Iterable

from fair_copy_batch.mapper.command import MAPPERS
from fair_copy_batch.mapper.rules import Mapped
from fair_copy_batch.mapper.words import Word
from fair_copy_batch.reader.mapping import pages_of, words_of
from fair_copy_batch.reader.stored import Page, Quad

Paper = dict[str, object]
Line = tuple[int, int]
Place = list[float]
Strip = list[float]
MARGIN_IN_LINES = 1.0
ROOM_IN_LINES = 0.6
NUMBER_WIDE = 0.04
NUMBER_HIGH = 0.016
TOUCHING = 0.003
Edges = tuple[float, float, float, float]


def line_of(word: Word) -> Line:
    return word.page, word.run


def taken_of(mapped: Mapped) -> dict[str, list[Word]]:
    cells = {
        f"lineItems.{index}.{cell}": read
        for index, row in enumerate(mapped.rows)
        for cell, read in row.items()
    }
    return {
        path: words for path, (_, words) in {**mapped.fields, **cells}.items() if words
    }


def between(quad: Quad, first: float, last: float) -> list[tuple[float, float]]:
    def along(start: int, end: int, share: float) -> tuple[float, float]:
        (x, y), (other_x, other_y) = quad[start], quad[end]
        return x + (other_x - x) * share, y + (other_y - y) * share

    return [
        along(0, 1, first),
        along(0, 1, last),
        along(3, 2, last),
        along(3, 2, first),
    ]


def edges_of(corners: list[float]) -> Edges:
    across, down = corners[::2], corners[1::2]
    return min(across), min(down), max(across), max(down)


def overlap(one: Edges, other: Edges) -> bool:
    return (
        min(one[2], other[2]) - max(one[0], other[0]) > TOUCHING
        and min(one[3], other[3]) - max(one[1], other[1]) > TOUCHING
    )


class Read:
    def __init__(self, paper: Paper) -> None:
        self.pages: list[Page] = pages_of(paper)
        self.words = words_of(self.pages)
        self.mapped = MAPPERS["rules"](self.words)
        self.taken = taken_of(self.mapped)
        self.lines: dict[Line, list[Word]] = defaultdict(list)
        for word in self.words:
            self.lines[line_of(word)].append(word)

    def place_on(
        self, line: Line, words: Iterable[Word], room_in_lines: float = ROOM_IN_LINES
    ) -> Place:
        whole, mine = self.lines[line], list(words)
        page = self.pages[line[0] - 1]
        tallest = max(word.height for word in whole) * page.height / page.width
        room = room_in_lines * tallest
        left = min(word.left for word in whole)
        width = max(word.right for word in whole) - left or 1.0
        corners = between(
            page.lines[line[1] - 1].quad,
            max(0.0, (min(word.left for word in mine) - room - left) / width),
            min(1.0, (max(word.right for word in mine) + room - left) / width),
        )
        shares = [
            round(edge, 4)
            for x, y in corners
            for edge in (x / page.width, y / page.height)
        ]
        return [line[0], *shares]

    def places(self, words: list[Word]) -> list[Place]:
        by_line: dict[Line, list[Word]] = defaultdict(list)
        for word in words:
            by_line[line_of(word)].append(word)
        return [self.place_on(line, by_line[line]) for line in sorted(by_line)]

    def print_on(self, page: int) -> list[Edges]:
        sheet = self.pages[page - 1]
        return [
            edges_of(
                [
                    edge
                    for x, y in line.quad
                    for edge in (x / sheet.width, y / sheet.height)
                ]
            )
            for line in sheet.lines
        ]

    def free_side(self, place: Place) -> str | None:
        page, *corners = place
        left, top, right, bottom = edges_of(corners)
        spots = {
            "right": (right, top, right + NUMBER_WIDE, bottom),
            "left": (left - NUMBER_WIDE, top, left, bottom),
            "above": (left, top - NUMBER_HIGH, left + NUMBER_WIDE, top),
        }
        printed = self.print_on(int(page))
        for side, spot in spots.items():
            on_the_page = spot[0] >= 0 and spot[1] >= 0 and spot[2] <= 1
            if on_the_page and not any(overlap(spot, line) for line in printed):
                return side
        return None

    def sides(self) -> dict[str, tuple[int, str]]:
        found = {}
        for path, words in self.taken.items():
            for at, place in enumerate(self.places(words)):
                side = self.free_side(place)
                if side is not None:
                    found[path] = (at, side)
                    break
        return found

    def strips(self, margin: float = MARGIN_IN_LINES) -> list[Strip]:
        heights: dict[int, list[float]] = defaultdict(list)
        edges: dict[int, list[float]] = defaultdict(list)
        for path, words in self.taken.items():
            if path.startswith("lineItems."):
                for page, *corners in self.places(words):
                    edges[int(page)] += corners[1::2]
                    heights[int(page)] += [word.height for word in words]
        found = []
        for page, down in sorted(edges.items()):
            room = margin * statistics.median(heights[page])
            top, bottom = max(0.0, min(down) - room), min(1.0, max(down) + room)
            found.append([page, round(top, 4), round(bottom, 4)])
        return found
