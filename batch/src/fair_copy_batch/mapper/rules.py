import re
from dataclasses import dataclass, field

from fair_copy_batch.mapper.labels import (
    Found,
    Phrase,
    colon_after,
    folded,
    labels_in,
    matched,
    tokens_of,
)
from fair_copy_batch.mapper.words import Line, Word, lines_of, typical_height

RULES_VERSION = 2
AMOUNTS = (
    "total",
    "amountDue",
    "subtotal",
    "discount",
    "tax",
    "serviceCharge",
    "rounding",
)
DATES = ("issueDate", "dueDate")
TEXTS = ("number", "series", "poNumber", "currency", "bankAccount")
CURRENCY_MARK = re.compile(
    r"^(?:£|\$|€|₫|đ|rp\.?|idr|vnd|usd|eur|gbp|inr|₹)$", re.IGNORECASE
)
LEADING_MARK = re.compile(
    r"^(?:£|\$|€|₹|rp\.?|idr|vnd|usd|eur|gbp|inr)\s*", re.IGNORECASE
)
TRAILING_MARK = re.compile(r"\s*(?:đ|₫|vnd|idr|eur|usd|gbp|inr|,-)$", re.IGNORECASE)
GROUPED = re.compile(r"\d{1,3}(?:[.,\s]\d{3})+(?:[.,]\d{1,2})?|\d{1,9}(?:[.,]\d{1,2})?")
DATED = re.compile(
    r"\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}[./-]\d{1,2}[./-]\d{1,2}|\d{1,2}:\d{2}"
)
MONTHS = (
    "JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|SEPT|OCT|NOV|DEC|JANUARY|FEBRUARY|MARCH|"
    "APRIL|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER"
)
WORDED_DATE = re.compile(
    rf"\b\d{{1,2}}(?:st|nd|rd|th)?[\s-]+(?:{MONTHS})[a-z]*\.?,?[\s-]+\d{{2,4}}\b"
    rf"|\b(?:{MONTHS})[a-z]*\.?\s+\d{{1,2}}(?:st|nd|rd|th)?,?\s+\d{{4}}\b",
    re.IGNORECASE,
)
NUMERIC_DATE = re.compile(
    r"\b(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}[./-]\d{1,2}[./-]\d{1,2})"
    r"(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?\b"
)
VIETNAMESE_DATE = re.compile(
    r"Ng\w{0,2}y\s+(\d{1,2})\s+th\w{0,2}ng\s+(\d{1,2})\s+n\w{0,2}m\s+(\d{4})",
    re.IGNORECASE,
)
VIETNAMESE_LETTERS = re.compile(r"[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]")
VIETNAMESE_WORDS = ("GTGT", "HOADON", "THANHTOAN", "MASOTHUE", "TONGCONG")
ENOUGH_LETTERS = 3
IBAN = re.compile(r"\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,3})?\b")
PERIOD_SPLIT = re.compile(r"\s+(?:to|-|\u2013|until|đến)\s+")
PAGE = re.compile(r"\b(?:page|trang)\s*\d+", re.IGNORECASE)
RATE = re.compile(r"^\(?\d{1,2}(?:[.,]\d{1,2})?\s*%\)?$")
QUANTITY = re.compile(r"^\d{1,4}(?:[.,]\d{1,3})?$")
TITLES = {"INVOICE", "TAXINVOICE", "RECEIPT", "PURCHASEORDER", "HOADON"}
STOP_WORDS = ("TEL", "PHONE", "FAX", "EMAIL", "WWW", "VAT", "MA SO THUE", "MST")
COLUMNS: dict[str, tuple[str, ...]] = {
    "description": (
        "DESCRIPTION",
        "ITEM DESCRIPTION",
        "ITEM",
        "ITEMS",
        "PRODUCT",
        "PARTICULARS",
        "TEN HANG HOA DICH VU",
        "TEN HANG HOA",
    ),
    "quantity": ("QTY", "QUANTITY", "SO LUONG"),
    "unitPrice": ("UNIT PRICE", "PRICE", "RATE", "DON GIA"),
    "taxRate": ("VAT RATE", "THUE SUAT GTGT", "THUE SUAT", "VAT", "TAX"),
    "discount": ("DISCOUNT",),
    "amount": ("AMOUNT", "LINE TOTAL", "THANH TIEN", "TOTAL"),
    "skip": ("DON VI TINH", "UNIT", "STT", "NO"),
}
COLUMN_PHRASES = sorted(
    (
        Phrase(name, text, tuple(text.split()))
        for name, texts in COLUMNS.items()
        for text in texts
    ),
    key=lambda phrase: -len(phrase.tokens),
)
ENDS_TABLE = {"subtotal", "total", "tax", "discount", "amountDue", "serviceCharge"}
MONEY_COLUMNS = {"unitPrice", "discount", "amount"}
COUNTED_COLUMNS = {"quantity", "unitPrice", "amount"}

