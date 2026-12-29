import re
import statistics
import unicodedata
from dataclasses import dataclass, field, replace

import pypdfium2

Box = tuple[float, float, float, float]


@dataclass(frozen=True)
class Word:
    text: str
    box: Box
    page: int = 1
    score: float = 1.0
    run: int = 0

    @property
    def left(self) -> float:
        return self.box[0]

    @property
    def right(self) -> float:
        return self.box[2]

    @property
    def top(self) -> float:
        return self.box[1]

    @property
    def bottom(self) -> float:
        return self.box[3]

    @property
    def middle(self) -> float:
        return (self.box[1] + self.box[3]) / 2

    @property
    def centre(self) -> float:
        return (self.box[0] + self.box[2]) / 2

    @property
    def height(self) -> float:
        return self.box[3] - self.box[1]


@dataclass
class Line:
    words: list[Word] = field(default_factory=list)

    @property
    def page(self) -> int:
        return self.words[0].page

    @property
    def top(self) -> float:
        return min(word.top for word in self.words)

    @property
    def bottom(self) -> float:
        return max(word.bottom for word in self.words)

    @property
    def left(self) -> float:
        return min(word.left for word in self.words)

    @property
    def right(self) -> float:
        return max(word.right for word in self.words)

    @property
    def middle(self) -> float:
        return (self.top + self.bottom) / 2

    @property
    def text(self) -> str:
        return " ".join(word.text for word in self.words)


def joined(words: list[Word]) -> Word:
    return Word(
        " ".join(word.text for word in words),
        (
            min(word.left for word in words),
            min(word.top for word in words),
            max(word.right for word in words),
            max(word.bottom for word in words),
        ),
        words[0].page,
        min(word.score for word in words),
    )


SAME_LINE = 0.6
MOST_SHARED = 0.3


def runs_of(words: list[Word]) -> list[Line]:
    found: dict[int, Line] = {}
    alone: list[Line] = []
    for word in words:
        if word.run == 0:
            alone.append(Line([word]))
        elif word.run in found:
            found[word.run].words.append(word)
        else:
            found[word.run] = Line([word])
    return [*found.values(), *alone]


def overlaps(run: Line, line: list[Line]) -> bool:
    def beside(other: Line) -> bool:
        shared = min(run.bottom, other.bottom) - max(run.top, other.top)
        smaller = min(run.bottom - run.top, other.bottom - other.top) or 1e-9
        return shared / smaller >= SAME_LINE

    def over(other: Line) -> bool:
        shared = min(run.right, other.right) - max(run.left, other.left)
        narrower = min(run.right - run.left, other.right - other.left) or 1e-9
        return shared / narrower > MOST_SHARED

    nearest = min(line, key=lambda other: abs(other.left - run.left))
    return beside(nearest) and not any(map(over, line))


def lines_of(words: list[Word]) -> list[Line]:
    found: list[Line] = []
    for page in sorted({word.page for word in words}):
        lines: list[list[Line]] = []
        on_page = [word for word in words if word.page == page and word.text.strip()]
        for run in sorted(runs_of(on_page), key=lambda one: (one.middle, one.left)):
            near = [line for line in lines if overlaps(run, line)]
            if near:
                min(near, key=lambda line: abs(line[0].middle - run.middle)).append(run)
            else:
                lines.append([run])
        merged = [
            Line(sorted((w for run in line for w in run.words), key=lambda w: w.left))
            for line in lines
        ]
        found += sorted(merged, key=lambda line: (line.top, line.words[0].left))
    return found


def typical_height(words: list[Word]) -> float:
    heights = [word.height for word in words if word.height > 0]
    return statistics.median(heights) if heights else 0.01


Char = tuple[str, float, float, float, float]


def grouped(chars: list[Char]) -> list[list[Char]]:
    found: list[list[Char]] = []
    current: list[Char] = []
    for char in chars:
        text, left, top, _right, bottom = char
        if not text.strip():
            if current:
                found.append(current)
            current = []
            continue
        if current:
            size = max(one[4] - one[2] for one in [*current, char]) or 1.0
            last = current[-1]
            apart = left - last[3] > 0.35 * size
            other_line = abs((top + bottom) / 2 - (last[2] + last[4]) / 2) > size
            if apart or other_line:
                found.append(current)
                current = []
        current.append(char)
    if current:
        found.append(current)
    return found


def pdf_words(pdf: bytes) -> list[Word]:
    words: list[Word] = []
    with pypdfium2.PdfDocument(pdf) as document:
        for number in range(len(document)):
            page = document[number]
            width, height = page.get_size()
            layer = page.get_textpage()
            chars: list[Char] = []
            for index in range(layer.count_chars()):
                left, bottom, right, top = layer.get_charbox(index, loose=True)
                chars.append(
                    (
                        layer.get_text_range(index, 1),
                        left,
                        height - top,
                        right,
                        height - bottom,
                    )
                )
            for group in grouped(chars):
                words.append(
                    Word(
                        unicodedata.normalize(
                            "NFC", "".join(char[0] for char in group)
                        ),
                        (
                            min(char[1] for char in group) / width,
                            min(char[2] for char in group) / height,
                            max(char[3] for char in group) / width,
                            max(char[4] for char in group) / height,
                        ),
                        number + 1,
                    )
                )
    return words


