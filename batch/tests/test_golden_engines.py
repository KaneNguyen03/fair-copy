import json
import re
import sqlite3
import unicodedata
from dataclasses import dataclass, field, replace
from datetime import date
from functools import cache
from pathlib import Path
from typing import Any

from fair_copy_batch.golden import sealed

ROOT = Path(__file__).resolve().parents[2]
GOLDEN = ROOT / "docs" / "golden"
CAP = {"VND": 10000, "GBP": 100, "USD": 100, "EUR": 100}
HOLDS = ("supplier", "bank account", "duplicate")
REVIEWS = ("purchase order", "no order named", "amount", "line items")
NOTES = ("found by total",)
SPLITS = {
    "test": ("cases.json", "seed.sql"),
    "dev": ("cases-dev.json", "seed-dev.sql"),
    **{
        f"calibration-{at}": (
            f"cases-calibration-{at}.json",
            f"seed-calibration-{at}.sql",
        )
        for at in (1, 2, 3, 4)
    },
}
ENGINES = {
    "no order rule": "no order rule",
    "closed orders accepted": "closed accepted",
    "another supplier's order accepted": "other supplier's order",
    "overcharges passed": "overcharge passed",
    "undercharges passed": "undercharge passed",
    "1% lost, GBP": "no 1% GBP",
    "1% lost, VND": "no 1% VND",
    "cap lost, GBP": "no cap GBP",
    "cap lost, VND": "no cap VND",
    "received quantity never read": "received unread",
    "ordered quantity never read": "ordered unread",
    "duplicates by number only": "number only",
    "duplicates by total only": "total only",
    "duplicates over all suppliers": "all suppliers",
    "duplicate window of 6 days": "window 6",
    "duplicate window of 8 days": "window 8",
    "no bank rule": "no bank rule",
    "name at any distance up to 15 letters": "name 15",
    "an exact name refused": "exact name refused",
    "a doubt about the order passed over": "doubt passed",
    "an invoice equal to its order sent to review": "equal reviewed",
    "an unnamed order looked up over every supplier": "any supplier by total",
    "a closed order found by total": "closed by total",
    "the name tried before the tax number": "name before tax",
    "the duplicate window counted from the goods receipt": "receipt window",
    "the amount's reason written as purchase order": "amount as order",
    "1% of the invoice, not of the order": "share of invoice",
    "the reason found by total left out": "found by total unsaid",
}
FOUND = (
    "found by total",
    "found by total, another firm near",
    "found by total, closed near",
)


@dataclass(frozen=True)
class Supplier:
    id: int
    name: str
    tax: str | None
    bank: str | None


@dataclass(frozen=True)
class Order:
    id: int
    supplier: int
    number: str | None
    status: str
    currency: str
    total: int
    ordered: dict[int, int] = field(default_factory=dict)
    received: dict[int, int] = field(default_factory=dict)
    received_on: date | None = None


@dataclass(frozen=True)
class Earlier:
    supplier: int
    number: str
    issued: date
    currency: str
    total: int


@dataclass(frozen=True)
class Records:
    suppliers: tuple[Supplier, ...]
    orders: tuple[Order, ...]
    invoices: tuple[Earlier, ...]


@dataclass(frozen=True)
class Paper:
    supplier: str
    tax: str | None
    bank: str | None
    number: str
    issued: date
    total: int
    currency: str
    order: str | None
    quantities: tuple[int, ...]


@dataclass(frozen=True)
class Verdict:
    decision: str
    reasons: list[str]
    outcomes: dict[str, str]


def records_of(sql: str) -> Records:
    db = sqlite3.connect(":memory:")
    db.executescript(sql)
    ordered: dict[int, dict[int, int]] = {}
    for order, line, quantity in db.execute(
        "SELECT purchase_order_id, line, quantity_milli FROM purchase_order_lines"
    ):
        ordered.setdefault(order, {})[line] = quantity
    received: dict[int, dict[int, int]] = {}
    received_on: dict[int, date] = {}
    for order, line, quantity, day in db.execute(
        "SELECT purchase_order_id, line, received_milli, received_on"
        " FROM goods_receipts"
    ):
        received.setdefault(order, {})[line] = quantity
        received_on[order] = date.fromisoformat(day)
    records = Records(
        tuple(
            Supplier(*row)
            for row in db.execute(
                "SELECT id, name, tax_id, bank_account FROM suppliers ORDER BY id"
            )
        ),
        tuple(
            Order(
                row[0],
                row[1],
                row[2],
                row[3],
                row[4],
                row[5],
                ordered.get(row[0], {}),
                received.get(row[0], {}),
                received_on.get(row[0]),
            )
            for row in db.execute(
                "SELECT id, supplier_id, number, status, currency, total_minor"
                " FROM purchase_orders ORDER BY id"
            )
        ),
        tuple(
            Earlier(row[0], row[1], date.fromisoformat(row[2]), row[3], row[4])
            for row in db.execute(
                "SELECT supplier_id, number, issue_date, currency, total_minor"
                " FROM invoices ORDER BY id"
            )
        ),
    )
    db.close()
    return records