Read = tuple[str, list[Word]]


@dataclass
class Mapped:
    kind: str
    locale: str | None
    country: str | None
    currency: str | None
    fields: dict[str, Read] = field(default_factory=dict)
    rows: list[dict[str, Read]] = field(default_factory=list)
    reasons: dict[str, str] = field(default_factory=dict)


def bare_amount(text: str) -> str | None:
    plain = text.strip().replace("\u2212", "-")
    if "%" in plain or DATED.search(plain) or not any(c.isdigit() for c in plain):
        return None
    plain = plain.strip("()").strip(STRAY).lstrip("-").strip()
    plain = LEADING_MARK.sub("", plain)
    plain = TRAILING_MARK.sub("", plain).strip().lstrip("-").strip()
    if not GROUPED.fullmatch(plain):
        return None
    digits = re.sub(r"\D", "", plain.split(".")[0] if "," in plain else plain)
    if len(re.sub(r"\D", "", plain)) > 12:
        return None
    if plain[0] == "0" and len(digits) >= 4 and not re.search(r"[.,]", plain):
        return None
    return plain


def is_amount(text: str) -> bool:
    return bare_amount(text) is not None


def chunks(words: list[Word]) -> list[tuple[int, int, str]]:
    found: list[tuple[int, int, str]] = []
    index = 0
    size = typical_height(words) or 0.01
    while index < len(words):
        best: tuple[int, int, str] | None = None
        for end in range(index, min(index + 3, len(words))):
            parts = words[index : end + 1]
            if end > index:
                gaps = [
                    parts[at + 1].left - parts[at].right for at in range(len(parts) - 1)
                ]
                if max(gaps) > 1.2 * size:
                    break
            text = "".join(
                part.text if at == 0 or part.text[:1] in ".," else f" {part.text}"
                for at, part in enumerate(parts)
            )
            if CURRENCY_MARK.match(parts[-1].text) and end > index:
                text = " ".join(part.text for part in parts)
            if is_amount(text) and not (
                len(parts) == 1 and CURRENCY_MARK.match(parts[0].text)
            ):
                best = (index, end, text)
        if best is None:
            index += 1
            continue
        found.append(best)
        index = best[1] + 1
    return found


STRAY = ".,*'·•"
MINUS = {"-", "(-)", "\u2212", "- "}


def money_on(words: list[Word]) -> list[Read]:
    found: list[Read] = []
    for first, last, text in chunks(words):
        if first > 0 and words[first - 1].text in MINUS:
            found.append(
                (f"{words[first - 1].text} {text}", words[first - 1 : last + 1])
            )
        else:
            found.append((text, words[first : last + 1]))
    return found


def labels_of(lines: list[Line]) -> list[Found]:
    return [found for line in lines for found in labels_in(line)]


def right_of(found: Found, labels: list[Found]) -> list[Word]:
    following = [
        other.first
        for other in labels
        if other.line is found.line and other.first > found.last
    ]
    end = min(following) if following else len(found.line.words)
    return [
        word
        for word in found.line.words[found.last + 1 : end]
        if word.text in MINUS or any(char.isalnum() for char in word.text)
    ]


def below(found: Found, lines: list[Line], labels: list[Found]) -> list[Word]:
    at = lines.index(found.line)
    height = (found.line.bottom - found.line.top) or 0.01
    neighbours = sorted(
        other.left
        for other in labels
        if other.line is found.line and other.left > found.left + 0.01
    )
    limit = neighbours[0] - 0.01 if neighbours else found.left + 0.3
    for line in lines[at + 1 : at + 3]:
        if line.page != found.line.page or line.top - found.line.bottom > 2.5 * height:
            break
        words = [word for word in line.words if found.left - 0.03 <= word.left < limit]
        if words:
            return words
    return []


def near_label(found: Found, words: list[Word], most: float = 0.15) -> list[Word]:
    return words if words and words[0].left - found.right <= most else []


def contiguous(words: list[Word]) -> list[Word]:
    if not words:
        return []
    kept = [words[0]]
    size = typical_height(words)
    for word in words[1:]:
        if word.left - kept[-1].right > 2.5 * size:
            break
        kept.append(word)
    return kept


def written_out(date: re.Match[str]) -> str:
    day, month, year = date.groups()
    return f"Ngày {day} tháng {month} năm {year}"


