import re
import unicodedata
from dataclasses import dataclass

from fair_copy_batch.mapper.words import Line

LOOK_ALIKE = str.maketrans({"0": "O", "1": "I", "5": "S", "8": "B", "|": "I"})
APOSTROPHE = re.compile(r"(?<=\w)['\u2019](?=\w)")
SPLIT = re.compile(r"[^0-9A-Z]+")

LEXICON: dict[str, tuple[str, ...]] = {
    "total": (
        "GRAND TOTAL",
        "TOTAL DUE",
        "TOTAL AMOUNT",
        "INVOICE TOTAL",
        "TOTAL PAYABLE",
        "TOTAL INCL VAT",
        "TONG TIEN THANH TOAN",
        "TONG CONG TIEN THANH TOAN",
        "TONG CONG",
        "TONG TIEN",
        "TOTAL BAYAR",
        "TOTAL BELANJA",
        "TOTAL RP",
        "NET TOTAL",
        "DINE IN TOTAL",
        "TAKE AWAY TOTAL",
        "TOTAL",
        "TTL",
        "TL",
        "JUMLAH",
        "NETTO",
        "DUE",
    ),
    "amountDue": (
        "AMOUNT DUE",
        "DUE AMOUNT",
        "BALANCE DUE",
        "AMOUNT PAYABLE",
        "BALANCE",
    ),
    "subtotal": (
        "SUBTOTAL",
        "SUB TOTAL",
        "SUBTTL",
        "SUBTOT",
        "SUB TTL",
        "CONG TIEN HANG",
        "TOTAL BEFORE TAX",
        "TOTAL EXCL VAT",
        "NET SALES",
        "ITEMS TOTAL",
        "ITEM TOTAL",
        "GROSS TOTAL",
        "HARGA JUAL",
        "DPP",
    ),
    "discount": (
        "DISCOUNT",
        "DISC",
        "DISKON",
        "CHIET KHAU",
        "TOTAL DISCOUNT",
        "TOTAL DISC",
        "DISCOUNT TOTAL",
        "POTONGAN",
        "VOUCHER",
    ),
    "tax": (
        "TOTAL VAT",
        "TONG TIEN THUE GTGT",
        "TIEN THUE GTGT",
        "TIEN THUE",
        "THUE GTGT",
        "TAX AMOUNT",
        "VAT",
        "TAX",
        "PPN",
        "PAJAK RESTORAN",
        "PAJAK RESTO",
        "PAJAK REST",
        "P RESTO",
        "P REST",
        "PB I",
        "PBI",
        "PHR",
        "PAJAK",
        "GST",
    ),
    "taxRate": ("VAT RATE", "THUE SUAT GTGT", "THUE SUAT", "TAX RATE"),
    "serviceCharge": (
        "SERVICE CHARGE",
        "SERVI CHARGE",
        "SERV CHARGE",
        "S CHARGE",
        "SVC CHRG",
        "SVC CHG",
        "SC",
        "SVC CHARGE",
        "SERVICE",
        "SERVIS",
        "SVC",
        "SRV",
        "SERV",
    ),
    "rounding": ("ROUNDING", "PEMBULATAN", "ROUND"),
    "number": (
        "INVOICE NUMBER",
        "INVOICE NO",
        "INVOICE NR",
        "INVOICE ID",
        "INV NO",
        "RECEIPT NUMBER",
        "RECEIPT NO",
        "BILL NO",
        "RECEIPT",
        "NUMBER",
        "SO HOA DON",
        "SO",
    ),
    "series": ("KY HIEU", "SERIES"),
    "issueDate": (
        "INVOICE DATE",
        "DATE OF ISSUE",
        "ISSUE DATE",
        "ORDER DATE",
        "TAX POINT",
        "NGAY LAP",
        "DATE",
    ),
    "dueDate": ("DUE DATE", "PAYMENT DUE", "DUE BY", "HAN THANH TOAN"),
    "poNumber": (
        "YOUR ORDER",
        "ORDER NUMBER",
        "PO NUMBER",
        "PO NO",
        "PURCHASE ORDER NO",
        "ORDER NO",
        "ORDER REF",
        "YOUR REF",
    ),
    "period": ("SERVICE PERIOD", "BILLING PERIOD", "PERIOD"),
    "currency": ("CURRENCY", "DONG TIEN THANH TOAN", "LOAI TIEN"),
    "taxId": (
        "VAT REGISTRATION NO",
        "VAT REG NO",
        "VAT NUMBER",
        "VAT NO",
        "TAX ID",
        "TAX NO",
        "MA SO THUE",
        "MST",
        "NPWP",
        "GSTIN",
    ),
    "address": ("DIA CHI", "ADDRESS"),
    "buyer": (
        "BILL TO",
        "INVOICE TO",
        "SOLD TO",
        "CUSTOMER",
        "BUYER",
        "TEN DON VI",
        "DON VI MUA HANG",
        "HO TEN NGUOI MUA HANG",
    ),
    "supplier": ("TO SUPPLIER", "DON VI BAN HANG", "SELLER", "SUPPLIER"),
    "bankAccount": (
        "IBAN",
        "ACCOUNT NUMBER",
        "ACCOUNT NO",
        "SO TAI KHOAN",
        "TAI KHOAN",
    ),
    "none": (
        "TOTAL QTY",
        "TOTAL QUANTITY",
        "TOTAL ITEMS",
        "TOTAL ITEM",
        "TOTAL PAX",
        "JUMLAH ITEM",
        "JUMLAH BARANG",
        "NET AFTER DISCOUNT",
        "CASH",
        "CHANGE",
        "KEMBALI",
        "TUNAI",
        "CARD",
        "DEBIT",
        "CREDIT",
        "BAYAR",
        "SO TIEN VIET BANG CHU",
        "MA CUA CO QUAN THUE",
        "MA TRA CUU",
        "HINH THUC THANH TOAN",
        "TERMS",
        "VAT INCLUDED",
        "TAX INVOICE",
    ),
}
VIETNAMESE = {
    "TONG TIEN THANH TOAN",
    "TONG CONG TIEN THANH TOAN",
    "TONG CONG",
    "TONG TIEN",
    "CONG TIEN HANG",
    "CHIET KHAU",
    "TONG TIEN THUE GTGT",
    "TIEN THUE GTGT",
    "TIEN THUE",
    "THUE GTGT",
    "THUE SUAT GTGT",
    "THUE SUAT",
    "SO HOA DON",
    "SO",
    "KY HIEU",
    "NGAY LAP",
    "HAN THANH TOAN",
    "DONG TIEN THANH TOAN",
    "LOAI TIEN",
    "MA SO THUE",
    "DIA CHI",
    "TEN DON VI",
    "DON VI MUA HANG",
    "HO TEN NGUOI MUA HANG",
    "DON VI BAN HANG",
    "SO TAI KHOAN",
    "TAI KHOAN",
    "SO TIEN VIET BANG CHU",
    "MA CUA CO QUAN THUE",
    "MA TRA CUU",
    "HINH THUC THANH TOAN",
    "TEN HANG HOA DICH VU",
    "TEN HANG HOA",
    "SO LUONG",
    "DON GIA",
    "THANH TIEN",
    "DON VI TINH",
}
VOWELS = set("AEIOUY")
COLON_ONLY = {"SO", "MST", "NUMBER", "BALANCE", "SERV", "ROUND"}
NEEDS_NUMBER = {"SC", "TL", "DUE", "JUMLAH", "NETTO"}
FUZZY_FROM = 5
FUZZY_FIELDS = {
    "total",
    "amountDue",
    "subtotal",
    "discount",
    "tax",
    "serviceCharge",
    "rounding",
}
RANK = {
    "DUE": 0,
    "JUMLAH": 0,
    "NETTO": 0,
    "TL": 0,
    "TTL": 1,
    "GRAND TOTAL": 3,
    "TOTAL DUE": 3,
    "TOTAL AMOUNT": 3,
    "INVOICE TOTAL": 3,
    "TOTAL PAYABLE": 3,
    "TONG TIEN THANH TOAN": 3,
    "TONG CONG TIEN THANH TOAN": 3,
    "TOTAL BAYAR": 3,
    "TOTAL VAT": 4,
    "TONG TIEN THUE GTGT": 4,
    "TIEN THUE GTGT": 3,
}


