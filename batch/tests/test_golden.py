import copy
import json
import sqlite3
import unicodedata
from datetime import date
from pathlib import Path
from typing import Any

import pytest
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.generator.generate import build, drawn_of
from fair_copy_batch.generator.hidden import hidden_of
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.golden import sealed, sets

ROOT = Path(__file__).resolve().parents[2]
GOLDEN = ROOT / "docs" / "golden"
ITEMS: list[dict[str, Any]] = json.loads((GOLDEN / "sets.json").read_text())
CASES: list[dict[str, Any]] = json.loads((GOLDEN / "cases.json").read_text())
GENERATED = [item for item in ITEMS if item["source"] == "generated"]
CORD_SPLIT = {"test": "test", "valid": "calibration", "train": "dev"}
CAP = {"VND": 10000, "GBP": 100, "USD": 100, "EUR": 100}
EVERY_OUTCOME = {
    "supplier": {"tax-id", "tax-id-other-name", "name", "one-letter", "none"},
    "po": {"open", "missing", "closed"},
    "amount": {"exact", "within", "outside", "cap"},
    "lines": {"match", "short"},
    "duplicate": {"none", "number", "seven-days", "eight-days"},
    "bank": {"same", "one-digit"},
}


def plain(name: str) -> str:
    folded = unicodedata.normalize("NFD", name.casefold())
    return " ".join("".join(c for c in folded if not unicodedata.combining(c)).split())


def one_edit(a: str, b: str) -> bool:
    if a == b:
        return True
    if abs(len(a) - len(b)) > 1:
        return False
    if len(a) == len(b):
        return sum(x != y for x, y in zip(a, b, strict=True)) == 1
    short, long = (a, b) if len(a) < len(b) else (b, a)
    return any(long[:at] + long[at + 1 :] == short for at in range(len(long)))


def same_party(a: sets.Party, b: sets.Party) -> bool:
    return (
        (bool(a.tax) and a.tax == b.tax)
        or (bool(a.bank) and a.bank == b.bank)
        or one_edit(plain(a.name), plain(b.name))
    )


def drawing_of(item: dict[str, Any]) -> sets.Drawing:
    return sets.drawing(str(item["paper"]), int(item["seed"]))


def test_every_document_stands_once_and_in_the_split_of_its_parties() -> None:
    ids = [item["id"] for item in ITEMS]
    assert len(ids) == len(set(ids))
    moved = [
        item["id"]
        for item in GENERATED
        if item["paper"] != "hi" and sets.split_of(drawing_of(item)) != item["split"]
    ]
    assert moved == []
    assert {item["split"] for item in GENERATED if item["paper"] == "hi"} == {"test"}


def test_no_supplier_buyer_or_shop_stands_on_two_sides() -> None:
    parties: dict[str, list[sets.Party]] = {}
    for item in GENERATED:
        found = drawing_of(item)
        parties.setdefault(str(item["split"]), []).extend(found.parties)
    crossing = [
        (a.name, b.name)
        for one in sets.SPLIT_NAMES
        for other in sets.SPLIT_NAMES
        if one < other
        for a in set(parties[one])
        for b in set(parties[other])
        if same_party(a, b)
    ]
    assert crossing == []


def test_a_supplier_renamed_by_one_letter_is_the_same_supplier() -> None:
    first = sets.Party("Lowmoor Courier Company Ltd", "", "")
    assert same_party(first, sets.Party("Lowmoor Courier Compahy Ltd", "", ""))
    assert same_party(first, sets.Party("Lowmoor Courier Company Lt", "", ""))
    assert not same_party(
        first, sets.Party("Silverbirch Training Partners Ltd", "", "")
    )


def test_held_out_layout_templates_and_official_splits_stay_on_their_side() -> None:
    assert {item["split"] for item in GENERATED if item["paper"] == "vn2"} == {"test"}
    templates = json.loads(
        (ROOT / "docs" / "data" / "fatura-templates.json").read_text()
    )
    for item in ITEMS:
        if item["source"] == "fatura":
            assert int(str(item["id"]).split("-")[1]) in templates[item["split"]]
        if item["source"] == "cord":
            assert CORD_SPLIT[str(item["id"]).split("-")[1]] == item["split"]