def date_in(words: list[Word]) -> Read | None:
    text = " ".join(word.text for word in words)
    vietnamese = VIETNAMESE_DATE.search(text)
    if vietnamese:
        return written_out(vietnamese), words
    for pattern in (WORDED_DATE, NUMERIC_DATE):
        match = pattern.search(text)
        if match:
            return match.group(0), words
    return None


def beside(found: Found, lines: list[Line], labels: list[Found]) -> Read | None:
    height = (found.line.bottom - found.line.top) or 0.01
    labelled = {id(other.line) for other in labels if other.line is not found.line}
    options: list[tuple[float, Read]] = []
    for line in lines:
        if line.page != found.line.page or line is found.line or id(line) in labelled:
            continue
        for text, words in money_on(line.words):
            away = abs(line.middle - found.line.middle)
            if away <= 1.3 * height and words[0].left > found.right - 0.02:
                options.append((away, (text, words)))
    return min(options, key=lambda option: option[0])[1] if options else None


def amount_value(found: Found, lines: list[Line], labels: list[Found]) -> Read | None:
    same = money_on(right_of(found, labels))
    if same:
        return same[-1]
    under = money_on(below(found, lines, labels))
    return under[0] if under else beside(found, lines, labels)


def text_value(found: Found, lines: list[Line], labels: list[Found]) -> Read | None:
    words = contiguous(right_of(found, labels)) or contiguous(
        below(found, lines, labels)
    )
    if not words:
        return None
    text = " ".join(word.text for word in words).strip(f" :#{STRAY}")
    return (text, words) if text else None


def date_value(found: Found, lines: list[Line], labels: list[Found]) -> Read | None:
    return date_in(right_of(found, labels)) or date_in(below(found, lines, labels))


def detect(lines: list[Line]) -> tuple[str, str | None, str | None, str | None]:
    text = " ".join(line.text for line in lines)
    squeezed = re.sub(r"\s", "", folded(text))
    kind = (
        "order"
        if "PURCHASEORDER" in squeezed
        else "invoice"
        if "INVOICE" in squeezed or "HOADON" in squeezed
        else "receipt"
    )
    tokens = set(tokens_of(text))
    if len(VIETNAMESE_LETTERS.findall(text.lower())) >= ENOUGH_LETTERS or any(
        word in squeezed for word in VIETNAMESE_WORDS
    ):
        return kind, "vi-VN", "VN", "VND"
    if "£" in text or "GBP" in tokens:
        return kind, "en-GB", "GB", "GBP"
    code = printed_currency(text)
    if code is not None:
        return kind, None, None, code
    cues = {"RP", "TUNAI", "KEMBALI", "PBI", "PPN", "PAJAK", "BAYAR", "DISKON"}
    grouped = re.findall(r"\b\d{1,3}(?:[.,]\d{3})+\b", text)
    if tokens & cues or (kind == "receipt" and grouped):
        return kind, "id-ID", "ID", "IDR"
    return kind, None, None, None


def clusters(line: Line) -> list[list[Word]]:
    found: list[list[Word]] = [[line.words[0]]]
    for word in line.words[1:]:
        if word.left - found[-1][-1].right > 0.05:
            found.append([word])
        else:
            found[-1].append(word)
    return found


def is_title(words: list[Word]) -> bool:
    text = re.sub(r"\s", "", folded(" ".join(word.text for word in words)))
    return text in TITLES or (
        len(words) <= 3 and text.endswith(("INVOICE", "RECEIPT", "ORDER"))
    )


def stops(line: Line) -> bool:
    text = folded(line.text)
    tokens = tokens_of(line.text)
    return (
        "@" in line.text
        or any(
            " ".join(tokens).startswith(stop) or stop in tokens for stop in STOP_WORDS
        )
        or bool(re.search(r"\b0\d{2,4}\s?\d{3}\s?\d{3,4}\b", line.text))
        or text.startswith("HTTP")
    )


def block_under(
    start: Line,
    lines: list[Line],
    left: float,
    right: float,
    most: int = 3,
    centred: bool = False,
) -> list[list[Word]]:
    found: list[list[Word]] = []
    at = lines.index(start)
    height = (start.bottom - start.top) or 0.01
    previous = start
    for line in lines[at + 1 :]:
        if line.page != start.page or line.top - previous.bottom > 1.8 * height:
            break
        within = [word for word in line.words if left - 0.05 <= word.left < right]
        near = (
            [
                cluster
                for cluster in clusters(Line(within))
                if centred or cluster[0].left <= left + 0.06
            ]
            if within
            else []
        )
        words = near[0] if near else []
        if not words:
            continue
        around = [word for word in line.words if left - 0.15 <= word.left < right]
        if stops(Line(around)) or labels_in(Line(words)) or header_of(line):
            break
        found.append(words)
        previous = line
        if len(found) >= most:
            break
    return found


