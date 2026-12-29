import copy
import json
import unicodedata
from datetime import date
from pathlib import Path
from typing import Any

import pytest
from fair_copy_batch.damage.kinds import KINDS, LEVELS
from fair_copy_batch.generator.generate import build, drawn_of
from fair_copy_batch.generator.hidden import hidden_of
from fair_copy_batch.generator.truth import fill
from fair_copy_batch.golden import cases, sealed, sets

ROOT = Path(__file__).resolve().parents[2]
GOLDEN = ROOT / "docs" / "golden"
ITEMS: list[dict[str, Any]] = json.loads((GOLDEN / "sets.json").read_text())
CASES: list[dict[str, Any]] = json.loads((GOLDEN / "cases.json").read_text())
GENERATED = [item for item in ITEMS if item["source"] == "generated"]
CORD_SPLIT = {"test": "test", "valid": "calibration", "train": "dev"}
DEV_CASES: list[dict[str, Any]] = json.loads((GOLDEN / "cases-dev.json").read_text())
SPIKE_MARKED = "22ac7cd01966eab265ea35d8091b51e95b3e69a97b85a5c84cfa94abad0cb6cb"
RULES = ("supplier", "po", "amount", "side", "lines", "duplicate", "bank", "decision")
NEUTRAL = {
    "supplier": "tax ID",
    "po": "open",
    "amount": "exact",
    "lines": "match",
    "duplicate": "none",
    "bank": "same",
}
CHANGING = {
    "supplier": ("none",),
    "po": ("closed", "missing", "other supplier", "no order named", "several by total"),
    "amount": ("cap", "one per cent", "outside"),
    "lines": ("short", "over order"),
    "duplicate": ("number", "seven days"),
    "bank": ("changed",),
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


def test_the_decision_table_of_cases_gives_every_committed_decision() -> None:
    for case in CASES + DEV_CASES:
        assert cases.decision(case) == (case["decision"], case["reasons"]), case["id"]


def only_reason(case: dict[str, Any], rule: str) -> bool:
    if case["supplier"] == "none":
        return rule == "supplier"
    neutral = {**case, rule: NEUTRAL[rule]}
    if rule == "po" and case["po"] in cases.NO_ORDER:
        neutral.update(amount="exact", lines="match")
    return bool(cases.decision(neutral)[0] != case["decision"])


def outcome_rows(chosen: list[dict[str, Any]], kept: set[str]) -> list[list[str]]:
    rows = []
    for rule in RULES:
        for outcome in sorted({str(case[rule]) for case in chosen}):
            members = [case for case in chosen if case[rule] == outcome]
            alone = (
                str(sum(only_reason(case, rule) for case in members))
                if outcome in CHANGING.get(rule, ())
                else "—"
            )
            unsealed = sum(case["id"] in kept for case in members)
            rows.append([rule, outcome, str(len(members)), str(unsealed), alone])
    return rows


def test_each_changing_outcome_is_the_only_reason_on_some_papers() -> None:
    for rule, outcomes in CHANGING.items():
        for outcome in outcomes:
            alone = [
                case["id"]
                for case in CASES
                if case[rule] == outcome and only_reason(case, rule)
            ]
            assert len(alone) >= 2, (rule, outcome, alone)
    for amount in ("within", "cap", "one per cent", "outside"):
        sides = {case["side"] for case in CASES if case["amount"] == amount}
        assert sides == {"over", "under"}, amount


def test_ten_english_invoices_are_wholly_clean() -> None:
    clean = [
        case
        for case in CASES
        if case["facts"]["poNumber"] is not None
        and (case["po"], case["amount"], case["lines"], case["duplicate"], case["bank"])
        == ("open", "exact", "match", "none", "same")
    ]
    assert len(clean) >= 10
    assert all(case["decision"] == "auto-accepted" for case in clean)


def test_the_document_prints_every_outcome_with_and_without_the_sealed() -> None:
    kept = {str(item["id"]) for item in sealed.unsealed(ITEMS)}
    text = (ROOT / "docs" / "golden.md").read_text()
    printed = [
        cells
        for cells in (
            [cell.strip() for cell in line.strip().strip("|").split("|")]
            for line in text.splitlines()
            if line.startswith("|")
        )
        if cells[0] in RULES and len(cells) == 5
    ]
    assert printed == outcome_rows(CASES, kept)


def test_small_invoices_and_the_changed_account_are_drawn_by_their_rule() -> None:
    for chosen, split in ((CASES, "test"), (DEV_CASES, "dev")):
        invoices = [
            case for case in chosen if str(case["id"]).startswith("generated-0")
        ]
        changed = [
            case
            for case in invoices
            if case["facts"]["supplier"] == sets.ACCOUNT_CHANGED[split]
        ]
        small = [
            case
            for case in invoices
            if case not in changed and case["facts"]["total"] < sets.SMALL_UNDER
        ]
        assert len(changed) == sets.AT_MOST_CHANGED
        assert len(small) == sets.SMALL_INVOICES
        assert len(invoices) == sets.GENERATED[split]["invoice"]


def test_every_split_holds_the_papers_it_was_drawn_with() -> None:
    counts: dict[tuple[str, str, str], int] = {}
    for item in ITEMS:
        key = (str(item["split"]), str(item["source"]), str(item.get("paper", "")))
        counts[key] = counts.get(key, 0) + 1
    wanted = {
        (split, "generated", paper): count
        for split, papers in sets.GENERATED.items()
        for paper, count in papers.items()
    }
    wanted.update(
        {
            (split, source, ""): count
            for source, sizes in sets.PUBLIC.items()
            for split, count in sizes.items()
        }
    )
    wanted.update({("test", source, ""): count for source, count in sets.EMPTY.items()})
    assert counts == wanted
    empty = [item for item in ITEMS if item.get("state") == "empty"]
    assert empty == sets.empty_places()


def test_the_spike_mark_stands_on_the_labels_it_was_matched_to() -> None:
    marked = sorted(str(item["id"]) for item in ITEMS if item.get("look") == "spike-1")
    assert sets.sha256("\n".join(marked).encode()) == SPIKE_MARKED


def test_no_two_papers_meet_a_rule_between_them() -> None:
    for chosen in (CASES, DEV_CASES):
        for one in chosen:
            for other in chosen:
                a, b = one["facts"], other["facts"]
                if one["id"] >= other["id"] or a["supplier"] != b["supplier"]:
                    continue
                days = abs(
                    (
                        date.fromisoformat(a["issueDate"])
                        - date.fromisoformat(b["issueDate"])
                    ).days
                )
                assert a["number"] != b["number"], (one["id"], other["id"])
                assert not (a["total"] == b["total"] and days <= 8)
                assert a["poNumber"] is None or a["poNumber"] != b["poNumber"]


def test_the_answer_keys_look_for_no_currency_printed_only_as_a_symbol() -> None:
    found: dict[str, set[str]] = {}
    for split in ("test", "calibration"):
        key = json.loads(
            (ROOT / "evals" / "keys" / f"generated-{split}.json").read_text()
        )
        for document in key["documents"]:
            paper = str(document["id"]).rsplit("-", 1)[0]
            status = document["truth"]["fields"]["currency"]["status"]
            found.setdefault(paper, set()).add(status)
    assert found["generated-receipt"] == {"not-looked-for"}
    assert found["generated-vn2"] == {"not-looked-for"}
    assert all("absent" not in statuses for statuses in found.values())


def test_the_answer_keys_hold_every_unsealed_document_and_no_sealed_one() -> None:
    kept = {str(item["id"]) for item in sealed.unsealed(ITEMS)}
    for split in ("test", "calibration"):
        for source in ("generated", "cord", "fatura"):
            key = json.loads(
                (ROOT / "evals" / "keys" / f"{source}-{split}.json").read_text()
            )
            wanted = sorted(
                str(item["id"])
                for item in ITEMS
                if item["split"] == split
                and item["source"] == source
                and str(item["id"]) in kept
            )
            assert [document["id"] for document in key["documents"]] == wanted