def test_the_spike_receipts_are_a_look_and_stay_out_of_the_fit() -> None:
    looked = [item for item in ITEMS if item.get("look") == "spike-1"]
    assert len(looked) == 29
    assert {(item["source"], item["split"]) for item in looked} == {
        ("cord", "calibration")
    }
    assert all(item["fit"] is False for item in looked)
    assert "spike" in (ROOT / "docs" / "evals" / "test-looks.md").read_text()


def test_no_two_seeds_give_one_paper() -> None:
    contents = [item["content"] for item in GENERATED]
    assert len(contents) == len(set(contents))
    for seed in range(1, 7):
        base = hidden_of(seed)
        twins = [
            item["id"]
            for item in GENERATED
            if item["paper"] != "hi"
            and int(item["seed"]) == base.seed
            and item["paper"] == base.paper
        ]
        assert twins == []


def test_every_drawing_comes_out_again_from_its_seed() -> None:
    changed = [
        item["id"]
        for item in GENERATED
        if sets.drawn_hash(drawn_of(int(item["seed"]), str(item["paper"]))[0])
        != item["drawn"]
    ]
    assert changed == []


def test_one_paper_of_each_split_and_kind_renders_to_its_hashes() -> None:
    picked: dict[tuple[str, str], dict[str, Any]] = {}
    for item in GENERATED:
        picked.setdefault((str(item["split"]), str(item["paper"])), item)
    chosen = list(picked.values())
    built = [build(int(item["seed"]), str(item["paper"])) for item in chosen]
    for item, one, result in zip(
        chosen, built, fill([b.draft for b in built]), strict=True
    ):
        assert sets.sha256(result.truth.encode()) == item["truth"]["sha256"]
        assert [sets.sha256(png) for png in one.rendered.pngs] == [
            page["sha256"] for page in item["pages"]
        ]


def test_the_damage_is_spread_by_its_plan() -> None:
    again = copy.deepcopy(GENERATED)
    for item in again:
        item.pop("damage")
    sets.damage_plan(again)
    assert [item["damage"] for item in again] == [item["damage"] for item in GENERATED]
    for split in ("test", "calibration"):
        members = [item for item in GENERATED if item["split"] == split]
        for kind in KINDS:
            on = [item for item in members if item["damage"]["kind"] == kind]
            assert len({item["paper"] for item in on}) >= 2
            assert {item["language"] for item in on} == {"en", "vi"}
        levels = [
            sum(item["damage"]["level"] == level for item in members)
            for level in LEVELS
        ]
        assert max(levels) - min(levels) <= 1