LETTERHEAD_LETTERS = 4


def no_name(words: list[Word]) -> bool:
    text = " ".join(word.text for word in words)
    covered = {
        at
        for found in matched(Line(words), COLUMN_PHRASES)
        for at in range(found.first, found.last + 1)
    }
    return (
        "@" in text
        or "//" in text
        or text.lower().startswith("www.")
        or text.rstrip().endswith(":")
        or len(covered) == len(words)
    )


def first_letterhead(lines: list[Line]) -> tuple[Line, list[Word]] | None:
    options: list[tuple[Line, list[Word]]] = []
    for line in lines[:8]:
        for cluster in clusters(line):
            heads = [one for one in labels_in(Line(cluster)) if one.first == 0]
            if is_title(cluster) or heads or no_name(cluster):
                continue
            letters = sum(char.isalpha() for word in cluster for char in word.text)
            if letters >= LETTERHEAD_LETTERS:
                options.append((line, cluster))
    for line, cluster in options:
        if not any(char.isdigit() for word in cluster for char in word.text):
            return line, cluster
    return None


def assign(mapped: Mapped, name: str, found: Read | None, reason: str) -> None:
    if found is not None and name not in mapped.fields:
        mapped.fields[name] = found
        mapped.reasons[name] = reason


def parties(mapped: Mapped, lines: list[Line], labels: list[Found]) -> None:
    buyers = [one for one in labels if one.field == "buyer"]
    suppliers = [one for one in labels if one.field == "supplier"]
    buyer = buyers[0] if buyers else None
    supplier = suppliers[0] if suppliers else None
    head = first_letterhead(lines)
    letterhead_is_buyer = mapped.kind == "order" and supplier is not None
    if head is not None:
        line, cluster = head
        name = " ".join(word.text for word in cluster)
        role = "buyer" if letterhead_is_buyer else "supplier"
        assign(mapped, f"{role}Name", (name, cluster), "the letterhead's first line")
        if mapped.locale != "vi-VN":
            left = min(word.left for word in cluster)
            reach = 1.0 if mapped.kind == "receipt" else left + 0.45
            centred = mapped.kind == "receipt"
            block = block_under(line, lines, left, reach, centred=centred)
            if block:
                words = [word for part in block for word in part]
                assign(
                    mapped,
                    f"{role}Address",
                    (" ".join(word.text for word in words), words),
                    "the lines under the letterhead",
                )
    for found, role in [
        *((one, "buyer") for one in buyers),
        *((one, "supplier") for one in suppliers),
    ]:
        if mapped.reasons.get(f"{role}Name", "").startswith("the party"):
            continue
        words = contiguous(near_label(found, right_of(found, labels)))
        start = found.line
        if words:
            assign(
                mapped,
                f"{role}Name",
                (" ".join(word.text for word in words), words),
                "the party's label, same line",
            )
            left = min(found.left, words[0].left)
        else:
            block = block_under(found.line, lines, found.left, found.left + 0.4, most=1)
            if not block:
                continue
            assign(
                mapped,
                f"{role}Name",
                (" ".join(word.text for word in block[0]), block[0]),
                "the party's label, line below",
            )
            left = block[0][0].left
            start = next(line for line in lines if block[0][0] in line.words)
        if mapped.locale != "vi-VN":
            rest = block_under(start, lines, left, left + 0.4)
            if rest:
                flat = [word for part in rest for word in part]
                assign(
                    mapped,
                    f"{role}Address",
                    (" ".join(word.text for word in flat), flat),
                    "the lines under the party's name",
                )
    split_at = buyer.line.top if buyer is not None else 2.0
    split_page = buyer.line.page if buyer is not None else 99
    for found in labels:
        if found.field not in ("taxId", "address"):
            continue
        after = (found.line.page, found.line.top) >= (split_page, split_at) and (
            buyer is None or found.left > buyer.left - 0.2
        )
        if found.field == "taxId" and mapped.kind == "order":
            after = (
                not after if supplier is None else found.line.top < (supplier.line.top)
            )
        role = "buyer" if after else "supplier"
        name = f"{role}TaxId" if found.field == "taxId" else f"{role}Address"
        value = text_value(found, lines, labels)
        if found.field == "address":
            words = contiguous(right_of(found, labels))
            if words:
                left = min(found.left, words[0].left)
                block = block_under(found.line, lines, left, left + 0.45, most=2)
                words = words + [word for part in block for word in part]
                value = (" ".join(word.text for word in words), words)
        guessed = mapped.reasons.get(name, "").startswith("the lines under")
        named = found.field == "address" and colon_after(found.line, found.last)
        if value is not None and guessed and named:
            del mapped.fields[name]
        assign(mapped, name, value, f"the label {found.phrase.text}")