def paper_of(facts: dict[str, Any]) -> Paper:
    return Paper(
        str(facts["supplier"]),
        facts["taxId"],
        facts["bankAccount"],
        str(facts["number"]),
        date.fromisoformat(str(facts["issueDate"])),
        int(facts["total"]),
        str(facts["currency"]),
        facts["poNumber"],
        tuple(int(quantity) for quantity, _ in facts["lines"]),
    )


def folded(name: str) -> str:
    return " ".join(unicodedata.normalize("NFC", name).casefold().split())


@cache
def distance(a: str, b: str) -> int:
    a, b = folded(a), folded(b)
    previous = list(range(len(b) + 1))
    for row, x in enumerate(a, start=1):
        current = [row]
        for column, y in enumerate(b, start=1):
            current.append(
                min(
                    previous[column] + 1,
                    current[column - 1] + 1,
                    previous[column - 1] + (x != y),
                )
            )
        previous = current
    return previous[-1]


def supplier_of(
    paper: Paper, records: Records, faults: frozenset[str]
) -> tuple[Supplier | None, str]:
    by_tax = [one for one in records.suppliers if paper.tax and one.tax == paper.tax]
    if "name before tax" in faults:
        exact = [
            one for one in records.suppliers if distance(paper.supplier, one.name) <= 1
        ]
        if exact:
            return exact[0], "name"
    if len(by_tax) == 1:
        found = by_tax[0]
        same = folded(found.name) == folded(paper.supplier)
        return found, "tax ID" if same else "tax ID, other name"
    limit = 15 if "name 15" in faults else -1 if "exact name refused" in faults else 1
    scored = sorted(
        (distance(paper.supplier, one.name), one.id) for one in records.suppliers
    )
    if not scored or scored[0][0] > limit:
        return None, "none"
    if len(scored) > 1 and scored[1][0] == scored[0][0]:
        return None, "none"
    letters, found_id = scored[0]
    found = next(one for one in records.suppliers if one.id == found_id)
    return found, {0: "name", 1: "one letter"}.get(letters, f"{letters} letters")


def tolerated(paper: Paper, ordered: int, faults: frozenset[str]) -> bool:
    difference, currency = paper.total - ordered, paper.currency
    base = paper.total if "share of invoice" in faults else ordered
    by_cap = abs(difference) <= CAP[currency] or f"no cap {currency}" in faults
    by_share = 100 * abs(difference) <= base or f"no 1% {currency}" in faults
    return by_cap and by_share


def amount_outcome(difference: int, base: int, currency: str) -> str:
    if difference == 0:
        return "exact"
    by_cap = abs(difference) <= CAP[currency]
    by_share = 100 * abs(difference) <= base
    return {
        (True, True): "within",
        (False, True): "cap",
        (True, False): "one per cent",
        (False, False): "outside",
    }[(by_cap, by_share)]


def order_of(
    paper: Paper, supplier: Supplier, records: Records, faults: frozenset[str]
) -> tuple[Order | None, str, bool]:
    lenient = "no order rule" in faults
    if paper.order is not None:
        named = [one for one in records.orders if one.number == paper.order]
        mine = [one for one in named if one.supplier == supplier.id]
        if mine:
            found = mine[0]
            if found.status == "open":
                return found, "open", False
            return found, "closed", not (lenient or "closed accepted" in faults)
        if named:
            taken = lenient or "other supplier's order" in faults
            return named[0] if taken else None, "other supplier", not taken
        return None, "missing", not lenient
    near = [
        one
        for one in records.orders
        if one.currency == paper.currency and tolerated(paper, one.total, faults)
    ]
    candidates = [
        one
        for one in near
        if (one.supplier == supplier.id or "any supplier by total" in faults)
        and (one.status == "open" or "closed by total" in faults)
    ]
    if len(candidates) == 1:
        found = candidates[0]
        if any(one.supplier != supplier.id and one.status == "open" for one in near):
            return found, "found by total, another firm near", False
        if any(one.supplier == supplier.id and one.status == "closed" for one in near):
            return found, "found by total, closed near", False
        return found, "found by total", False
    if not candidates:
        return None, "no order named", not lenient
    taken = lenient or "doubt passed" in faults
    closest = min(candidates, key=lambda one: (abs(paper.total - one.total), one.id))
    return closest if taken else None, "several by total", not taken


