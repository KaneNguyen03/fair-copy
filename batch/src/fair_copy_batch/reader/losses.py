import re
import unicodedata

from fair_copy_batch.reader.mapping import pages_of
from fair_copy_batch.reader.stored import Page, TextLine

NOT_FOUND = "the word was not found"
READ_WRONG = "the word was read wrong"
MAPPER = "the words were right and the mapper failed"
UNWRITABLE = "the word was read wrong: it holds a letter the model cannot write"
NO_PLACE = "the label gives no place"
TOUCHING = 0.5
UNWRITTEN = re.compile("[\u1ea0-\u1ef9]")
SAME = str.maketrans(
    {
        "\u2019": "'",
        "\u2018": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2013": "-",
        "\u2014": "-",
        "\u2212": "-",
    }
)

Box = tuple[float, float, float, float]


def squeezed(text: str) -> str:
    plain = unicodedata.normalize("NFC", text).translate(SAME).casefold()
    return "".join(plain.split())


def box_of(line: TextLine, page: Page) -> Box:
    xs = [corner[0] / page.width for corner in line.quad]
    ys = [corner[1] / page.height for corner in line.quad]
    return min(xs), min(ys), max(xs), max(ys)


def area(box: Box) -> float:
    return max(0.0, box[2] - box[0]) * max(0.0, box[3] - box[1])


def shared(one: Box, other: Box) -> float:
    return area(
        (
            max(one[0], other[0]),
            max(one[1], other[1]),
            min(one[2], other[2]),
            min(one[3], other[3]),
        )
    )


def lines_at(at: list[dict[str, object]], pages: list[Page]) -> list[TextLine]:
    found: list[TextLine] = []
    for place in at:
        number = int(str(place["page"]))
        if number > len(pages):
            continue
        corners = place["box"]
        assert isinstance(corners, list)
        left, top, right, bottom = (float(value) for value in corners)
        wanted = (left, top, right, bottom)
        page = pages[number - 1]
        for line in page.lines:
            box = box_of(line, page)
            least = min(area(box), area(wanted))
            if least > 0 and shared(box, wanted) / least >= TOUCHING:
                found.append(line)
    return found


def part_of(text: str, at: list[dict[str, object]], pages: list[Page]) -> str:
    lines = lines_at(at, pages)
    if not lines:
        return NOT_FOUND
    read = squeezed(" ".join(line.text for line in lines))
    return MAPPER if squeezed(text) in read else READ_WRONG


def unwritable(text: str) -> bool:
    return bool(UNWRITTEN.search(unicodedata.normalize("NFC", text)))


def split_in_three(
    judged: list[dict[str, object]],
    places: dict[str, dict[str, dict[str, object]]],
    papers: list[dict[str, object]],
) -> list[dict[str, object]]:
    pages = {str(paper["id"]): pages_of(paper) for paper in papers}
    found = []
    for one in judged:
        identifier = str(one["id"])
        values = one["values"]
        assert isinstance(values, list)
        lost = {}
        for path, verdict in values:
            if verdict not in ("wrong", "missing"):
                continue
            place = places[identifier].get(path)
            if place is None:
                lost[path] = NO_PLACE
                continue
            text, at = str(place["text"]), place["at"]
            assert isinstance(at, list)
            part = part_of(text, at, pages[identifier])
            lost[path] = UNWRITABLE if part == READ_WRONG and unwritable(text) else part
        found.append({**one, "lost": lost})
    return found