def header_fields(mapped: Mapped, lines: list[Line], labels: list[Found]) -> None:
    ranked = sorted(
        labels,
        key=lambda one: (
            -one.phrase.rank,
            -lines.index(one.line) if one.field == "total" else lines.index(one.line),
        ),
    )
    for found in ranked:
        name = found.field
        if name in AMOUNTS:
            assign(
                mapped,
                name,
                amount_value(found, lines, labels),
                f"the label {found.phrase.text}",
            )
        elif name in DATES:
            assign(
                mapped,
                name,
                date_value(found, lines, labels),
                f"the label {found.phrase.text}",
            )
        elif name in TEXTS:
            value = text_value(found, lines, labels)
            if name == "currency" and value is not None:
                value = (value[0].split()[0].strip(STRAY), value[1][:1])
            assign(mapped, name, value, f"the label {found.phrase.text}")
        elif name == "taxRate":
            words = right_of(found, labels) or below(found, lines, labels)
            rate = next((word for word in words if RATE.match(word.text)), None)
            assign(
                mapped,
                name,
                (rate.text, [rate]) if rate else None,
                f"the label {found.phrase.text}",
            )
        elif name == "period":
            value = text_value(found, lines, labels)
            if value is not None:
                ends = PERIOD_SPLIT.split(value[0], maxsplit=1)
                if len(ends) == 2:
                    assign(
                        mapped, "periodStart", (ends[0], value[1]), "the label period"
                    )
                    assign(mapped, "periodEnd", (ends[1], value[1]), "the label period")
    if "issueDate" not in mapped.fields:
        for line in lines:
            worded = VIETNAMESE_DATE.search(line.text)
            if worded:
                assign(
                    mapped,
                    "issueDate",
                    (written_out(worded), line.words),
                    "a date in words",
                )
                break
    if "taxRate" not in mapped.fields:
        rates = {
            word.text
            for found in labels
            if found.field == "tax"
            for word in right_of(found, labels)
            if RATE.match(word.text)
        }
        if len(rates) == 1:
            only = rates.pop()
            placed = next(
                word
                for found in labels
                if found.field == "tax"
                for word in right_of(found, labels)
                if word.text == only
            )
            assign(mapped, "taxRate", (only, [placed]), "the one rate on the tax lines")


@dataclass
class Column:
    name: str
    left: float
    right: float

    @property
    def centre(self) -> float:
        return (self.left + self.right) / 2


def header_of(line: Line) -> list[Column]:
    if any(char.isdigit() for word in line.words for char in word.text):
        return []
    found = matched(line, COLUMN_PHRASES)
    names = {one.field for one in found}
    if len(names - {"skip"}) < 2 or not (
        "description" in names or {"quantity", "amount"} <= names
    ):
        return []
    return sorted(
        (Column(one.field, one.left, one.right) for one in found),
        key=lambda column: column.left,
    )


def stacked(band: list[Line]) -> Line:
    row = {id(word): at for at, line in enumerate(band) for word in line.words}
    columns: list[list[Word]] = []
    for word in sorted(
        (word for line in band for word in line.words), key=lambda one: one.left
    ):
        if columns and word.left < max(one.right for one in columns[-1]) + 0.005:
            columns[-1].append(word)
        else:
            columns.append([word])
    ordered = [
        word
        for column in columns
        for word in sorted(column, key=lambda one: (row[id(one)], one.left))
    ]
    return Line(ordered)


def numeric_line(line: Line) -> bool:
    return any(is_amount(word.text) or RATE.match(word.text) for word in line.words)


def header_band(lines: list[Line], at: int) -> tuple[list[Column], set[int]]:
    line = lines[at]
    if numeric_line(line) or not matched(line, COLUMN_PHRASES):
        return [], set()
    height = (line.bottom - line.top) or 0.01
    band = [at]
    for step in (-1, 1):
        other = at + step
        if (
            0 <= other < len(lines)
            and lines[other].page == line.page
            and not numeric_line(lines[other])
            and max(
                lines[other].top - line.bottom,
                line.top - lines[other].bottom,
            )
            < 0.6 * height
        ):
            band.append(other)
    alone = header_of(line)
    merged = header_of(stacked([lines[one] for one in sorted(band)]))
    if len({one.name for one in merged}) > len({one.name for one in alone}):
        return merged, set(band)
    return alone, {at} if alone else set()


