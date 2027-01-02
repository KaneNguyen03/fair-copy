import json
from itertools import pairwise
from pathlib import Path

import cv2
import numpy as np
import pytest
from fair_copy_batch.desk import gallery, pictures, walk
from fair_copy_batch.desk.pictures import (
    Picture,
    decoded,
    fatura_file,
    is_fatura,
    page_name,
)
from fair_copy_batch.desk.places import Place
from fair_copy_batch.desk.walk import item
from fair_copy_batch.public.command import MANIFEST
from fair_copy_batch.reader.pictures import damaged
from fair_copy_batch.reader.stored import ROOT, sha256
from numpy.typing import NDArray

ALIKE = 5.0
LEAST_SEEN = 0.4
SOFTER = 0.6
BESIDE = 0.01
NEARER = 0.6
AS_SHOWN = (182, 124)
SHOWN = ROOT / gallery.FOLDER
Made = tuple[dict[str, bytes], str, str]


@pytest.fixture(scope="module")
def fetched(tmp_path_factory: pytest.TempPathFactory) -> Path:
    folder = tmp_path_factory.mktemp("fatura-pictures")
    for one in gallery.wrong():
        name = str(one["id"])
        if is_fatura(name):
            shown = (SHOWN / page_name(name, 1)).read_bytes()
            (folder / fatura_file(name)).write_bytes(shown)
    return folder


@pytest.fixture(scope="module")
def made(fetched: Path) -> Made:
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(gallery, "PICTURES", fetched)
        return gallery.made()


def test_the_cuts_and_the_counts_come_out_as_committed(made: Made) -> None:
    _, cuts, damage = made
    assert cuts == gallery.CUTS.read_text(encoding="utf-8")
    assert damage == gallery.DAMAGE.read_text(encoding="utf-8")


def test_every_picture_shown_is_the_one_that_is_made(made: Made) -> None:
    files, _, _ = made
    assert {one.name for one in SHOWN.iterdir()} == set(files)
    for name, data in files.items():
        shown = decoded((SHOWN / name).read_bytes()).astype(np.float64)
        other = decoded(data).astype(np.float64)
        assert shown.shape == other.shape, name
        assert float(np.abs(shown - other).mean()) < ALIKE, name


def page_of(one: dict[str, dict[str, str]], size: str) -> Picture:
    return decoded((SHOWN / one[size]["picture"]).read_bytes())


def resized(picture: Picture, width: int, height: int) -> NDArray[np.float64]:
    small = cv2.resize(picture, (width, height), interpolation=cv2.INTER_AREA)
    return np.asarray(small, dtype=np.float64)


def apart(small: Picture, place: Picture) -> float:
    height, width = place.shape[:2]
    return float(np.abs(resized(small, width, height) - place).mean())


def test_a_small_picture_is_the_part_of_its_page_that_the_file_names() -> None:
    for one in json.loads(gallery.DAMAGE.read_text())["pages"]:
        small, large = page_of(one, "small"), page_of(one, "large")
        left, top, width, height = one["part"]
        own = apart(small, gallery.cut_of(large, one["part"]))
        beside = gallery.cut_of(large, [left, top + BESIDE, width, height])
        found = own / apart(small, beside)
        assert found < NEARER, f"{one['kind']}, {one['level']}: {found:.2f}"


def test_the_damage_of_each_page_is_in_its_small_picture() -> None:
    damage = json.loads(gallery.DAMAGE.read_text())
    width, height = (damage["clean"]["large"][side] for side in ("width", "height"))
    clean = resized(page_of(damage["clean"], "large"), width, height)
    for one in damage["pages"]:
        changed = np.abs(resized(page_of(one, "large"), width, height) - clean)
        seen = gallery.cut_of(changed, one["part"]).sum() / changed.sum()
        if one["kind"] != "blur":
            assert seen > LEAST_SEEN, f"{one['kind']}, {one['level']}: {seen:.2f}"


def sharpness(picture: Picture) -> float:
    grey = resized(picture, *AS_SHOWN).mean(axis=2)
    return float((np.diff(grey, axis=1) ** 2).mean())


