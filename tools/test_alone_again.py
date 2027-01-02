from alone_again import (
    Paper,
    Value,
    counted_again,
    groups_again,
    groups_reported,
    paired,
    parts_of,
    passed_where_unsure,
    read,
    reported,
    same,
    threshold,
)


def lowest(own: list[float]) -> float:
    return own[0]


def paper(group: str, *values: tuple[float, bool]) -> Paper:
    found = [Value([score], right) for score, right in values]
    return Paper("fatura", group, len(found), found)


def test_lines_are_paired_by_what_agrees_and_then_by_where_they_stand() -> None:
    assert paired([[1, 3], [0, 1]]) == {0: 1}
    assert paired([[1, 2], [0, 1]]) == {0: 0, 1: 1}
    assert paired([[1, 2], [1, 1]]) == {0: 1, 1: 0}
    assert paired([[1, 1], [1, 1]]) == {0: 0, 1: 1}
    assert paired([[0, 0]]) == {}
    assert paired([[1], [1]]) == {0: 0}


def test_two_writings_of_one_value_are_the_same() -> None:
    assert same("supplierName", "ho\u00e0 b\u00ecnh \u2013 1", "h\u00f2a b\u00ecnh - 1")
    assert same("number", "INV-0012/a", "inv 0012A")
    assert not same("number", "INV-12", "INV-012")
    assert same("buyerAddress", "1 high st, wick", "1 high st\nwick")
    assert not same(
        "total", {"minor": 5, "currency": "GBP"}, {"minor": 5, "currency": "USD"}
    )
    assert same("supplierTaxId", {"country": "GB", "id": "7"}, {"id": "7"})


def test_a_threshold_keeps_one_fault_in_fifty() -> None:
    right = [(0.9, True)] * 49
    assert threshold([paper("a", *right, (0.9, False))], lowest) == 0.9
    assert threshold([paper("a", *right[1:], (0.9, False))], lowest) is None
    assert threshold([paper("a", *right, (0.8, False), (0.7, False))], lowest) == 0.9
    later = [(0.7, True)] * 50
    assert threshold([paper("a", *right, (0.8, False), *later)], lowest) == 0.7


def test_a_group_stays_in_one_part() -> None:
    papers = [paper(name) for name in ["a"] * 3 + ["b"] * 2 + list("cdefg")]
    assert parts_of(papers) == {"a": 0, "b": 1, "c": 2, "d": 3, "e": 4, "f": 2, "g": 3}


def test_every_row_of_the_report_is_counted_again() -> None:
    assert counted_again() == reported()
    assert groups_again() == groups_reported()


def test_what_passed_where_damage_may_hide_it_is_counted_again() -> None:
    of = read("site/src/gallery/wrong.json")["of"]
    assert passed_where_unsure() == (of["unsure"], of["unsureAndOther"])
