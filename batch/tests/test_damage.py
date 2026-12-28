import json
from dataclasses import replace
from datetime import date, datetime
from functools import cache
from typing import Any, cast

import cv2
import numpy as np
import pytest
from fair_copy_batch.damage import document as document_module
from fair_copy_batch.damage.document import (
    Base,
    Damaged,
    Refused,
    applied,
    base_from,
    base_of,
    damage,
    facts_of,
    filled_truths,
    mark_rect,
)
from fair_copy_batch.damage.geometry import (
    Map,
    Rect,
    box_through,
    corners,
    identity,
    mapped,
    warped,
)
from fair_copy_batch.damage.hashes import TABLE, table
from fair_copy_batch.damage.kinds import (
    KINDS,
    STAMP_WORDS,
    camera_map,
    damaged,
    draw,
    fold_map,
    stained,
    tilt_map,
)
from fair_copy_batch.damage.readable import (
    FLOOR,
    Seen,
    characters,
    doubtful,
    grey,
    judged,
    marked,
)
from fair_copy_batch.generator.generate import build
from fair_copy_batch.generator.receipt import draw_receipt
from fair_copy_batch.generator.truth import fill

GEOMETRIC = ("tilt", "camera", "fold")


@cache
def base(paper: str, seed: int) -> Base:
    built = build(seed, paper)
    return base_from(built, json.loads(fill([built.draft])[0].truth))


def record(one: Damaged) -> dict[str, Any]:
    return cast(dict[str, Any], one.record)


def truth(one: Base | Damaged) -> dict[str, Any]:
    return cast(dict[str, Any], one.truth)


def hashes(one: Damaged) -> list[str]:
    return [str(page["sha256"]) for page in record(one)["pages"]]


def ink(one: Base, page: int) -> np.ndarray:
    seen = one.pages[page].min(axis=2)
    empty = one.blanks[page].min(axis=2)
    return ((seen < 160) & (empty >= 160)).astype(np.uint8) * 255


def stray_ink(one: Base, maps: tuple[Map, ...]) -> list[tuple[int, int, int]]:
    misses = []
    for index, page_map in enumerate(maps):
        mask = ink(one, index)
        moved, _ = warped(np.dstack([mask, mask, mask]), page_map)
        rows, columns = np.nonzero(moved[..., 0] >= 128)
        boxes = [
            box_through(page_map, mark_rect(mark, one.scale))
            for mark in one.marks
            if mark.page == index + 1
        ]
        inside = np.zeros(rows.shape, dtype=bool)
        for rect in boxes:
            assert rect is not None
            x0, y0, x1, y1 = rect
            inside |= (
                (columns + 0.5 >= x0)
                & (columns + 0.5 <= x1)
                & (rows + 0.5 >= y0)
                & (rows + 0.5 <= y1)
            )
        misses += [
            (index + 1, int(c), int(r))
            for r, c in zip(rows[~inside], columns[~inside], strict=True)
        ]
    return misses


def truth_places(made: Base | Damaged, status: str = "read") -> dict[str, Any]:
    found = {
        name: value["at"]
        for name, value in truth(made)["fields"].items()
        if value.get("status") == status
    }
    for index, row in enumerate(truth(made)["lineItems"].get("rows", [])):
        for cell, value in row.items():
            if cell != "at" and value.get("status") == status:
                found[f"row-{index}-{cell}"] = value["at"]
    return found


def test_one_seed_gives_the_same_image_twice_and_another_seed_another() -> None:
    one = base("receipt", 10)
    for kind in ("noise", "stain", "fold", "stamp"):
        first = damage(one, kind, "heavy", 7)
        assert hashes(first) == hashes(damage(one, kind, "heavy", 7))
        assert hashes(first) != hashes(damage(one, kind, "heavy", 8))


