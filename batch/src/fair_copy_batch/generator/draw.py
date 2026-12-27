import random
from dataclasses import dataclass
from datetime import date, timedelta
from fractions import Fraction

from fair_copy_batch.generator.pools import (
    ACCENTS,
    ANY_DAY,
    BANKS,
    BUYERS,
    CADENCE,
    DRAMA_PREFIXES,
    MONTHS,
    ONCE,
    SUPPLIERS,
    WEEKLY,
    Buyer,
    Item,
    Supplier,
)

FIRST_ISSUE = date(2026, 1, 5)
ISSUE_DAYS = 340
TERMS = (14, 30, 30, 60)
LAYOUTS = ("letterhead", "band", "split")
TITLES = ("INVOICE", "Invoice", "Tax invoice")
FONTS = ("Liberation Sans", "Liberation Serif")
LETTERS = "ABDEFGHJLNPRSTUWXYZ"


@dataclass(frozen=True)
class Look:
    font: str
    accent: str
    layout: str
    title: str
    symbol_in_cells: bool
    date_style: int
    spaced_vat: bool


@dataclass(frozen=True)
class Line:
    description: str
    quantity_milli: int
    unit_pence: int
    rate: int
    amount_pence: int


@dataclass(frozen=True)
class Invoice:
    seed: int
    supplier: Supplier
    supplier_index: int
    buyer: Buyer
    buyer_index: int
    look: Look
    supplier_vat: str
    buyer_vat: str | None
    number: str
    issue: date
    due: date
    terms_days: int
    po: str | None
    lines: tuple[Line, ...]
    discount_pence: int
    tax_pence: int
    bank: str
    iban: str
    phone: str
    period: tuple[date, date] | None = None

    @property
    def subtotal_pence(self) -> int:
        return sum(line.amount_pence for line in self.lines)

    @property
    def total_pence(self) -> int:
        return self.subtotal_pence - self.discount_pence + self.tax_pence

    @property
    def rates(self) -> tuple[int, ...]:
        return tuple(sorted({line.rate for line in self.lines}, reverse=True))


