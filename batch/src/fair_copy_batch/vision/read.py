import json
import math
import re
import statistics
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
FEATURES = (
    "lowest probability of the tokens inside the quotes",
    "mean probability of the tokens inside the quotes",
    "probability of the token that opens it, a value or null",
    "tokens inside the quotes",
    "tokens the form chose over a likelier one",
)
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


class StrayTokensError(Exception):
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


def value_at(told: Told, path: str) -> str:
    value = (told[path][0] if path in told else None) or ""
    return "" if value.strip().lower() == "null" else value.strip()


def rows_told(told: Told) -> list[tuple[str, ...]]:
    indexes = {int(path.split(".")[1]) for path in told if path.startswith(f"{LINES}.")}
    return [
        tuple(value_at(told, f"{LINES}.{index}.{cell}") for cell in CELLS)
        for index in sorted(indexes)
    ]


def longest_repeat(rows: list[tuple[str, ...]]) -> int:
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
    except (ValueError, KeyError, IndexError) as error:
        raise RefusedAnswerError(NO_FORM) from error
    if not any(value_at(told, path) for path in told if path != TITLE):
        raise RefusedAnswerError(EMPTY)
    if longest_repeat(rows) > MOST_REPEATS:
        raise RefusedAnswerError(LOOPS)
    return told


def probabilities(answer: Answer, told: Told) -> dict[str, list[float]]:
    content = str(answer["content"])
    tokens, overruled = answer["tokens"], answer["overruled"]
    assert isinstance(tokens, list) and isinstance(overruled, list)
    spans, at = [], 0
    for length, logprob in zip(tokens[::2], tokens[1::2], strict=True):
        spans.append((at, at + length, float(logprob)))
        at += length
    if at != len(content.encode()):
        raise StrayTokensError(f"{at} bytes of tokens for another answer")
    found = {}
    for path, (value, (start, end)) in told.items():
        first, last = (len(content[:cut].encode()) for cut in (start, end))
        quote = 0 if value is None else 1
        own = [lp for begin, stop, lp in spans if begin < last and stop > first]
        inside = [
            lp
            for begin, stop, lp in spans
            if begin < last - quote and stop > first + quote
        ]
        found[path] = [
            round(math.exp(min(inside, default=min(own))), 5),
            round(math.exp(statistics.fmean(inside or own)), 5),
            round(math.exp(own[0]), 5),
            len(inside),
            sum(first <= place < last for place in overruled),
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
        for path in told
        if (value := value_at(told, path))
    ]
    mapped = Mapped(*detect([Line(texts)]))
    features: dict[str, list[float]] = {}
    for asked, name in HEADER.items():
        order = range(len(pages))
        for page in reversed(order) if name in FROM_THE_LAST_PAGE else order:
            value = value_at(pages[page], asked)
            if asked in likely[page] and (value or name not in features):
                features[name] = likely[page][asked]
            if value:
                mapped.fields[name] = (value, [])
                break
    for told, chance in zip(pages, likely, strict=True):
        for index, cells in enumerate(rows_told(told)):
            row: dict[str, Read] = {
                name: (value, [])
                for name, value in zip(CELLS.values(), cells, strict=True)
                if value
            }
            if row:
                features.update(
                    {
                        f"lineItems.{len(mapped.rows)}.{name}": chance[path]
                        for asked, name in CELLS.items()
                        if (path := f"{LINES}.{index}.{asked}") in chance
                    }
                )
                mapped.rows.append(row)
    currency_of_total(mapped)
    return Reading(mapped, features)
