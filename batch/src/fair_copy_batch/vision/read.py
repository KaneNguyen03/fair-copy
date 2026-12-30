import json
import math
import re
from dataclasses import dataclass

from fair_copy_batch.mapper.rules import Mapped, Read, currency_of_total, detect
from fair_copy_batch.mapper.words import Line, Word
from fair_copy_batch.vision.form import CELLS, HEADER, LINES, TITLE

Answer = dict[str, object]
Span = tuple[int, int]
Told = dict[str, tuple[str | None, Span]]

CUT_OFF = "the answer was cut off at the limit"
LOOPS = "the answer repeats one line over and over"
NO_FORM = "the answer is not the form"
EMPTY = "the answer is empty"
REFUSALS = (CUT_OFF, LOOPS, NO_FORM, EMPTY)
MOST_REPEATS = 8
FROM_THE_LAST_PAGE = {
    "subtotal",
    "discount",
    "taxRate",
    "tax",
    "serviceCharge",
    "rounding",
    "total",
    "amountDue",
    "bankAccount",
}
GAP = re.compile(r"\s*")
DECODER = json.JSONDecoder()


class RefusedAnswerError(Exception):
    pass


@dataclass(frozen=True)
class Reading:
    mapped: Mapped
    features: dict[str, list[float]]


def past_gap(content: str, at: int) -> int:
    gap = GAP.match(content, at)
    assert gap is not None
    return gap.end()


def text_at(content: str, at: int) -> tuple[str, int]:
    value, end = DECODER.raw_decode(content, at)
    return str(value), int(end)


def walk(content: str, start: int, path: str, told: Told) -> int:
    at = past_gap(content, start)
    if content[at] == '"':
        value, end = text_at(content, at)
        told[path] = (value, (at, end))
        return end
    if content.startswith("null", at):
        told[path] = (None, (at, at + 4))
        return at + 4
    if content[at] not in "[{":
        raise RefusedAnswerError(NO_FORM)
    named = content[at] == "{"
    closing = "}" if named else "]"
    at, index = past_gap(content, at + 1), 0
    while content[at] != closing:
        name = str(index)
        if named:
            name, end = text_at(content, at)
            at = past_gap(content, end) + 1
        at = past_gap(content, walk(content, at, f"{path}.{name}".strip("."), told))
        index += 1
        if content[at] == ",":
            at = past_gap(content, at + 1)
    return at + 1


def rows_told(told: Told) -> list[tuple[str | None, ...]]:
    count = sum(1 for path in told if path.endswith(".description"))
    return [
        tuple(told[f"{LINES}.{index}.{cell}"][0] for cell in CELLS)
        for index in range(count)
    ]


def longest_repeat(rows: list[tuple[str | None, ...]]) -> int:
    longest, run = 0, 0
    for index, row in enumerate(rows):
        run = run + 1 if index and row == rows[index - 1] else 1
        longest = max(longest, run)
    return longest


def told_by(answer: Answer) -> Told:
    if answer["finish"] != "stop":
        raise RefusedAnswerError(CUT_OFF)
    content = str(answer["content"])
    told: Told = {}
    try:
        json.loads(content)
        walk(content, 0, "", told)
        rows = rows_told(told)
        if any(name not in told for name in (TITLE, *HEADER)):
            raise RefusedAnswerError(NO_FORM)
    except (ValueError, KeyError, IndexError) as error:
        raise RefusedAnswerError(NO_FORM) from error
    if not any((value or "").strip() for value, _ in told.values()):
        raise RefusedAnswerError(EMPTY)
    if longest_repeat(rows) > MOST_REPEATS:
        raise RefusedAnswerError(LOOPS)
    return told


def probabilities(answer: Answer, told: Told) -> dict[str, list[float]]:
    content = str(answer["content"])
    tokens = answer["tokens"]
    assert isinstance(tokens, list)
    spans, at = [], 0
    for text, logprob in tokens:
        end = at + len(str(text).encode("latin-1"))
        spans.append((at, end, float(logprob)))
        at = end
    found = {}
    for path, (_, (start, end)) in told.items():
        first, last = (len(content[:cut].encode()) for cut in (start, end))
        own = [lp for begin, stop, lp in spans if begin < last and stop > first]
        found[path] = [
            round(math.exp(min(own)), 5),
            round(math.exp(sum(own) / len(own)), 5),
            len(own),
        ]
    return found


def page_word(text: str, page: int) -> Word:
    return Word(text, (0.0, 0.0, 1.0, 1.0), page)


def read_of(answers: list[Answer]) -> Reading:
    pages = [told_by(answer) for answer in answers]
    likely = [
        probabilities(answer, told) for answer, told in zip(answers, pages, strict=True)
    ]
    texts = [
        page_word(value, number)
        for number, told in enumerate(pages, start=1)
        for value, _ in told.values()
        if value is not None and value.strip()
    ]
    mapped = Mapped(*detect([Line(texts)]))
    features: dict[str, list[float]] = {}
    for asked, name in HEADER.items():
        order = range(len(pages))
        for page in reversed(order) if name in FROM_THE_LAST_PAGE else order:
            value = pages[page][asked][0]
            features.setdefault(name, likely[page][asked])
            if value is not None and value.strip():
                mapped.fields[name] = (value, [])
                features[name] = likely[page][asked]
                break
    for told, chance in zip(pages, likely, strict=True):
        for index in range(len(rows_told(told))):
            asked_at = {f"{LINES}.{index}.{one}": CELLS[one] for one in CELLS}
            row: dict[str, Read] = {
                name: (value, [])
                for path, name in asked_at.items()
                if (value := (told[path][0] or "").strip())
            }
            if row:
                at = f"lineItems.{len(mapped.rows)}"
                features.update(
                    {f"{at}.{name}": chance[path] for path, name in asked_at.items()}
                )
                mapped.rows.append(row)
    currency_of_total(mapped)
    return Reading(mapped, features)
