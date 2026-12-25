import re
from dataclasses import dataclass
from statistics import median

from fair_copy_batch.spike.amounts import amounts_in

RULES_VERSION = 1

KEYWORDS = {
    "subtotal": ("SUBTOTAL", "SUBTTL", "SUBTOT"),
    "tax": ("TAX", "PAJAK", "PPN", "PB1", "VAT"),
    "service": ("SERVICE", "SERVIC", "SVC", "SERVIS"),
    "total": ("GRANDTOTAL", "TOTAL", "TTL"),
}
NOT_TOTAL = (
    "SUBTOTAL",
    "SUBTTL",
    "SUBTOT",
    "TOTALITEM",
    "TOTALQTY",
    "TOTALDISC",
    "TOTALPAX",
)


@dataclass(frozen=True)
class OcrLine:
    text: str
    score: float
    box: tuple[float, float, float, float]


@dataclass(frozen=True)
class Row:
    lines: tuple[OcrLine, ...]

    @property
    def compact(self) -> str:
        return re.sub(
            r"[^A-Z0-9]", "", " ".join(line.text for line in self.lines).upper()
        )

    def amounts(self) -> list[tuple[int, float]]:
        return [
            (amount, line.score)
            for line in self.lines
            for amount in amounts_in(line.text)
        ]


@dataclass(frozen=True)
class Reading:
    amount: int | None
    score: float | None
    rule: str


def rows_of(lines: list[OcrLine]) -> list[Row]:
    if not lines:
        return []
    height = median(line.box[3] - line.box[1] for line in lines) or 1.0
    ordered = sorted(lines, key=lambda line: (line.box[1] + line.box[3]) / 2)
    rows: list[list[OcrLine]] = []
    for line in ordered:
        centre = (line.box[1] + line.box[3]) / 2
        if rows and abs(centre - row_centre(rows[-1])) <= height / 2:
            rows[-1].append(line)
        else:
            rows.append([line])
    return [Row(tuple(sorted(row, key=lambda line: line.box[0]))) for row in rows]


def row_centre(row: list[OcrLine]) -> float:
    return sum((line.box[1] + line.box[3]) / 2 for line in row) / len(row)


def matches(field: str, row: Row) -> bool:
    compact = row.compact
    if field == "total" and any(word in compact for word in NOT_TOTAL):
        return False
    return any(word in compact for word in KEYWORDS[field])


def keyword_rows(field: str, rows: list[Row]) -> list[int]:
    return [index for index, row in enumerate(rows) if matches(field, row)]


def read_field(field: str, rows: list[Row]) -> Reading:
    for index in keyword_rows(field, rows):
        amounts = rows[index].amounts()
        if amounts:
            amount, score = amounts[-1]
            return Reading(amount, score, "same-row")
        if index + 1 < len(rows) and not any(
            matches(other, rows[index + 1]) for other in KEYWORDS
        ):
            below = rows[index + 1].amounts()
            if below:
                amount, score = below[-1]
                return Reading(amount, score, "row-below")
    return Reading(
        None, None, "no-keyword" if not keyword_rows(field, rows) else "no-amount"
    )


def read_receipt(lines: list[OcrLine]) -> dict[str, Reading]:
    rows = rows_of(lines)
    return {field: read_field(field, rows) for field in KEYWORDS}


def keyword_amounts(field: str, lines: list[OcrLine]) -> set[int]:
    rows = rows_of(lines)
    return {
        amount
        for index in keyword_rows(field, rows)
        for amount, _ in rows[index].amounts()
    }


def all_amounts(lines: list[OcrLine]) -> set[int]:
    return {amount for line in lines for amount in amounts_in(line.text)}