def test_the_record_alone_makes_the_same_image_again() -> None:
    one = base("invoice", 15)
    made = damage(one, "camera", "heavy")
    record = json.loads(json.dumps(made.record))
    parameters = [page["parameters"] for page in record["pages"]]
    again = applied(one, record["kind"], record["level"], record["seed"], parameters)
    assert hashes(again) == hashes(made)
    assert (
        draw(record["kind"], record["level"], record["seed"], facts_of(one))
        == parameters
    )
    assert record["base"]["pages"] == [
        document_module.pixel_hash(page) for page in one.pages
    ]


def test_the_committed_table_of_hashes_comes_out_again() -> None:
    assert table() == json.loads(TABLE.read_text())


@pytest.mark.parametrize(
    "case",
    [
        (paper, seed, kind, level)
        for paper, seed in (("invoice", 15), ("receipt", 10), ("long", 1), ("vn1", 9))
        for kind, level in (
            ("tilt", "heavy"),
            ("camera", "heavy"),
            ("fold", "heavy"),
            ("fold", "medium"),
        )
    ],
    ids=lambda case: "-".join(map(str, case)),
)
def test_every_dark_pixel_of_a_value_goes_where_its_box_goes(
    case: tuple[str, int, str, str],
) -> None:
    paper, seed, kind, level = case
    one = base(paper, seed)
    made = damage(one, kind, level)
    misses = stray_ink(one, made.maps)
    assert (len(misses), misses[:5]) == (0, [])


def test_nothing_of_the_page_leaves_the_image_at_the_steepest_angles() -> None:
    one = base("invoice", 15)
    page = one.pages[0]
    height, width = page.shape[:2]
    camera = draw("camera", "heavy", 3, facts_of(one))[0]
    tilt = draw("tilt", "heavy", 3, facts_of(one))[0]
    fold = draw("fold", "heavy", 3, facts_of(one))[0]
    for steep in (
        camera_map(page, {**camera, "pitch": 370, "roll": 400, "yaw": 60}),
        camera_map(page, {**camera, "pitch": 370, "roll": -400, "yaw": -60}),
        tilt_map(page, {**tilt, "angle": 1030}),
        tilt_map(page, {**tilt, "angle": -1030}),
        fold_map(page, fold),
    ):
        edges: list[Rect] = [
            (0.0, 0.0, 12.0, 12.0),
            (width - 12.0, height - 12.0, float(width), float(height)),
            (0.0, height - 12.0, 12.0, float(height)),
            (width - 12.0, 0.0, float(width), 12.0),
        ]
        for rect in edges:
            moved = box_through(steep, rect)
            assert moved is not None
            x0, y0, x1, y1 = moved
            assert 0 <= x0 < x1 <= steep.width
            assert 0 <= y0 < y1 <= steep.height


def test_a_value_across_a_fold_keeps_its_ink_inside_one_box() -> None:
    one = base("invoice", 15)
    total = next(mark for mark in one.marks if mark.key == "total")
    _x0, y0, _x1, y1 = mark_rect(total, one.scale)
    fold = draw("fold", "light", 5, facts_of(one))[0]
    across = {
        **fold,
        "lines": [["h", int((y0 + y1) / 2)]],
        "across": [0],
        "down": [25, -25],
    }
    made = applied(one, "fold", "light", 5, [across])
    parts = [
        part for part in made.maps[0].parts if part.rect[1] < y1 and part.rect[3] > y0
    ]
    assert len(parts) == 2
    assert stray_ink(one, made.maps) == []


@pytest.mark.parametrize(
    "case",
    [
        ("invoice", 15),
        ("invoice", 391),
        ("receipt", 10),
        ("order", 1),
        ("long", 1),
        ("vn1", 9),
        ("vn2", 2),
        ("hi", 6),
    ],
    ids=lambda case: f"{case[0]}-{case[1]}",
)
def test_every_value_of_a_clean_page_reads(case: tuple[str, int]) -> None:
    one = base(*case)
    lost = []
    for mark in one.marks:
        page = one.pages[mark.page - 1]
        height, width = page.shape[:2]
        seen = judged(
            page,
            one.blanks[mark.page - 1],
            page,
            identity(width, height),
            mark_rect(mark, one.scale),
            one.truth.get("locale") == "vi-VN",
        )
        if not seen.readable:
            lost.append(mark.key)
    assert lost == []


