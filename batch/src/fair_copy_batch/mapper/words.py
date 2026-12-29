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


def overlaps(word: Word, line: Line) -> bool:
    shared = min(word.bottom, line.bottom) - max(word.top, line.top)
    smaller = min(word.height, line.bottom - line.top) or 1e-9
    return shared / smaller >= 0.5


def lines_of(words: list[Word]) -> list[Line]:
    found: list[Line] = []
    for page in sorted({word.page for word in words}):
        lines: list[Line] = []
        on_page = [word for word in words if word.page == page and word.text.strip()]
        for word in sorted(on_page, key=lambda one: (one.middle, one.left)):
            near = [line for line in lines if overlaps(word, line)]
            if near:
                min(near, key=lambda line: abs(line.middle - word.middle)).words.append(
                    word
                )
            else:
                lines.append(Line([word]))
        for line in lines:
            line.words.sort(key=lambda one: one.left)
        found += sorted(lines, key=lambda line: (line.top, line.words[0].left))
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


def spaced(text: str) -> str:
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


def slope(quad: Quad) -> float:
    (left, top), (right, right_top), _, _ = quad
    return (right_top - top) / max(1, right - left)


def tilt_of(quads: list[Quad]) -> float:
    wide = [
        quad
        for quad in quads
        if quad[1][0] - quad[0][0] > 4 * max(1, quad[3][1] - quad[0][1])
    ]
    return statistics.median(slope(quad) for quad in wide) if wide else 0.0


def level_box(quad: Quad, tilt: float, width: int, height: int) -> Box:
    left = min(quad[0][0], quad[3][0])
    right = max(quad[1][0], quad[2][0])
    middle = sum(corner[1] for corner in quad) / 4
    tall = ((quad[3][1] - quad[0][1]) + (quad[2][1] - quad[1][1])) / 2
    level = middle - tilt * ((left + right) / 2 - width / 2)
    return (
        left / width,
        (level - tall / 2) / height,
        right / width,
        (level + tall / 2) / height,
    )


def seen_words(
    lines: list[tuple[str, float, Quad]], width: int, height: int, page: int
) -> list[Word]:
    tilt = tilt_of([quad for _, _, quad in lines])
    return [
        replace(word, score=score)
        for text, score, quad in lines
        for word in placed(text, level_box(quad, tilt, width, height), page)
    ]
