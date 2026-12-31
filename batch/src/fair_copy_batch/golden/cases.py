import random
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Any

from fair_copy_batch.golden.sets import ACCOUNT_CHANGED, SEED

RECONCILED = ("invoice", "long", "vn1", "vn2", "hi")
CAP = {"VND": 10000, "GBP": 100, "USD": 100, "EUR": 100}
ROLES = {
    "Silverbirch Training Partners Ltd": "tax ID, other name",
    "Quillfield Signs, Displays and Exhibition Stands Company Ltd": "name",
    "Công ty TNHH Thực phẩm Quế Diệp": "one letter",
    "Công ty TNHH Nội thất Văn phòng Bích Khởi": "one letter",
    "Công ty TNHH Dịch vụ Bảo vệ Liễu Vọng": "tax ID",
    "Công ty TNHH May Đồng phục Mặc Tùng": "near miss",
    "Harrowmere Office Supplies Ltd": "tax ID, other name",
    "Kestrel Lane IT Services Ltd": "name",
    "Tanbrook Joinery Ltd": "near miss",
    "Công ty TNHH Suất ăn Công nghiệp Khuê Viễn": "one letter",
    "Công ty TNHH Vệ sinh Công nghiệp Lam Điệp": "tax ID",
}
SUPPLIER_OUTCOME = {
    "tax ID": "tax ID",
    "tax ID, account changed": "tax ID",
    "tax ID, other name": "tax ID, other name",
    "name": "name",
    "one letter": "one letter",
    "near miss": "none",
}
HOLDS = ("supplier", "bank account", "duplicate")
REVIEWS = ("purchase order", "no order named", "amount", "line items")
NOTES = ("found by total",)
PRINTED_ONLY = ("closed", "missing", "other supplier")
UNPRINTED_ONLY = ("no order named", "several by total")
NO_ORDER = ("missing", "other supplier", "no order named", "several by total")
NEAR = ("found by total, another firm near", "found by total, closed near")
FOUND = ("found by total", *NEAR)
NEARBY = 5
Truth = dict[str, Any]


@dataclass(frozen=True)
class Deal:
    po: str = "open"
    amount: str = "exact"
    side: str = "none"
    lines: str = "match"
    duplicate: str = "none"
    need: str = ""


def deals(*groups: tuple[Deal, ...]) -> tuple[Deal, ...]:
    return tuple(deal for group in groups for deal in group)


def each(count: int, **values: str) -> tuple[Deal, ...]:
    return (Deal(**values),) * count


def alike(base: dict[str, str], *variants: dict[str, str]) -> tuple[Deal, ...]:
    return tuple(Deal(**{**base, **variant}) for variant in variants)


