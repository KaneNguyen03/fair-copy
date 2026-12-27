import random
from dataclasses import dataclass
from datetime import date, timedelta

from fair_copy_batch.generator.draw import (
    FIRST_ISSUE,
    ISSUE_DAYS,
    Line,
    Look,
    draw_line,
    look_of,
    money,
    postcode,
    purchase_order,
    quantity,
    tax_of,
    telephone,
    vat_number,
    written_date,
)
from fair_copy_batch.generator.pools import BUYERS, SUPPLIERS, Buyer, Supplier

ORDERED_BY = (
    "J. Marsh",
    "P. Okafor",
    "R. Lindqvist",
    "S. Haddad",
    "T. Brennan",
    "A. Kowalczyk",
    "M. Fairweather",
    "D. Achterberg",
)


@dataclass(frozen=True)
class Order:
    seed: int
    buyer: Buyer
    buyer_index: int
    supplier: Supplier
    supplier_index: int
    look: Look
    number: str
    issued: date
    deliver_by: date
    lines: tuple[Line, ...]
    ordered_by: str

    @property
    def subtotal_pence(self) -> int:
        return sum(line.amount_pence for line in self.lines)

    @property
    def tax_pence(self) -> int:
        return tax_of(self.lines, 0)

    @property
    def rates(self) -> tuple[int, ...]:
        return tuple(sorted({line.rate for line in self.lines}, reverse=True))


def order_number(rng: random.Random) -> str:
    found = purchase_order(rng)
    while found is None:
        found = purchase_order(rng)
    return found


def draw_order(seed: int) -> Order:
    rng = random.Random(f"order-{seed}")
    buyer_index = rng.randrange(len(BUYERS))
    supplier_index = rng.randrange(len(SUPPLIERS))
    supplier = SUPPLIERS[supplier_index]
    issued = FIRST_ISSUE + timedelta(days=rng.randrange(ISSUE_DAYS))
    count = min(15, 1 + int(rng.random() ** 1.5 * 15))
    lines = tuple(draw_line(rng, item) for item in rng.sample(supplier.items, count))
    return Order(
        seed=seed,
        buyer=BUYERS[buyer_index],
        buyer_index=buyer_index,
        supplier=supplier,
        supplier_index=supplier_index,
        look=look_of(buyer_index + 1),
        number=order_number(rng),
        issued=issued,
        deliver_by=issued + timedelta(days=rng.randint(3, 21)),
        lines=lines,
        ordered_by=rng.choice(ORDERED_BY),
    )


def printed_order(order: Order) -> dict[str, object]:
    look = order.look
    two_rates = len(order.rates) > 1
    slug = "".join(
        letter for letter in order.buyer.name.split()[0].lower() if letter.isalpha()
    )
    return {
        "paper": "order",
        "look": {"font": look.font, "accent": look.accent},
        "buyer": {
            "name": order.buyer.name,
            "address": [
                order.buyer.street,
                f"{order.buyer.town} {postcode(order.buyer_index, 11)}",
            ],
            "vat": vat_number(order.buyer.vat, True),
            "phone": telephone(order.buyer_index + 10),
            "email": f"purchasing@{slug}.example.com",
        },
        "supplier": {
            "name": order.supplier.name,
            "address": [
                order.supplier.street,
                f"{order.supplier.town} {postcode(order.supplier_index, 3)}",
            ],
        },
        "meta": {
            "number": order.number,
            "date": written_date(order.issued, look.date_style),
            "deliver": written_date(order.deliver_by, look.date_style),
            "currency": "GBP",
            "orderedBy": order.ordered_by,
        },
        "rateColumn": two_rates,
        "lines": [
            {
                "description": line.description,
                "quantity": quantity(line.quantity_milli),
                "unitPrice": money(line.unit_pence),
                "rate": f"{line.rate}%" if two_rates else None,
                "amount": money(line.amount_pence),
            }
            for line in order.lines
        ],
        "totals": {
            "subtotal": money(order.subtotal_pence),
            "rate": None if two_rates else f"{order.rates[0]}%",
            "tax": money(order.tax_pence),
            "total": money(order.subtotal_pence + order.tax_pence),
        },
    }
