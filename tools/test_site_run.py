import json
from pathlib import Path
from typing import cast

import pytest
from design_screenshots import ALLOWED
from site_run import (
    LICENCES,
    SCREENS,
    SHOTS,
    FailedRun,
    Visitor,
    allowed_entries,
    pictures_have_their_room,
    shot_name,
)

repository = Path(__file__).resolve().parents[1]


def test_every_picture_of_the_screens_is_listed_and_no_other_lies_there() -> None:
    kept = json.loads((repository / ALLOWED).read_text(encoding="utf-8"))
    assert kept == allowed_entries(repository)
    named = {shot_name(name, width, scheme) for name, _, width, scheme, _ in SHOTS}
    assert {path.name for path in (repository / SCREENS).iterdir()} == named


def test_a_picture_that_shows_fatura_is_listed_under_its_licence() -> None:
    sources = {name: source for name, _, _, _, source in SHOTS}
    for name, source in sources.items():
        assert (source == "FATURA") == any(
            shown in name for shown in ("queue", "fatura", "papers")
        )
    assert LICENCES["FATURA"] == "CC-BY-4.0"


class StoppedHalfway:
    def __init__(self) -> None:
        self.browser, self.base = self, "http://nowhere/"
        self.calls: list[tuple[str, dict[str, object]]] = []

    def call(self, method: str, **given: object) -> None:
        self.calls.append((method, given))

    def arrive(self) -> None:
        self.calls = []

    def until(self, expression: str, what: str) -> None:
        raise FailedRun(f"{expression} {what}")


def test_the_step_that_holds_pictures_back_lets_them_go_when_it_fails() -> None:
    visitor = StoppedHalfway()
    with pytest.raises(FailedRun):
        pictures_have_their_room(cast(Visitor, visitor))
    assert visitor.calls[-2:] == [
        ("Fetch.disable", {}),
        ("Network.setCacheDisabled", {"cacheDisabled": False}),
    ]