ONE_PER_CENT = alike(
    {"amount": "one per cent"},
    {"side": "over", "duplicate": "eight days"},
    {"side": "under", "duplicate": "other supplier"},
    {"side": "over"},
    {"side": "under"},
    {"side": "over"},
)
SMALL_WITHIN = (Deal(amount="within", side="under", need="small"),)
CAPPED = alike(
    {"amount": "cap"},
    {"side": "over", "duplicate": "eight days"},
    {"side": "under", "duplicate": "other supplier"},
    {"side": "over"},
    {"side": "under"},
    {"side": "under"},
)
OUTSIDE = alike({"amount": "outside"}, {"side": "over"}, {"side": "under"})
CLOSED = alike(
    {"po": "closed"},
    {"duplicate": "eight days"},
    {"duplicate": "other supplier"},
    {"amount": "within", "side": "under"},
    {},
    {},
)
OTHER = alike(
    {"po": "other supplier"},
    {"duplicate": "eight days"},
    {"duplicate": "other supplier"},
    {},
    {},
    {},
)
HELD = alike(
    {},
    {"po": "closed", "amount": "within", "side": "over", "duplicate": "number"},
    {"po": "missing"},
    {"po": "other supplier"},
    {"po": "closed", "lines": "short", "duplicate": "seven days"},
    {"amount": "outside", "side": "under", "lines": "short"},
    {"amount": "cap", "side": "over", "duplicate": "seven days"},
    {"amount": "outside", "side": "over", "duplicate": "other supplier"},
    {"po": "other supplier", "duplicate": "number"},
    {"lines": "over order", "duplicate": "eight days"},
    {"amount": "within", "side": "under", "duplicate": "number"},
)
NUMBER = alike(
    {"duplicate": "number"},
    {"po": "several by total"},
    {"lines": "short"},
    {"amount": "within", "side": "over"},
    {"lines": "over order"},
    {},
)
SEVEN = alike(
    {"duplicate": "seven days"},
    {"po": "no order named"},
    {"lines": "short"},
    {"amount": "within", "side": "under"},
    {"lines": "over order"},
    {},
)
UNNAMED = alike(
    {"po": "no order named"},
    {"duplicate": "eight days"},
    {"duplicate": "other supplier"},
    {},
    {},
    {},
    {},
)
DEALS = {
    "test": {
        "held": HELD,
        "en": deals(
            each(1, po="no order named"),
            each(5, po="several by total"),
            ONE_PER_CENT,
            CLOSED,
            OTHER,
            CAPPED,
            OUTSIDE,
            each(2, lines="short"),
            each(3, lines="over order"),
            each(2, po="missing"),
        ),
        "vn": deals(
            NUMBER,
            SEVEN,
            UNNAMED,
            each(2, lines="short"),
            each(1, lines="over order"),
        ),
        "vn-tax": deals(
            each(1, lines="short"),
            each(1, lines="over order"),
            each(1, amount="within", side="over", duplicate="eight days"),
            each(1, duplicate="other supplier"),
        ),
    },
    "dev": {
        "held": deals(HELD[:4], HELD[5:7], HELD[9:]),
        "en": deals(
            each(2, po="no order named"),
            each(3, po="several by total"),
            ONE_PER_CENT[:4],
            SMALL_WITHIN,
            CLOSED[:3],
            OTHER[:3],
            CAPPED[:3],
            OUTSIDE,
            each(1, lines="short"),
            each(1, lines="over order"),
            each(1, po="missing"),
        ),
        "vn": deals(NUMBER[:3], SEVEN[:3], UNNAMED[:3]),
        "vn-tax": deals(
            each(2, lines="short"),
            each(2, lines="over order"),
            each(1, amount="within", side="over", duplicate="eight days"),
            each(1, duplicate="other supplier"),
        ),
    },
}
VIETNAMESE_ROUND = deals(
    NUMBER,
    SEVEN,
    UNNAMED[:3],
    each(1, lines="short"),
    each(1, lines="over order"),
)
ROUND = {
    "held": HELD,
    "en": deals(
        each(1, po="no order named"),
        each(2, po="several by total"),
        CLOSED[:3],
        OTHER[:3],
        CAPPED[:4],
        OUTSIDE,
        each(1, lines="short"),
        each(1, lines="over order"),
        each(1, po="missing"),
        each(2, duplicate="number"),
        each(2, duplicate="seven days"),
    ),
    "vn": VIETNAMESE_ROUND,
    "vn-tax": VIETNAMESE_ROUND,
}
CHANGED = "tax ID, account changed"
ENGLISH_TURNS = (CHANGED, "tax ID, other name", "name", "near miss")
VIETNAMESE_TURNS = ("one letter", "tax ID", "near miss")
ROUNDS = 4
ENGLISH_SELLERS = (
    "Ashgrove Facilities Management and Cleaning Services Ltd",
    "Northfold Catering Services Ltd",
    "Penwick & Dale Printing Ltd",
)
VIETNAMESE_SELLERS = (
    "Công ty Cổ phần Vận tải Thạch Vĩ",
    "Công ty TNHH Thiết bị Văn phòng Vọng Cầm",
)
NOBODY_HERE = "Harrowmere Office Supplies Ltd"


@dataclass(frozen=True)
class Shop:
    split: str
    roles: Mapping[str, str]
    another_name: str
    wanted: Mapping[str, tuple[Deal, ...]]


def turns(at: int) -> dict[str, str]:
    english = {
        name: ENGLISH_TURNS[(place + at) % len(ENGLISH_TURNS)]
        for place, name in enumerate(ENGLISH_SELLERS)
    }
    vietnamese = {
        name: VIETNAMESE_TURNS[(2 * place + at) % len(VIETNAMESE_TURNS)]
        for place, name in enumerate(VIETNAMESE_SELLERS)
    }
    return {**english, **vietnamese}


def shop_of(split: str) -> Shop:
    changed = ACCOUNT_CHANGED[split]
    return Shop(split, {**ROLES, changed: CHANGED}, changed, DEALS[split])


