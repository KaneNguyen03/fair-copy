import random
from dataclasses import dataclass
from datetime import datetime, timedelta
from fractions import Fraction

from fair_copy_batch.generator.draw import (
    FIRST_ISSUE,
    ISSUE_DAYS,
    half_up,
    money,
    postcode,
    telephone,
    vat_number,
    written_date,
)
from fair_copy_batch.generator.pools import SHOPS, Shop

SIMPLIFIED_LIMIT = 25000
RATE = 20
NOTES = (500, 1000, 2000, 5000)


@dataclass(frozen=True)
class ReceiptLine:
    description: str
    count: int
    unit_pence: int

    @property
    def amount_pence(self) -> int:
        return self.count * self.unit_pence


@dataclass(frozen=True)
class Receipt:
    seed: int
    shop: Shop
    shop_index: int
    number: str
    issued: datetime
    lines: tuple[ReceiptLine, ...]
    tendered_pence: int | None

    @property
    def total_pence(self) -> int:
        return sum(line.amount_pence for line in self.lines)

    @property
    def tax_pence(self) -> int:
        return half_up(Fraction(self.total_pence * RATE, 100 + RATE))


def receipt_number(rng: random.Random, index: int) -> str:
    style = index % 3
    if style == 0:
        return f"R{rng.randint(100000, 999999)}"
    if style == 1:
        return f"{rng.randint(1000, 9999)}/{rng.randint(10000, 99999)}"
    return f"{rng.randint(1000000, 9999999)}"


def tendered(rng: random.Random, total: int) -> int:
    note = rng.choice(NOTES)
    paid = -(-total // note) * note
    return paid if paid > total else paid + note


def draw_receipt(seed: int) -> Receipt:
    rng = random.Random(f"receipt-{seed}")
    shop_index = rng.randrange(len(SHOPS))
    shop = SHOPS[shop_index]
    count = min(15, 1 + int(rng.random() ** 1.6 * 15))
    lines = [
        ReceiptLine(item.description, rng.choice(item.quantities) // 1000, item.pence)
        for item in rng.sample(shop.items, count)
    ]
    while (
        len(lines) > 1 and sum(line.amount_pence for line in lines) > SIMPLIFIED_LIMIT
    ):
        lines.pop()
    day = FIRST_ISSUE + timedelta(days=rng.randrange(ISSUE_DAYS))
    issued = datetime(
        day.year, day.month, day.day, rng.randint(8, 19), rng.randrange(60)
    )
    number = receipt_number(rng, shop_index)
    total = sum(line.amount_pence for line in lines)
    cash = tendered(rng, total) if rng.random() < 0.3 else None
    return Receipt(seed, shop, shop_index, number, issued, tuple(lines), cash)


def printed_receipt(receipt: Receipt) -> dict[str, object]:
    index = receipt.shop_index
    cell = index % 2 == 0
    shop = receipt.shop
    total = receipt.total_pence
    date_text = written_date(receipt.issued.date(), 0 if index % 3 else 2)
    return {
        "paper": "receipt",
        "look": {"font": "Liberation Mono", "dashes": index % 2 == 1},
        "shop": {
            "name": shop.name,
            "address": [shop.street, f"{shop.town} {postcode(index, 17)}"],
            "phone": telephone(index + 20),
            "vat": vat_number(shop.vat, index % 3 != 1),
        },
        "meta": {
            "number": receipt.number,
            "date": f"{date_text} {receipt.issued:%H:%M}",
        },
        "lines": [
            {
                "description": line.description,
                "quantity": str(line.count) if line.count > 1 else None,
                "unitPrice": money(line.unit_pence, cell) if line.count > 1 else None,
                "rate": None,
                "amount": money(line.amount_pence, cell),
            }
            for line in receipt.lines
        ],
        "totals": {
            "subtotal": money(total),
            "total": money(total),
            "rate": f"{RATE}%",
            "tax": money(receipt.tax_pence),
        },
        "payment": {
            "method": "Card" if receipt.tendered_pence is None else "Cash",
            "tendered": None
            if receipt.tendered_pence is None
            else money(receipt.tendered_pence),
            "change": None
            if receipt.tendered_pence is None
            else money(receipt.tendered_pence - total),
        },
    }