def test_the_sealed_thirty_come_out_again_and_opening_them_is_logged(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    listed = json.loads((GOLDEN / "sealed.json").read_text())
    assert sealed.sealed_list(ITEMS) == listed
    assert listed["count"] == 30 == len(set(listed["hashes"]))
    looks = tmp_path / "looks.md"
    looks.write_text("| head |\n")
    monkeypatch.setattr(sealed, "LOOKS", looks)
    assert sealed.opened("  ") == 1
    capsys.readouterr()
    assert sealed.opened("a test of the command") == 0
    assert len(capsys.readouterr().out.split()) == 30
    assert looks.read_text().splitlines()[-1].startswith("| ")
    assert "a test of the command" in looks.read_text()
    assert len(sealed.unsealed(ITEMS)) == len(ITEMS) - 30


def test_nothing_but_the_open_command_reads_the_sealed_list() -> None:
    readers = sorted(
        str(path.relative_to(ROOT))
        for folder in ("batch/src", "tools", "core/src", "evals", "site/src")
        for path in (ROOT / folder).rglob("*")
        if path.suffix in (".py", ".ts", ".tsx", ".js")
        and ("sealed.json" in path.read_text() or "SEALED" in path.read_text())
    )
    assert readers == ["batch/src/fair_copy_batch/golden/sealed.py"]


def by_rules(case: dict[str, Any]) -> str:
    holds = (
        case["supplier"] == "none"
        or case["bank"] == "one-digit"
        or case["duplicate"] in ("number", "seven-days")
    )
    reviews = (
        case["po"] in ("missing", "closed")
        or case["amount"] in ("outside", "cap")
        or case["lines"] == "short"
    )
    return "on hold" if holds else "needs review" if reviews else "auto-accepted"


def test_each_outcome_of_each_rule_has_ten_test_documents_and_its_decision() -> None:
    for rule, outcomes in EVERY_OUTCOME.items():
        counts = {
            outcome: sum(case[rule] == outcome for case in CASES)
            for outcome in outcomes
        }
        assert min(counts.values()) >= 10, (rule, counts)
    assert [case["decision"] for case in CASES] == [by_rules(case) for case in CASES]


def database() -> sqlite3.Connection:
    connection = sqlite3.connect(":memory:")
    connection.executescript((ROOT / "db" / "seed.sql").read_text())
    return connection


def supplier_found(
    db: sqlite3.Connection, facts: dict[str, Any]
) -> tuple[str, int | None]:
    row = db.execute(
        "SELECT id, name FROM suppliers WHERE tax_id = ?", (facts["taxId"],)
    ).fetchone()
    if row:
        return (
            "tax-id"
            if plain(row[1]) == plain(facts["supplier"])
            else "tax-id-other-name"
        ), row[0]
    for row in db.execute("SELECT id, name FROM suppliers WHERE tax_id IS NULL"):
        if plain(row[1]) == plain(facts["supplier"]):
            return "name", row[0]
        if one_edit(plain(row[1]), plain(facts["supplier"])):
            return "one-letter", row[0]
    return "none", None


def amount_of(invoice: int, ordered: int, currency: str) -> str:
    difference = abs(invoice - ordered)
    one = ordered // 100
    if difference == 0:
        return "exact"
    if difference <= min(one, CAP[currency]):
        return "within"
    return "cap" if difference <= one else "outside"


def test_the_records_make_each_case_and_no_order_or_shared_order_matters() -> None:
    db = database()
    for case in CASES:
        facts = case["facts"]
        found, owner = supplier_found(db, facts)
        assert found == case["supplier"], case["id"]
        if facts["bankAccount"] is not None and owner is not None:
            (bank,) = db.execute(
                "SELECT bank_account FROM suppliers WHERE id = ?", (owner,)
            ).fetchone()
            assert ("same" if bank == facts["bankAccount"] else "one-digit") == case[
                "bank"
            ]
        if facts["poNumber"] is not None:
            rows = db.execute(
                "SELECT id, supplier_id, status, total_minor FROM purchase_orders"
                " WHERE number = ?",
                (facts["poNumber"],),
            ).fetchall()
            assert len(rows) <= 1
            mine = [row for row in rows if row[1] == owner]
            status = "missing" if not mine else mine[0][2]
            assert status == case["po"], case["id"]
            if status == "open":
                order_id, _, _, ordered = mine[0]
                assert (
                    amount_of(facts["total"], ordered, facts["currency"])
                    == case["amount"]
                )
                received = [
                    row[0]
                    for row in db.execute(
                        "SELECT received_milli FROM goods_receipts"
                        " WHERE purchase_order_id = ? ORDER BY line",
                        (order_id,),
                    )
                ]
                invoiced = [quantity for quantity, _ in facts["lines"]]
                short = any(r < q for r, q in zip(received, invoiced, strict=True))
                assert ("short" if short else "match") == case["lines"]
        earlier = (
            db.execute(
                "SELECT number, issue_date, total_minor FROM invoices"
                " WHERE supplier_id = ?",
                (owner,),
            ).fetchall()
            if owner is not None
            else []
        )
        issued = date.fromisoformat(facts["issueDate"])
        outcome = "none"
        for number, day, total in earlier:
            gap = abs((issued - date.fromisoformat(day)).days)
            if number == facts["number"]:
                outcome = "number"
            elif total == facts["total"] and gap <= 7 and outcome != "number":
                outcome = "seven-days"
            elif total == facts["total"] and gap == 8 and outcome == "none":
                outcome = "eight-days"
        assert outcome == case["duplicate"], case["id"]
    for one in CASES:
        for other in CASES:
            if (
                one["id"] >= other["id"]
                or one["facts"]["supplier"] != other["facts"]["supplier"]
            ):
                continue
            a, b = one["facts"], other["facts"]
            gap = abs(
                (
                    date.fromisoformat(a["issueDate"])
                    - date.fromisoformat(b["issueDate"])
                ).days
            )
            assert a["number"] != b["number"]
            assert not (a["total"] == b["total"] and gap <= 7)
            assert a["poNumber"] is None or a["poNumber"] != b["poNumber"]