def test_each_level_of_blur_is_seen_to_be_softer_than_the_one_before() -> None:
    ((_, base, _),) = damaged([item()])
    pages = [
        one
        for one in json.loads(gallery.DAMAGE.read_text())["pages"]
        if one["kind"] == "blur"
    ]
    (part,) = {tuple(one["part"]) for one in pages}
    levels = [gallery.cut_of(base.pages[0], list(part))]
    levels += [page_of(one, "small") for one in pages]
    found = [sharpness(one) for one in levels]
    assert [one["level"] for one in pages] == ["light", "medium", "heavy"]
    for before, after in pairwise(found):
        assert after < SOFTER * before, found


def test_the_detail_of_blur_holds_the_last_amounts() -> None:
    left, top, width, height = gallery.DETAIL
    fields = json.loads(walk.MADE.read_text())["truth"]["fields"]
    for name in ("tax", "total", "amountDue"):
        ((start, upper, end, lower),) = (one["box"] for one in fields[name]["at"])
        assert left < start < end < left + width, name
        assert top < upper < lower < top + height, name


def test_every_picture_shown_is_listed_with_its_source() -> None:
    listed = {
        one["path"]: one
        for one in json.loads((ROOT / gallery.ALLOWED).read_text())
        if one["path"].startswith(gallery.FOLDER.as_posix())
    }
    assert set(listed) == {
        f"{gallery.FOLDER.as_posix()}/{one.name}" for one in SHOWN.iterdir()
    }
    for path, one in listed.items():
        assert one["sha256"] == sha256((ROOT / path).read_bytes())
        source = "FATURA" if is_fatura(Path(path).name) else "generated"
        assert (one["source"], one["licence"]) == (source, pictures.LICENCES[source])


def test_the_list_keeps_its_order_when_the_pictures_are_made_again() -> None:
    before = json.loads((ROOT / gallery.ALLOWED).read_text())
    files = {one.name: one.read_bytes() for one in SHOWN.iterdir()}
    assert gallery.listed(files, before) == before
    folder = f"{gallery.FOLDER.as_posix()}/"
    without = [one for one in before if not one["path"].startswith(folder)]
    assert gallery.listed(files, without)[: len(without)] == without


def test_a_page_of_fatura_is_the_one_in_the_manifest() -> None:
    kept = {
        one["path"].rsplit("/", 1)[1]: one["sha256"]
        for one in json.loads(MANIFEST.read_text())["fatura"]["pictures"]
    }
    pages = [one["id"] for one in gallery.wrong() if is_fatura(str(one["id"]))]
    assert len(pages) == 6
    for name in map(str, pages):
        data = (SHOWN / page_name(name, 1)).read_bytes()
        assert sha256(data) == kept[fatura_file(name)]


def corners(left: float, top: float, right: float, bottom: float) -> Place:
    return [1, left, top, right, top, right, bottom, left, bottom]


def test_a_cut_holds_its_box_whole_and_stays_on_the_page() -> None:
    for place in (
        corners(0.0, 0.0, 0.02, 0.01),
        corners(0.97, 0.98, 1.0, 1.0),
        corners(0.1, 0.5, 0.9, 0.52),
    ):
        (left, top, width, height), box = gallery.cut_around([place])
        assert 0 <= left <= left + width <= 1 + 1e-9
        assert 0 <= top <= top + height <= 1 + 1e-9
        assert min(box) >= -1e-9
        assert box[0] + box[2] <= 1 + 1e-9
        assert box[1] + box[3] <= 1 + 1e-9
        assert left + box[0] * width == pytest.approx(place[1])
        assert top + box[1] * height == pytest.approx(place[2])


def test_the_box_of_each_cut_holds_print() -> None:
    for one in json.loads(gallery.CUTS.read_text()):
        cut = decoded((SHOWN / one["cut"]["picture"]).read_bytes())
        height, width = cut.shape[:2]
        left, top, across, down = one["box"]
        inside = cut[
            int(top * height) : int((top + down) * height),
            int(left * width) : int((left + across) * width),
        ]
        assert inside.min() < 110, one["id"]