def shop_of_round(at: int) -> Shop:
    roles = turns(at)
    changed = [name for name, role in roles.items() if role == CHANGED]
    return Shop("calibration", roles, (*changed, NOBODY_HERE)[0], ROUND)


SHOPS = {
    "test": shop_of("test"),
    "dev": shop_of("dev"),
    **{f"calibration-{at + 1}": shop_of_round(at) for at in range(ROUNDS)},
}


def class_of(item: dict[str, object], roles: Mapping[str, str]) -> str:
    role = roles[str(item["supplier"])]
    if role == "near miss":
        return "off"
    if role == CHANGED:
        return "held"
    if item["language"] == "en":
        return "en"
    return "vn-tax" if role == "tax ID" else "vn"


def total_of(truth: Truth) -> tuple[int, str]:
    value = truth["fields"]["total"]["value"]
    return int(value["minor"]), str(value["currency"])


def printed_order(truth: Truth) -> str | None:
    field = truth["fields"].get("poNumber", {})
    return str(field["text"]) if field.get("status") == "read" else None


def printed_bank(truth: Truth) -> str | None:
    field = truth["fields"].get("bankAccount", {})
    return str(field["value"]["number"]) if field.get("status") == "read" else None


def difference(amount: str, side: str, total: int, currency: str) -> int | None:
    cap = CAP[currency]
    share = total // 101 if side == "over" else total // 99
    found = {
        "exact": 0,
        "within": min(cap, share),
        "cap": cap + 1 if cap + 1 <= share else None,
        "one per cent": share + 1 if share + 1 <= cap else None,
        "outside": max(cap, share) + 1,
    }.get(amount)
    if found is None or (amount == "within" and found < 1):
        return None
    return found


def ordered_total(amount: str, side: str, truth: Truth) -> int | None:
    minor, currency = total_of(truth)
    found = difference(amount, side, minor, currency)
    if found is None:
        return None
    return minor - found if side == "over" else minor + found


def crowded(members: list[dict[str, object]], truths: dict[str, Truth]) -> set[str]:
    found: set[str] = set()
    for one in members:
        for other in members:
            if one is other or one["supplier"] != other["supplier"]:
                continue
            a, _ = total_of(truths[str(one["id"])])
            b, _ = total_of(truths[str(other["id"])])
            if 50 * abs(a - b) <= max(a, b):
                found.add(str(one["id"]))
    return found


def lonely(members: list[dict[str, object]], truths: dict[str, Truth]) -> set[str]:
    totals = {str(item["id"]): total_of(truths[str(item["id"])]) for item in members}
    return {
        one
        for one, (a, currency) in totals.items()
        if all(
            50 * abs(a - b) > max(a, b)
            for other, (b, theirs) in totals.items()
            if other != one and theirs == currency
        )
    }


def fits(deal: Deal, truth: Truth, near: bool) -> bool:
    printed = printed_order(truth) is not None
    if deal.po == "no order named" and near:
        return False
    if deal.need == "small" and ordered_total("one per cent", "over", truth) is None:
        return False
    if deal.amount in ("cap", "one per cent", "outside") and not printed:
        return False
    if deal.po in PRINTED_ONLY and not printed:
        return False
    if deal.po in UNPRINTED_ONLY and printed:
        return False
    if deal.po == "no order named":
        return ordered_total("cap", "over", truth) is not None
    if deal.po in NO_ORDER:
        return True
    return ordered_total(deal.amount, deal.side, truth) is not None


def dealt(
    members: list[dict[str, object]],
    truths: dict[str, Truth],
    wanted: tuple[Deal, ...],
    rng: random.Random,
    near: set[str],
) -> dict[str, Deal]:
    free = sorted(members, key=lambda item: str(item["id"]))
    rng.shuffle(free)
    found: dict[str, Deal] = {}
    for deal in wanted:
        taker = next(
            (
                item
                for item in free
                if fits(deal, truths[str(item["id"])], str(item["id"]) in near)
            ),
            None,
        )
        if taker is None:
            raise ValueError(f"no document can take {deal}")
        free.remove(taker)
        found[str(taker["id"])] = deal
    for item in free:
        found[str(item["id"])] = Deal()
    return found


