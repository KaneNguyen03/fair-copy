import json
from pathlib import Path

import cv2
import numpy as np
import pytest
from fair_copy_batch.desk import gallery, pictures
from fair_copy_batch.desk.pictures import decoded, fatura_file, is_fatura, page_name
from fair_copy_batch.desk.places import Place
from fair_copy_batch.public.command import MANIFEST
from fair_copy_batch.reader.stored import ROOT, sha256
from numpy.typing import NDArray

ALIKE = 5.0
LEAST_SEEN = 0.4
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


def test_the_damage_of_each_page_is_in_its_small_picture() -> None:
    damage = json.loads(gallery.DAMAGE.read_text())

    size = (damage["clean"]["large"]["width"], damage["clean"]["large"]["height"])

    def page_of(one: dict[str, dict[str, str]]) -> NDArray[np.float64]:
        page = decoded((SHOWN / one["large"]["picture"]).read_bytes())
        return np.asarray(cv2.resize(page, size), dtype=np.float64)

    clean = page_of(damage["clean"])
    for one in damage["pages"]:
        small, large = one["small"], one["large"]
        changed = np.abs(page_of(one) - clean).sum(axis=(1, 2))
        part = small["height"] * large["width"] / small["width"] / large["height"]
        seen = changed[: round(part * len(changed))].sum() / changed.sum()
        assert seen > LEAST_SEEN, f"{one['kind']}, {one['level']}: {seen:.2f}"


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
