import numpy as np
from site_truth import (
    IN_QUESTION,
    Area,
    Picture,
    found_in,
    is_boxed,
    on_the_sheet,
)

PLACE: Area = (30.0, 40.0, 110.0, 54.0)


def page(seed: int = 1) -> Picture:
    grey = np.random.default_rng(seed).integers(120, 255, (100, 160, 1))
    return np.repeat(grey, 3, axis=2).astype(np.uint8)


def drawn(area: Area, dash: int = 4) -> Picture:
    picture = page()
    left, top, right, bottom = (int(part) for part in area)
    red = IN_QUESTION[::-1]
    for at in range(left, right, 2 * dash):
        picture[top : top + 2, at : at + dash] = red
        picture[bottom - 2 : bottom, at : at + dash] = red
    for at in range(top, bottom, 2 * dash):
        picture[at : at + dash, left : left + 2] = red
        picture[at : at + dash, right - 2 : right] = red
    return picture


def test_a_dashed_box_is_seen_where_it_stands_and_nowhere_else() -> None:
    picture = drawn(PLACE)
    assert is_boxed(picture, PLACE, IN_QUESTION)
    assert not is_boxed(page(), PLACE, IN_QUESTION)
    left, top, right, bottom = PLACE
    for across, down in ((0, 7), (0, 14), (0, -14), (12, 0)):
        moved = (left + across, top + down, right + across, bottom + down)
        assert not is_boxed(picture, moved, IN_QUESTION)


def test_a_place_is_its_share_of_the_sheet() -> None:
    place = [1, 0.1, 0.2, 0.5, 0.2, 0.5, 0.3, 0.1, 0.3]
    assert on_the_sheet(place, (10, 20, 100, 200)) == (20, 60, 60, 80)


def test_print_is_found_in_its_own_page_and_not_in_another() -> None:
    assert found_in(page(), page(), PLACE) == PLACE
    assert found_in(drawn(PLACE), page(), PLACE) == PLACE
    assert found_in(page()[20:], page(), PLACE) == (30, 20, 110, 34)
    assert found_in(page(2), page(), PLACE) is None
    assert found_in(page()[:10], page(), PLACE) is None
