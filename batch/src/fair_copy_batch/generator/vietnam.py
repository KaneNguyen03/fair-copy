import random
from dataclasses import dataclass
from datetime import date, timedelta
from fractions import Fraction

from fair_copy_batch.generator.draw import FIRST_ISSUE, ISSUE_DAYS, half_up
from fair_copy_batch.generator.pools import ACCENTS, SPLITS
from fair_copy_batch.generator.vn_pools import (
    LAYOUT_ONE_BUYERS,
    LAYOUT_ONE_SELLERS,
    LAYOUT_TWO_BUYERS,
    LAYOUT_TWO_SELLERS,
    Firm,
    Ware,
)

DIGITS = ("không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín")
MOST_LINES = 12
BACK_COMPUTED = 0.3
LAST_NUMBER = 30000
LAYOUT_ONE_FONTS = ("Liberation Sans", "Liberation Serif")
LAYOUT_TWO_FONT = "DejaVu Sans"
LAYOUT_TWO_INK = "#8c1d18"
PAYMENTS = ("TM/CK", "CK")
LOOKUP_SITES = {1: "tracuu.example.com", 2: "hoadon.example.com/tra-cuu"}
LOOKUP_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
HEX = "0123456789ABCDEF"
LONGEST_DIGIT_RUN = 4
SPLIT_OF = {name: split for split, names in SPLITS for name in names}
PARTIES = {
    1: (LAYOUT_ONE_SELLERS, LAYOUT_ONE_BUYERS),
    2: (LAYOUT_TWO_SELLERS, LAYOUT_TWO_BUYERS),
}


def code_of(rng: random.Random, alphabet: str, length: int) -> str:
    letters = "".join(char for char in alphabet if not char.isdigit())
    found = ""
    for _ in range(length):
        tail = found[-LONGEST_DIGIT_RUN:]
        run_is_full = len(tail) == LONGEST_DIGIT_RUN and tail.isdigit()
        found += rng.choice(letters if run_is_full else alphabet)
    return found


@dataclass(frozen=True)
class House:
    thousand: str
    zero_tens: str
    four_after_tens: str
    even: bool


HOUSE_ONE = House("nghìn", "linh", "bốn", even=False)
HOUSE_TWO = House("ngàn", "lẻ", "tư", even=True)
HOUSES = {1: HOUSE_ONE, 2: HOUSE_TWO}


def group_words(value: int, full: bool, house: House) -> list[str]:
    hundreds, rest = divmod(value, 100)
    tens, units = divmod(rest, 10)
    words = [DIGITS[hundreds], "trăm"] if full or hundreds else []
    if tens == 0:
        if units and words:
            words.append(house.zero_tens)
        return words + ([DIGITS[units]] if units else [])
    words += ["mười"] if tens == 1 else [DIGITS[tens], "mươi"]
    if units == 1:
        words.append("mốt" if tens > 1 else "một")
    elif units == 4:
        words.append(house.four_after_tens if tens > 1 else "bốn")
    elif units == 5:
        words.append("lăm")
    elif units:
        words.append(DIGITS[units])
    return words