def lines_of(paper: Paper, order: Order) -> tuple[str, bool, bool]:
    over = any(
        quantity > order.ordered.get(line, 0)
        for line, quantity in enumerate(paper.quantities, start=1)
    )
    short = any(
        quantity > order.received.get(line, 0)
        for line, quantity in enumerate(paper.quantities, start=1)
    )
    outcome = {
        (False, False): "match",
        (False, True): "short",
        (True, False): "over order",
        (True, True): "over order, short",
    }[(over, short)]
    return outcome, over, short


def duplicate_of(
    paper: Paper, supplier: Supplier, records: Records, faults: frozenset[str]
) -> tuple[str, bool]:
    def days(one: Earlier) -> int:
        return abs((paper.issued - one.issued).days)

    def same_total(one: Earlier, window: int) -> bool:
        return (
            one.total == paper.total
            and one.currency == paper.currency
            and days(one) <= window
        )

    mine = [one for one in records.invoices if one.supplier == supplier.id]
    theirs = [one for one in records.invoices if one.supplier != supplier.id]
    if any(one.number == paper.number for one in mine):
        outcome = "number"
    elif any(same_total(one, 7) for one in mine):
        outcome = "seven days"
    elif any(same_total(one, 8) for one in mine):
        outcome = "eight days"
    elif any(one.number == paper.number or same_total(one, 7) for one in theirs):
        outcome = "other supplier"
    else:
        outcome = "none"
    window = 6 if "window 6" in faults else 8 if "window 8" in faults else 7
    pool = records.invoices if "all suppliers" in faults else tuple(mine)
    flagged = any(
        (one.number == paper.number and "total only" not in faults)
        or (same_total(one, window) and "number only" not in faults)
        for one in pool
    )
    return outcome, flagged


def decide(
    paper: Paper, records: Records, faults: frozenset[str] = frozenset()
) -> Verdict:
    supplier, supplier_outcome = supplier_of(paper, records, faults)
    if supplier is None:
        unjudged = dict.fromkeys(
            ("po", "amount", "side", "lines", "duplicate", "bank"), "no supplier"
        )
        return Verdict("on hold", ["supplier"], {"supplier": "none", **unjudged})
    reasons: set[str] = set()
    order, po, po_flagged = order_of(paper, supplier, records, faults)
    if po_flagged:
        reasons.add("purchase order" if paper.order is not None else "no order named")
    if po in FOUND and "found by total unsaid" not in faults:
        reasons.add("found by total")
    amount, side, lines = "no order", "none", "no order"
    if order is not None:
        difference = paper.total - order.total
        amount = amount_outcome(difference, order.total, paper.currency)
        side = "none" if difference == 0 else "over" if difference > 0 else "under"
        flagged = not tolerated(paper, order.total, faults)
        if (side == "over" and "overcharge passed" in faults) or (
            side == "under" and "undercharge passed" in faults
        ):
            flagged = False
        if difference == 0 and "equal reviewed" in faults:
            flagged = True
        if flagged:
            reasons.add("purchase order" if "amount as order" in faults else "amount")
        lines, over, short = lines_of(paper, order)
        if (over and "ordered unread" not in faults) or (
            short and "received unread" not in faults
        ):
            reasons.add("line items")
    dated = paper
    if "receipt window" in faults and order is not None and order.received_on:
        dated = replace(paper, issued=order.received_on)
    duplicate, duplicate_flagged = duplicate_of(dated, supplier, records, faults)
    if duplicate_flagged:
        reasons.add("duplicate")
    if paper.bank is None:
        bank = "not printed"
    elif supplier.bank is None:
        bank = "not on file"
    else:
        bank = "same" if supplier.bank == paper.bank else "changed"
    if bank in ("changed", "not on file") and "no bank rule" not in faults:
        reasons.add("bank account")
    ordered_reasons = [one for one in HOLDS + REVIEWS + NOTES if one in reasons]
    if reasons & set(HOLDS):
        decision = "on hold"
    elif reasons & set(REVIEWS):
        decision = "needs review"
    else:
        decision = "auto-accepted"
    return Verdict(
        decision,
        ordered_reasons,
        {
            "supplier": supplier_outcome,
            "po": po,
            "amount": amount,
            "side": side,
            "lines": lines,
            "duplicate": duplicate,
            "bank": bank,
        },
    )