def labels(
    item: dict[str, object], deal: Deal, truth: Truth, roles: Mapping[str, str]
) -> dict[str, str]:
    role = roles[str(item["supplier"])]
    if role == "near miss":
        unjudged = ("po", "amount", "side", "lines", "duplicate", "bank")
        return {"supplier": "none", **dict.fromkeys(unjudged, "no supplier")}
    po = deal.po
    if po == "open" and printed_order(truth) is None:
        po = "found by total"
    if printed_bank(truth) is None:
        bank = "not printed"
    else:
        bank = "changed" if role == CHANGED else "same"
    unordered = po in NO_ORDER
    return {
        "supplier": SUPPLIER_OUTCOME[role],
        "po": po,
        "amount": "no order" if unordered else deal.amount,
        "side": "none" if unordered else deal.side,
        "lines": "no order" if unordered else deal.lines,
        "duplicate": deal.duplicate,
        "bank": bank,
    }


def decision(case: dict[str, str]) -> tuple[str, list[str]]:
    if case["supplier"] == "none":
        return "on hold", ["supplier"]
    reasons = set()
    if case["bank"] == "changed":
        reasons.add("bank account")
    if case["duplicate"] in ("number", "seven days"):
        reasons.add("duplicate")
    if case["po"] in PRINTED_ONLY:
        reasons.add("purchase order")
    if case["po"] in UNPRINTED_ONLY:
        reasons.add("no order named")
    if case["amount"] in ("cap", "one per cent", "outside"):
        reasons.add("amount")
    if case["lines"] in ("short", "over order"):
        reasons.add("line items")
    if case["po"] in FOUND:
        reasons.add("found by total")
    ordered = [reason for reason in HOLDS + REVIEWS + NOTES if reason in reasons]
    if reasons & set(HOLDS):
        return "on hold", ordered
    if reasons & set(REVIEWS):
        return "needs review", ordered
    return "auto-accepted", ordered


def facts(item: dict[str, object], truth: Truth) -> dict[str, object]:
    fields = truth["fields"]
    minor, currency = total_of(truth)
    return {
        "supplier": item["supplier"],
        "taxId": str(fields["supplierTaxId"]["value"]["id"]),
        "bankAccount": printed_bank(truth),
        "number": str(fields["number"]["text"]),
        "issueDate": str(fields["issueDate"]["value"]),
        "total": minor,
        "currency": currency,
        "poNumber": printed_order(truth),
        "lines": [[quantity, amount] for _, quantity, amount in rows_of(truth)],
    }


def reconciled(items: list[dict[str, object]], split: str) -> list[dict[str, object]]:
    return sorted(
        (
            item
            for item in items
            if item["source"] == "generated"
            and item["split"] == split
            and item["paper"] in RECONCILED
        ),
        key=lambda item: str(item["id"]),
    )


def case_plan(
    items: list[dict[str, object]],
    truths: dict[str, Truth],
    split: str = "test",
    naive: bool = False,
) -> list[dict[str, object]]:
    shop = SHOPS[split]
    members = reconciled(items, shop.split)
    rng = random.Random(f"{SEED}/cases/{split}")
    found: dict[str, Deal] = {}
    near = crowded(members, truths)
    for name, wanted in shop.wanted.items():
        group = [item for item in members if class_of(item, shop.roles) == name]
        if not group:
            continue
        if naive:
            group.sort(key=lambda item: str(item["id"]))
            found.update(dealt(group, truths, wanted, random.Random(0), near))
        else:
            found.update(dealt(group, truths, wanted, rng, near))
    labelled = {
        str(item["id"]): labels(
            item,
            found.get(str(item["id"]), Deal()),
            truths[str(item["id"])],
            shop.roles,
        )
        for item in members
    }
    alone = lonely(members, truths)
    open_ids = sorted(
        key
        for key, case in labelled.items()
        if case["po"] == "found by total" and key in alone
    )
    random.Random(f"{SEED}/cases/{split}/near").shuffle(open_ids)
    for at, name in enumerate(NEAR):
        chosen = open_ids[at * NEARBY : (at + 1) * NEARBY]
        if len(chosen) < NEARBY:
            raise ValueError(f"{split}: {len(chosen)} papers can take {name}")
        for key in chosen:
            labelled[key]["po"] = name
    plan: list[dict[str, object]] = []
    for item in members:
        truth = truths[str(item["id"])]
        case = labelled[str(item["id"])]
        verdict, reasons = decision(case)
        plan.append(
            {
                "id": item["id"],
                **case,
                "decision": verdict,
                "reasons": reasons,
                "facts": facts(item, truth),
            }
        )
    return plan