def half_up(value: Fraction) -> int:
    return int((value + Fraction(1, 2)) // 1) if value >= 0 else -half_up(-value)


def money(pence: int, symbol: bool = True) -> str:
    sign = "-" if pence < 0 else ""
    pounds, rest = divmod(abs(pence), 100)
    return f"{sign}{'£' if symbol else ''}{pounds:,}.{rest:02d}"


def quantity(milli: int) -> str:
    whole, rest = divmod(milli, 1000)
    return str(whole) if rest == 0 else f"{whole}.{str(rest).rstrip('0')}"


def written_date(day: date, style: int) -> str:
    month = MONTHS[day.month - 1]
    if style == 0:
        return f"{day.day:02d}/{day.month:02d}/{day.year}"
    if style == 1:
        return f"{day.day} {month} {day.year}"
    return f"{day.day} {month[:3]} {day.year}"


def vat_number(digits: str, spaced: bool) -> str:
    return f"GB {digits[:3]} {digits[3:7]} {digits[7:]}" if spaced else f"GB{digits}"


def iban(sort_code: str, account: str) -> str:
    bban = f"EXMP{sort_code}{account}"
    shifted = "".join(str(int(character, 36)) for character in f"{bban}GB00")
    check = 98 - int(shifted) % 97
    return f"GB{check:02d}{bban}"


def grouped(number: str) -> str:
    return " ".join(number[index : index + 4] for index in range(0, len(number), 4))


def postcode(index: int, offset: int) -> str:
    value = index * 7 + offset
    first = LETTERS[value % len(LETTERS)]
    last = LETTERS[(value * 3) % len(LETTERS)] + LETTERS[(value * 5 + 1) % len(LETTERS)]
    return f"Q{first}{value % 9 + 1} {(value * 3) % 9 + 1}{last}"


def telephone(index: int) -> str:
    prefix = DRAMA_PREFIXES[index % len(DRAMA_PREFIXES)]
    return f"{prefix}{(index * 137) % 1000:03d}"


def look_of(index: int) -> Look:
    return Look(
        font=FONTS[index % 2],
        accent=ACCENTS[index % len(ACCENTS)],
        layout=LAYOUTS[index % 3],
        title=TITLES[(index // 2) % 3],
        symbol_in_cells=index % 4 != 1,
        date_style=(index * 2) % 3,
        spaced_vat=index % 3 != 2,
    )


def invoice_number(rng: random.Random, index: int, issue: date) -> str:
    serial = rng.randint(1, 9999)
    style = index % 3
    if style == 0:
        return f"INV-{issue.year}-{serial:04d}"
    if style == 1:
        return f"{chr(65 + index)}{rng.randint(10000, 99999)}"
    return f"SI/{issue.year % 100}/{serial:04d}"


def purchase_order(rng: random.Random) -> str | None:
    style = rng.randint(0, 3)
    if style == 0:
        return None
    if style == 1:
        return f"PO-{rng.randint(10000, 99999)}"
    if style == 2:
        return f"PO{rng.randint(100000, 999999)}"
    return f"{rng.randint(4500000000, 4599999999)}"


def line_count(rng: random.Random) -> int:
    return min(20, 1 + int(rng.random() ** 1.7 * 20))


def draw_line(rng: random.Random, item: Item) -> Line:
    milli = rng.choice(item.quantities)
    pence = rng.randint(item.low_pence, item.high_pence)
    if milli % 1000:
        pence += pence % 2
    return Line(item.description, milli, pence, item.rate, milli * pence // 1000)


def rates_of(
    lines: tuple[Line, ...], discount: int
) -> tuple[tuple[int, int, int], ...]:
    lines_total = sum(line.amount_pence for line in lines)
    by_rate = {
        rate: sum(line.amount_pence for line in lines if line.rate == rate)
        for rate in sorted({line.rate for line in lines}, reverse=True)
    }
    left = discount
    found = []
    for index, (rate, amount) in enumerate(by_rate.items()):
        share = (
            left
            if index == len(by_rate) - 1
            else half_up(Fraction(discount * amount, lines_total))
        )
        left -= share
        net = amount - share
        found.append((rate, net, half_up(Fraction(net * rate, 100))))
    return tuple(found)


def tax_of(lines: tuple[Line, ...], discount: int) -> int:
    return sum(vat for _, _, vat in rates_of(lines, discount))


def discount_of(rng: random.Random, subtotal: int) -> int:
    kind = rng.randint(0, 5)
    if kind == 0:
        return half_up(Fraction(subtotal * rng.choice((25, 50, 100)), 1000))
    if kind == 1:
        return min(subtotal // 4, rng.choice((500, 1000, 2500, 5000)))
    return 0


def draw_invoice(seed: int) -> Invoice:
    rng = random.Random(seed)
    supplier_index = rng.randrange(len(SUPPLIERS))
    buyer_index = rng.randrange(len(BUYERS))
    supplier = SUPPLIERS[supplier_index]
    buyer = BUYERS[buyer_index]
    look = look_of(supplier_index)
    issue = FIRST_ISSUE + timedelta(days=rng.randrange(ISSUE_DAYS))
    terms = rng.choice(TERMS)
    items = rng.sample(supplier.items, line_count(rng))
    lines = tuple(draw_line(rng, item) for item in items)
    subtotal = sum(line.amount_pence for line in lines)
    discount = discount_of(rng, subtotal)
    sort_code = "".join(
        f"{value % 100:02d}"
        for value in (40 + supplier_index, supplier_index * 37, supplier_index * 53)
    )
    account = f"{(supplier_index * 7919 + 1234567) % 100000000:08d}"
    return Invoice(
        seed=seed,
        supplier=supplier,
        supplier_index=supplier_index,
        buyer=buyer,
        buyer_index=buyer_index,
        look=look,
        supplier_vat=vat_number(supplier.vat, look.spaced_vat),
        buyer_vat=vat_number(buyer.vat, True) if rng.random() < 0.4 else None,
        number=invoice_number(rng, supplier_index, issue),
        issue=issue,
        due=issue + timedelta(days=terms),
        terms_days=terms,
        po=purchase_order(rng),
        lines=lines,
        discount_pence=discount,
        tax_pence=tax_of(lines, discount),
        bank=BANKS[supplier_index % len(BANKS)],
        iban=iban(sort_code, account),
        phone=telephone(supplier_index),
    )


def weekdays(first: date) -> list[date]:
    days = []
    day = first
    while day.month == first.month:
        if day.weekday() < 5:
            days.append(day)
        day += timedelta(days=1)
    return days


def price_of(rng: random.Random, item: Item) -> int:
    pence = rng.randint(item.low_pence, item.high_pence)
    if any(milli % 1000 for milli in item.quantities):
        pence += pence % 2
    return pence


FEWEST_LINES = 25
MOST_LINES = 60
WEEK = 5
FEWEST_WEEKDAYS = 20
LONGEST_DAY = 9000


def month_holds(supplier: Supplier, days: int = FEWEST_WEEKDAYS) -> int:
    slots = {ONCE: 1, WEEKLY: days // WEEK, ANY_DAY: days}
    return sum(slots[CADENCE[item.description]] for item in supplier.items)


LONG_SUPPLIERS = tuple(
    index
    for index, supplier in enumerate(SUPPLIERS)
    if month_holds(supplier) >= FEWEST_LINES
)


def slots_of(rng: random.Random, item: Item, days: int) -> range | list[int]:
    cadence = CADENCE[item.description]
    if cadence == ONCE:
        return [rng.randrange(days)]
    if cadence == WEEKLY:
        return range(rng.randrange(WEEK), days, WEEK)
    return range(days)


def dated_quantity(rng: random.Random, item: Item) -> int:
    if any(milli % 1000 for milli in item.quantities):
        return rng.choice([milli for milli in item.quantities if milli <= LONGEST_DAY])
    if CADENCE[item.description] == WEEKLY:
        return 1000
    return rng.choice(item.quantities)


def draw_long_invoice(seed: int) -> Invoice:
    rng = random.Random(f"long-{seed}")
    supplier_index = rng.choice(LONG_SUPPLIERS)
    buyer_index = rng.randrange(len(BUYERS))
    supplier = SUPPLIERS[supplier_index]
    buyer = BUYERS[buyer_index]
    look = look_of(supplier_index)
    first = date(2026, rng.randint(1, 11), 1)
    days = weekdays(first)
    last = date(first.year, first.month + 1, 1) - timedelta(days=1)
    issue = last + timedelta(days=rng.randint(1, 5))
    terms = rng.choice(TERMS)
    items = supplier.items
    prices = [price_of(rng, item) for item in items]
    pairs = [
        (index, day)
        for index, item in enumerate(items)
        for day in slots_of(rng, item, len(days))
    ]
    count = rng.randint(FEWEST_LINES, min(MOST_LINES, len(pairs)))
    chosen = sorted(rng.sample(pairs, count), key=lambda pair: (pair[1], pair[0]))
    lines = []
    for index, day_index in chosen:
        item, day = items[index], days[day_index]
        milli = dated_quantity(rng, item)
        pence = prices[index]
        lines.append(
            Line(
                f"{item.description} ({day.day} {MONTHS[day.month - 1][:3]})",
                milli,
                pence,
                item.rate,
                milli * pence // 1000,
            )
        )
    subtotal = sum(line.amount_pence for line in lines)
    discount = discount_of(rng, subtotal)
    sort_code = "".join(
        f"{value % 100:02d}"
        for value in (40 + supplier_index, supplier_index * 37, supplier_index * 53)
    )
    account = f"{(supplier_index * 7919 + 1234567) % 100000000:08d}"
    return Invoice(
        seed=seed,
        supplier=supplier,
        supplier_index=supplier_index,
        buyer=buyer,
        buyer_index=buyer_index,
        look=look,
        supplier_vat=vat_number(supplier.vat, look.spaced_vat),
        buyer_vat=vat_number(buyer.vat, True) if rng.random() < 0.4 else None,
        number=invoice_number(rng, supplier_index, issue),
        issue=issue,
        due=issue + timedelta(days=terms),
        terms_days=terms,
        po=purchase_order(rng),
        lines=tuple(lines),
        discount_pence=discount,
        tax_pence=tax_of(tuple(lines), discount),
        bank=BANKS[supplier_index % len(BANKS)],
        iban=iban(sort_code, account),
        phone=telephone(supplier_index),
        period=(first, last),
    )


def supplier_address(invoice: Invoice) -> tuple[str, ...]:
    supplier = invoice.supplier
    return (supplier.street, f"{supplier.town} {postcode(invoice.supplier_index, 3)}")


def buyer_address(invoice: Invoice) -> tuple[str, ...]:
    buyer = invoice.buyer
    return (buyer.street, f"{buyer.town} {postcode(invoice.buyer_index, 11)}")


def printed(invoice: Invoice) -> dict[str, object]:
    look = invoice.look
    two_rates = len(invoice.rates) > 1
    cell = look.symbol_in_cells
    slug = invoice.supplier.slug
    rates = rates_of(invoice.lines, invoice.discount_pence)
    period = invoice.period
    return {
        "paper": "invoice" if period is None else "long",
        "paged": period is not None,
        "breakBefore": None,
        "look": {
            "font": look.font,
            "accent": look.accent,
            "layout": look.layout,
            "title": look.title,
        },
        "supplier": {
            "name": invoice.supplier.name,
            "address": list(supplier_address(invoice)),
            "vat": invoice.supplier_vat,
            "email": f"accounts@{slug}.example.com",
            "web": f"www.{slug}.example.com",
            "phone": invoice.phone,
        },
        "buyer": {
            "name": invoice.buyer.name,
            "address": list(buyer_address(invoice)),
            "vat": invoice.buyer_vat,
        },
        "meta": {
            "number": invoice.number,
            "date": written_date(invoice.issue, look.date_style),
            "due": written_date(invoice.due, look.date_style),
            "po": invoice.po,
            "terms": f"{invoice.terms_days} days",
            "currency": "GBP",
            "period": None
            if period is None
            else [written_date(day, look.date_style) for day in period],
        },
        "rateColumn": two_rates,
        "lines": [
            {
                "description": line.description,
                "quantity": quantity(line.quantity_milli),
                "unitPrice": money(line.unit_pence, cell),
                "rate": f"{line.rate}%" if two_rates else None,
                "amount": money(line.amount_pence, cell),
            }
            for line in invoice.lines
        ],
        "totals": {
            "subtotal": money(invoice.subtotal_pence),
            "discount": money(-invoice.discount_pence)
            if invoice.discount_pence
            else None,
            "net": money(invoice.subtotal_pence - invoice.discount_pence)
            if invoice.discount_pence
            else None,
            "rate": None if two_rates else f"{invoice.rates[0]}%",
            "rates": [
                {"rate": f"{rate}%", "net": money(net), "vat": money(vat)}
                for rate, net, vat in rates
            ]
            if two_rates
            else None,
            "tax": money(invoice.tax_pence),
            "total": money(invoice.total_pence),
            "due": money(invoice.total_pence),
        },
        "payment": {
            "bank": invoice.bank,
            "iban": grouped(invoice.iban),
            "reference": invoice.number,
        },
    }
