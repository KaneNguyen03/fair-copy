import re
from dataclasses import dataclass
from statistics import median

from fair_copy_batch.spike.amounts import amounts_in

RULES_VERSION = 2

KEYWORDS = {
    "subtotal": ("SUBTOTAL", "SUBTTL", "SUBTOT"),
    "tax": ("TAX", "PAJAK", "PPN", "PB1", "VAT"),
    "service": ("SERVICE", "SERVIC", "SERVIS", "SERV", "SVC", "SRV"),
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
PAYMENT = ("CASH", "TUNAI", "CHANGE", "KEMBALI", "DEBIT", "CREDIT", "CARD", "BAYAR")
CONFUSABLE = {"O": "[O0Q]", "I": "[I1L]", "L": "[L1I]", "S": "[S5]", "B": "[B8]"}


def pattern(word: str) -> re.Pattern[str]:
    return re.compile("".join(CONFUSABLE.get(letter, letter) for letter in word))


PATTERNS = {field: tuple(map(pattern, words)) for field, words in KEYWORDS.items()}
NOT_TOTAL_PATTERNS = tuple(map(pattern, NOT_TOTAL))
PAYMENT_PATTERNS = tuple(map(pattern, PAYMENT))


@dataclass(frozen=True)
class OcrLine:
    text: str
    score: float
    box: tuple[float, float, float, float]

    @property
    def centre(self) -> float:
        return (self.box[1] + self.box[3]) / 2


def compact(text: str) -> str:
    return re.sub(r"[^A-Z0-9]", "", text.upper())


def holds(patterns: tuple[re.Pattern[str], ...], text: str) -> bool:
    squeezed = compact(text)
    return any(found.search(squeezed) for found in patterns)


@dataclass(frozen=True)
class Row:
    lines: tuple[OcrLine, ...]

    @property
    def text(self) -> str:
        return " ".join(line.text for line in self.lines)

    def anchor(self, field: str) -> OcrLine:
        return next(
            (line for line in self.lines if holds(PATTERNS[field], line.text)),
            self.lines[0],
        )

    def amounts(self, near: OcrLine | None = None) -> list[tuple[int, float]]:
        found = [
            (
                abs(line.centre - near.centre) if near else 0.0,
                -line.box[0],
                amount,
                line.score,
            )
            for line in self.lines
            for amount in amounts_in(line.text)
        ]
        return [(amount, score) for _, _, amount, score in sorted(found)]


@dataclass(frozen=True)
class Reading:
    amount: int | None
    score: float | None
    rule: str


def rows_of(lines: list[OcrLine]) -> list[Row]:
    if not lines:
        return []
    height = median(line.box[3] - line.box[1] for line in lines) or 1.0
    rows: list[list[OcrLine]] = []
    for line in sorted(lines, key=lambda line: line.centre):
        if rows and abs(line.centre - row_centre(rows[-1])) <= height / 2:
            rows[-1].append(line)
        else:
            rows.append([line])
    return [Row(tuple(sorted(row, key=lambda line: line.box[0]))) for row in rows]


def row_centre(row: list[OcrLine]) -> float:
    return sum(line.centre for line in row) / len(row)


def matches(field: str, row: Row) -> bool:
    if field == "total" and holds(NOT_TOTAL_PATTERNS, row.text):
        return False
    return holds(PATTERNS[field], row.text)


def keyword_rows(field: str, rows: list[Row]) -> list[int]:
    return [index for index, row in enumerate(rows) if matches(field, row)]


def candidates(field: str, rows: list[Row]) -> list[tuple[int, float, str]]:
    found = []
    for index in keyword_rows(field, rows):
        row = rows[index]
        amounts = row.amounts(row.anchor(field))
        if amounts:
            found.append((*amounts[0], "same-row"))
            continue
        below = rows[index + 1] if index + 1 < len(rows) else None
        if below and not any(matches(other, below) for other in KEYWORDS):
            amounts = below.amounts()
            if amounts:
                found.append((*amounts[0], "row-below"))
    return found


def largest_unlabelled(rows: list[Row]) -> Reading:
    found = [
        (amount, score)
        for row in rows
        if not holds(PAYMENT_PATTERNS, row.text)
        for amount, score in row.amounts()
    ]
    if not found:
        return Reading(None, None, "no-keyword")
    amount, score = max(found)
    return Reading(amount, score, "largest-amount")


def read_field(field: str, rows: list[Row]) -> Reading:
    found = candidates(field, rows)
    if found:
        amount, score, rule = max(found) if field == "total" else found[0]
        return Reading(amount, score, rule)
    if field == "total" and not keyword_rows(field, rows):
        return largest_unlabelled(rows)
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