def cases_of(split: str) -> tuple[list[dict[str, Any]], Records]:
    cases_file, seed_file = SPLITS[split]
    cases: list[dict[str, Any]] = json.loads((GOLDEN / cases_file).read_text())
    return cases, records_of((ROOT / "db" / seed_file).read_text())


def losses(
    cases: list[dict[str, Any]], records: Records, kept: set[str] | None = None
) -> dict[str, tuple[int, int, int]]:
    scored = [case for case in cases if kept is None or case["id"] in kept]
    papers = [paper_of(case["facts"]) for case in scored]
    found: dict[str, tuple[int, int, int]] = {}
    for name, fault in {"the decider of section 2": "", **ENGINES}.items():
        faults = frozenset({fault}) - {""}
        verdicts = [decide(paper, records, faults) for paper in papers]
        decisions = [
            verdict.decision != case["decision"]
            for verdict, case in zip(verdicts, scored, strict=True)
        ]
        reasons = [
            verdict.reasons != case["reasons"]
            for verdict, case in zip(verdicts, scored, strict=True)
        ]
        either = [one or other for one, other in zip(decisions, reasons, strict=True)]
        found[name] = (sum(decisions), sum(reasons), sum(either))
    return found


def unsealed_ids() -> set[str]:
    items = json.loads((GOLDEN / "sets.json").read_text())
    return {str(item["id"]) for item in sealed.unsealed(items)}


def test_the_decider_of_section_2_finds_every_label_of_every_paper() -> None:
    for split in SPLITS:
        cases, records = cases_of(split)
        assert cases
        for case in cases:
            verdict = decide(paper_of(case["facts"]), records)
            labels = {name: case[name] for name in verdict.outcomes}
            assert verdict.outcomes == labels, (split, case["id"])
            assert verdict.decision == case["decision"], (split, case["id"])
            assert verdict.reasons == case["reasons"], (split, case["id"])


def test_every_broken_engine_loses_five_papers_or_is_named() -> None:
    cases, records = cases_of("test")
    found = losses(cases, records)
    assert found.pop("the decider of section 2") == (0, 0, 0)
    named = documented_short()
    for name, (_, _, either) in found.items():
        if name not in named:
            assert either >= 5, (name, either)


def test_dev_and_the_rounds_of_calibration_tell_every_engine_but_two() -> None:
    lost = dict.fromkeys(ENGINES, 0)
    for split in SPLITS:
        if split != "test":
            found = losses(*cases_of(split))
            assert found.pop("the decider of section 2") == (0, 0, 0)
            for name, (_, _, either) in found.items():
                lost[name] += either
    assert {name for name, papers in lost.items() if papers < 4} == {
        "1% lost, VND",
        "1% of the invoice, not of the order",
    }


def table_cells() -> list[list[str]]:
    text = (ROOT / "docs" / "golden.md").read_text()
    return [
        [cell.strip() for cell in line.strip().strip("|").split("|")]
        for line in text.splitlines()
        if line.startswith("|")
    ]


def documented_rows() -> dict[str, tuple[int, ...]]:
    rows: dict[str, tuple[int, ...]] = {}
    for cells in table_cells():
        if cells[0] not in {"the decider of section 2", *ENGINES} or len(cells) < 7:
            continue
        counts = [re.fullmatch(r"(\d+) of \d+", cell) for cell in cells[1:6]]
        rows[cells[0]] = tuple(int(one.group(1)) if one else -1 for one in counts)
    return rows


def documented_short() -> set[str]:
    return {
        cells[0]
        for cells in table_cells()
        if cells[0] in ENGINES
        and len(cells) > 6
        and cells[6].startswith(("untried", "under five"))
    }


def test_the_document_prints_the_engines_table() -> None:
    cases, records = cases_of("test")
    everything = losses(cases, records)
    without = losses(cases, records, unsealed_ids())
    assert documented_rows() == {
        name: (*everything[name], without[name][0], without[name][1])
        for name in everything
    }
