import json
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import cv2
import numpy as np
import pytest
from fair_copy_batch.desk import pictures
from fair_copy_batch.desk.command import (
    DRAWN,
    PLACED,
    boxes_of,
    drawn_ids,
    drawn_items,
    pictures_read,
    places_text,
    words,
)
from fair_copy_batch.desk.gallery import wrong
from fair_copy_batch.desk.pictures import (
    FOLDER,
    LICENCES,
    LONGEST,
    SMALL,
    Picture,
    WrongPage,
    decoded,
    fatura_file,
    files_of,
    held,
    is_fatura,
    listed,
    page_name,
    small_name,
    smaller,
)
from fair_copy_batch.desk.places import (
    NUMBER_HIGH,
    NUMBER_WIDE,
    Read,
    edges_of,
    overlap,
)
from fair_copy_batch.guard import hostile
from fair_copy_batch.guard.rules import RefusedFile, Word
from fair_copy_batch.reader.pictures import damaged
from fair_copy_batch.reader.stored import ROOT, sha256

ALIKE = 5.0
CLEARLY = 2.0
Made = dict[str, tuple[list[Picture], dict[str, Any]]]


def committed(name: str) -> bytes:
    return (ROOT / FOLDER / name).read_bytes()


def apart(one: Picture, other: Picture) -> float:
    height, width = other.shape[:2]
    fitted = np.asarray(cv2.resize(one, (width, height)), np.float64)
    return float(np.abs(fitted - other.astype(np.float64)).mean())


@pytest.fixture(scope="module")
def made() -> Made:
    ours = [item for item in drawn_items() if item["source"] == "generated"]
    found: Made = {}
    for item, _, one in damaged(ours):
        pages = [np.asarray(page, np.uint8) for page in one.pages]
        found[str(item["id"])] = (pages, boxes_of(one.truth))
    return found


def test_the_places_are_what_the_frozen_mapper_makes_of_the_committed_words() -> None:
    assert PLACED.read_text() == places_text()


def test_the_mapper_takes_what_extractor_a_gave_on_every_paper() -> None:
    kept = json.loads(
        (ROOT / "evals/features/extractor-a-calibration.json").read_text()
    )
    given = {one["id"]: one["fields"] for one in kept["documents"]}
    papers = words()
    assert len(papers) == 200
    assert {
        name: sorted(set(given[name]) - set(Read(paper).taken))
        for name, paper in papers.items()
        if not set(given[name]) <= set(Read(paper).taken)
    } == {}


def test_a_page_of_ours_is_the_page_that_was_read(made: Made) -> None:
    assert len(made) == 12
    for name, (pages, _) in made.items():
        for number, page in enumerate(pages, start=1):
            shown = decoded(committed(page_name(name, number)))
            assert max(shown.shape[:2]) == min(LONGEST, max(page.shape[:2]))
            assert apart(page, shown) < ALIKE, name
        small = decoded(committed(small_name(name)))
        assert max(small.shape[:2]) == SMALL
        assert apart(smaller(pages[0], SMALL), small) < ALIKE, name


def test_no_page_passes_for_another(made: Made) -> None:
    for shown_as in made:
        shown = decoded(committed(page_name(shown_as, 1)))
        (nearest, name), (next_one, _) = sorted(
            (apart(pages[0], shown), name) for name, (pages, _) in made.items()
        )[:2]
        assert name == shown_as
        assert nearest * CLEARLY < next_one, name


def test_the_strip_holds_every_printed_cell_of_the_table(made: Made) -> None:
    papers, cells = words(), 0
    for name, (_, truth) in made.items():
        strips = Read(papers[name]).strips()
        for row in truth["rows"]:
            for box in (box for cell in row.values() for box in cell["at"]):
                _, top, _, bottom = box["box"]
                cells += 1
                assert any(
                    page == box["page"]
                    and first <= top + 1e-4
                    and bottom <= last + 1e-4
                    for page, first, last in strips
                ), name
    assert cells > 300