def column_of(word: Word, columns: list[Column]) -> str:
    bounds = [
        columns[at].right + 0.01
        if columns[at].name == "skip"
        else columns[at + 1].left - 0.02
        if columns[at].name == "description"
        else (columns[at].right + columns[at + 1].left) / 2
        for at in range(len(columns) - 1)
    ]
    for at, bound in enumerate(bounds):
        if word.centre < bound:
            return columns[at].name
    return columns[-1].name


def filled(cells: dict[str, list[Word]]) -> set[str]:
    return {
        name
        for name, words in cells.items()
        if (name in MONEY_COLUMNS and money_on(words))
        or (name == "quantity" and any(QUANTITY.match(word.text) for word in words))
        or (name == "taxRate" and any(RATE.match(word.text) for word in words))
    }


def is_item(cells: dict[str, list[Word]]) -> bool:
    return (
        any(lettered(word) for word in cells.get("description", []))
        and len(filled(cells) & COUNTED_COLUMNS) >= 2
    )


def sums_up(cells: dict[str, list[Word]]) -> bool:
    return "amount" in filled(cells) and any(
        lettered(word)
        for name in ("quantity", "unitPrice")
        for word in cells.get(name, [])
        if sum(char.isalpha() for char in word.text) >= 3
    )


FAR_ROWS = 6


def table_rows(
    mapped: Mapped, lines: list[Line], labels: list[Found]
) -> tuple[bool, set[int]]:
    ends = {id(found.line) for found in labels if found.field in ENDS_TABLE}
    taken: set[int] = set()
    columns: list[Column] = []
    rows: list[dict[str, list[Word]]] = []
    seen_header = False
    used: set[int] = set()
    previous: Line | None = None
    for at, line in enumerate(lines):
        if at in used:
            continue
        header, band = header_band(lines, at)
        if header:
            columns = header
            used |= band
            seen_header = True
            previous = None
            continue
        if not columns:
            continue
        cells: dict[str, list[Word]] = {}
        for word in line.words:
            cells.setdefault(column_of(word, columns), []).append(word)
        apart = previous is not None and (
            line.page != previous.page
            or line.top - previous.bottom > FAR_ROWS * (previous.bottom - previous.top)
        )
        if not is_item(cells) and (id(line) in ends or sums_up(cells) or apart):
            columns = []
            continue
        if any(word.text == "=" for word in line.words) or PAGE.search(line.text):
            continue
        given = filled(cells)
        numeric = "amount" in given or len(given) >= 2
        near = previous is not None and (
            line.page == previous.page
            and line.top - previous.bottom < 0.6 * (previous.bottom - previous.top)
        )
        if numeric:
            rows.append(cells)
            taken.add(id(line))
            previous = line
        elif (
            rows
            and near
            and "description" in cells
            and set(cells) <= {"description", "skip"}
        ):
            rows[-1].setdefault("description", []).extend(cells["description"])
            taken.add(id(line))
            previous = line
    for cells in rows:
        row: dict[str, Read] = {}
        for name, words in cells.items():
            if name == "skip":
                continue
            if name == "description":
                row[name] = (" ".join(word.text for word in words), words)
            elif name in ("taxRate",):
                rate = next((word for word in words if RATE.match(word.text)), None)
                if rate is not None:
                    row[name] = (rate.text, [rate])
            elif name == "quantity":
                value = next(
                    (word for word in words if QUANTITY.match(word.text)), None
                )
                if value is not None:
                    row[name] = (value.text, [value])
            else:
                money = money_on(words)
                if money:
                    row[name] = money[-1]
        if row:
            mapped.rows.append(row)
    return seen_header, taken


def number_of(text: str) -> float | None:
    plain = bare_amount(text)
    if plain is None:
        return None
    match = re.fullmatch(r"(.*?)(?:[.,](\d{1,2}))?", plain)
    if match is None:
        return None
    whole = re.sub(r"\D", "", match.group(1) or "")
    decimals = match.group(2) or ""
    return float(f"{whole or 0}.{decimals or 0}")


def times_gives(quantity: str, unit: str, amount: str) -> bool:
    counted = number_of(quantity.lower().rstrip("x"))
    price = number_of(unit)
    total = number_of(amount)
    if counted is None or price is None or total is None:
        return False
    return abs(counted * price - total) <= max(1.0, 0.01 * abs(total))


COUNTED = re.compile(r"^(\d{1,3})(?:[.,]00)?\s*[xX]?$")


COUNT_MARK = re.compile(r"^(?:[xX@]\d*|\d+[xX]|@.*)$")


def lettered(word: Word) -> bool:
    return any(char.isalpha() for char in word.text) and not COUNT_MARK.match(word.text)