def folded(text: str) -> str:
    text = APOSTROPHE.sub("", text.replace("#", " No "))
    plain = "".join(
        char
        for char in unicodedata.normalize(
            "NFKD", text.replace("đ", "d").replace("Đ", "D")
        )
        if not unicodedata.combining(char)
    )
    return plain.upper().translate(LOOK_ALIKE)


def tokens_of(text: str) -> list[str]:
    return [token for token in SPLIT.split(folded(text)) if token]


@dataclass(frozen=True)
class Phrase:
    field: str
    text: str
    tokens: tuple[str, ...]

    @property
    def rank(self) -> int:
        return RANK.get(self.text, 1 + len(self.tokens) // 3)


PHRASES = sorted(
    (
        Phrase(field, text, tuple(text.split()))
        for field, texts in LEXICON.items()
        for text in texts
    ),
    key=lambda phrase: -len(phrase.tokens),
)


@dataclass(frozen=True)
class Found:
    phrase: Phrase
    line: Line
    first: int
    last: int

    @property
    def field(self) -> str:
        return self.phrase.field

    @property
    def left(self) -> float:
        return self.line.words[self.first].left

    @property
    def right(self) -> float:
        return self.line.words[self.last].right


def word_tokens(line: Line) -> list[tuple[int, str]]:
    return [
        (index, token)
        for index, word in enumerate(line.words)
        for token in tokens_of(word.text)
    ]


def colon_after(line: Line, index: int) -> bool:
    word = line.words[index].text
    following = line.words[index + 1].text if index + 1 < len(line.words) else ""
    return word.rstrip().endswith(":") or following.startswith(":")


def labels_in(line: Line) -> list[Found]:
    return matched(line, PHRASES)


def near(one: str, other: str) -> bool:
    if one == other:
        return True
    if min(len(one), len(other)) < FUZZY_FROM - 1 or max(len(one), len(other)) < (
        FUZZY_FROM
    ):
        return False
    if abs(len(one) - len(other)) > 1:
        return False
    if len(one) == len(other):
        return sum(a != b for a, b in zip(one, other, strict=True)) <= 1
    longer, shorter = (one, other) if len(one) > len(other) else (other, one)
    return any(longer[:at] + longer[at + 1 :] == shorter for at in range(len(longer)))


def thinned(seen: str, whole: str) -> bool:
    if not seen:
        return False
    at = 0
    for letter in whole:
        if at < len(seen) and seen[at] == letter:
            at += 1
        elif letter not in VOWELS:
            return False
    return at == len(seen)


def same_phrase(window: tuple[str, ...], phrase: Phrase) -> bool:
    return window == phrase.tokens or (
        phrase.text in VIETNAMESE
        and len(window) == len(phrase.tokens)
        and all(map(thinned, window, phrase.tokens))
    )


def number_after(line: Line, index: int) -> bool:
    return any(
        any(char.isdigit() for char in word.text) for word in line.words[index + 1 :]
    )


def matched(line: Line, phrases: list[Phrase]) -> list[Found]:
    stream = word_tokens(line)
    taken = [False] * len(stream)
    found: list[Found] = []
    for phrase in phrases:
        size = len(phrase.tokens)
        for start in range(len(stream)):
            if any(taken[start : start + size]) or start + size > len(stream):
                continue
            window = tuple(token for _, token in stream[start : start + size])
            joined_one = stream[start][1] == "".join(phrase.tokens) and size > 1
            fuzzy = (
                size == 1
                and phrase.field in FUZZY_FIELDS
                and near(window[0], phrase.tokens[0])
                and number_after(line, stream[start][0])
            )
            if not same_phrase(window, phrase) and not joined_one and not fuzzy:
                continue
            span = 1 if joined_one else size
            if any(taken[start : start + span]):
                continue
            first = stream[start][0]
            last = stream[start + span - 1][0]
            whole_words = all(
                tokens_of(line.words[index].text)
                and set(tokens_of(line.words[index].text))
                <= {token for _, token in stream[start : start + span]}
                for index in range(first, last + 1)
            ) or (first == last and len(tokens_of(line.words[first].text)) == span)
            if not whole_words:
                continue
            if phrase.text in COLON_ONLY and not colon_after(line, last):
                continue
            if phrase.text in NEEDS_NUMBER and not number_after(line, last):
                continue
            for index in range(start, start + span):
                taken[index] = True
            found.append(Found(phrase, line, first, last))
    return sorted(found, key=lambda one: one.first)