def covered(one: Base, keys: tuple[str, ...]) -> list[np.ndarray]:
    pages = [page.copy() for page in one.pages]
    for mark in one.marks:
        if mark.key in keys:
            x0, y0, x1, y1 = (int(v) for v in mark_rect(mark, one.scale))
            pages[mark.page - 1][y0 + 2 : y1 - 2, (x0 + x1) // 2 : x1] = 255
    return pages


@pytest.mark.parametrize(
    "case",
    [
        ("invoice", 15, ("total",), "total", "amountDue"),
        ("invoice", 15, ("number",), "number", "number-copy"),
        ("receipt", 1, ("total",), "total", "total-copy"),
        ("invoice", 15, ("total", "amountDue"), "total", None),
    ],
    ids=["total-at-amount-due", "number-at-reference", "total-at-card-line", "both"],
)
def test_a_first_copy_gone_is_read_at_the_second_and_both_gone_is_unreadable(
    monkeypatch: pytest.MonkeyPatch,
    case: tuple[str, int, tuple[str, ...], str, str | None],
) -> None:
    paper, seed, keys, field, second = case
    one = base(paper, seed)
    marks = {mark.key: mark for mark in one.marks}
    pages = covered(one, keys)
    monkeypatch.setattr(
        document_module,
        "damaged",
        lambda kind, page, p: (pages[0], identity(page.shape[1], page.shape[0])),
    )
    made = applied(one, "stain", "heavy", 1, [{}])
    value = truth(made)["fields"][field]
    assert value["status"] == ("unreadable" if second is None else "read")
    place = marks[second or field]
    assert value["at"][0]["box"][1] == pytest.approx(
        mark_rect(place, one.scale)[1] / pages[0].shape[0], abs=1e-5
    )
    if second is not None:
        height, width = pages[0].shape[:2]
        copy = judged(
            one.pages[0],
            one.blanks[0],
            pages[0],
            identity(width, height),
            mark_rect(place, one.scale),
            marked(one.texts.get(second, "")),
        )
        entry = record(made)["values"][field]
        assert entry["copy"] == second and entry["readable"] and copy.readable
        assert (entry["score"], entry["height"]) == (copy.score, copy.height)


def test_a_stain_over_one_digit_of_the_total_leaves_it_readable() -> None:
    one = base("invoice", 15)
    total = next(mark for mark in one.marks if mark.key == "total")
    _x0, y0, x1, y1 = mark_rect(total, one.scale)
    spill = {
        "rings": [],
        "spill": {"x": int(x1) - 14, "y": int((y0 + y1) / 2), "radius": 14},
        "darkness": 65,
        "seed": 3,
    }
    made = applied(one, "stain", "heavy", 1, [spill])
    assert truth(made)["fields"]["total"]["status"] == "read"
    assert record(made)["values"]["total"]["readable"]
    assert not np.array_equal(stained(one.pages[0], spill), one.pages[0])


def test_a_page_of_nothing_but_a_header_takes_every_heavy_damage() -> None:
    one = base("invoice", 15)
    page = one.pages[0].copy()
    page[300:] = 255
    header = replace(
        one,
        pages=(page,),
        blanks=(
            np.where(
                np.arange(page.shape[0])[:, None, None] < 300, one.blanks[0], 255
            ).astype(np.uint8),
        ),
    )
    content = facts_of(header)[0].content
    assert content[3] <= 300
    for kind in KINDS:
        made = damage(header, kind, "heavy")
        assert not record(made)["values"]["total"]["readable"]
        assert truth(made)["fields"]["total"]["status"] == "unreadable"
        assert record(made)["values"]["supplierName"]["readable"] or kind in (
            "blur",
            "fade",
            "noise",
        )


def test_a_stamp_larger_than_its_margin_and_one_half_off_the_page() -> None:
    one = base("receipt", 10)
    made = damage(one, "stamp", "light")
    stamp = record(made)["pages"][0]["parameters"]
    assert made.pages[0].shape == one.pages[0].shape
    off = applied(one, "stamp", "light", 1, [{**stamp, "x": 4, "y": 4}])
    assert off.pages[0].shape == one.pages[0].shape
    assert not np.array_equal(off.pages[0], one.pages[0])


def lines_of(seed: int) -> int:
    return len(draw_receipt(seed).lines)


def test_the_shortest_and_the_longest_receipt_take_every_heavy_damage() -> None:
    counts = {seed: lines_of(seed) for seed in range(1, 201)}
    shortest = min(counts, key=lambda seed: counts[seed])
    longest = max(counts, key=lambda seed: counts[seed])
    made = [
        damage(base("receipt", seed), kind, "heavy")
        for seed in (shortest, longest)
        for kind in KINDS
    ]
    assert len(filled_truths(made)) == 2 * len(KINDS)


@pytest.mark.parametrize("seed", range(1, 7), ids=lambda seed: f"HI-{seed}")
def test_every_hidden_line_is_recorded_as_read_or_not(seed: int) -> None:
    made = damage(base("hi", seed), "fade", "heavy")
    assert isinstance(record(made)["hidden"]["readable"], bool)


def test_the_pale_line_reads_clean_and_not_under_heavy_fade() -> None:
    one = base("hi", 6)
    mark = next(mark for mark in one.marks if mark.key == "hidden")
    page = one.pages[0]
    height, width = page.shape[:2]
    assert judged(
        page,
        one.blanks[0],
        page,
        identity(width, height),
        mark_rect(mark, one.scale),
        True,
    ).readable
    assert not record(damage(one, "fade", "heavy"))["hidden"]["readable"]


def test_an_image_of_another_size_than_the_truths_page_is_refused() -> None:
    one = base("invoice", 15)
    page = one.pages[0]
    smaller = np.asarray(
        cv2.resize(page, (page.shape[1], page.shape[0] - 40)), dtype=np.uint8
    )
    with pytest.raises(Refused, match=r"is 1240x1714, the page of its truth 1240x1754"):
        base_of(one.truth, [smaller])


def test_each_page_of_a_long_invoice_gets_its_own_share() -> None:
    one = base("long", 1)
    assert len(one.pages) == 2
    stain = [
        page["parameters"] for page in record(damage(one, "stain", "heavy"))["pages"]
    ]
    assert sum(bool(p) for p in stain) == 1
    total_page = next(mark.page for mark in one.marks if mark.key == "total")
    stamp = [
        page["parameters"] for page in record(damage(one, "stamp", "heavy"))["pages"]
    ]
    assert [bool(p) for p in stamp] == [n == total_page for n in (1, 2)]
    angles = [
        page["parameters"]["angle"]
        for page in record(damage(one, "tilt", "light"))["pages"]
    ]
    assert angles[0] != angles[1] and abs(angles[0] - angles[1]) <= 60


@pytest.mark.parametrize(
    "case", [("invoice", 15), ("vn1", 9)], ids=lambda case: case[0]
)
def test_a_stamp_says_received_or_paid_in_the_papers_language_with_a_later_date(
    case: tuple[str, int],
) -> None:
    one = base(*case)
    language = "vi" if truth(one)["locale"] == "vi-VN" else "en"
    issued = date.fromisoformat(truth(one)["fields"]["issueDate"]["value"])
    for seed in range(1, 6):
        stamp = next(p for p in draw("stamp", "medium", seed, facts_of(one)) if p)
        assert stamp["word"] in STAMP_WORDS[language]
        assert datetime.strptime(str(stamp["date"]), "%d/%m/%Y").date() > issued


def test_light_damage_leaves_nearly_every_value_readable() -> None:
    values = lost = 0
    for case in (("invoice", 15), ("receipt", 10), ("vn1", 9)):
        for kind in KINDS:
            seen = record(damage(base(*case), kind, "light"))["values"]
            values += len(seen)
            lost += sum(not value["readable"] for value in seen.values())
    assert lost <= values // 50


@pytest.mark.parametrize(
    "case",
    [
        (paper, seed, level)
        for paper, seed in (("invoice", 15), ("receipt", 10))
        for level in ("light", "medium", "heavy")
    ],
    ids=lambda case: "-".join(map(str, case)),
)
def test_a_point_on_a_crease_lands_on_one_place_from_both_sides(
    case: tuple[str, int, str],
) -> None:
    paper, seed, level = case
    one = base(paper, seed)
    page = one.pages[0]
    folded = fold_map(page, draw("fold", level, 9, facts_of(one))[0])
    shared = 0
    for a in folded.parts:
        for b in folded.parts:
            if a is b:
                continue
            x0, y0 = max(a.rect[0], b.rect[0]), max(a.rect[1], b.rect[1])
            x1, y1 = min(a.rect[2], b.rect[2]), min(a.rect[3], b.rect[3])
            if (x0 == x1) != (y0 == y1) and x0 <= x1 and y0 <= y1:
                for step in range(11):
                    x, y = x0 + (x1 - x0) * step / 10, y0 + (y1 - y0) * step / 10
                    assert mapped(a.matrix, x, y) == pytest.approx(
                        mapped(b.matrix, x, y), abs=1e-6
                    )
                shared += 1
    assert shared >= 2


def test_a_till_roll_is_folded_across_and_never_down_its_middle() -> None:
    one = base("receipt", 10)
    for level in ("light", "medium", "heavy"):
        for seed in range(1, 6):
            lines = draw("fold", level, seed, facts_of(one))[0]["lines"]
            assert isinstance(lines, list)
            assert lines and {axis for axis, _ in lines} == {"h"}


def test_unreadable_below_its_kinds_upper_edge_or_under_the_floor_is_doubtful() -> None:
    def seen(score: float, height: float = 12.0) -> Seen:
        return Seen(score >= 1.0, 4, int(score < 1.0), 50, 0.7, score, height)

    edges = {"blur": 1.0, "camera": 1.0, "noise": 1.45, "fold": 1.2}
    for kind in KINDS:
        edge = edges.get(kind, 1.1)
        assert doubtful(kind, seen(round(edge - 0.001, 3)))
        assert not doubtful(kind, seen(edge))
        assert doubtful(kind, seen(0.2)) and doubtful(kind, seen(0.999))
        assert doubtful(kind, seen(1.6, FLOOR - 0.5))
        assert not doubtful(kind, seen(1.6, FLOOR))


@pytest.mark.parametrize(
    "case",
    [
        ("receipt", 10, "noise", "heavy"),
        ("vn1", 9, "blur", "heavy"),
        ("hi", 6, "noise", "light"),
        ("hi", 6, "fade", "medium"),
    ],
    ids=lambda case: "-".join(map(str, case)),
)
def test_no_value_stands_unreadable_without_doubt(
    case: tuple[str, int, str, str],
) -> None:
    paper, seed, kind, level = case
    made = damage(base(paper, seed), kind, level)
    entries = dict(record(made)["values"])
    if "hidden" in record(made):
        entries["hidden"] = record(made)["hidden"]
    assert any(not entry["readable"] for entry in entries.values())
    plain = [
        key
        for key, entry in entries.items()
        if not entry["readable"] and not entry["doubtful"]
    ]
    assert plain == []
    for key, place in truth_places(made, "unreadable").items():
        assert place and entries[key]["doubtful"]


def test_the_tiny_hidden_line_is_doubtful_at_best_even_clean() -> None:
    hidden = record(damage(base("hi", 5), "tilt", "light"))["hidden"]
    assert hidden["height"] < FLOOR and hidden["doubtful"]


def through_part(page_map: Map, x: float, y: float) -> tuple[float, float]:
    part = next(
        part
        for part in page_map.parts
        if part.rect[0] <= x <= part.rect[2] and part.rect[1] <= y <= part.rect[3]
    )
    return mapped(part.matrix, x, y)


def ink_centre(one: Base, key: str, page_map: Map) -> tuple[float, float]:
    mark = next(mark for mark in one.marks if mark.key == key)
    x0, y0, x1, y1 = (int(v) for v in mark_rect(mark, one.scale))
    page, blank = one.pages[mark.page - 1], one.blanks[mark.page - 1]
    seen = np.abs(grey(blank[y0:y1, x0:x1]) - grey(page[y0:y1, x0:x1])) >= 16
    rows, columns = np.nonzero(seen)
    return through_part(page_map, x0 + columns.mean() + 0.5, y0 + rows.mean() + 0.5)


@pytest.mark.parametrize(
    "case",
    [("receipt", 10, "tilt"), ("invoice", 15, "fold")],
    ids=lambda case: "-".join(map(str, case)),
)
def test_each_value_is_nearest_the_centre_of_its_own_box_never_inside_a_box(
    case: tuple[str, int, str],
) -> None:
    paper, seed, kind = case
    one = base(paper, seed)
    made = damage(one, kind, "heavy")
    page_map = made.maps[0]
    values = record(made)["values"]
    places = truth_places(made)
    clean = truth_places(one)
    marks = {mark.key: mark for mark in one.marks}
    height, width = one.pages[0].shape[:2]

    def scaled(point: list[float]) -> tuple[float, float]:
        return (point[0] * page_map.width, point[1] * page_map.height)

    for key in places:
        at = values[key]["at"][0]
        if "copy" in values[key]:
            rect = mark_rect(marks[values[key]["copy"]], one.scale)
        else:
            x0, y0, x1, y1 = clean[key][0]["box"]
            rect = (x0 * width, y0 * height, x1 * width, y1 * height)
        points = [((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2), *corners(rect)]
        expected = [v for x, y in points for v in through_part(page_map, x, y)]
        got = [v for point in [at["centre"], *at["corners"]] for v in scaled(point)]
        assert got == pytest.approx(expected, abs=0.01)
    centres = {key: scaled(values[key]["at"][0]["centre"]) for key in places}
    readings = {
        key: ink_centre(one, values[key].get("copy", key), page_map) for key in places
    }
    nearest = {
        key: min(
            centres,
            key=lambda other: (
                (centres[other][0] - x) ** 2 + (centres[other][1] - y) ** 2
            ),
        )
        for key, (x, y) in readings.items()
    }
    assert [key for key, found in nearest.items() if found != key] == []
    if kind == "tilt":
        inside_another = [
            key
            for key, (x, y) in readings.items()
            for other, at in places.items()
            if other != key
            and one.texts.get(other) != one.texts.get(key)
            and any(
                place["box"][0] * page_map.width
                <= x
                <= place["box"][2] * page_map.width
                and place["box"][1] * page_map.height
                <= y
                <= place["box"][3] * page_map.height
                for place in at
            )
        ]
        assert len(set(inside_another)) >= 3
        hidden = record(damage(base("hi", 6), "tilt", "heavy"))["hidden"]
        assert len(hidden["at"][0]["corners"]) == 4


@pytest.mark.parametrize("case", [("fold", 1), ("tilt", 1), ("fold", 100)], ids=str)
def test_the_boxes_written_into_the_truth_hold_the_damaged_ink_on_every_page(
    monkeypatch: pytest.MonkeyPatch, case: tuple[str, int]
) -> None:
    kind, seed = case
    one = base("long", seed)
    gone = dict(zip(map(id, one.pages), covered(one, ("number", "total")), strict=True))
    monkeypatch.setattr(
        document_module,
        "damaged",
        lambda kind, page, p: damaged(kind, gone[id(page)], p),
    )
    made = damage(one, kind, "heavy")
    values = record(made)["values"]
    assert values["number"]["copy"] == "number-copy"
    assert values["total"]["copy"] == "amountDue"
    places = truth_places(made)
    marks = {mark.key: mark for mark in one.marks}
    pages_with_ink = set()
    misses = []
    for index, page_map in enumerate(made.maps):
        mask = np.zeros(one.pages[index].shape[:2], dtype=np.uint8)
        whole = ink(one, index)
        for key in places:
            mark = marks[values[key].get("copy", key)]
            if mark.page == index + 1:
                x0, y0, x1, y1 = (int(v) for v in mark_rect(mark, one.scale))
                mask[y0:y1, x0:x1] = whole[y0:y1, x0:x1]
        moved, _ = warped(np.dstack([mask, mask, mask]), page_map)
        rows, columns = np.nonzero(moved[..., 0] >= 128)
        inside = np.zeros(rows.shape, dtype=bool)
        for at in places.values():
            for place in at:
                if place["page"] == index + 1:
                    x0, y0, x1, y1 = place["box"]
                    inside |= (
                        (columns + 0.5 >= x0 * page_map.width - 1)
                        & (columns + 0.5 <= x1 * page_map.width + 1)
                        & (rows + 0.5 >= y0 * page_map.height - 1)
                        & (rows + 0.5 <= y1 * page_map.height + 1)
                    )
        if rows.size:
            pages_with_ink.add(index + 1)
        misses += [
            (index + 1, int(c), int(r))
            for r, c in zip(rows[~inside], columns[~inside], strict=True)
        ]
    assert pages_with_ink == set(range(1, len(one.pages) + 1))
    assert (len(misses), misses[:5]) == (0, [])


def seen_under_blur(paper: str, seed: int, key: str, sigma: int) -> Seen:
    one = base(paper, seed)
    made = applied(one, "blur", "heavy", 1, [{"sigma": sigma}] * len(one.pages))
    mark = next(mark for mark in one.marks if mark.key == key)
    index = mark.page - 1
    return judged(
        one.pages[index],
        one.blanks[index],
        made.pages[index],
        made.maps[index],
        mark_rect(mark, one.scale),
        marked(one.texts[key]),
    )


def test_the_likeness_bar_holds_a_seeded_total_on_each_side() -> None:
    assert seen_under_blur("invoice", 15, "total", 140).readable
    lost = seen_under_blur("invoice", 15, "total", 200)
    assert not lost.readable and lost.lost == 1
    assert lost.contrast >= 10 and 0.3 < lost.likeness < 0.6


def test_the_bar_for_marked_text_holds_a_seeded_name_on_each_side() -> None:
    assert seen_under_blur("vn1", 9, "buyerName", 120).readable
    lost = seen_under_blur("vn1", 9, "buyerName", 160)
    assert not lost.readable
    assert lost.contrast >= 10 and 0.6 < lost.likeness < 0.78


def test_one_character_gone_makes_a_seeded_value_unreadable() -> None:
    one = base("invoice", 15)
    mark = next(mark for mark in one.marks if mark.key == "total")
    x0, y0, x1, y1 = (int(v) for v in mark_rect(mark, one.scale))
    page, blank = one.pages[0], one.blanks[0]
    height, width = page.shape[:2]
    rect = mark_rect(mark, one.scale)
    ink_of = np.abs(grey(blank[y0:y1, x0:x1]) - grey(page[y0:y1, x0:x1])) >= 16
    last = characters(ink_of)[-1][0]
    columns = np.flatnonzero(last.any(axis=0))
    gone = page.copy()
    left, right = x0 + columns[0] - 2, x0 + columns[-1] + 3
    gone[y0:y1, left:right] = blank[y0:y1, left:right]
    assert judged(page, blank, page, identity(width, height), rect, False).readable
    seen = judged(page, blank, gone, identity(width, height), rect, False)
    assert not seen.readable and seen.lost == 1


def test_a_tone_mark_reads_with_its_letter_on_a_seeded_line() -> None:
    assert seen_under_blur("vn1", 9, "row-1-description", 100).readable
    assert not seen_under_blur("vn1", 9, "row-1-description", 130).readable