def spaced_last(words: list[Word]) -> bool:
    if len(words) < 2:
        return False
    gaps = sorted(words[at + 1].left - words[at].right for at in range(len(words) - 1))
    usual = gaps[(len(gaps) - 1) // 2] if len(gaps) > 1 else 0.01
    return words[-1].left - words[-2].right > max(2.5 * usual, 0.03)


ALSO_SOLD = {"serviceCharge", "tax", "discount"}


def item_end(lines: list[Line], labels: list[Found]) -> int:
    ends = []
    for found in labels:
        at = lines.index(found.line)
        leads = found.first == 0 or not any(
            map(lettered, found.line.words[: found.first])
        )
        if (found.field == "none" and found.first == 0) or (
            found.field in ENDS_TABLE
            and (
                leads
                or (found.field not in ALSO_SOLD and money_on(right_of(found, labels)))
            )
        ):
            ends.append(at)
    return min(ends) if ends else len(lines)


def counted_words(words: list[Word]) -> tuple[str, list[Word]] | None:
    for at, word in enumerate(words):
        text = word.text.lower()
        glued = re.fullmatch(r"x?(\d{1,3})x?", text)
        beside_x = (at > 0 and words[at - 1].text.lower() == "x") or (
            at + 1 < len(words) and words[at + 1].text.lower() == "x"
        )
        if glued and (text != glued.group(1) or beside_x):
            return glued.group(1), [word]
    return None


def numbers_row(words: list[Word]) -> dict[str, Read] | None:
    money = money_on(words)
    if not money:
        return None
    counted = counted_words(words)
    if counted is None and len(money) >= 2 and COUNTED.match(words[0].text):
        counted = (words[0].text, [words[0]])
        money = money_on(words[1:])
    if counted is None or not money:
        return None
    others = [one for one in money if counted[1][0] not in one[1]]
    if not others:
        return None
    if len(others) == 1:
        return {"quantity": counted, "amount": others[0]}
    unit, amount = (
        (others[0], others[-1])
        if times_gives(counted[0], others[0][0], others[-1][0])
        else (others[-2], others[-1])
    )
    return {"quantity": counted, "unitPrice": unit, "amount": amount}


AT_PRICE = re.compile(r"^@\d")


def counted_alone(words: list[Word]) -> tuple[str, list[Word]] | None:
    if len(words) == 1 and COUNTED.match(words[0].text):
        return words[0].text.rstrip("xX"), [words[0]]
    return None


def receipt_rows(mapped: Mapped, lines: list[Line], labels: list[Found]) -> set[int]:
    last = item_end(lines, labels)
    taken: set[int] = set()
    starts = [
        lines.index(found.line)
        for found in labels
        if found.field in ("number", "issueDate", "taxId")
        and lines.index(found.line) < last
    ]
    first = max(starts) + 1 if starts else 0
    name: Line | None = None
    pending: dict[str, Read] | None = None
    for line in lines[first:last]:
        marked = next((word for word in line.words if AT_PRICE.match(word.text)), None)
        price = (marked.text[1:], [marked]) if marked is not None else None
        words = [word for word in line.words if word is not marked]
        money = chunks(words)
        letters = any(lettered(word) for word in words)
        if price is not None and not letters and len(words) <= 2:
            counted = counted_words(words) or counted_alone(words)
            if mapped.rows and "unitPrice" not in mapped.rows[-1]:
                mapped.rows[-1]["unitPrice"] = price
                if counted is not None:
                    mapped.rows[-1].setdefault("quantity", counted)
                taken.add(id(line))
                continue
        if not money:
            name = line if letters else None
            continue
        if not letters:
            row = numbers_row(words)
            if row is not None:
                taken.add(id(line))
                if price is not None:
                    row["unitPrice"] = price
            if row is not None and name is not None:
                row["description"] = (name.text, name.words)
                mapped.rows.append(row)
                name = None
            elif row is not None and mapped.rows and "quantity" not in mapped.rows[-1]:
                mapped.rows[-1]["quantity"] = row["quantity"]
                mapped.rows[-1]["unitPrice"] = row.get("unitPrice", row["amount"])
            elif row is not None:
                pending = row
            continue
        name = None
        final = money[-1]
        found: dict[str, Read] = {"amount": (final[2], words[final[0] : final[1] + 1])}
        if price is not None:
            found["unitPrice"] = price
        rest = words[: final[0]]
        quantity: str | None = None
        if (
            len(rest) > 1
            and COUNTED.match(rest[0].text)
            and any(lettered(word) for word in rest[1:])
        ):
            quantity = rest[0].text
            found["quantity"] = (quantity.rstrip("xX"), [rest[0]])
            rest = rest[1:]
            if rest and rest[0].text.lower() == "x":
                rest = rest[1:]
        priced = chunks(rest)
        if priced and priced[-1][1] == len(rest) - 1:
            unit = priced[-1]
            before = rest[: unit[0]]
            if quantity is None and before and COUNTED.match(before[-1].text):
                quantity = before[-1].text
                found["quantity"] = (quantity.rstrip("xX"), [before[-1]])
                before = before[:-1]
            if quantity is not None and times_gives(quantity, unit[2], final[2]):
                found["unitPrice"] = (unit[2], rest[unit[0] : unit[1] + 1])
                rest = before
            elif quantity is not None and len(before) < unit[0]:
                rest = before
        if (
            quantity is None
            and spaced_last(rest)
            and COUNTED.match(rest[-1].text)
            and any(lettered(word) for word in rest[:-1])
        ):
            found["quantity"] = (rest[-1].text.rstrip("xX"), [rest[-1]])
            rest = rest[:-1]
        described = rest[1:] if rest and rest[0].text.lower() in ("x", "@") else rest
        if described:
            found["description"] = (
                " ".join(word.text for word in described),
                described,
            )
        if pending is not None and "quantity" not in found:
            found["quantity"] = pending["quantity"]
            found.setdefault("unitPrice", pending.get("unitPrice", pending["amount"]))
        pending = None
        taken.add(id(line))
        mapped.rows.append(found)
    return taken


def printed_currency(text: str) -> str | None:
    for mark, code in (("£", "GBP"), ("€", "EUR"), ("₹", "INR"), ("$", "USD")):
        if mark in text:
            return code
    for code in ("EUR", "USD", "INR", "GBP"):
        if re.search(rf"(?<![A-Za-z]){code}(?![A-Za-z])", text):
            return code
    return None


def currency_of_total(mapped: Mapped) -> None:
    if mapped.locale is not None:
        return
    for name in ("total", "amountDue", "subtotal"):
        found = mapped.fields.get(name)
        code = printed_currency(found[0]) if found else None
        if code is not None:
            mapped.currency = code
            return


def bank_by_shape(mapped: Mapped, lines: list[Line]) -> None:
    if "bankAccount" in mapped.fields:
        return
    for line in lines:
        shape = IBAN.search(line.text)
        if shape and sum(char.isdigit() for char in shape.group(0)) >= 10:
            words = [word for word in line.words if word.text in shape.group(0)]
            assign(mapped, "bankAccount", (shape.group(0), words), "an IBAN's shape")
            return


def totals_agree(mapped: Mapped, lines: list[Line], labels: list[Found]) -> None:
    if "total" not in mapped.fields and "amountDue" in mapped.fields:
        assign(mapped, "total", mapped.fields["amountDue"], "the amount due")
    chosen = mapped.reasons.get("total", "")
    if "subtotal" not in mapped.fields and "GRAND TOTAL" in chosen:
        for found in labels:
            if found.field == "total" and found.phrase.text == "TOTAL":
                assign(
                    mapped,
                    "subtotal",
                    amount_value(found, lines, labels),
                    "the total before the grand total",
                )
                break


def mapped_words(words: list[Word]) -> Mapped:
    lines = lines_of(words)
    if not lines:
        return Mapped("receipt", None, None, None)
    kind, locale, country, currency = detect(lines)
    mapped = Mapped(kind, locale, country, currency)
    labels = [
        found for line in lines if not header_of(line) for found in labels_in(line)
    ]
    seen_header, taken = table_rows(mapped, lines, labels)
    if not seen_header:
        taken = receipt_rows(mapped, lines, labels)
    labels = [found for found in labels if id(found.line) not in taken]
    header_fields(mapped, lines, labels)
    totals_agree(mapped, lines, labels)
    currency_of_total(mapped)
    bank_by_shape(mapped, lines)
    parties(mapped, lines, labels)
    return mapped


def nearest_number(words: list[Word]) -> Mapped:
    lines = lines_of(words)
    if not lines:
        return Mapped("receipt", None, None, None)
    kind, locale, country, currency = detect(lines)
    mapped = Mapped(kind, locale, country, currency)
    numbers = [word for word in words if any(char.isdigit() for char in word.text)]
    for found in labels_of(lines):
        names = {
            "taxId": "supplierTaxId",
            "period": "periodStart",
        }
        name = names.get(found.field, found.field)
        if name in ("none", "buyer", "supplier", "address") or name in mapped.fields:
            continue
        label = found.line.words[found.last]
        candidates = [
            word for word in numbers if word not in found.line.words[: found.last + 1]
        ]
        if not candidates:
            continue
        best = min(
            candidates,
            key=lambda word: (
                (word.centre - label.right) ** 2 + (word.middle - label.middle) ** 2
            ),
        )
        mapped.fields[name] = (best.text, [best])
        mapped.reasons[name] = "the nearest number"
    return mapped