def quoted(value: object) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, int):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def letters_of(name: str) -> list[int]:
    return [at for at, char in enumerate(name) if char.isascii() and char.isalpha()]


def next_letter(char: str) -> str:
    if char in "zZ":
        return chr(ord(char) - 25)
    return chr(ord(char) + 1)


def changed_letters(name: str, count: int) -> str:
    places = letters_of(name)
    chosen = [places[len(places) * (step + 1) // (count + 1)] for step in range(count)]
    return "".join(
        next_letter(char) if at in chosen else char for at, char in enumerate(name)
    )


def changed_digit(account: str) -> str:
    digits = [at for at, char in enumerate(account) if char.isdigit()]
    at = digits[len(digits) // 2]
    return account[:at] + str((int(account[at]) + 1) % 10) + account[at + 1 :]


def rows_of(truth: Truth) -> list[tuple[str, int, int]]:
    found = []
    for row in truth["lineItems"]["rows"]:
        quantity = int(row["quantity"]["value"]["milli"])
        amount = int(row["amount"]["value"]["minor"])
        found.append((str(row["description"]["text"]), quantity, amount))
    return found


def insert(table: str, values: tuple[object, ...]) -> str:
    return f"INSERT INTO {table} VALUES (" + ", ".join(quoted(v) for v in values) + ");"


def number_of(truth: Truth) -> str:
    return str(truth["fields"]["number"]["text"])


SCHEMA = """CREATE TABLE suppliers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  tax_id TEXT,
  bank_account TEXT
);
CREATE TABLE purchase_orders (
  id INTEGER PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES suppliers (id),
  number TEXT,
  status TEXT NOT NULL CHECK (status IN ('open', 'closed')),
  currency TEXT NOT NULL,
  total_minor INTEGER NOT NULL
);
CREATE TABLE purchase_order_lines (
  purchase_order_id INTEGER NOT NULL REFERENCES purchase_orders (id),
  line INTEGER NOT NULL,
  description TEXT NOT NULL,
  quantity_milli INTEGER NOT NULL,
  amount_minor INTEGER NOT NULL,
  PRIMARY KEY (purchase_order_id, line)
);
CREATE TABLE goods_receipts (
  purchase_order_id INTEGER NOT NULL REFERENCES purchase_orders (id),
  line INTEGER NOT NULL,
  received_milli INTEGER NOT NULL,
  received_on TEXT NOT NULL,
  PRIMARY KEY (purchase_order_id, line)
);
CREATE TABLE invoices (
  id INTEGER PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES suppliers (id),
  number TEXT NOT NULL,
  issue_date TEXT NOT NULL,
  currency TEXT NOT NULL,
  total_minor INTEGER NOT NULL
);
"""


def shifted(day: str, days: int) -> str:
    return (date.fromisoformat(day) - timedelta(days=days)).isoformat()


@dataclass
class Book:
    lines: list[str]
    orders: int = 0
    invoices: int = 0

    def order(
        self,
        owner: int,
        number: str | None,
        status: str,
        currency: str,
        total: int,
        truth: Truth,
        lines: str,
    ) -> None:
        self.orders += 1
        minor, _ = total_of(truth)
        rows = rows_of(truth)
        self.lines.append(
            insert(
                "purchase_orders",
                (self.orders, owner, number, status, currency, total),
            )
        )
        changed = max(range(len(rows)), key=lambda at: rows[at][1])
        issued = str(truth["fields"]["issueDate"]["value"])
        for line, (description, quantity, amount) in enumerate(rows, start=1):
            extra = total - minor if line == len(rows) else 0
            ordered, received = quantity, quantity
            if line - 1 == changed and lines == "over order":
                ordered = max(quantity - 1000, 0)
            if line - 1 == changed and lines == "short":
                received = max(quantity - 1000, 0)
            self.lines.append(
                insert(
                    "purchase_order_lines",
                    (self.orders, line, description, ordered, amount + extra),
                )
            )
            self.lines.append(
                insert(
                    "goods_receipts",
                    (self.orders, line, received, shifted(issued, 2)),
                )
            )

    def invoice(
        self, owner: int, number: str, issued: str, currency: str, total: int
    ) -> None:
        self.invoices += 1
        self.lines.append(
            insert("invoices", (self.invoices, owner, number, issued, currency, total))
        )


def supplier_records(
    items: list[dict[str, object]],
    truths: dict[str, Truth],
    plan: list[dict[str, object]],
    split: str,
) -> tuple[dict[str, int], list[tuple[int, str, str | None, str | None]]]:
    by_id = {str(item["id"]): item for item in items}
    shop = SHOPS[split]
    owners: dict[str, int] = {}
    records: list[tuple[int, str, str | None, str | None]] = []
    near: list[str] = []
    for case in plan:
        item = by_id[str(case["id"])]
        name = str(item["supplier"])
        role = shop.roles[name]
        if role == "near miss":
            if name not in near:
                near.append(name)
            continue
        if name in owners:
            continue
        truth = truths[str(case["id"])]
        tax = str(truth["fields"]["supplierTaxId"]["value"]["id"])
        bank = printed_bank(truth)
        record_id = len(records) + 1
        record: tuple[int, str, str | None, str | None]
        if role == CHANGED:
            record = (record_id, name, tax, changed_digit(bank) if bank else None)
        elif role == "tax ID, other name":
            record = (record_id, shop.another_name, tax, bank)
        elif role == "tax ID":
            record = (record_id, name, tax, bank)
        elif role == "name":
            record = (record_id, name, None, bank)
        else:
            record = (record_id, changed_letters(name, 1), None, bank)
        owners[name] = record_id
        records.append(record)
    for name in near:
        record_id = len(records) + 1
        owners[f"near {name}"] = record_id
        records.append((record_id, changed_letters(name, 3), None, None))
    return owners, records


def seed_sql(
    items: list[dict[str, object]],
    truths: dict[str, Truth],
    plan: list[dict[str, object]],
    split: str = "test",
) -> str:
    by_id = {str(item["id"]): item for item in items}
    owners, records = supplier_records(items, truths, plan, split)
    book = Book(["PRAGMA foreign_keys = ON;", "BEGIN;", SCHEMA.rstrip()])
    book.lines += [insert("suppliers", record) for record in records]
    other = next(record for key, record in owners.items() if key.startswith("near "))
    numbers = {
        (str(by_id[str(case["id"])]["supplier"]), number_of(truths[str(case["id"])]))
        for case in plan
    }
    others = 0
    unnamed = 0
    for case in plan:
        document = str(case["id"])
        truth = truths[document]
        name = str(by_id[document]["supplier"])
        if case["supplier"] == "none":
            continue
        owner = owners[name]
        minor, currency = total_of(truth)
        issued = str(truth["fields"]["issueDate"]["value"])
        po, lines = str(case["po"]), str(case["lines"])
        number = printed_order(truth)
        if po in ("open", "closed", *FOUND):
            total = ordered_total(str(case["amount"]), str(case["side"]), truth)
            if total is None:
                raise ValueError(f"{document}: no order total for {case['amount']}")
            status = "closed" if po == "closed" else "open"
            book.order(owner, number, status, currency, total, truth, lines)
            if po == NEAR[0]:
                book.order(other, None, "open", currency, minor, truth, "match")
            if po == NEAR[1]:
                book.order(owner, None, "closed", currency, minor, truth, "match")
        elif po == "other supplier":
            book.order(other, number, "open", currency, minor, truth, "match")
        elif po == "several by total":
            book.order(owner, None, "open", currency, minor, truth, "match")
            book.order(owner, None, "open", currency, minor, truth, "match")
        elif po == "no order named":
            unnamed += 1
            total = ordered_total("cap", "over" if unnamed % 2 else "under", truth)
            if total is None:
                raise ValueError(f"{document}: no order total beyond the cap")
            book.order(owner, None, "open", currency, total, truth, "match")
        paper_number = number_of(truth)
        elsewhere = paper_number + "1"
        while (name, elsewhere) in numbers:
            elsewhere += "1"
        duplicate = str(case["duplicate"])
        if duplicate == "number":
            book.invoice(
                owner, paper_number, shifted(issued, 30), currency, minor + 1000
            )
        elif duplicate in ("seven days", "eight days"):
            days = 7 if duplicate == "seven days" else 8
            book.invoice(owner, elsewhere, shifted(issued, days), currency, minor)
        elif duplicate == "other supplier":
            others += 1
            if others % 2:
                book.invoice(
                    other, paper_number, shifted(issued, 30), currency, minor + 1000
                )
            else:
                book.invoice(other, elsewhere, shifted(issued, 3), currency, minor)
    book.lines.append("COMMIT;")
    return "\n".join(book.lines) + "\n"