def test_a_number_never_stands_on_print() -> None:
    papers, sides = words(), 0
    for one in json.loads(PLACED.read_text()):
        read = Read(papers[one["id"]])
        for path, (at, side) in one["sides"].items():
            page, *corners = one["values"][path][at]
            left, top, right, bottom = edges_of(corners)
            spot = {
                "right": (right, top, right + NUMBER_WIDE, bottom),
                "left": (left - NUMBER_WIDE, top, left, bottom),
                "above": (left, top - NUMBER_HIGH, left + NUMBER_WIDE, top),
            }[side]
            assert min(spot[:2]) >= 0
            assert spot[2] <= 1
            assert not any(overlap(spot, line) for line in read.print_on(page))
            sides += 1
    assert sides > 400


def faturas() -> Iterator[str]:
    yield from (one for one in drawn_ids() if is_fatura(one))


def test_faturas_pictures_are_the_pinned_ones_unchanged() -> None:
    manifest = json.loads((ROOT / "docs/data/manifest.json").read_text())
    pinned = {
        Path(one["path"]).name: one["sha256"] for one in manifest["fatura"]["pictures"]
    }
    read = pictures_read(words())
    names = list(faturas())
    in_the_gallery = [str(one["id"]) for one in wrong() if is_fatura(str(one["id"]))]
    assert sorted(pinned) == sorted(
        fatura_file(one) for one in (*names, *in_the_gallery)
    )
    for name in names:
        picture = committed(page_name(name, 1))
        assert sha256(picture) == pinned[fatura_file(name)]
        assert [sha256(picture)] == read[name]
        again = dict(files_of(name, [picture]))
        assert again[page_name(name, 1)] == picture
        small = decoded(again[small_name(name)])
        assert apart(small, decoded(committed(small_name(name)))) < ALIKE


def test_every_picture_is_listed_under_its_own_licence() -> None:
    kept = json.loads((ROOT / "tools/allowed_media.json").read_text())
    folder = f"{FOLDER.as_posix()}/"
    mine = [one for one in kept if one["path"].startswith(folder)]
    there = {path.name: path.read_bytes() for path in (ROOT / FOLDER).iterdir()}
    assert mine == listed(there, [])
    assert {one["source"]: one["licence"] for one in mine} == LICENCES
    assert all(
        (one["source"] == "FATURA") == ("fatura-" in one["path"]) for one in mine
    )


def test_listing_again_leaves_the_other_files_as_they_are() -> None:
    others: list[dict[str, object]] = [{"path": "docs/a.png"}, {"path": "docs/b.png"}]
    once = listed({"fatura-07-008-1.jpg": b"1"}, others)
    assert once[1:] == others
    assert listed({"generated-000049-1.webp": b"2"}, once)[1:] == others


def test_a_page_the_readers_did_not_read_is_refused() -> None:
    with pytest.raises(WrongPage):
        held("fatura-07-008", [b"another"], pictures_read(words()))


def test_every_page_is_held_against_what_was_read() -> None:
    read = {"generated-0": [sha256(b"first"), sha256(b"second")]}
    held("generated-0", [b"first", b"second"], read)
    for pages in ([b"first", b"another"], [b"first"], [b"second", b"first"]):
        with pytest.raises(WrongPage):
            held("generated-0", pages, read)


def test_the_small_copy_is_made_of_the_first_page() -> None:
    def sheet(shade: int) -> bytes:
        done, packed = cv2.imencode(".png", np.full((60, 40, 3), shade, np.uint8))
        assert done
        return packed.tobytes()

    files = dict(files_of("generated-0", [sheet(250), sheet(10)]))
    assert sorted(files) == [
        "generated-0-1.webp",
        "generated-0-2.webp",
        "generated-0-small.webp",
    ]
    assert decoded(files["generated-0-small.webp"]).mean() > 200


def test_faturas_small_copy_is_made_behind_the_door() -> None:
    two_sizes = hostile.png(None, hostile.Grid(50, 40).header())
    assert len(two_sizes) < 1000
    with pytest.raises(RefusedFile) as refused:
        dict(files_of("fatura-07-008", [two_sizes]))
    assert refused.value.word == Word.TWO_SIZES


def test_a_picture_that_is_small_already_is_not_made_larger() -> None:
    picture = np.zeros((40, 30, 3), np.uint8)
    assert pictures.smaller(picture, SMALL).shape == (40, 30, 3)


def test_the_drawn_file_names_no_receipt_of_cord() -> None:
    assert "cord-" not in DRAWN.read_text() + PLACED.read_text()