def vn_words(amount: int, house: House) -> str:
    if not 0 < amount < 10**12:
        message = f"{amount} is outside what an invoice writes in words"
        raise ValueError(message)
    groups = (
        (amount // 10**9, "tỷ"),
        (amount // 10**6 % 1000, "triệu"),
        (amount // 1000 % 1000, house.thousand),
        (amount % 1000, ""),
    )
    words: list[str] = []
    for value, scale in groups:
        if value:
            words += group_words(value, bool(words), house)
            words += [scale] if scale else []
    words.append("đồng")
    if house.even and amount % 1000 == 0:
        words.append("chẵn")
    text = " ".join(words)
    return f"{text[0].upper()}{text[1:]}."


def dong(amount: int) -> str:
    return f"{amount:,}".replace(",", ".")


def vn_quantity(milli: int) -> str:
    whole, rest = divmod(milli, 1000)
    if rest == 0:
        return dong(whole)
    return f"{dong(whole)},{f'{rest:03d}'.rstrip('0')}"


def date_words(day: date, padded: bool) -> str:
    if padded:
        return f"Ngày {day.day:02d} tháng {day.month:02d} năm {day.year}"
    return f"Ngày {day.day} tháng {day.month} năm {day.year}"


@dataclass(frozen=True)
class VnLine:
    description: str
    unit: str
    quantity_milli: int
    price: int
    rate: int
    amount: int


@dataclass(frozen=True)
class VnInvoice:
    seed: int
    layout: int
    seller: Firm
    seller_index: int
    buyer: Firm
    buyer_index: int
    number: int
    issue: date
    payment: str
    lines: tuple[VnLine, ...]
    authority: str
    lookup: str

    @property
    def serial(self) -> str:
        certificate = random.Random(f"certificate-{self.seller.tax_code}")
        return f"MAU-{code_of(certificate, HEX, 12)}"

    @property
    def subtotal(self) -> int:
        return sum(line.amount for line in self.lines)

    @property
    def rates(self) -> tuple[tuple[int, int, int], ...]:
        found = []
        for rate in sorted({line.rate for line in self.lines}):
            net = sum(line.amount for line in self.lines if line.rate == rate)
            found.append((rate, net, half_up(Fraction(net * rate, 100))))
        return tuple(found)

    @property
    def tax(self) -> int:
        return sum(tax for _, _, tax in self.rates)

    @property
    def total(self) -> int:
        return self.subtotal + self.tax

    @property
    def series(self) -> str:
        return f"C{self.issue.year % 100:02d}T{self.seller.letters}"


def draw_ware(rng: random.Random, ware: Ware) -> VnLine:
    step = 500 if ware.low >= 10000 else 50
    milli = rng.choice(ware.quantities)
    price = rng.randrange(ware.low, ware.high + 1, step)
    if rng.random() < BACK_COMPUTED:
        price = half_up(Fraction(price * 100, 100 + ware.rate))
    amount = half_up(Fraction(milli * price, 1000))
    return VnLine(ware.description, ware.unit, milli, price, ware.rate, amount)


def draw_vn(seed: int, layout: int) -> VnInvoice:
    rng = random.Random(f"vn{layout}-{seed}")
    sellers, buyers = PARTIES[layout]
    seller_index = rng.randrange(len(sellers))
    seller = sellers[seller_index]
    buyer_index = rng.choice(
        [
            index
            for index, buyer in enumerate(buyers)
            if SPLIT_OF[buyer.name] == SPLIT_OF[seller.name]
        ]
    )
    issue = FIRST_ISSUE + timedelta(days=rng.randrange(ISSUE_DAYS))
    count = min(len(seller.wares), 1 + int(rng.random() ** 1.7 * MOST_LINES))
    wares = rng.sample(seller.wares, count)
    lines = tuple(draw_ware(rng, ware) for ware in wares)
    number = rng.randint(1, LAST_NUMBER)
    authority = "MAU-" + "-".join(code_of(rng, HEX, 8) for _ in range(3))
    payment = rng.choice(PAYMENTS)
    lookup = "MAU-" + code_of(rng, LOOKUP_LETTERS, 8)
    return VnInvoice(
        seed=seed,
        layout=layout,
        seller=seller,
        seller_index=seller_index,
        buyer=buyers[buyer_index],
        buyer_index=buyer_index,
        number=number,
        issue=issue,
        payment=payment,
        lines=lines,
        authority=authority,
        lookup=lookup,
    )


def numbering(two_rates: bool) -> list[str]:
    if two_rates:
        return ["A", "B", "C", "1", "2", "3", "4 = 1 x 2"]
    return ["A", "B", "C", "1", "2", "3 = 1 x 2"]


def printed_vn(invoice: VnInvoice) -> dict[str, object]:
    one = invoice.layout == 1
    house = HOUSES[invoice.layout]
    two_rates = len(invoice.rates) > 1
    line_rates = two_rates or not one
    issue = invoice.issue
    return {
        "paper": f"vn{invoice.layout}",
        "paged": False,
        "breakBefore": None,
        "hidden": None,
        "look": {
            "font": LAYOUT_ONE_FONTS[invoice.seller_index % 2]
            if one
            else LAYOUT_TWO_FONT,
            "accent": ACCENTS[invoice.seller_index % len(ACCENTS)]
            if one
            else LAYOUT_TWO_INK,
        },
        "supplier": {
            "name": invoice.seller.name.upper(),
            "vat": invoice.seller.tax_code,
            "address": [invoice.seller.address],
        },
        "buyer": {
            "name": invoice.buyer.name.upper() if one else invoice.buyer.name,
            "vat": invoice.buyer.tax_code,
            "address": [invoice.buyer.address],
        },
        "meta": {
            "form": None if one else "1",
            "series": f"1{invoice.series}" if one else invoice.series,
            "number": f"{invoice.number:08d}" if one else f"{invoice.number:07d}",
            "date": date_words(issue, padded=one),
            "currency": "VND" if one else None,
            "payment": invoice.payment,
            "authority": invoice.authority,
        },
        "lookup": {"site": LOOKUP_SITES[invoice.layout], "code": invoice.lookup},
        "rateColumn": line_rates,
        "numbering": None if not one else numbering(two_rates),
        "lines": [
            {
                "index": str(index),
                "description": line.description,
                "unit": line.unit,
                "quantity": vn_quantity(line.quantity_milli),
                "unitPrice": dong(line.price),
                "rate": f"{line.rate}%" if line_rates else None,
                "amount": dong(line.amount),
            }
            for index, line in enumerate(invoice.lines, start=1)
        ],
        "totals": {
            "subtotal": dong(invoice.subtotal),
            "rate": None if line_rates else f"{invoice.rates[0][0]}%",
            "rates": [
                {
                    "rate": f"{rate}%",
                    "net": dong(net),
                    "tax": dong(tax),
                    "gross": dong(net + tax),
                }
                for rate, net, tax in invoice.rates
            ]
            if two_rates
            else None,
            "tax": dong(invoice.tax),
            "total": dong(invoice.total),
            "words": vn_words(invoice.total, house),
        },
        "signature": {
            "by": invoice.seller.name.upper(),
            "date": f"{issue.day:02d}/{issue.month:02d}/{issue.year}",
            "serial": invoice.serial,
        },
    }