MARKS = re.compile(
    r"(?<=[^\W\d_]):(?=\S)|(?<=\S):(?=[^\W\d_])|(?<!\S):(?=\S)|(?<=\S)\((?=\S)"
)


GLUED = re.compile(r"\b(GSTIN|IBAN)(?=[A-Z0-9]*\d)(?=\w{6})")


def spaced(text: str) -> str:
    text = GLUED.sub(r"\1 ", text)
    return MARKS.sub(lambda match: f" {match.group(0)} ", text)


def placed(text: str, box: Box, page: int = 1) -> list[Word]:
    lines = [spaced(line) for line in text.split("\n")]
    found: list[Word] = []
    height = (box[3] - box[1]) / max(1, len(lines))
    for row, line in enumerate(lines):
        parts = line.split()
        if not parts:
            continue
        total = sum(len(part) + 1 for part in parts)
        width = box[2] - box[0]
        at = box[0]
        top = box[1] + row * height
        for part in parts:
            span = width * (len(part) + 1) / total
            found.append(
                Word(
                    unicodedata.normalize("NFC", part),
                    (at, top, at + span * len(part) / (len(part) + 1), top + height),
                    page,
                )
            )
            at += span
    return found


Corner = tuple[int, int]
Quad = tuple[Corner, Corner, Corner, Corner]


MOST_LEAN = 0.05
Fit = tuple[float, float, float]


def middle_of(quad: Quad) -> tuple[float, float]:
    return (
        sum(corner[0] for corner in quad) / 4,
        sum(corner[1] for corner in quad) / 4,
    )


def wide(quad: Quad) -> bool:
    return quad[1][0] - quad[0][0] > 4 * max(1, quad[3][1] - quad[0][1])


def slope(quad: Quad) -> float:
    top = (quad[1][1] - quad[0][1]) / max(1, quad[1][0] - quad[0][0])
    foot = (quad[2][1] - quad[3][1]) / max(1, quad[2][0] - quad[3][0])
    return (top + foot) / 2


def solved(rows: list[list[float]]) -> Fit | None:
    for at in range(3):
        best = max(range(at, 3), key=lambda row: abs(rows[row][at]))
        if abs(rows[best][at]) < 1e-9:
            return None
        rows[at], rows[best] = rows[best], rows[at]
        for row in range(3):
            if row != at:
                share = rows[row][at] / rows[at][at]
                rows[row] = [
                    value - share * other
                    for value, other in zip(rows[row], rows[at], strict=True)
                ]
    return (rows[0][3] / rows[0][0], rows[1][3] / rows[1][1], rows[2][3] / rows[2][2])


def lean_of(quads: list[Quad], width: int, height: int) -> Fit:
    seen = [quad for quad in quads if wide(quad)]
    if not seen:
        return (0.0, 0.0, 0.0)
    usual = statistics.median(slope(quad) for quad in seen)
    upright = [quad for quad in seen if abs(slope(quad) - usual) <= 2 * MOST_LEAN]
    if len(upright) < 8:
        return (usual, 0.0, 0.0)
    rows = [[0.0] * 4 for _ in range(3)]
    for quad in upright:
        x, y = middle_of(quad)
        terms = (1.0, x / width, y / height)
        weight = quad[1][0] - quad[0][0]
        for row in range(3):
            for column in range(3):
                rows[row][column] += weight * terms[row] * terms[column]
            rows[row][3] += weight * terms[row] * slope(quad)
        rows[0][0] += 1e-6
        rows[1][1] += 1e-3 * weight
        rows[2][2] += 1e-3 * weight
    return solved(rows) or (usual, 0.0, 0.0)


def lean_at(fit: Fit, x: float, y: float, width: int, height: int) -> float:
    return fit[0] + fit[1] * x / width + fit[2] * y / height


def level_box(quad: Quad, fit: Fit, width: int, height: int) -> Box:
    left = min(quad[0][0], quad[3][0])
    right = max(quad[1][0], quad[2][0])
    x, y = middle_of(quad)
    tall = ((quad[3][1] - quad[0][1]) + (quad[2][1] - quad[1][1])) / 2
    centre = width / 2
    level = y - (x - centre) * lean_at(fit, (x + centre) / 2, y, width, height)
    half = height / 2
    moved = (y - half) * lean_at(fit, x, (y + half) / 2, width, height)
    return (
        (left + moved) / width,
        (level - tall / 2) / height,
        (right + moved) / width,
        (level + tall / 2) / height,
    )


def leans_apart(quad: Quad, fit: Fit, width: int, height: int) -> bool:
    x, y = middle_of(quad)
    return (
        wide(quad) and abs(slope(quad) - lean_at(fit, x, y, width, height)) > MOST_LEAN
    )


def seen_words(
    lines: list[tuple[str, float, Quad]], width: int, height: int, page: int
) -> list[Word]:
    fit = lean_of([quad for _, _, quad in lines], width, height)
    return [
        replace(word, score=score, run=run)
        for run, (text, score, quad) in enumerate(lines, start=1)
        if not leans_apart(quad, fit, width, height)
        for word in placed(
            text.replace("\u00d7", "x"), level_box(quad, fit, width, height), page
        )
    ]
