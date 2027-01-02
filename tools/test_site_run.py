import json
from pathlib import Path

from design_screenshots import ALLOWED
from site_run import LICENCES, SCREENS, SHOTS, allowed_entries, shot_name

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
