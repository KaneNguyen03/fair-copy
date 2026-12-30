import json
import math
import re
from dataclasses import dataclass

from fair_copy_batch.mapper.rules import (
    PERIOD_SPLIT,
    Mapped,
    Read,
    currency_of_total,
    detect,
)
from fair_copy_batch.mapper.words import Line, Word
from fair_copy_batch.vision.form import AMOUNTS, CELLS, DETAILS, PARTIES, PARTY, PERIOD

Answer = dict[str, object]
Span = tuple[int, int]
Told = dict[str, tuple[str | None, Span]]
Given = dict[str, tuple[str, str]]

CUT_OFF = "the answer was cut off at the limit"
LOOPS = "the answer repeats one line over and over"
NO_FORM = "the answer is not the form"
EMPTY = "the answer is empty"
REFUSALS = (CUT_OFF, LOOPS, NO_FORM, EMPTY)
MOST_REPEATS = 8
PERCENT = re.compile(r"\d{1,2}(?:[.,]\d{1,2})?\s*%")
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


def value_at(told: Told, path: str) -> str:
    value = (told[path][0] if path in told else None) or ""
    return "" if value.strip().lower() == "null" else value.strip()


def within(told: Told, name: str) -> list[int]:
    return sorted(
        {int(path.split(".")[1]) for path in told if path.startswith(f"{name}.")}
    )


def header_told(told: Told) -> Given:
    found: Given = {}

    def give(name: str, path: str) -> None:
        text = value_at(told, path)
        if text or name not in found:
            found[name] = (text, path)

    for party in PARTIES:
        for part, name in PARTY.items():
            give(f"{party}{name}", f"{party}.{part}")
    slots = [(asked, name) for asked, name in (*DETAILS.items(), *AMOUNTS.items())]
    for asked, name in slots:
        if asked in told:
            give(name, asked)
    if PERIOD in told:
        found.update(period_told(told, PERIOD))
    for index in reversed(within(told, "details")):
        asked = value_at(told, f"details.{index}.field")
        path = f"details.{index}.value"
        if asked == PERIOD:
            found.update(period_told(told, path))
        elif asked in DETAILS:
            give(DETAILS[asked], path)
    rates = set()
    for index in within(told, "amounts"):
        asked = value_at(told, f"amounts.{index}.field")
        if asked in AMOUNTS:
            give(AMOUNTS[asked], f"amounts.{index}.value")
        if asked in ("tax", "tax_rate"):
            label = f"amounts.{index}.label"
            rates |= {(rate, label) for rate in PERCENT.findall(value_at(told, label))}
    if "taxRate" not in found and len({rate for rate, _ in rates}) == 1:
        found["taxRate"] = next(iter(rates))
    return found


def period_told(told: Told, path: str) -> Given:
    ends = PERIOD_SPLIT.split(value_at(told, path))
    return (
        {"periodStart": (ends[0], path), "periodEnd": (ends[1], path)}
        if len(ends) == 2
        else {}
    )


def rows_told(told: Told) -> list[Given]:
    rows = [
        {
            name: (value_at(told, path), path)
            for cell, name in CELLS.items()
            if (path := f"lines.{index}.{cell}") in told
        }
        for index in within(told, "lines")
    ]
    columns = [
        value_at(told, f"columns.{index}.field") for index in within(told, "columns")
    ]
    return rows + [
        {
            CELLS[column]: (value_at(told, path), path)
            for at, column in enumerate(columns)
            if column in CELLS and (path := f"rows.{index}.{at}") in told
        }
        for index in within(told, "rows")
    ]


def longest_repeat(rows: list[list[str]]) -> int:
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
    if not any(value_at(told, path) for path in told):
        raise RefusedAnswerError(EMPTY)
    if (
        longest_repeat([[text for text, _ in row.values()] for row in rows])
        > MOST_REPEATS
    ):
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
        for path in told
        if (value := value_at(told, path))
    ]
    mapped = Mapped(*detect([Line(texts)]))
    features: dict[str, list[float]] = {}
    for told, chance in zip(pages, likely, strict=True):
        for name, (value, path) in header_told(told).items():
            last = name in AMOUNTS.values()
            if value and (last or name not in mapped.fields):
                mapped.fields[name] = (value, [])
                features[name] = chance[path]
            features.setdefault(name, chance[path])
        for cells in rows_told(told):
            row: dict[str, Read] = {
                name: (value, []) for name, (value, _) in cells.items() if value
            }
            if row:
                at = f"lineItems.{len(mapped.rows)}"
                features.update(
                    {f"{at}.{name}": chance[path] for name, (_, path) in cells.items()}
                )
                mapped.rows.append(row)
    currency_of_total(mapped)
    return Reading(mapped, features)
