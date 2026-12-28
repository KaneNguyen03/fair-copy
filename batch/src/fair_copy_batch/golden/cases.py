import random
from datetime import date, timedelta
from typing import Any

from fair_copy_batch.golden.sets import SEED

RECONCILED = ("invoice", "long", "vn1", "vn2", "hi")
CAP = {"VND": 10000, "GBP": 100, "USD": 100, "EUR": 100}
EACH = 10
SUPPLIER_CASE = {
    "Lowmoor": "tax-id",
    "Silverbirch": "tax-id-other-name",
    "Quillfield": "name",
}
BANK_CASE = {"Quillfield": "one-digit"}
DEVIATIONS = (
    ("po", "missing"),
    ("po", "closed"),
    ("amount", "within"),
    ("amount", "outside"),
    ("amount", "cap"),
    ("lines", "short"),
)
DUPLICATES = ("number", "seven-days", "eight-days")
Truth = dict[str, Any]


def gap(outcome: str, minor: int, currency: str) -> int:
    if outcome == "within":
        found = min(minor // 100, CAP[currency])
        while found != min((minor + found) // 100, CAP[currency]):
            found = min((minor + found) // 100, CAP[currency])
        return found
    if outcome == "outside":
        return minor // 99 + 2
    if outcome == "cap":
        return CAP[currency] + 1
    return 0


def first_word(name: str) -> str:
    return name.split()[0]


def supplier_case(item: dict[str, object]) -> str:
    if item["language"] == "vi":
        return "none" if item["paper"] == "vn2" else "one-letter"
    return SUPPLIER_CASE[first_word(str(item["supplier"]))]


def bank_case(item: dict[str, object]) -> str:
    if item["language"] == "vi":
        return "not printed"
    return BANK_CASE.get(first_word(str(item["supplier"])), "same")


def total_of(truth: Truth) -> tuple[int, str]:
    value = truth["fields"]["total"]["value"]
    return int(value["minor"]), str(value["currency"])


def decision(case: dict[str, str]) -> tuple[str, list[str]]:
    holds = []
    reviews = []
    if case["supplier"] == "none":
        holds.append("supplier")
    if case["bank"] == "one-digit":
        holds.append("bank account")
    if case["duplicate"] in ("number", "seven-days"):
        holds.append("duplicate")
    if case["po"] in ("missing", "closed"):
        reviews.append("purchase order")
    if case["amount"] in ("outside", "cap"):
        reviews.append("amount")
    if case["lines"] == "short":
        reviews.append("line items")
    if holds:
        return "on hold", holds + reviews
    if reviews:
        return "needs review", reviews
    return "auto-accepted", []


def facts(item: dict[str, object], truth: Truth) -> dict[str, object]:
    fields = truth["fields"]
    minor, currency = total_of(truth)
    bank = fields.get("bankAccount", {})
    po = fields.get("poNumber", {})
    return {
        "supplier": item["supplier"],
        "taxId": str(fields["supplierTaxId"]["value"]["id"]),
        "bankAccount": (
            str(bank["value"]["number"]) if bank.get("status") == "read" else None
        ),
        "number": str(fields["number"]["text"]),
        "issueDate": str(fields["issueDate"]["value"]),
        "total": minor,
        "currency": currency,
        "poNumber": str(po["text"]) if po.get("status") == "read" else None,
        "lines": [[quantity, amount] for _, quantity, amount in rows_of(truth)],
    }


def can_take(case: dict[str, str], rule: str, outcome: str, truth: Truth) -> bool:
    taken = sum(
        case[name] not in ("open", "exact", "match", "none")
        for name in ("po", "amount", "lines", "duplicate")
    )
    if taken >= 2 or case[rule] not in ("open", "exact", "match", "none"):
        return False
    if rule in ("amount", "lines") and case["po"] != "open":
        return False
    if rule == "po" and (case["amount"] != "exact" or case["lines"] != "match"):
        return False
    if outcome == "cap":
        minor, currency = total_of(truth)
        return minor // 100 > CAP[currency] + 1
    return True


def dealt(
    order: list[dict[str, object]],
    cases: dict[str, dict[str, str]],
    truths: dict[str, Truth],
    wanted: list[tuple[str, str]],
) -> None:
    start = 0
    for rule, outcome in wanted:
        for step in range(len(order)):
            item = order[(start + step) % len(order)]
            case = cases[str(item["id"])]
            if can_take(case, rule, outcome, truths[str(item["id"])]):
                case[rule] = outcome
                start = (start + step + 1) % len(order)
                break
        else:
            raise ValueError(f"no document can take {rule} {outcome}")


def case_plan(
    items: list[dict[str, object]], truths: dict[str, Truth], naive: bool = False
) -> list[dict[str, object]]:
    reconciled = [
        item
        for item in items
        if item["source"] == "generated"
        and item["split"] == "test"
        and item["paper"] in RECONCILED
    ]
    reconciled.sort(key=lambda item: str(item["id"]))
    cases: dict[str, dict[str, str]] = {}
    for item in reconciled:
        printed = item["language"] == "en"
        cases[str(item["id"])] = {
            "supplier": supplier_case(item),
            "po": "open" if printed else "not printed",
            "amount": "exact" if printed else "not printed",
            "lines": "match" if printed else "not printed",
            "duplicate": "none",
            "bank": bank_case(item),
        }
    english = [item for item in reconciled if item["language"] == "en"]
    vietnamese = [item for item in reconciled if item["language"] == "vi"]
    if not naive:
        rng = random.Random(f"{SEED}/cases")
        rng.shuffle(english)
        rng.shuffle(vietnamese)
    dealt(
        english,
        cases,
        truths,
        [deviation for deviation in DEVIATIONS for _ in range(EACH)],
    )
    duplicates = [("duplicate", outcome) for outcome in DUPLICATES for _ in range(EACH)]
    recorded = [item for item in vietnamese + english if supplier_case(item) != "none"]
    dealt(recorded, cases, truths, duplicates)
    plan: list[dict[str, object]] = []
    for item in reconciled:
        case = cases[str(item["id"])]
        verdict, reasons = decision(case)
        plan.append(
            {
                "id": item["id"],
                **case,
                "decision": verdict,
                "reasons": reasons,
                "facts": facts(item, truths[str(item["id"])]),
            }
        )
    return plan


def quoted(value: object) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, int):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def one_letter(name: str) -> str:
    last = name[-1]
    return name[:-1] + ("a" if last == "z" else chr(ord(last) + 1))


def one_digit(account: str) -> str:
    digits = [index for index, char in enumerate(account) if char.isdigit()]
    at = digits[-1]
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


def po_number(document: str, truth: Truth) -> str:
    field = truth["fields"]["poNumber"]
    return str(field["text"]) if field.get("status") == "read" else f"PO-{document}"


SCHEMA = """CREATE TABLE suppliers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  tax_id TEXT,
  bank_account TEXT
);
CREATE TABLE purchase_orders (
  id INTEGER PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES suppliers (id),
  number TEXT NOT NULL,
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


def seed_sql(
    items: list[dict[str, object]],
    truths: dict[str, Truth],
    plan: list[dict[str, object]],
) -> str:
    by_id = {str(item["id"]): item for item in items}
    suppliers: dict[str, tuple[int, str, str | None, str | None]] = {}
    lines = ["PRAGMA foreign_keys = ON;", "BEGIN;", SCHEMA.rstrip()]

    def supplier_record(item: dict[str, object], truth: Truth) -> int | None:
        name = str(item["supplier"])
        if name in suppliers:
            return suppliers[name][0]
        case = supplier_case(item)
        if case == "none":
            return None
        fields = truth["fields"]
        tax = str(fields["supplierTaxId"]["value"]["id"])
        bank_field = fields.get("bankAccount", {})
        bank = (
            str(bank_field["value"]["number"])
            if bank_field.get("status") == "read"
            else None
        )
        if bank is not None and bank_case(item) == "one-digit":
            bank = one_digit(bank)
        record: tuple[int, str, str | None, str | None]
        if case == "tax-id-other-name":
            others = sorted(
                str(other["supplier"])
                for other in items
                if other["source"] == "generated"
                and other["split"] == "test"
                and other["language"] == "en"
                and other["paper"] in RECONCILED
                and supplier_case(other) == "tax-id"
            )
            record = (len(suppliers) + 1, others[0], tax, bank)
        elif case == "tax-id":
            record = (len(suppliers) + 1, name, tax, bank)
        elif case == "name":
            record = (len(suppliers) + 1, name, None, bank)
        else:
            record = (len(suppliers) + 1, one_letter(name), None, bank)
        suppliers[name] = record
        return record[0]

    ordered = sorted(plan, key=lambda case: str(case["id"]))
    owners = {
        str(case["id"]): supplier_record(
            by_id[str(case["id"])], truths[str(case["id"])]
        )
        for case in ordered
    }
    for record in sorted(suppliers.values()):
        lines.append(insert("suppliers", record))
    record_ids = sorted(record[0] for record in suppliers.values())
    numbers = {
        (str(by_id[str(case["id"])]["supplier"]), number_of(truths[str(case["id"])]))
        for case in ordered
    }
    order_id = 0
    invoice_id = 0
    missing = 0
    for case in ordered:
        document = str(case["id"])
        truth = truths[document]
        owner = owners[document]
        minor, currency = total_of(truth)
        issued = str(truth["fields"]["issueDate"]["value"])
        po_owner = owner
        if case["po"] == "missing":
            missing += 1
            po_owner = None
            if missing % 2 == 0:
                po_owner = next(other for other in record_ids if other != owner)
        if po_owner is not None:
            order_id += 1
            difference = gap(str(case["amount"]), minor, currency)
            status = "closed" if case["po"] == "closed" else "open"
            lines.append(
                insert(
                    "purchase_orders",
                    (
                        order_id,
                        po_owner,
                        po_number(document, truth),
                        status,
                        currency,
                        minor + difference,
                    ),
                )
            )
            rows = rows_of(truth)
            short = max(range(len(rows)), key=lambda at: rows[at][1])
            for line, (description, quantity, amount) in enumerate(rows, start=1):
                extra = difference if line == len(rows) else 0
                lines.append(
                    insert(
                        "purchase_order_lines",
                        (order_id, line, description, quantity, amount + extra),
                    )
                )
                received = (
                    quantity - 1000
                    if case["lines"] == "short" and line - 1 == short
                    else quantity
                )
                lines.append(
                    insert(
                        "goods_receipts", (order_id, line, received, shifted(issued, 2))
                    )
                )
        if owner is not None and case["duplicate"] in DUPLICATES:
            invoice_id += 1
            number = number_of(truth)
            if case["duplicate"] == "number":
                earlier = (
                    invoice_id,
                    owner,
                    number,
                    shifted(issued, 30),
                    currency,
                    minor + 1000,
                )
            else:
                days = 7 if case["duplicate"] == "seven-days" else 8
                other = number + "1"
                while (str(by_id[document]["supplier"]), other) in numbers:
                    other += "1"
                earlier = (
                    invoice_id,
                    owner,
                    other,
                    shifted(issued, days),
                    currency,
                    minor,
                )
            lines.append(insert("invoices", earlier))
    lines.append("COMMIT;")
    return "\n".join(lines) + "\n"
